import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'

import { defangUrl, sanitizeAndDefang, detectRedFlagsLocal } from '../src/services/safety.js'
import {
  getProgress,
  setLanguage,
  setActiveTrack,
  recordRoundResult,
  getTopWeakness,
  resetProgress,
} from '../src/services/progress.js'
import { PLAYERS, COMMON_MESSAGES, EXHIBIT_A, KAMZORI_LABELS, SAJAG_SCENARIOS } from '../src/data.js'
import worker from '../worker/index.js'

const ROOT = process.cwd()

function walkFiles(dir) {
  const results = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) results.push(...walkFiles(full))
    else results.push(full)
  }
  return results
}

describe('1. Safety-by-Design & Indian Official Rule Validator (safety.js)', () => {
  it('defangs URLs and redacts phone, UPI, email, OTP, and Aadhaar PII', () => {
    assert.equal(defangUrl('https://evil.example/claim'), 'hxxps://evil[.]example/claim')

    const sample =
      'Call 9876543210 or mail user@fake.example, pay scammer@okaxis, Aadhaar 1234 5678 9012, OTP is 482910 at https://evil.example/login'
    const { sanitizedText, redactions, hadUnsafeContent } = sanitizeAndDefang(sample)

    assert.equal(hadUnsafeContent, true)
    assert.ok(redactions.length >= 6)
    assert.ok(sanitizedText.includes('[REDACTED-PHONE]'))
    assert.ok(sanitizedText.includes('[REDACTED-EMAIL]'))
    assert.ok(sanitizedText.includes('[REDACTED-UPI]'))
    assert.ok(sanitizedText.includes('[REDACTED-NUMBER]'))
    assert.ok(sanitizedText.includes('OTP [REDACTED-CODE]'))
    assert.ok(sanitizedText.includes('[DEFANGED-LINK: hxxps://evil[.]example/login]'))
    assert.ok(!sanitizedText.includes('9876543210'))
    assert.ok(!sanitizedText.includes('482910'))
    assert.ok(!sanitizedText.includes('1234 5678 9012'))
  })

  it('includes local PAN redaction inside ScamXRay.jsx', () => {
    const xraySource = fs.readFileSync(path.join(ROOT, 'src/components/ScamXRay.jsx'), 'utf8')
    assert.ok(xraySource.includes('[REDACTED-PAN]'))
    assert.ok(xraySource.includes('PAN_REGEX'))
  })

  it('flags .apk malware and screen-share apps as Critical Malware/Takeover', () => {
    const { sanitizedText } = sanitizeAndDefang('Open RTO_EChallan.apk and install AnyDesk now')
    const res = detectRedFlagsLocal(sanitizedText)
    assert.ok(res.flags.some((f) => f.type === 'malware_takeover'))
    assert.ok(res.riskScore >= 90)
    assert.ok(res.pillar && res.officialRule && res.rescueAction)
  })

  it('flags non-.gov.in/.nic.in govt lookalikes and spares genuine portals', () => {
    const fake = sanitizeAndDefang('Claim your ITR refund at https://incometax-refund.example/login')
    const fakeRes = detectRedFlagsLocal(fake.sanitizedText)
    assert.ok(fakeRes.flags.some((f) => f.type === 'fake_govt_portal'))
    assert.ok(fakeRes.riskScore >= 80)

    const legit = sanitizeAndDefang('File ITR on https://incometax.gov.in and e-Challan on https://parivahan.nic.in')
    const legitRes = detectRedFlagsLocal(legit.sanitizedText)
    assert.ok(!legitRes.flags.some((f) => f.type === 'fake_govt_portal'))
  })

  it('flags fake RTI fees above ₹10 and spares ₹10 official rule text', () => {
    const bad = detectRedFlagsLocal('File RTI online now, pay ₹500 filing fee')
    assert.ok(bad.flags.some((f) => f.type === 'rti_fee_overcharge'))
    assert.ok((bad.officialRule || '').includes('Official Central RTI fee is only ₹10 on rtionline.gov.in (free for BPL).'))

    const good = detectRedFlagsLocal('Official Central RTI fee is only ₹10 on rtionline.gov.in (free for BPL).')
    assert.ok(!good.flags.some((f) => f.type === 'rti_fee_overcharge'))
  })

  it('flags Digital Arrest threats with the official Indian rule', () => {
    const res = detectRedFlagsLocal('CBI Customs parcel seized. You are under digital arrest — stay on video call.')
    assert.ok(res.flags.some((f) => f.type === 'digital_arrest'))
    assert.ok(res.riskScore >= 90)
    assert.ok((res.officialRule || '').includes('Indian police/CBI never conduct Digital Arrests over phone or video calls.'))
    assert.ok(res.rescueAction.includes('1930'))
  })
})

describe('2. Progress Engine (progress.js)', () => {
  it('operates safely without throwing when localStorage is unavailable', () => {
    const prev = globalThis.localStorage
    try {
      delete globalThis.localStorage
      const p = getProgress()
      assert.equal(p.language, 'en')
      assert.equal(p.activeTrack, 'youth')
      assert.equal(p.cyberIQ, 100)
      assert.equal(p.certificateUnlocked, false)
      assert.equal(setLanguage('hi').language, 'hi')
      assert.equal(resetProgress().cyberIQ, 100)
    } finally {
      if (prev !== undefined) globalThis.localStorage = prev
    }
  })

  it('updates levels, stars, Cyber IQ, weaknesses, and certificate unlock', () => {
    const store = new Map()
    const prev = globalThis.localStorage
    globalThis.localStorage = {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: (k) => store.delete(k),
    }

    try {
      resetProgress()
      assert.equal(setActiveTrack('civic').activeTrack, 'civic')
      let p = recordRoundResult({
        track: 'civic',
        level: 1,
        passed: true,
        scoreDelta: 25,
        moneySaved: 5000,
        weaknessTrigger: 'fear',
        scenarioIds: ['c1'],
      })
      assert.equal(p.unlockedLevels.civic, 2)
      assert.equal(p.stars.civic, 1)
      assert.equal(p.cyberIQ, 125)
      assert.equal(p.totalSaved, 5000)
      assert.equal(p.certificateUnlocked, false)
      assert.equal(getTopWeakness(), 'fear')

      p = recordRoundResult({
        track: 'civic',
        level: 3,
        passed: true,
        scoreDelta: 30,
        moneySaved: 10000,
        scenarioIds: ['c3'],
      })
      assert.equal(p.unlockedLevels.civic, 4)
      assert.equal(p.certificateUnlocked, true)
      assert.ok(store.has('sajag_ai_progress_v1'))
    } finally {
      if (prev !== undefined) globalThis.localStorage = prev
      else delete globalThis.localStorage
    }
  })
})

describe('3. Bilingual Scenario Bank (data.js)', () => {
  it('preserves legacy exports and contains valid unique bilingual SAJAG_SCENARIOS', () => {
    assert.equal(PLAYERS.length, 3)
    assert.equal(COMMON_MESSAGES.length, 3)
    assert.ok(EXHIBIT_A.message)
    assert.ok(KAMZORI_LABELS.darr)
    assert.ok(SAJAG_SCENARIOS.length >= 24)

    const ids = new Set()
    const tracks = new Set()
    const levels = new Set()
    const langFields = ['sender', 'title', 'message', 'rightAction', 'wrongAction', 'explanation', 'officialRule']
    const devanagari = /[\u0900-\u097F]/

    for (const s of SAJAG_SCENARIOS) {
      assert.ok(typeof s.id === 'string' && !ids.has(s.id), `duplicate/invalid id: ${s.id}`)
      ids.add(s.id)
      tracks.add(s.track)
      levels.add(s.level)
      assert.equal(typeof s.isScam, 'boolean')
      assert.ok(typeof s.rescueAction === 'string' && s.rescueAction.length > 0)

      for (const lang of ['en', 'hi']) {
        assert.ok(s[lang] && typeof s[lang] === 'object')
        for (const f of langFields) {
          assert.ok(typeof s[lang][f] === 'string' && s[lang][f].trim().length > 0, `missing ${s.id}.${lang}.${f}`)
        }
      }
      assert.ok(devanagari.test(s.hi.title) && devanagari.test(s.hi.message), `missing Hindi in ${s.id}`)
    }

    assert.deepEqual([...tracks].sort(), ['civic', 'senior', 'youth'])
    assert.deepEqual([...levels].sort(), [1, 2, 3, 4])
    assert.ok(SAJAG_SCENARIOS.filter((s) => s.isScam === false).length >= 4)
  })
})

describe('4. Cloudflare Worker Zero-Trust Proxy (worker/index.js)', () => {
  const mockEnv = (extra = {}) => ({
    ...extra,
    ASSETS: {
      fetch: async () => new Response('ok', { status: 200 }),
    },
  })

  it('rejects GET on /api/groq-chat with 405', async () => {
    const res = await worker.fetch(
      new Request('https://sajag.example/api/groq-chat', { method: 'GET' }),
      mockEnv({ GROQ_API_KEY: 'dummy-key' }),
    )
    assert.equal(res.status, 405)
  })

  it('rejects missing GROQ_API_KEY with 500', async () => {
    const res = await worker.fetch(
      new Request('https://sajag.example/api/groq-chat', { method: 'POST', body: '{}' }),
      mockEnv(),
    )
    assert.equal(res.status, 500)
  })

  it('rejects payloads larger than 32KB with 413', async () => {
    const large = JSON.stringify({
      model: 'openai/gpt-oss-120b',
      messages: [{ role: 'user', content: 'a'.repeat(33 * 1024) }],
    })
    const res = await worker.fetch(
      new Request('https://sajag.example/api/groq-chat', { method: 'POST', body: large }),
      mockEnv({ GROQ_API_KEY: 'dummy-key' }),
    )
    assert.equal(res.status, 413)
  })
})

describe('5. Secret Hygiene & Required Artifacts', () => {
  it('contains zero gsk_ or VITE_GROQ_API_KEY strings in src/ or worker/', () => {
    const files = [...walkFiles(path.join(ROOT, 'src')), ...walkFiles(path.join(ROOT, 'worker'))]
    const hits = []
    for (const file of files) {
      const text = fs.readFileSync(file, 'utf8')
      if (text.includes('gsk_') || text.includes('VITE_GROQ_API_KEY')) {
        hits.push(path.relative(ROOT, file))
      }
    }
    assert.deepEqual(hits, [], `Unexpected secret references in: ${hits.join(', ')}`)
  })

  it('has all 7 L3 components and required PWA assets present and non-empty', () => {
    const requiredFiles = [
      'src/components/GovRadar.jsx',
      'src/components/ScamXRay.jsx',
      'src/components/PortalVerifier.jsx',
      'src/components/EmergencyKit.jsx',
      'src/components/FamilyShield.jsx',
      'src/components/UpiSandbox.jsx',
      'src/components/ApkTrapLab.jsx',
      'public/manifest.json',
      'public/sw.js',
      'public/sajag-icon.svg',
    ]
    for (const rel of requiredFiles) {
      const stat = fs.statSync(path.join(ROOT, rel))
      assert.ok(stat.isFile() && stat.size > 0, `Missing or empty file: ${rel}`)
    }
    const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/manifest.json'), 'utf8'))
    assert.equal(manifest.short_name, 'SAJAG AI')
  })
})
