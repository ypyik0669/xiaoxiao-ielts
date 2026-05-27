import { beforeEach, describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useReadingStore } from './reading'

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

  it('scores normalized IELTS answers instead of exact raw strings', () => {
    const store = useReadingStore()
    store.passage.questions[0].correctAnswer = 'tickets'
    store.passage.questions[0].userAnswer = 'Ticket'

    expect(store.correctCount).toBe(1)
  })
})
