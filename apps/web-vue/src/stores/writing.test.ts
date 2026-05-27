import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import type { RubricResult } from '@/types'

const mocks = vi.hoisted(() => ({
  scoreWritingWithAI: vi.fn(),
  logStudySession: vi.fn(),
  saveErrorLog: vi.fn(),
  saveWritingAttempt: vi.fn(),
}))

vi.mock('@/lib/supabase', () => ({
  supabase: null,
}))

vi.mock('@/services/scoring', () => ({
  scoreWritingWithAI: mocks.scoreWritingWithAI,
}))

vi.mock('@/services/dataService', () => ({
  logStudySession: mocks.logStudySession,
  saveErrorLog: mocks.saveErrorLog,
  saveWritingAttempt: mocks.saveWritingAttempt,
}))

import { useWritingStore } from './writing'

describe('writing store second draft scoring', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    mocks.scoreWritingWithAI.mockReset()
    mocks.logStudySession.mockReset()
    mocks.saveErrorLog.mockReset()
    mocks.saveWritingAttempt.mockReset()
  })

  it('scores draft2 against draft1 so AI can judge improvement or regression', async () => {
    const store = useWritingStore()
    const result = makeRubricResult({
      predictedScore: 7,
      revisionComparison: {
        direction: 'improved',
        summary: 'The second draft develops the argument more clearly.',
        scoreDelta: 1,
        changedCriteria: [
          { key: 'TR', before: 6, after: 7, comment: 'Clearer position and support.' },
        ],
        nextAction: 'Keep the clearer thesis and add one more specific example.',
      },
    })
    mocks.scoreWritingWithAI.mockResolvedValue(result)

    store.draft1 = 'First draft with a thin argument.'
    store.draft2 = 'Second draft with a clearer thesis and stronger supporting detail.'
    store.hasScored = true
    store.currentDraft = 'draft2'

    await store.submitDraft2()

    expect(mocks.scoreWritingWithAI).toHaveBeenCalledWith(
      store.draft2,
      `${store.currentPrompt.title}. ${store.currentPrompt.prompt}`,
      store.currentPrompt.type,
      { previousDraft: store.draft1 },
    )
    expect(store.rubricResult).toEqual(result)
    expect(store.currentDraft).toBe('draft2')
    expect(store.hasScored).toBe(true)
  })
})

function makeRubricResult(overrides: Partial<RubricResult> = {}): RubricResult {
  return {
    TR: makeDimension(7),
    CC: makeDimension(7),
    LR: makeDimension(7),
    GRA: makeDimension(7),
    predictedScore: 7,
    topPriority: 'Add a more specific example.',
    provider: 'deepseek',
    model: 'deepseek-v4-pro',
    source: 'ai',
    ...overrides,
  }
}

function makeDimension(score: number) {
  return {
    score,
    tags: ['clear'],
    suggestion: 'Keep the argument specific.',
  }
}
