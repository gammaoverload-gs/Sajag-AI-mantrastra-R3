// Client-side progress engine backed by localStorage for Sajag AI

import { LANGUAGE_CODES, normalizeLanguage } from '../lib/i18n.js'

const STORAGE_KEY = 'sajag_ai_progress_v1'
const ROUND_PREFIX = 'sajag_round_prog_v1'
const VALID_LANGUAGES = LANGUAGE_CODES
const VALID_TRACKS = ['senior', 'youth', 'civic']
const VALID_WEAKNESSES = ['fear', 'greed', 'urgency', 'authority']
const MAX_LEVEL = 4
const CERTIFICATE_LEVEL = 3
const PASS_PERCENT = 60

function createDefaultProgress() {
  return {
    language: 'en',
    activeTrack: 'youth',
    unlockedLevels: { senior: 1, youth: 1, civic: 1 },
    cyberIQ: 100,
    totalSaved: 0,
    stars: { senior: 0, youth: 0, civic: 0 },
    weaknesses: { fear: 0, greed: 0, urgency: 0, authority: 0 },
    completedIds: [],
    certificateUnlocked: false,
  }
}

function toSafeNumber(value, fallback = 0, { min = 0, max = Infinity, integer = false } = {}) {
  const num = Number(value)
  if (!Number.isFinite(num)) return fallback
  const bounded = Math.min(max, Math.max(min, num))
  return integer ? Math.floor(bounded) : bounded
}

function normalizeProgress(raw) {
  const defaults = createDefaultProgress()
  if (!raw || typeof raw !== 'object') return defaults

  const unlockedLevels = {}
  const stars = {}
  for (const track of VALID_TRACKS) {
    unlockedLevels[track] = toSafeNumber(raw.unlockedLevels?.[track], 1, {
      min: 1,
      max: MAX_LEVEL,
      integer: true,
    })
    stars[track] = toSafeNumber(raw.stars?.[track], 0, { min: 0, integer: true })
  }

  const weaknesses = {}
  for (const key of VALID_WEAKNESSES) {
    weaknesses[key] = toSafeNumber(raw.weaknesses?.[key], 0, { min: 0, integer: true })
  }

  const completedIds = Array.isArray(raw.completedIds)
    ? Array.from(new Set(raw.completedIds.filter((id) => id !== null && id !== undefined && id !== '')))
    : []

  return {
    language: VALID_LANGUAGES.includes(raw.language) ? raw.language : defaults.language,
    activeTrack: VALID_TRACKS.includes(raw.activeTrack) ? raw.activeTrack : defaults.activeTrack,
    unlockedLevels,
    cyberIQ: toSafeNumber(raw.cyberIQ, defaults.cyberIQ, { min: 0 }),
    totalSaved: toSafeNumber(raw.totalSaved, defaults.totalSaved, { min: 0 }),
    stars,
    weaknesses,
    completedIds,
    certificateUnlocked: Boolean(raw.certificateUnlocked),
  }
}

function readStorage() {
  try {
    if (typeof localStorage === 'undefined') return null
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw)
  } catch {
    return null
  }
}

function writeStorage(progress) {
  try {
    if (typeof localStorage === 'undefined') return false
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
    return true
  } catch {
    return false
  }
}

export function getProgress() {
  return normalizeProgress(readStorage())
}

export function setLanguage(lang) {
  const progress = getProgress()
  const safe = normalizeLanguage(lang)
  progress.language = safe
  writeStorage(progress)
  return progress
}

export function setActiveTrack(track) {
  const progress = getProgress()
  if (VALID_TRACKS.includes(track)) {
    progress.activeTrack = track
    writeStorage(progress)
  }
  return progress
}

export function recordRoundResult({
  track,
  level,
  passed = false,
  scoreDelta = 0,
  moneySaved = 0,
  weaknessTrigger = null,
  scenarioIds = [],
} = {}) {
  const progress = getProgress()
  const targetTrack = VALID_TRACKS.includes(track) ? track : progress.activeTrack
  const currentLevel = toSafeNumber(level, progress.unlockedLevels[targetTrack], {
    min: 1,
    max: MAX_LEVEL,
    integer: true,
  })

  const delta = Number(scoreDelta)
  if (Number.isFinite(delta)) {
    progress.cyberIQ = Math.max(0, progress.cyberIQ + delta)
  }

  const saved = Number(moneySaved)
  if (Number.isFinite(saved) && saved > 0) {
    progress.totalSaved += saved
  }

  if (typeof weaknessTrigger === 'string') {
    const normalizedWeakness = weaknessTrigger.trim().toLowerCase()
    if (VALID_WEAKNESSES.includes(normalizedWeakness)) {
      progress.weaknesses[normalizedWeakness] += 1
    }
  }

  if (passed) {
    progress.unlockedLevels[targetTrack] = Math.max(
      progress.unlockedLevels[targetTrack],
      Math.min(MAX_LEVEL, currentLevel + 1),
    )
    progress.stars[targetTrack] += 1

    if (currentLevel >= CERTIFICATE_LEVEL) {
      progress.certificateUnlocked = true
    }

    if (Array.isArray(scenarioIds) && scenarioIds.length > 0) {
      const merged = new Set(progress.completedIds)
      for (const id of scenarioIds) {
        if (id !== null && id !== undefined && id !== '') {
          merged.add(id)
        }
      }
      progress.completedIds = Array.from(merged)
    }
  }

  writeStorage(progress)
  return progress
}

export function getTopWeakness() {
  const { weaknesses } = getProgress()
  let topKey = null
  let topCount = 0

  for (const key of VALID_WEAKNESSES) {
    if (weaknesses[key] > topCount) {
      topCount = weaknesses[key]
      topKey = key
    }
  }

  return topKey
}

export function resetProgress() {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(STORAGE_KEY)
    }
  } catch {
    // Ignore storage errors
  }
  return createDefaultProgress()
}

// ==================== Per-Account & Guest Round Progression ====================

function buildRoundKey({ userId = 'guest', isGuest = true, siteId = 'trapops' } = {}) {
  const safeSite = String(siteId || 'trapops').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '') || 'trapops'
  if (isGuest || !String(userId || '').trim() || String(userId).trim().toLowerCase() === 'guest') {
    return `${ROUND_PREFIX}:guest:${safeSite}`
  }
  const safeUser = String(userId).trim().toLowerCase().replace(/[^a-z0-9_-]/g, '_').slice(0, 48)
  return `${ROUND_PREFIX}:user_${safeUser}:${safeSite}`
}

function createDefaultSiteProgress(siteId = 'trapops', isGuest = true) {
  return {
    siteId,
    isGuest: Boolean(isGuest),
    highestCompletedRound: 0,
    unlockedRound: 1,
    seenQuestionIds: [],
    rounds: {},
    updatedAt: null,
  }
}

export function getSiteProgress({ userId = 'guest', isGuest = true, siteId = 'trapops' } = {}) {
  const effectiveGuest = Boolean(isGuest || !String(userId || '').trim() || String(userId).trim().toLowerCase() === 'guest')
  if (effectiveGuest) {
    // Guest sessions always start strictly isolated at Round 1
    return createDefaultSiteProgress(siteId, true)
  }
  const key = buildRoundKey({ userId, isGuest: false, siteId })
  try {
    if (typeof localStorage === 'undefined') return createDefaultSiteProgress(siteId, false)
    const raw = localStorage.getItem(key)
    if (!raw) return createDefaultSiteProgress(siteId, false)
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return createDefaultSiteProgress(siteId, false)
    const highest = toSafeNumber(parsed.highestCompletedRound, 0, { min: 0, max: MAX_LEVEL, integer: true })
    const unlocked = toSafeNumber(parsed.unlockedRound, Math.min(MAX_LEVEL, highest + 1), {
      min: 1,
      max: MAX_LEVEL,
      integer: true,
    })
    return {
      siteId,
      isGuest: false,
      highestCompletedRound: highest,
      unlockedRound: Math.max(1, Math.min(MAX_LEVEL, unlocked)),
      seenQuestionIds: Array.isArray(parsed.seenQuestionIds)
        ? Array.from(new Set(parsed.seenQuestionIds.filter(Boolean)))
        : [],
      rounds: parsed.rounds && typeof parsed.rounds === 'object' ? parsed.rounds : {},
      updatedAt: parsed.updatedAt || null,
    }
  } catch {
    return createDefaultSiteProgress(siteId, false)
  }
}

export function recordSiteRound({
  userId = 'guest',
  isGuest = true,
  siteId = 'trapops',
  round = 1,
  score = 0,
  total = 5,
  seenQuestionIds = [],
} = {}) {
  const effectiveGuest = Boolean(isGuest || !String(userId || '').trim() || String(userId).trim().toLowerCase() === 'guest')
  const current = effectiveGuest
    ? createDefaultSiteProgress(siteId, true)
    : getSiteProgress({ userId, isGuest: false, siteId })

  const safeRound = toSafeNumber(round, 1, { min: 1, max: MAX_LEVEL, integer: true })
  const safeTotal = Math.max(1, toSafeNumber(total, 5, { min: 1, max: 50, integer: true }))
  const safeScore = toSafeNumber(score, 0, { min: 0, max: safeTotal, integer: true })
  const percent = Math.round((safeScore / safeTotal) * 100)
  const passed = percent >= PASS_PERCENT

  const mergedSeen = Array.from(
    new Set([...current.seenQuestionIds, ...(Array.isArray(seenQuestionIds) ? seenQuestionIds.filter(Boolean) : [])]),
  ).slice(-200)

  const highestCompletedRound = passed
    ? Math.max(current.highestCompletedRound, safeRound)
    : current.highestCompletedRound
  const unlockedRound = passed
    ? Math.min(MAX_LEVEL, Math.max(current.unlockedRound, safeRound + 1))
    : current.unlockedRound

  const next = {
    ...current,
    highestCompletedRound,
    unlockedRound,
    seenQuestionIds: mergedSeen,
    rounds: {
      ...current.rounds,
      [safeRound]: {
        score: safeScore,
        total: safeTotal,
        percent,
        passed,
        completedAt: new Date().toISOString(),
      },
    },
    updatedAt: new Date().toISOString(),
  }

  if (!effectiveGuest) {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(buildRoundKey({ userId, isGuest: false, siteId }), JSON.stringify(next))
      }
    } catch {
      // Ignore storage errors
    }
  }

  return { ...next, lastRoundPassed: passed, lastRoundPercent: percent }
}

export function resetSiteProgress({ userId = 'guest', isGuest = true, siteId = 'trapops' } = {}) {
  const effectiveGuest = Boolean(isGuest || !String(userId || '').trim() || String(userId).trim().toLowerCase() === 'guest')
  if (!effectiveGuest) {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem(buildRoundKey({ userId, isGuest: false, siteId }))
      }
    } catch {
      // Ignore storage errors
    }
  }
  return createDefaultSiteProgress(siteId, effectiveGuest)
}
