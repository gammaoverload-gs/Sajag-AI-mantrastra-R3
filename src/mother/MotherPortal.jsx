import { useEffect, useMemo, useState } from 'react'
import { SAJAG_APPS } from './appsRegistry.js'

const SESSION_KEY = 'sajag_session'

const CATEGORIES = [
  { id: 'all', en: 'All Apps', hi: 'सभी ऐप्स' },
  { id: 'simulation', en: 'Simulation', hi: 'सिम्युलेशन' },
  { id: 'forensics', en: 'Forensics', hi: 'फॉरेंसिक' },
  { id: 'rescue', en: 'Rescue', hi: 'सहायता' },
  { id: 'intel', en: 'Threat Intel', hi: 'थ्रेट इंटेल' },
]

const PERSONAS = [
  { id: 'student', en: 'Student', hi: 'छात्र' },
  { id: 'taxpayer', en: 'Taxpayer', hi: 'करदाता' },
  { id: 'senior', en: 'Senior (60+)', hi: 'वरिष्ठ (60+)' },
  { id: 'family', en: 'Family', hi: 'परिवार' },
]

const COPY = {
  en: {
    bootText: 'Initializing SAJAG AI Ecosystem...',
    brandSub: 'Multi-App Cyber Defense Ecosystem',
    heroBadge: 'BHARAT CYBER VACCINE',
    heroTitle: "SAJAG AI — India's Multi-App Cyber Defense Ecosystem",
    heroDesc:
      'Eight focused, independently themed web applications engineered to stop Digital Arrest, fake ITR/RTI portals, UPI traps, and WhatsApp APK malware.',
    pill1: '8 Dedicated Web Apps',
    pill2: 'Zero-PII & DPDP-Aligned',
    pill3: 'English + हिन्दी',
    ctaEnter: 'Sign In / Open Console',
    ctaGuest: 'Quick Guest Access',
    loginTitle: 'Citizen Console Access',
    loginSub: 'Create a local demo session to track Cyber IQ and launch any website in the suite.',
    handleLabel: 'Citizen Handle / Name',
    handlePlaceholder: 'e.g. Aarav, Sunita, or Vikram',
    passLabel: 'Passcode (Local Demo Only)',
    passPlaceholder: 'Any 4+ character passcode',
    personaLabel: 'Select Track / Persona',
    signInBtn: 'Enter SAJAG Console',
    guestBtn: 'Continue as Guest',
    privacyNote: 'Zero-PII Notice: Session is saved strictly in this browser (sajag_session). Never enter real bank passwords or Aadhaar numbers.',
    backLanding: '← Back',
    consoleTitle: 'SAJAG AI Command Console',
    consoleSub: 'Launch any standalone cyber-defense website below or open it in its own browser tab.',
    statIq: 'Cyber IQ',
    statSaved: 'Virtual ₹ Protected',
    statApps: 'Standalone Sites',
    statCert: 'Certificate',
    certUnlocked: 'Unlocked',
    certLocked: 'Clear Lvl 3',
    signOut: 'Sign Out',
    launchBtn: 'Launch Website ↗',
    newTabTitle: 'Open in new tab',
    newTabShort: 'Tab ↗',
    footerNote: 'SAJAG AI Mother Console • Educational & Preventive Suite • Helpline: 1930 / cybercrime.gov.in',
  },
  hi: {
    bootText: 'सजग AI इकोसिस्टम शुरू हो रहा है...',
    brandSub: 'मल्टी-ऐप साइबर रक्षा इकोसिस्टम',
    heroBadge: 'भारत का साइबर टीका',
    heroTitle: 'सजग AI — भारत का मल्टी-ऐप साइबर रक्षा इकोसिस्टम',
    heroDesc:
      'डिजिटल अरेस्ट, नकली ITR/RTI पोर्टल, UPI ठगी और WhatsApp APK वायरस से बचाव हेतु 8 अलग, समर्पित और सरल वेब ऐप्स।',
    pill1: '8 समर्पित वेब ऐप्स',
    pill2: 'शून्य-PII व DPDP-अनुरूप',
    pill3: 'हिन्दी + English',
    ctaEnter: 'साइन इन / कंसोल खोलें',
    ctaGuest: 'सीधे अतिथि रूप में देखें',
    loginTitle: 'नागरिक कंसोल प्रवेश',
    loginSub: 'अपना Cyber IQ ट्रैक करने और सभी ऐप्स खोलने के लिए लोकल डेमो सेशन बनाएं।',
    handleLabel: 'आपका नाम / हैंडल',
    handlePlaceholder: 'जैसे आरव, सुनीता या विक्रम',
    passLabel: 'पासकोड (केवल लोकल डेमो)',
    passPlaceholder: 'कोई भी 4+ अक्षर',
    personaLabel: 'अपनी श्रेणी चुनें',
    signInBtn: 'सजग कंसोल में प्रवेश करें',
    guestBtn: 'अतिथि (Guest) के रूप में आगे बढ़ें',
    privacyNote: 'शून्य-PII सूचना: यह सेशन केवल आपके ब्राउज़र (sajag_session) में सेव होता है। असली बैंक पासवर्ड या आधार न डालें।',
    backLanding: '← वापस',
    consoleTitle: 'सजग AI कमांड कंसोल',
    consoleSub: 'नीचे किसी भी समर्पित साइबर रक्षा वेबसाइट को खोलें या अलग टैब में चलाएं।',
    statIq: 'साइबर IQ',
    statSaved: 'बचाई गई काल्पनिक राशि',
    statApps: 'समर्पित वेबसाइटें',
    statCert: 'प्रमाणपत्र',
    certUnlocked: 'अनलॉक',
    certLocked: 'लेवल 3 पूरा करें',
    signOut: 'लॉग आउट',
    launchBtn: 'वेबसाइट खोलें ↗',
    newTabTitle: 'नए टैब में खोलें',
    newTabShort: 'नया टैब ↗',
    footerNote: 'सजग AI मदर कंसोल • शैक्षिक व सुरक्षा मंच • हेल्पलाइन: 1930 / cybercrime.gov.in',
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

function formatINR(amount) {
  const num = Number(amount)
  const safe = Number.isFinite(num) && num > 0 ? Math.round(num) : 0
  return `₹${safe.toLocaleString('en-IN')}`
}

function SajagLogo({ size = 34 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#0f172a" stroke="#1e293b" strokeWidth="2" />
      <path d="M32 10L50 18v14c0 12-7.8 20.4-18 24-10.2-3.6-18-12-18-24V18L32 10z" fill="#10b981" fillOpacity="0.16" stroke="#22d3ee" strokeWidth="2.5" />
      <path d="M24 33l5.5 5.5L41 26" stroke="#10b981" strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export default function MotherPortal({
  language = 'en',
  onToggleLanguage,
  progress = {},
  onLaunchApp,
}) {
  const isHindi = language === 'hi'
  const t = isHindi ? COPY.hi : COPY.en

  const [session, setSession] = useState(readSession)
  const [stage, setStage] = useState('loading') // loading | landing | login | console
  const [category, setCategory] = useState('all')

  const [handleInput, setHandleInput] = useState('')
  const [passInput, setPassInput] = useState('')
  const [personaInput, setPersonaInput] = useState('student')

  useEffect(() => {
    document.title = "SAJAG AI — India's Multi-App Cyber Defense Ecosystem"
    const timer = window.setTimeout(() => {
      setStage(readSession() ? 'console' : 'landing')
    }, 600)
    return () => window.clearTimeout(timer)
  }, [])

  function completeSignIn(nextSession) {
    writeSession(nextSession)
    setSession(nextSession)
    setStage('console')
  }

  function handleFormSubmit(event) {
    event.preventDefault()
    const cleanHandle = handleInput.trim() || (isHindi ? 'नागरिक' : 'Citizen')
    completeSignIn({
      handle: cleanHandle,
      persona: personaInput,
      isGuest: false,
      signedInAt: new Date().toISOString(),
    })
  }

  function handleGuestAccess() {
    completeSignIn({
      handle: isHindi ? 'अतिथि नागरिक' : 'Guest Citizen',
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

  const filteredApps = useMemo(() => {
    if (category === 'all') return SAJAG_APPS
    return SAJAG_APPS.filter((app) => app.category === category)
  }, [category])

  const personaObj = PERSONAS.find((p) => p.id === session?.persona) || PERSONAS[0]
  const cyberIq = Number.isFinite(Number(progress?.cyberIQ)) ? Number(progress.cyberIQ) : 100
  const totalSaved = Number.isFinite(Number(progress?.totalSaved)) ? Number(progress.totalSaved) : 0

  return (
    <div className="mp-root">
      <style>{`
        .mp-root {
          min-height: 100vh;
          background: #0b1120;
          color: #e2e8f0;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Inter, Roboto, sans-serif;
          display: flex;
          flex-direction: column;
        }
        .mp-container {
          width: 100%;
          max-width: 1120px;
          margin: 0 auto;
          padding: 0 24px;
        }
        .mp-nav {
          border-bottom: 1px solid rgba(148, 163, 184, 0.16);
          background: rgba(11, 17, 32, 0.9);
          backdrop-filter: blur(8px);
          position: sticky;
          top: 0;
          z-index: 20;
        }
        .mp-nav-inner {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          min-height: 64px;
          flex-wrap: wrap;
          padding: 10px 0;
        }
        .mp-brand {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          color: #f8fafc;
          text-decoration: none;
        }
        .mp-brand-name {
          font-size: 17px;
          font-weight: 700;
          letter-spacing: 0.4px;
        }
        .mp-brand-sub {
          display: block;
          font-size: 11px;
          color: #94a3b8;
        }
        .mp-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          border-radius: 10px;
          font-size: 13px;
          font-weight: 600;
          padding: 10px 16px;
          cursor: pointer;
          border: 1px solid rgba(148, 163, 184, 0.25);
          background: rgba(30, 41, 59, 0.75);
          color: #f8fafc;
          transition: background-color 140ms ease, border-color 140ms ease, transform 100ms ease;
          text-decoration: none;
        }
        .mp-btn:hover {
          background: rgba(51, 65, 85, 0.9);
          border-color: rgba(148, 163, 184, 0.5);
        }
        .mp-btn-primary {
          background: #10b981;
          color: #022c22;
          border-color: #10b981;
          font-weight: 700;
        }
        .mp-btn-primary:hover {
          background: #34d399;
          border-color: #34d399;
        }
        .mp-btn-sm {
          padding: 7px 12px;
          font-size: 12px;
        }
        .mp-boot {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 18px;
          padding: 40px 24px;
          text-align: center;
        }
        .mp-boot-bar {
          width: 180px;
          height: 3px;
          background: #1e293b;
          border-radius: 99px;
          overflow: hidden;
        }
        .mp-boot-fill {
          height: 100%;
          width: 60%;
          background: linear-gradient(90deg, #22d3ee, #10b981);
          animation: mpSlide 600ms ease-out forwards;
        }
        @keyframes mpSlide {
          from { width: 10%; }
          to { width: 100%; }
        }
        .mp-hero {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 72px 24px;
          gap: 22px;
        }
        .mp-badge {
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 1.4px;
          text-transform: uppercase;
          color: #22d3ee;
          padding: 6px 14px;
          border-radius: 999px;
          border: 1px solid rgba(34, 211, 238, 0.35);
          background: rgba(34, 211, 238, 0.08);
        }
        .mp-hero-title {
          margin: 0;
          font-size: clamp(32px, 5vw, 54px);
          line-height: 1.08;
          letter-spacing: -0.03em;
          font-weight: 800;
          color: #f8fafc;
          max-width: 18ch;
        }
        .mp-hero-desc {
          margin: 0;
          font-size: 16px;
          line-height: 1.65;
          color: #94a3b8;
          max-width: 58ch;
        }
        .mp-pills {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 10px;
        }
        .mp-pill {
          font-size: 12px;
          color: #cbd5e1;
          padding: 6px 12px;
          border-radius: 999px;
          border: 1px solid rgba(148, 163, 184, 0.22);
          background: rgba(15, 23, 42, 0.8);
        }
        .mp-login-wrap {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 40px 20px;
        }
        .mp-login-card {
          width: 100%;
          max-width: 460px;
          background: #0f172a;
          border: 1px solid rgba(148, 163, 184, 0.22);
          border-radius: 16px;
          padding: 28px;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .mp-input {
          width: 100%;
          padding: 11px 13px;
          border-radius: 10px;
          border: 1px solid rgba(148, 163, 184, 0.28);
          background: #0b1120;
          color: #f8fafc;
          font-size: 14px;
          font-family: inherit;
        }
        .mp-input:focus {
          outline: 2px solid #22d3ee;
          outline-offset: 1px;
        }
        .mp-persona-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 8px;
        }
        .mp-persona-btn {
          padding: 9px 10px;
          border-radius: 9px;
          border: 1px solid rgba(148, 163, 184, 0.25);
          background: #0b1120;
          color: #cbd5e1;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
        }
        .mp-persona-btn.is-active {
          border-color: #22d3ee;
          background: rgba(34, 211, 238, 0.14);
          color: #f8fafc;
        }
        .mp-console {
          flex: 1;
          padding: 32px 0 48px;
          display: flex;
          flex-direction: column;
          gap: 24px;
        }
        .mp-stats {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 12px;
        }
        .mp-stat {
          background: #0f172a;
          border: 1px solid rgba(148, 163, 184, 0.18);
          border-radius: 12px;
          padding: 16px;
        }
        .mp-stat-label {
          font-size: 11px;
          color: #94a3b8;
          text-transform: uppercase;
          letter-spacing: 0.7px;
        }
        .mp-stat-value {
          margin-top: 4px;
          font-size: 24px;
          font-weight: 700;
          color: #f8fafc;
          font-variant-numeric: tabular-nums;
        }
        .mp-filter-row {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }
        .mp-filter {
          padding: 7px 14px;
          border-radius: 999px;
          border: 1px solid rgba(148, 163, 184, 0.22);
          background: transparent;
          color: #94a3b8;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
        }
        .mp-filter.is-active {
          background: #f8fafc;
          color: #0b1120;
          border-color: #f8fafc;
        }
        .mp-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 16px;
        }
        .mp-app-card {
          background: #0f172a;
          border: 1px solid rgba(148, 163, 184, 0.2);
          border-radius: 14px;
          padding: 20px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          gap: 16px;
          position: relative;
          overflow: hidden;
          transition: border-color 150ms ease, transform 150ms ease;
        }
        .mp-app-card:hover {
          transform: translateY(-2px);
          border-color: var(--card-accent, #22d3ee);
        }
        .mp-footer {
          border-top: 1px solid rgba(148, 163, 184, 0.14);
          padding: 20px 24px;
          text-align: center;
          font-size: 12px;
          color: #64748b;
        }
        @media (min-width: 640px) {
          .mp-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          .mp-stats {
            grid-template-columns: repeat(4, 1fr);
          }
        }
        @media (min-width: 1024px) {
          .mp-grid {
            grid-template-columns: repeat(4, 1fr);
          }
        }
      `}</style>

      {/* Boot / Loading Splash */}
      {stage === 'loading' && (
        <div className="mp-boot" aria-live="polite">
          <SajagLogo size={64} />
          <div style={{ fontSize: '20px', fontWeight: 800, letterSpacing: '0.8px' }}>SAJAG AI</div>
          <div className="mp-boot-bar">
            <div className="mp-boot-fill" />
          </div>
          <span style={{ fontSize: '12px', color: '#94a3b8' }}>{t.bootText}</span>
        </div>
      )}

      {stage !== 'loading' && (
        <>
          <header className="mp-nav">
            <div className="mp-container mp-nav-inner">
              <div className="mp-brand">
                <SajagLogo size={34} />
                <div>
                  <span className="mp-brand-name">SAJAG AI</span>
                  <span className="mp-brand-sub">{t.brandSub}</span>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                {session && stage === 'console' && (
                  <span className="mp-pill" style={{ color: '#e2e8f0' }}>
                    {session.handle} • {isHindi ? personaObj.hi : personaObj.en}
                  </span>
                )}
                <button type="button" className="mp-btn mp-btn-sm" onClick={onToggleLanguage}>
                  {language === 'en' ? 'EN / हिंदी' : 'हिंदी / EN'}
                </button>
                {session && stage === 'console' && (
                  <button type="button" className="mp-btn mp-btn-sm" onClick={handleSignOut}>
                    {t.signOut}
                  </button>
                )}
              </div>
            </div>
          </header>

          {/* Minimalist Landing */}
          {stage === 'landing' && (
            <main className="mp-hero">
              <span className="mp-badge">{t.heroBadge}</span>
              <h1 className="mp-hero-title">{t.heroTitle}</h1>
              <p className="mp-hero-desc">{t.heroDesc}</p>
              <div className="mp-pills">
                <span className="mp-pill">{t.pill1}</span>
                <span className="mp-pill">{t.pill2}</span>
                <span className="mp-pill">{t.pill3}</span>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '12px', marginTop: '8px' }}>
                <button type="button" className="mp-btn mp-btn-primary" onClick={() => setStage('login')}>
                  {t.ctaEnter}
                </button>
                <button type="button" className="mp-btn" onClick={handleGuestAccess}>
                  {t.ctaGuest}
                </button>
              </div>
            </main>
          )}

          {/* Clean Login / Credentials */}
          {stage === 'login' && (
            <main className="mp-login-wrap">
              <form className="mp-login-card" onSubmit={handleFormSubmit}>
                <button
                  type="button"
                  onClick={() => setStage('landing')}
                  style={{ alignSelf: 'flex-start', background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: '12px', padding: 0 }}
                >
                  {t.backLanding}
                </button>
                <div>
                  <h2 style={{ margin: 0, fontSize: '22px', color: '#f8fafc' }}>{t.loginTitle}</h2>
                  <p style={{ margin: '6px 0 0', fontSize: '13px', lineHeight: 1.5, color: '#94a3b8' }}>
                    {t.loginSub}
                  </p>
                </div>

                <label style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '12px', color: '#cbd5e1' }}>
                  <span>{t.handleLabel}</span>
                  <input
                    type="text"
                    className="mp-input"
                    value={handleInput}
                    onChange={(e) => setHandleInput(e.target.value)}
                    placeholder={t.handlePlaceholder}
                  />
                </label>

                <label style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '12px', color: '#cbd5e1' }}>
                  <span>{t.passLabel}</span>
                  <input
                    type="password"
                    className="mp-input"
                    value={passInput}
                    onChange={(e) => setPassInput(e.target.value)}
                    placeholder={t.passPlaceholder}
                    autoComplete="off"
                  />
                </label>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <span style={{ fontSize: '12px', color: '#cbd5e1' }}>{t.personaLabel}</span>
                  <div className="mp-persona-grid">
                    {PERSONAS.map((persona) => (
                      <button
                        key={persona.id}
                        type="button"
                        className={`mp-persona-btn${personaInput === persona.id ? ' is-active' : ''}`}
                        onClick={() => setPersonaInput(persona.id)}
                      >
                        {isHindi ? persona.hi : persona.en}
                      </button>
                    ))}
                  </div>
                </div>

                <button type="submit" className="mp-btn mp-btn-primary">
                  {t.signInBtn}
                </button>
                <button type="button" className="mp-btn" onClick={handleGuestAccess}>
                  {t.guestBtn}
                </button>

                <p style={{ margin: 0, fontSize: '11px', lineHeight: 1.45, color: '#64748b' }}>
                  {t.privacyNote}
                </p>
              </form>
            </main>
          )}

          {/* Mother Command Console */}
          {stage === 'console' && (
            <main className="mp-container mp-console">
              <div>
                <h1 style={{ margin: 0, fontSize: 'clamp(26px, 3.6vw, 34px)', fontWeight: 800, color: '#f8fafc', letterSpacing: '-0.02em' }}>
                  {t.consoleTitle}
                </h1>
                <p style={{ margin: '6px 0 0', fontSize: '14px', color: '#94a3b8' }}>{t.consoleSub}</p>
              </div>

              <div className="mp-stats">
                <div className="mp-stat">
                  <div className="mp-stat-label">{t.statIq}</div>
                  <div className="mp-stat-value" style={{ color: '#22d3ee' }}>{cyberIq}</div>
                </div>
                <div className="mp-stat">
                  <div className="mp-stat-label">{t.statSaved}</div>
                  <div className="mp-stat-value" style={{ color: '#34d399' }}>{formatINR(totalSaved)}</div>
                </div>
                <div className="mp-stat">
                  <div className="mp-stat-label">{t.statApps}</div>
                  <div className="mp-stat-value">{SAJAG_APPS.length}</div>
                </div>
                <div className="mp-stat">
                  <div className="mp-stat-label">{t.statCert}</div>
                  <div className="mp-stat-value" style={{ fontSize: '18px', color: progress?.certificateUnlocked ? '#facc15' : '#cbd5e1' }}>
                    {progress?.certificateUnlocked ? t.certUnlocked : t.certLocked}
                  </div>
                </div>
              </div>

              <div className="mp-filter-row" role="tablist">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={category === cat.id}
                    className={`mp-filter${category === cat.id ? ' is-active' : ''}`}
                    onClick={() => setCategory(cat.id)}
                  >
                    {isHindi ? cat.hi : cat.en}
                  </button>
                ))}
              </div>

              <div className="mp-grid">
                {filteredApps.map((app) => (
                  <article
                    key={app.id}
                    className="mp-app-card"
                    style={{ '--card-accent': app.theme.accent }}
                  >
                    <div
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        height: '4px',
                        background: app.theme.accent,
                      }}
                    />
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                        <span
                          style={{
                            width: '10px',
                            height: '10px',
                            borderRadius: '999px',
                            background: app.theme.accent,
                            display: 'inline-block',
                          }}
                        />
                        <span style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.6px', textTransform: 'uppercase', color: '#94a3b8' }}>
                          {isHindi ? app.pillarHi : app.pillarEn}
                        </span>
                      </div>
                      <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: '#f8fafc' }}>
                        {isHindi ? app.nameHi : app.nameEn}
                      </h2>
                      <p style={{ margin: 0, fontSize: '12.5px', lineHeight: 1.5, color: '#94a3b8' }}>
                        {isHindi ? app.taglineHi : app.taglineEn}
                      </p>
                      <span style={{ fontSize: '11px', color: '#64748b', fontFamily: 'ui-monospace, monospace' }}>
                        {app.path}
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <button
                        type="button"
                        className="mp-btn mp-btn-sm"
                        style={{
                          flex: 1,
                          background: app.theme.accent,
                          color: app.theme.accentInk,
                          borderColor: app.theme.accent,
                          fontWeight: 700,
                        }}
                        onClick={() => onLaunchApp?.(app.id)}
                      >
                        {t.launchBtn}
                      </button>
                      <a
                        href={app.path}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mp-btn mp-btn-sm"
                        title={t.newTabTitle}
                        aria-label={`${app.nameEn} — ${t.newTabTitle}`}
                      >
                        {t.newTabShort}
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            </main>
          )}

          <footer className="mp-footer">{t.footerNote}</footer>
        </>
      )}
    </div>
  )
}
