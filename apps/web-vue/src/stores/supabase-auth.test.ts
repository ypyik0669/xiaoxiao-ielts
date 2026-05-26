import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'

const mocks = vi.hoisted(() => ({
  getSession: vi.fn(),
  signInWithPassword: vi.fn(),
  signUp: vi.fn(),
  signOut: vi.fn(),
  onAuthStateChange: vi.fn(),
  setAuthRememberPreference: vi.fn(),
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

vi.mock('@/services/authRemember', () => ({
  setAuthRememberPreference: mocks.setAuthRememberPreference,
}))

import { useAuthStore } from './supabase-auth'

describe('useAuthStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.useRealTimers()
    Object.values(mocks).forEach((mock) => mock.mockReset())
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('clears loading when sign in throws before returning a Supabase response', async () => {
    const auth = useAuthStore()
    mocks.signInWithPassword.mockRejectedValue(new Error('network down'))

    const result = await auth.signIn('test@example.com', 'password')

    expect(result.error?.message).toBe('network down')
    expect(auth.loading).toBe(false)
    expect(auth.isLoggedIn).toBe(false)
  })

  it('finishes initialization when Supabase session lookup stalls', async () => {
    vi.useFakeTimers()
    mocks.getSession.mockReturnValue(new Promise(() => {}))
    mocks.onAuthStateChange.mockReturnValue({ data: { subscription: { unsubscribe: vi.fn() } } })
    const auth = useAuthStore()

    const initialize = auth.initialize()
    await vi.advanceTimersByTimeAsync(6000)
    await initialize

    expect(auth.initialized).toBe(true)
    expect(auth.isLoggedIn).toBe(false)
    vi.useRealTimers()
  })

  it('returns a timeout error when sign in stalls', async () => {
    vi.useFakeTimers()
    mocks.signInWithPassword.mockReturnValue(new Promise(() => {}))
    const auth = useAuthStore()

    const signIn = auth.signIn('test@example.com', 'password')
    await vi.advanceTimersByTimeAsync(20000)
    const result = await signIn

    expect(result.error?.message).toBe('Authentication request timed out. Please try again.')
    expect(auth.loading).toBe(false)
    vi.useRealTimers()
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

  it('applies remember-me preference before signing in so Supabase stores the session in the right storage', async () => {
    const user = { id: 'user-1', email: 'girlfriend@example.com' }
    mocks.signInWithPassword.mockResolvedValue({ data: { user }, error: null })
    const auth = useAuthStore()

    await auth.signIn('girlfriend@example.com', 'password', { rememberMe: true })

    expect(mocks.setAuthRememberPreference).toHaveBeenCalledWith(true, 'girlfriend@example.com')
    expect(mocks.signInWithPassword).toHaveBeenCalledWith({
      email: 'girlfriend@example.com',
      password: 'password',
    })
  })

  it('applies remember-me preference before signing up', async () => {
    const user = { id: 'user-1', email: 'girlfriend@example.com' }
    mocks.signUp.mockResolvedValue({ data: { user }, error: null })
    const auth = useAuthStore()

    await auth.signUp('girlfriend@example.com', 'password', { rememberMe: true })

    expect(mocks.setAuthRememberPreference).toHaveBeenCalledWith(true, 'girlfriend@example.com')
    expect(mocks.signUp).toHaveBeenCalledWith({
      email: 'girlfriend@example.com',
      password: 'password',
    })
  })
})
