export const THEME_STORAGE_KEY = 'xiaoxiao-ielts-theme'

export type ThemePreference = 'system' | 'light' | 'dark'
export type ResolvedTheme = 'light' | 'dark'

const THEME_PREFERENCES: ThemePreference[] = ['system', 'light', 'dark']

export function isThemePreference(value: unknown): value is ThemePreference {
  return typeof value === 'string' && THEME_PREFERENCES.includes(value as ThemePreference)
}

export function resolveThemePreference(preference: ThemePreference, systemPrefersDark: boolean): ResolvedTheme {
  if (preference === 'system') return systemPrefersDark ? 'dark' : 'light'
  return preference
}

export function readThemePreference(storage = getLocalStorage()): ThemePreference {
  const saved = storage?.getItem(THEME_STORAGE_KEY)
  return isThemePreference(saved) ? saved : 'system'
}

export function writeThemePreference(preference: ThemePreference, storage = getLocalStorage()) {
  storage?.setItem(THEME_STORAGE_KEY, preference)
}

export function applyThemePreference(
  preference: ThemePreference,
  root: HTMLElement = document.documentElement,
  systemPrefersDark = getSystemPrefersDark(),
): ResolvedTheme {
  const resolvedTheme = resolveThemePreference(preference, systemPrefersDark)
  root.dataset.theme = resolvedTheme
  root.dataset.themePreference = preference
  root.style.colorScheme = resolvedTheme
  return resolvedTheme
}

export function getSystemPrefersDark(): boolean {
  return typeof window !== 'undefined'
    && typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-color-scheme: dark)').matches
}

function getLocalStorage(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage
  } catch {
    return null
  }
}
