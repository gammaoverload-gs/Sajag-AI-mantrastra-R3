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
