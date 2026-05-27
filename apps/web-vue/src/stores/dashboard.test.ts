import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { XP_RULES } from '@/types'

const storage = new Map<string, string>()
const mocks = vi.hoisted(() => ({
  fetchPrivateProfile: vi.fn(),
  fetchDailyProgress: vi.fn(),
  fetchErrorLogs: vi.fn(),
  savePrivateProfileToCloud: vi.fn(),
  saveDailyProgressToCloud: vi.fn(),
  saveErrorLog: vi.fn(),
  logStudySession: vi.fn(),
  syncGamification: vi.fn(),
  authStore: { user: { id: 'user-1' } as { id: string } | null },
}))

vi.mock('@/services/dataService', () => ({
  fetchPrivateProfile: mocks.fetchPrivateProfile,
  fetchDailyProgress: mocks.fetchDailyProgress,
  fetchErrorLogs: mocks.fetchErrorLogs,
  savePrivateProfileToCloud: mocks.savePrivateProfileToCloud,
  saveDailyProgressToCloud: mocks.saveDailyProgressToCloud,
  saveErrorLog: mocks.saveErrorLog,
  logStudySession: mocks.logStudySession,
}))

vi.mock('@/stores/supabase-auth', () => ({
  useAuthStore: () => mocks.authStore,
}))

vi.mock('@/stores/gamification', () => ({
  useGamificationStore: () => ({
    syncFromCloud: mocks.syncGamification,
  }),
}))

import { useDashboardStore } from './dashboard'

describe('useDashboardStore cloud sync', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    storage.clear()
    vi.stubGlobal('window', {
      localStorage: {
        getItem: vi.fn((key: string) => storage.get(key) ?? null),
        setItem: vi.fn((key: string, value: string) => storage.set(key, value)),
        removeItem: vi.fn((key: string) => storage.delete(key)),
      },
    })
    ;[
      mocks.fetchPrivateProfile,
      mocks.fetchDailyProgress,
      mocks.fetchErrorLogs,
      mocks.savePrivateProfileToCloud,
      mocks.saveDailyProgressToCloud,
      mocks.saveErrorLog,
      mocks.logStudySession,
      mocks.syncGamification,
    ].forEach((mock) => mock.mockReset())
    mocks.fetchPrivateProfile.mockResolvedValue(null)
    mocks.fetchDailyProgress.mockResolvedValue(null)
    mocks.fetchErrorLogs.mockResolvedValue([])
    mocks.savePrivateProfileToCloud.mockResolvedValue(undefined)
    mocks.saveDailyProgressToCloud.mockResolvedValue(undefined)
    mocks.logStudySession.mockResolvedValue('session-1')
    mocks.syncGamification.mockResolvedValue(undefined)
    mocks.authStore.user = { id: 'user-1' }
  })

  it('does not create an empty cloud progress row on first sync', async () => {
    const store = useDashboardStore()

    await store.syncFromCloud('user-1')

    expect(mocks.saveDailyProgressToCloud).not.toHaveBeenCalled()
  })

  it('awaits cloud profile persistence so settings can show failures', async () => {
    const store = useDashboardStore()
    store.connectCloudUser('user-1')
    mocks.savePrivateProfileToCloud.mockRejectedValue(new Error('network down'))

    await expect(store.savePrivateProfile({ learnerName: '她' })).rejects.toThrow('network down')
    expect(store.syncError).toBe('network down')
  })

  it('ignores stale cloud sync results after the active user changes', async () => {
    let resolveProfile: (profile: { learnerName: string; currentBand: number; targetBand: number }) => void = () => {}
    mocks.fetchPrivateProfile.mockReturnValue(new Promise((resolve) => {
      resolveProfile = resolve
    }))
    const store = useDashboardStore()

    const sync = store.syncFromCloud('user-1')
    store.connectCloudUser(null)
    resolveProfile({ learnerName: 'Cloud learner', currentBand: 7, targetBand: 8 })
    await sync

    expect(store.privateProfile.learnerName).not.toBe('Cloud learner')
    expect(store.targetScore).not.toBe(8)
  })

  it('keeps newer local daily progress instead of overwriting it with older cloud data', async () => {
    const store = useDashboardStore()
    store.connectCloudUser('user-1')
    const localDoneTask = store.tasks[0]
    const localProgress = {
      date: store.today,
      doneTaskIds: [localDoneTask.id],
      updatedAt: '2026-05-27T02:00:00.000Z',
    }
    storage.set('xiaoxiao-ielts-daily-progress:user-1', JSON.stringify(localProgress))
    mocks.fetchDailyProgress.mockResolvedValue({
      date: store.today,
      doneTaskIds: [],
      updatedAt: '2026-05-27T01:00:00.000Z',
    })

    await store.syncFromCloud('user-1')

    expect(store.tasks.find(task => task.id === localDoneTask.id)?.done).toBe(true)
    expect(mocks.saveDailyProgressToCloud).toHaveBeenCalledWith(localProgress, 'user-1')
  })

  it('keeps task toggles usable when browser storage rejects writes', () => {
    vi.stubGlobal('window', {
      localStorage: {
        getItem: vi.fn((key: string) => storage.get(key) ?? null),
        setItem: vi.fn(() => {
          throw new Error('quota exceeded')
        }),
        removeItem: vi.fn((key: string) => storage.delete(key)),
      },
    })
    const store = useDashboardStore()
    const firstTask = store.tasks[0]

    expect(() => store.toggleTask(firstTask.id)).not.toThrow()
    expect(store.tasks[0].done).toBe(true)
    expect(store.syncError).toContain('浏览器存储空间不足')
  })

  it('records one signed-in study session when all daily tasks are complete', async () => {
    const store = useDashboardStore()
    store.connectCloudUser('user-1')
    store.tasks.forEach((task, index) => {
      task.done = index < store.tasks.length - 1
    })
    const lastTask = store.tasks[store.tasks.length - 1]

    store.toggleTask(lastTask.id)

    await vi.waitFor(() => {
      expect(mocks.logStudySession).toHaveBeenCalledTimes(1)
    })
    expect(mocks.logStudySession).toHaveBeenCalledWith(
      'user-1',
      'review',
      0,
      XP_RULES.daily_task_all_done,
      { date: store.today, requestId: `daily-all-done-${store.today}` },
    )
    expect(mocks.syncGamification).toHaveBeenCalledWith('user-1')

    store.toggleTask(lastTask.id)
    store.toggleTask(lastTask.id)
    await Promise.resolve()

    expect(mocks.logStudySession).toHaveBeenCalledTimes(1)
  })
})
