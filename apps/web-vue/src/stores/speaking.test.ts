import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'

const mocks = vi.hoisted(() => ({
  scoreSpeakingWithAI: vi.fn(),
  logStudySession: vi.fn(),
  saveSpeakingAttempt: vi.fn(),
  authStore: { user: null as { id: string } | null },
}))

vi.mock('@/services/speakingScoring', () => ({
  scoreSpeakingWithAI: mocks.scoreSpeakingWithAI,
}))

vi.mock('@/services/dataService', () => ({
  logStudySession: mocks.logStudySession,
  saveSpeakingAttempt: mocks.saveSpeakingAttempt,
}))

vi.mock('@/stores/supabase-auth', () => ({
  useAuthStore: () => mocks.authStore,
}))

import { useSpeakingStore } from './speaking'

describe('useSpeakingStore recording scoring', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    mocks.scoreSpeakingWithAI.mockReset()
    mocks.logStudySession.mockReset()
    mocks.saveSpeakingAttempt.mockReset()
    mocks.authStore.user = null
  })

  it('rejects empty or sub-second recordings before spending AI quota', async () => {
    const store = useSpeakingStore()
    store.startRecording()
    store.stopRecording()

    await store.scoreRecording(new Blob())

    expect(mocks.scoreSpeakingWithAI).not.toHaveBeenCalled()
    expect(store.scoringError).toBe('录音太短，请至少录满 1 秒后再评分。')
    expect(store.isScoring).toBe(false)
  })
})
