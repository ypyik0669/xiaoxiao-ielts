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
  it('falls back to system when the saved value is missing or invalid', () => {
    expect(readThemePreference(createStorage())).toBe('system')
    expect(readThemePreference(createStorage('sepia'))).toBe('system')
  })

  it('persists explicit user theme preferences', () => {
    const storage = createStorage()

    writeThemePreference('light', storage)

    expect(readThemePreference(storage)).toBe('light')
  })

  it('resolves system preference from the current media result', () => {
    expect(resolveThemePreference('system', true)).toBe('dark')
    expect(resolveThemePreference('system', false)).toBe('light')
    expect(resolveThemePreference('dark', false)).toBe('dark')
  })

  it('applies the resolved theme and original preference to the document root', () => {
    const root = {
      dataset: {},
      style: {},
    } as HTMLElement

    const resolved = applyThemePreference('system', root, false)

    expect(resolved).toBe('light')
    expect(root.dataset.theme).toBe('light')
    expect(root.dataset.themePreference).toBe('system')
    expect(root.style.colorScheme).toBe('light')
  })
})
