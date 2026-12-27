// Lightweight cross-site sync SDK for SAJAG AI's 9-website ecosystem
// Uses localStorage, URL query handoff (?iq=...&weak=...), and /api/telemetry/* endpoints.

import { LANGUAGE_CODES, normalizeLanguage } from './i18n.js'

const SYNC_KEY = 'sajag_sync_v1'
const LANG_KEY = 'sajag_lang'
const EASY_READ_KEY = 'sajag_easy_read_v1'

const DEFAULT_STATE = {
  cyberIq: 100,
  xp: 0,
  badges: [],
  weakSpots: { fear: 0, greed: 0, urgency: 0, authority: 0 },
  completedMissions: [],
  lastSite: 'mother',
  updatedAt: null,
}

const VALID_WEAKNESSES = ['fear', 'greed', 'urgency', 'authority']

const FALLBACK_TELEMETRY = {
  totalSessions: 124,
  avgCyberIq: 112,
  totalXp: 18450,
  completedMissions: 312,
  topTrendingScams: [
    { category: 'UPI Collect / KYC', count: 86 },
    { category: 'Digital Arrest Call', count: 64 },
    { category: 'WhatsApp .APK Malware', count: 52 },
    { category: 'Fake ITR Refund', count: 43 },
  ],
  storage: 'fallback',
}

function readLocal() {
  try {
    if (typeof localStorage === 'undefined') return { ...DEFAULT_STATE, weakSpots: { ...DEFAULT_STATE.weakSpots } }
    const raw = localStorage.getItem(SYNC_KEY)
    if (!raw) return { ...DEFAULT_STATE, weakSpots: { ...DEFAULT_STATE.weakSpots } }
    const parsed = JSON.parse(raw)
    return {
      cyberIq: Number.isFinite(Number(parsed.cyberIq)) ? Math.max(0, Number(parsed.cyberIq)) : 100,
      xp: Number.isFinite(Number(parsed.xp)) ? Math.max(0, Number(parsed.xp)) : 0,
      badges: Array.isArray(parsed.badges) ? Array.from(new Set(parsed.badges)) : [],
      weakSpots: {
        fear: Math.max(0, Number(parsed.weakSpots?.fear) || 0),
        greed: Math.max(0, Number(parsed.weakSpots?.greed) || 0),
        urgency: Math.max(0, Number(parsed.weakSpots?.urgency) || 0),
        authority: Math.max(0, Number(parsed.weakSpots?.authority) || 0),
      },
      completedMissions: Array.isArray(parsed.completedMissions)
        ? Array.from(new Set(parsed.completedMissions))
        : [],
      lastSite: typeof parsed.lastSite === 'string' ? parsed.lastSite : 'mother',
      updatedAt: parsed.updatedAt || null,
    }
  } catch {
    return { ...DEFAULT_STATE, weakSpots: { ...DEFAULT_STATE.weakSpots } }
  }
}

function writeLocal(state) {
  try {
    if (typeof localStorage === 'undefined') return
    localStorage.setItem(SYNC_KEY, JSON.stringify(state))
  } catch {
    // ignore storage errors
  }
}

export function getSyncedState() {
  const state = readLocal()

  if (typeof window !== 'undefined') {
    try {
      const params = new URLSearchParams(window.location.search)
      let changed = false

      const iqParam = Number(params.get('iq'))
      if (params.has('iq') && Number.isFinite(iqParam) && iqParam > state.cyberIq) {
        state.cyberIq = Math.min(2000, Math.round(iqParam))
        changed = true
      }

      const weakParam = (params.get('weak') || '').trim().toLowerCase()
      if (VALID_WEAKNESSES.includes(weakParam) && state.weakSpots[weakParam] === 0) {
        state.weakSpots[weakParam] = 1
        changed = true
      }

      if (changed) {
        state.updatedAt = new Date().toISOString()
        writeLocal(state)
      }
    } catch {
      // ignore malformed URL
    }
  }

  return state
}

export function getSyncedLanguage() {
  if (typeof window !== 'undefined') {
    try {
      const param = new URLSearchParams(window.location.search).get('lang')
      if (param && LANGUAGE_CODES.includes(param.trim().toLowerCase())) {
        return param.trim().toLowerCase()
      }
    } catch {
      // ignore malformed URL
    }
  }
  try {
    if (typeof localStorage !== 'undefined') {
      const saved = localStorage.getItem(LANG_KEY)
      if (saved && LANGUAGE_CODES.includes(saved.trim().toLowerCase())) {
        return saved.trim().toLowerCase()
      }
    }
  } catch {
    // ignore storage errors
  }
  return 'en'
}

export function setSyncedLanguage(lang) {
  const code = normalizeLanguage(lang)
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(LANG_KEY, code)
    }
  } catch {
    // ignore storage errors
  }
  return code
}

export function getEasyReadMode() {
  if (typeof window !== 'undefined') {
    try {
      const qs = new URLSearchParams(window.location.search)
      const p = qs.get('a11y') ?? qs.get('easy')
      if (p === '1') return true
      if (p === '0') return false
    } catch {
      // ignore malformed URL
    }
  }
  try {
    if (typeof localStorage !== 'undefined') {
      return localStorage.getItem(EASY_READ_KEY) === '1'
    }
  } catch {
    // ignore storage errors
  }
  return false
}

export function setEasyReadMode(enabled) {
  const active = Boolean(enabled)
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(EASY_READ_KEY, active ? '1' : '0')
    }
  } catch {
    // ignore storage errors
  }
  if (typeof document !== 'undefined') {
    document.documentElement.classList.toggle('sajag-easy-read', active)
  }
  return active
}

export function buildSyncedUrl(baseUrl, { lang, user, iq, weak, mission, a11y } = {}) {
  const raw = String(baseUrl || '/')
  const [pathPart, existingQuery = ''] = raw.split('?')
  const params = new URLSearchParams(existingQuery)

  if (lang && LANGUAGE_CODES.includes(String(lang).trim().toLowerCase())) {
    params.set('lang', normalizeLanguage(lang))
  }
  if (typeof a11y === 'boolean') {
    params.set('a11y', a11y ? '1' : '0')
  }
  if (typeof user === 'string' && user.trim()) params.set('user', user.trim().slice(0, 32))
  if (Number.isFinite(Number(iq)) && Number(iq) > 0) params.set('iq', String(Math.round(Number(iq))))
  if (typeof weak === 'string' && VALID_WEAKNESSES.includes(weak.trim().toLowerCase())) {
    params.set('weak', weak.trim().toLowerCase())
  }
  if (typeof mission === 'string' && mission.trim()) {
    params.set('mission', mission.trim().slice(0, 32))
  }

  const qs = params.toString()
  return qs ? `${pathPart}?${qs}` : pathPart
}

export function getRemediationTarget(weaknessOrHint = '') {
  const key = String(weaknessOrHint || '').trim().toLowerCase()
  if (key.includes('apk') || key.includes('malware')) {
    return { siteId: 'apk', label: 'Fix Your Weak Spot: APK Guard', weak: 'urgency' }
  }
  if (key.includes('itr') || key.includes('rti') || key.includes('portal')) {
    return { siteId: 'portal', label: 'Fix Your Weak Spot: Bharat Verify', weak: 'authority' }
  }
  if (key === 'darr' || key === 'fear' || key.includes('arrest')) {
    return { siteId: 'emergency', label: 'Fix Your Weak Spot: 1930 Rescue', weak: 'fear' }
  }
  if (key === 'authority') {
    return { siteId: 'portal', label: 'Fix Your Weak Spot: Bharat Verify', weak: 'authority' }
  }
  return { siteId: 'upi', label: 'Fix Your Weak Spot: UPI Shield', weak: key === 'urgency' ? 'urgency' : 'greed' }
}

export async function recordCrossSiteEvent({
  siteId = 'mother',
  cyberIq,
  xpDelta = 0,
  weakSpot = '',
  scamType = '',
  badge = '',
  completedMission = '',
} = {}) {
  const current = readLocal()
  const safeXpDelta = Number.isFinite(Number(xpDelta)) ? Math.max(0, Number(xpDelta)) : 0
  const nextIq = Number.isFinite(Number(cyberIq))
    ? Math.max(0, Math.round(Number(cyberIq)))
    : current.cyberIq + Math.round(safeXpDelta / 10)

  const weakKey = String(weakSpot || '').trim().toLowerCase()
  const nextWeakSpots = { ...current.weakSpots }
  if (VALID_WEAKNESSES.includes(weakKey)) {
    nextWeakSpots[weakKey] += 1
  }

  const nextBadges = badge ? Array.from(new Set([...current.badges, badge])) : current.badges
  const nextMissions = completedMission
    ? Array.from(new Set([...current.completedMissions, completedMission]))
    : current.completedMissions

  const next = {
    cyberIq: nextIq,
    xp: current.xp + safeXpDelta,
    badges: nextBadges,
    weakSpots: nextWeakSpots,
    completedMissions: nextMissions,
    lastSite: siteId,
    updatedAt: new Date().toISOString(),
  }
  writeLocal(next)

  try {
    await fetch('/api/telemetry/sync', {
      method: 'POST',
      signal: AbortSignal.timeout(4000),
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        siteId,
        cyberIq: next.cyberIq,
        xpDelta: safeXpDelta,
        weakSpot: VALID_WEAKNESSES.includes(weakKey) ? weakKey : '',
        scamType,
        completedMission: Boolean(completedMission),
      }),
    })
  } catch {
    // Non-blocking sync; local state is already updated
  }

  return next
}

export async function fetchEcosystemHealth() {
  try {
    const res = await fetch('/api/health/ecosystem', {
      method: 'GET',
      signal: AbortSignal.timeout(6000),
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return await res.json()
  } catch {
    return null
  }
}

export async function fetchTelemetrySummary() {
  try {
    const res = await fetch('/api/telemetry/summary', {
      method: 'GET',
      signal: AbortSignal.timeout(4000),
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return await res.json()
  } catch {
    return FALLBACK_TELEMETRY
  }
}

export async function fetchScamWave() {
  try {
    const res = await fetch('/api/demo/scam-wave', {
      method: 'GET',
      signal: AbortSignal.timeout(4000),
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return await res.json()
  } catch {
    return { active: false, label: '', headline: '' }
  }
}

export async function toggleScamWave(active) {
  const payload = typeof active === 'boolean' ? { active } : {}
  const res = await fetch('/api/demo/scam-wave', {
    method: 'POST',
    signal: AbortSignal.timeout(4000),
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return await res.json()
}
