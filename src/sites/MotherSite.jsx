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

const COPY = {
  en: {
    bootText: 'Starting SAJAG AI...',
    brandSub: 'Cyber Defense Network',
    heroBadge: 'INDIA’S CYBER VACCINE',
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
    consoleTitle: 'SAJAG AI Website Directory',
    consoleSub: 'Each card opens an independent, dedicated web application with its own theme and purpose.',
    signOut: 'Sign Out',
    openSite: 'Open Website ↗',
    footer: 'SAJAG AI Network • Educational Cyber Defense • Helpline: 1930 / cybercrime.gov.in',
  },
  hi: {
    bootText: 'सजग AI शुरू हो रहा है...',
    brandSub: 'साइबर सुरक्षा नेटवर्क',
    heroBadge: 'भारत का साइबर टीका',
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
    consoleTitle: 'सजग AI वेबसाइट निर्देशिका',
    consoleSub: 'हर कार्ड एक अलग, समर्पित साइबर सुरक्षा वेबसाइट खोलता है।',
    signOut: 'लॉग आउट',
    openSite: 'वेबसाइट खोलें ↗',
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

function ShieldMark({ size = 34 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#0f172a" stroke="#334155" strokeWidth="2" />
      <path d="M32 10L50 18v14c0 12-7.8 20.4-18 24-10.2-3.6-18-12-18-24V18L32 10z" fill="#10b981" fillOpacity="0.16" stroke="#22d3ee" strokeWidth="2.5" />
      <path d="M24 33l5.5 5.5L41 26" stroke="#10b981" strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round" />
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
  const syncedState = useMemo(() => getSyncedState(), [])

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
      // Fallback local toggle if API unreachable in offline mode
      setScamWave((prev) => ({
        active: !prev.active,
        label: 'Fake Electricity KYC + UPI Collect Surge',
        headline: !prev.active
          ? 'LIVE ALERT: Fake Electricity KYC + UPI Collect Surge — heightened simulated scam activity.'
          : '',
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

  return (
    <div className="ms-root">
      <style>{`
        .ms-root {
          min-height: 100vh;
          background: #0b1120;
          color: #e2e8f0;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Inter, Roboto, sans-serif;
          display: flex;
          flex-direction: column;
        }
        .ms-container {
          width: 100%;
          max-width: 1080px;
          margin: 0 auto;
          padding: 0 24px;
        }
        .ms-header {
          border-bottom: 1px solid rgba(148, 163, 184, 0.14);
          background: rgba(11, 17, 32, 0.92);
          backdrop-filter: blur(8px);
        }
        .ms-header-inner {
          min-height: 66px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          flex-wrap: wrap;
          padding: 10px 0;
        }
        .ms-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          padding: 9px 15px;
          border-radius: 10px;
          border: 1px solid rgba(148, 163, 184, 0.24);
          background: rgba(30, 41, 59, 0.72);
          color: #f8fafc;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          text-decoration: none;
          transition: background-color 140ms ease, border-color 140ms ease;
        }
        .ms-btn:hover {
          background: rgba(51, 65, 85, 0.92);
          border-color: rgba(148, 163, 184, 0.48);
        }
        .ms-btn-primary {
          background: #10b981;
          border-color: #10b981;
          color: #022c22;
          font-weight: 700;
        }
        .ms-btn-primary:hover {
          background: #34d399;
          border-color: #34d399;
        }
        .ms-btn-sm {
          padding: 7px 12px;
          font-size: 12px;
        }
        .ms-boot {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 16px;
        }
        .ms-boot-track {
          width: 168px;
          height: 3px;
          background: #1e293b;
          border-radius: 99px;
          overflow: hidden;
        }
        .ms-boot-bar {
          height: 100%;
          background: linear-gradient(90deg, #22d3ee, #10b981);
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
          padding: 80px 24px;
          gap: 20px;
        }
        .ms-title {
          margin: 0;
          font-size: clamp(32px, 5vw, 52px);
          line-height: 1.08;
          letter-spacing: -0.03em;
          font-weight: 800;
          color: #f8fafc;
          max-width: 18ch;
        }
        .ms-desc {
          margin: 0;
          font-size: 16px;
          line-height: 1.65;
          color: #94a3b8;
          max-width: 56ch;
        }
        .ms-login-wrap {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 40px 20px;
        }
        .ms-login-card {
          width: 100%;
          max-width: 440px;
          background: #0f172a;
          border: 1px solid rgba(148, 163, 184, 0.2);
          border-radius: 16px;
          padding: 28px;
          display: flex;
          flex-direction: column;
          gap: 15px;
        }
        .ms-input {
          width: 100%;
          padding: 11px 13px;
          border-radius: 10px;
          border: 1px solid rgba(148, 163, 184, 0.26);
          background: #0b1120;
          color: #f8fafc;
          font-size: 14px;
          font-family: inherit;
        }
        .ms-personas {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 8px;
        }
        .ms-persona {
          padding: 9px 10px;
          border-radius: 9px;
          border: 1px solid rgba(148, 163, 184, 0.22);
          background: #0b1120;
          color: #cbd5e1;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
        }
        .ms-persona.is-active {
          border-color: #22d3ee;
          background: rgba(34, 211, 238, 0.14);
          color: #f8fafc;
        }
        .ms-console {
          flex: 1;
          padding: 40px 0 56px;
          display: flex;
          flex-direction: column;
          gap: 24px;
        }
        .ms-tabs {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }
        .ms-tab {
          padding: 7px 14px;
          border-radius: 999px;
          border: 1px solid rgba(148, 163, 184, 0.22);
          background: transparent;
          color: #94a3b8;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
        }
        .ms-tab.is-active {
          background: #f8fafc;
          color: #0b1120;
          border-color: #f8fafc;
        }
        .ms-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 16px;
        }
        .ms-card {
          background: #0f172a;
          border: 1px solid rgba(148, 163, 184, 0.18);
          border-radius: 14px;
          padding: 20px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          gap: 18px;
          text-decoration: none;
          color: inherit;
          position: relative;
          overflow: hidden;
          transition: transform 150ms ease, border-color 150ms ease;
        }
        .ms-card:hover {
          transform: translateY(-2px);
          border-color: var(--card-accent, #22d3ee);
        }
        .ms-footer {
          border-top: 1px solid rgba(148, 163, 184, 0.12);
          padding: 20px 24px;
          text-align: center;
          font-size: 12px;
          color: #64748b;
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
      `}</style>

      {stage === 'loading' && (
        <div className="ms-boot" aria-live="polite">
          <ShieldMark size={62} />
          <div style={{ fontSize: '19px', fontWeight: 800, letterSpacing: '0.8px' }}>SAJAG AI</div>
          <div className="ms-boot-track">
            <div className="ms-boot-bar" />
          </div>
          <span style={{ fontSize: '12px', color: '#94a3b8' }}>{t.bootText}</span>
        </div>
      )}

      {stage !== 'loading' && (
        <>
          <header className="ms-header">
            <div className="ms-container ms-header-inner">
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '10px' }}>
                <ShieldMark size={34} />
                <div>
                  <div style={{ fontSize: '16px', fontWeight: 800, letterSpacing: '0.4px', color: '#f8fafc' }}>
                    SAJAG AI
                  </div>
                  <div style={{ fontSize: '11px', color: '#94a3b8' }}>{t.brandSub}</div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                {stage === 'console' && (
                  <button
                    type="button"
                    onClick={refreshHealth}
                    title="Refresh ecosystem health"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      fontSize: '11px',
                      fontWeight: 700,
                      letterSpacing: '0.4px',
                      padding: '5px 10px',
                      borderRadius: '999px',
                      border: health?.onlineCount === 9
                        ? '1px solid rgba(52, 211, 153, 0.45)'
                        : '1px solid rgba(250, 204, 21, 0.45)',
                      background: health?.onlineCount === 9
                        ? 'rgba(16, 185, 129, 0.14)'
                        : 'rgba(250, 204, 21, 0.12)',
                      color: health?.onlineCount === 9 ? '#6ee7b7' : '#fde68a',
                      cursor: 'pointer',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    <span
                      style={{
                        width: '7px',
                        height: '7px',
                        borderRadius: '999px',
                        background: health?.onlineCount === 9 ? '#34d399' : '#facc15',
                      }}
                    />
                    <span>
                      {health
                        ? `${health.onlineCount}/${health.totalCount} SERVICES ONLINE · ${health.avgLatencyMs}ms`
                        : 'CHECKING 9 SERVICES...'}
                    </span>
                  </button>
                )}
                {session && stage === 'console' && (
                  <span style={{ fontSize: '12px', color: '#cbd5e1', padding: '5px 10px', borderRadius: '999px', border: '1px solid rgba(148,163,184,0.22)' }}>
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
              <span style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '1.4px', color: '#22d3ee', padding: '6px 14px', borderRadius: '999px', border: '1px solid rgba(34,211,238,0.3)', background: 'rgba(34,211,238,0.08)' }}>
                {t.heroBadge}
              </span>
              <h1 className="ms-title">{t.heroTitle}</h1>
              <p className="ms-desc">{t.heroDesc}</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '12px', marginTop: '8px' }}>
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
                  style={{ alignSelf: 'flex-start', background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: '12px', padding: 0 }}
                >
                  {t.backBtn}
                </button>
                <div>
                  <h2 style={{ margin: 0, fontSize: '22px', color: '#f8fafc' }}>{t.loginTitle}</h2>
                  <p style={{ margin: '6px 0 0', fontSize: '13px', color: '#94a3b8', lineHeight: 1.5 }}>{t.loginSub}</p>
                </div>

                <label style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '12px', color: '#cbd5e1' }}>
                  <span>{t.handleLabel}</span>
                  <input
                    type="text"
                    className="ms-input"
                    value={handleInput}
                    onChange={(e) => setHandleInput(e.target.value)}
                    placeholder={t.handlePlaceholder}
                  />
                </label>

                <label style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '12px', color: '#cbd5e1' }}>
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
                  <span style={{ fontSize: '12px', color: '#cbd5e1' }}>{t.personaLabel}</span>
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
                <span style={{ fontSize: '11px', color: '#64748b', lineHeight: 1.45 }}>{t.privacyBadge}</span>
              </form>
            </main>
          )}

          {stage === 'console' && (
            <main className="ms-container ms-console">
              {scamWave?.active && (
                <div
                  role="alert"
                  style={{
                    borderRadius: '12px',
                    border: '1px solid rgba(248, 113, 113, 0.7)',
                    background: 'linear-gradient(90deg, rgba(127, 29, 29, 0.92), rgba(153, 27, 27, 0.78))',
                    color: '#fef2f2',
                    padding: '14px 18px',
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '10px',
                    fontSize: '13px',
                    fontWeight: 600,
                  }}
                >
                  <span>🚨 {scamWave.headline || `ACTIVE SCAM WAVE: ${scamWave.label}`}</span>
                  <button
                    type="button"
                    className="ms-btn ms-btn-sm"
                    onClick={handleToggleWave}
                    disabled={waveBusy}
                    style={{ borderColor: 'rgba(254,202,202,0.5)' }}
                  >
                    {isHindi ? 'अलर्ट बंद करें' : 'End Simulation'}
                  </button>
                </div>
              )}

              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: '12px' }}>
                <div>
                  <h1 style={{ margin: 0, fontSize: 'clamp(26px, 3.6vw, 34px)', fontWeight: 800, color: '#f8fafc', letterSpacing: '-0.02em' }}>
                    {t.consoleTitle}
                  </h1>
                  <p style={{ margin: '6px 0 0', fontSize: '14px', color: '#94a3b8' }}>{t.consoleSub}</p>
                </div>
                <button
                  type="button"
                  className="ms-btn ms-btn-sm"
                  onClick={handleToggleWave}
                  disabled={waveBusy}
                  style={{
                    fontSize: '11px',
                    borderColor: scamWave?.active ? 'rgba(248,113,113,0.6)' : 'rgba(148,163,184,0.22)',
                    color: scamWave?.active ? '#fecaca' : '#94a3b8',
                  }}
                >
                  {scamWave?.active
                    ? isHindi ? '● स्कैम वेव सक्रिय' : '● Scam Wave Active'
                    : isHindi ? 'स्कैम वेव डेमो चलाएं' : 'Simulate Scam Wave'}
                </button>
              </div>

              {telemetry?.topTrendingScams?.length > 0 && (
                <div
                  aria-label="Live India Scam Telemetry Ticker"
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '10px 14px',
                    borderRadius: '11px',
                    border: '1px solid rgba(148, 163, 184, 0.18)',
                    background: '#0f172a',
                    fontSize: '12px',
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  <span style={{ fontWeight: 700, color: '#22d3ee', letterSpacing: '0.5px', textTransform: 'uppercase', fontSize: '10px' }}>
                    {isHindi ? 'लाइव भारत स्कैम ट्रेंड्स:' : 'LIVE INDIA TELEMETRY:'}
                  </span>
                  {telemetry.topTrendingScams.slice(0, 4).map((item) => (
                    <span
                      key={item.category}
                      style={{
                        padding: '3px 9px',
                        borderRadius: '999px',
                        background: 'rgba(30, 41, 59, 0.9)',
                        border: '1px solid rgba(148, 163, 184, 0.18)',
                        color: '#e2e8f0',
                        fontSize: '11px',
                      }}
                    >
                      {item.category} · <strong>{item.count}</strong>
                    </span>
                  ))}
                  <span style={{ marginLeft: 'auto', fontSize: '11px', color: '#94a3b8' }}>
                    Avg IQ: <strong style={{ color: '#34d399' }}>{telemetry.avgCyberIq}</strong>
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
                  return (
                    <a
                      key={site.id}
                      href={href}
                      target={openInNewTab ? '_blank' : undefined}
                      rel={openInNewTab ? 'noopener noreferrer' : undefined}
                      className="ms-card"
                      style={{ '--card-accent': site.theme.accent }}
                    >
                      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '4px', background: site.theme.accent }} />
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                          <span style={{ width: '10px', height: '10px', borderRadius: '999px', background: site.theme.accent, display: 'inline-block' }} />
                          <span style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.6px', textTransform: 'uppercase', color: '#94a3b8' }}>
                            {isHindi ? site.pillar.hi : site.pillar.en}
                          </span>
                        </div>
                        <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: '#f8fafc' }}>
                          {isHindi ? site.name.hi : site.name.en}
                        </h2>
                        <p style={{ margin: 0, fontSize: '12.5px', lineHeight: 1.5, color: '#94a3b8' }}>
                          {isHindi ? site.tagline.hi : site.tagline.en}
                        </p>
                      </div>
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          padding: '8px 12px',
                          borderRadius: '9px',
                          background: site.theme.accentStrong || site.theme.accent,
                          color: site.theme.accentInk,
                          fontSize: '12px',
                          fontWeight: 700,
                        }}
                      >
                        {t.openSite}
                      </span>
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
