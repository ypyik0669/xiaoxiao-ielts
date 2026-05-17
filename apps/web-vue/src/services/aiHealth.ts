import { FunctionsHttpError } from '@supabase/supabase-js'
import { isSupabaseConfigured, supabase } from '@/lib/supabase'

export interface AiHealthResult {
  ok: boolean
  provider: 'gemini'
  model: string
  latencyMs?: number
  message: string
  checkedAt: string
}

export async function checkAiHealth(): Promise<AiHealthResult> {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured.')
  }

  const { data: sessionData } = await supabase.auth.getSession()
  if (!sessionData.session) {
    throw new Error('请先登录，再检查 Gemini 连接状态。')
  }

  const { data, error } = await supabase.functions.invoke('ai-health', {
    body: { provider: 'gemini' },
    timeout: 25000,
  })

  if (error) {
    throw new Error(await readFunctionError(error))
  }

  return data as AiHealthResult
}

async function readFunctionError(error: unknown) {
  if (error instanceof FunctionsHttpError) {
    try {
      const body = await error.context.json()
      if (typeof body?.error === 'string' && body.error.trim()) {
        return body.error
      }
    } catch {
      // Fall back to generic SDK message.
    }
  }

  return error instanceof Error ? error.message : 'AI health check failed.'
}
