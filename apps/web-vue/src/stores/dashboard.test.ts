import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'

const storage = new Map<string, string>()
const mocks = vi.hoisted(() => ({
  fetchPrivateProfile: vi.fn(),
  fetchDailyProgress: vi.fn(),
  fetchErrorLogs: vi.fn(),
  savePrivateProfileToCloud: vi.fn(),
  saveDailyProgressToCloud: vi.fn(),
  saveErrorLog: vi.fn(),
}))

vi.mock('@/services/dataService', () => ({
  fetchPrivateProfile: mocks.fetchPrivateProfile,
  fetchDailyProgress: mocks.fetchDailyProgress,
  fetchErrorLogs: mocks.fetchErrorLogs,
  savePrivateProfileToCloud: mocks.savePrivateProfileToCloud,
  saveDailyProgressToCloud: mocks.saveDailyProgressToCloud,
  saveErrorLog: mocks.saveErrorLog,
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
    Object.values(mocks).forEach((mock) => mock.mockReset())
    mocks.fetchPrivateProfile.mockResolvedValue(null)
    mocks.fetchDailyProgress.mockResolvedValue(null)
    mocks.fetchErrorLogs.mockResolvedValue([])
    mocks.savePrivateProfileToCloud.mockResolvedValue(undefined)
    mocks.saveDailyProgressToCloud.mockResolvedValue(undefined)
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
  })
})
