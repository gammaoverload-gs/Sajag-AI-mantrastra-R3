import { useEffect, useMemo, useState } from 'react'
import { SUB_SITES, buildSiteLink, isLockedSiteBuild } from './siteConfig.js'
import {
  buildSyncedUrl,
  fetchEcosystemHealth,
  fetchScamWave,
  fetchTelemetrySummary,
  getSyncedState,
  toggleScamWave,
} from '../lib/sajagSync.js'
import CertificateCard from './CertificateCard.jsx'

const SESSION_KEY = 'sajag_session'

const CATEGORIES = [
  { id: 'all', en: 'All', hi: 'सभी' },
  { id: 'games', en: 'Games & Labs', hi: 'गेम्स व लैब्स' },
  { id: 'forensics', en: 'Forensics', hi: 'फॉरेंसिक' },
  { id: 'rescue', en: 'Rescue & Intel', hi: 'सहायता व इंटेल' },
]

const PERSONAS = [
  { id: 'student', en: 'Student', hi: 'छात्र' },
  { id: 'taxpayer', en: 'Taxpayer', hi: 'करदाता' },
  { id: 'senior', en: 'Senior', hi: 'वरिष्ठ (60+)' },
  { id: 'family', en: 'Family', hi: 'परिवार' },
]

// Distinct CTA button accents (all verified >= 4.5:1 WCAG AA contrast against #FFFFFF)
// Top card stripes keep the raw brand hue (#059669 / #0891B2) while CTA text buttons use AA-safe shades.
const CARD_CTA_BG = {
  trapops: '#2563EB',   // 5.17:1
  upi: '#047857',       // 5.48:1 (#059669 stripe)
  apk: '#E11D48',       // 4.70:1
  xray: '#0E7490',      // 5.36:1 (#0891B2 stripe)
  portal: '#4F46E5',    // 6.29:1
  emergency: '#DC2626', // 4.83:1
  family: '#4D7C0F',    // 4.99:1
  radar: '#1D4ED8',     // 6.70:1
}

const CARD_STRIPE_BG = {
  trapops: 'linear-gradient(90deg, #FACC15 0%, #FACC15 50%, #2563EB 50%, #2563EB 100%)',
  upi: '#059669',
  apk: '#E11D48',
  xray: '#0891B2',
  portal: '#4F46E5',
  emergency: '#DC2626',
  family: '#4D7C0F',
  radar: '#1D4ED8',
}

const SITE_MISSIONS = {
  upi: ['upi-blitz-60s'],
  apk: ['apk-hunter-60s'],
  xray: ['xray-triage-45s'],
  portal: ['imposter-spotter'],
  emergency: ['golden-hour-drill'],
  family: ['digital-arrest-counter'],
  radar: ['wave-dispatcher-60s'],
}

const COPY = {
  en: {
    bootText: 'Starting SAJAG AI...',
    brandSub: 'CASE // CYBER DEFENSE NETWORK',
    heroBadge: 'INDIA’S CYBER VACCINE // CASE DIRECTORY',
    heroTitle: "SAJAG AI — India's Cyber Defense Ecosystem",
    heroDesc:
      'Eight focused, independently deployed websites built to protect citizens from Digital Arrest, fake ITR/RTI portals, UPI traps, and WhatsApp APK malware.',
    ctaEnter: 'Sign In / Open Console',
    ctaGuest: 'Continue as Guest',
    loginTitle: 'Open Your Console',
    loginSub: 'Set a local display handle to carry across the SAJAG AI website network.',
    handleLabel: 'Citizen Handle / Name',
    handlePlaceholder: 'e.g. Aarav, Sunita, or Vikram',
    passLabel: 'Passcode (Local Demo Only)',
    passPlaceholder: 'Any 4+ character passcode',
    personaLabel: 'Persona',
    signInBtn: 'Enter Console',
    guestBtn: 'Continue as Guest',
    privacyBadge: 'Zero-PII • Stored locally only (sajag_session)',
    backBtn: '← Back',
    consoleEyebrow: 'CASE FILE DIRECTORY // 08 SITES',
    consoleTitle: 'SAJAG AI Website Directory',
    consoleSub: 'Each card opens an independent, dedicated web application with its own theme and purpose.',
    signOut: 'Sign Out',
    openSite: 'Open Website ↗',
    checkingServices: 'CHECKING 9 SERVICES...',
    servicesOnline: 'SERVICES ONLINE',
    refreshHealthTitle: 'Refresh ecosystem health',
    tickerAria: 'Live India Scam Telemetry Ticker',
    tickerLabel: 'LIVE INDIA TELEMETRY:',
    avgIqLabel: 'Avg IQ:',
    waveEnd: 'End Simulation',
    waveActive: '● Scam Wave Active',
    waveStart: 'Simulate Scam Wave',
    waveFallbackHeadline: 'LIVE ALERT: Fake Electricity KYC + UPI Collect Surge — heightened simulated scam activity.',
    statusCleared: '✓ CLEARED',
    statusVisited: '● VISITED',
    footer: 'SAJAG AI Network • Educational Cyber Defense • Helpline: 1930 / cybercrime.gov.in',
  },
  hi: {
    bootText: 'सजग AI शुरू हो रहा है...',
    brandSub: 'केस // साइबर सुरक्षा नेटवर्क',
    heroBadge: 'भारत का साइबर टीका // केस निर्देशिका',
    heroTitle: 'सजग AI — भारत का साइबर सुरक्षा इकोसिस्टम',
    heroDesc:
      'डिजिटल अरेस्ट, नकली ITR/RTI पोर्टल, UPI ठगी और WhatsApp APK वायरस से बचाव के लिए 8 अलग, समर्पित और सरल वेबसाइटें।',
    ctaEnter: 'साइन इन / कंसोल खोलें',
    ctaGuest: 'अतिथि के रूप में आगे बढ़ें',
    loginTitle: 'अपना कंसोल खोलें',
    loginSub: 'सजग नेटवर्क पर साथ चलने के लिए एक सामान्य नाम चुनें।',
    handleLabel: 'आपका नाम / हैंडल',
    handlePlaceholder: 'जैसे आरव, सुनीता या विक्रम',
    passLabel: 'पासकोड (केवल लोकल डेमो)',
    passPlaceholder: 'कोई भी 4+ अक्षर',
    personaLabel: 'श्रेणी चुनें',
    signInBtn: 'कंसोल में प्रवेश करें',
    guestBtn: 'अतिथि के रूप में आगे बढ़ें',
    privacyBadge: 'शून्य-PII • केवल इसी ब्राउज़र में सेव (sajag_session)',
    backBtn: '← वापस',
    consoleEyebrow: 'केस फाइल निर्देशिका // 08 वेबसाइटें',
    consoleTitle: 'सजग AI वेबसाइट निर्देशिका',
    consoleSub: 'हर कार्ड एक अलग, समर्पित साइबर सुरक्षा वेबसाइट खोलता है।',
    signOut: 'लॉग आउट',
    openSite: 'वेबसाइट खोलें ↗',
    checkingServices: '9 सेवाओं की जांच...',
    servicesOnline: 'सेवाएं ऑनलाइन',
    refreshHealthTitle: 'इकोसिस्टम स्वास्थ्य रिफ्रेश करें',
    tickerAria: 'लाइव भारत स्कैम टेलीमेट्री टिकर',
    tickerLabel: 'लाइव भारत स्कैम ट्रेंड्स:',
    avgIqLabel: 'औसत IQ:',
    waveEnd: 'अलर्ट बंद करें',
    waveActive: '● स्कैम वेव सक्रिय',
    waveStart: 'स्कैम वेव डेमो चलाएं',
    waveFallbackHeadline: 'लाइव अलर्ट: नकली बिजली KYC + UPI कलेक्ट रिक्वेस्ट — सिम्युलेटेड स्कैम गतिविधि सक्रिय।',
    statusCleared: '✓ पूर्ण',
    statusVisited: '● विज़िट किया',
    footer: 'सजग AI नेटवर्क • शैक्षिक साइबर सुरक्षा • हेल्पलाइन: 1930 / cybercrime.gov.in',
  },
}

function readSession() {
  try {
    if (typeof localStorage === 'undefined') return null
    const raw = localStorage.getItem(SESSION_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed.handle === 'string' && parsed.handle.trim() ? parsed : null
  } catch {
    return null
  }
}

function writeSession(session) {
  try {
    if (typeof localStorage === 'undefined') return
    if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session))
    else localStorage.removeItem(SESSION_KEY)
  } catch {
    // ignore storage errors
  }
}

function ShieldMark({ size = 36 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect x="2" y="2" width="60" height="60" fill="#2563EB" stroke="#111111" strokeWidth="4" />
      <path
        d="M32 10L50 18v14c0 12-7.8 20.4-18 24-10.2-3.6-18-12-18-24V18L32 10z"
        fill="#FACC15"
        stroke="#111111"
        strokeWidth="4"
        strokeLinejoin="miter"
      />
      <path
        d="M23 33l6 6 13-14"
        stroke="#111111"
        strokeWidth="5"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
    </svg>
  )
}

export default function MotherSite({ language = 'en', onToggleLanguage }) {
  const isHindi = language === 'hi'
  const t = isHindi ? COPY.hi : COPY.en
  const openInNewTab = isLockedSiteBuild()

  const [session, setSession] = useState(readSession)
  const [stage, setStage] = useState('loading') // loading | landing | login | console
  const [category, setCategory] = useState('all')
  const [handleInput, setHandleInput] = useState('')
  const [passInput, setPassInput] = useState('')
  const [personaInput, setPersonaInput] = useState('student')
  const [health, setHealth] = useState(null)
  const [telemetry, setTelemetry] = useState(null)
  const [scamWave, setScamWave] = useState({ active: false, label: '', headline: '' })
  const [waveBusy, setWaveBusy] = useState(false)
  const [syncedState, setSyncedState] = useState(() => getSyncedState())

  useEffect(() => {
    const refreshSync = () => setSyncedState(getSyncedState())
    window.addEventListener('focus', refreshSync)
    document.addEventListener('visibilitychange', refreshSync)
    return () => {
      window.removeEventListener('focus', refreshSync)
      document.removeEventListener('visibilitychange', refreshSync)
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    async function loadLiveOps() {
      const [h, tel, wave] = await Promise.all([
        fetchEcosystemHealth(),
        fetchTelemetrySummary(),
        fetchScamWave(),
      ])
      if (cancelled) return
      if (h) setHealth(h)
      if (tel) setTelemetry(tel)
      if (wave) setScamWave(wave)
    }
    loadLiveOps()
    return () => {
      cancelled = true
    }
  }, [])

  async function refreshHealth() {
    const h = await fetchEcosystemHealth()
    if (h) setHealth(h)
  }

  async function handleToggleWave() {
    if (waveBusy) return
    setWaveBusy(true)
    try {
      const next = await toggleScamWave(!scamWave.active)
      setScamWave(next)
    } catch {
      setScamWave((prev) => ({
        active: !prev.active,
        label: 'Fake Electricity KYC + UPI Collect Surge',
        headline: !prev.active ? t.waveFallbackHeadline : '',
      }))
    } finally {
      setWaveBusy(false)
    }
  }

  useEffect(() => {
    document.title = "SAJAG AI — India's Cyber Defense Ecosystem"
    const id = window.setTimeout(() => {
      setStage(readSession() ? 'console' : 'landing')
    }, 500)
    return () => window.clearTimeout(id)
  }, [])

  function completeLogin(nextSession) {
    writeSession(nextSession)
    setSession(nextSession)
    setStage('console')
  }

  function handleSubmit(event) {
    event.preventDefault()
    completeLogin({
      handle: handleInput.trim() || (isHindi ? 'नागरिक' : 'Citizen'),
      persona: personaInput,
      isGuest: false,
      signedInAt: new Date().toISOString(),
    })
  }

  function handleGuest() {
    completeLogin({
      handle: isHindi ? 'अतिथि' : 'Guest',
      persona: personaInput,
      isGuest: true,
      signedInAt: new Date().toISOString(),
    })
  }

  function handleSignOut() {
    writeSession(null)
    setSession(null)
    setHandleInput('')
    setPassInput('')
    setStage('landing')
  }

  const visibleSites = useMemo(() => {
    if (category === 'all') return SUB_SITES
    return SUB_SITES.filter((site) => site.category === category)
  }, [category])

  const personaObj = PERSONAS.find((p) => p.id === session?.persona) || PERSONAS[0]
  const isAllOnline = health?.onlineCount === 9

  return (
    <div className="ms-root">
      <style>{`
        html,
        body {
          background-color: #FAF7F0;
          color: #111111;
        }
        .ms-root {
          --ms-paper: #FAF7F0;
          --ms-cream: #F5F2E8;
          --ms-surface: #FFFFFF;
          --ms-ink: #111111;
          --ms-muted: #374151;
          --ms-blue: #2563EB;
          --ms-yellow: #FACC15;
          --ms-red: #DC2626;
          --ms-font-display: 'Barlow Condensed', Impact, 'Arial Narrow', sans-serif;
          --ms-font-mono: 'Space Mono', ui-monospace, SFMono-Regular, Menlo, monospace;

          min-height: 100vh;
          width: 100%;
          background-color: var(--ms-paper);
          color: var(--ms-ink);
          font-family: var(--ms-font-mono);
          display: flex;
          flex-direction: column;
          overflow-x: hidden;
          box-sizing: border-box;
        }
        .ms-root *,
        .ms-root *::before,
        .ms-root *::after {
          box-sizing: border-box;
        }
        .ms-container {
          width: 100%;
          max-width: 1120px;
          margin: 0 auto;
          padding: 0 16px;
        }
        @media (min-width: 640px) {
          .ms-container {
            padding: 0 24px;
          }
        }
        .ms-header {
          position: sticky;
          top: 0;
          z-index: 30;
          background: var(--ms-paper);
          border-bottom: 2px solid var(--ms-ink);
        }
        .ms-header-inner {
          min-height: 68px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          flex-wrap: wrap;
          padding: 10px 0;
        }
        .ms-brand {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          min-width: 0;
        }
        .ms-brand-mark {
          display: inline-flex;
          flex-shrink: 0;
          box-shadow: 3px 3px 0 var(--ms-ink);
        }
        .ms-brand-name {
          font-family: var(--ms-font-display);
          font-size: 26px;
          font-weight: 800;
          line-height: 1;
          letter-spacing: -0.02em;
          text-transform: uppercase;
          color: var(--ms-ink);
        }
        .ms-brand-sub {
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.7px;
          text-transform: uppercase;
          color: var(--ms-muted);
          margin-top: 2px;
        }
        .ms-header-actions {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
        }
        .ms-health-pill {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 6px 10px;
          border: 2px solid var(--ms-ink);
          border-radius: 0;
          box-shadow: 3px 3px 0 var(--ms-ink);
          background: var(--ms-yellow);
          color: var(--ms-ink);
          font-family: var(--ms-font-mono);
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.45px;
          text-transform: uppercase;
          cursor: pointer;
          font-variant-numeric: tabular-nums;
          transition: transform 90ms ease, box-shadow 90ms ease;
        }
        .ms-health-pill:hover {
          transform: translate(1px, 1px);
          box-shadow: 2px 2px 0 var(--ms-ink);
        }
        .ms-health-dot {
          width: 8px;
          height: 8px;
          border: 1.5px solid var(--ms-ink);
          flex-shrink: 0;
        }
        .ms-user-badge {
          display: inline-flex;
          align-items: center;
          padding: 6px 10px;
          border: 2px solid var(--ms-ink);
          border-radius: 0;
          box-shadow: 3px 3px 0 var(--ms-ink);
          background: var(--ms-surface);
          color: var(--ms-ink);
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.3px;
        }
        .ms-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          padding: 10px 16px;
          border-radius: 0;
          border: 2px solid var(--ms-ink);
          box-shadow: 3px 3px 0 var(--ms-ink);
          background: var(--ms-surface);
          color: var(--ms-ink);
          font-family: var(--ms-font-mono);
          font-size: 12px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.4px;
          cursor: pointer;
          text-decoration: none;
          transition: transform 90ms ease, box-shadow 90ms ease, background-color 120ms ease;
        }
        .ms-btn:hover:not(:disabled) {
          background: var(--ms-yellow);
          color: var(--ms-ink);
          transform: translate(1px, 1px);
          box-shadow: 2px 2px 0 var(--ms-ink);
        }
        .ms-btn:active:not(:disabled) {
          transform: translate(3px, 3px);
          box-shadow: 0 0 0 var(--ms-ink);
        }
        .ms-btn-primary {
          background: var(--ms-blue);
          border-color: var(--ms-ink);
          color: #FFFFFF;
        }
        .ms-btn-primary:hover:not(:disabled) {
          background: #1D4ED8;
          color: #FFFFFF;
        }
        .ms-btn-danger {
          background: var(--ms-red);
          border-color: var(--ms-ink);
          color: #FFFFFF;
        }
        .ms-btn-danger:hover:not(:disabled) {
          background: #B91C1C;
          color: #FFFFFF;
        }
        .ms-btn-sm {
          padding: 6px 11px;
          font-size: 11px;
          border-width: 2px;
          box-shadow: 3px 3px 0 var(--ms-ink);
        }
        .ms-btn:disabled {
          background: var(--ms-cream);
          color: #374151;
          border-color: var(--ms-ink);
          box-shadow: none;
          cursor: not-allowed;
        }
        .ms-boot {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 16px;
          padding: 24px;
        }
        .ms-boot-title {
          font-family: var(--ms-font-display);
          font-size: 32px;
          font-weight: 800;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          color: var(--ms-ink);
        }
        .ms-boot-track {
          width: 196px;
          height: 12px;
          background: var(--ms-surface);
          border: 2px solid var(--ms-ink);
          box-shadow: 3px 3px 0 var(--ms-ink);
          overflow: hidden;
        }
        .ms-boot-bar {
          height: 100%;
          background: repeating-linear-gradient(
            90deg,
            #2563EB 0 18px,
            #FACC15 18px 36px
          );
          animation: msGrow 500ms ease-out forwards;
        }
        @keyframes msGrow {
          from { width: 12%; }
          to { width: 100%; }
        }
        .ms-landing {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 64px 20px;
          gap: 20px;
        }
        .ms-eyebrow {
          display: inline-block;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 1px;
          text-transform: uppercase;
          color: var(--ms-ink);
          background: var(--ms-yellow);
          padding: 6px 14px;
          border: 2px solid var(--ms-ink);
          box-shadow: 3px 3px 0 var(--ms-ink);
        }
        .ms-title {
          margin: 0;
          font-family: var(--ms-font-display);
          font-size: clamp(38px, 6.4vw, 66px);
          line-height: 0.98;
          letter-spacing: -0.02em;
          font-weight: 800;
          text-transform: uppercase;
          color: var(--ms-ink);
          max-width: 16ch;
        }
        .ms-desc {
          margin: 0;
          font-size: 14px;
          line-height: 1.65;
          color: var(--ms-muted);
          max-width: 58ch;
          background: var(--ms-surface);
          border: 2px solid var(--ms-ink);
          box-shadow: 4px 4px 0 var(--ms-ink);
          padding: 16px 20px;
        }
        .ms-login-wrap {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 40px 16px;
        }
        .ms-login-card {
          width: 100%;
          max-width: 460px;
          background: var(--ms-surface);
          border: 2px solid var(--ms-ink);
          border-top: 6px solid var(--ms-blue);
          border-radius: 0;
          box-shadow: 4px 4px 0 var(--ms-ink);
          padding: 26px;
          display: flex;
          flex-direction: column;
          gap: 15px;
        }
        .ms-input {
          width: 100%;
          padding: 10px 12px;
          border-radius: 0;
          border: 2px solid var(--ms-ink);
          background: var(--ms-cream);
          color: var(--ms-ink);
          font-size: 13px;
          font-family: var(--ms-font-mono);
        }
        .ms-input:focus {
          outline: 2px solid var(--ms-blue);
          outline-offset: 0;
          background: var(--ms-surface);
        }
        .ms-personas {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 8px;
        }
        .ms-persona {
          padding: 9px 10px;
          border-radius: 0;
          border: 2px solid var(--ms-ink);
          box-shadow: 2px 2px 0 var(--ms-ink);
          background: var(--ms-surface);
          color: var(--ms-ink);
          font-family: var(--ms-font-mono);
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          cursor: pointer;
          transition: transform 80ms ease, background-color 120ms ease;
        }
        .ms-persona:hover {
          background: var(--ms-cream);
        }
        .ms-persona.is-active {
          background: var(--ms-yellow);
          color: var(--ms-ink);
          box-shadow: 3px 3px 0 var(--ms-ink);
        }
        .ms-console {
          flex: 1;
          padding: 28px 0 56px;
          display: flex;
          flex-direction: column;
          gap: 22px;
        }
        .ms-alert-banner {
          border: 2px solid var(--ms-ink);
          border-left: 8px solid var(--ms-red);
          border-radius: 0;
          box-shadow: 4px 4px 0 var(--ms-ink);
          background: #FEE2E2;
          color: #7F1D1D;
          padding: 14px 18px;
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          font-size: 12px;
          font-weight: 700;
        }
        .ms-console-head {
          display: flex;
          flex-wrap: wrap;
          align-items: flex-end;
          justify-content: space-between;
          gap: 14px;
        }
        .ms-console-eyebrow {
          display: inline-block;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.9px;
          text-transform: uppercase;
          background: var(--ms-yellow);
          color: var(--ms-ink);
          border: 2px solid var(--ms-ink);
          padding: 3px 9px;
          margin-bottom: 8px;
        }
        .ms-console-title {
          margin: 0;
          font-family: var(--ms-font-display);
          font-size: clamp(32px, 4.4vw, 46px);
          line-height: 1;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: -0.02em;
          color: var(--ms-ink);
        }
        .ms-console-sub {
          margin: 8px 0 0;
          font-size: 13px;
          line-height: 1.5;
          color: var(--ms-muted);
          max-width: 64ch;
        }
        .ms-ticker {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 8px;
          padding: 12px 14px;
          border-radius: 0;
          border: 2px solid var(--ms-ink);
          box-shadow: 4px 4px 0 var(--ms-ink);
          background: var(--ms-cream);
          font-size: 11px;
          font-variant-numeric: tabular-nums;
        }
        .ms-ticker-label {
          font-weight: 700;
          background: var(--ms-yellow);
          color: var(--ms-ink);
          border: 2px solid var(--ms-ink);
          letter-spacing: 0.6px;
          text-transform: uppercase;
          font-size: 10px;
          padding: 3px 8px;
        }
        .ms-ticker-chip {
          padding: 3px 9px;
          border-radius: 0;
          background: var(--ms-surface);
          border: 2px solid var(--ms-ink);
          color: var(--ms-ink);
          font-size: 11px;
          font-weight: 700;
        }
        .ms-ticker-iq {
          margin-left: auto;
          padding: 3px 9px;
          background: #DCFCE7;
          border: 2px solid var(--ms-ink);
          color: #14532D;
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
        }
        .ms-tabs {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
        }
        .ms-tab {
          padding: 8px 14px;
          border-radius: 0;
          border: 2px solid var(--ms-ink);
          box-shadow: 3px 3px 0 var(--ms-ink);
          background: var(--ms-surface);
          color: var(--ms-ink);
          font-family: var(--ms-font-mono);
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.4px;
          cursor: pointer;
          transition: transform 80ms ease, box-shadow 80ms ease, background-color 120ms ease;
        }
        .ms-tab:hover {
          background: var(--ms-cream);
          transform: translate(1px, 1px);
          box-shadow: 2px 2px 0 var(--ms-ink);
        }
        .ms-tab.is-active {
          background: var(--ms-ink);
          color: #FFFFFF;
          box-shadow: 3px 3px 0 var(--ms-ink);
        }
        .ms-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 18px;
        }
        .ms-card {
          background: var(--ms-surface);
          border: 2px solid var(--ms-ink);
          border-radius: 0;
          box-shadow: 4px 4px 0 var(--ms-ink);
          padding: 20px 18px 18px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          gap: 18px;
          text-decoration: none;
          color: var(--ms-ink);
          position: relative;
          min-width: 0;
          transition: transform 110ms ease, box-shadow 110ms ease;
        }
        .ms-card:hover {
          transform: translate(-1px, -1px);
          box-shadow: 5px 5px 0 var(--ms-ink);
        }
        .ms-card:active {
          transform: translate(2px, 2px);
          box-shadow: 2px 2px 0 var(--ms-ink);
        }
        .ms-card-stripe {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 6px;
          border-bottom: 2px solid var(--ms-ink);
        }
        .ms-card-tags {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 6px;
        }
        .ms-card-case {
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.5px;
          text-transform: uppercase;
          color: var(--ms-ink);
          background: var(--ms-yellow);
          border: 2px solid var(--ms-ink);
          padding: 2px 6px;
        }
        .ms-card-pillar {
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.4px;
          text-transform: uppercase;
          color: var(--ms-ink);
          background: var(--ms-cream);
          border: 2px solid var(--ms-ink);
          padding: 2px 6px;
        }
        .ms-card-title {
          margin: 0;
          font-family: var(--ms-font-display);
          font-size: 26px;
          line-height: 1.02;
          font-weight: 800;
          text-transform: uppercase;
          color: var(--ms-ink);
          word-break: break-word;
        }
        .ms-card-tagline {
          margin: 0;
          font-size: 12px;
          line-height: 1.55;
          color: var(--ms-muted);
          word-break: break-word;
        }
        .ms-card-cta {
          width: 100%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 10px 12px;
          border-radius: 0;
          border: 2px solid var(--ms-ink);
          box-shadow: 3px 3px 0 var(--ms-ink);
          background: var(--card-btn-bg, #2563EB);
          color: #FFFFFF;
          font-family: var(--ms-font-mono);
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        .ms-footer {
          background: var(--ms-cream);
          color: var(--ms-ink);
          border-top: 2px solid var(--ms-ink);
          padding: 20px 16px;
          text-align: center;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.4px;
        }
        @media (min-width: 640px) {
          .ms-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }
        @media (min-width: 1024px) {
          .ms-grid {
            grid-template-columns: repeat(4, 1fr);
          }
        }
        @media (max-width: 480px) {
          .ms-ticker-iq {
            margin-left: 0;
          }
          .ms-card:hover {
            transform: none;
            box-shadow: 4px 4px 0 var(--ms-ink);
          }
        }
        @media print {
          @page {
            size: A4 landscape;
            margin: 12mm;
          }
          .ms-header,
          .ms-footer,
          .ms-tabs,
          .ms-grid,
          .ms-ticker,
          .ms-console-head,
          .ms-alert-banner,
          .sajag-certificate input,
          .sajag-certificate button {
            display: none !important;
          }
          .ms-root,
          .ms-console {
            background: #FFFFFF;
            padding: 0;
          }
          .sajag-certificate {
            box-shadow: none !important;
            break-inside: avoid;
          }
        }
      `}</style>

      {stage === 'loading' && (
        <div className="ms-boot" aria-live="polite">
          <div className="ms-brand-mark">
            <ShieldMark size={64} />
          </div>
          <div className="ms-boot-title">SAJAG AI</div>
          <div className="ms-boot-track">
            <div className="ms-boot-bar" />
          </div>
          <span style={{ fontSize: '12px', fontWeight: 700, color: '#374151' }}>{t.bootText}</span>
        </div>
      )}

      {stage !== 'loading' && (
        <>
          <header className="ms-header">
            <div className="ms-container ms-header-inner">
              <div className="ms-brand">
                <div className="ms-brand-mark">
                  <ShieldMark size={36} />
                </div>
                <div>
                  <div className="ms-brand-name">SAJAG AI</div>
                  <div className="ms-brand-sub">{t.brandSub}</div>
                </div>
              </div>
              <div className="ms-header-actions">
                {stage === 'console' && (
                  <button
                    type="button"
                    onClick={refreshHealth}
                    title={t.refreshHealthTitle}
                    className="ms-health-pill"
                  >
                    <span
                      className="ms-health-dot"
                      style={{ background: isAllOnline ? '#15803D' : health ? '#DC2626' : '#111111' }}
                    />
                    <span>
                      {health
                        ? `${health.onlineCount}/${health.totalCount} ${t.servicesOnline} · ${health.avgLatencyMs}ms`
                        : t.checkingServices}
                    </span>
                  </button>
                )}
                {session && stage === 'console' && (
                  <span className="ms-user-badge">
                    {session.handle} • {isHindi ? personaObj.hi : personaObj.en}
                  </span>
                )}
                <button type="button" className="ms-btn ms-btn-sm" onClick={onToggleLanguage}>
                  {language === 'en' ? 'EN / हिंदी' : 'हिंदी / EN'}
                </button>
                {session && stage === 'console' && (
                  <button type="button" className="ms-btn ms-btn-sm" onClick={handleSignOut}>
                    {t.signOut}
                  </button>
                )}
              </div>
            </div>
          </header>

          {stage === 'landing' && (
            <main className="ms-landing">
              <span className="ms-eyebrow">{t.heroBadge}</span>
              <h1 className="ms-title">{t.heroTitle}</h1>
              <p className="ms-desc">{t.heroDesc}</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '12px', marginTop: '6px' }}>
                <button type="button" className="ms-btn ms-btn-primary" onClick={() => setStage('login')}>
                  {t.ctaEnter}
                </button>
                <button type="button" className="ms-btn" onClick={handleGuest}>
                  {t.ctaGuest}
                </button>
              </div>
            </main>
          )}

          {stage === 'login' && (
            <main className="ms-login-wrap">
              <form className="ms-login-card" onSubmit={handleSubmit}>
                <button
                  type="button"
                  onClick={() => setStage('landing')}
                  className="ms-btn ms-btn-sm"
                  style={{ alignSelf: 'flex-start' }}
                >
                  {t.backBtn}
                </button>
                <div>
                  <h2
                    style={{
                      margin: 0,
                      fontFamily: 'var(--ms-font-display)',
                      fontSize: '30px',
                      fontWeight: 800,
                      textTransform: 'uppercase',
                      color: '#111111',
                    }}
                  >
                    {t.loginTitle}
                  </h2>
                  <p style={{ margin: '6px 0 0', fontSize: '12px', color: '#374151', lineHeight: 1.55 }}>
                    {t.loginSub}
                  </p>
                </div>

                <label style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', color: '#111111' }}>
                  <span>{t.handleLabel}</span>
                  <input
                    type="text"
                    className="ms-input"
                    value={handleInput}
                    onChange={(e) => setHandleInput(e.target.value)}
                    placeholder={t.handlePlaceholder}
                  />
                </label>

                <label style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', color: '#111111' }}>
                  <span>{t.passLabel}</span>
                  <input
                    type="password"
                    className="ms-input"
                    value={passInput}
                    onChange={(e) => setPassInput(e.target.value)}
                    placeholder={t.passPlaceholder}
                    autoComplete="off"
                  />
                </label>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <span style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', color: '#111111' }}>
                    {t.personaLabel}
                  </span>
                  <div className="ms-personas">
                    {PERSONAS.map((persona) => (
                      <button
                        key={persona.id}
                        type="button"
                        className={`ms-persona${personaInput === persona.id ? ' is-active' : ''}`}
                        onClick={() => setPersonaInput(persona.id)}
                      >
                        {isHindi ? persona.hi : persona.en}
                      </button>
                    ))}
                  </div>
                </div>

                <button type="submit" className="ms-btn ms-btn-primary">{t.signInBtn}</button>
                <button type="button" className="ms-btn" onClick={handleGuest}>{t.guestBtn}</button>
                <span style={{ fontSize: '11px', fontWeight: 700, color: '#374151', lineHeight: 1.45 }}>
                  {t.privacyBadge}
                </span>
              </form>
            </main>
          )}

          {stage === 'console' && (
            <main className="ms-container ms-console">
              {scamWave?.active && (
                <div role="alert" className="ms-alert-banner">
                  <span>🚨 {scamWave.headline || `ACTIVE SCAM WAVE: ${scamWave.label}`}</span>
                  <button
                    type="button"
                    className="ms-btn ms-btn-sm ms-btn-danger"
                    onClick={handleToggleWave}
                    disabled={waveBusy}
                  >
                    {t.waveEnd}
                  </button>
                </div>
              )}

              <div className="ms-console-head">
                <div>
                  <span className="ms-console-eyebrow">{t.consoleEyebrow}</span>
                  <h1 className="ms-console-title">{t.consoleTitle}</h1>
                  <p className="ms-console-sub">{t.consoleSub}</p>
                </div>
                <button
                  type="button"
                  className={`ms-btn ms-btn-sm${scamWave?.active ? ' ms-btn-danger' : ''}`}
                  onClick={handleToggleWave}
                  disabled={waveBusy}
                >
                  {scamWave?.active ? t.waveActive : t.waveStart}
                </button>
              </div>

              {telemetry?.topTrendingScams?.length > 0 && (
                <div className="ms-ticker" aria-label={t.tickerAria}>
                  <span className="ms-ticker-label">
                    {t.tickerLabel}
                  </span>
                  {telemetry.topTrendingScams.slice(0, 4).map((item) => (
                    <span key={item.category} className="ms-ticker-chip">
                      {item.category} · <strong>{item.count}</strong>
                    </span>
                  ))}
                  <span className="ms-ticker-iq">
                    {t.avgIqLabel} <strong>{telemetry.avgCyberIq}</strong>
                  </span>
                </div>
              )}

              <CertificateCard
                defaultName={session?.isGuest ? '' : session?.handle || ''}
                cyberIq={syncedState.cyberIq}
                missionsCount={syncedState.completedMissions.length}
                language={language}
              />

              <div className="ms-tabs" role="tablist">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={category === cat.id}
                    className={`ms-tab${category === cat.id ? ' is-active' : ''}`}
                    onClick={() => setCategory(cat.id)}
                  >
                    {isHindi ? cat.hi : cat.en}
                  </button>
                ))}
              </div>

              <div className="ms-grid">
                {visibleSites.map((site) => {
                  const baseHref = buildSiteLink(site, {
                    lang: language,
                    user: session?.isGuest ? '' : session?.handle || '',
                  })
                  const href = buildSyncedUrl(baseHref, { iq: syncedState.cyberIq })
                  const stripeBg = CARD_STRIPE_BG[site.id] || site.theme.accent
                  const btnBg = CARD_CTA_BG[site.id] || site.theme.accentStrong || site.theme.accent
                  const siteMissionIds = SITE_MISSIONS[site.id] || []
                  const isCleared = siteMissionIds.some((mid) => syncedState.completedMissions.includes(mid))
                  const isVisited = !isCleared && syncedState.lastSite === site.id

                  return (
                    <a
                      key={site.id}
                      href={href}
                      target={openInNewTab ? '_blank' : undefined}
                      rel={openInNewTab ? 'noopener noreferrer' : undefined}
                      className="ms-card"
                      style={{ '--card-btn-bg': btnBg }}
                    >
                      <div className="ms-card-stripe" style={{ background: stripeBg }} />
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '4px' }}>
                        <div className="ms-card-tags">
                          <span className="ms-card-case">
                            {site.caseCode || `CASE // ${site.id.toUpperCase()}`}
                          </span>
                          <span className="ms-card-pillar">
                            {isHindi ? site.pillar.hi : site.pillar.en}
                          </span>
                          {isCleared && (
                            <span
                              style={{
                                fontSize: '10px',
                                fontWeight: 700,
                                letterSpacing: '0.4px',
                                textTransform: 'uppercase',
                                padding: '2px 6px',
                                border: '2px solid #111111',
                                background: '#DCFCE7',
                                color: '#14532D',
                              }}
                            >
                              {t.statusCleared}
                            </span>
                          )}
                          {isVisited && (
                            <span
                              style={{
                                fontSize: '10px',
                                fontWeight: 700,
                                letterSpacing: '0.4px',
                                textTransform: 'uppercase',
                                padding: '2px 6px',
                                border: '2px solid #111111',
                                background: '#FEF08A',
                                color: '#111111',
                              }}
                            >
                              {t.statusVisited}
                            </span>
                          )}
                        </div>
                        <h2 className="ms-card-title">
                          {isHindi ? site.name.hi : site.name.en}
                        </h2>
                        <p className="ms-card-tagline">
                          {isHindi ? site.tagline.hi : site.tagline.en}
                        </p>
                      </div>
                      <span className="ms-card-cta">{t.openSite}</span>
                    </a>
                  )
                })}
              </div>
            </main>
          )}

          <footer className="ms-footer">{t.footer}</footer>
        </>
      )}
    </div>
  )
}
