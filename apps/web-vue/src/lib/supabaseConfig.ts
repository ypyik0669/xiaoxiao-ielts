const PLACEHOLDER_VALUES = new Set([
  'https://your-project.supabase.co',
  'your-supabase-publishable-or-anon-key',
])

export function isValidSupabaseConfig(url: string, anonKey: string): boolean {
  const trimmedUrl = url.trim()
  const trimmedKey = anonKey.trim()
  if (!trimmedUrl || !trimmedKey) return false
  if (PLACEHOLDER_VALUES.has(trimmedUrl) || PLACEHOLDER_VALUES.has(trimmedKey)) return false

  try {
    const parsed = new URL(trimmedUrl)
    return parsed.protocol === 'https:' && parsed.hostname.endsWith('.supabase.co')
  } catch {
    return false
  }
}
