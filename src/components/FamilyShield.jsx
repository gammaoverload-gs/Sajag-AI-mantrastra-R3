import { useState } from 'react'
import { recordCrossSiteEvent } from '../lib/sajagSync.js'
import { DigitalArrestCounter } from './labs/FamilyShieldModes.jsx'
import AdaptiveQuizLab from './shared/AdaptiveQuizLab.jsx'
import { getStrings } from '../lib/i18n.js'

const SAFEWORD_KEY = 'sajag_family_safeword'
const CHECKLIST_KEY = 'sajag_family_checklist'

const SAFEWORD_PRESETS = [
  'MANGO-SHIMLA-42',
  'MASALA-CHAI-19',
  'BANYAN-KITE-08',
  'JALEBI-JAIPUR-27',
  'TULSI-KOCHI-64',
  'LOTUS-DARJEELING-11',
  'PEACOCK-MYSURU-35',
  'CARDAMOM-GOA-53',
  'MONSOON-UDAIPUR-72',
  'NEEM-VARANASI-16',
]

const CHECKLIST_ITEMS = [
  {
    id: 'briefed_arrest',
    en: 'Seniors briefed on "No Digital Arrest on Video Call"',
    hi: 'घर के बुजुर्गों को बताया: "वीडियो कॉल पर कोई डिजिटल अरेस्ट नहीं होता"',
  },
  {
    id: 'safeword_offline',
    en: 'Family Safe-Word agreed offline (in person)',
    hi: 'परिवार का सीक्रेट कोड-वर्ड आमने-सामने तय किया गया',
  },
  {
    id: 'block_apk',
    en: 'Unknown .apk installs blocked on parents’ Android phones',
    hi: 'माता-पिता के एंड्रॉइड फोन में अनजान .apk ऐप इंस्टॉल बंद किया गया',
  },
  {
    id: 'upi_limit',
    en: 'Bank UPI daily transaction limit set',
    hi: 'बैंक ऐप में UPI की दैनिक लेन-देन सीमा (Daily Limit) सेट की गई',
  },
  {
    id: 'saved_1930',
    en: '1930 saved in speed-dial on every family phone',
    hi: 'परिवार के हर फोन में 1930 स्पीड-डायल में सेव किया गया',
  },
]

const GOLDEN_RULES = [
  {
    en: 'NO Digital Arrest over phone or video call.',
    hi: 'फोन या वीडियो कॉल पर कभी "डिजिटल अरेस्ट" नहीं होता।',
  },
  {
    en: 'Official govt portals ONLY end in .gov.in / .nic.in.',
    hi: 'असली सरकारी वेबसाइट केवल .gov.in / .nic.in पर खत्म होती है।',
  },
  {
    en: 'Central RTI fee is ONLY ₹10 (free for BPL).',
    hi: 'केंद्रीय RTI शुल्क केवल ₹10 है (BPL के लिए निःशुल्क)।',
  },
  {
    en: 'NEVER install WhatsApp .apk files or share your screen.',
    hi: 'व्हाट्सएप पर आई .apk फाइल कभी इंस्टॉल न करें और स्क्रीन शेयर न करें।',
  },
]

const COPY = {
  en: {
    back: 'Back',
    badge: 'PARIVAR SURAKSHA PACT • 100% LOCAL',
    title: 'SAJAG Family Shield',
    subtitle: 'Protect grandparents, parents, and kids together with simple offline habits that defeat AI voice clones and panic scams.',
    swTitle: '1. AI Voice-Clone Safe-Word Builder',
    swLocalBadge: '100% Local — Never Sent to Server',
    swLine1: 'AI can clone a loved one’s voice asking for urgent hospital money in seconds.',
    swLine2: 'Agree on one secret family code-word offline — if a caller cannot say it, hang up and call back directly.',
    swInputLabel: 'Custom Secret Safe-Word',
    swPlaceholder: 'e.g. MANGO-SHIMLA-42',
    swGenerate: 'Generate Memorable Indian Safe-Word',
    swSave: 'Save Locally',
    swReveal: 'Reveal',
    swHide: 'Hide',
    swClear: 'Clear',
    swSavedNote: 'Saved securely in this browser only.',
    swEmptyNote: 'No safe-word saved yet. Generate or type one above.',
    checkTitle: '2. Household Cyber-Safety Checklist (5-Point Score)',
    strengthLabel: 'Family Shield Strength',
    fridgeTitle: '3. Print-Ready Bilingual "Fridge Safety Card"',
    fridgeSub: 'Print and stick on your fridge or near the home landline so everyone sees the 4 Golden Rules daily.',
    includeSwLabel: 'Include Safe-Word on Print (optional — unchecked keeps it blank to write by hand)',
    printBtn: 'Print / Save Fridge Poster',
    whatsappBtn: 'Send Family Safety Pact on WhatsApp',
    posterHeader: 'SAJAG AI • FAMILY CYBER SAFETY CARD',
    posterSub: 'परिवार साइबर सुरक्षा कार्ड — फ्रिज पर लगाएं',
    posterSwLabel: 'Our Family Safe-Word / हमारा परिवार कोड-वर्ड:',
    posterHelplineLabel: 'Emergency Freeze & Reporting / आपातकालीन सहायता:',
  },
  hi: {
    back: 'वापस',
    badge: 'परिवार सुरक्षा समझौता • 100% लोकल',
    title: 'सजग फैमिली शील्ड (Family Shield)',
    subtitle: 'AI नकली आवाज़ और डर वाले स्कैम से दादा-दादी, माता-पिता और बच्चों की रक्षा के लिए आसान घरेलू सुरक्षा नियम।',
    swTitle: '1. AI वॉइस-क्लोन से बचने का सीक्रेट कोड-वर्ड',
    swLocalBadge: '100% लोकल — सर्वर पर कभी नहीं जाता',
    swLine1: 'AI कुछ सेकंड में किसी अपने की आवाज़ की नकल करके अस्पताल या पैसे के नाम पर कॉल कर सकता है।',
    swLine2: 'आमने-सामने एक सीक्रेट कोड-वर्ड तय करें — यदि कॉलर वह शब्द न बता पाए तो तुरंत कॉल काटें और खुद वापस फोन करें।',
    swInputLabel: 'अपना सीक्रेट कोड-वर्ड लिखें',
    swPlaceholder: 'जैसे MANGO-SHIMLA-42',
    swGenerate: 'यादगार भारतीय कोड-वर्ड बनाएं',
    swSave: 'लोकल सेव करें',
    swReveal: 'दिखाएं',
    swHide: 'छिपाएं',
    swClear: 'साफ करें',
    swSavedNote: 'सिर्फ इसी ब्राउज़र में सुरक्षित रूप से सेव है।',
    swEmptyNote: 'अभी कोई कोड-वर्ड सेव नहीं है। ऊपर से चुनें या नया लिखें।',
    checkTitle: '2. घर की साइबर सुरक्षा चेकलिस्ट (5-पॉइंट स्कोर)',
    strengthLabel: 'परिवार सुरक्षा मजबूती',
    fridgeTitle: '3. प्रिंट करने योग्य द्विभाषी "फ्रिज सुरक्षा कार्ड"',
    fridgeSub: 'इसे प्रिंट करके फ्रिज या फोन के पास लगाएं ताकि घर के हर सदस्य को चारों सुनहरे नियम याद रहें।',
    includeSwLabel: 'प्रिंट पर कोड-वर्ड लिखें (वैकल्पिक — अनचेक रखने पर हाथ से भरने के लिए खाली रेखा रहेगी)',
    printBtn: 'फ्रिज पोस्टर प्रिंट / सेव करें',
    whatsappBtn: 'व्हाट्सएप पर परिवार सुरक्षा संदेश भेजें',
    posterHeader: 'SAJAG AI • FAMILY CYBER SAFETY CARD',
    posterSub: 'परिवार साइबर सुरक्षा कार्ड — फ्रिज पर लगाएं',
    posterSwLabel: 'Our Family Safe-Word / हमारा परिवार कोड-वर्ड:',
    posterHelplineLabel: 'Emergency Freeze & Reporting / आपातकालीन सहायता:',
  },
}

const WHATSAPP_PACT_MESSAGE = [
  'Namaste Parivar! / नमस्ते परिवार!',
  'Let’s make our Family Cyber Safety Pact (no secrets shared here):',
  '1) NO Digital Arrest on video calls — hang up immediately.',
  '2) Official govt portals only end in .gov.in / .nic.in (RTI fee is only ₹10).',
  '3) Never install WhatsApp .apk files or share OTP / screen.',
  '4) Next time we meet in person, let’s pick our secret Family Safe-Word against AI voice-clone calls!',
  '5) Save 1930 in speed-dial & report on cybercrime.gov.in.',
  '',
  'आइए मिलकर घर में यह आसान नियम अपनाएं और ऑनलाइन सुरक्षित रहें।',
].join('\n')

function readSafeWord() {
  try {
    if (typeof localStorage === 'undefined') return ''
    return localStorage.getItem(SAFEWORD_KEY) || ''
  } catch {
    return ''
  }
}

function writeSafeWord(word) {
  try {
    if (typeof localStorage === 'undefined') return
    if (word) localStorage.setItem(SAFEWORD_KEY, word)
    else localStorage.removeItem(SAFEWORD_KEY)
  } catch {
    // Ignore storage errors (private mode / quota)
  }
}

function readChecklist() {
  try {
    if (typeof localStorage === 'undefined') return {}
    const parsed = JSON.parse(localStorage.getItem(CHECKLIST_KEY) || '{}')
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {}
  } catch {
    return {}
  }
}

function writeChecklist(next) {
  try {
    if (typeof localStorage === 'undefined') return
    localStorage.setItem(CHECKLIST_KEY, JSON.stringify(next))
  } catch {
    // Ignore storage errors (private mode / quota)
  }
}

function pickRandomSafeWord(current) {
  const pool = SAFEWORD_PRESETS.filter((w) => w !== current)
  const chosen = pool[Math.floor(Math.random() * pool.length)] || SAFEWORD_PRESETS[0]
  return chosen
}

function ShieldIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true">
      <path d="M12 2L4 5v6c0 5.25 3.4 9.74 8 11 4.6-1.26 8-5.75 8-11V5l-8-3z" />
      <path d="M9 12l2 2 4-4" />
    </svg>
  )
}

function ArrowLeftIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true">
      <path d="M19 12H5" />
      <path d="M12 19l-7-7 7-7" />
    </svg>
  )
}

function LockIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true">
      <rect x="4" y="11" width="16" height="10" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  )
}

function PrintIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true">
      <path d="M6 9V3h12v6" />
      <rect x="3" y="9" width="18" height="8" />
      <rect x="6" y="14" width="12" height="7" fill="currentColor" opacity="0.15" />
    </svg>
  )
}

export default function FamilyShield({ language = 'en', onBack }) {
  const isHindi = language === 'hi'
  const t = isHindi ? COPY.hi : COPY.en

  const [mode, setMode] = useState('drill') // drill | kit
  const [savedWord, setSavedWord] = useState(readSafeWord)
  const [draftWord, setDraftWord] = useState(readSafeWord)
  const [showWord, setShowWord] = useState(false)
  const [checklist, setChecklist] = useState(readChecklist)
  const [includeOnPrint, setIncludeOnPrint] = useState(false)

  function handleGenerate() {
    const next = pickRandomSafeWord(draftWord)
    setDraftWord(next)
    setShowWord(true)
  }

  function handleSaveWord(event) {
    event?.preventDefault()
    const clean = draftWord.trim().toUpperCase()
    if (!clean) return
    writeSafeWord(clean)
    setSavedWord(clean)
    setDraftWord(clean)
    setShowWord(false)
  }

  function handleClearWord() {
    writeSafeWord('')
    setSavedWord('')
    setDraftWord('')
    setIncludeOnPrint(false)
  }

  function toggleChecklist(id) {
    setChecklist((prev) => {
      const next = { ...prev, [id]: !prev[id] }
      writeChecklist(next)
      const prevDone = CHECKLIST_ITEMS.filter((item) => Boolean(prev[item.id])).length
      const nextDone = CHECKLIST_ITEMS.filter((item) => Boolean(next[item.id])).length
      if (nextDone === CHECKLIST_ITEMS.length && prevDone < CHECKLIST_ITEMS.length) {
        recordCrossSiteEvent({
          siteId: 'family',
          xpDelta: 100,
          badge: 'family-shield-pact',
          completedMission: 'digital-arrest-counter',
        })
      }
      return next
    })
  }

  const completedCount = CHECKLIST_ITEMS.filter((item) => Boolean(checklist[item.id])).length
  const strengthPct = Math.round((completedCount / CHECKLIST_ITEMS.length) * 100)
  const strengthColor = strengthPct >= 80 ? '#15803d' : strengthPct >= 40 ? '#facc15' : '#dc2626'
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(WHATSAPP_PACT_MESSAGE)}`

  return (
    <section className="fs-wrap" aria-label={t.title}>
      <style>{`
        .fs-wrap {
          width: 100%;
          max-width: 1080px;
          margin: 0 auto;
          padding: 16px;
          display: flex;
          flex-direction: column;
          gap: 20px;
        }
        .fs-card {
          background: var(--surface, #ffffff);
          border: 3px solid var(--ink, #111111);
          box-shadow: 6px 6px 0 var(--ink, #111111);
          padding: 20px;
        }
        .fs-header-top {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 12px;
        }
        .fs-title {
          margin: 0;
          font-family: var(--font-display, 'Barlow Condensed', sans-serif);
          font-weight: 800;
          font-size: 32px;
          line-height: 1.08;
          text-transform: uppercase;
        }
        .fs-subtitle {
          margin: 8px 0 0;
          font-size: 13px;
          line-height: 1.55;
          color: var(--ink-muted, #333333);
          max-width: 72ch;
        }
        .fs-input {
          width: 100%;
          max-width: 420px;
          border: 3px solid var(--ink, #111111);
          background: var(--surface-low, #f2ede0);
          color: var(--ink, #111111);
          font-family: var(--font-mono, 'Space Mono', monospace);
          font-size: 15px;
          font-weight: 700;
          letter-spacing: 0.8px;
          padding: 12px 14px;
          text-transform: uppercase;
        }
        .fs-input:focus {
          outline: 3px solid var(--primary, #1D4ED8);
          outline-offset: 1px;
          background: #ffffff;
        }
        .fs-saved-box {
          margin-top: 12px;
          border: 3px solid #111111;
          background: #dcfce7;
          color: #14532d;
          padding: 12px 14px;
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
        }
        .fs-progress-track {
          width: 100%;
          height: 22px;
          border: 3px solid #111111;
          background: var(--surface-low, #f2ede0);
          overflow: hidden;
          margin: 12px 0 16px;
        }
        .fs-progress-fill {
          height: 100%;
          transition: width 260ms ease-out, background-color 200ms ease;
        }
        .fs-checklist {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .fs-check-row {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          padding: 13px 14px;
          border: 3px solid #111111;
          background: var(--surface-low, #f2ede0);
          cursor: pointer;
          font-size: 14px;
          line-height: 1.45;
          font-weight: 700;
        }
        .fs-check-row.is-done {
          background: #dcfce7;
          color: #14532d;
        }
        .fs-checkbox {
          width: 22px;
          height: 22px;
          margin-top: 1px;
          flex-shrink: 0;
          accent-color: #15803d;
          cursor: pointer;
        }
        .fs-poster {
          margin-top: 14px;
          border: 5px solid #111111;
          background: #fffdf5;
          padding: 24px;
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        .fs-poster-banner {
          background: #111111;
          color: #facc15;
          padding: 12px 16px;
          text-align: center;
        }
        .fs-poster-rules {
          display: grid;
          grid-template-columns: 1fr;
          gap: 10px;
        }
        .fs-rule-box {
          border: 3px solid #111111;
          background: #f2ede0;
          padding: 12px;
          display: flex;
          flex-direction: column;
          gap: 4px;
          font-size: 13px;
          line-height: 1.4;
        }
        .fs-blank-line {
          border-bottom: 3px dashed #111111;
          min-height: 34px;
          display: flex;
          align-items: flex-end;
          padding: 4px 2px;
          font-size: 18px;
          font-weight: 700;
          letter-spacing: 1px;
        }
        @media (min-width: 640px) {
          .fs-title {
            font-size: 38px;
          }
          .fs-poster-rules {
            grid-template-columns: repeat(2, 1fr);
          }
        }
        @media print {
          @page {
            size: A4 portrait;
            margin: 12mm;
          }
          body * {
            visibility: hidden;
          }
          .fs-poster,
          .fs-poster * {
            visibility: visible;
          }
          .fs-poster {
            position: fixed;
            inset: 0;
            margin: 0;
            border: 4px solid #111111;
            box-shadow: none;
            background: #ffffff;
            padding: 24px;
            overflow: visible;
            break-inside: avoid;
          }
          .fs-no-print {
            display: none !important;
          }
        }
      `}</style>

      {/* Header */}
      <header className="fs-card fs-no-print">
        <div className="fs-header-top">
          <span className="badge badge-primary" style={{ whiteSpace: 'normal' }}>
            <ShieldIcon />
            <span>{t.badge}</span>
          </span>
          <button
            type="button"
            className="brutal-btn btn-surface"
            onClick={() => onBack?.()}
            style={{ padding: '10px 16px', fontSize: '13px' }}
          >
            <ArrowLeftIcon />
            <span>{t.back}</span>
          </button>
        </div>
        <h2 className="fs-title">{t.title}</h2>
        <p className="fs-subtitle">{t.subtitle}</p>
      </header>

      <div className="fs-no-print" role="tablist" aria-label="Parivar Shield modes" style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
        {[
          ['drill', isHindi ? 'डिजिटल अरेस्ट काउंटर' : 'Digital Arrest Counter'],
          ['kit', isHindi ? 'फैमिली अलर्ट किट व कार्ड' : 'Family Alert Kit & Card'],
          ['adaptive', getStrings(language).adaptiveQuizTab],
        ].map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={mode === key}
            className={`brutal-btn ${mode === key ? 'btn-primary' : 'btn-surface'}`}
            onClick={() => setMode(key)}
            style={{ padding: '9px 13px', fontSize: '12px', flex: '1 1 140px' }}
          >
            {label}
          </button>
        ))}
      </div>

      {mode === 'drill' && <DigitalArrestCounter language={language} />}
      {mode === 'adaptive' && <AdaptiveQuizLab siteContext="family" language={language} />}

      {mode === 'kit' && (
      <>
      {/* 1. AI Voice-Clone Safe-Word Builder */}
      <section className="fs-card fs-no-print">
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
          <h3 className="section-title" style={{ margin: 0, fontSize: '24px' }}>
            {t.swTitle}
          </h3>
          <span className="badge badge-safe">
            <LockIcon />
            <span>{t.swLocalBadge}</span>
          </span>
        </div>
        <p className="fs-subtitle" style={{ marginTop: '8px' }}>
          {t.swLine1}
          <br />
          {t.swLine2}
        </p>

        <form onSubmit={handleSaveWord} style={{ marginTop: '14px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <label htmlFor="fs-safeword-input" style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.7px', textTransform: 'uppercase' }}>
            {t.swInputLabel}
          </label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
            <input
              id="fs-safeword-input"
              type={showWord ? 'text' : 'password'}
              className="fs-input"
              value={draftWord}
              onChange={(e) => setDraftWord(e.target.value)}
              placeholder={t.swPlaceholder}
              autoComplete="off"
            />
            <button type="button" className="brutal-btn btn-yellow" onClick={handleGenerate} style={{ padding: '12px 16px', fontSize: '13px' }}>
              {t.swGenerate}
            </button>
            <button type="submit" className="brutal-btn btn-primary" style={{ padding: '12px 18px', fontSize: '13px' }}>
              {t.swSave}
            </button>
          </div>
        </form>

        {savedWord ? (
          <div className="fs-saved-box">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              <span style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>{t.swSavedNote}</span>
              <strong style={{ fontSize: '18px', letterSpacing: '1px' }}>
                {showWord ? savedWord : '•'.repeat(Math.min(16, Math.max(8, savedWord.length)))}
              </strong>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                className="brutal-btn btn-surface"
                onClick={() => setShowWord((prev) => !prev)}
                style={{ padding: '8px 12px', fontSize: '12px' }}
              >
                {showWord ? t.swHide : t.swReveal}
              </button>
              <button
                type="button"
                className="brutal-btn btn-danger"
                onClick={handleClearWord}
                style={{ padding: '8px 12px', fontSize: '12px' }}
              >
                {t.swClear}
              </button>
            </div>
          </div>
        ) : (
          <p style={{ margin: '10px 0 0', fontSize: '12px', color: 'var(--ink-muted, #333333)' }}>
            {t.swEmptyNote}
          </p>
        )}
      </section>

      {/* 2. Household Cyber-Safety Checklist */}
      <section className="fs-card fs-no-print">
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
          <h3 className="section-title" style={{ margin: 0, fontSize: '24px' }}>
            {t.checkTitle}
          </h3>
          <span className="badge badge-yellow" style={{ fontVariantNumeric: 'tabular-nums' }}>
            {t.strengthLabel}: {strengthPct}% ({completedCount}/{CHECKLIST_ITEMS.length})
          </span>
        </div>

        <div className="fs-progress-track" role="progressbar" aria-valuenow={strengthPct} aria-valuemin={0} aria-valuemax={100} aria-label={t.strengthLabel}>
          <div className="fs-progress-fill" style={{ width: `${strengthPct}%`, background: strengthColor }} />
        </div>

        <div className="fs-checklist">
          {CHECKLIST_ITEMS.map((item, idx) => {
            const done = Boolean(checklist[item.id])
            return (
              <label key={item.id} className={`fs-check-row${done ? ' is-done' : ''}`}>
                <input
                  type="checkbox"
                  className="fs-checkbox"
                  checked={done}
                  onChange={() => toggleChecklist(item.id)}
                />
                <span>
                  <span style={{ marginRight: '6px' }}>{idx + 1}.</span>
                  {isHindi ? item.hi : item.en}
                </span>
              </label>
            )
          })}
        </div>
      </section>

      {/* 3. Print-Ready Bilingual Fridge Safety Card */}
      <section className="fs-card">
        <div className="fs-no-print">
          <h3 className="section-title" style={{ margin: 0, fontSize: '24px' }}>
            {t.fridgeTitle}
          </h3>
          <p className="fs-subtitle" style={{ marginTop: '4px' }}>
            {t.fridgeSub}
          </p>

          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', marginTop: '12px', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={includeOnPrint}
              disabled={!savedWord}
              onChange={(e) => setIncludeOnPrint(e.target.checked)}
              style={{ width: '18px', height: '18px', accentColor: '#1D4ED8' }}
            />
            <span>{t.includeSwLabel}</span>
          </label>
        </div>

        <article className="fs-poster">
          <div className="fs-poster-banner">
            <div style={{ fontFamily: "var(--font-display, 'Barlow Condensed', sans-serif)", fontSize: '28px', fontWeight: 800, letterSpacing: '0.5px' }}>
              {t.posterHeader}
            </div>
            <div style={{ fontSize: '13px', fontWeight: 700, marginTop: '2px' }}>
              {t.posterSub}
            </div>
          </div>

          <div className="fs-poster-rules">
            {GOLDEN_RULES.map((rule, index) => (
              <div key={index} className="fs-rule-box">
                <strong style={{ color: '#dc2626' }}>
                  {index + 1}. {rule.en}
                </strong>
                <span style={{ fontWeight: 700, color: '#111111' }}>{rule.hi}</span>
              </div>
            ))}
          </div>

          <div style={{ border: '3px solid #111111', background: '#FACC15', padding: '14px' }}>
            <div style={{ fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              {t.posterSwLabel}
            </div>
            <div className="fs-blank-line">
              {includeOnPrint && savedWord ? savedWord : ''}
            </div>
          </div>

          <div style={{ border: '3px solid #111111', background: '#dcfce7', color: '#14532d', padding: '12px 14px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '8px', fontSize: '13px', fontWeight: 700 }}>
            <span>{t.posterHelplineLabel}</span>
            <span style={{ fontSize: '15px' }}>1930 • cybercrime.gov.in • Sanchar Saathi (Chakshu)</span>
          </div>
        </article>

        <div className="fs-no-print" style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '16px' }}>
          <button
            type="button"
            className="brutal-btn btn-primary"
            onClick={() => window.print()}
          >
            <PrintIcon />
            <span>{t.printBtn}</span>
          </button>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="brutal-btn btn-safe"
            style={{ textDecoration: 'none' }}
          >
            {t.whatsappBtn}
          </a>
        </div>
      </section>
      </>
      )}
    </section>
  )
}
