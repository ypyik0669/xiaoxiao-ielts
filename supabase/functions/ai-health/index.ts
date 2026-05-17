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

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders })
  }

  if (request.method !== 'POST') {
    return json({ error: 'Method not allowed.' }, 405)
  }

  try {
    await requireSignedInUser(request)
    const result = await checkGemini()
    return json(result)
  } catch (error) {
    if (error instanceof PublicError) {
      return json({ error: error.message }, error.status)
    }

    return json({ error: 'AI health check failed.' }, 500)
  }
})

async function requireSignedInUser(request: Request) {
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
}

async function checkGemini() {
  const apiKey = Deno.env.get('GEMINI_API_KEY')?.trim()
  const model = Deno.env.get('GEMINI_MODEL') || 'gemini-3.1-pro-preview'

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
