export const AUTH_REMEMBER_ME_KEY = 'ielts.auth.rememberMe'
export const AUTH_REMEMBERED_EMAIL_KEY = 'ielts.auth.rememberedEmail'

export function setAuthRememberPreference(remember: boolean, email: string) {
  const storage = readLocalStorage()
  if (!storage) return

  if (remember) {
    storage.setItem(AUTH_REMEMBER_ME_KEY, 'true')
    storage.setItem(AUTH_REMEMBERED_EMAIL_KEY, email.trim())
    return
  }

  storage.removeItem(AUTH_REMEMBER_ME_KEY)
  storage.removeItem(AUTH_REMEMBERED_EMAIL_KEY)
}

export function isRememberMeEnabled() {
  return readLocalStorage()?.getItem(AUTH_REMEMBER_ME_KEY) === 'true'
}

export function getRememberedEmail() {
  return readLocalStorage()?.getItem(AUTH_REMEMBERED_EMAIL_KEY) ?? ''
}

export const authSessionStorage: Storage = {
  get length() {
    return preferredSessionStorage()?.length ?? 0
  },
  clear() {
    preferredSessionStorage()?.clear()
  },
  getItem(key: string) {
    return preferredSessionStorage()?.getItem(key) ?? null
  },
  key(index: number) {
    return preferredSessionStorage()?.key(index) ?? null
  },
  removeItem(key: string) {
    readLocalStorage()?.removeItem(key)
    readSessionStorage()?.removeItem(key)
  },
  setItem(key: string, value: string) {
    preferredSessionStorage()?.setItem(key, value)
  },
}

function preferredSessionStorage(): Storage | null {
  return isRememberMeEnabled() ? readLocalStorage() : readSessionStorage()
}

function readLocalStorage(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage
  } catch {
    return null
  }
}

function readSessionStorage(): Storage | null {
  try {
    return typeof sessionStorage === 'undefined' ? null : sessionStorage
  } catch {
    return null
  }
}
