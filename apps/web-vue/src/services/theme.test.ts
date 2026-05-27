import { describe, expect, it, vi } from 'vitest'
import {
  applyThemePreference,
  readThemePreference,
  resolveThemePreference,
  THEME_STORAGE_KEY,
  writeThemePreference,
} from './theme'

function createStorage(initialValue?: string): Storage {
  const values = new Map<string, string>()
  if (initialValue) values.set(THEME_STORAGE_KEY, initialValue)

  return {
    get length() {
      return values.size
    },
    clear: vi.fn(() => values.clear()),
    getItem: vi.fn((key: string) => values.get(key) ?? null),
    key: vi.fn((index: number) => [...values.keys()][index] ?? null),
    removeItem: vi.fn((key: string) => values.delete(key)),
    setItem: vi.fn((key: string, value: string) => values.set(key, value)),
  }
}

describe('theme preferences', () => {
  it('falls back to dark when the saved value is missing or invalid', () => {
    expect(readThemePreference(createStorage())).toBe('dark')
    expect(readThemePreference(createStorage('sepia'))).toBe('dark')
  })

  it('ignores legacy light and system preferences', () => {
    expect(readThemePreference(createStorage('light'))).toBe('dark')
    expect(readThemePreference(createStorage('system'))).toBe('dark')
  })

  it('persists only the fixed dark preference', () => {
    const storage = createStorage()

    writeThemePreference('dark', storage)

    expect(readThemePreference(storage)).toBe('dark')
  })

  it('always resolves to dark regardless of system preference', () => {
    expect(resolveThemePreference('system', true)).toBe('dark')
    expect(resolveThemePreference('system', false)).toBe('dark')
    expect(resolveThemePreference('light', false)).toBe('dark')
    expect(resolveThemePreference('dark', false)).toBe('dark')
  })

  it('applies dark theme to the document root even when legacy system preference is passed', () => {
    const root = {
      dataset: {},
      style: {},
    } as HTMLElement

    const resolved = applyThemePreference('system', root, false)

    expect(resolved).toBe('dark')
    expect(root.dataset.theme).toBe('dark')
    expect(root.dataset.themePreference).toBe('dark')
    expect(root.style.colorScheme).toBe('dark')
  })
})
