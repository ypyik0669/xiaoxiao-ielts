import { defineStore } from 'pinia'
import { ref } from 'vue'
import { supabase } from '@/lib/supabase'
import type { User } from '@supabase/supabase-js'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const isLoggedIn = ref(false)
  const loading = ref(false)

  function configurationError() {
    return new Error('Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.')
  }

  async function checkSession() {
    if (!supabase) {
      user.value = null
      isLoggedIn.value = false
      return
    }
    const { data } = await supabase.auth.getSession()
    user.value = data.session?.user ?? null
    isLoggedIn.value = !!data.session
  }

  function setAuthData(data: { user: User | null }) {
    user.value = data.user
    isLoggedIn.value = !!data.user
  }

  async function signUp(email: string, password: string) {
    if (!supabase) return { data: null, error: configurationError() }
    loading.value = true
    const { data, error } = await supabase.auth.signUp({ email, password })
    if (data.user) setAuthData({ user: data.user })
    loading.value = false
    return { data, error }
  }

  async function signIn(email: string, password: string) {
    if (!supabase) return { data: null, error: configurationError() }
    loading.value = true
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (data.user) setAuthData({ user: data.user })
    loading.value = false
    return { data, error }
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

  return { user, isLoggedIn, loading, checkSession, signUp, signIn, signOut }
})
