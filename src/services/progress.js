// Client-side progress engine backed by localStorage for Sajag AI

const STORAGE_KEY = 'sajag_ai_progress_v1'
const VALID_LANGUAGES = ['en', 'hi']
const VALID_TRACKS = ['senior', 'youth', 'civic']
const VALID_WEAKNESSES = ['fear', 'greed', 'urgency', 'authority']
const MAX_LEVEL = 4
const CERTIFICATE_LEVEL = 3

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
  if (VALID_LANGUAGES.includes(lang)) {
    progress.language = lang
    writeStorage(progress)
  }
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
