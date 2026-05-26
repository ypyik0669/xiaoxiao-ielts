import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import type { CloudLearningStats } from '@/services/dataService'

const storage = new Map<string, string>()
const mocks = vi.hoisted(() => ({
  fetchLearningStats: vi.fn(),
}))

vi.mock('@/services/dataService', () => ({
  fetchLearningStats: mocks.fetchLearningStats,
}))

import { useGamificationStore } from './gamification'

describe('useGamificationStore cloud sync', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    storage.clear()
    vi.stubGlobal('localStorage', {
      getItem: vi.fn((key: string) => storage.get(key) ?? null),
      setItem: vi.fn((key: string, value: string) => storage.set(key, value)),
      removeItem: vi.fn((key: string) => storage.delete(key)),
    })
    mocks.fetchLearningStats.mockReset()
  })

  it('ignores stale cloud stats after the active user changes', async () => {
    let resolveStats: (stats: CloudLearningStats) => void = () => {}
    mocks.fetchLearningStats.mockReturnValue(new Promise((resolve) => {
      resolveStats = resolve
    }))
    const store = useGamificationStore()

    const sync = store.syncFromCloud('user-1')
    store.connectCloudUser(null)
    resolveStats(makeCloudStats({ totalXP: 500, currentStreak: 9 }))
    await sync

    expect(store.stats.totalXP).toBe(0)
    expect(store.stats.currentStreak).toBe(0)
    expect(storage.get('bandboost_gamification:anonymous')).toBeUndefined()
  })

  it('keeps local gamification progress when browser storage rejects writes', () => {
    vi.stubGlobal('localStorage', {
      getItem: vi.fn(() => null),
      setItem: vi.fn(() => {
        throw new Error('quota exceeded')
      }),
      removeItem: vi.fn(),
    })
    const store = useGamificationStore()

    expect(() => store.logActivity('flashcard_session')).not.toThrow()
    expect(store.stats.totalXP).toBe(10)
    expect(store.stats.flashcardReviewCount).toBe(1)
  })
})

function makeCloudStats(overrides: Partial<CloudLearningStats> = {}): CloudLearningStats {
  return {
    totalXP: 0,
    currentStreak: 0,
    bestStreak: 0,
    draft2Count: 0,
    retakeCount: 0,
    flashcardReviewCount: 0,
    errorLogCount: 0,
    mockTestCount: 0,
    earnedBadgeIds: [],
    lastStudyDate: '2026-05-26',
    recoveryCards: 0,
    weeklyMockCompleted: false,
    ...overrides,
  }
}
