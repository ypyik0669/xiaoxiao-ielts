import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import type { Flashcard } from '@/types'

const mocks = vi.hoisted(() => ({
  fetchFlashcards: vi.fn(),
  saveFlashcard: vi.fn(),
  logStudySession: vi.fn(),
  syncGamification: vi.fn(),
}))

vi.mock('@/services/dataService', () => ({
  fetchFlashcards: mocks.fetchFlashcards,
  saveFlashcard: mocks.saveFlashcard,
  logStudySession: mocks.logStudySession,
}))

vi.mock('@/stores/supabase-auth', () => ({
  useAuthStore: () => ({ user: { id: 'user-1' } }),
}))

vi.mock('@/stores/gamification', () => ({
  useGamificationStore: () => ({ syncFromCloud: mocks.syncGamification }),
}))

import { useFlashcardStore } from './flashcard'

describe('useFlashcardStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    Object.values(mocks).forEach((mock) => mock.mockReset())
    mocks.saveFlashcard.mockResolvedValue(undefined)
    mocks.logStudySession.mockResolvedValue('session-1')
    mocks.syncGamification.mockResolvedValue(undefined)
  })

  it('does not show hardcoded seed cards when the logged-in cloud deck is empty', async () => {
    mocks.fetchFlashcards.mockResolvedValue([])
    const store = useFlashcardStore()

    await store.syncFromCloud('user-1')

    expect(store.cards).toEqual([])
    expect(store.dueCount).toBe(0)
  })

  it('records one real study session when a due flashcard session is completed', async () => {
    mocks.fetchFlashcards.mockResolvedValue([
      {
        id: 'card-1',
        front: 'front',
        back: 'back',
        skillTags: ['W'],
        example: 'example front',
        reviewMode: 'cloze',
        nextReview: '2026-05-24',
        intervalDays: 1,
        easeFactor: 2.5,
        reviewCount: 0,
      },
    ])
    const store = useFlashcardStore()
    await store.syncFromCloud('user-1')

    await store.rateCard(2)

    expect(store.sessionComplete).toBe(true)
    expect(mocks.logStudySession).toHaveBeenCalledTimes(1)
    expect(mocks.logStudySession).toHaveBeenCalledWith(
      'user-1',
      'vocab',
      10,
      10,
      expect.objectContaining({ requestId: expect.stringMatching(/^flashcard-/) }),
    )
    expect(mocks.syncGamification).toHaveBeenCalledWith('user-1')
  })

  it('ignores stale cloud decks after the active user changes', async () => {
    let resolveCards: (cards: Flashcard[]) => void = () => {}
    mocks.fetchFlashcards.mockReturnValue(new Promise((resolve) => {
      resolveCards = resolve
    }))
    const store = useFlashcardStore()

    const sync = store.syncFromCloud('user-1')
    store.connectCloudUser(null)
    resolveCards([
      {
        id: 'card-1',
        front: 'front',
        back: 'back',
        skillTags: ['W'],
        example: 'example front',
        reviewMode: 'cloze',
        nextReview: '2026-05-24',
        intervalDays: 1,
        easeFactor: 2.5,
        reviewCount: 0,
      },
    ])
    await sync

    expect(store.cards).toEqual([])
    expect(store.dueCount).toBe(0)
  })
})
