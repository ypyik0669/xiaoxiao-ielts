type RubricKey = 'FC' | 'LR' | 'GRA' | 'P'

interface SpeakingPayload {
  audioBase64: string
  mimeType: string
  durationSec: number
  part: 1 | 2 | 3
  topic: string
  prompts: string[]
}

interface RubricDimension {
  score: number
  tags: string[]
  suggestion: string
}

interface SpeakingRubricResult {
  FC: RubricDimension
  LR: RubricDimension
  GRA: RubricDimension
  P: RubricDimension
  predictedScore: number
  topPriority: string
  transcript: string
  fillerWords: { word: string; count: number }[]
  pauseCount: number
  repeatRatio: number
  provider: 'gemini'
  model: string
}

class PublicError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message)
  }
}

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const providerTimeoutMs = 45000
const allowedMimeTypes = new Set(['audio/wav', 'audio/mp3', 'audio/aiff', 'audio/aac', 'audio/ogg', 'audio/flac'])
const fallbackTags: Record<RubricKey, string[]> = {
  FC: ['表达基本连贯', '停顿待减少'],
  LR: ['词汇基本够用', '表达待丰富'],
  GRA: ['基础句型可用', '复杂句待加强'],
  P: ['整体可理解', '重音语调待优化'],
}
const fallbackSuggestions: Record<RubricKey, string> = {
  FC: '减少无功能停顿，把答案分成清楚的几个信息块。',
  LR: '准备更准确的主题词块和自然替换表达。',
  GRA: '优先修正影响理解的语法错误，再增加稳定的复杂句。',
  P: '放慢关键句，强化重音和句末语调，让信息更清楚。',
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders })
  }

  if (request.method !== 'POST') {
    return json({ error: 'Method not allowed.' }, 405)
  }

  try {
    await requireSignedInUser(request)
    const payload = await readPayload(request)
    const result = await scoreWithGemini(payload)
    return json(result)
  } catch (error) {
    if (error instanceof PublicError) {
      return json({ error: error.message }, error.status)
    }

    return json({ error: 'AI 口语评分失败。' }, 500)
  }
})

async function requireSignedInUser(request: Request) {
  const authorization = request.headers.get('authorization') || ''
  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')

  if (!authorization.startsWith('Bearer ') || !supabaseUrl || !supabaseAnonKey) {
    throw new PublicError(401, '请先在设置页登录，再使用 AI 口语评分。')
  }

  const response = await fetch(`${supabaseUrl}/auth/v1/user`, {
    headers: {
      authorization,
      apikey: supabaseAnonKey,
    },
  })

  if (!response.ok) {
    throw new PublicError(401, '请先在设置页登录，再使用 AI 口语评分。')
  }
}

async function readPayload(request: Request): Promise<SpeakingPayload> {
  let body: unknown

  try {
    body = await request.json()
  } catch {
    throw new PublicError(400, 'Invalid JSON request body.')
  }

  if (!isRecord(body)) {
    throw new PublicError(400, 'Invalid request body.')
  }

  const audioBase64 = normalizeText(body.audioBase64)
  const mimeType = normalizeText(body.mimeType)
  const durationSec = Number(body.durationSec)
  const part = Number(body.part)
  const topic = normalizeText(body.topic)
  const prompts = Array.isArray(body.prompts) ? body.prompts.map(normalizeText).filter(Boolean) : []

  if (!audioBase64) throw new PublicError(400, 'Audio is required.')
  if (!allowedMimeTypes.has(mimeType)) throw new PublicError(400, 'Unsupported audio type.')
  if (!Number.isFinite(durationSec) || durationSec <= 0 || durationSec > 300) {
    throw new PublicError(400, 'Invalid duration.')
  }
  if (part !== 1 && part !== 2 && part !== 3) throw new PublicError(400, 'Invalid speaking part.')
  if (audioBase64.length > 18_000_000) throw new PublicError(400, 'Audio is too large.')

  return {
    audioBase64,
    mimeType,
    durationSec,
    part: part as 1 | 2 | 3,
    topic,
    prompts,
  }
}

async function scoreWithGemini(payload: SpeakingPayload): Promise<SpeakingRubricResult> {
  const apiKey = Deno.env.get('GEMINI_API_KEY')?.trim()
  const model = Deno.env.get('GEMINI_MODEL') || 'gemini-3.1-pro-preview'

  if (!apiKey) {
    throw new PublicError(500, 'Gemini is not configured.')
  }

  const startedAt = Date.now()
  console.info('[score-speaking] gemini start')

  const response = await fetchWithTimeout(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [
              { text: buildPrompt(payload) },
              {
                inlineData: {
                  mimeType: payload.mimeType,
                  data: payload.audioBase64,
                },
              },
            ],
          },
        ],
        generationConfig: {
          responseMimeType: 'application/json',
          maxOutputTokens: 1800,
          thinkingConfig: {
            thinkingLevel: 'low',
          },
        },
      }),
    },
    providerTimeoutMs
  )

  if (!response.ok) {
    throw await providerHttpError('Gemini', response)
  }

  const data = await response.json()
  const candidate = data?.candidates?.[0]
  const text = candidate?.content?.parts
    ?.map((part: { text?: string }) => part.text || '')
    .join('')

  console.info(
    `[score-speaking] gemini response status=${response.status} latencyMs=${Date.now() - startedAt} candidates=${data?.candidates?.length || 0} finishReason=${candidate?.finishReason || 'unknown'} textLength=${text?.length || 0}`
  )

  return {
    ...parseResult(text),
    provider: 'gemini',
    model,
  }
}

function buildPrompt(payload: SpeakingPayload) {
  return `
你是严格但实用的 IELTS Speaking 考官。请只依据这段真实录音评分，不要臆造。
按官方四项标准评分：
- FC: Fluency and Coherence
- LR: Lexical Resource
- GRA: Grammatical Range and Accuracy
- P: Pronunciation

要求：
- 先转写真实语音，再评分。
- 分数必须是 0-9 之间的 0.5 递增值。
- 所有反馈使用中文，且必须与录音中的具体表现一致。
- pronunciation 必须根据音频本身判断，不要只根据 transcript 猜测。
- 只输出 JSON，不要 markdown，不要额外解释。

考试信息：
- Part: ${payload.part}
- Topic: ${payload.topic || '(未提供主题)'}
- Prompts: ${payload.prompts.join(' / ') || '(未提供题目)'}
- Duration seconds: ${payload.durationSec}

输出 JSON：
{
  "transcript": "真实英文转写",
  "FC": {"score": 5.5, "tags": ["表达基本连贯", "停顿偏多"], "suggestion": "把答案分成清楚的三段，并减少找词停顿。"},
  "LR": {"score": 5.5, "tags": ["主题词够用", "替换不足"], "suggestion": "准备和题目相关的高频自然词块。"},
  "GRA": {"score": 5.5, "tags": ["简单句稳定", "复杂句错误"], "suggestion": "优先修正主谓一致和从句结构。"},
  "P": {"score": 5.5, "tags": ["整体可理解", "重音语调单一"], "suggestion": "练习关键词重读和句末降调。"},
  "predictedScore": 5.5,
  "topPriority": "最优先减少找词停顿，让答案更连续。",
  "fillerWords": [{"word": "um", "count": 2}],
  "pauseCount": 4,
  "repeatRatio": 0.08
}
`.trim()
}

function parseResult(text: unknown) {
  if (typeof text !== 'string' || !text.trim()) throw new Error('Empty AI response.')
  const parsed = JSON.parse(extractJson(text))
  if (!isRecord(parsed)) throw new Error('AI response is not an object.')

  const transcript = normalizeText(parsed.transcript)
  if (!transcript) throw new Error('Transcript missing.')

  const FC = normalizeDimension(parsed.FC, 'FC')
  const LR = normalizeDimension(parsed.LR, 'LR')
  const GRA = normalizeDimension(parsed.GRA, 'GRA')
  const P = normalizeDimension(parsed.P, 'P')
  const predictedScore = Number.isFinite(Number(parsed.predictedScore))
    ? roundBand(Number(parsed.predictedScore))
    : roundBand((FC.score + LR.score + GRA.score + P.score) / 4)
  const fillerWords = Array.isArray(parsed.fillerWords)
    ? parsed.fillerWords
        .filter(isRecord)
        .map((item) => ({
          word: normalizeText(item.word),
          count: Math.max(0, Math.round(Number(item.count) || 0)),
        }))
        .filter((item) => item.word && item.count > 0)
        .slice(0, 8)
    : []

  return {
    transcript: transcript.slice(0, 4000),
    FC,
    LR,
    GRA,
    P,
    predictedScore,
    topPriority: (normalizeText(parsed.topPriority) || '优先提升最影响理解的口语问题。').slice(0, 320),
    fillerWords,
    pauseCount: Math.max(0, Math.round(Number(parsed.pauseCount) || 0)),
    repeatRatio: clampRatio(Number(parsed.repeatRatio)),
  }
}

function normalizeDimension(value: unknown, key: RubricKey): RubricDimension {
  const record = isRecord(value) ? value : {}
  const tags = Array.isArray(record.tags)
    ? record.tags.map(normalizeText).filter(Boolean).slice(0, 4)
    : []

  return {
    score: roundBand(Number(record.score)),
    tags: tags.length > 0 ? tags : fallbackTags[key],
    suggestion: (normalizeText(record.suggestion) || fallbackSuggestions[key]).slice(0, 320),
  }
}

function extractJson(text: string) {
  const trimmed = text.trim().replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```$/i, '').trim()

  try {
    JSON.parse(trimmed)
    return trimmed
  } catch {
    const start = trimmed.indexOf('{')
    if (start === -1) throw new Error('No JSON object in AI response.')

    let depth = 0
    let inString = false
    let escaped = false

    for (let index = start; index < trimmed.length; index += 1) {
      const char = trimmed[index]
      if (escaped) {
        escaped = false
        continue
      }
      if (char === '\\') {
        escaped = true
        continue
      }
      if (char === '"') {
        inString = !inString
        continue
      }
      if (inString) continue
      if (char === '{') depth += 1
      if (char === '}') depth -= 1
      if (depth === 0) return trimmed.slice(start, index + 1)
    }

    throw new Error('Unclosed JSON object in AI response.')
  }
}

async function fetchWithTimeout(input: string, init: RequestInit, timeoutMs: number) {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs)

  try {
    return await fetch(input, { ...init, signal: controller.signal })
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new PublicError(504, 'Gemini 口语评分超时。')
    }
    throw error
  } finally {
    clearTimeout(timeoutId)
  }
}

async function providerHttpError(provider: string, response: Response) {
  const detail = (await response.text()).slice(0, 240)
  return new PublicError(response.status >= 500 ? 502 : response.status, `${provider} HTTP ${response.status}: ${detail}`)
}

function roundBand(value: number) {
  if (!Number.isFinite(value)) return 5
  return Math.max(0, Math.min(9, Math.round(value * 2) / 2))
}

function clampRatio(value: number) {
  if (!Number.isFinite(value)) return 0
  return Math.max(0, Math.min(1, value))
}

function normalizeText(value: unknown) {
  return typeof value === 'string' ? value.trim() : ''
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      'Content-Type': 'application/json',
    },
  })
}
