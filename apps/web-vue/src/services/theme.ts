export const THEME_STORAGE_KEY = 'xiaoxiao-ielts-theme'

export type ThemePreference = 'system' | 'light' | 'dark'
export type ResolvedTheme = 'dark'

const FIXED_THEME: ResolvedTheme = 'dark'

export function isThemePreference(value: unknown): value is ThemePreference {
  return value === FIXED_THEME
}

export function resolveThemePreference(_preference: ThemePreference, _systemPrefersDark: boolean): ResolvedTheme {
  return FIXED_THEME
}

export function readThemePreference(storage = getLocalStorage()): ThemePreference {
  const saved = storage?.getItem(THEME_STORAGE_KEY)
  return isThemePreference(saved) ? saved : FIXED_THEME
}

export function writeThemePreference(_preference: ThemePreference, storage = getLocalStorage()) {
  storage?.setItem(THEME_STORAGE_KEY, FIXED_THEME)
}

export function applyThemePreference(
  _preference: ThemePreference = FIXED_THEME,
  root: HTMLElement = document.documentElement,
  _systemPrefersDark = true,
): ResolvedTheme {
  root.dataset.theme = FIXED_THEME
  root.dataset.themePreference = FIXED_THEME
  root.style.colorScheme = FIXED_THEME
  return FIXED_THEME
}

function getLocalStorage(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage
  } catch {
    return null
  }
}
