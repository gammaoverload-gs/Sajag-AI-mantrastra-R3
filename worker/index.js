// Cloudflare Worker entry point: zero-trust Groq proxy + static SPA asset serving

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions'
const DEFAULT_MODEL = 'openai/gpt-oss-120b'
const ALLOWED_MODELS = new Set([DEFAULT_MODEL])
const MAX_BODY_BYTES = 32 * 1024

function buildCorsHeaders(request) {
  const origin = request.headers.get('Origin')
  const reqOrigin = new URL(request.url).origin
  const headers = {
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  }
  if (origin && origin === reqOrigin) {
    headers['Access-Control-Allow-Origin'] = origin
    headers.Vary = 'Origin'
  }
  return headers
}

function jsonResponse(payload, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'X-Content-Type-Options': 'nosniff',
      ...extraHeaders,
    },
  })
}

function sanitizePayload(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { error: 'Request body must be a JSON object' }
  }

  if (!Array.isArray(raw.messages) || raw.messages.length === 0) {
    return { error: 'messages must be a non-empty array' }
  }

  const validMessages = raw.messages.every(
    (m) => m && typeof m === 'object' && typeof m.role === 'string' && typeof m.content === 'string',
  )
  if (!validMessages) {
    return { error: 'Each message must include string role and content fields' }
  }

  const requestedModel = typeof raw.model === 'string' && raw.model.trim() ? raw.model.trim() : DEFAULT_MODEL
  if (!ALLOWED_MODELS.has(requestedModel)) {
    return { error: 'Model not allowed' }
  }

  const forwarded = {
    model: requestedModel,
    messages: raw.messages,
  }

  if (typeof raw.temperature === 'number' && Number.isFinite(raw.temperature)) {
    forwarded.temperature = raw.temperature
  }
  if (typeof raw.max_completion_tokens === 'number' && Number.isFinite(raw.max_completion_tokens)) {
    forwarded.max_completion_tokens = raw.max_completion_tokens
  }
  if (typeof raw.reasoning_effort === 'string' && raw.reasoning_effort.trim()) {
    forwarded.reasoning_effort = raw.reasoning_effort.trim()
  }
  if (raw.response_format && typeof raw.response_format === 'object' && !Array.isArray(raw.response_format)) {
    forwarded.response_format = raw.response_format
  }

  return { payload: forwarded }
}

async function handleGroqProxy(request, env) {
  const corsHeaders = buildCorsHeaders(request)

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders })
  }

  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405, {
      ...corsHeaders,
      Allow: 'POST, OPTIONS',
    })
  }

  const apiKey = env?.GROQ_API_KEY
  if (!apiKey) {
    return jsonResponse({ error: 'GROQ_API_KEY not configured on Worker' }, 500, corsHeaders)
  }

  const contentLength = Number(request.headers.get('Content-Length'))
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return jsonResponse({ error: 'Request payload exceeds 32KB limit' }, 413, corsHeaders)
  }

  let bodyBytes
  try {
    bodyBytes = new Uint8Array(await request.arrayBuffer())
  } catch {
    return jsonResponse({ error: 'Unable to read request body' }, 400, corsHeaders)
  }

  if (bodyBytes.byteLength > MAX_BODY_BYTES) {
    return jsonResponse({ error: 'Request payload exceeds 32KB limit' }, 413, corsHeaders)
  }

  let parsed
  try {
    parsed = JSON.parse(new TextDecoder().decode(bodyBytes))
  } catch {
    return jsonResponse({ error: 'Invalid JSON body' }, 400, corsHeaders)
  }

  const { payload, error } = sanitizePayload(parsed)
  if (error) {
    return jsonResponse({ error }, 400, corsHeaders)
  }

  try {
    const upstream = await fetch(GROQ_API_URL, {
      method: 'POST',
      signal: AbortSignal.timeout(15000),
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(payload),
    })

    const responseText = await upstream.text()
    return new Response(responseText, {
      status: upstream.status,
      headers: {
        'Content-Type': 'application/json',
        'X-Content-Type-Options': 'nosniff',
        ...corsHeaders,
      },
    })
  } catch (err) {
    return jsonResponse({ error: err?.message || 'Upstream Groq request failed' }, 502, corsHeaders)
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url)

    if (url.pathname === '/api/groq-chat') {
      return handleGroqProxy(request, env)
    }

    const assetResponse = await env.ASSETS.fetch(request)
    if (
      assetResponse.status === 404 &&
      (request.method === 'GET' || request.method === 'HEAD') &&
      !url.pathname.startsWith('/api/') &&
      (request.headers.get('Accept') || '').includes('text/html')
    ) {
      return env.ASSETS.fetch(new Request(new URL('/index.html', url), request))
    }

    return assetResponse
  },
}
