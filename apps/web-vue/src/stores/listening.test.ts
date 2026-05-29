import { beforeEach, describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useListeningStore } from './listening'
import { getListeningAnswerKey } from '@/services/objectiveAnswerKeys.local'
import { getListeningPlaybackScript } from '@/services/listeningPlayback.local'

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

  it('scores listening answers through the private answer key service', () => {
    const store = useListeningStore()
    const answerKey = getListeningAnswerKey(store.section.id, store.section.questions[0].id)
    expect(answerKey).toBeTruthy()
    store.section.questions[0].userAnswer = answerKey!.correctAnswer
    store.submitAnswers(1)

    expect(store.correctCount).toBe(1)
  })

  it('builds a full listening mock session in IELTS part order', () => {
    const store = useListeningStore()

    store.configureSession('mock', [2])

    expect(store.selectedParts).toEqual([1, 2, 3, 4])
    expect(store.sessionSections).toHaveLength(4)
    expect(store.sessionQuestionTotal).toBe(40)
    expect(store.sessionMinutes).toBe(32)
    expect(store.sessionSections.map(section => section.sectionNumber)).toEqual([1, 2, 3, 4])
    expect(store.section.questions).toHaveLength(10)
    expect(getListeningPlaybackScript(store.section.id)).toContain('Resident:')
    expect('transcript' in store.section).toBe(false)
  })

  it('can restrict listening practice to selected parts', () => {
    const store = useListeningStore()

    store.configureSession('practice', [3, 1, 3], 18)

    expect(store.selectedParts).toEqual([1, 3])
    expect(store.sessionSections.map(section => section.sectionNumber)).toEqual([1, 3])
    expect(store.sessionMinutes).toBe(18)
  })

  it('submits the full listening mock as one 40-question module', () => {
    const store = useListeningStore()
    store.configureSession('mock', [1, 2, 3, 4])

    store.finishPlaying()
    store.section.questions[0].userAnswer = 'answer one'
    store.submitAnswers()

    expect(store.advanceMockSection()).toBe(true)
    expect(store.completedSections[0]?.answers[1]).toBe('answer one')

    for (let index = 1; index < 4; index += 1) {
      store.finishPlaying()
      store.submitAnswers()
      if (index < 3) {
        expect(store.advanceMockSection()).toBe(true)
      } else {
        expect(store.completeCurrentMockSection()).toBe(true)
      }
    }

    expect(store.allMockSectionsComplete).toBe(true)
  })
})
