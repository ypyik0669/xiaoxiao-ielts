import { describe, expect, it, vi } from 'vitest'
import {
  applyLocale,
  LOCALE_STORAGE_KEY,
  readLocalePreference,
  t,
  writeLocalePreference,
} from './i18n'

function createStorage(initialValue?: string): Storage {
  const values = new Map<string, string>()
  if (initialValue) values.set(LOCALE_STORAGE_KEY, initialValue)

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

describe('i18n preferences', () => {
  it('falls back to Chinese when no supported locale is stored', () => {
    expect(readLocalePreference(createStorage())).toBe('zh-CN')
    expect(readLocalePreference(createStorage('fr-FR'))).toBe('zh-CN')
  })

  it('persists supported locale choices', () => {
    const storage = createStorage()

    writeLocalePreference('en-US', storage)

    expect(readLocalePreference(storage)).toBe('en-US')
  })

  it('translates high-traffic labels with parameter interpolation', () => {
    expect(t('en-US', 'settings.cloudSignedIn', { email: 'learner@example.com' }))
      .toBe('Signed in: learner@example.com')
    expect(t('zh-CN', 'settings.signIn')).toBe('登录')
  })

  it('applies the locale to the document root language', () => {
    const root = { lang: '' } as HTMLElement

    applyLocale('en-US', root)

    expect(root.lang).toBe('en-US')
  })
})
