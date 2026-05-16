import { defineStore } from 'pinia'
import { ref } from 'vue'
import { supabase } from '@/lib/supabase'
import type { User } from '@supabase/supabase-js'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const isLoggedIn = ref(false)
  const loading = ref(false)

  async function checkSession() {
    const { data } = await supabase.auth.getSession()
    user.value = data.session?.user ?? null
    isLoggedIn.value = !!data.session
  }

  async function signUp(email: string, password: string) {
    loading.value = true
    const { data, error } = await supabase.auth.signUp({ email, password })
    loading.value = false
    return { data, error }
  }

  async function signIn(email: string, password: string) {
    loading.value = true
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (data.user) {
      user.value = data.user
      isLoggedIn.value = true
    }
    loading.value = false
    return { data, error }
  }

  async function signOut() {
    await supabase.auth.signOut()
    user.value = null
    isLoggedIn.value = false
  }

  return { user, isLoggedIn, loading, checkSession, signUp, signIn, signOut }
})
