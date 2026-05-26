import { defineStore } from 'pinia'
import { ref } from 'vue'
import { supabase } from '@/lib/supabase'
import { setAuthRememberPreference } from '@/services/authRemember'
import type { Session, User } from '@supabase/supabase-js'

const AUTH_SESSION_TIMEOUT_MS = 6000
const AUTH_REQUEST_TIMEOUT_MS = 20000

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const isLoggedIn = ref(false)
  const loading = ref(false)
  const initialized = ref(false)
  let subscriptionInitialized = false
  let initializePromise: Promise<void> | null = null

  function configurationError() {
    return new Error('Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.')
  }

  function toError(error: unknown) {
    return error instanceof Error ? error : new Error('Authentication failed.')
  }

  async function checkSession() {
    if (!supabase) {
      user.value = null
      isLoggedIn.value = false
      return
    }
    const { data } = await withTimeout(
      supabase.auth.getSession(),
      AUTH_SESSION_TIMEOUT_MS,
      'Authentication session lookup timed out.',
    )
    user.value = data.session?.user ?? null
    isLoggedIn.value = !!data.session
  }

  function setAuthData(data: { user: User | null }) {
    user.value = data.user
    isLoggedIn.value = !!data.user
  }

  async function initialize() {
    if (initializePromise) return initializePromise
    initializePromise = initializeAuth()
    return initializePromise
  }

  async function initializeAuth() {
    if (!supabase) {
      setAuthData({ user: null })
      initialized.value = true
      return
    }

    if (!subscriptionInitialized) {
      supabase.auth.onAuthStateChange((_event, session: Session | null) => {
        setAuthData({ user: session?.user ?? null })
      })
      subscriptionInitialized = true
    }

    try {
      await checkSession()
    } catch {
      setAuthData({ user: null })
    } finally {
      initialized.value = true
    }
  }

  async function signUp(email: string, password: string, options: { rememberMe?: boolean } = {}) {
    if (!supabase) return { data: null, error: configurationError() }
    loading.value = true
    try {
      setAuthRememberPreference(Boolean(options.rememberMe), email)
      const { data, error } = await withTimeout(
        supabase.auth.signUp({ email, password }),
        AUTH_REQUEST_TIMEOUT_MS,
        'Authentication request timed out. Please try again.',
      )
      if (data.user) setAuthData({ user: data.user })
      return { data, error }
    } catch (error) {
      return { data: null, error: toError(error) }
    } finally {
      loading.value = false
    }
  }

  async function signIn(email: string, password: string, options: { rememberMe?: boolean } = {}) {
    if (!supabase) return { data: null, error: configurationError() }
    loading.value = true
    try {
      setAuthRememberPreference(Boolean(options.rememberMe), email)
      const { data, error } = await withTimeout(
        supabase.auth.signInWithPassword({ email, password }),
        AUTH_REQUEST_TIMEOUT_MS,
        'Authentication request timed out. Please try again.',
      )
      if (data.user) setAuthData({ user: data.user })
      return { data, error }
    } catch (error) {
      return { data: null, error: toError(error) }
    } finally {
      loading.value = false
    }
  }

  async function signOut() {
    if (!supabase) {
      user.value = null
      isLoggedIn.value = false
      return
    }
    await supabase.auth.signOut()
    user.value = null
    isLoggedIn.value = false
  }

  return { user, isLoggedIn, loading, initialized, initialize, checkSession, signUp, signIn, signOut }
})

async function withTimeout<T>(promise: Promise<T>, timeoutMs: number, message: string): Promise<T> {
  let timeoutId: ReturnType<typeof setTimeout> | undefined
  try {
    return await Promise.race([
      promise,
      new Promise<T>((_, reject) => {
        timeoutId = setTimeout(() => reject(new Error(message)), timeoutMs)
      }),
    ])
  } finally {
    if (timeoutId) clearTimeout(timeoutId)
  }
}
