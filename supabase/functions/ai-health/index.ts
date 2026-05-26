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

const defaultHealthDailyLimit = 10
const defaultHealthCooldownSeconds = 60

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders })
  }

  if (request.method !== 'POST') {
    return json({ error: 'Method not allowed.' }, 405)
  }

  try {
    const user = await requireSignedInUser(request)
    const requestId = `health-${crypto.randomUUID()}`
    const model = geminiHealthModel()
    await assertHealthQuota(user.id, requestId, model)
    const startedAt = Date.now()

    try {
      const result = await checkGemini(model)
      await logHealthRequest(user.id, requestId, model, 'success', Date.now() - startedAt)
      return json(result)
    } catch (error) {
      await logHealthRequest(user.id, requestId, model, 'error', Date.now() - startedAt, publicProviderMessage(error))
      throw error
    }
  } catch (error) {
    if (error instanceof PublicError) {
      return json({ error: error.message }, error.status)
    }

    return json({ error: 'AI health check failed.' }, 500)
  }
})

async function requireSignedInUser(request: Request): Promise<{ id: string }> {
  const authorization = request.headers.get('authorization') || ''
  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')

  if (!authorization.startsWith('Bearer ') || !supabaseUrl || !supabaseAnonKey) {
    throw new PublicError(401, '请先登录，再检查 Gemini 连接状态。')
  }

  const response = await fetch(`${supabaseUrl}/auth/v1/user`, {
    headers: { authorization, apikey: supabaseAnonKey },
  })

  if (!response.ok) {
    throw new PublicError(401, '请先登录，再检查 Gemini 连接状态。')
  }

  const data = await response.json()
  if (!data?.id) {
    throw new PublicError(401, '请先登录，再检查 Gemini 连接状态。')
  }

  return { id: data.id }
}

async function checkGemini(model: string) {
  const apiKey = Deno.env.get('GEMINI_API_KEY')?.trim()

  if (!apiKey) {
    throw new PublicError(500, 'Gemini API key is not configured.')
  }

  const startedAt = Date.now()
  const response = await fetchWithTimeout(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [{ text: 'Return exactly this JSON: {"ok":true}' }],
          },
        ],
        generationConfig: {
          temperature: 0,
          maxOutputTokens: 40,
          responseMimeType: 'application/json',
        },
      }),
    },
    15000
  )

  if (!response.ok) {
    const detail = (await response.text()).slice(0, 240)
    throw new PublicError(response.status >= 500 ? 502 : response.status, `Gemini HTTP ${response.status}: ${detail}`)
  }

  return {
    ok: true,
    provider: 'gemini',
    model,
    latencyMs: Date.now() - startedAt,
    message: 'Gemini 可以正常响应。',
    checkedAt: new Date().toISOString(),
  }
}

async function assertHealthQuota(userId: string, requestId: string, model: string) {
  const dailyLimit = readPositiveInt('AI_HEALTH_DAILY_LIMIT', defaultHealthDailyLimit)
  const cooldownSeconds = readPositiveInt('AI_HEALTH_COOLDOWN_SECONDS', defaultHealthCooldownSeconds)
  const { dayStart, dayEnd } = utcDayBounds()
  const cooldownStart = new Date(Date.now() - cooldownSeconds * 1000).toISOString()
  const response = await supabaseRpc('claim_ai_request', {
    p_user_id: userId,
    p_request_id: requestId,
    p_skill: 'H',
    p_daily_limit: dailyLimit,
    p_cooldown_start: cooldownStart,
    p_day_start: dayStart,
    p_day_end: dayEnd,
    p_provider: 'gemini',
    p_model: model,
  })

  if (response.ok) return

  const detail = await readRpcError(response)
  if (detail.includes('AI_DAILY_LIMIT_REACHED')) {
    throw new PublicError(429, `今天 Gemini 健康检查次数已达上限 ${dailyLimit} 次，明天再继续。`)
  }

  if (detail.includes('AI_COOLDOWN_ACTIVE')) {
    throw new PublicError(429, `Gemini 健康检查太频繁，请等待 ${cooldownSeconds} 秒后再试。`)
  }

  console.warn(`[ai-health] quota claim failed status=${response.status} detail=${detail}`)
  throw new PublicError(503, 'AI 健康检查配额暂时不可用，请稍后再试。')
}

async function logHealthRequest(
  userId: string,
  requestId: string,
  model: string,
  status: 'success' | 'error',
  latencyMs: number,
  errorMessage?: string
) {
  const response = await supabaseRpc('finish_ai_request', {
    p_user_id: userId,
    p_request_id: requestId,
    p_skill: 'H',
    p_provider: 'gemini',
    p_model: model,
    p_status: status,
    p_latency_ms: latencyMs,
    p_error_message: errorMessage ?? null,
  })

  if (!response.ok) {
    console.warn(`[ai-health] quota finish failed status=${response.status} detail=${await readRpcError(response)}`)
  }
}

function supabaseRpc(functionName: string, payload: Record<string, unknown>) {
  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')

  if (!supabaseUrl || !serviceRoleKey) {
    return new Response(JSON.stringify({ message: 'Missing Supabase service role configuration.' }), { status: 503 })
  }

  return fetch(`${supabaseUrl}/rest/v1/rpc/${functionName}`, {
    method: 'POST',
    headers: {
      apikey: serviceRoleKey,
      authorization: `Bearer ${serviceRoleKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })
}

async function readRpcError(response: Response) {
  try {
    const payload = await response.clone().json()
    const parts = [payload?.message, payload?.details, payload?.hint].filter(Boolean)
    return parts.join(' ')
  } catch {
    return await response.text().catch(() => '')
  }
}

function utcDayBounds() {
  const start = new Date()
  start.setUTCHours(0, 0, 0, 0)
  const end = new Date(start)
  end.setUTCDate(end.getUTCDate() + 1)
  return { dayStart: start.toISOString(), dayEnd: end.toISOString() }
}

function readPositiveInt(name: string, fallback: number) {
  const value = Number(Deno.env.get(name))
  return Number.isFinite(value) && value > 0 ? Math.floor(value) : fallback
}

function publicProviderMessage(error: unknown) {
  if (!(error instanceof Error)) return 'unknown error'
  if (error.message.includes('timeout')) return 'health check timeout'
  if (error.message.includes('HTTP 401') || error.message.includes('HTTP 403')) return 'provider credentials unavailable'
  if (error.message.includes('HTTP 429')) return 'provider quota or rate limit'
  return error.message.slice(0, 240)
}

function geminiHealthModel() {
  return (
    Deno.env.get('GEMINI_HEALTH_MODEL') ||
    Deno.env.get('SPEAKING_GEMINI_MODEL') ||
    Deno.env.get('GEMINI_MODEL') ||
    'gemini-3.5-flash'
  )
}

async function fetchWithTimeout(input: string, init: RequestInit, timeoutMs: number) {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs)

  try {
    return await fetch(input, { ...init, signal: controller.signal })
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new PublicError(504, `Gemini health check timeout after ${timeoutMs / 1000}s.`)
    }
    throw error
  } finally {
    clearTimeout(timeoutId)
  }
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
