// Configuration for SAJAG AI's 9 separate deployed websites (1 Mother + 8 Sub-Sites)

import { normalizeLanguage } from '../lib/i18n.js'

const DEFAULT_WORKERS_SUBDOMAIN = 'kushagrasharmaksmk.workers.dev'

function getSafeEnv() {
  try {
    return import.meta.env || {}
  } catch {
    return {}
  }
}

const ENV = getSafeEnv()
const RAW_SITE_MODE = typeof ENV.VITE_SITE_MODE === 'string' ? ENV.VITE_SITE_MODE.trim().toLowerCase() : ''
const IS_LOCKED_BUILD = Boolean(RAW_SITE_MODE)

// Explicit static env reads so Vite replaces every VITE_URL_* variable at build time
const ENV_URLS = {
  mother: ENV.VITE_URL_MOTHER || '',
  trapops: ENV.VITE_URL_TRAPOPS || '',
  upi: ENV.VITE_URL_UPI || '',
  apk: ENV.VITE_URL_APK || '',
  xray: ENV.VITE_URL_XRAY || '',
  portal: ENV.VITE_URL_PORTAL || '',
  emergency: ENV.VITE_URL_EMERGENCY || '',
  family: ENV.VITE_URL_FAMILY || '',
  radar: ENV.VITE_URL_RADAR || '',
}

function resolveSiteUrl(id, workerName) {
  const override = typeof ENV_URLS[id] === 'string' ? ENV_URLS[id].trim() : ''
  if (override) return override
  if (IS_LOCKED_BUILD) return `https://${workerName}.${DEFAULT_WORKERS_SUBDOMAIN}`
  return `/?site=${id}`
}

export const MOTHER_SITE = {
  id: 'mother',
  workerName: 'sajag-ai',
  name: { en: 'SAJAG AI', hi: 'सजग AI' },
  tagline: {
    en: "India's Multi-Website Cyber Defense Ecosystem",
    hi: 'भारत का मल्टी-वेबसाइट साइबर रक्षा इकोसिस्टम',
  },
  url: resolveSiteUrl('mother', 'sajag-ai'),
}

export const SUB_SITES = [
  {
    id: 'trapops',
    workerName: 'trapsops-mantrastra-r3',
    name: { en: 'TrapOps', hi: 'ट्रैपऑप्स (TrapOps)' },
    tagline: {
      en: 'Classic 15s scam survival arena & live AI scammer chat simulator.',
      hi: '15 सेकंड का स्कैम सर्वाइवल गेम और लाइव AI स्कैमर चैट सिम्युलेटर।',
    },
    pillar: { en: 'Multi-Pillar Arena', hi: 'ऑल-राउंड सिम्युलेटर' },
    category: 'games',
    caseCode: 'CASE // UPI-01',
    theme: {
      bg: '#FAF7F0',
      surface: '#FFFFFF',
      accent: '#1D4ED8',
      accentStrong: '#1D4ED8',
      accentSoft: '#FACC15',
      accentInk: '#FFFFFF',
      text: '#111111',
      border: '#111111',
    },
    url: resolveSiteUrl('trapops', 'trapsops-mantrastra-r3'),
  },
  {
    id: 'upi',
    workerName: 'sajag-upi',
    name: { en: 'UPI Shield', hi: 'UPI शील्ड' },
    tagline: {
      en: '5-round sandbox for QR receive traps, collect requests & ₹1 Autopay mandates.',
      hi: 'QR ठगी, कलेक्ट रिक्वेस्ट और ₹1 ऑटो-पे मैंडेट पर 5-राउंड अभ्यास।',
    },
    pillar: { en: 'Financial / UPI', hi: 'वित्तीय / UPI' },
    category: 'games',
    caseCode: 'CASE // UPI-02',
    theme: {
      bg: '#F2FAF6',
      surface: '#FFFFFF',
      accent: '#059669',
      accentStrong: '#047857', // 5.48:1 contrast with #FFFFFF
      accentSoft: '#A3E635',
      accentInk: '#FFFFFF',
      text: '#111111',
      border: '#111111',
    },
    url: resolveSiteUrl('upi', 'sajag-upi'),
  },
  {
    id: 'apk',
    workerName: 'sajag-apk',
    name: { en: 'APK Guard', hi: 'APK गार्ड' },
    tagline: {
      en: 'Inspect fake wedding/challan .apk files & dangerous Android permissions.',
      hi: 'नकली शादी कार्ड/चालान .apk फाइल और खतरनाक Android अनुमतियां जांचें।',
    },
    pillar: { en: 'Malware & Takeover', hi: 'मालवेयर व फोन हैक' },
    category: 'games',
    caseCode: 'CASE // APK-03',
    theme: {
      bg: '#FDF2F4',
      surface: '#FFFFFF',
      accent: '#E11D48',
      accentStrong: '#BE123C', // 6.29:1 contrast with #FFFFFF
      accentSoft: '#FDA4AF',
      accentInk: '#FFFFFF',
      text: '#111111',
      border: '#111111',
    },
    url: resolveSiteUrl('apk', 'sajag-apk'),
  },
  {
    id: 'xray',
    workerName: 'sajag-xray',
    name: { en: 'Scam X-Ray', hi: 'स्कैम एक्स-रे' },
    tagline: {
      en: 'Zero-PII message/link forensics, risk gauge & 1-tap 1930 complaint draft.',
      hi: 'शून्य-PII संदेश व लिंक जांच, जोखिम स्कोर और 1-टैप 1930 शिकायत ड्राफ्ट।',
    },
    pillar: { en: 'Forensics & 1930', hi: 'फॉरेंसिक व 1930' },
    category: 'forensics',
    caseCode: 'CASE // XRAY-04',
    theme: {
      bg: '#F1FAFC',
      surface: '#FFFFFF',
      accent: '#0891B2',
      accentStrong: '#0E7490', // 5.36:1 contrast with #FFFFFF
      accentSoft: '#67E8F9',
      accentInk: '#FFFFFF',
      text: '#111111',
      border: '#111111',
    },
    url: resolveSiteUrl('xray', 'sajag-xray'),
  },
  {
    id: 'portal',
    workerName: 'sajag-portal',
    name: { en: 'Bharat Verify', hi: 'भारत वेरिफाई' },
    tagline: {
      en: 'Client-side .gov.in / .nic.in URL anatomy parser & lookalike spotter drill.',
      hi: '.gov.in / .nic.in URL जांच, सुरक्षित डायरेक्टरी व नकली पोर्टल पहचान गेम।',
    },
    pillar: { en: 'Govt / ITR / RTI', hi: 'सरकारी / ITR / RTI' },
    category: 'forensics',
    caseCode: 'CASE // GOV-05',
    theme: {
      bg: '#F5F3FF',
      surface: '#FFFFFF',
      accent: '#4F46E5',
      accentStrong: '#4F46E5', // 6.29:1 contrast with #FFFFFF
      accentSoft: '#C4B5FD',
      accentInk: '#FFFFFF',
      text: '#111111',
      border: '#111111',
    },
    url: resolveSiteUrl('portal', 'sajag-portal'),
  },
  {
    id: 'emergency',
    workerName: 'sajag-rescue',
    name: { en: '1930 Rescue', hi: '1930 रेस्क्यू' },
    tagline: {
      en: 'Golden Hour fund-freeze triage, Digital Arrest audio calm-down & checklists.',
      hi: 'गोल्डन आवर फंड-फ्रीज मदद, डिजिटल अरेस्ट ऑडियो व 1930 तैयारी चेकलिस्ट।',
    },
    pillar: { en: 'Crisis Response', hi: 'आपातकालीन सहायता' },
    category: 'rescue',
    caseCode: 'CASE // SOS-1930',
    theme: {
      bg: '#FEF3EE',
      surface: '#FFFFFF',
      accent: '#DC2626',
      accentStrong: '#DC2626', // 4.83:1 contrast with #FFFFFF
      accentSoft: '#FBBF24',
      accentInk: '#FFFFFF',
      text: '#111111',
      border: '#111111',
    },
    url: resolveSiteUrl('emergency', 'sajag-rescue'),
  },
  {
    id: 'family',
    workerName: 'sajag-family',
    name: { en: 'Parivar Shield', hi: 'परिवार शील्ड' },
    tagline: {
      en: 'Local AI voice-clone safe-word, home check & printable bilingual Fridge Card.',
      hi: 'AI वॉइस-क्लोन से बचाव हेतु कोड-वर्ड, सुरक्षा चेक व प्रिंटेबल फ्रिज कार्ड।',
    },
    pillar: { en: 'Household Safety', hi: 'परिवार सुरक्षा' },
    category: 'rescue',
    caseCode: 'CASE // FAM-07',
    theme: {
      bg: '#F4F9EE',
      surface: '#FFFFFF',
      accent: '#4D7C0F',
      accentStrong: '#4D7C0F', // 5.01:1 contrast with #FFFFFF
      accentSoft: '#BEF264',
      accentInk: '#FFFFFF',
      text: '#111111',
      border: '#111111',
    },
    url: resolveSiteUrl('family', 'sajag-family'),
  },
  {
    id: 'radar',
    workerName: 'sajag-radar',
    name: { en: 'Gov Radar', hi: 'गव रडार' },
    tagline: {
      en: 'DPDP-aligned anonymized threat intelligence across age cohorts & pillars.',
      hi: 'DPDP-अनुरूप अनाम आयु वर्ग जोखिम विश्लेषण और सरकारी/बैंक सलाह।',
    },
    pillar: { en: 'Threat Intel', hi: 'थ्रेट इंटेल' },
    category: 'rescue',
    caseCode: 'CASE // INTEL-08',
    theme: {
      bg: '#EFF6FF',
      surface: '#FFFFFF',
      accent: '#2563EB',
      accentStrong: '#2563EB', // 5.17:1 contrast with #FFFFFF
      accentSoft: '#FDE047',
      accentInk: '#FFFFFF',
      text: '#111111',
      border: '#111111',
    },
    url: resolveSiteUrl('radar', 'sajag-radar'),
  },
]

const VALID_IDS = new Set(['mother', ...SUB_SITES.map((s) => s.id)])

export function isLockedSiteBuild() {
  return IS_LOCKED_BUILD
}

export function getSubSiteById(id) {
  return SUB_SITES.find((s) => s.id === id) || null
}

export function getActiveSiteId(searchString, envMode, hostnameArg) {
  const mode =
    envMode !== undefined
      ? String(envMode || '').trim().toLowerCase()
      : RAW_SITE_MODE

  if (mode && VALID_IDS.has(mode)) {
    return mode
  }

  const rawSearch =
    searchString !== undefined
      ? searchString
      : typeof window !== 'undefined'
        ? window.location.search
        : ''

  try {
    const params = new URLSearchParams(rawSearch)
    const siteParam = (params.get('site') || '').trim().toLowerCase()
    if (siteParam && VALID_IDS.has(siteParam)) {
      return siteParam
    }
  } catch {
    // ignore malformed query string
  }

  const rawHost =
    hostnameArg !== undefined
      ? hostnameArg
      : typeof window !== 'undefined'
        ? window.location.hostname
        : ''
  const hostname = String(rawHost || '').trim().toLowerCase()

  if (hostname) {
    if (hostname.includes('trapsops-mantrastra-r3')) {
      return 'trapops'
    }
    const matchedSite = SUB_SITES.find((site) => hostname.includes(site.workerName.toLowerCase()))
    if (matchedSite) {
      return matchedSite.id
    }
  }

  return 'mother'
}

export function buildSiteLink(site, { lang = 'en', user = '', a11y } = {}) {
  const baseUrl = site?.url || MOTHER_SITE.url
  const safeLang = normalizeLanguage(lang)
  const safeUser = typeof user === 'string' ? user.trim().slice(0, 32) : ''

  const [pathPart, existingQuery = ''] = baseUrl.split('?')
  const params = new URLSearchParams(existingQuery)
  params.set('lang', safeLang)
  if (typeof a11y === 'boolean') {
    params.set('a11y', a11y ? '1' : '0')
  }
  if (safeUser) {
    params.set('user', safeUser)
  } else {
    params.delete('user')
  }

  const qs = params.toString()
  return qs ? `${pathPart}?${qs}` : pathPart
}
