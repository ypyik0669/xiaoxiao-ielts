import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  authSessionStorage,
  getRememberedEmail,
  isRememberMeEnabled,
  setAuthRememberPreference,
} from './authRemember'

const local = new Map<string, string>()
const session = new Map<string, string>()

describe('auth remember me preferences', () => {
  beforeEach(() => {
    local.clear()
    session.clear()
    vi.stubGlobal('localStorage', {
      getItem: vi.fn((key: string) => local.get(key) ?? null),
      setItem: vi.fn((key: string, value: string) => local.set(key, value)),
      removeItem: vi.fn((key: string) => local.delete(key)),
    })
    vi.stubGlobal('sessionStorage', {
      getItem: vi.fn((key: string) => session.get(key) ?? null),
      setItem: vi.fn((key: string, value: string) => session.set(key, value)),
      removeItem: vi.fn((key: string) => session.delete(key)),
    })
  })

  it('stores the preferred email and persistent-session flag when remember me is enabled', () => {
    setAuthRememberPreference(true, ' girlfriend@example.com ')

    expect(isRememberMeEnabled()).toBe(true)
    expect(getRememberedEmail()).toBe('girlfriend@example.com')
  })

  it('clears the remembered email and persistent-session flag when remember me is disabled', () => {
    setAuthRememberPreference(true, 'girlfriend@example.com')

    setAuthRememberPreference(false, 'girlfriend@example.com')

    expect(isRememberMeEnabled()).toBe(false)
    expect(getRememberedEmail()).toBe('')
  })

  it('routes Supabase session storage to localStorage only when remember me is enabled', () => {
    setAuthRememberPreference(false, 'girlfriend@example.com')
    authSessionStorage.setItem('sb-token', 'session-token')

    expect(session.get('sb-token')).toBe('session-token')
    expect(local.get('sb-token')).toBeUndefined()

    setAuthRememberPreference(true, 'girlfriend@example.com')
    authSessionStorage.setItem('sb-token', 'local-token')

    expect(local.get('sb-token')).toBe('local-token')
  })
})
