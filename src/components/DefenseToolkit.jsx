import { useEffect, useState } from 'react'
import ScamXRay from './ScamXRay.jsx'
import PortalVerifier from './PortalVerifier.jsx'
import UpiSandbox from './UpiSandbox.jsx'
import ApkTrapLab from './ApkTrapLab.jsx'
import EmergencyKit from './EmergencyKit.jsx'
import FamilyShield from './FamilyShield.jsx'
import GovRadar from './GovRadar.jsx'

const TOOL_GROUPS = [
  {
    id: 'detect',
    badgeEn: 'DETECT',
    badgeHi: 'जांच (DETECT)',
    titleEn: 'Real-World Forensics',
    titleHi: 'संदिग्ध संदेश व लिंक जांच',
    accent: '#2563eb',
    accentBg: '#dbeafe',
    accentText: '#1e3a8a',
    tools: [
      {
        id: 'xray',
        shortEn: 'Scam X-Ray',
        shortHi: 'स्कैम एक्स-रे',
        titleEn: 'Scam X-Ray & 1930 Desk',
        titleHi: 'स्कैम एक्स-रे और 1930 डेस्क',
        descEn: 'Zero-PII message/link analyzer, risk gauge, and 1-tap 1930 complaint draft.',
        descHi: 'संदिग्ध संदेश व लिंक की लोकल जांच और 1-टैप 1930 शिकायत ड्राफ्ट।',
        tagEn: 'ZERO-PII',
        tagHi: 'शून्य-PII',
      },
      {
        id: 'portal',
        shortEn: 'Portal Verifier',
        shortHi: 'पोर्टल सत्यापन',
        titleEn: 'Official Portal Verifier',
        titleHi: 'आधिकारिक पोर्टल सत्यापनकर्ता',
        descEn: 'Dissect URLs for .gov.in/.nic.in, safe directory, and 5-round spotter drill.',
        descHi: 'URL को बिना खोले .gov.in/.nic.in जांचें और नकली लिंक पहचानने का अभ्यास करें।',
        tagEn: 'ANTI-PHISH',
        tagHi: 'एंटी-फिशिंग',
      },
    ],
  },
  {
    id: 'train',
    badgeEn: 'TRAIN',
    badgeHi: 'अभ्यास (TRAIN)',
    titleEn: 'Hands-On Trap Labs',
    titleHi: 'इंटरैक्टिव ठगी अभ्यास लैब',
    accent: '#facc15',
    accentBg: '#fef9c3',
    accentText: '#713f12',
    tools: [
      {
        id: 'upi',
        shortEn: 'UPI Sandbox',
        shortHi: 'UPI सैंडबॉक्स',
        titleEn: 'UPI & QR Trap Sandbox',
        titleHi: 'UPI और QR ट्रैप सैंडबॉक्स',
        descEn: '5-round simulator covering QR receive traps, collect requests & ₹1 Autopay.',
        descHi: '5 राउंड में QR ठगी, कलेक्ट रिक्वेस्ट और ₹1 ऑटो-पे मैंडेट पहचानें।',
        tagEn: '5 ROUNDS',
        tagHi: '5 राउंड',
      },
      {
        id: 'apk',
        shortEn: 'APK Lab',
        shortHi: 'APK लैब',
        titleEn: 'WhatsApp .APK Trap Lab',
        titleHi: 'व्हाट्सएप .APK ट्रैप लैब',
        descEn: 'Inspect fake wedding/challan .apk files and dangerous Android permissions.',
        descHi: 'नकली शादी कार्ड व चालान .apk फाइल और खतरनाक Android अनुमतियां परखें।',
        tagEn: '4 ROUNDS',
        tagHi: '4 राउंड',
      },
    ],
  },
  {
    id: 'respond',
    badgeEn: 'RESPOND & PROTECT',
    badgeHi: 'बचाव व सुरक्षा',
    titleEn: 'Family Rescue',
    titleHi: 'तुरंत सहायता और परिवार सुरक्षा',
    accent: '#dc2626',
    accentBg: '#fee2e2',
    accentText: '#7f1d1d',
    tools: [
      {
        id: 'emergency',
        shortEn: 'Emergency Kit',
        shortHi: 'इमरजेंसी किट',
        titleEn: 'Golden Hour Emergency Kit',
        titleHi: 'गोल्डन आवर इमरजेंसी किट',
        descEn: '60-minute fund freeze triage, Digital Arrest audio calm-down & 1930 prep.',
        descHi: '60 मिनट में पैसे फ्रीज कदम, डिजिटल अरेस्ट ऑडियो सहायता व 1930 तैयारी।',
        tagEn: 'SOS • 1930',
        tagHi: 'SOS • 1930',
      },
      {
        id: 'family',
        shortEn: 'Family Shield',
        shortHi: 'फैमिली शील्ड',
        titleEn: 'Family Shield Safe-Word',
        titleHi: 'फैमिली शील्ड कोड-वर्ड',
        descEn: 'Local AI voice-clone safe-word, 5-point home check & printable Fridge Card.',
        descHi: 'AI वॉइस-क्लोन के खिलाफ सीक्रेट कोड-वर्ड व प्रिंट करने योग्य फ्रिज कार्ड।',
        tagEn: 'LOCAL ONLY',
        tagHi: '100% लोकल',
      },
    ],
  },
  {
    id: 'intel',
    badgeEn: 'GOV & INTEL',
    badgeHi: 'सरकारी व इंटेल',
    titleEn: 'Anonymized Threat Intel',
    titleHi: 'अनाम साइबर जोखिम विश्लेषण',
    accent: '#15803d',
    accentBg: '#dcfce7',
    accentText: '#14532d',
    tools: [
      {
        id: 'radar',
        shortEn: 'Gov Radar',
        shortHi: 'जोखिम रडार',
        titleEn: 'Bharat Vulnerability Radar',
        titleHi: 'भारत साइबर जोखिम रडार',
        descEn: 'DPDP-aligned age-cohort threat matrix, KPI row & actionable advisories.',
        descHi: 'DPDP-अनुरूप आयु वर्ग जोखिम मैट्रिक्स, KPI कार्ड और सरकारी सलाह।',
        tagEn: 'DPDP ZERO-PII',
        tagHi: 'DPDP अनाम',
      },
    ],
  },
]

const ALL_TOOLS = TOOL_GROUPS.flatMap((group) => group.tools)
const VALID_TOOLS = new Set(['hub', ...ALL_TOOLS.map((tool) => tool.id)])

const COPY = {
  en: {
    backMain: 'Main Hub',
    suiteHub: 'Suite Hub',
    suiteBadge: 'SAJAG L3 COMMAND SUITE • 7 MODULES',
    title: 'SAJAG Defense & Forensics Command Suite',
    subtitle: 'Jump straight into forensic scanners, hands-on scam labs, Golden Hour rescue protocols, family safety tools, or anonymized threat intelligence.',
    openBtn: 'Open Tool',
    breadcrumbRoot: 'Defense Toolkit',
    quickSwitch: 'Quick Switch:',
  },
  hi: {
    backMain: 'मुख्य हब',
    suiteHub: 'टूलकिट हब',
    suiteBadge: 'सजग L3 कमांड सूट • 7 सुरक्षा मॉड्यूल',
    title: 'सजग रक्षा और फॉरेंसिक कमांड सूट',
    subtitle: 'संदिग्ध संदेश जांच, इंटरैक्टिव स्कैम लैब, गोल्डन आवर सहायता, परिवार सुरक्षा टूल और अनाम थ्रेट इंटेल — सब एक जगह।',
    openBtn: 'टूल खोलें',
    breadcrumbRoot: 'रक्षा टूलकिट',
    quickSwitch: 'तुरंत बदलें:',
  },
}

function normalizeTool(value) {
  return VALID_TOOLS.has(value) ? value : 'hub'
}

function ArrowLeftIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true">
      <path d="M19 12H5" />
      <path d="M12 19l-7-7 7-7" />
    </svg>
  )
}

function GridIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true">
      <rect x="3" y="3" width="7" height="7" />
      <rect x="14" y="3" width="7" height="7" />
      <rect x="3" y="14" width="7" height="7" />
      <rect x="14" y="14" width="7" height="7" />
    </svg>
  )
}

function ToolGlyph({ id }) {
  switch (id) {
    case 'xray':
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-4-4" />
        </svg>
      )
    case 'portal':
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18" />
          <path d="M12 3a14 14 0 0 1 0 18a14 14 0 0 1 0-18" />
        </svg>
      )
    case 'upi':
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
          <rect x="3" y="5" width="18" height="14" />
          <path d="M3 10h18" />
        </svg>
      )
    case 'apk':
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
          <path d="M6 3h9l5 5v13H6V3z" />
          <path d="M15 3v5h5" />
        </svg>
      )
    case 'emergency':
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
          <path d="M12 3L2 20h20L12 3z" />
          <path d="M12 9v5" />
          <path d="M12 17h.01" />
        </svg>
      )
    case 'family':
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
          <path d="M12 2L4 5v6c0 5.25 3.4 9.74 8 11 4.6-1.26 8-5.75 8-11V5l-8-3z" />
          <path d="M9 12l2 2 4-4" />
        </svg>
      )
    default:
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
          <path d="M4 19V9" />
          <path d="M10 19V5" />
          <path d="M16 19v-7" />
          <path d="M22 19V3" />
        </svg>
      )
  }
}

export default function DefenseToolkit({
  language = 'en',
  initialTool = 'hub',
  progress = {},
  leaderboard = [],
  onLabComplete,
  onBack,
}) {
  const isHindi = language === 'hi'
  const t = isHindi ? COPY.hi : COPY.en

  const [activeTool, setActiveTool] = useState(() => normalizeTool(initialTool))

  useEffect(() => {
    setActiveTool(normalizeTool(initialTool))
  }, [initialTool])

  const activeMeta = ALL_TOOLS.find((tool) => tool.id === activeTool) || null
  const normalizedInitial = normalizeTool(initialTool)

  function handleModuleBack() {
    if (activeTool === normalizedInitial && normalizedInitial !== 'hub' && typeof onBack === 'function') {
      onBack()
    } else {
      setActiveTool('hub')
    }
  }

  function renderActiveModule() {
    switch (activeTool) {
      case 'xray':
        return <ScamXRay language={language} onBack={handleModuleBack} />
      case 'portal':
        return <PortalVerifier language={language} onBack={handleModuleBack} />
      case 'upi':
        return (
          <UpiSandbox
            language={language}
            onComplete={(result) => onLabComplete?.('upi', result)}
            onBack={handleModuleBack}
          />
        )
      case 'apk':
        return (
          <ApkTrapLab
            language={language}
            onComplete={(result) => onLabComplete?.('apk', result)}
            onBack={handleModuleBack}
          />
        )
      case 'emergency':
        return <EmergencyKit language={language} onBack={handleModuleBack} />
      case 'family':
        return <FamilyShield language={language} onBack={handleModuleBack} />
      case 'radar':
        return (
          <GovRadar
            language={language}
            progress={progress}
            leaderboard={leaderboard}
            onBack={handleModuleBack}
          />
        )
      default:
        return null
    }
  }

  return (
    <div className="dtk-shell">
      <style>{`
        .dtk-shell {
          width: 100%;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .dtk-topbar {
          width: 100%;
          max-width: 1080px;
          margin: 12px auto 0;
          padding: 0 16px;
        }
        .dtk-topbar-inner {
          background: var(--surface, #ffffff);
          border: 3px solid var(--ink, #111111);
          box-shadow: 5px 5px 0 var(--ink, #111111);
          padding: 12px 14px;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .dtk-topbar-row {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
        }
        .dtk-breadcrumb {
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.4px;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          flex-wrap: wrap;
        }
        .dtk-pills {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          align-items: center;
          padding-top: 8px;
          border-top: 2px solid var(--ink, #111111);
        }
        .dtk-pill {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          border: 2px solid var(--ink, #111111);
          background: var(--surface-low, #f2ede0);
          color: var(--ink, #111111);
          font-family: var(--font-mono, 'Space Mono', monospace);
          font-size: 11px;
          font-weight: 700;
          padding: 6px 10px;
          cursor: pointer;
          transition: background-color 110ms ease;
        }
        .dtk-pill:hover {
          background: var(--yellow, #facc15);
        }
        .dtk-pill.is-active {
          background: var(--ink, #111111);
          color: #facc15;
        }
        .dtk-pill:focus-visible {
          outline: 3px solid var(--primary, #2563eb);
          outline-offset: 2px;
        }
        .dtk-hub {
          width: 100%;
          max-width: 1080px;
          margin: 0 auto 24px;
          padding: 0 16px;
          display: flex;
          flex-direction: column;
          gap: 20px;
        }
        .dtk-hero {
          background: var(--surface, #ffffff);
          border: 3px solid var(--ink, #111111);
          box-shadow: 6px 6px 0 var(--ink, #111111);
          padding: 22px;
        }
        .dtk-title {
          margin: 10px 0 0;
          font-family: var(--font-display, 'Barlow Condensed', sans-serif);
          font-weight: 800;
          font-size: 34px;
          line-height: 1.06;
          text-transform: uppercase;
        }
        .dtk-subtitle {
          margin: 8px 0 0;
          font-size: 13px;
          line-height: 1.55;
          color: var(--ink-muted, #333333);
          max-width: 72ch;
        }
        .dtk-groups {
          display: grid;
          grid-template-columns: 1fr;
          gap: 18px;
        }
        .dtk-group-card {
          background: var(--surface, #ffffff);
          border: 3px solid var(--ink, #111111);
          box-shadow: 6px 6px 0 var(--ink, #111111);
          padding: 18px;
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        .dtk-tool-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 12px;
        }
        .dtk-tool-btn {
          text-align: left;
          border: 3px solid var(--ink, #111111);
          box-shadow: 4px 4px 0 var(--ink, #111111);
          background: var(--surface-low, #f2ede0);
          color: var(--ink, #111111);
          padding: 16px;
          cursor: pointer;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          gap: 10px;
          font-family: var(--font-mono, 'Space Mono', monospace);
          transition: transform 80ms ease, box-shadow 80ms ease, background-color 120ms ease;
        }
        .dtk-tool-btn:hover {
          background: #fffbeb;
          transform: translate(2px, 2px);
          box-shadow: 2px 2px 0 var(--ink, #111111);
        }
        .dtk-tool-btn:focus-visible {
          outline: 3px solid var(--primary, #2563eb);
          outline-offset: 2px;
        }
        @media (min-width: 680px) {
          .dtk-title {
            font-size: 40px;
          }
          .dtk-tool-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }
        @media (min-width: 980px) {
          .dtk-groups {
            grid-template-columns: 1fr 1fr;
          }
        }
        @media print {
          .dtk-topbar {
            display: none !important;
          }
        }
      `}</style>

      {/* Quick-Switch Top Bar */}
      <nav className="dtk-topbar" aria-label={t.breadcrumbRoot}>
        <div className="dtk-topbar-inner">
          <div className="dtk-topbar-row">
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px' }}>
              <button
                type="button"
                className="brutal-btn btn-surface"
                onClick={() => onBack?.()}
                style={{ padding: '8px 12px', fontSize: '12px' }}
              >
                <ArrowLeftIcon />
                <span>{t.backMain}</span>
              </button>
              <div className="dtk-breadcrumb">
                <button
                  type="button"
                  onClick={() => setActiveTool('hub')}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    fontFamily: 'inherit',
                    fontWeight: 700,
                    fontSize: '12px',
                    color: activeTool === 'hub' ? '#111111' : '#2563eb',
                    textDecoration: activeTool === 'hub' ? 'none' : 'underline',
                    cursor: 'pointer',
                  }}
                >
                  {t.breadcrumbRoot}
                </button>
                {activeMeta && (
                  <>
                    <span>/</span>
                    <span>{isHindi ? activeMeta.titleHi : activeMeta.titleEn}</span>
                  </>
                )}
              </div>
            </div>
            <span className="badge badge-yellow">{t.suiteBadge}</span>
          </div>

          <div className="dtk-pills" role="tablist" aria-label={t.quickSwitch}>
            <button
              type="button"
              role="tab"
              aria-selected={activeTool === 'hub'}
              className={`dtk-pill${activeTool === 'hub' ? ' is-active' : ''}`}
              onClick={() => setActiveTool('hub')}
            >
              <GridIcon />
              <span>{t.suiteHub}</span>
            </button>
            {ALL_TOOLS.map((tool) => {
              const active = activeTool === tool.id
              return (
                <button
                  key={tool.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`dtk-pill${active ? ' is-active' : ''}`}
                  onClick={() => setActiveTool(tool.id)}
                >
                  <span>{isHindi ? tool.shortHi : tool.shortEn}</span>
                </button>
              )
            })}
          </div>
        </div>
      </nav>

      {/* Launcher Hub or Active Module */}
      {activeTool === 'hub' ? (
        <main className="dtk-hub">
          <header className="dtk-hero">
            <span className="badge badge-primary">{t.suiteBadge}</span>
            <h1 className="dtk-title">{t.title}</h1>
            <p className="dtk-subtitle">{t.subtitle}</p>
          </header>

          <div className="dtk-groups">
            {TOOL_GROUPS.map((group) => (
              <section
                key={group.id}
                className="dtk-group-card"
                style={{
                  gridColumn: group.tools.length === 1 ? '1 / -1' : undefined,
                }}
              >
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px', borderBottom: '3px solid #111111', paddingBottom: '10px' }}>
                  <span
                    style={{
                      fontSize: '11px',
                      fontWeight: 700,
                      letterSpacing: '0.8px',
                      padding: '4px 10px',
                      border: '2px solid #111111',
                      background: group.accentBg,
                      color: group.accentText,
                    }}
                  >
                    {isHindi ? group.badgeHi : group.badgeEn}
                  </span>
                  <h2 className="section-title" style={{ margin: 0, fontSize: '24px' }}>
                    {isHindi ? group.titleHi : group.titleEn}
                  </h2>
                </div>

                <div
                  className="dtk-tool-grid"
                  style={group.tools.length === 1 ? { gridTemplateColumns: '1fr' } : undefined}
                >
                  {group.tools.map((tool) => (
                    <button
                      key={tool.id}
                      type="button"
                      className="dtk-tool-btn"
                      onClick={() => setActiveTool(tool.id)}
                    >
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                          <span
                            style={{
                              width: '38px',
                              height: '38px',
                              border: '3px solid #111111',
                              background: group.accentBg,
                              color: group.accentText,
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0,
                            }}
                          >
                            <ToolGlyph id={tool.id} />
                          </span>
                          <span
                            style={{
                              fontSize: '10px',
                              fontWeight: 700,
                              padding: '3px 8px',
                              border: '2px solid #111111',
                              background: '#ffffff',
                              color: '#111111',
                            }}
                          >
                            {isHindi ? tool.tagHi : tool.tagEn}
                          </span>
                        </div>
                        <strong style={{ fontSize: '15px', lineHeight: 1.3 }}>
                          {isHindi ? tool.titleHi : tool.titleEn}
                        </strong>
                        <span style={{ fontSize: '12px', lineHeight: 1.45, color: 'var(--ink-muted, #333333)' }}>
                          {isHindi ? tool.descHi : tool.descEn}
                        </span>
                      </div>

                      <span style={{ fontSize: '12px', fontWeight: 700, color: '#2563eb' }}>
                        {t.openBtn} →
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </main>
      ) : (
        <main>{renderActiveModule()}</main>
      )}
    </div>
  )
}
