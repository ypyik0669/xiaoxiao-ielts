import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import type { SpeakingRubricResult } from '@/types'

const mocks = vi.hoisted(() => ({
  scoreSpeakingWithAI: vi.fn(),
  logStudySession: vi.fn(),
  saveSpeakingAttempt: vi.fn(),
  authStore: { user: null as { id: string } | null },
}))

vi.mock('@/services/speakingScoring', () => ({
  scoreSpeakingWithAI: mocks.scoreSpeakingWithAI,
}))

vi.mock('@/services/dataService', () => ({
  logStudySession: mocks.logStudySession,
  saveSpeakingAttempt: mocks.saveSpeakingAttempt,
}))

vi.mock('@/stores/supabase-auth', () => ({
  useAuthStore: () => mocks.authStore,
}))

import { useSpeakingStore } from './speaking'

describe('useSpeakingStore recording scoring', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    mocks.scoreSpeakingWithAI.mockReset()
    mocks.logStudySession.mockReset()
    mocks.saveSpeakingAttempt.mockReset()
    mocks.authStore.user = null
  })

  it('rejects empty or sub-second recordings before spending AI quota', async () => {
    const store = useSpeakingStore()
    store.startRecording()
    store.stopRecording()

    await store.scoreRecording(new Blob())

    expect(mocks.scoreSpeakingWithAI).not.toHaveBeenCalled()
    expect(store.scoringError).toBe('录音太短，请至少录满 1 秒后再评分。')
    expect(store.isScoring).toBe(false)
  })

  it('builds a full speaking mock session in Part 1 to Part 3 order', () => {
    const store = useSpeakingStore()

    store.configureSession('mock', [2])

    expect(store.selectedParts).toEqual([1, 2, 3])
    expect(store.sessionCues.map(cue => cue.part)).toEqual([1, 2, 3])
    expect(store.currentPart).toBe(1)
    expect(store.sessionLabel).toBe('模拟考试 · Part 1 + 2 + 3')
  })

  it('marks a mock speaking part complete after a valid recording and attaches AI results when available', async () => {
    const store = useSpeakingStore()
    const result = makeSpeakingResult()
    mocks.scoreSpeakingWithAI.mockResolvedValue(result)

    store.configureSession('mock', [1, 2, 3])
    store.startRecording()
    tickRecording(store, 15)
    store.stopRecording()

    await store.scoreRecording(new Blob(['audio']))

    expect(store.completedParts[1]).toMatchObject({
      cueId: store.currentCue.id,
      durationSec: 15,
      blobSize: 5,
      rubricResult: result,
      scoringStatus: 'scored',
    })
    expect(store.completedPartCount).toBe(1)
  })

  it('keeps a mock speaking part complete when AI scoring fails after a valid recording', async () => {
    const store = useSpeakingStore()
    mocks.scoreSpeakingWithAI.mockRejectedValue(new Error('AI failed'))

    store.configureSession('mock', [1, 2, 3])
    store.startRecording()
    tickRecording(store, 15)
    store.stopRecording()

    await store.scoreRecording(new Blob(['audio']))

    expect(store.completedParts[1]).toMatchObject({
      cueId: store.currentCue.id,
      durationSec: 15,
      blobSize: 5,
      rubricResult: null,
      scoringStatus: 'failed',
    })
    expect(store.scoringError).toBe('AI failed')
  })

  it('does not complete a mock part with a too-short recording', async () => {
    const store = useSpeakingStore()

    store.configureSession('mock', [1, 2, 3])
    store.startRecording()
    store.tickRecording()
    store.stopRecording()

    await store.scoreRecording(new Blob(['audio']))

    expect(mocks.scoreSpeakingWithAI).not.toHaveBeenCalled()
    expect(store.completedParts[1]).toBeUndefined()
    expect(store.scoringError).toContain('至少录满 15 秒')
  })

  it('clears the current mock completion when retaking that part', async () => {
    const store = useSpeakingStore()
    mocks.scoreSpeakingWithAI.mockRejectedValue(new Error('AI failed'))

    store.configureSession('mock', [1, 2, 3])
    store.startRecording()
    tickRecording(store, 15)
    store.stopRecording()
    await store.scoreRecording(new Blob(['audio']))

    expect(store.completedParts[1]).toBeDefined()
    store.retake()
    expect(store.completedParts[1]).toBeUndefined()
  })
})

function makeSpeakingResult(overrides: Partial<SpeakingRubricResult> = {}): SpeakingRubricResult {
  return {
    FC: makeDimension(7),
    LR: makeDimension(7),
    GRA: makeDimension(7),
    P: makeDimension(7),
    predictedScore: 7,
    topPriority: 'Develop longer answers with clearer examples.',
    transcript: 'This is a complete spoken answer with clear support.',
    fillerWords: [],
    pauseCount: 1,
    repeatRatio: 0,
    ...overrides,
  }
}

function makeDimension(score: number) {
  return {
    score,
    tags: ['clear'],
    suggestion: 'Keep the response specific.',
  }
}

function tickRecording(store: ReturnType<typeof useSpeakingStore>, seconds: number) {
  for (let i = 0; i < seconds; i += 1) store.tickRecording()
}
