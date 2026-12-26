// Central registry & route resolver for the SAJAG AI Multi-Website Ecosystem

export const SAJAG_APPS = [
  {
    id: 'trapops',
    slug: 'trapops',
    path: '/app/trapops',
    nameEn: 'TrapOps',
    nameHi: 'ट्रैपऑप्स (TrapOps)',
    taglineEn: 'Classic timed scam survival game & live AI scammer chat simulator.',
    taglineHi: '15 सेकंड का स्कैम सर्वाइवल गेम और लाइव AI स्कैमर चैट सिम्युलेटर।',
    pillarEn: 'Multi-Pillar Arena',
    pillarHi: 'ऑल-राउंड सिम्युलेटर',
    category: 'simulation',
    title: 'TrapOps — Scam & AI Chat Arena | SAJAG AI',
    theme: {
      bg: '#11100d',
      surface: '#1c1914',
      accent: '#f59e0b',
      accentInk: '#111111',
      text: '#faf7f0',
      border: '#f59e0b',
      stripBg: '#18140e',
    },
  },
  {
    id: 'upi',
    slug: 'upi',
    path: '/app/upi',
    nameEn: 'UPI Shield',
    nameHi: 'UPI शील्ड',
    taglineEn: '5-round sandbox for QR receive traps, collect requests & ₹1 Autopay mandates.',
    taglineHi: 'QR ठगी, कलेक्ट रिक्वेस्ट और ₹1 ऑटो-पे मैंडेट के खिलाफ 5-राउंड अभ्यास।',
    pillarEn: 'Financial / UPI',
    pillarHi: 'वित्तीय / UPI',
    category: 'simulation',
    title: 'UPI Shield — Payment Trap Sandbox | SAJAG AI',
    theme: {
      bg: '#ecfdf5',
      surface: '#ffffff',
      accent: '#059669',
      accentInk: '#ffffff',
      text: '#064e3b',
      border: '#047857',
      stripBg: '#064e3b',
    },
  },
  {
    id: 'apk',
    slug: 'apk',
    path: '/app/apk',
    nameEn: 'APK Guard',
    nameHi: 'APK गार्ड',
    taglineEn: 'Inspect fake wedding/challan .apk files & dangerous Android permissions.',
    taglineHi: 'नकली शादी कार्ड/चालान .apk फाइल और खतरनाक Android अनुमतियां जांचें।',
    pillarEn: 'Malware & Takeover',
    pillarHi: 'मालवेयर व फोन हैक',
    category: 'simulation',
    title: 'APK Guard — Android Malware Lab | SAJAG AI',
    theme: {
      bg: '#f1f5f9',
      surface: '#ffffff',
      accent: '#be123c',
      accentInk: '#ffffff',
      text: '#0f172a',
      border: '#9f1239',
      stripBg: '#1e1b24',
    },
  },
  {
    id: 'xray',
    slug: 'xray',
    path: '/app/xray',
    nameEn: 'Scam X-Ray',
    nameHi: 'स्कैम एक्स-रे',
    taglineEn: 'Zero-PII message/link forensics, risk gauge & 1-tap 1930 complaint draft.',
    taglineHi: 'शून्य-PII संदेश व लिंक जांच, जोखिम स्कोर और 1-टैप 1930 शिकायत ड्राफ्ट।',
    pillarEn: 'Forensics & 1930',
    pillarHi: 'फॉरेंसिक व 1930',
    category: 'forensics',
    title: 'Scam X-Ray — Forensic Analyzer | SAJAG AI',
    theme: {
      bg: '#0b1220',
      surface: '#111c30',
      accent: '#06b6d4',
      accentInk: '#082f49',
      text: '#e2e8f0',
      border: '#0891b2',
      stripBg: '#070d18',
    },
  },
  {
    id: 'portal',
    slug: 'portal',
    path: '/app/portal',
    nameEn: 'Bharat Verify',
    nameHi: 'भारत वेरिफाई',
    taglineEn: 'Client-side .gov.in / .nic.in URL anatomy parser & lookalike spotter drill.',
    taglineHi: '.gov.in / .nic.in URL जांच, सुरक्षित डायरेक्टरी व नकली पोर्टल पहचान गेम।',
    pillarEn: 'Govt / ITR / RTI',
    pillarHi: 'सरकारी / ITR / RTI',
    category: 'forensics',
    title: 'Bharat Verify — Official Portal Checker | SAJAG AI',
    theme: {
      bg: '#fffaf0',
      surface: '#ffffff',
      accent: '#3730a3',
      accentInk: '#ffffff',
      text: '#1e1b4b',
      border: '#d97706',
      stripBg: '#1e1b4b',
    },
  },
  {
    id: 'emergency',
    slug: 'emergency',
    path: '/app/emergency',
    nameEn: '1930 Rescue',
    nameHi: '1930 रेस्क्यू',
    taglineEn: 'Golden Hour fund-freeze triage, Digital Arrest audio calm-down & checklists.',
    taglineHi: 'गोल्डन आवर फंड-फ्रीज मदद, डिजिटल अरेस्ट ऑडियो व 1930 तैयारी चेकलिस्ट।',
    pillarEn: 'Crisis Response',
    pillarHi: 'आपातकालीन सहायता',
    category: 'rescue',
    title: '1930 Rescue — Golden Hour Panic Kit | SAJAG AI',
    theme: {
      bg: '#fef2f2',
      surface: '#ffffff',
      accent: '#dc2626',
      accentInk: '#ffffff',
      text: '#450a0a',
      border: '#dc2626',
      stripBg: '#7f1d1d',
    },
  },
  {
    id: 'family',
    slug: 'family',
    path: '/app/family',
    nameEn: 'Parivar Shield',
    nameHi: 'परिवार शील्ड',
    taglineEn: 'Local AI voice-clone safe-word, home check & printable bilingual Fridge Card.',
    taglineHi: 'AI वॉइस-क्लोन से बचाव हेतु कोड-वर्ड, सुरक्षा चेक व प्रिंटेबल फ्रिज कार्ड।',
    pillarEn: 'Household Safety',
    pillarHi: 'परिवार सुरक्षा',
    category: 'rescue',
    title: 'Parivar Shield — Family Safety Pact | SAJAG AI',
    theme: {
      bg: '#f4f7f2',
      surface: '#ffffff',
      accent: '#4d7c0f',
      accentInk: '#ffffff',
      text: '#1a2e05',
      border: '#ca8a04',
      stripBg: '#273c11',
    },
  },
  {
    id: 'radar',
    slug: 'radar',
    path: '/app/radar',
    nameEn: 'Gov Radar',
    nameHi: 'गव रडार',
    taglineEn: 'DPDP-aligned anonymized threat intelligence across age cohorts & pillars.',
    taglineHi: 'DPDP-अनुरूप अनाम आयु वर्ग जोखिम विश्लेषण और सरकारी/बैंक सलाह।',
    pillarEn: 'Threat Intel',
    pillarHi: 'थ्रेट इंटेल',
    category: 'intel',
    title: 'Gov Radar — Bharat Vulnerability Intel | SAJAG AI',
    theme: {
      bg: '#0a1628',
      surface: '#112240',
      accent: '#3b82f6',
      accentInk: '#ffffff',
      text: '#e2e8f0',
      border: '#1d4ed8',
      stripBg: '#060f1c',
    },
  },
]

const APP_ID_SET = new Set(SAJAG_APPS.map((app) => app.id))

export function getAppById(id) {
  return SAJAG_APPS.find((app) => app.id === id) || null
}

function readEnvMode() {
  try {
    return import.meta.env?.VITE_SITE_MODE || ''
  } catch {
    return ''
  }
}

export function resolveActiveApp(pathname = '', envMode) {
  const rawMode = envMode !== undefined ? envMode : readEnvMode()
  const mode = typeof rawMode === 'string' ? rawMode.trim().toLowerCase() : ''

  if (mode && APP_ID_SET.has(mode)) return mode
  if (mode === 'mother') return 'mother'

  const cleanPath = String(pathname || '/').trim().toLowerCase()
  const match = cleanPath.match(/^\/app\/([a-z0-9-]+)\/?$/)
  if (match && APP_ID_SET.has(match[1])) {
    return match[1]
  }

  return 'mother'
}

export function isLockedByEnv(envMode) {
  const rawMode = envMode !== undefined ? envMode : readEnvMode()
  const mode = typeof rawMode === 'string' ? rawMode.trim().toLowerCase() : ''
  return Boolean(mode && APP_ID_SET.has(mode))
}
