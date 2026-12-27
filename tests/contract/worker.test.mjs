import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'

import worker from '../../worker/index.js'

const ROOT = process.cwd()

function createMockEnv(extra = {}) {
  const kvStore = new Map()
  return {
    kvStore,
    env: {
      SAJAG_KV: {
        get: async (k) => kvStore.get(k) ?? null,
        put: async (k, v) => kvStore.set(k, JSON.parse(v)),
      },
      ASSETS: {
        fetch: async (req) => {
          const p = new URL(req.url).pathname
          if (p === '/index.html') {
            return new Response('<html>SAJAG</html>', { status: 200, headers: { 'Content-Type': 'text/html' } })
          }
          return new Response('Not found', { status: 404 })
        },
      },
      ...extra,
    },
  }
}

describe('Contract 1 — /api/health/ecosystem', () => {
  it('returns 200 with 9 services and latency metrics', async () => {
    const prevFetch = globalThis.fetch
    globalThis.fetch = async () => new Response('ok', { status: 200 })
    try {
      const { env } = createMockEnv()
      const res = await worker.fetch(
        new Request('https://sajag-ai.kushagrasharmaksmk.workers.dev/api/health/ecosystem', {
          headers: { Origin: 'https://sajag-ai.kushagrasharmaksmk.workers.dev' },
        }),
        env,
      )
      assert.equal(res.status, 200)
      assert.equal(res.headers.get('Access-Control-Allow-Origin'), 'https://sajag-ai.kushagrasharmaksmk.workers.dev')
      const body = await res.json()
      assert.equal(body.totalCount, 9)
      assert.equal(body.onlineCount, 9)
      assert.equal(body.services.length, 9)
      assert.equal(typeof body.avgLatencyMs, 'number')
    } finally {
      globalThis.fetch = prevFetch
    }
  })

  it('rejects POST on health endpoint with 405', async () => {
    const { env } = createMockEnv()
    const res = await worker.fetch(
      new Request('https://sajag-ai.kushagrasharmaksmk.workers.dev/api/health/ecosystem', { method: 'POST' }),
      env,
    )
    assert.equal(res.status, 405)
  })
})

describe('Contract 2 — /api/telemetry/sync & /api/telemetry/summary', () => {
  it('syncs valid anonymous payload (200) and reflects in summary', async () => {
    const { env } = createMockEnv()
    const syncRes = await worker.fetch(
      new Request('https://sajag-ai.kushagrasharmaksmk.workers.dev/api/telemetry/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          siteId: 'upi',
          cyberIq: 175,
          xpDelta: 120,
          weakSpot: 'greed',
          scamType: 'UPI Collect / KYC',
          completedMission: true,
        }),
      }),
      env,
    )
    assert.equal(syncRes.status, 200)
    const syncBody = await syncRes.json()
    assert.equal(syncBody.ok, true)
    assert.equal(syncBody.storage, 'kv')

    const sumRes = await worker.fetch(
      new Request('https://sajag-ai.kushagrasharmaksmk.workers.dev/api/telemetry/summary'),
      env,
    )
    assert.equal(sumRes.status, 200)
    const sumBody = await sumRes.json()
    assert.ok(sumBody.totalSessions >= 125)
    assert.ok(Array.isArray(sumBody.topTrendingScams) && sumBody.topTrendingScams.length > 0)
  })

  it('rejects malformed telemetry JSON with 400 and oversized body with 413', async () => {
    const { env } = createMockEnv()
    const badRes = await worker.fetch(
      new Request('https://sajag-ai.kushagrasharmaksmk.workers.dev/api/telemetry/sync', {
        method: 'POST',
        body: '{invalid-json',
      }),
      env,
    )
    assert.equal(badRes.status, 400)

    const bigRes = await worker.fetch(
      new Request('https://sajag-ai.kushagrasharmaksmk.workers.dev/api/telemetry/sync', {
        method: 'POST',
        body: JSON.stringify({ scamType: 'x'.repeat(17 * 1024) }),
      }),
      env,
    )
    assert.equal(bigRes.status, 413)
  })
})

describe('Contract 3 — /api/demo/scam-wave', () => {
  it('toggles active wave state and persists cleanly', async () => {
    const { env } = createMockEnv()
    const onRes = await worker.fetch(
      new Request('https://sajag-ai.kushagrasharmaksmk.workers.dev/api/demo/scam-wave', {
        method: 'POST',
        body: JSON.stringify({ active: true }),
      }),
      env,
    )
    assert.equal(onRes.status, 200)
    assert.equal((await onRes.json()).active, true)

    const getRes = await worker.fetch(
      new Request('https://sajag-ai.kushagrasharmaksmk.workers.dev/api/demo/scam-wave'),
      env,
    )
    assert.equal(getRes.status, 200)
    assert.equal((await getRes.json()).active, true)

    const offRes = await worker.fetch(
      new Request('https://sajag-ai.kushagrasharmaksmk.workers.dev/api/demo/scam-wave', {
        method: 'POST',
        body: JSON.stringify({ active: false }),
      }),
      env,
    )
    assert.equal((await offRes.json()).active, false)
  })
})

describe('Contract 4 — /api/groq-chat Security & CORS', () => {
  it('rejects GET (405), missing key (500), disallowed model (400), bad JSON (400), >32KB (413)', async () => {
    const { env } = createMockEnv({ GROQ_API_KEY: 'dummy' })
    const { env: noKeyEnv } = createMockEnv()

    assert.equal((await worker.fetch(new Request('https://sajag.example/api/groq-chat'), env)).status, 405)
    assert.equal((await worker.fetch(new Request('https://sajag.example/api/groq-chat', { method: 'POST', body: '{}' }), noKeyEnv)).status, 500)
    assert.equal((await worker.fetch(new Request('https://sajag.example/api/groq-chat', { method: 'POST', body: '{bad' }), env)).status, 400)
    assert.equal((await worker.fetch(new Request('https://sajag.example/api/groq-chat', {
      method: 'POST',
      body: JSON.stringify({ model: 'blocked/model', messages: [{ role: 'user', content: 'hi' }] }),
    }), env)).status, 400)
    assert.equal((await worker.fetch(new Request('https://sajag.example/api/groq-chat', {
      method: 'POST',
      body: JSON.stringify({ model: 'openai/gpt-oss-120b', messages: [{ role: 'user', content: 'a'.repeat(33 * 1024) }] }),
    }), env)).status, 413)
  })

  it('enforces same-origin CORS only on OPTIONS preflight', async () => {
    const { env } = createMockEnv()
    const same = await worker.fetch(
      new Request('https://sajag.example/api/groq-chat', {
        method: 'OPTIONS',
        headers: { Origin: 'https://sajag.example' },
      }),
      env,
    )
    assert.equal(same.status, 204)
    assert.equal(same.headers.get('Access-Control-Allow-Origin'), 'https://sajag.example')

    const cross = await worker.fetch(
      new Request('https://sajag.example/api/groq-chat', {
        method: 'OPTIONS',
        headers: { Origin: 'https://evil.example' },
      }),
      env,
    )
    assert.equal(cross.headers.get('Access-Control-Allow-Origin'), null)
  })

  it('forwards only allowlisted fields on valid request (200)', async () => {
    const prevFetch = globalThis.fetch
    let captured = null
    globalThis.fetch = async (url, opts) => {
      captured = { url, opts, body: JSON.parse(opts.body) }
      return new Response(JSON.stringify({ choices: [{ message: { content: '{}' } }] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    }
    try {
      const { env } = createMockEnv({ GROQ_API_KEY: 'secret-test' })
      const res = await worker.fetch(
        new Request('https://sajag.example/api/groq-chat', {
          method: 'POST',
          body: JSON.stringify({
            model: 'openai/gpt-oss-120b',
            messages: [{ role: 'user', content: 'test' }],
            extra_field: 'should-strip',
          }),
        }),
        env,
      )
      assert.equal(res.status, 200)
      assert.equal(captured.opts.headers.Authorization, 'Bearer secret-test')
      assert.equal('extra_field' in captured.body, false)
    } finally {
      globalThis.fetch = prevFetch
    }
  })
})

describe('Contract 5 — dist/ Build Secret Hygiene', () => {
  it('contains zero gsk_ or VITE_GROQ_API_KEY tokens inside dist/ (if built)', () => {
    const distDir = path.join(ROOT, 'dist')
    if (!fs.existsSync(distDir)) return

    const walk = (dir) => {
      const out = []
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name)
        if (entry.isDirectory()) out.push(...walk(full))
        else out.push(full)
      }
      return out
    }

    const hits = []
    for (const file of walk(distDir)) {
      if (!/\.(js|css|html|json|txt|svg|mjs)$/.test(file)) continue
      const content = fs.readFileSync(file, 'utf8')
      if (content.includes('gsk_') || content.includes('VITE_GROQ_API_KEY')) {
        hits.push(path.relative(ROOT, file))
      }
    }
    assert.deepEqual(hits, [], `Secrets leaked in dist/: ${hits.join(', ')}`)
  })
})

describe('Contract 6 — CERT-In / GIGW Headers, 8KB Cap, Caching & Graceful Degradation', () => {
  it('attaches full security headers on API and static responses plus optimal Cache-Control', async () => {
    const { env } = createMockEnv({
      ASSETS: {
        fetch: async (req) => {
          const p = new URL(req.url).pathname
          return new Response('ok', { status: 200, headers: { 'Content-Type': p.endsWith('.js') ? 'text/javascript' : 'text/html' } })
        },
      },
    })

    const htmlRes = await worker.fetch(new Request('https://sajag-ai.kushagrasharmaksmk.workers.dev/index.html'), env)
    for (const h of [
      'X-Content-Type-Options',
      'X-Frame-Options',
      'Referrer-Policy',
      'Permissions-Policy',
      'Strict-Transport-Security',
      'Content-Security-Policy',
    ]) {
      assert.ok(htmlRes.headers.get(h), `Missing security header ${h}`)
    }
    assert.equal(htmlRes.headers.get('X-Frame-Options'), 'DENY')
    assert.equal(htmlRes.headers.get('Cache-Control'), 'no-cache')

    const swRes = await worker.fetch(new Request('https://sajag-ai.kushagrasharmaksmk.workers.dev/sw.js'), env)
    assert.equal(swRes.headers.get('Cache-Control'), 'no-cache')

    const assetRes = await worker.fetch(new Request('https://sajag-ai.kushagrasharmaksmk.workers.dev/assets/index-abc.js'), env)
    assert.equal(assetRes.headers.get('Cache-Control'), 'public, max-age=31536000, immutable')
  })

  it('rejects payloads > 8KB with 413 and degrades cleanly on upstream 429 / AbortError timeout', async () => {
    const { env } = createMockEnv({ GROQ_API_KEY: 'dummy' })

    const over8k = await worker.fetch(
      new Request('https://sajag.example/api/groq-chat', {
        method: 'POST',
        body: JSON.stringify({ model: 'openai/gpt-oss-120b', messages: [{ role: 'user', content: 'x'.repeat(9 * 1024) }] }),
      }),
      env,
    )
    assert.equal(over8k.status, 413)

    const prevFetch = globalThis.fetch
    try {
      // Simulate upstream 429 rate limit
      globalThis.fetch = async () => new Response('rate limited', { status: 429 })
      const rlRes = await worker.fetch(
        new Request('https://sajag.example/api/groq-chat', {
          method: 'POST',
          headers: { 'X-Sajag-Quiz-Key': 'upi:easy:en:5' },
          body: JSON.stringify({ model: 'openai/gpt-oss-120b', messages: [{ role: 'user', content: 'hi' }] }),
        }),
        env,
      )
      assert.equal(rlRes.status, 200)
      const rlBody = await rlRes.json()
      assert.equal(rlBody.fallback, true)
      assert.equal(rlBody.rateLimited, true)

      // Simulate upstream AbortError timeout
      globalThis.fetch = async () => {
        const err = new Error('aborted')
        err.name = 'AbortError'
        throw err
      }
      const toRes = await worker.fetch(
        new Request('https://sajag.example/api/groq-chat', {
          method: 'POST',
          body: JSON.stringify({ model: 'openai/gpt-oss-120b', messages: [{ role: 'user', content: 'hi' }] }),
        }),
        env,
      )
      assert.equal(toRes.status, 200)
      const toBody = await toRes.json()
      assert.equal(toBody.fallback, true)
      assert.equal(toBody.reason, 'timeout')
    } finally {
      globalThis.fetch = prevFetch
    }
  })

  it('allows CORS across all 9 SAJAG workers.dev origins while blocking untrusted origins', async () => {
    const { env } = createMockEnv()
    const crossValid = await worker.fetch(
      new Request('https://sajag-ai.kushagrasharmaksmk.workers.dev/api/groq-chat', {
        method: 'OPTIONS',
        headers: { Origin: 'https://sajag-upi.kushagrasharmaksmk.workers.dev' },
      }),
      env,
    )
    assert.equal(crossValid.headers.get('Access-Control-Allow-Origin'), 'https://sajag-upi.kushagrasharmaksmk.workers.dev')

    const crossEvil = await worker.fetch(
      new Request('https://sajag-ai.kushagrasharmaksmk.workers.dev/api/groq-chat', {
        method: 'OPTIONS',
        headers: { Origin: 'https://evil.example' },
      }),
      env,
    )
    assert.equal(crossEvil.headers.get('Access-Control-Allow-Origin'), null)
  })
})
