import { beforeEach, describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useReadingStore } from './reading'
import { getReadingAnswerKey } from '@/services/objectiveAnswerKeys.local'

describe('useReadingStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('does not leak answer state from one store instance into the next', () => {
    const store = useReadingStore()
    store.passage.questions[0].userAnswer = 'stale answer'

    setActivePinia(createPinia())
    const freshStore = useReadingStore()

    expect(freshStore.passage.questions.every(question => question.userAnswer === '')).toBe(true)
  })

  it('scores reading answers through the private answer key service', () => {
    const store = useReadingStore()
    const answerKey = getReadingAnswerKey(store.passage.id, store.passage.questions[0].id)
    expect(answerKey).toBeTruthy()
    store.passage.questions[0].userAnswer = answerKey!.correctAnswer
    store.submitAnswers(1)

    expect(store.correctCount).toBe(1)
  })

  it('formats skim time as real minutes and seconds', () => {
    const store = useReadingStore()

    expect(store.formattedSkimTime).toBe('01:30')
  })

  it('builds a full reading mock session with three passages and 60 minutes', () => {
    const store = useReadingStore()

    store.configureSession('mock', [2])

    expect(store.selectedParts).toEqual([1, 2, 3])
    expect(store.sessionPassages).toHaveLength(3)
    expect(store.sessionQuestionTotal).toBe(40)
    expect(store.sessionPassages.map(passage => passage.questions.length)).toEqual([13, 13, 14])
    expect(store.readingMinutes).toBe(60)
    expect(store.readingTimeRemaining).toBe(60 * 60)
  })

  it('can restrict reading practice to selected passages and custom time', () => {
    const store = useReadingStore()

    store.configureSession('practice', [3, 1, 3], 35)

    expect(store.selectedParts).toEqual([1, 3])
    expect(store.sessionPassages).toHaveLength(2)
    expect(store.readingMinutes).toBe(35)
    expect(store.readingTimeRemaining).toBe(35 * 60)
  })

  it('submits the full reading mock as one 40-question module', () => {
    const store = useReadingStore()
    store.configureSession('mock', [1, 2, 3])
    store.startReading()
    store.tickReading()
    store.passage.questions[0].userAnswer = 'answer one'
    const remaining = store.readingTimeRemaining
    store.submitAnswers()

    expect(store.advanceMockPassage()).toBe(true)
    expect(store.sessionIndex).toBe(1)
    expect(store.completedPassages[0]?.answers[1]).toBe('answer one')
    expect(store.readingTimeRemaining).toBe(remaining)
    expect(store.phase).toBe('reading')
    expect(store.timerRunning).toBe(true)

    store.submitAnswers()
    expect(store.advanceMockPassage()).toBe(true)
    store.submitAnswers()
    expect(store.completeCurrentMockPassage()).toBe(true)
    expect(store.allMockPassagesComplete).toBe(true)
  })
})
