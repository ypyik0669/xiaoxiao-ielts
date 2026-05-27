import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import type { CloudLearningStats } from '@/services/dataService'

const storage = new Map<string, string>()
const mocks = vi.hoisted(() => ({
  fetchLearningStats: vi.fn(),
  recordRewardClaim: vi.fn(),
  recordStreakRepair: vi.fn(),
}))

vi.mock('@/services/dataService', () => ({
  fetchLearningStats: mocks.fetchLearningStats,
  recordRewardClaim: mocks.recordRewardClaim,
  recordStreakRepair: mocks.recordStreakRepair,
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
    mocks.recordRewardClaim.mockReset()
    mocks.recordStreakRepair.mockReset()
    mocks.recordRewardClaim.mockResolvedValue('claim-1')
    mocks.recordStreakRepair.mockResolvedValue('repair-1')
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
    expect(storage.get('xiaoxiao_ielts_gamification:anonymous')).toBeUndefined()
    expect(storage.get(['band' + 'boost', 'gamification'].join('_') + ':anonymous')).toBeUndefined()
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
    expect(store.syncError).toContain('浏览器存储空间不足')
  })

  it('preserves real stats that happen to match the old demo seed values', () => {
    storage.set('xiaoxiao_ielts_gamification:anonymous', JSON.stringify({
      totalXP: 320,
      currentStreak: 7,
      bestStreak: 12,
      draft2Count: 4,
      retakeCount: 3,
      flashcardReviewCount: 45,
      errorLogCount: 8,
      mockTestCount: 1,
      earnedBadgeIds: ['streak_7'],
      lastStudyDate: '2026-05-27',
      recoveryCards: 0,
      weeklyMockCompleted: false,
      claimedRewardDays: [],
      repairedDates: [],
    }))

    const store = useGamificationStore()

    expect(store.stats.totalXP).toBe(320)
    expect(store.stats.currentStreak).toBe(7)
  })

  it('claims a reached cash reward once for the active account', async () => {
    const store = useGamificationStore()
    store.connectCloudUser('user-1')
    store.stats.currentStreak = 20

    const claimed = await store.claimReward(20, true)
    const duplicate = await store.claimReward(20, true)

    expect(claimed?.amountYuan).toBe(50)
    expect(duplicate).toBeNull()
    expect(store.stats.claimedRewardDays).toEqual([20])
    expect(mocks.recordRewardClaim).toHaveBeenCalledTimes(1)
  })

  it('does not claim a cash reward until all daily tasks are complete', async () => {
    const store = useGamificationStore()
    store.connectCloudUser('user-1')
    store.stats.currentStreak = 20

    await expect(store.claimReward(20, false)).rejects.toThrow('Complete today tasks before claiming this reward.')
    expect(mocks.recordRewardClaim).not.toHaveBeenCalled()
  })

  it('records a puzzle repair once and extends the repaired streak locally', async () => {
    const store = useGamificationStore()
    store.connectCloudUser('user-1')
    store.stats.currentStreak = 4
    store.stats.bestStreak = 6
    store.stats.lastStudyDate = '2026-05-24'

    await store.repairMissedDate('2026-05-25', '2026-05-26', 3)
    await store.repairMissedDate('2026-05-25', '2026-05-26', 3)

    expect(store.stats.currentStreak).toBe(5)
    expect(store.stats.bestStreak).toBe(6)
    expect(store.stats.repairedDates).toEqual(['2026-05-25'])
    expect(mocks.recordStreakRepair).toHaveBeenCalledTimes(1)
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
    claimedRewardDays: [],
    repairedDates: [],
    ...overrides,
  }
}
