import { useEffect, useMemo, useRef, useState } from 'react'
import { analyzeSuspiciousMessage } from '../services/aiChat.js'
import { detectRedFlagsLocal, sanitizeAndDefang } from '../services/safety.js'
import { XRaySpeedTriage, downloadWhatsAppWarningCard } from './labs/ScamXRayModes.jsx'
import AdaptiveQuizLab from './shared/AdaptiveQuizLab.jsx'
import { getStrings } from '../lib/i18n.js'

const DEMO_SAMPLES = [
  {
    id: 'itr',
    en: 'Fake ITR Refund',
    hi: 'नकली ITR रिफंड',
    sender: 'ITR-REFUND-DESK',
    message:
      'Urgent: Your Income Tax Refund of ₹18,450 is approved! Call 9000000000 or claim within 24 hours at https://itr-refund-claim.example. Verify OTP is 123456 to credit instantly.',
  },
  {
    id: 'rti',
    en: 'Fake ₹500 RTI Portal',
    hi: 'नकली ₹500 RTI पोर्टल',
    sender: 'RTI-EXPRESS',
    message:
      'File your Central RTI application online in 2 minutes at https://rti-express-desk.example! Priority processing fee: ₹500. Pay today to avoid rejection.',
  },
  {
    id: 'apk',
    en: 'WhatsApp Challan.apk',
    hi: 'व्हाट्सएप Challan.apk',
    sender: '+00 00000 00000',
    message:
      'Traffic Dept Notice: Red-light violation fine pending. Open RTO_EChallan.apk immediately on WhatsApp to view photo and receipt before court action.',
  },
  {
    id: 'arrest',
    en: 'Digital Arrest Call',
    hi: 'डिजिटल अरेस्ट कॉल',
    sender: 'CBI-CUSTOMS-CELL',
    message:
      'This is CBI & Customs. An illegal parcel with drugs is linked to your Aadhaar 1234 5678 9012. You are under Digital Arrest—stay on video call and do not disconnect!',
  },
  {
    id: 'kyc',
    en: 'UPI KYC Block',
    hi: 'UPI KYC ब्लॉक',
    sender: 'VM-BNKALRT',
    message:
      'Dear Customer, your UPI & NetBanking will be suspended tonight at 9 PM. Update PAN/KYC now at https://upi-kyc-verify.example and enter OTP to avoid penalty.',
  },
  {
    id: 'task',
    en: 'Part-Time Task Scam',
    hi: 'पार्ट-टाइम टास्क ठगी',
    sender: 'HR-TELEGRAM-DESK',
    message:
      'Work from home! Earn ₹3,500–₹8,000 daily by liking YouTube videos. Pay ₹1,000 prepaid VIP registration deposit on quick-task.example to unlock payouts.',
  },
]

const COPY = {
  en: {
    back: 'Back',
    privacyHeader: 'DPDP-Aligned • Zero-PII Redaction • Local Defanging',
    title: 'Scam X-Ray & 1930 Rescue Desk',
    subtitle:
      'Inspect suspicious SMS, WhatsApp messages, fake ITR/RTI links, or Digital Arrest threats before clicking. Personal data is redacted in your browser.',
    samplesLabel: '1-Click Live Demo Samples',
    senderLabel: 'Sender Name / Number (Optional)',
    senderPlaceholder: 'e.g. +00 00000 00000 or VM-ALERT',
    inputLabel: 'Suspicious Message or Link',
    inputPlaceholder: 'Paste any SMS, WhatsApp text, email, or link here to run a forensic X-Ray...',
    uploadLabel: 'Attach Local Screenshot (Optional)',
    uploadBadge: '100% Local Browser Preview — Never Uploaded',
    uploadHint: 'Choose an image screenshot strictly for side-by-side reference while reading your report.',
    uploadBtn: 'Choose Screenshot',
    removeBtn: 'Remove',
    analyzeBtn: 'Run Forensic X-Ray',
    analyzingBtn: 'Scanning...',
    clearBtn: 'Clear',
    emptyError: 'Please paste a message or pick a demo sample first.',
    reportTitle: 'Forensic X-Ray Report',
    verdictCritical: 'CRITICAL SCAM',
    verdictHigh: 'HIGH RISK',
    verdictSafe: 'LIKELY SAFE',
    riskOutOf: 'Risk Score',
    pillarLabel: 'Triggered Fraud Pillar',
    ruleLabel: 'Official Indian Rule Violated',
    noRuleText: 'No official Indian rule violation detected. Still verify unexpected senders independently.',
    flagsTitle: 'Detected Signals & Red Flags',
    noFlagsText: 'No red flags triggered by the local scanner. Stay cautious if money, links, or OTPs appear later.',
    sanitizedTitle: 'Zero-PII Sanitized & Defanged Preview',
    redactionCount: 'redaction(s) applied locally',
    noRedactions: 'No sensitive PII or raw URLs needed redaction.',
    draftTitle: '1-Tap 1930 / cybercrime.gov.in Complaint Draft',
    draftHint: 'Review the redacted incident summary below before copying and filing on the official portal.',
    copyBtn: 'Copy 1930 Report Draft',
    copiedBtn: 'Copied!',
    rescueTitle: 'Official Cybercrime Rescue Channels',
    helplineLabel: 'National Helpline',
    portalLabel: 'Report Online',
    chakshuLabel: 'Suspected Fraud Calls/SMS',
  },
  hi: {
    back: 'वापस',
    privacyHeader: 'DPDP-अनुरूप • शून्य व्यक्तिगत डेटा (Zero-PII) • लोकल सुरक्षा',
    title: 'स्कैम एक्स-रे और 1930 सहायता डेस्क',
    subtitle:
      'क्लिक करने से पहले संदिग्ध SMS, WhatsApp संदेश, नकली ITR/RTI लिंक या डिजिटल अरेस्ट धमकी की जांच करें। आपका निजी डेटा आपके ब्राउज़र में ही सुरक्षित रूप से छिपाया जाता है।',
    samplesLabel: '1-क्लिक लाइव डेमो उदाहरण',
    senderLabel: 'भेजने वाले का नाम / नंबर (वैकल्पिक)',
    senderPlaceholder: 'जैसे +00 00000 00000 या VM-ALERT',
    inputLabel: 'संदिग्ध संदेश या लिंक',
    inputPlaceholder: 'जांच के लिए कोई भी SMS, व्हाट्सएप संदेश, ईमेल या लिंक यहां पेस्ट करें...',
    uploadLabel: 'स्क्रीनशॉट चुनें (वैकल्पिक)',
    uploadBadge: '100% लोकल ब्राउज़र प्रीव्यू — कभी अपलोड नहीं होता',
    uploadHint: 'रिपोर्ट पढ़ते समय साथ देखने के लिए स्क्रीनशॉट केवल आपके फोन/कंप्यूटर में खुलता है।',
    uploadBtn: 'स्क्रीनशॉट चुनें',
    removeBtn: 'हटाएं',
    analyzeBtn: 'एक्स-रे जांच शुरू करें',
    analyzingBtn: 'जांच हो रही है...',
    clearBtn: 'साफ करें',
    emptyError: 'कृपया पहले कोई संदेश पेस्ट करें या ऊपर से डेमो चुनें।',
    reportTitle: 'फॉरेंसिक एक्स-रे रिपोर्ट',
    verdictCritical: 'अति गंभीर ठगी',
    verdictHigh: 'उच्च जोखिम',
    verdictSafe: 'संभवतः सुरक्षित',
    riskOutOf: 'जोखिम स्कोर',
    pillarLabel: 'पहचाना गया ठगी प्रकार',
    ruleLabel: 'उल्लंघित आधिकारिक भारतीय नियम',
    noRuleText: 'किसी आधिकारिक नियम का उल्लंघन नहीं मिला। फिर भी अनजान भेजने वाले की अलग से पुष्टि करें।',
    flagsTitle: 'पकड़े गए जोखिम संकेत (Red Flags)',
    noFlagsText: 'लोकल स्कैनर को कोई बड़ा खतरा नहीं मिला। यदि बाद में पैसा, लिंक या OTP मांगा जाए तो सतर्क रहें।',
    sanitizedTitle: 'शून्य-PII व डिफैंग सुरक्षित प्रीव्यू',
    redactionCount: 'सुरक्षित बदलाव स्थानीय रूप से किए गए',
    noRedactions: 'कोई निजी जानकारी या कच्चा लिंक नहीं मिला जिसे छिपाना पड़े।',
    draftTitle: '1-टैप 1930 / cybercrime.gov.in शिकायत ड्राफ्ट',
    draftHint: 'आधिकारिक पोर्टल पर शिकायत दर्ज करने से पहले नीचे दिए गए सुरक्षित सारांश को कॉपी करें।',
    copyBtn: '1930 रिपोर्ट ड्राफ्ट कॉपी करें',
    copiedBtn: 'कॉपी हो गया!',
    rescueTitle: 'आधिकारिक साइबर सहायता चैनल',
    helplineLabel: 'राष्ट्रीय हेल्पलाइन',
    portalLabel: 'ऑनलाइन शिकायत',
    chakshuLabel: 'फर्जी कॉल / SMS रिपोर्ट',
  },
}

const REDACTION_LABELS = {
  URL_DEFANGED: { en: 'URL Defanged', hi: 'लिंक सुरक्षित' },
  PHONE_REDACTED: { en: 'Phone Redacted', hi: 'फोन छिपाया' },
  UPI_REDACTED: { en: 'UPI Redacted', hi: 'UPI छिपाया' },
  EMAIL_REDACTED: { en: 'Email Redacted', hi: 'ईमेल छिपाया' },
  OTP_PIN_REDACTED: { en: 'OTP/PIN Redacted', hi: 'OTP/पिन छिपाया' },
  ID_OR_CARD_REDACTED: { en: 'ID/Card Redacted', hi: 'आधार/कार्ड छिपाया' },
  PAN_REDACTED: { en: 'PAN Redacted', hi: 'PAN छिपाया' },
}

const PAN_REGEX = /\b[A-Z]{5}\d{4}[A-Z]\b/g

function redactPanLocal(text = '') {
  let count = 0
  const output = text.replace(PAN_REGEX, () => {
    count += 1
    return '[REDACTED-PAN]'
  })
  return { output, count }
}

function extractDefangedLinks(sanitizedText = '') {
  const links = []
  const regex = /\[DEFANGED-LINK:\s*((?:\[\.\]|[^[\]])+)\]/gi
  let match
  while ((match = regex.exec(sanitizedText)) !== null) {
    links.push(match[1].trim())
  }
  return Array.from(new Set(links))
}

function getVerdict(score, t) {
  if (score >= 80) {
    return { label: t.verdictCritical, color: '#dc2626', bg: '#fee2e2', text: '#7f1d1d' }
  }
  if (score >= 40) {
    return { label: t.verdictHigh, color: '#ea580c', bg: '#ffedd5', text: '#7c2d12' }
  }
  return { label: t.verdictSafe, color: '#15803d', bg: '#dcfce7', text: '#14532d' }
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

function CopyIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true">
      <rect x="9" y="9" width="13" height="13" />
      <path d="M5 15H4V4h11v1" />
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

function RiskGauge({ score, verdict, label }) {
  const clamped = Math.min(100, Math.max(0, Number(score) || 0))
  const radius = 64
  const circumference = Math.PI * radius
  const dashOffset = circumference * (1 - clamped / 100)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
      <svg viewBox="0 0 160 100" style={{ width: '100%', maxWidth: '210px', height: 'auto' }} role="img" aria-label={`${label}: ${clamped} / 100`}>
        <path
          d="M 16 84 A 64 64 0 0 1 144 84"
          fill="none"
          stroke="#e8e2d2"
          strokeWidth="16"
          strokeLinecap="butt"
        />
        <path
          d="M 16 84 A 64 64 0 0 1 144 84"
          fill="none"
          stroke={verdict.color}
          strokeWidth="16"
          strokeLinecap="butt"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{ transition: 'stroke-dashoffset 550ms cubic-bezier(0.22, 1, 0.36, 1), stroke 250ms ease' }}
        />
        <text
          x="80"
          y="72"
          textAnchor="middle"
          fontSize="32"
          fontWeight="800"
          fill="#111111"
          style={{ fontFamily: "var(--font-display, 'Barlow Condensed', sans-serif)", fontVariantNumeric: 'tabular-nums' }}
        >
          {clamped}
        </text>
        <text
          x="80"
          y="90"
          textAnchor="middle"
          fontSize="10"
          fontWeight="700"
          fill="#333333"
          style={{ fontFamily: "var(--font-mono, 'Space Mono', monospace)" }}
        >
          {label.toUpperCase()} / 100
        </text>
      </svg>
      <span
        style={{
          padding: '5px 12px',
          border: '3px solid #111111',
          background: verdict.bg,
          color: verdict.text,
          fontSize: '12px',
          fontWeight: 700,
          letterSpacing: '0.8px',
        }}
      >
        {verdict.label}
      </span>
    </div>
  )
}

export default function ScamXRay({ language = 'en', onBack }) {
  const isHindi = language === 'hi'
  const t = isHindi ? COPY.hi : COPY.en

  const [mode, setMode] = useState('tool') // tool | drill
  const [aiVerdict, setAiVerdict] = useState('')
  const [aiBusy, setAiBusy] = useState(false)
  const [senderInput, setSenderInput] = useState('')
  const [messageInput, setMessageInput] = useState('')
  const [screenshot, setScreenshot] = useState(null)
  const [isScanning, setIsScanning] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [report, setReport] = useState(null)
  const [copied, setCopied] = useState(false)

  const fileInputRef = useRef(null)

  useEffect(() => {
    return () => {
      if (screenshot?.url) {
        URL.revokeObjectURL(screenshot.url)
      }
    }
  }, [screenshot])

  function handleFileChange(event) {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      event.target.value = ''
      return
    }
    const nextUrl = URL.createObjectURL(file)
    setScreenshot((prev) => {
      if (prev?.url) URL.revokeObjectURL(prev.url)
      return {
        url: nextUrl,
        name: file.name,
        sizeKb: Math.max(1, Math.round(file.size / 1024)),
      }
    })
  }

  function handleRemoveScreenshot() {
    setScreenshot((prev) => {
      if (prev?.url) URL.revokeObjectURL(prev.url)
      return null
    })
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  function applySample(sample) {
    setSenderInput(sample.sender)
    setMessageInput(sample.message)
    setErrorMsg('')
    setCopied(false)
  }

  function handleClear() {
    setSenderInput('')
    setMessageInput('')
    setReport(null)
    setErrorMsg('')
    setCopied(false)
    handleRemoveScreenshot()
  }

  async function runAnalysis(event) {
    event?.preventDefault()
    const trimmed = messageInput.trim()
    if (!trimmed) {
      setErrorMsg(t.emptyError)
      return
    }

    setErrorMsg('')
    setCopied(false)
    setIsScanning(true)

    try {
      const result = await analyzeSuspiciousMessage(trimmed, senderInput.trim() || 'Unknown Sender')
      const baseSanitized = result?.playableTrap?.messageText || sanitizeAndDefang(trimmed).sanitizedText
      const { output: finalSanitized, count: panCount } = redactPanLocal(baseSanitized)
      const baseRedactions = Array.isArray(result?.redactions) ? result.redactions : []
      const allRedactions = panCount > 0 ? [...baseRedactions, ...Array.from({ length: panCount }, () => ({ type: 'PAN_REDACTED' }))] : baseRedactions

      setReport({
        timestamp: new Date().toLocaleString('en-IN', {
          dateStyle: 'medium',
          timeStyle: 'short',
        }),
        sender: result?.playableTrap?.senderName || sanitizeAndDefang(senderInput.trim()).sanitizedText || 'Unknown Sender',
        riskScore: Number(result?.riskScore) || 0,
        statusMessage: result?.statusMessage || '',
        detailedFlags: Array.isArray(result?.detailedFlags) ? result.detailedFlags : [],
        pillar: result?.pillar || 'none',
        officialRule: result?.officialRule || null,
        rescueAction: result?.rescueAction || 'Call 1930 / report on cybercrime.gov.in or Sanchar Saathi Chakshu',
        sanitizedText: finalSanitized,
        redactions: allRedactions,
        defangedLinks: extractDefangedLinks(finalSanitized),
      })
    } catch {
      const { sanitizedText, redactions } = sanitizeAndDefang(trimmed)
      const local = detectRedFlagsLocal(sanitizedText)
      const { output: finalSanitized, count: panCount } = redactPanLocal(sanitizedText)
      const allRedactions = panCount > 0 ? [...redactions, ...Array.from({ length: panCount }, () => ({ type: 'PAN_REDACTED' }))] : redactions

      setReport({
        timestamp: new Date().toLocaleString('en-IN', {
          dateStyle: 'medium',
          timeStyle: 'short',
        }),
        sender: sanitizeAndDefang(senderInput.trim()).sanitizedText || 'Unknown Sender',
        riskScore: local.riskScore,
        statusMessage: local.statusMessage,
        detailedFlags: local.flags,
        pillar: local.pillar,
        officialRule: local.officialRule,
        rescueAction: local.rescueAction || 'Call 1930 / report on cybercrime.gov.in or Sanchar Saathi Chakshu',
        sanitizedText: finalSanitized,
        redactions: allRedactions,
        defangedLinks: extractDefangedLinks(finalSanitized),
      })
    } finally {
      setIsScanning(false)
    }
  }

  const verdict = report ? getVerdict(report.riskScore, t) : null

  const redactionSummary = useMemo(() => {
    if (!report) return []
    const counts = {}
    for (const item of report.redactions) {
      if (!item?.type) continue
      counts[item.type] = (counts[item.type] || 0) + 1
    }
    return Object.entries(counts)
  }, [report])

  const complaintDraft = useMemo(() => {
    if (!report) return ''
    const v = getVerdict(report.riskScore, COPY.en)
    const linksText = report.defangedLinks.length > 0 ? report.defangedLinks.join(', ') : 'None detected'
    const screenshotNote = screenshot ? `Local screenshot kept on device (${screenshot.name}) — attach manually on cybercrime.gov.in` : 'None attached'

    return [
      'SAJAG AI — 1930 / CYBERCRIME.GOV.IN INCIDENT SUMMARY (ZERO-PII DRAFT)',
      `Date/Time: ${report.timestamp}`,
      `Risk Assessment: ${report.riskScore}/100 (${v.label})`,
      `Suspected Fraud Pillar: ${report.pillar === 'none' ? 'Unclassified / Precautionary' : report.pillar}`,
      `Sender (Sanitized): ${report.sender}`,
      `Defanged Domain / Link: ${linksText}`,
      `Official Rule Violated: ${report.officialRule || 'None triggered'}`,
      '',
      'Redacted Message Evidence:',
      report.sanitizedText,
      '',
      `Screenshot Evidence: ${screenshotNote}`,
      'Immediate Actions Taken: Did not click link / did not share OTP or UPI PIN / blocked sender (update as applicable).',
      'Official Rescue Channels: Call 1930 | File at cybercrime.gov.in | Report spam/calls on Sanchar Saathi (Chakshu).',
    ].join('\n')
  }, [report, screenshot])

  async function handleGroqVerdict() {
    if (!report || aiBusy) return
    setAiBusy(true)
    setAiVerdict('')
    try {
      const res = await fetch('/api/groq-chat', {
        method: 'POST',
        signal: AbortSignal.timeout(10000),
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'openai/gpt-oss-120b',
          temperature: 0.2,
          max_completion_tokens: 600,
          reasoning_effort: 'low',
          response_format: { type: 'json_object' },
          messages: [
            {
              role: 'system',
              content:
                'You are a concise Indian cyber-safety analyst. Return JSON: {"verdict":"SCAM|SUSPICIOUS|SAFE","summary":"1-2 line plain advice mentioning 1930 if risky"}.',
            },
            {
              role: 'user',
              content: `Sanitized message: ${report.sanitizedText}\nLocal risk score: ${report.riskScore}/100\nRule: ${report.officialRule || 'none'}`,
            },
          ],
        }),
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const data = await res.json()
      if (data?.fallback) throw new Error('fallback')
      const parsed = JSON.parse(data.choices?.[0]?.message?.content || '{}')
      setAiVerdict(`${parsed.verdict || 'SUSPICIOUS'}: ${parsed.summary || 'Verify through official channels before acting.'}`)
    } catch {
      const fallbackTag = report.riskScore >= 80 ? 'CRITICAL SCAM' : report.riskScore >= 40 ? 'SUSPICIOUS' : 'LIKELY SAFE'
      setAiVerdict(`${fallbackTag} (local fallback): ${report.officialRule || 'Verify sender independently and never share OTP/PIN. Call 1930 if money is lost.'}`)
    } finally {
      setAiBusy(false)
    }
  }

  async function handleCopyDraft() {
    if (!complaintDraft) return
    try {
      await navigator.clipboard.writeText(complaintDraft)
    } catch {
      const temp = document.createElement('textarea')
      temp.value = complaintDraft
      temp.setAttribute('readonly', '')
      temp.style.position = 'fixed'
      temp.style.opacity = '0'
      document.body.appendChild(temp)
      temp.select()
      try {
        document.execCommand('copy')
      } finally {
        document.body.removeChild(temp)
      }
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 2200)
  }

  return (
    <section className="xray-wrap" aria-label={t.title}>
      <style>{`
        .xray-wrap {
          width: 100%;
          max-width: 1080px;
          margin: 0 auto;
          padding: 16px;
          display: flex;
          flex-direction: column;
          gap: 20px;
        }
        .xray-card {
          background: var(--surface, #ffffff);
          border: 3px solid var(--ink, #111111);
          box-shadow: 6px 6px 0 var(--ink, #111111);
          padding: 20px;
        }
        .xray-header-top {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 12px;
        }
        .xray-title {
          margin: 0;
          font-family: var(--font-display, 'Barlow Condensed', sans-serif);
          font-weight: 800;
          font-size: 32px;
          line-height: 1.08;
          text-transform: uppercase;
        }
        .xray-subtitle {
          margin: 8px 0 0;
          font-size: 13px;
          line-height: 1.55;
          color: var(--ink-muted, #333333);
          max-width: 72ch;
        }
        .xray-samples {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-top: 8px;
        }
        .xray-chip {
          border: 3px solid var(--ink, #111111);
          background: var(--surface-low, #f2ede0);
          color: var(--ink, #111111);
          font-family: var(--font-mono, 'Space Mono', monospace);
          font-size: 12px;
          font-weight: 700;
          padding: 8px 12px;
          cursor: pointer;
          box-shadow: 3px 3px 0 var(--ink, #111111);
          transition: transform 80ms ease, background-color 120ms ease;
        }
        .xray-chip:hover {
          background: var(--yellow, #facc15);
          transform: translate(1px, 1px);
          box-shadow: 2px 2px 0 var(--ink, #111111);
        }
        .xray-input-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 18px;
          margin-top: 16px;
        }
        .xray-field {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .xray-label {
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.7px;
          text-transform: uppercase;
        }
        .xray-input,
        .xray-textarea {
          width: 100%;
          border: 3px solid var(--ink, #111111);
          background: var(--surface-low, #f2ede0);
          color: var(--ink, #111111);
          font-family: var(--font-mono, 'Space Mono', monospace);
          font-size: 13px;
          line-height: 1.5;
          padding: 12px;
        }
        .xray-textarea {
          min-height: 140px;
          resize: vertical;
        }
        .xray-input:focus,
        .xray-textarea:focus {
          outline: 3px solid var(--primary, #1D4ED8);
          outline-offset: 1px;
          background: #ffffff;
        }
        .xray-upload-box {
          border: 3px dashed var(--ink, #111111);
          background: var(--surface-low, #f2ede0);
          padding: 14px;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .xray-preview-img {
          width: 100%;
          max-height: 220px;
          object-fit: contain;
          border: 3px solid var(--ink, #111111);
          background: #111111;
        }
        .xray-report-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 18px;
          margin-top: 16px;
        }
        .xray-subcard {
          border: 3px solid var(--ink, #111111);
          background: var(--surface-low, #f2ede0);
          padding: 16px;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .xray-pre {
          margin: 0;
          padding: 12px;
          border: 3px solid var(--ink, #111111);
          background: #ffffff;
          font-family: var(--font-mono, 'Space Mono', monospace);
          font-size: 12px;
          line-height: 1.55;
          white-space: pre-wrap;
          word-break: break-word;
          color: var(--ink, #111111);
        }
        .xray-rescue-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 12px;
          margin-top: 10px;
        }
        .xray-rescue-link {
          display: flex;
          flex-direction: column;
          gap: 2px;
          padding: 12px 14px;
          border: 3px solid var(--ink, #111111);
          background: var(--surface, #ffffff);
          color: var(--ink, #111111);
          text-decoration: none;
          font-weight: 700;
          box-shadow: 4px 4px 0 var(--ink, #111111);
        }
        .xray-rescue-link:hover {
          background: var(--yellow, #facc15);
        }
        @media (min-width: 640px) {
          .xray-title {
            font-size: 38px;
          }
          .xray-rescue-grid {
            grid-template-columns: repeat(3, 1fr);
          }
        }
        @media (min-width: 900px) {
          .xray-input-grid {
            grid-template-columns: 1.45fr 1fr;
          }
          .xray-report-grid {
            grid-template-columns: 260px 1fr;
          }
        }
      `}</style>

      {/* Header */}
      <header className="xray-card">
        <div className="xray-header-top">
          <span className="badge badge-safe" style={{ whiteSpace: 'normal' }}>
            <ShieldIcon />
            <span>{t.privacyHeader}</span>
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
        <h2 className="xray-title">{t.title}</h2>
        <p className="xray-subtitle">{t.subtitle}</p>
      </header>

      <div role="tablist" aria-label="Scam X-Ray modes" style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
        {[
          ['tool', isHindi ? 'लाइव ऑटोमेशन टूल' : 'Live Automation Tool'],
          ['drill', isHindi ? '45s रैपिड ड्रिल' : '45s Rapid Drill'],
          ['adaptive', getStrings(language).adaptiveQuizTab],
        ].map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={mode === key}
            className={`brutal-btn ${mode === key ? 'btn-primary' : 'btn-surface'}`}
            onClick={() => setMode(key)}
            style={{ padding: '9px 13px', fontSize: '12px', flex: '1 1 130px' }}
          >
            {label}
          </button>
        ))}
      </div>

      {mode === 'drill' && <XRaySpeedTriage language={language} />}
      {mode === 'adaptive' && <AdaptiveQuizLab siteContext="xray" language={language} />}

      {/* Input & Demo Samples */}
      {mode === 'tool' && (
      <>
      <form className="xray-card" onSubmit={runAnalysis}>
        <div className="xray-label">{t.samplesLabel}</div>
        <div className="xray-samples">
          {DEMO_SAMPLES.map((sample) => (
            <button
              key={sample.id}
              type="button"
              className="xray-chip"
              onClick={() => applySample(sample)}
            >
              {isHindi ? sample.hi : sample.en}
            </button>
          ))}
        </div>

        <div className="xray-input-grid">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div className="xray-field">
              <label className="xray-label" htmlFor="xray-sender">
                {t.senderLabel}
              </label>
              <input
                id="xray-sender"
                type="text"
                className="xray-input"
                value={senderInput}
                onChange={(e) => setSenderInput(e.target.value)}
                placeholder={t.senderPlaceholder}
              />
            </div>

            <div className="xray-field">
              <label className="xray-label" htmlFor="xray-message">
                {t.inputLabel}
              </label>
              <textarea
                id="xray-message"
                className="xray-textarea"
                value={messageInput}
                onChange={(e) => {
                  setMessageInput(e.target.value)
                  if (errorMsg) setErrorMsg('')
                }}
                placeholder={t.inputPlaceholder}
              />
            </div>
          </div>

          <div className="xray-upload-box">
            <span className="xray-label">{t.uploadLabel}</span>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '4px 8px',
                border: '2px solid #111111',
                background: '#dcfce7',
                color: '#14532d',
                fontSize: '11px',
                fontWeight: 700,
              }}
            >
              <LockIcon />
              <span>{t.uploadBadge}</span>
            </span>
            <p style={{ margin: 0, fontSize: '12px', lineHeight: 1.45, color: 'var(--ink-muted, #333333)' }}>
              {t.uploadHint}
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              style={{ display: 'none' }}
            />
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              <button
                type="button"
                className="brutal-btn btn-surface"
                onClick={() => fileInputRef.current?.click()}
                style={{ padding: '8px 12px', fontSize: '12px' }}
              >
                {t.uploadBtn}
              </button>
              {screenshot && (
                <button
                  type="button"
                  className="brutal-btn btn-danger"
                  onClick={handleRemoveScreenshot}
                  style={{ padding: '8px 12px', fontSize: '12px' }}
                >
                  {t.removeBtn}
                </button>
              )}
            </div>
            {screenshot && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <img src={screenshot.url} alt={screenshot.name} className="xray-preview-img" />
                <span style={{ fontSize: '11px', fontWeight: 700, wordBreak: 'break-all' }}>
                  {screenshot.name} ({screenshot.sizeKb} KB)
                </span>
              </div>
            )}
          </div>
        </div>

        {errorMsg && (
          <div className="feedback-box feedback-danger" style={{ marginTop: '14px', fontSize: '13px', fontWeight: 700 }}>
            {errorMsg}
          </div>
        )}

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '16px' }}>
          <button type="submit" className="brutal-btn btn-primary" disabled={isScanning}>
            {isScanning ? t.analyzingBtn : t.analyzeBtn}
          </button>
          <button type="button" className="brutal-btn btn-surface" onClick={handleClear}>
            {t.clearBtn}
          </button>
        </div>
      </form>

      {/* Deep Forensic X-Ray Report */}
      {report && verdict && (
        <section className="xray-card" aria-live="polite">
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '8px', borderBottom: '3px solid #111111', paddingBottom: '12px' }}>
            <h3 className="section-title" style={{ margin: 0, fontSize: '26px' }}>
              {t.reportTitle}
            </h3>
            <span className="badge badge-white">{report.timestamp}</span>
          </div>

          <div className="xray-report-grid">
            {/* 1. Risk Gauge & Verdict */}
            <div className="xray-subcard" style={{ alignItems: 'center', justifyContent: 'center' }}>
              <RiskGauge score={report.riskScore} verdict={verdict} label={t.riskOutOf} />
              <div style={{ fontSize: '12px', fontWeight: 700, textAlign: 'center', color: 'var(--ink-muted, #333333)' }}>
                {report.statusMessage}
              </div>
            </div>

            {/* 2. Triggered Pillar, Official Rule & Flags */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div className="xray-subcard" style={{ background: report.officialRule ? '#FACC15' : '#f2ede0' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
                  <span className="xray-label">{t.pillarLabel}:</span>
                  <span className="badge badge-primary" style={{ whiteSpace: 'normal' }}>
                    {report.pillar === 'none' ? (isHindi ? 'कोई नहीं' : 'None') : report.pillar}
                  </span>
                </div>
                <div>
                  <div className="xray-label" style={{ marginBottom: '4px' }}>
                    {t.ruleLabel}
                  </div>
                  <p style={{ margin: 0, fontSize: '13px', lineHeight: 1.5, fontWeight: 700 }}>
                    {report.officialRule || t.noRuleText}
                  </p>
                </div>
              </div>

              <div className="xray-subcard">
                <div className="xray-label">{t.flagsTitle}</div>
                {report.detailedFlags.length === 0 ? (
                  <p style={{ margin: 0, fontSize: '13px', lineHeight: 1.5 }}>{t.noFlagsText}</p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {report.detailedFlags.map((flag, index) => (
                      <div
                        key={`${flag.type}-${index}`}
                        style={{
                          padding: '10px 12px',
                          border: '2px solid #111111',
                          background: '#ffffff',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '4px',
                        }}
                      >
                        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '6px' }}>
                          <strong style={{ fontSize: '13px' }}>{flag.label}</strong>
                          {flag.severity && (
                            <span
                              style={{
                                fontSize: '10px',
                                fontWeight: 700,
                                padding: '2px 6px',
                                border: '2px solid #111111',
                                background: flag.severity === 'critical' ? '#dc2626' : '#facc15',
                                color: flag.severity === 'critical' ? '#ffffff' : '#111111',
                                textTransform: 'uppercase',
                              }}
                            >
                              {flag.severity}
                            </span>
                          )}
                        </div>
                        <span style={{ fontSize: '12px', lineHeight: 1.45, color: 'var(--ink-muted, #333333)' }}>
                          {flag.tip}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 3. Zero-PII Sanitized & Defanged Preview */}
          <div className="xray-subcard" style={{ marginTop: '18px' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
              <span className="xray-label">{t.sanitizedTitle}</span>
              <span className="badge badge-safe">
                {report.redactions.length} {t.redactionCount}
              </span>
            </div>
            <pre className="xray-pre">{report.sanitizedText}</pre>
            {redactionSummary.length === 0 ? (
              <span style={{ fontSize: '12px', color: 'var(--ink-muted, #333333)' }}>{t.noRedactions}</span>
            ) : (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {redactionSummary.map(([type, count]) => (
                  <span
                    key={type}
                    style={{
                      fontSize: '11px',
                      fontWeight: 700,
                      padding: '3px 8px',
                      border: '2px solid #111111',
                      background: '#FACC15',
                      color: '#111111',
                    }}
                  >
                    {(REDACTION_LABELS[type] ? (isHindi ? REDACTION_LABELS[type].hi : REDACTION_LABELS[type].en) : type)}: {count}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* 4. 1-Tap 1930 / Cybercrime.gov.in Complaint Draft */}
          <div className="xray-subcard" style={{ marginTop: '18px', background: '#facc15' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
              <div>
                <div className="xray-label">{t.draftTitle}</div>
                <p style={{ margin: '4px 0 0', fontSize: '12px', lineHeight: 1.45 }}>{t.draftHint}</p>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                <button type="button" className="brutal-btn btn-primary" onClick={handleCopyDraft} style={{ padding: '10px 14px', fontSize: '12px' }}>
                  <CopyIcon />
                  <span>{copied ? t.copiedBtn : t.copyBtn}</span>
                </button>
                <button
                  type="button"
                  className="brutal-btn btn-surface"
                  onClick={() => downloadWhatsAppWarningCard({ report })}
                  style={{ padding: '10px 14px', fontSize: '12px' }}
                >
                  {isHindi ? 'PNG चेतावनी कार्ड डाउनलोड' : 'Download Warning Card (PNG)'}
                </button>
                <button
                  type="button"
                  className="brutal-btn btn-yellow"
                  onClick={handleGroqVerdict}
                  disabled={aiBusy}
                  style={{ padding: '10px 14px', fontSize: '12px' }}
                >
                  {aiBusy ? (isHindi ? 'AI जांच...' : 'Checking AI...') : (isHindi ? 'AI दूसरा मत (Groq)' : 'AI Verdict (Groq)')}
                </button>
              </div>
            </div>
            {aiVerdict && (
              <div style={{ border: '3px solid #111111', background: '#FACC15', color: '#111111', padding: '10px 12px', fontSize: '12px', fontWeight: 700, lineHeight: 1.45 }}>
                {aiVerdict}
              </div>
            )}
            <pre className="xray-pre">{complaintDraft}</pre>

            <div className="xray-label" style={{ marginTop: '4px' }}>
              {t.rescueTitle}
            </div>
            <div className="xray-rescue-grid">
              <a href="tel:1930" className="xray-rescue-link">
                <span style={{ fontSize: '11px', textTransform: 'uppercase', color: '#333333' }}>{t.helplineLabel}</span>
                <span style={{ fontSize: '18px' }}>1930</span>
              </a>
              <a href="https://cybercrime.gov.in" target="_blank" rel="noopener noreferrer" className="xray-rescue-link">
                <span style={{ fontSize: '11px', textTransform: 'uppercase', color: '#333333' }}>{t.portalLabel}</span>
                <span style={{ fontSize: '15px' }}>cybercrime.gov.in</span>
              </a>
              <a href="https://sancharsaathi.gov.in" target="_blank" rel="noopener noreferrer" className="xray-rescue-link">
                <span style={{ fontSize: '11px', textTransform: 'uppercase', color: '#333333' }}>{t.chakshuLabel}</span>
                <span style={{ fontSize: '14px' }}>Sanchar Saathi (Chakshu)</span>
              </a>
            </div>
          </div>
        </section>
      )}
      </>
      )}
    </section>
  )
}
