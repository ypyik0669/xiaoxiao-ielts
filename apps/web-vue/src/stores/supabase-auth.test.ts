import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'

const mocks = vi.hoisted(() => ({
  getSession: vi.fn(),
  signInWithPassword: vi.fn(),
  signUp: vi.fn(),
  signOut: vi.fn(),
  onAuthStateChange: vi.fn(),
}))

vi.mock('@/lib/supabase', () => ({
  supabase: {
    auth: {
      getSession: mocks.getSession,
      signInWithPassword: mocks.signInWithPassword,
      signUp: mocks.signUp,
      signOut: mocks.signOut,
      onAuthStateChange: mocks.onAuthStateChange,
    },
  },
}))

import { useAuthStore } from './supabase-auth'

describe('useAuthStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    Object.values(mocks).forEach((mock) => mock.mockReset())
  })

  it('clears loading when sign in throws before returning a Supabase response', async () => {
    const auth = useAuthStore()
    mocks.signInWithPassword.mockRejectedValue(new Error('network down'))

    const result = await auth.signIn('test@example.com', 'password')

    expect(result.error?.message).toBe('network down')
    expect(auth.loading).toBe(false)
    expect(auth.isLoggedIn).toBe(false)
  })

  it('initializes the current session and follows auth state changes globally', async () => {
    const initialUser = { id: 'user-1', email: 'one@example.com' }
    const nextUser = { id: 'user-2', email: 'two@example.com' }
    const authCallback: {
      current?: (event: string, session: { user: typeof nextUser } | null) => void
    } = {}
    mocks.getSession.mockResolvedValue({ data: { session: { user: initialUser } } })
    mocks.onAuthStateChange.mockImplementation((callback) => {
      authCallback.current = callback
      return { data: { subscription: { unsubscribe: vi.fn() } } }
    })

    const auth = useAuthStore()
    await auth.initialize()

    expect(auth.user?.id).toBe('user-1')
    expect(auth.isLoggedIn).toBe(true)
    expect(mocks.onAuthStateChange).toHaveBeenCalledTimes(1)

    authCallback.current?.('SIGNED_IN', { user: nextUser })
    expect(auth.user?.id).toBe('user-2')

    authCallback.current?.('SIGNED_OUT', null)
    expect(auth.user).toBeNull()
    expect(auth.isLoggedIn).toBe(false)
  })
})
