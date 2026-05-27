import { FunctionsHttpError } from '@supabase/supabase-js'
import { isSupabaseConfigured, supabase } from '@/lib/supabase'
import { blobToBase64, convertBlobToWav } from '@/services/audioEncoding'
import type { SpeakingRubricResult } from '@/types'
import { debugInfo, debugWarn } from '@/services/debugLog'

const INCOMPLETE_RESULT_MESSAGE = 'AI 口语评分返回结果不完整。'

interface SpeakingScoreInput {
  blob: Blob
  durationSec: number
  part: 1 | 2 | 3
  topic: string
  prompts: string[]
}

export async function scoreSpeakingWithAI(input: SpeakingScoreInput): Promise<SpeakingRubricResult> {
  const requestId = crypto.randomUUID()
  debugInfo('[speaking-ai] request:start', {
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
  debugInfo('[speaking-ai] audio:prepared', {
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
    debugWarn('[speaking-ai] request:error', { requestId, message })
    throw new Error(message)
  }

  if (!isSpeakingRubricResult(data)) {
    debugWarn('[speaking-ai] request:error', { requestId, message: INCOMPLETE_RESULT_MESSAGE })
    throw new Error(INCOMPLETE_RESULT_MESSAGE)
  }

  debugInfo('[speaking-ai] request:success', {
    requestId,
    provider: data.provider,
    model: data.model,
  })

  return {
    ...data,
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

function isSpeakingRubricResult(data: unknown): data is SpeakingRubricResult {
  if (!isRecord(data)) return false

  return (
    isRubricDimension(data.FC) &&
    isRubricDimension(data.LR) &&
    isRubricDimension(data.GRA) &&
    isRubricDimension(data.P) &&
    isNumber(data.predictedScore) &&
    typeof data.topPriority === 'string' &&
    typeof data.transcript === 'string' &&
    Array.isArray(data.fillerWords) &&
    data.fillerWords.every(isFillerWord) &&
    isNumber(data.pauseCount) &&
    isNumber(data.repeatRatio)
  )
}

function isRubricDimension(data: unknown) {
  return (
    isRecord(data) &&
    isNumber(data.score) &&
    Array.isArray(data.tags) &&
    data.tags.every((tag) => typeof tag === 'string') &&
    typeof data.suggestion === 'string'
  )
}

function isFillerWord(data: unknown) {
  return isRecord(data) && typeof data.word === 'string' && isNumber(data.count)
}

function isRecord(data: unknown): data is Record<string, unknown> {
  return typeof data === 'object' && data !== null
}

function isNumber(data: unknown) {
  return typeof data === 'number' && Number.isFinite(data)
}
