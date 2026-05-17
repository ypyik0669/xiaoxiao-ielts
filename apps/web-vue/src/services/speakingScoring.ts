import { FunctionsHttpError } from '@supabase/supabase-js'
import { isSupabaseConfigured, supabase } from '@/lib/supabase'
import { blobToBase64, convertBlobToWav } from '@/services/audioEncoding'
import type { SpeakingRubricResult } from '@/types'

interface SpeakingScoreInput {
  blob: Blob
  durationSec: number
  part: 1 | 2 | 3
  topic: string
  prompts: string[]
}

export async function scoreSpeakingWithAI(input: SpeakingScoreInput): Promise<SpeakingRubricResult> {
  const requestId = crypto.randomUUID()
  console.info('[speaking-ai] request:start', {
    requestId,
    part: input.part,
    durationSec: input.durationSec,
  })

  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured.')
  }

  const { data: sessionData } = await supabase.auth.getSession()
  if (!sessionData.session) {
    throw new Error('请先在设置页登录，再使用 AI 口语评分。')
  }

  const wavBlob = await convertBlobToWav(input.blob)
  const audioBase64 = await blobToBase64(wavBlob)
  console.info('[speaking-ai] audio:prepared', {
    requestId,
    sourceType: input.blob.type,
    wavBytes: wavBlob.size,
  })

  const { data, error } = await supabase.functions.invoke('score-speaking', {
    body: {
      requestId,
      audioBase64,
      mimeType: 'audio/wav',
      durationSec: input.durationSec,
      part: input.part,
      topic: input.topic,
      prompts: input.prompts,
    },
    timeout: 90000,
  })

  if (error) {
    const message = await readFunctionError(error)
    console.warn('[speaking-ai] request:error', { requestId, message })
    throw new Error(message)
  }

  console.info('[speaking-ai] request:success', {
    requestId,
    provider: (data as SpeakingRubricResult).provider,
    model: (data as SpeakingRubricResult).model,
  })

  return {
    ...(data as SpeakingRubricResult),
    source: 'ai',
  }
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

  return error instanceof Error ? error.message : 'AI 口语评分失败。'
}
