import { beforeEach, describe, expect, it, vi } from 'vitest'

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
  })

  it('requires login instead of returning a heuristic score', async () => {
    mocks.getSession.mockResolvedValue({ data: { session: null } })

    await expect(
      scoreWritingWithAI('word '.repeat(250), 'Prompt', 'task2')
    ).rejects.toThrow('请先在设置页登录，再使用 AI 写作评分。')
  })

  it('surfaces AI failures instead of returning a heuristic score', async () => {
    mocks.getSession.mockResolvedValue({ data: { session: { access_token: 'token' } } })
    mocks.invoke.mockResolvedValue({ data: null, error: new Error('Gemini unavailable') })

    await expect(
      scoreWritingWithAI('word '.repeat(250), 'Prompt', 'task2')
    ).rejects.toThrow('Gemini unavailable')
  })
})
