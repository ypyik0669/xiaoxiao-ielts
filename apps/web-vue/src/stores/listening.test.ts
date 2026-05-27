import { beforeEach, describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useListeningStore } from './listening'

describe('useListeningStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('does not leak answer state from one store instance into the next', () => {
    const store = useListeningStore()
    store.section.questions[0].userAnswer = 'stale answer'

    setActivePinia(createPinia())
    const freshStore = useListeningStore()

    expect(freshStore.section.questions.every(question => question.userAnswer === '')).toBe(true)
  })

  it('scores normalized IELTS answers instead of exact raw strings', () => {
    const store = useListeningStore()
    store.section.questions[0].correctAnswer = 'car-park'
    store.section.questions[0].userAnswer = 'CAR PARK.'

    expect(store.correctCount).toBe(1)
  })
})
