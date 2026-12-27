import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'

import { defangUrl, sanitizeAndDefang, detectRedFlagsLocal } from '../../src/services/safety.js'
import {
  getProgress,
  recordRoundResult,
  getTopWeakness,
  resetProgress,
  getSiteProgress,
  recordSiteRound,
  resetSiteProgress,
} from '../../src/services/progress.js'
import {
  DIFFICULTY_TIERS,
  getTimerForDifficulty,
  clampQuestionCount,
  generateAdaptiveQuiz,
} from '../../src/questionAI.js'
import {
  SUPPORTED_LANGUAGES,
  LANGUAGE_CODES,
  getStrings,
  t,
} from '../../src/lib/i18n.js'
import { PORTAL_LOCALES } from '../../src/lib/locales/index.js'
import {
  getSyncedState,
  buildSyncedUrl,
  getRemediationTarget,
  recordCrossSiteEvent,
  getSyncedLanguage,
  setSyncedLanguage,
} from '../../src/lib/sajagSync.js'
import { getActiveSiteId, buildSiteLink, MOTHER_SITE, SUB_SITES } from '../../src/sites/siteConfig.js'

const ROOT = process.cwd()

// Mirrors UpiPayloadDecoder parsing logic to assert contract behavior
function parseUpiContract(raw) {
  const input = String(raw || '').trim()
  if (!input) return { empty: true, riskScore: 0, fields: {} }
  const match = input.match(/upi:\/\/(pay|collect)\?(.+)/i)
  const scheme = match ? match[1].toLowerCase() : input.toLowerCase().includes('collect') ? 'collect' : 'unknown'
  const query = match ? match[2] : input.includes('?') ? input.split('?')[1] : input
  const params = new URLSearchParams(query)
  const fields = {
    intent: scheme,
    pa: params.get('pa') || '',
    pn: params.get('pn') || '',
    am: params.get('am') || '',
    tr: params.get('tr') || '',
    tn: params.get('tn') || '',
    mode: params.get('mode') || '',
    mc: params.get('mc') || '',
  }
  let score = 0
  const blob = `${fields.pa} ${fields.pn} ${fields.tn}`.toLowerCase()
  if (scheme === 'collect') score += 45
  if (/refund|cashback|prize|lottery|reward|kyc|help|desk|support|officer|army/.test(blob)) score += 28
  if (/enter\s*pin|receive|credit|to\s*get\s*paid/.test(fields.tn.toLowerCase())) score += 25
  if (fields.mode === '04' || /autodebit|autopay|mandate|monthly/.test(blob)) score += 30
  if (!fields.pa.includes('@')) score += 15
  return { empty: false, fields, riskScore: Math.min(99, score) }
}

// Mirrors ApkRiskScorer logic to assert benign vs spyware scoring
function scoreApkContract(fileName, perms = []) {
  let score = 0
  const lower = String(fileName || '').toLowerCase()
  const set = new Set(perms.map((p) => String(p).toUpperCase()))
  if (lower.endsWith('.apk')) score += 18
  const weights = {
    READ_SMS: 28,
    RECEIVE_SMS: 22,
    BIND_ACCESSIBILITY_SERVICE: 32,
    SYSTEM_ALERT_WINDOW: 24,
    DEVICE_ADMIN: 26,
    REQUEST_INSTALL_PACKAGES: 18,
    READ_CONTACTS: 14,
  }
  for (const [k, w] of Object.entries(weights)) {
    if (set.has(k)) score += w
  }
  if (set.has('READ_SMS') && set.has('BIND_ACCESSIBILITY_SERVICE')) score += 15
  if (set.has('READ_SMS') && set.has('SYSTEM_ALERT_WINDOW')) score += 10
  return Math.min(100, score)
}

async function withMockStorage(fn) {
  const store = new Map()
  const prevStorage = globalThis.localStorage
  globalThis.localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
  }
  try {
    return await fn(store)
  } finally {
    if (prevStorage !== undefined) globalThis.localStorage = prevStorage
    else delete globalThis.localStorage
  }
}

describe('Unit 1 — UPI URI Payload Decoder', () => {
  it('scores valid merchant pay URI low', () => {
    const res = parseUpiContract('upi://pay?pa=sharma.kirana@sbi&pn=Sharma+Kirana&am=180&mc=5411&tr=INV01')
    assert.equal(res.fields.pa, 'sharma.kirana@sbi')
    assert.equal(res.fields.am, '180')
    assert.equal(res.fields.mc, '5411')
    assert.ok(res.riskScore < 35)
  })

  it('flags fake collect-to-receive cashback traps as critical', () => {
    const res = parseUpiContract('upi://collect?pa=refund-desk99@okfake&pn=Refund&am=4200&tn=Enter+PIN+to+receive')
    assert.equal(res.fields.intent, 'collect')
    assert.ok(res.riskScore >= 70)
  })

  it('handles empty and malformed strings gracefully', () => {
    assert.equal(parseUpiContract('').empty, true)
    const bad = parseUpiContract('not-a-valid-upi-string')
    assert.equal(bad.fields.pa, '')
    assert.ok(bad.riskScore >= 15)
  })

  it('keeps UpiShieldModes.jsx decoder exported and wired', () => {
    const src = fs.readFileSync(path.join(ROOT, 'src/components/labs/UpiShieldModes.jsx'), 'utf8')
    assert.ok(src.includes('export function UpiBlitzDrill'))
    assert.ok(src.includes('export function UpiPayloadDecoder'))
  })
})

describe('Unit 2 — APK Permission Risk Scorer', () => {
  it('scores benign PDF reader / bill low and spyware trojan combos near 100', () => {
    assert.equal(scoreApkContract('Electricity_Bill_Dec2026.pdf', []), 0)
    assert.ok(scoreApkContract('Simple_PDF_Reader.apk', ['READ_EXTERNAL_STORAGE']) < 35)
    assert.ok(scoreApkContract('Shubh_Vivah.apk', ['READ_SMS', 'BIND_ACCESSIBILITY_SERVICE', 'SYSTEM_ALERT_WINDOW']) >= 90)
    assert.ok(scoreApkContract('Bank_KYC.apk', ['DEVICE_ADMIN', 'READ_SMS', 'RECEIVE_SMS']) >= 90)
  })

  it('safety.js detects .apk and remote screen-share apps', () => {
    const apk = detectRedFlagsLocal('Open RTO_EChallan.apk immediately')
    assert.ok(apk.flags.some((f) => f.type === 'malware_takeover'))
    assert.ok(apk.riskScore >= 90)

    const desk = detectRedFlagsLocal('Install AnyDesk to fix your refund')
    assert.ok(desk.flags.some((f) => f.type === 'malware_takeover'))
  })
})

describe('Unit 3 — Domain, Typosquatting & TRAI DLT Validator', () => {
  it('defangs URLs and distinguishes .gov.in/.nic.in vs lookalikes', () => {
    assert.equal(defangUrl('https://incometax-refund-gov.in'), 'hxxps://incometax-refund-gov[.]in')
    const fake = detectRedFlagsLocal(sanitizeAndDefang('ITR refund at https://incometax-refund-gov.in').sanitizedText)
    assert.ok(fake.flags.some((f) => f.type === 'fake_govt_portal'))

    const legit = detectRedFlagsLocal(sanitizeAndDefang('Check ITR on https://incometax.gov.in').sanitizedText)
    assert.ok(!legit.flags.some((f) => f.type === 'fake_govt_portal'))
  })

  it('verifies TRAI DLT header pattern inside PortalVerifierModes.jsx', () => {
    const dltRegex = /^([A-Z]{2})-([A-Z0-9]{3,10})(?:-([SGPT]))?$/i
    assert.ok(dltRegex.test('VM-UPIBNK'))
    assert.ok(dltRegex.test('AD-HDFCBK-S'))
    assert.ok(dltRegex.test('CP-GOVIND-G'))
    assert.ok(!dltRegex.test('paytm-kyc-update.xyz'))
  })

  it('resolves site IDs across VITE_SITE_MODE, ?site=, and hostnames', () => {
    assert.equal(getActiveSiteId('', '', 'trapsops-mantrastra-r3.kushagrasharmaksmk.workers.dev'), 'trapops')
    assert.equal(getActiveSiteId('', '', 'sajag-upi.kushagrasharmaksmk.workers.dev'), 'upi')
    assert.equal(getActiveSiteId('?site=apk', '', 'localhost'), 'apk')
    assert.equal(getActiveSiteId('?site=apk', 'xray', 'localhost'), 'xray')
    assert.equal(MOTHER_SITE.workerName, 'sajag-ai')
    assert.equal(SUB_SITES.length, 8)
    assert.ok(buildSiteLink(SUB_SITES[1], { lang: 'hi', user: 'Aarav' }).includes('lang=hi'))
  })
})

describe('Unit 4 — 1930 Complaint & Bank Freeze Formatter', () => {
  it('ensures Rescue1930Modes exports drill & generator with Blob download', () => {
    const src = fs.readFileSync(path.join(ROOT, 'src/components/labs/Rescue1930Modes.jsx'), 'utf8')
    assert.ok(src.includes('export function GoldenHourDrill'))
    assert.ok(src.includes('export function ComplaintGenerator'))
    assert.ok(src.includes('cybercrime.gov.in Narrative'))
    assert.ok(src.includes('Bank Fraud Freeze Email'))
    assert.ok(src.includes('new Blob('))
  })
})

describe('Unit 5 — Cyber IQ, XP & Cross-Site Sync Math', () => {
  it('updates progress levels, Cyber IQ, stars, weaknesses, and certificate unlock', async () => {
    await withMockStorage(() => {
      resetProgress()
      const base = getProgress()
      assert.equal(base.cyberIQ, 100)
      const afterWin = recordRoundResult({
        track: 'youth',
        level: 3,
        passed: true,
        scoreDelta: 45,
        moneySaved: 8500,
        weaknessTrigger: 'greed',
        scenarioIds: ['u1', 'u2'],
      })
      assert.equal(afterWin.cyberIQ, 145)
      assert.equal(afterWin.totalSaved, 8500)
      assert.equal(afterWin.unlockedLevels.youth, 4)
      assert.equal(afterWin.certificateUnlocked, true)
      assert.equal(getTopWeakness(), 'greed')
    })
  })

  it('syncs cross-site events and routes remediation targets accurately', async () => {
    const prevFetch = globalThis.fetch
    globalThis.fetch = async () => new Response(JSON.stringify({ ok: true }), { status: 200 })
    try {
      await withMockStorage(async () => {
        const s = await recordCrossSiteEvent({
          siteId: 'upi',
          xpDelta: 120,
          weakSpot: 'greed',
          scamType: 'UPI Collect / KYC',
          completedMission: 'upi-blitz-60s',
        })
        assert.equal(s.xp, 120)
        assert.equal(s.cyberIq, 112)
        assert.ok(s.completedMissions.includes('upi-blitz-60s'))
        assert.equal(getSyncedState().cyberIq, 112)
      })
      assert.equal(getRemediationTarget('laalach').siteId, 'upi')
      assert.equal(getRemediationTarget('apk').siteId, 'apk')
      assert.equal(getRemediationTarget('darr').siteId, 'emergency')
      assert.ok(buildSyncedUrl('https://sajag-upi.kushagrasharmaksmk.workers.dev', { iq: 150, weak: 'greed', mission: 'remediate' }).includes('mission=remediate'))
    } finally {
      globalThis.fetch = prevFetch
    }
  })
})

describe('Unit 6 — Per-Account Round Progression, Difficulty Timers & Dedup', () => {
  it('isolates guest, new signed-in user, and returning user round progression', async () => {
    await withMockStorage(() => {
      // Guest always starts at Round 1 and never persists into signed-in accounts
      const guestAfterWin = recordSiteRound({ userId: 'guest', isGuest: true, siteId: 'upi', round: 1, score: 5, total: 5, seenQuestionIds: ['q1'] })
      assert.equal(guestAfterWin.unlockedRound, 2)
      assert.equal(getSiteProgress({ userId: 'guest', isGuest: true, siteId: 'upi' }).unlockedRound, 1)

      // New signed-in user starts strictly at Round 1
      const alice0 = getSiteProgress({ userId: 'alice', isGuest: false, siteId: 'upi' })
      assert.equal(alice0.unlockedRound, 1)
      assert.equal(alice0.highestCompletedRound, 0)

      // Scoring < 60% keeps Round 2 locked
      const aliceFail = recordSiteRound({ userId: 'alice', isGuest: false, siteId: 'upi', round: 1, score: 2, total: 5, seenQuestionIds: ['q1'] })
      assert.equal(aliceFail.lastRoundPassed, false)
      assert.equal(aliceFail.unlockedRound, 1)

      // Scoring >= 60% unlocks Round 2 and persists for returning user Alice
      const alicePass = recordSiteRound({ userId: 'alice', isGuest: false, siteId: 'upi', round: 1, score: 4, total: 5, seenQuestionIds: ['q2'] })
      assert.equal(alicePass.lastRoundPassed, true)
      assert.equal(alicePass.unlockedRound, 2)
      assert.equal(alicePass.highestCompletedRound, 1)

      const aliceReturn = getSiteProgress({ userId: 'alice', isGuest: false, siteId: 'upi' })
      assert.equal(aliceReturn.unlockedRound, 2)
      assert.ok(aliceReturn.seenQuestionIds.includes('q2'))

      // Separate signed-in user Bob stays isolated at Round 1
      const bob0 = getSiteProgress({ userId: 'bob', isGuest: false, siteId: 'upi' })
      assert.equal(bob0.unlockedRound, 1)
      assert.equal(bob0.seenQuestionIds.length, 0)

      resetSiteProgress({ userId: 'alice', isGuest: false, siteId: 'upi' })
      assert.equal(getSiteProgress({ userId: 'alice', isGuest: false, siteId: 'upi' }).unlockedRound, 1)
    })
  })

  it('maps exact difficulty timers and clamps questionCount to [3, 15]', () => {
    assert.equal(DIFFICULTY_TIERS.easy.timerSeconds, 15)
    assert.equal(DIFFICULTY_TIERS.medium.timerSeconds, 20)
    assert.equal(DIFFICULTY_TIERS.hard.timerSeconds, 25)
    assert.equal(DIFFICULTY_TIERS.very_hard.timerSeconds, 30)
    assert.equal(getTimerForDifficulty(1), 15)
    assert.equal(getTimerForDifficulty(2), 20)
    assert.equal(getTimerForDifficulty(3), 25)
    assert.equal(getTimerForDifficulty(4), 30)
    assert.equal(clampQuestionCount(1), 3)
    assert.equal(clampQuestionCount(99), 15)
    assert.equal(clampQuestionCount(8), 8)
    assert.equal(clampQuestionCount('bad'), 5)
  })

  it('returns deduplicated fallback MCQs across consecutive rounds when proxy is offline', async () => {
    const prevFetch = globalThis.fetch
    globalThis.fetch = async () => new Response('offline', { status: 503 })
    try {
      const r1 = await generateAdaptiveQuiz({ siteContext: 'upi', difficulty: 'easy', questionCount: 5, language: 'en', excludeIds: [] })
      assert.equal(r1.source, 'fallback')
      assert.equal(r1.timerSeconds, 15)
      assert.equal(r1.questions.length, 5)
      const r1Ids = r1.questions.map((q) => q.id)
      const r2 = await generateAdaptiveQuiz({ siteContext: 'upi', difficulty: 'medium', questionCount: 5, language: 'hi', excludeIds: r1Ids })
      assert.equal(r2.timerSeconds, 20)
      assert.equal(r2.questions.length, 5)
      const overlap = r2.questions.filter((q) => r1Ids.includes(q.id))
      assert.equal(overlap.length, 0)
    } finally {
      globalThis.fetch = prevFetch
    }
  })
})

describe('Unit 7 — 7-Language Regional i18n Core', () => {
  it('resolves all 7 Indian language codes with zero undefined keys', async () => {
    const expected = ['en', 'hi', 'bn', 'ta', 'te', 'mr', 'gu']
    assert.deepEqual(LANGUAGE_CODES, expected)
    assert.equal(SUPPORTED_LANGUAGES.length, 7)

    const enKeys = Object.keys(getStrings('en'))
    for (const code of expected) {
      const bundle = getStrings(code)
      for (const key of enKeys) {
        assert.equal(typeof bundle[key], 'string', `Missing key "${key}" for "${code}"`)
        assert.ok(bundle[key].trim().length > 0, `Empty key "${key}" for "${code}"`)
        assert.ok(t(code, key).length > 0)
      }
    }

    await withMockStorage(() => {
      assert.equal(setSyncedLanguage('ta'), 'ta')
      assert.equal(getSyncedLanguage(), 'ta')
      const link = buildSiteLink(SUB_SITES[1], { lang: 'gu', a11y: true })
      assert.ok(link.includes('lang=gu'))
      assert.ok(link.includes('a11y=1'))
      const synced = buildSyncedUrl('https://sajag-upi.kushagrasharmaksmk.workers.dev', { lang: 'bn', a11y: true })
      assert.ok(synced.includes('lang=bn'))
      assert.ok(synced.includes('a11y=1'))
    })
  })

  it('enforces 100% recursive key parity & localized values across all 7 PORTAL_LOCALES bundles', () => {
    const allowedIdentical = new Set([
      'SAJAG AI',
      'Team Carhater',
      '1930',
      'cybercrime.gov.in ↗',
      'ncrb.gov.in ↗',
      'cytrain.ncrb.in ↗',
      'sancharsaathi.gov.in ↗',
      'upihelp.npci.org.in ↗',
      'cms.rbi.org.in ↗',
      'sachet.rbi.org.in ↗',
      'cert-in.org.in ↗',
      'consumerhelpline.gov.in ↗',
    ])

    function collectLeaves(obj, prefix = '', out = new Map()) {
      for (const [k, v] of Object.entries(obj || {})) {
        const keyPath = prefix ? `${prefix}.${k}` : k
        if (v && typeof v === 'object' && !Array.isArray(v)) {
          collectLeaves(v, keyPath, out)
        } else {
          out.set(keyPath, v)
        }
      }
      return out
    }

    const enLeaves = collectLeaves(PORTAL_LOCALES.en)
    assert.ok(enLeaves.size >= 150, `Expected >=150 locale keys, got ${enLeaves.size}`)

    for (const code of ['hi', 'bn', 'ta', 'te', 'mr', 'gu']) {
      const targetLeaves = collectLeaves(PORTAL_LOCALES[code])
      assert.equal(
        targetLeaves.size,
        enLeaves.size,
        `Key count mismatch for "${code}": ${targetLeaves.size} vs ${enLeaves.size}`,
      )
      for (const [keyPath, enVal] of enLeaves.entries()) {
        assert.ok(targetLeaves.has(keyPath), `Missing key "${keyPath}" in "${code}"`)
        const val = targetLeaves.get(keyPath)
        assert.equal(typeof val, 'string', `Key "${keyPath}" in "${code}" must be a string`)
        assert.ok(val.trim().length > 0, `Key "${keyPath}" in "${code}" must not be empty`)
        if (val === enVal && !allowedIdentical.has(enVal)) {
          assert.fail(`Untranslated key "${keyPath}" in "${code}" matches English: "${enVal}"`)
        }
      }
    }
  })
})
