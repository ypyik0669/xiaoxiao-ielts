import { describe, expect, it } from 'vitest'
import { isValidSupabaseConfig } from './supabaseConfig'

describe('isValidSupabaseConfig', () => {
  it('rejects empty and placeholder Supabase settings', () => {
    expect(isValidSupabaseConfig('', '')).toBe(false)
    expect(isValidSupabaseConfig('https://your-project.supabase.co', 'your-supabase-publishable-or-anon-key')).toBe(false)
  })

  it('requires a Supabase URL and a non-placeholder anon key', () => {
    expect(isValidSupabaseConfig('not-a-url', 'real-anon-key')).toBe(false)
    expect(isValidSupabaseConfig('https://example.com', 'real-anon-key')).toBe(false)
    expect(isValidSupabaseConfig('https://abc123.supabase.co', 'real-anon-key')).toBe(true)
  })
})
