// Cloudflare Worker entry point: zero-trust Groq proxy, ecosystem health,
// anonymous telemetry sync, demo scam-wave toggle, and static SPA serving.
import { onRequestPost as handleScamCall } from '../functions/api/scam.js'
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions'
const DEFAULT_MODEL = 'openai/gpt-oss-120b'
const ALLOWED_MODELS = new Set([DEFAULT_MODEL])
const MAX_BODY_BYTES = 8 * 1024
const MAX_TELEMETRY_BYTES = 16 * 1024
const UPSTREAM_TIMEOUT_MS = 6000
const QUIZ_CACHE_TTL_SECONDS = 900

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(self), geolocation=()',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'Content-Security-Policy':
    "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob:; media-src 'self' blob:; connect-src 'self' https://*.workers.dev https://*.supabase.co; manifest-src 'self'; worker-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self' mailto: https://wa.me",
}

const ECOSYSTEM_SERVICES = [
  { id: 'mother', name: 'SAJAG AI', url: 'https://sajag-ai.kushagrasharmaksmk.workers.dev' },
  { id: 'trapops', name: 'TrapOps', url: 'https://trapsops-mantrastra-r3.kushagrasharmaksmk.workers.dev' },
  { id: 'upi', name: 'UPI Shield', url: 'https://sajag-upi.kushagrasharmaksmk.workers.dev' },
  { id: 'apk', name: 'APK Guard', url: 'https://sajag-apk.kushagrasharmaksmk.workers.dev' },
  { id: 'xray', name: 'Scam X-Ray', url: 'https://sajag-xray.kushagrasharmaksmk.workers.dev' },
  { id: 'portal', name: 'Bharat Verify', url: 'https://sajag-portal.kushagrasharmaksmk.workers.dev' },
  { id: 'emergency', name: '1930 Rescue', url: 'https://sajag-rescue.kushagrasharmaksmk.workers.dev' },
  { id: 'family', name: 'Parivar Shield', url: 'https://sajag-family.kushagrasharmaksmk.workers.dev' },
  { id: 'radar', name: 'Gov Radar', url: 'https://sajag-radar.kushagrasharmaksmk.workers.dev' },
]

const KV_TELEMETRY_KEY = 'sajag:telemetry:summary:v1'
const KV_WAVE_KEY = 'sajag:demo:scam-wave:v1'
const DEFAULT_WAVE_LABEL = 'Fake Electricity KYC + UPI Collect Surge'

// Safe in-memory fallbacks when KV (env.SAJAG_KV) is not bound
let memoryTelemetry = createDefaultTelemetry()
let memoryScamWave = createDefaultScamWave()

function createDefaultTelemetry() {
  return {
    totalSessions: 124,
    sumCyberIq: 124 * 112,
    totalXp: 18450,
    completedMissions: 312,
    weakSpots: { fear: 48, greed: 61, urgency: 74, authority: 39 },
    scamTypes: {
      'UPI Collect / KYC': 86,
      'Digital Arrest Call': 64,
      'WhatsApp .APK Malware': 52,
      'Fake ITR Refund': 43,
      'Lookalike RTI (>₹10)': 29,
      'Telegram Task Scam': 41,
    },
    updatedAt: new Date().toISOString(),
  }
}

function createDefaultScamWave() {
  return {
    active: false,
    label: DEFAULT_WAVE_LABEL,
    headline: 'Elevated nationwide surge: fake electricity disconnection SMS paired with UPI collect traps.',
    affectedPillars: ['upi_kyc', 'apk_malware', 'digital_arrest'],
    triggeredAt: null,
  }
}

const ALLOWED_ORIGINS = new Set(ECOSYSTEM_SERVICES.map((s) => s.url))

function buildCorsHeaders(request, allowMethods = 'POST, OPTIONS') {
  const origin = request.headers.get('Origin')
  const reqOrigin = new URL(request.url).origin
  const headers = {
    'Access-Control-Allow-Methods': allowMethods,
    'Access-Control-Allow-Headers': 'Content-Type',
  }
  if (origin && (origin === reqOrigin || ALLOWED_ORIGINS.has(origin))) {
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
      'Cache-Control': 'no-store',
      ...SECURITY_HEADERS,
      ...extraHeaders,
    },
  })
}

function withSecurityHeaders(response, extraHeaders = {}) {
  const headers = new Headers(response.headers)
  for (const [k, v] of Object.entries(SECURITY_HEADERS)) {
    headers.set(k, v)
  }
  for (const [k, v] of Object.entries(extraHeaders)) {
    headers.set(k, v)
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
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
  const corsHeaders = buildCorsHeaders(request, 'POST, OPTIONS')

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
    return jsonResponse({ error: 'Request payload exceeds 8KB limit' }, 413, corsHeaders)
  }

  let bodyBytes
  try {
    bodyBytes = new Uint8Array(await request.arrayBuffer())
  } catch {
    return jsonResponse({ error: 'Unable to read request body' }, 400, corsHeaders)
  }

  if (bodyBytes.byteLength > MAX_BODY_BYTES) {
    return jsonResponse({ error: 'Request payload exceeds 8KB limit' }, 413, corsHeaders)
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

  // Optional Cloudflare Edge Cache for crowd quiz-generation requests
  const rawQuizKey = (request.headers.get('X-Sajag-Quiz-Key') || '').trim().slice(0, 96)
  const sanitizedQuizKey = rawQuizKey ? rawQuizKey.replace(/[^a-zA-Z0-9:_-]/g, '') : ''
  const edgeCache = typeof caches !== 'undefined' && caches?.default ? caches.default : null
  const bucket = Math.floor(Date.now() / (QUIZ_CACHE_TTL_SECONDS * 1000)) % 3
  const cacheReq =
    sanitizedQuizKey && edgeCache
      ? new Request(`https://cache.sajag.internal/quiz/${encodeURIComponent(sanitizedQuizKey)}/v${bucket}`, {
          method: 'GET',
        })
      : null

  if (cacheReq && edgeCache) {
    try {
      const cachedHit = await edgeCache.match(cacheReq)
      if (cachedHit) {
        return withSecurityHeaders(cachedHit, { ...corsHeaders, 'X-Sajag-Cache': 'HIT' })
      }
    } catch {
      // proceed without cache on match failure
    }
  }

  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS)

  try {
    const upstream = await fetch(GROQ_API_URL, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(payload),
    })

    if (upstream.status === 429 || upstream.status >= 500) {
      return jsonResponse(
        {
          fallback: true,
          rateLimited: upstream.status === 429,
          reason: upstream.status === 429 ? 'rate_limited' : 'upstream_unavailable',
          choices: [],
        },
        200,
        { ...corsHeaders, 'X-Sajag-Cache': 'BYPASS' },
      )
    }

    const responseText = await upstream.text()
    const finalHeaders = {
      'Content-Type': 'application/json',
      ...SECURITY_HEADERS,
      ...corsHeaders,
      'X-Sajag-Cache': cacheReq ? 'MISS' : 'BYPASS',
    }

    if (cacheReq && edgeCache && upstream.ok) {
      try {
        const cacheResp = new Response(responseText, {
          status: 200,
          headers: {
            'Content-Type': 'application/json',
            'Cache-Control': `public, max-age=${QUIZ_CACHE_TTL_SECONDS}`,
          },
        })
        await edgeCache.put(cacheReq, cacheResp)
      } catch {
        // non-blocking cache write
      }
    }

    return new Response(responseText, {
      status: upstream.status,
      headers: finalHeaders,
    })
  } catch (err) {
    const timedOut = err?.name === 'AbortError'
    return jsonResponse(
      {
        fallback: true,
        rateLimited: false,
        reason: timedOut ? 'timeout' : 'upstream_error',
        choices: [],
      },
      200,
      { ...corsHeaders, 'X-Sajag-Cache': 'BYPASS' },
    )
  } finally {
    clearTimeout(timeoutId)
  }
}

async function pingService(service, currentOrigin) {
  const start = Date.now()
  if (currentOrigin && service.url === currentOrigin) {
    return {
      id: service.id,
      name: service.name,
      url: service.url,
      online: true,
      status: 200,
      latencyMs: 1,
    }
  }

  try {
    let res = await fetch(service.url, {
      method: 'HEAD',
      signal: AbortSignal.timeout(2500),
    })
    if (res.status === 405) {
      res = await fetch(service.url, {
        method: 'GET',
        signal: AbortSignal.timeout(2500),
      })
    }
    const latencyMs = Math.max(1, Date.now() - start)
    return {
      id: service.id,
      name: service.name,
      url: service.url,
      online: res.ok || res.status < 500,
      status: res.status,
      latencyMs,
    }
  } catch {
    return {
      id: service.id,
      name: service.name,
      url: service.url,
      online: false,
      status: 0,
      latencyMs: null,
    }
  }
}

async function handleEcosystemHealth(request) {
  const corsHeaders = buildCorsHeaders(request, 'GET, OPTIONS')
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders })
  }
  if (request.method !== 'GET') {
    return jsonResponse({ error: 'Method not allowed' }, 405, {
      ...corsHeaders,
      Allow: 'GET, OPTIONS',
    })
  }

  const currentOrigin = new URL(request.url).origin
  const services = await Promise.all(
    ECOSYSTEM_SERVICES.map((service) => pingService(service, currentOrigin)),
  )
  const onlineServices = services.filter((s) => s.online && typeof s.latencyMs === 'number')
  const avgLatencyMs =
    onlineServices.length > 0
      ? Math.round(onlineServices.reduce((sum, s) => sum + s.latencyMs, 0) / onlineServices.length)
      : 0

  return jsonResponse(
    {
      onlineCount: services.filter((s) => s.online).length,
      totalCount: ECOSYSTEM_SERVICES.length,
      avgLatencyMs,
      checkedAt: new Date().toISOString(),
      services,
    },
    200,
    corsHeaders,
  )
}

async function readTelemetry(env) {
  if (env?.SAJAG_KV && typeof env.SAJAG_KV.get === 'function') {
    try {
      const stored = await env.SAJAG_KV.get(KV_TELEMETRY_KEY, 'json')
      if (stored && typeof stored === 'object') {
        return { data: stored, storage: 'kv' }
      }
    } catch {
      // fall through to memory fallback
    }
  }
  return { data: memoryTelemetry, storage: env?.SAJAG_KV ? 'kv' : 'memory' }
}

async function writeTelemetry(env, nextData) {
  memoryTelemetry = nextData
  if (env?.SAJAG_KV && typeof env.SAJAG_KV.put === 'function') {
    try {
      await env.SAJAG_KV.put(KV_TELEMETRY_KEY, JSON.stringify(nextData))
      return 'kv'
    } catch {
      return 'memory'
    }
  }
  return 'memory'
}

function formatTelemetrySummary(data, storage) {
  const sessions = Math.max(1, Number(data.totalSessions) || 1)
  const avgCyberIq = Math.round((Number(data.sumCyberIq) || 0) / sessions)
  const topTrendingScams = Object.entries(data.scamTypes || {})
    .map(([category, count]) => ({ category, count: Number(count) || 0 }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6)

  return {
    totalSessions: Number(data.totalSessions) || 0,
    avgCyberIq,
    totalXp: Number(data.totalXp) || 0,
    completedMissions: Number(data.completedMissions) || 0,
    weakSpots: data.weakSpots || {},
    topTrendingScams,
    storage,
    updatedAt: data.updatedAt || new Date().toISOString(),
  }
}

async function handleTelemetrySummary(request, env) {
  const corsHeaders = buildCorsHeaders(request, 'GET, OPTIONS')
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders })
  }
  if (request.method !== 'GET') {
    return jsonResponse({ error: 'Method not allowed' }, 405, { ...corsHeaders, Allow: 'GET, OPTIONS' })
  }
  const { data, storage } = await readTelemetry(env)
  return jsonResponse(formatTelemetrySummary(data, storage), 200, corsHeaders)
}

async function handleTelemetrySync(request, env) {
  const corsHeaders = buildCorsHeaders(request, 'POST, OPTIONS')
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders })
  }
  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405, { ...corsHeaders, Allow: 'POST, OPTIONS' })
  }

  let bodyBytes
  try {
    bodyBytes = new Uint8Array(await request.arrayBuffer())
  } catch {
    return jsonResponse({ error: 'Unable to read request body' }, 400, corsHeaders)
  }
  if (bodyBytes.byteLength > MAX_TELEMETRY_BYTES) {
    return jsonResponse({ error: 'Payload too large' }, 413, corsHeaders)
  }

  let body
  try {
    body = JSON.parse(new TextDecoder().decode(bodyBytes))
  } catch {
    return jsonResponse({ error: 'Invalid JSON body' }, 400, corsHeaders)
  }

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return jsonResponse({ error: 'JSON object required' }, 400, corsHeaders)
  }

  const { data } = await readTelemetry(env)
  const next = {
    totalSessions: (Number(data.totalSessions) || 0) + 1,
    sumCyberIq: (Number(data.sumCyberIq) || 0) + Math.min(1000, Math.max(0, Number(body.cyberIq) || 100)),
    totalXp: (Number(data.totalXp) || 0) + Math.min(2000, Math.max(0, Number(body.xpDelta) || 0)),
    completedMissions: (Number(data.completedMissions) || 0) + (body.completedMission ? 1 : 0),
    weakSpots: { ...data.weakSpots },
    scamTypes: { ...data.scamTypes },
    updatedAt: new Date().toISOString(),
  }

  const weakKey = typeof body.weakSpot === 'string' ? body.weakSpot.trim().toLowerCase() : ''
  if (['fear', 'greed', 'urgency', 'authority'].includes(weakKey)) {
    next.weakSpots[weakKey] = (Number(next.weakSpots[weakKey]) || 0) + 1
  }

  const scamLabel = typeof body.scamType === 'string' ? body.scamType.trim().slice(0, 48) : ''
  if (scamLabel) {
    next.scamTypes[scamLabel] = (Number(next.scamTypes[scamLabel]) || 0) + 1
  }

  const storage = await writeTelemetry(env, next)
  return jsonResponse({ ok: true, storage, summary: formatTelemetrySummary(next, storage) }, 200, corsHeaders)
}

async function readScamWave(env) {
  if (env?.SAJAG_KV && typeof env.SAJAG_KV.get === 'function') {
    try {
      const stored = await env.SAJAG_KV.get(KV_WAVE_KEY, 'json')
      if (stored && typeof stored === 'object') {
        return { data: stored, storage: 'kv' }
      }
    } catch {
      // fall back to memory
    }
  }
  return { data: memoryScamWave, storage: env?.SAJAG_KV ? 'kv' : 'memory' }
}

async function writeScamWave(env, nextWave) {
  memoryScamWave = nextWave
  if (env?.SAJAG_KV && typeof env.SAJAG_KV.put === 'function') {
    try {
      await env.SAJAG_KV.put(KV_WAVE_KEY, JSON.stringify(nextWave))
      return 'kv'
    } catch {
      return 'memory'
    }
  }
  return 'memory'
}

async function handleScamWave(request, env) {
  const corsHeaders = buildCorsHeaders(request, 'GET, POST, OPTIONS')
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders })
  }

  if (request.method === 'GET') {
    const { data, storage } = await readScamWave(env)
    return jsonResponse({ ...data, storage }, 200, corsHeaders)
  }

  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405, { ...corsHeaders, Allow: 'GET, POST, OPTIONS' })
  }

  const { data: current } = await readScamWave(env)
  let body = {}
  try {
    const text = await request.text()
    if (text) body = JSON.parse(text)
  } catch {
    body = {}
  }

  const nextActive = typeof body?.active === 'boolean' ? body.active : !current.active
  const nextLabel =
    typeof body?.label === 'string' && body.label.trim()
      ? body.label.trim().slice(0, 80)
      : DEFAULT_WAVE_LABEL

  const nextWave = {
    active: nextActive,
    label: nextLabel,
    headline: nextActive
      ? `LIVE ALERT: ${nextLabel} — heightened phishing & UPI collect activity simulated across India.`
      : 'No active simulated scam wave.',
    affectedPillars: ['upi_kyc', 'apk_malware', 'digital_arrest'],
    triggeredAt: nextActive ? new Date().toISOString() : null,
  }

  const storage = await writeScamWave(env, nextWave)
  return jsonResponse({ ...nextWave, storage }, 200, corsHeaders)
}

export default {
  async fetch(request, env) {
        if (new URL(request.url).pathname === '/api/scam') {
      if (request.method !== 'POST') return new Response('Method not allowed', { status: 405 })
      return handleScamCall({ request, env })
    }
    const url = new URL(request.url)

    if (url.pathname === '/api/groq-chat') {
      return handleGroqProxy(request, env)
    }
    if (url.pathname === '/api/health/ecosystem') {
      return handleEcosystemHealth(request)
    }
    if (url.pathname === '/api/telemetry/summary') {
      return handleTelemetrySummary(request, env)
    }
    if (url.pathname === '/api/telemetry/sync') {
      return handleTelemetrySync(request, env)
    }
    if (url.pathname === '/api/demo/scam-wave') {
      return handleScamWave(request, env)
    }

    let assetResponse = await env.ASSETS.fetch(request)
    if (
      assetResponse.status === 404 &&
      (request.method === 'GET' || request.method === 'HEAD') &&
      !url.pathname.startsWith('/api/') &&
      (request.headers.get('Accept') || '').includes('text/html')
    ) {
      assetResponse = await env.ASSETS.fetch(new Request(new URL('/index.html', url), request))
    }

    const extraCache = {}
    if (url.pathname.startsWith('/assets/')) {
      extraCache['Cache-Control'] = 'public, max-age=31536000, immutable'
    } else if (
      url.pathname === '/' ||
      url.pathname === '/index.html' ||
      url.pathname === '/sw.js' ||
      url.pathname === '/manifest.json'
    ) {
      extraCache['Cache-Control'] = 'no-cache'
    }

    return withSecurityHeaders(assetResponse, extraCache)
  },
}
