import { beforeEach, describe, expect, it, vi } from 'vitest'

const requestId = '00000000-0000-4000-8000-000000000456'
const mocks = vi.hoisted(() => ({
  getSession: vi.fn(),
  invoke: vi.fn(),
}))

vi.mock('@/lib/supabase', () => ({
  isSupabaseConfigured: true,
  supabase: {
    auth: { getSession: mocks.getSession },
    functions: { invoke: mocks.invoke },
  },
}))

import { scoreWritingWithAI } from './scoring'

describe('scoreWritingWithAI', () => {
  beforeEach(() => {
    mocks.getSession.mockReset()
    mocks.invoke.mockReset()
    vi.spyOn(crypto, 'randomUUID').mockReturnValue(requestId)
  })

  it('requires login instead of returning a heuristic score', async () => {
    mocks.getSession.mockResolvedValue({ data: { session: null } })

    await expect(
      scoreWritingWithAI('word '.repeat(250), 'Prompt', 'task2')
    ).rejects.toThrow('请先在设置页登录，再使用 AI 写作评分。')
  })

  it('surfaces AI failures instead of returning a heuristic score', async () => {
    mocks.getSession.mockResolvedValue({ data: { session: { access_token: 'token' } } })
    mocks.invoke.mockResolvedValue({ data: null, error: new Error('AI provider unavailable') })

    await expect(
      scoreWritingWithAI('word '.repeat(250), 'Prompt', 'task2')
    ).rejects.toThrow('AI provider unavailable')
  })

  it('rejects empty AI responses before storing rubric state', async () => {
    mocks.getSession.mockResolvedValue({ data: { session: { access_token: 'token' } } })
    mocks.invoke.mockResolvedValue({ data: null, error: null })

    await expect(
      scoreWritingWithAI('word '.repeat(250), 'Prompt', 'task2')
    ).rejects.toThrow('AI writing scoring returned an incomplete result.')
  })

  it('rejects malformed AI rubric payloads', async () => {
    mocks.getSession.mockResolvedValue({ data: { session: { access_token: 'token' } } })
    mocks.invoke.mockResolvedValue({ data: { predictedScore: 6.5, topPriority: 'Task response' }, error: null })

    await expect(
      scoreWritingWithAI('word '.repeat(250), 'Prompt', 'task2')
    ).rejects.toThrow('AI writing scoring returned an incomplete result.')
  })

  it('returns valid AI rubric payloads with source metadata', async () => {
    const result = makeRubricResult()
    mocks.getSession.mockResolvedValue({ data: { session: { access_token: 'token' } } })
    mocks.invoke.mockResolvedValue({ data: result, error: null })

    await expect(
      scoreWritingWithAI('word '.repeat(250), 'Prompt', 'task2')
    ).resolves.toEqual({ ...result, source: 'ai' })
    expect(mocks.invoke).toHaveBeenCalledWith('score-writing', {
      body: {
        essay: 'word '.repeat(250),
        prompt: 'Prompt',
        taskType: 'task2',
        requestId,
      },
      timeout: 50000,
    })
  })

  it('sends the first draft when scoring a revised second draft', async () => {
    const result = makeRubricResult()
    mocks.getSession.mockResolvedValue({ data: { session: { access_token: 'token' } } })
    mocks.invoke.mockResolvedValue({ data: result, error: null })

    await scoreWritingWithAI('second draft', 'Prompt', 'task2', {
      previousDraft: 'first draft',
    })

    expect(mocks.invoke).toHaveBeenCalledWith('score-writing', {
      body: {
        essay: 'second draft',
        prompt: 'Prompt',
        taskType: 'task2',
        requestId,
        previousDraft: 'first draft',
      },
      timeout: 50000,
    })
  })
})

function makeRubricResult() {
  return {
    TR: makeDimension(),
    CC: makeDimension(),
    LR: makeDimension(),
    GRA: makeDimension(),
    predictedScore: 6.5,
    topPriority: 'Task response',
    provider: 'deepseek' as const,
    model: 'deepseek-test',
  }
}

function makeDimension() {
  return {
    score: 6.5,
    tags: ['clear'],
    suggestion: 'Add more detail.',
  }
}
