import { useEffect, useMemo, useState } from 'react'
import { fetchScamWave } from '../lib/sajagSync.js'
import { WaveDispatcherDrill } from './labs/GovRadarModes.jsx'
import AdaptiveQuizLab from './shared/AdaptiveQuizLab.jsx'
import { getStrings } from '../lib/i18n.js'

const BASE_CITIZENS = 1240
const BASE_PROTECTED_INR = 4850000 // ₹48.50 Lakh baseline anonymized cohort benchmark

const WEAKNESS_KEYS = ['fear', 'greed', 'urgency', 'authority']

const PILLARS = [
  {
    id: 'digital_arrest',
    en: 'Digital Arrest (Fake CBI/Customs)',
    hi: 'डिजिटल अरेस्ट (नकली CBI/कस्टम्स)',
    shortEn: 'Digital Arrest',
    shortHi: 'डिजिटल अरेस्ट',
    weights: { fear: 0.7, authority: 0.3 },
    advisory: {
      en: 'Priority Drive: Deploy Hindi voice alerts on Digital Arrest & Pension KYC for 60+ citizens.',
      hi: 'प्राथमिक अभियान: 60+ वरिष्ठ नागरिकों के लिए डिजिटल अरेस्ट व पेंशन KYC पर हिंदी वॉइस अलर्ट चलाएं।',
    },
  },
  {
    id: 'fake_itr',
    en: 'Fake ITR Refund Portals',
    hi: 'नकली ITR रिफंड पोर्टल',
    shortEn: 'Fake ITR',
    shortHi: 'नकली ITR',
    weights: { greed: 0.5, authority: 0.5 },
    advisory: {
      en: 'Priority Drive: Push taxpayer reminders that authentic refund portals only end in .gov.in / .nic.in.',
      hi: 'प्राथमिक अभियान: करदाताओं को संदेश दें कि असली रिफंड पोर्टल केवल .gov.in / .nic.in पर ही होते हैं।',
    },
  },
  {
    id: 'lookalike_rti',
    en: 'Lookalike RTI Portals (>₹10 Fee)',
    hi: 'नकली RTI पोर्टल (>₹10 शुल्क)',
    shortEn: 'Lookalike RTI',
    shortHi: 'नकली RTI',
    weights: { authority: 0.6, urgency: 0.4 },
    advisory: {
      en: 'Priority Drive: Broadcast official rule—Central RTI filing costs only ₹10 on rtionline.gov.in (free for BPL).',
      hi: 'प्राथमिक अभियान: जन-जागरूकता फैलाएं कि केंद्रीय RTI शुल्क rtionline.gov.in पर केवल ₹10 है (BPL निःशुल्क)।',
    },
  },
  {
    id: 'apk_malware',
    en: 'WhatsApp .apk Malware',
    hi: 'व्हाट्सएप .apk मालवेयर',
    shortEn: '.apk Malware',
    shortHi: '.apk मालवेयर',
    weights: { urgency: 0.5, fear: 0.5 },
    advisory: {
      en: 'Priority Drive: Run WhatsApp advisories warning against wedding-card & e-Challan .apk files and screen-share apps.',
      hi: 'प्राथमिक अभियान: शादी कार्ड व ई-चालान .apk फाइलों और स्क्रीन-शेयर ऐप से बचाव हेतु व्हाट्सएप चेतावनी जारी करें।',
    },
  },
  {
    id: 'upi_kyc',
    en: 'UPI Collect / Bank KYC',
    hi: 'UPI कलेक्ट / बैंक KYC ठगी',
    shortEn: 'UPI / KYC',
    shortHi: 'UPI / KYC',
    weights: { urgency: 0.6, fear: 0.4 },
    advisory: {
      en: 'Priority Drive: Embed in-app bank banners stating UPI PIN is never entered to receive cashback or refunds.',
      hi: 'प्राथमिक अभियान: बैंक ऐप में स्पष्ट सूचना दिखाएं कि कैशबैक या रिफंड पाने के लिए UPI पिन नहीं लगता।',
    },
  },
  {
    id: 'telegram_jobs',
    en: 'Telegram Task / Job Scams',
    hi: 'टेलीग्राम टास्क / जॉब ठगी',
    shortEn: 'Telegram Jobs',
    shortHi: 'टेलीग्राम जॉब',
    weights: { greed: 0.8, urgency: 0.2 },
    advisory: {
      en: 'Priority Drive: Launch college & youth micro-drills exposing prepaid YouTube-like task groups and fake HR fees.',
      hi: 'प्राथमिक अभियान: कॉलेज व युवाओं के लिए प्रीपेड यूट्यूब-लाइक टास्क व नकली नौकरी फीस पर अभियान चलाएं।',
    },
  },
]

const COHORTS = [
  {
    id: 'all',
    en: 'All India',
    hi: 'संपूर्ण भारत',
    baselines: {
      digital_arrest: 64,
      fake_itr: 49,
      lookalike_rti: 36,
      apk_malware: 54,
      upi_kyc: 71,
      telegram_jobs: 58,
    },
  },
  {
    id: 'senior',
    en: 'Senior Citizens (60+)',
    hi: 'वरिष्ठ नागरिक (60+)',
    baselines: {
      digital_arrest: 82,
      fake_itr: 44,
      lookalike_rti: 31,
      apk_malware: 66,
      upi_kyc: 74,
      telegram_jobs: 22,
    },
  },
  {
    id: 'civic',
    en: 'Taxpayers (ITR/RTI)',
    hi: 'करदाता (ITR/RTI)',
    baselines: {
      digital_arrest: 52,
      fake_itr: 78,
      lookalike_rti: 69,
      apk_malware: 48,
      upi_kyc: 61,
      telegram_jobs: 34,
    },
  },
  {
    id: 'youth',
    en: 'Youth & Kids (10–22)',
    hi: 'युवा एवं छात्र (10–22)',
    baselines: {
      digital_arrest: 38,
      fake_itr: 27,
      lookalike_rti: 19,
      apk_malware: 49,
      upi_kyc: 68,
      telegram_jobs: 81,
    },
  },
  {
    id: 'shopkeeper',
    en: 'Shopkeepers (UPI)',
    hi: 'दुकानदार (UPI)',
    baselines: {
      digital_arrest: 34,
      fake_itr: 46,
      lookalike_rti: 22,
      apk_malware: 58,
      upi_kyc: 86,
      telegram_jobs: 24,
    },
  },
  {
    id: 'homemaker',
    en: 'Homemakers (Family)',
    hi: 'गृहिणियां (परिवार)',
    baselines: {
      digital_arrest: 72,
      fake_itr: 31,
      lookalike_rti: 25,
      apk_malware: 69,
      upi_kyc: 63,
      telegram_jobs: 64,
    },
  },
]

const COPY = {
  en: {
    back: 'Back',
    privacyBadge: 'DPDP-Aligned • Zero PII • Aggregated Citizen Telemetry Only',
    title: 'Bharat Vulnerability Radar',
    subtitle: 'Anonymized Threat Intel — Behavioral susceptibility across Indian fraud pillars for I4C, MeitY, State Cyber Police, and banks.',
    kpiTrained: 'Citizens Trained',
    kpiTrainedSub: 'cohort baseline + live sessions',
    kpiProtected: 'Virtual Money Protected',
    kpiProtectedSub: 'simulated losses prevented',
    kpiTopThreat: 'Top Active Threat Pillar',
    kpiAvgIq: 'Average Cyber IQ',
    kpiAvgIqSub: 'aggregated score index',
    filterLabel: 'Cohort Filter',
    matrixTitle: 'Fraud Pillar Susceptibility Matrix',
    matrixNote: 'Baseline Indian threat index blended live with anonymized gameplay weakness triggers.',
    radarLabel: '6-Pillar Threat Polygon',
    liveTag: 'live',
    riskCritical: 'CRITICAL',
    riskHigh: 'HIGH',
    riskModerate: 'MODERATE',
    riskWatch: 'WATCH',
    weaknessStripTitle: 'Live Trigger Signals Blended',
    advisoryLabel: 'ACTIONABLE GOV / BANK ADVISORY',
    helplineLabel: 'OFFICIAL CITIZEN RESCUE CHANNELS:',
    helplineText: '1930 • cybercrime.gov.in • Sanchar Saathi (Chakshu)',
  },
  hi: {
    back: 'वापस',
    privacyBadge: 'DPDP-अनुरूप • शून्य व्यक्तिगत डेटा (Zero PII) • केवल सामूहिक नागरिक विश्लेषण',
    title: 'भारत साइबर जोखिम रडार',
    subtitle: 'अनाम थ्रेट इंटेल — I4C, MeitY, राज्य साइबर पुलिस और बैंकों के लिए प्रमुख भारतीय ठगी प्रकारों पर जोखिम विश्लेषण।',
    kpiTrained: 'प्रशिक्षित नागरिक',
    kpiTrainedSub: 'आधार डेटा + लाइव सत्र',
    kpiProtected: 'बचाई गई काल्पनिक राशि',
    kpiProtectedSub: 'रोका गया संभावित नुकसान',
    kpiTopThreat: 'प्रमुख सक्रिय खतरा',
    kpiAvgIq: 'औसत साइबर IQ',
    kpiAvgIqSub: 'सामूहिक सुरक्षा स्कोर',
    filterLabel: 'आयु / नागरिक वर्ग',
    matrixTitle: 'ठगी प्रकार जोखिम मैट्रिक्स',
    matrixNote: 'भारतीय आधार जोखिम सूचकांक और लाइव अभ्यास में आई कमजोरियों का संयुक्त विश्लेषण।',
    radarLabel: '6-स्तंभ जोखिम चित्र',
    liveTag: 'लाइव',
    riskCritical: 'अति गंभीर',
    riskHigh: 'उच्च',
    riskModerate: 'मध्यम',
    riskWatch: 'निगरानी',
    weaknessStripTitle: 'शामिल लाइव कमजोरी संकेत',
    advisoryLabel: 'सरकारी / बैंक हेतु कार्रवाई सलाह',
    helplineLabel: 'आधिकारिक सहायता चैनल:',
    helplineText: '1930 • cybercrime.gov.in • संचार साथी (चक्षु)',
  },
}

const WEAKNESS_LABELS = {
  fear: { en: 'Fear', hi: 'डर' },
  greed: { en: 'Greed', hi: 'लालच' },
  urgency: { en: 'Urgency', hi: 'जल्दबाजी' },
  authority: { en: 'Authority', hi: 'अधिकारी प्रभाव' },
}

function toSafeNumber(value, fallback = 0) {
  const num = Number(value)
  return Number.isFinite(num) ? num : fallback
}

function formatINRCompact(amount, isHindi) {
  const safe = Math.max(0, toSafeNumber(amount, 0))
  if (safe >= 10000000) {
    const val = (safe / 10000000).toFixed(2)
    return isHindi ? `₹${val} करोड़` : `₹${val} Cr`
  }
  if (safe >= 100000) {
    const val = (safe / 100000).toFixed(2)
    return isHindi ? `₹${val} लाख` : `₹${val} L`
  }
  return `₹${Math.round(safe).toLocaleString('en-IN')}`
}

function getRiskMeta(score, t) {
  if (score >= 75) return { color: '#dc2626', text: '#ffffff', tag: t.riskCritical, badgeBg: '#fee2e2', badgeText: '#7f1d1d' }
  if (score >= 55) return { color: '#ea580c', text: '#ffffff', tag: t.riskHigh, badgeBg: '#ffedd5', badgeText: '#7c2d12' }
  if (score >= 35) return { color: '#facc15', text: '#111111', tag: t.riskModerate, badgeBg: '#FACC15', badgeText: '#111111' }
  return { color: '#1D4ED8', text: '#ffffff', tag: t.riskWatch, badgeBg: '#FACC15', badgeText: '#111111' }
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

function AlertIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true">
      <path d="M12 3L2 20h20L12 3z" />
      <path d="M12 9v5" />
      <path d="M12 17h.01" />
    </svg>
  )
}

function RadarSvg({ rows, isHindi }) {
  const size = 250
  const cx = size / 2
  const cy = size / 2
  const radius = 80
  const ordered = PILLARS.map((p) => rows.find((r) => r.id === p.id) || { id: p.id, score: 0, shortEn: p.shortEn, shortHi: p.shortHi })

  const pointAt = (index, ratio) => {
    const angle = (Math.PI * 2 * index) / ordered.length - Math.PI / 2
    return {
      x: cx + Math.cos(angle) * radius * ratio,
      y: cy + Math.sin(angle) * radius * ratio,
    }
  }

  const ringPoints = (ratio) =>
    ordered.map((_, i) => {
      const pt = pointAt(i, ratio)
      return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`
    }).join(' ')

  const dataPoints = ordered
    .map((row, i) => {
      const pt = pointAt(i, Math.min(1, Math.max(0.08, row.score / 100)))
      return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`
    })
    .join(' ')

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      role="img"
      aria-label={isHindi ? '6-स्तंभ साइबर जोखिम रडार चार्ट' : '6-pillar cyber vulnerability radar chart'}
      style={{ width: '100%', maxWidth: '280px', height: 'auto', display: 'block', margin: '0 auto' }}
    >
      {[0.25, 0.5, 0.75, 1].map((r) => (
        <polygon key={r} points={ringPoints(r)} fill={r === 1 ? '#f2ede0' : 'none'} stroke="#111111" strokeWidth={r === 1 ? '2' : '1'} strokeDasharray={r === 1 ? 'none' : '3 3'} />
      ))}
      {ordered.map((_, i) => {
        const outer = pointAt(i, 1)
        return <line key={i} x1={cx} y1={cy} x2={outer.x} y2={outer.y} stroke="#111111" strokeWidth="1" opacity="0.4" />
      })}
      <polygon points={dataPoints} fill="rgba(220, 38, 38, 0.28)" stroke="#dc2626" strokeWidth="2.5" />
      {ordered.map((row, i) => {
        const pt = pointAt(i, Math.min(1, Math.max(0.08, row.score / 100)))
        const labelPt = pointAt(i, 1.24)
        const anchor = labelPt.x < cx - 8 ? 'end' : labelPt.x > cx + 8 ? 'start' : 'middle'
        return (
          <g key={row.id}>
            <circle cx={pt.x} cy={pt.y} r="4" fill="#dc2626" stroke="#111111" strokeWidth="1.5" />
            <text
              x={labelPt.x}
              y={labelPt.y}
              textAnchor={anchor}
              dominantBaseline="middle"
              fontSize="9.5"
              fontWeight="700"
              fill="#111111"
              style={{ fontFamily: 'var(--font-mono)' }}
            >
              {isHindi ? row.shortHi : row.shortEn}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

export default function GovRadar({ language = 'en', progress = {}, leaderboard = [], onBack }) {
  const isHindi = language === 'hi'
  const t = isHindi ? COPY.hi : COPY.en
  const [radarMode, setRadarMode] = useState('intel') // intel | drill
  const [selectedCohort, setSelectedCohort] = useState('all')
  const [scamWave, setScamWave] = useState(null)

  useEffect(() => {
    let cancelled = false
    fetchScamWave().then((wave) => {
      if (!cancelled && wave?.active) setScamWave(wave)
    })
    return () => {
      cancelled = true
    }
  }, [])

  const safeProgress = progress && typeof progress === 'object' ? progress : {}
  const safeLeaderboard = Array.isArray(leaderboard) ? leaderboard : []

  const userWeaknesses = useMemo(() => {
    const raw = safeProgress.weaknesses && typeof safeProgress.weaknesses === 'object' ? safeProgress.weaknesses : {}
    return {
      fear: Math.max(0, toSafeNumber(raw.fear, 0)),
      greed: Math.max(0, toSafeNumber(raw.greed, 0)),
      urgency: Math.max(0, toSafeNumber(raw.urgency, 0)),
      authority: Math.max(0, toSafeNumber(raw.authority, 0)),
    }
  }, [safeProgress.weaknesses])

  const leaderboardWeaknesses = useMemo(() => {
    const counts = { fear: 0, greed: 0, urgency: 0, authority: 0 }
    for (const row of safeLeaderboard) {
      const w = typeof row?.top_weakness === 'string' ? row.top_weakness.trim().toLowerCase() : ''
      if (w in counts) counts[w] += 1
    }
    return counts
  }, [safeLeaderboard])

  const kpis = useMemo(() => {
    const userSaved = Math.max(0, toSafeNumber(safeProgress.totalSaved, 0))
    const userIq = Math.max(0, toSafeNumber(safeProgress.cyberIQ, 100))

    let lbSaved = 0
    const iqValues = []

    for (const row of safeLeaderboard) {
      if (!row || typeof row !== 'object') continue
      const saved = row.wallet_saved ?? row.totalSaved ?? row.moneySaved ?? row.saved ?? 0
      lbSaved += Math.max(0, toSafeNumber(saved, 0))

      const iq = row.cyber_iq ?? row.cyberIQ ?? row.score
      if (iq !== null && iq !== undefined && Number.isFinite(Number(iq))) {
        iqValues.push(Math.max(0, Number(iq)))
      }
    }

    iqValues.push(userIq)
    const avgIq = Math.round(iqValues.reduce((sum, n) => sum + n, 0) / iqValues.length)
    const trainedCount = BASE_CITIZENS + safeLeaderboard.length + (userSaved > 0 || userIq !== 100 ? 1 : 0)

    return {
      trainedCount,
      liveCount: safeLeaderboard.length,
      protectedInr: BASE_PROTECTED_INR + lbSaved + userSaved,
      avgIq,
    }
  }, [safeLeaderboard, safeProgress.totalSaved, safeProgress.cyberIQ])

  const cohort = COHORTS.find((c) => c.id === selectedCohort) || COHORTS[0]

  const matrixRows = useMemo(() => {
    return PILLARS.map((pillar) => {
      const base = cohort.baselines[pillar.id] ?? 40
      let userSignal = 0
      let lbSignal = 0

      for (const [key, weight] of Object.entries(pillar.weights)) {
        userSignal += (userWeaknesses[key] || 0) * weight
        lbSignal += (leaderboardWeaknesses[key] || 0) * weight
      }

      const waveBoost =
        scamWave?.active && Array.isArray(scamWave.affectedPillars) && scamWave.affectedPillars.includes(pillar.id)
          ? 12
          : 0
      const liveBoost = Math.min(20, Math.round(userSignal * 4.5 + lbSignal * 1.5) + waveBoost)
      const score = Math.min(97, Math.max(8, base + liveBoost))

      return {
        ...pillar,
        base,
        liveBoost,
        score,
      }
    }).sort((a, b) => b.score - a.score)
  }, [cohort, userWeaknesses, leaderboardWeaknesses, scamWave])

  const topPillar = matrixRows[0] || PILLARS[0]
  const totalUserTriggers = WEAKNESS_KEYS.reduce((sum, k) => sum + userWeaknesses[k], 0)

  return (
    <section className="gov-radar-wrap" aria-label={t.title}>
      <style>{`
        .gov-radar-wrap {
          width: 100%;
          max-width: 1080px;
          margin: 0 auto;
          padding: 16px;
          display: flex;
          flex-direction: column;
          gap: 20px;
        }
        .gov-radar-card {
          background: var(--surface, #ffffff);
          border: 3px solid var(--ink, #111111);
          box-shadow: 6px 6px 0 var(--ink, #111111);
          padding: 20px;
        }
        .gov-radar-header-top {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 14px;
        }
        .gov-radar-title {
          margin: 0;
          font-family: var(--font-display, 'Barlow Condensed', sans-serif);
          font-weight: 800;
          font-size: 32px;
          line-height: 1.08;
          text-transform: uppercase;
          letter-spacing: -0.3px;
        }
        .gov-radar-subtitle {
          margin: 8px 0 0;
          font-size: 13px;
          line-height: 1.55;
          color: var(--ink-muted, #333333);
          max-width: 72ch;
        }
        .gov-radar-kpis {
          display: grid;
          grid-template-columns: 1fr;
          gap: 14px;
        }
        .gov-radar-kpi {
          background: var(--surface, #ffffff);
          border: 3px solid var(--ink, #111111);
          box-shadow: 4px 4px 0 var(--ink, #111111);
          padding: 16px;
          display: flex;
          flex-direction: column;
          gap: 4px;
          font-variant-numeric: tabular-nums;
        }
        .gov-radar-kpi-label {
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.7px;
          text-transform: uppercase;
          color: var(--ink-muted, #333333);
        }
        .gov-radar-kpi-value {
          font-family: var(--font-display, 'Barlow Condensed', sans-serif);
          font-weight: 800;
          font-size: 30px;
          line-height: 1.1;
          color: var(--ink, #111111);
        }
        .gov-radar-kpi-sub {
          font-size: 11px;
          color: var(--ink-muted, #333333);
        }
        .gov-radar-tabs {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-top: 12px;
        }
        .gov-radar-tab {
          border: 3px solid var(--ink, #111111);
          background: var(--surface-low, #f2ede0);
          color: var(--ink, #111111);
          font-family: var(--font-mono, 'Space Mono', monospace);
          font-size: 12px;
          font-weight: 700;
          padding: 9px 14px;
          cursor: pointer;
          transition: transform 80ms ease, background-color 120ms ease;
        }
        .gov-radar-tab:hover {
          background: var(--yellow, #facc15);
        }
        .gov-radar-tab.is-active {
          background: var(--ink, #111111);
          color: #faf7f0;
          box-shadow: 3px 3px 0 var(--yellow, #facc15);
        }
        .gov-radar-tab:focus-visible {
          outline: 3px solid var(--primary, #1D4ED8);
          outline-offset: 2px;
        }
        .gov-radar-body-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 24px;
          margin-top: 20px;
          align-items: start;
        }
        .gov-radar-bars {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        .gov-radar-bar-row {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .gov-radar-bar-meta {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          font-size: 12px;
          font-weight: 700;
        }
        .gov-radar-track {
          position: relative;
          width: 100%;
          height: 22px;
          background: var(--surface-low, #f2ede0);
          border: 3px solid var(--ink, #111111);
          overflow: hidden;
        }
        .gov-radar-fill {
          height: 100%;
          transition: width 320ms ease-out;
          border-right: 2px solid var(--ink, #111111);
        }
        .gov-radar-ticks {
          position: absolute;
          inset: 0;
          pointer-events: none;
          display: grid;
          grid-template-columns: repeat(4, 1fr);
        }
        .gov-radar-ticks span {
          border-right: 1px dashed rgba(17, 17, 17, 0.25);
        }
        .gov-radar-ticks span:last-child {
          border-right: none;
        }
        .gov-radar-svg-panel {
          border: 3px solid var(--ink, #111111);
          background: var(--surface-low, #f2ede0);
          padding: 16px;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .gov-radar-advisory {
          background: var(--yellow, #facc15);
          border: 3px solid var(--ink, #111111);
          box-shadow: 6px 6px 0 var(--ink, #111111);
          padding: 16px 20px;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .gov-radar-helpline {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          padding-top: 10px;
          border-top: 2px solid var(--ink, #111111);
          font-size: 12px;
          font-weight: 700;
        }
        @media (min-width: 640px) {
          .gov-radar-kpis {
            grid-template-columns: repeat(2, 1fr);
          }
          .gov-radar-title {
            font-size: 38px;
          }
        }
        @media (min-width: 960px) {
          .gov-radar-kpis {
            grid-template-columns: repeat(4, 1fr);
          }
          .gov-radar-body-grid {
            grid-template-columns: 1.55fr 1fr;
          }
        }
      `}</style>

      {/* 1. Privacy & Compliance Header */}
      {scamWave?.active && (
        <div
          role="alert"
          style={{
            border: '3px solid #111111',
            boxShadow: '6px 6px 0 #111111',
            background: '#dc2626',
            color: '#ffffff',
            padding: '14px 18px',
            fontWeight: 700,
            fontSize: '13px',
          }}
        >
          🚨 {scamWave.headline || `ACTIVE SCAM WAVE: ${scamWave.label}`}
        </div>
      )}

      <header className="gov-radar-card">
        <div className="gov-radar-header-top">
          <span className="badge badge-safe" style={{ whiteSpace: 'normal' }}>
            <ShieldIcon />
            <span>{t.privacyBadge}</span>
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
        <h2 className="gov-radar-title">{t.title}</h2>
        <p className="gov-radar-subtitle">{t.subtitle}</p>
      </header>

      <div role="tablist" aria-label="Gov Radar modes" style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
        {[
          ['intel', isHindi ? 'लाइव थ्रेट फीड व रडार' : 'Live Threat Feed & Radar'],
          ['drill', isHindi ? '60s वेव डिस्पैचर ड्रिल' : '60s Wave Dispatcher Drill'],
          ['adaptive', getStrings(language).adaptiveQuizTab],
        ].map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={radarMode === key}
            className={`brutal-btn ${radarMode === key ? 'btn-primary' : 'btn-surface'}`}
            onClick={() => setRadarMode(key)}
            style={{ padding: '9px 13px', fontSize: '12px', flex: '1 1 140px' }}
          >
            {label}
          </button>
        ))}
      </div>

      {radarMode === 'drill' && <WaveDispatcherDrill language={language} />}
      {radarMode === 'adaptive' && <AdaptiveQuizLab siteContext="radar" language={language} />}

      {radarMode === 'intel' && (
      <>
      {/* 2. Live KPI Summary Row */}
      <div className="gov-radar-kpis">
        <div className="gov-radar-kpi" style={{ background: 'var(--surface, #ffffff)' }}>
          <span className="gov-radar-kpi-label">{t.kpiTrained}</span>
          <span className="gov-radar-kpi-value">{kpis.trainedCount.toLocaleString('en-IN')}</span>
          <span className="gov-radar-kpi-sub">
            {BASE_CITIZENS.toLocaleString('en-IN')} + {kpis.liveCount} {t.kpiTrainedSub}
          </span>
        </div>

        <div className="gov-radar-kpi" style={{ background: 'var(--safe-container, #dcfce7)' }}>
          <span className="gov-radar-kpi-label" style={{ color: 'var(--safe-on-container, #14532d)' }}>
            {t.kpiProtected}
          </span>
          <span className="gov-radar-kpi-value" style={{ color: 'var(--safe-on-container, #14532d)' }}>
            {formatINRCompact(kpis.protectedInr, isHindi)}
          </span>
          <span className="gov-radar-kpi-sub" style={{ color: 'var(--safe-on-container, #14532d)' }}>
            {t.kpiProtectedSub}
          </span>
        </div>

        <div className="gov-radar-kpi" style={{ background: 'var(--danger-container, #fee2e2)' }}>
          <span className="gov-radar-kpi-label" style={{ color: 'var(--danger-on-container, #7f1d1d)' }}>
            {t.kpiTopThreat}
          </span>
          <span className="gov-radar-kpi-value" style={{ color: 'var(--danger-on-container, #7f1d1d)', fontSize: '24px' }}>
            {isHindi ? topPillar.shortHi : topPillar.shortEn}
          </span>
          <span className="gov-radar-kpi-sub" style={{ color: 'var(--danger-on-container, #7f1d1d)' }}>
            {topPillar.score}% • {isHindi ? cohort.hi : cohort.en}
          </span>
        </div>

        <div className="gov-radar-kpi" style={{ background: 'var(--primary-container, #FACC15)' }}>
          <span className="gov-radar-kpi-label" style={{ color: 'var(--primary-on-container, #111111)' }}>
            {t.kpiAvgIq}
          </span>
          <span className="gov-radar-kpi-value" style={{ color: 'var(--primary-on-container, #111111)' }}>
            {kpis.avgIq}
          </span>
          <span className="gov-radar-kpi-sub" style={{ color: 'var(--primary-on-container, #111111)' }}>
            {t.kpiAvgIqSub}
          </span>
        </div>
      </div>

      {/* 3. Age-Group vs. Fraud Pillar Vulnerability Matrix */}
      <section className="gov-radar-card">
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
          <div>
            <h3 className="section-title" style={{ margin: 0, fontSize: '24px' }}>
              {t.matrixTitle}
            </h3>
            <p className="gov-radar-subtitle" style={{ marginTop: '4px' }}>
              {t.matrixNote}
            </p>
          </div>
          <span className="badge badge-yellow">{isHindi ? cohort.hi : cohort.en}</span>
        </div>

        <div className="gov-radar-tabs" role="tablist" aria-label={t.filterLabel}>
          {COHORTS.map((tab) => {
            const active = tab.id === selectedCohort
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                className={`gov-radar-tab${active ? ' is-active' : ''}`}
                onClick={() => setSelectedCohort(tab.id)}
              >
                {isHindi ? tab.hi : tab.en}
              </button>
            )
          })}
        </div>

        <div className="gov-radar-body-grid">
          <div className="gov-radar-bars">
            {matrixRows.map((row) => {
              const meta = getRiskMeta(row.score, t)
              return (
                <div key={row.id} className="gov-radar-bar-row">
                  <div className="gov-radar-bar-meta">
                    <span>{isHindi ? row.hi : row.en}</span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontVariantNumeric: 'tabular-nums' }}>
                      {row.liveBoost > 0 && (
                        <span
                          style={{
                            fontSize: '10px',
                            padding: '2px 6px',
                            border: '2px solid #111111',
                            background: '#FACC15',
                            color: '#111111',
                          }}
                        >
                          +{row.liveBoost}% {t.liveTag}
                        </span>
                      )}
                      <span
                        style={{
                          fontSize: '10px',
                          padding: '2px 6px',
                          border: '2px solid #111111',
                          background: meta.badgeBg,
                          color: meta.badgeText,
                        }}
                      >
                        {meta.tag}
                      </span>
                      <span style={{ minWidth: '38px', textAlign: 'right' }}>{row.score}%</span>
                    </span>
                  </div>
                  <div className="gov-radar-track" role="progressbar" aria-valuenow={row.score} aria-valuemin={0} aria-valuemax={100} aria-label={isHindi ? row.hi : row.en}>
                    <div
                      className="gov-radar-fill"
                      style={{
                        width: `${row.score}%`,
                        background: meta.color,
                      }}
                    />
                    <div className="gov-radar-ticks" aria-hidden="true">
                      <span />
                      <span />
                      <span />
                      <span />
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          <div className="gov-radar-svg-panel">
            <span style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.8px', textTransform: 'uppercase' }}>
              {t.radarLabel}
            </span>
            <RadarSvg rows={matrixRows} isHindi={isHindi} />
            <div style={{ borderTop: '2px solid #111111', paddingTop: '10px' }}>
              <div style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.7px', textTransform: 'uppercase', marginBottom: '6px' }}>
                {t.weaknessStripTitle} ({totalUserTriggers})
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {WEAKNESS_KEYS.map((key) => (
                  <span
                    key={key}
                    style={{
                      fontSize: '11px',
                      fontWeight: 700,
                      padding: '3px 8px',
                      border: '2px solid #111111',
                      background: userWeaknesses[key] > 0 ? '#fee2e2' : '#ffffff',
                      color: '#111111',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {isHindi ? WEAKNESS_LABELS[key].hi : WEAKNESS_LABELS[key].en}: {userWeaknesses[key]}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Actionable Gov/Bank Advisory Strip */}
      <aside className="gov-radar-advisory" role="status">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11px', fontWeight: 700, letterSpacing: '0.9px' }}>
          <AlertIcon />
          <span>{t.advisoryLabel}</span>
        </div>
        <p style={{ margin: 0, fontSize: '14px', lineHeight: 1.5, fontWeight: 700 }}>
          {isHindi ? topPillar.advisory.hi : topPillar.advisory.en}
        </p>
        <div className="gov-radar-helpline">
          <span>{t.helplineLabel}</span>
          <span
            style={{
              background: '#111111',
              color: '#facc15',
              padding: '4px 10px',
              border: '2px solid #111111',
            }}
          >
            {t.helplineText}
          </span>
        </div>
      </aside>
      </>
      )}
    </section>
  )
}
