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

  it('builds a full writing mock session with Task 1 then Task 2', () => {
    const store = useWritingStore()

    store.configureSession('mock', ['task2'])

    expect(store.selectedTasks).toEqual(['task1', 'task2'])
    expect(store.sessionPrompts.map(prompt => prompt.type)).toEqual(['task1', 'task2'])
    expect(store.currentPrompt.type).toBe('task1')
    expect(store.sessionLabel).toBe('模拟考试 · Task 1 + Task 2')
  })

  it('persists each completed mock task before moving to the next writing task', () => {
    const store = useWritingStore()
    store.configureSession('mock', ['task1', 'task2'])

    store.draft1 = 'task one '.repeat(80)

    expect(store.completeCurrentMockTask()).toBe(true)
    expect(store.completedTasks.task1?.draft1).toBe(store.draft1)

    store.nextPrompt()
    expect(store.currentPrompt.type).toBe('task2')
    expect(store.completedTasks.task1?.draft1).toContain('task one')
  })

  it('keeps one 60-minute writing timer across Task 1 and Task 2 in mock mode', () => {
    const store = useWritingStore()
    store.configureSession('mock', ['task1', 'task2'])
    store.startTimer()
    store.tick()
    store.tick()
    const remaining = store.timeRemaining

    store.draft1 = 'task one '.repeat(80)
    expect(store.completeCurrentMockTask()).toBe(true)
    store.nextPrompt()

    expect(store.currentPrompt.type).toBe('task2')
    expect(store.timerTotalSeconds).toBe(60 * 60)
    expect(store.timeRemaining).toBe(remaining)
    expect(store.timerRunning).toBe(true)
  })

  it('does not mark a mock writing task complete before the word minimum', () => {
    const store = useWritingStore()
    store.configureSession('mock', ['task1', 'task2'])
    store.draft1 = 'too short'

    expect(store.completeCurrentMockTask()).toBe(false)
    expect(store.completedTasks.task1).toBeUndefined()
  })

  it('allows a low-word mock writing task to be submitted after the timer expires', () => {
    const store = useWritingStore()
    store.configureSession('mock', ['task1', 'task2'])
    store.draft1 = 'too short'
    store.timeRemaining = 0

    expect(store.completeCurrentMockTask()).toBe(true)
    expect(store.completedTasks.task1?.draft1).toBe('too short')
  })

  it('does not pause the mock timer if draft scoring is called directly', async () => {
    const store = useWritingStore()
    store.configureSession('mock', ['task1', 'task2'])
    store.draft1 = 'word '.repeat(150)
    store.startTimer()
    mocks.scoreWritingWithAI.mockResolvedValue(makeRubricResult())

    await store.submitDraft1()

    expect(store.timerRunning).toBe(true)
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
