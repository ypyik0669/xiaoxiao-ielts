import type { RubricResult } from '@/types'
import { isSupabaseConfigured, supabase } from '@/lib/supabase'
import { FunctionsHttpError } from '@supabase/supabase-js'

export async function scoreWritingWithAI(
  essay: string,
  prompt: string,
  taskType: 'task1' | 'task2'
): Promise<RubricResult> {
  const requestId = crypto.randomUUID()
  console.info('[writing-ai] request:start', {
    requestId,
    taskType,
    essayWords: essay.trim().split(/\s+/).filter(Boolean).length,
  })

  if (isSupabaseConfigured && supabase) {
    try {
      const { data: sessionData } = await supabase.auth.getSession()
      if (!sessionData.session) {
        throw new Error('请先在设置页登录，再使用 AI 写作评分。')
      }

      const { data, error } = await supabase.functions.invoke('score-writing', {
        body: { essay, prompt, taskType, requestId },
        timeout: 60000,
      })
      if (!error && data) {
        console.info('[writing-ai] request:success', {
          requestId,
          provider: (data as RubricResult).provider,
          model: (data as RubricResult).model,
        })
        return {
          ...(data as RubricResult),
          source: 'ai',
        }
      }
      const warning = error ? await readFunctionError(error) : 'AI scoring returned no result.'
      console.warn('[writing-ai] request:error', { requestId, warning })
      throw new Error(warning)
    } catch (error) {
      console.error('[writing-ai] request:error', { requestId, error })
      throw error instanceof Error ? error : new Error('AI scoring failed.')
    }
  }

  console.warn('[writing-ai] request:skipped', {
    requestId,
    reason: 'supabase-not-configured',
  })
  throw new Error('Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.')
}

async function readFunctionError(error: unknown) {
  if (error instanceof FunctionsHttpError) {
    try {
      const body = await error.context.json()
      if (typeof body?.error === 'string' && body.error.trim()) {
        return body.error
      }
    } catch {
      // Fall back to the generic SDK message below.
    }
  }

  return error instanceof Error ? error.message : 'AI scoring failed.'
}
