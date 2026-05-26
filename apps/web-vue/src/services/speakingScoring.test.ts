import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  getSession: vi.fn(),
  invoke: vi.fn(),
  convertBlobToWav: vi.fn(),
  blobToBase64: vi.fn(),
}))

vi.mock('@/lib/supabase', () => ({
  isSupabaseConfigured: true,
  supabase: {
    auth: { getSession: mocks.getSession },
    functions: { invoke: mocks.invoke },
  },
}))

vi.mock('@/services/audioEncoding', () => ({
  convertBlobToWav: mocks.convertBlobToWav,
  blobToBase64: mocks.blobToBase64,
}))

import { scoreSpeakingWithAI } from './speakingScoring'

describe('scoreSpeakingWithAI', () => {
  beforeEach(() => {
    mocks.getSession.mockReset()
    mocks.invoke.mockReset()
    mocks.convertBlobToWav.mockReset()
    mocks.blobToBase64.mockReset()

    vi.spyOn(crypto, 'randomUUID').mockReturnValue('00000000-0000-4000-8000-000000000123')
    mocks.getSession.mockResolvedValue({ data: { session: { access_token: 'token' } } })
    mocks.convertBlobToWav.mockResolvedValue(new Blob(['wav'], { type: 'audio/wav' }))
    mocks.blobToBase64.mockResolvedValue('audio-base64')
  })

  it('requires login before scoring', async () => {
    mocks.getSession.mockResolvedValue({ data: { session: null } })

    await expect(scoreSpeakingWithAI(makeInput())).rejects.toThrow(
      '请先在设置页登录，再使用 AI 口语评分。'
    )
    expect(mocks.convertBlobToWav).not.toHaveBeenCalled()
    expect(mocks.invoke).not.toHaveBeenCalled()
  })

  it('surfaces scoring function failures', async () => {
    mocks.invoke.mockResolvedValue({ data: null, error: new Error('Gemini unavailable') })

    await expect(scoreSpeakingWithAI(makeInput())).rejects.toThrow('Gemini unavailable')
  })

  it('rejects when the scoring function returns no data', async () => {
    mocks.invoke.mockResolvedValue({ data: null, error: null })

    await expect(scoreSpeakingWithAI(makeInput())).rejects.toThrow('AI 口语评分返回结果不完整')
  })

  it('rejects when the scoring function returns malformed data', async () => {
    mocks.invoke.mockResolvedValue({
      data: {
        predictedScore: 6.5,
        transcript: 'Partial response',
      },
      error: null,
    })

    await expect(scoreSpeakingWithAI(makeInput())).rejects.toThrow('AI 口语评分返回结果不完整')
  })

  it('returns valid AI results and sends the scoring request body', async () => {
    const result = makeSpeakingResult()
    mocks.invoke.mockResolvedValue({ data: result, error: null })

    await expect(scoreSpeakingWithAI(makeInput())).resolves.toEqual({
      ...result,
      source: 'ai',
    })
    expect(mocks.invoke).toHaveBeenCalledWith('score-speaking', {
      body: {
        requestId: '00000000-0000-4000-8000-000000000123',
        audioBase64: 'audio-base64',
        mimeType: 'audio/wav',
        durationSec: 42,
        part: 2,
        topic: 'Describe a city you like',
        prompts: ['Where is it?', 'Why do you like it?'],
      },
      timeout: 90000,
    })
  })
})

function makeInput() {
  return {
    blob: new Blob(['recording'], { type: 'audio/webm' }),
    durationSec: 42,
    part: 2 as const,
    topic: 'Describe a city you like',
    prompts: ['Where is it?', 'Why do you like it?'],
  }
}

function makeSpeakingResult() {
  return {
    FC: makeDimension(),
    LR: makeDimension(),
    GRA: makeDimension(),
    P: makeDimension(),
    predictedScore: 6.5,
    topPriority: 'Improve lexical range',
    transcript: 'I would like to describe a city I enjoy visiting.',
    fillerWords: [{ word: 'um', count: 1 }],
    pauseCount: 2,
    repeatRatio: 0.1,
    examinerSummary: 'Clear response with room to improve precision.',
    evidence: [
      {
        dimension: 'LR' as const,
        issue: 'Some repetition',
        excerpt: 'I like it because I like the streets',
        fix: 'Use more precise synonyms.',
      },
    ],
    nextDrills: ['Record a 60-second city description.'],
    provider: 'gemini' as const,
    model: 'gemini-test',
  }
}

function makeDimension() {
  return {
    score: 6.5,
    tags: ['clear'],
    suggestion: 'Add more specific detail.',
  }
}
