import { useEffect, useState } from 'react'
import { GoldenHourDrill, ComplaintGenerator } from './labs/Rescue1930Modes.jsx'
import AdaptiveQuizLab from './shared/AdaptiveQuizLab.jsx'
import { getStrings } from '../lib/i18n.js'

const SITUATIONS = [
  {
    id: 'money',
    tabEn: 'Money Debited (UPI / Bank)',
    tabHi: 'पैसे कट गए (UPI / बैंक)',
    titleEn: 'Golden Hour Fund Freeze Protocol (First 60 Minutes)',
    titleHi: 'गोल्डन आवर: पैसे रोकने के तुरंत कदम (पहले 60 मिनट)',
    urgencyEn: 'Act fast — reporting within 60 minutes maximizes chances of freezing scammed funds.',
    urgencyHi: 'जल्दी करें — पहले 60 मिनट में शिकायत करने पर ठगे गए पैसे फ्रीज होने की संभावना सबसे अधिक होती है।',
    steps: [
      {
        id: 'm1',
        en: 'Call 1930 (National Cyber Crime Helpline) IMMEDIATELY to trigger a bank-to-bank lien/freeze request.',
        hi: 'तुरंत 1930 (राष्ट्रीय साइबर क्राइम हेल्पलाइन) पर कॉल करें ताकि बैंक में पैसे फ्रीज करने की प्रक्रिया शुरू हो सके।',
      },
      {
        id: 'm2',
        en: 'Open your bank app or call your bank’s official helpline (on your passbook/card) to temporarily block UPI, debit/credit card, and net banking.',
        hi: 'अपने बैंक ऐप या पासबुक/कार्ड पर छपे आधिकारिक नंबर से UPI, डेबिट/क्रेडिट कार्ड और नेट बैंकिंग तुरंत ब्लॉक करें।',
      },
      {
        id: 'm3',
        en: 'Submit a formal financial fraud complaint on cybercrime.gov.in using the Transaction ID / UTR and keep the acknowledgement number safe.',
        hi: 'ट्रांजैक्शन ID / UTR के साथ cybercrime.gov.in पर तुरंत शिकायत दर्ज करें और पावती (Acknowledgement) नंबर संभालकर रखें।',
      },
      {
        id: 'm4',
        en: 'Save screenshots of SMS alerts, UPI receipts, chat logs, and caller numbers — do NOT delete them.',
        hi: 'बैंक SMS, UPI रसीद, चैट और कॉलर नंबर के स्क्रीनशॉट सुरक्षित रखें — उन्हें डिलीट न करें।',
      },
      {
        id: 'm5',
        en: 'Beware of secondary scams: NEVER pay any "recovery agent", caller, or Telegram group promising to get your money back.',
        hi: 'दूसरी ठगी से बचें: पैसे वापस दिलाने का वादा करने वाले किसी भी "रिकवरी एजेंट" या अनजान कॉलर को एक रुपया न दें।',
      },
    ],
  },
  {
    id: 'apk',
    tabEn: 'Installed Fake .APK App',
    tabHi: 'नकली .APK ऐप इंस्टॉल हो गया',
    titleEn: 'Device Containment & Malware Removal Steps',
    titleHi: 'फोन सुरक्षित करने व मालवेयर हटाने के कदम',
    urgencyEn: 'Cut network access first so the attacker cannot read OTPs or control your phone remotely.',
    urgencyHi: 'सबसे पहले इंटरनेट बंद करें ताकि ठग आपके OTP न पढ़ सकें और फोन को दूर से नियंत्रित न कर सकें।',
    steps: [
      {
        id: 'a1',
        en: 'Turn on Airplane Mode immediately (and disable Wi-Fi) to cut off remote attacker access.',
        hi: 'तुरंत Airplane Mode (फ्लाइट मोड) चालू करें और Wi-Fi बंद करें ताकि ठग का कनेक्शन कट जाए।',
      },
      {
        id: 'a2',
        en: 'Go to Settings → Apps and uninstall the suspicious .apk app (e.g., RTO_EChallan, Wedding Card, or unknown screen-share app).',
        hi: 'फोन की Settings → Apps में जाकर संदिग्ध .apk ऐप (जैसे RTO_EChallan, शादी कार्ड या अनजान स्क्रीन-शेयर ऐप) को Uninstall करें।',
      },
      {
        id: 'a3',
        en: 'Revoke Device Admin and Accessibility permissions granted to any unfamiliar app under Settings → Security / Accessibility.',
        hi: 'Settings → Security / Accessibility में जाकर किसी भी अनजान ऐप की Device Admin और Accessibility अनुमति तुरंत बंद करें।',
      },
      {
        id: 'a4',
        en: 'From ANOTHER clean device, change your banking, UPI, email, and primary social media passwords immediately.',
        hi: 'किसी दूसरे सुरक्षित फोन या कंप्यूटर से अपने बैंक, UPI, ईमेल और सोशल मीडिया पासवर्ड तुरंत बदलें।',
      },
      {
        id: 'a5',
        en: 'Call 1930 (and alert your bank) if any suspicious OTPs arrived or money moved, then back up only photos and consider a factory reset.',
        hi: 'यदि कोई संदिग्ध OTP आया हो या पैसे कटे हों तो तुरंत 1930 पर कॉल करें और बैंक को बताएं; फिर सुरक्षित तरीके से फोन फैक्ट्री रीसेट करें।',
      },
    ],
  },
  {
    id: 'arrest',
    tabEn: 'On a "Digital Arrest" Call Right Now',
    tabHi: 'अभी "डिजिटल अरेस्ट" कॉल पर हैं',
    titleEn: 'Immediate Calm-Down & Escape Protocol',
    titleHi: 'तुरंत शांत हों और कॉल से बाहर निकलें',
    urgencyEn: 'Take a deep breath. You are NOT under arrest — this is a scripted scam designed to isolate and panic you.',
    urgencyHi: 'गहरी सांस लें। आप गिरफ्तार नहीं हैं — यह सिर्फ आपको डराकर अकेला करने की एक नकली ठगी स्क्रिप्ट है।',
    steps: [
      {
        id: 'd1',
        en: 'Hang up / disconnect the phone or video call RIGHT NOW. Do not ask permission to leave the call.',
        hi: 'फोन या वीडियो कॉल को अभी इसी क्षण काट दें। कॉल काटने के लिए उनसे अनुमति न मांगें।',
      },
      {
        id: 'd2',
        en: 'Call a trusted family member, neighbour, or close friend immediately — break the isolation scammers rely on.',
        hi: 'तुरंत अपने किसी भरोसेमंद परिवार सदस्य, पड़ोसी या मित्र को बुलाएं या फोन करें।',
      },
      {
        id: 'd3',
        en: 'Do NOT transfer a single rupee to any "RBI verification account", "Supreme Court escrow", or "security clearance" account.',
        hi: 'किसी भी "RBI वेरिफिकेशन खाते", "कोर्ट खाते" या "जांच खाते" में एक भी रुपया न भेजें।',
      },
      {
        id: 'd4',
        en: 'If you already shared Aadhaar, bank details, or sent money, call 1930 immediately and report on cybercrime.gov.in.',
        hi: 'यदि आपने आधार, बैंक विवरण या पैसे भेज दिए हैं तो तुरंत 1930 पर कॉल करें और cybercrime.gov.in पर रिपोर्ट करें।',
      },
      {
        id: 'd5',
        en: 'Block the caller and report the fraud number/WhatsApp handle on Sanchar Saathi (Chakshu) at sancharsaathi.gov.in.',
        hi: 'कॉलर को ब्लॉक करें और उस नंबर की शिकायत संचार साथी (चक्षु) — sancharsaathi.gov.in पर करें।',
      },
    ],
  },
  {
    id: 'otp',
    tabEn: 'OTP / Aadhaar / SIM Compromised',
    tabHi: 'OTP / आधार / SIM खतरे में',
    titleEn: 'Identity, Banking & SIM Lockout Protocol',
    titleHi: 'पहचान, बैंक और SIM सुरक्षित करने के कदम',
    urgencyEn: 'Lock your banking access and Aadhaar biometrics fast to stop unauthorized loans or withdrawals.',
    urgencyHi: 'अनधिकृत निकासी या फर्जी लोन रोकने के लिए तुरंत बैंक और आधार बायोमेट्रिक लॉक करें।',
    steps: [
      {
        id: 'o1',
        en: 'Disconnect the call/chat and call your bank’s official helpline immediately to freeze cards, UPI, and net banking access.',
        hi: 'कॉल या चैट तुरंत बंद करें और बैंक के आधिकारिक नंबर पर फोन करके कार्ड, UPI और नेट बैंकिंग फ्रीज कराएं।',
      },
      {
        id: 'o2',
        en: 'If you dialed an unknown USSD code, dial ##002# immediately to cancel any unintended call forwarding hijacking your OTPs.',
        hi: 'यदि आपने कोई अनजान कोड डायल किया था तो तुरंत ##002# डायल करें ताकि OTP चुराने वाली कॉल-फॉरवर्डिंग बंद हो जाए।',
      },
      {
        id: 'o3',
        en: 'Lock your Aadhaar biometrics through the official mAadhaar app or uidai.gov.in portal to prevent misuse.',
        hi: 'दुरुपयोग रोकने के लिए आधिकारिक mAadhaar ऐप या uidai.gov.in से अपना आधार बायोमेट्रिक लॉक करें।',
      },
      {
        id: 'o4',
        en: 'Check active mobile connections issued in your name on Sanchar Saathi (TAFCOP) and report any unrecognized SIM.',
        hi: 'संचार साथी (TAFCOP) पर जांचें कि आपके नाम से कोई अनजान SIM तो नहीं चल रहा और उसकी तुरंत रिपोर्ट करें।',
      },
      {
        id: 'o5',
        en: 'Report any loss or identity misuse via 1930 and cybercrime.gov.in, and keep monitoring your bank & SMS alerts.',
        hi: 'किसी भी नुकसान या दुरुपयोग की शिकायत 1930 व cybercrime.gov.in पर करें और अपने बैंक SMS पर नजर रखें।',
      },
    ],
  },
]

const EVIDENCE_ITEMS = [
  { id: 'utr', en: 'Transaction ID / UTR Number', hi: 'ट्रांजैक्शन ID / UTR नंबर' },
  { id: 'datetime', en: 'Exact Date & Time of Incident', hi: 'घटना की सही तारीख और समय' },
  { id: 'scammer', en: 'Scammer Phone Number / UPI ID', hi: 'ठग का फोन नंबर / UPI ID' },
  { id: 'bank', en: 'Bank Account / Card Last 4 Digits', hi: 'बैंक खाता / कार्ड के अंतिम 4 अंक' },
  { id: 'screens', en: 'Screenshots (SMS, Chats, Call Logs)', hi: 'स्क्रीनशॉट (SMS, चैट, कॉल लॉग)' },
]

const HELPLINES = [
  {
    id: '1930',
    titleEn: '1930 (National Cyber Crime Helpline)',
    titleHi: '1930 (राष्ट्रीय साइबर क्राइम हेल्पलाइन)',
    value: '1930',
    noteEn: '24x7 Golden Hour financial fraud freeze desk',
    noteHi: '24x7 गोल्डन आवर बैंक फंड फ्रीज सहायता',
  },
  {
    id: 'cybercrime',
    titleEn: 'National Cyber Crime Portal',
    titleHi: 'राष्ट्रीय साइबर क्राइम पोर्टल',
    value: 'https://cybercrime.gov.in',
    noteEn: 'Official online complaint filing & status tracking',
    noteHi: 'आधिकारिक ऑनलाइन शिकायत दर्ज और ट्रैक करें',
  },
  {
    id: 'sanchar',
    titleEn: 'Sanchar Saathi (Chakshu & TAFCOP)',
    titleHi: 'संचार साथी (चक्षु और TAFCOP)',
    value: 'https://sancharsaathi.gov.in',
    noteEn: 'Report fraud calls/SMS & check SIMs in your name',
    noteHi: 'फर्जी कॉल/SMS रिपोर्ट व अपने नाम पर जारी SIM जांचें',
  },
  {
    id: 'rbi',
    titleEn: 'RBI Sachet / Bank Freeze',
    titleHi: 'RBI सचेत / बैंक खाता फ्रीज',
    value: 'https://sachet.rbi.org.in',
    noteEn: 'Report unauthorized schemes & freeze via your bank card helpline',
    noteHi: 'अवैध योजनाओं की शिकायत करें; बैंक कार्ड नंबर पर तुरंत फ्रीज कराएं',
  },
]

const COPY = {
  en: {
    back: 'Back',
    badge: 'GOLDEN HOUR • FIRST 60 MINUTES MATTER',
    title: 'Golden Hour Rescue & Digital Arrest Panic Kit',
    subtitle: 'Stay calm. Pick what happened right now and follow the step-by-step checklist to protect your money, phone, and family.',
    tabsLabel: 'Emergency Situation Selector',
    bannerHeading: 'NO Indian agency — CBI, Police, TRAI, Customs, or Courts — EVER conducts arrests on video call. Cut the call immediately.',
    playAudio: '🔊 Play Calm Guidance Audio',
    stopAudio: '⏹ Stop Guidance Audio',
    speechUnavailable: 'Voice guidance is not supported in this browser. Please read the calm banner above and cut the call immediately.',
    progressLabel: 'Steps Completed',
    evidenceTitle: '1930 Rapid Evidence Prep Checklist',
    evidenceSub: 'Keep these 5 details ready before dialing 1930 so the operator can log your freeze request fast.',
    helplinesTitle: 'Official Emergency Helplines & Portals',
    copyBtn: 'Copy',
    copiedBtn: 'Copied!',
    resetChecklist: 'Reset Checklist',
  },
  hi: {
    back: 'वापस',
    badge: 'गोल्डन आवर • पहले 60 मिनट सबसे जरूरी',
    title: 'गोल्डन आवर सहायता व डिजिटल अरेस्ट पैनिक किट',
    subtitle: 'बिल्कुल शांत रहें। अभी जो स्थिति है उसे चुनें और अपने पैसे, फोन व परिवार को बचाने के लिए नीचे दिए कदम एक-एक करके पूरा करें।',
    tabsLabel: 'आपातकालीन स्थिति चुनें',
    bannerHeading: 'कोई भी भारतीय एजेंसी — CBI, पुलिस, TRAI, कस्टम्स या कोर्ट — कभी भी वीडियो कॉल पर गिरफ्तारी नहीं करती। तुरंत कॉल काट दें।',
    playAudio: '🔊 शांत मार्गदर्शन ऑडियो सुनें',
    stopAudio: '⏹ ऑडियो बंद करें',
    speechUnavailable: 'इस ब्राउज़र में वॉइस ऑडियो उपलब्ध नहीं है। कृपया ऊपर लिखा संदेश पढ़ें और तुरंत कॉल काट दें।',
    progressLabel: 'पूरे किए गए कदम',
    evidenceTitle: '1930 पर कॉल करने से पहले 5 जरूरी जानकारी',
    evidenceSub: '1930 डायल करने से पहले ये 5 चीजें पास रखें ताकि आपकी शिकायत तुरंत दर्ज हो सके।',
    helplinesTitle: 'आधिकारिक आपातकालीन हेल्पलाइन और पोर्टल',
    copyBtn: 'कॉपी करें',
    copiedBtn: 'कॉपी हो गया!',
    resetChecklist: 'चेकलिस्ट रीसेट करें',
  },
}

const CALM_AUDIO_TEXT = {
  en: 'Please take a deep breath and stay calm. No Indian agency — not CBI, Police, TRAI, Customs, or any Court — ever conducts arrests or interrogations over a phone or video call. Hang up the call right now. Do not transfer any money. Call a trusted family member immediately, and dial 1930 if you need help.',
  hi: 'कृपया गहरी सांस लें और बिल्कुल शांत रहें। कोई भी भारतीय एजेंसी — CBI, पुलिस, TRAI, कस्टम्स या कोई भी न्यायालय — कभी भी फोन या वीडियो कॉल पर गिरफ्तारी या डिजिटल अरेस्ट नहीं करता। यह एक नकली ठगी है। अभी तुरंत कॉल काट दें। किसी को भी एक रुपया न भेजें। अपने परिवार के किसी भरोसेमंद सदस्य से बात करें और मदद के लिए 1930 पर कॉल करें।',
}

function ArrowLeftIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true">
      <path d="M19 12H5" />
      <path d="M12 19l-7-7 7-7" />
    </svg>
  )
}

function SirenIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true">
      <path d="M12 3L2 20h20L12 3z" />
      <path d="M12 9v5" />
      <path d="M12 17h.01" />
    </svg>
  )
}

function CopyIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true">
      <rect x="9" y="9" width="13" height="13" />
      <path d="M5 15H4V4h11v1" />
    </svg>
  )
}

async function copyTextSafe(text) {
  try {
    await navigator.clipboard.writeText(text)
  } catch {
    const temp = document.createElement('textarea')
    temp.value = text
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
}

const EMERGENCY_STEPS_KEY = 'sajag_emergency_steps_v1'
const EMERGENCY_EVIDENCE_KEY = 'sajag_emergency_evidence_v1'

function readStoredChecks(key) {
  try {
    if (typeof localStorage === 'undefined') return {}
    const parsed = JSON.parse(localStorage.getItem(key) || '{}')
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

function writeStoredChecks(key, value) {
  try {
    if (typeof localStorage === 'undefined') return
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // ignore storage errors
  }
}

export default function EmergencyKit({ language = 'en', onBack }) {
  const isHindi = language === 'hi'
  const t = isHindi ? COPY.hi : COPY.en

  const [mode, setMode] = useState('drill') // classic | drill | tool
  const [activeId, setActiveId] = useState('money')
  const [checkedSteps, setCheckedSteps] = useState(() => readStoredChecks(EMERGENCY_STEPS_KEY))
  const [checkedEvidence, setCheckedEvidence] = useState(() => readStoredChecks(EMERGENCY_EVIDENCE_KEY))
  const [copiedId, setCopiedId] = useState(null)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [speechNotice, setSpeechNotice] = useState('')

  const activeSituation = SITUATIONS.find((s) => s.id === activeId) || SITUATIONS[0]

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel()
      }
    }
  }, [])

  function stopAudio() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel()
    }
    setIsSpeaking(false)
  }

  function handleTabChange(nextId) {
    stopAudio()
    setSpeechNotice('')
    setActiveId(nextId)
  }

  function handleToggleAudio() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setSpeechNotice(t.speechUnavailable)
      return
    }

    if (isSpeaking) {
      stopAudio()
      return
    }

    setSpeechNotice('')
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(isHindi ? CALM_AUDIO_TEXT.hi : CALM_AUDIO_TEXT.en)
    utterance.lang = isHindi ? 'hi-IN' : 'en-IN'
    utterance.rate = 0.92
    utterance.onend = () => setIsSpeaking(false)
    utterance.onerror = () => setIsSpeaking(false)
    setIsSpeaking(true)
    window.speechSynthesis.speak(utterance)
  }

  function toggleStep(stepId) {
    setCheckedSteps((prev) => {
      const next = { ...prev, [stepId]: !prev[stepId] }
      writeStoredChecks(EMERGENCY_STEPS_KEY, next)
      return next
    })
  }

  function toggleEvidence(itemId) {
    setCheckedEvidence((prev) => {
      const next = { ...prev, [itemId]: !prev[itemId] }
      writeStoredChecks(EMERGENCY_EVIDENCE_KEY, next)
      return next
    })
  }

  function handleResetActiveSteps() {
    setCheckedSteps((prev) => {
      const next = { ...prev }
      for (const step of activeSituation.steps) {
        delete next[step.id]
      }
      writeStoredChecks(EMERGENCY_STEPS_KEY, next)
      return next
    })
  }

  async function handleCopyHelpline(item) {
    await copyTextSafe(item.value)
    setCopiedId(item.id)
    setTimeout(() => {
      setCopiedId((prev) => (prev === item.id ? null : prev))
    }, 1800)
  }

  const completedCount = activeSituation.steps.filter((s) => checkedSteps[s.id]).length
  const totalCount = activeSituation.steps.length
  const progressPct = totalCount ? Math.round((completedCount / totalCount) * 100) : 0

  return (
    <section className="ek-wrap" aria-label={t.title}>
      <style>{`
        .ek-wrap {
          width: 100%;
          max-width: 1080px;
          margin: 0 auto;
          padding: 16px;
          display: flex;
          flex-direction: column;
          gap: 20px;
        }
        .ek-card {
          background: var(--surface, #ffffff);
          border: 3px solid var(--ink, #111111);
          box-shadow: 6px 6px 0 var(--ink, #111111);
          padding: 20px;
        }
        .ek-header-top {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 12px;
        }
        .ek-title {
          margin: 0;
          font-family: var(--font-display, 'Barlow Condensed', sans-serif);
          font-weight: 800;
          font-size: 32px;
          line-height: 1.08;
          text-transform: uppercase;
        }
        .ek-subtitle {
          margin: 8px 0 0;
          font-size: 14px;
          line-height: 1.6;
          color: var(--ink-muted, #333333);
          max-width: 72ch;
        }
        .ek-tabs {
          display: grid;
          grid-template-columns: 1fr;
          gap: 10px;
        }
        .ek-tab {
          text-align: left;
          border: 3px solid var(--ink, #111111);
          background: var(--surface-low, #f2ede0);
          color: var(--ink, #111111);
          font-family: var(--font-mono, 'Space Mono', monospace);
          font-size: 13px;
          font-weight: 700;
          line-height: 1.35;
          padding: 14px 16px;
          cursor: pointer;
          transition: transform 80ms ease, background-color 120ms ease;
        }
        .ek-tab:hover {
          background: var(--yellow, #facc15);
        }
        .ek-tab.is-active {
          background: var(--danger, #dc2626);
          color: #ffffff;
          box-shadow: 4px 4px 0 var(--ink, #111111);
        }
        .ek-tab:focus-visible {
          outline: 3px solid var(--primary, #1D4ED8);
          outline-offset: 2px;
        }
        .ek-panic-banner {
          border: 4px solid #111111;
          background: #fee2e2;
          color: #7f1d1d;
          padding: 20px;
          box-shadow: 5px 5px 0 #111111;
          display: flex;
          flex-direction: column;
          gap: 14px;
          margin-bottom: 18px;
        }
        .ek-panic-text {
          margin: 0;
          font-size: 18px;
          line-height: 1.45;
          font-weight: 700;
        }
        .ek-progress-track {
          width: 100%;
          height: 16px;
          border: 3px solid #111111;
          background: var(--surface-low, #f2ede0);
          overflow: hidden;
          margin: 10px 0 16px;
        }
        .ek-progress-fill {
          height: 100%;
          background: var(--safe, #15803d);
          transition: width 240ms ease-out;
        }
        .ek-checklist {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .ek-check-row {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          padding: 14px;
          border: 3px solid #111111;
          background: var(--surface-low, #f2ede0);
          cursor: pointer;
          font-size: 14px;
          line-height: 1.5;
          font-weight: 700;
          transition: background-color 120ms ease;
        }
        .ek-check-row.is-done {
          background: #dcfce7;
          color: #14532d;
          text-decoration: line-through;
        }
        .ek-checkbox {
          width: 22px;
          height: 22px;
          margin-top: 2px;
          flex-shrink: 0;
          accent-color: #15803d;
          cursor: pointer;
        }
        .ek-bottom-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 20px;
        }
        .ek-helpline-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 12px;
          margin-top: 12px;
        }
        .ek-helpline-card {
          border: 3px solid #111111;
          background: var(--surface-low, #f2ede0);
          padding: 14px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          gap: 10px;
        }
        @media (min-width: 640px) {
          .ek-title {
            font-size: 38px;
          }
          .ek-tabs {
            grid-template-columns: repeat(2, 1fr);
          }
          .ek-helpline-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }
        @media (min-width: 960px) {
          .ek-tabs {
            grid-template-columns: repeat(4, 1fr);
          }
          .ek-bottom-grid {
            grid-template-columns: 1fr 1.25fr;
          }
        }
      `}</style>

      {/* Header */}
      <header className="ek-card">
        <div className="ek-header-top">
          <span className="badge badge-danger" style={{ whiteSpace: 'normal' }}>
            <SirenIcon />
            <span>{t.badge}</span>
          </span>
          <button
            type="button"
            className="brutal-btn btn-surface"
            onClick={() => {
              stopAudio()
              onBack?.()
            }}
            style={{ padding: '10px 16px', fontSize: '13px' }}
          >
            <ArrowLeftIcon />
            <span>{t.back}</span>
          </button>
        </div>
        <h2 className="ek-title">{t.title}</h2>
        <p className="ek-subtitle">{t.subtitle}</p>
      </header>

      <div role="tablist" aria-label="1930 Rescue modes" style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
        {[
          ['drill', isHindi ? '60s रैपिड ड्रिल' : '60s Rapid Drill'],
          ['tool', isHindi ? 'लाइव ऑटोमेशन टूल' : 'Live Automation Tool'],
          ['classic', isHindi ? 'आपातकालीन गाइड' : 'Emergency Guide'],
          ['adaptive', getStrings(language).adaptiveQuizTab],
        ].map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={mode === key}
            className={`brutal-btn ${mode === key ? 'btn-primary' : 'btn-surface'}`}
            onClick={() => setMode(key)}
            style={{ padding: '9px 13px', fontSize: '12px', flex: '1 1 110px' }}
          >
            {label}
          </button>
        ))}
      </div>

      {mode === 'drill' && <GoldenHourDrill language={language} />}
      {mode === 'tool' && <ComplaintGenerator language={language} />}
      {mode === 'adaptive' && <AdaptiveQuizLab siteContext="emergency" language={language} />}

      {/* 1. 4 Emergency Situation Triage Tabs */}
      {mode === 'classic' && (
      <>
      <div className="ek-tabs" role="tablist" aria-label={t.tabsLabel}>
        {SITUATIONS.map((sit) => {
          const active = sit.id === activeId
          return (
            <button
              key={sit.id}
              type="button"
              role="tab"
              aria-selected={active}
              className={`ek-tab${active ? ' is-active' : ''}`}
              onClick={() => handleTabChange(sit.id)}
            >
              {isHindi ? sit.tabHi : sit.tabEn}
            </button>
          )
        })}
      </div>

      {/* 2. Interactive Step-by-Step Action Checklist */}
      <section className="ek-card" role="tabpanel" aria-label={isHindi ? activeSituation.titleHi : activeSituation.titleEn}>
        {activeSituation.id === 'arrest' && (
          <div className="ek-panic-banner" role="alert">
            <p className="ek-panic-text">{t.bannerHeading}</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '12px' }}>
              <button
                type="button"
                className={`brutal-btn ${isSpeaking ? 'btn-surface' : 'btn-primary'}`}
                onClick={handleToggleAudio}
                style={{ fontSize: '14px', padding: '12px 18px' }}
              >
                {isSpeaking ? t.stopAudio : t.playAudio}
              </button>
              {speechNotice && (
                <span style={{ fontSize: '12px', fontWeight: 700 }}>{speechNotice}</span>
              )}
            </div>
          </div>
        )}

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
          <div>
            <h3 className="section-title" style={{ margin: 0, fontSize: '25px' }}>
              {isHindi ? activeSituation.titleHi : activeSituation.titleEn}
            </h3>
            <p className="ek-subtitle" style={{ marginTop: '4px', fontSize: '13px' }}>
              {isHindi ? activeSituation.urgencyHi : activeSituation.urgencyEn}
            </p>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
            <span className="badge badge-yellow">
              {t.progressLabel}: {completedCount}/{totalCount}
            </span>
            {completedCount > 0 && (
              <button
                type="button"
                className="brutal-btn btn-surface"
                onClick={handleResetActiveSteps}
                style={{ padding: '6px 10px', fontSize: '11px' }}
              >
                {t.resetChecklist}
              </button>
            )}
          </div>
        </div>

        <div className="ek-progress-track" role="progressbar" aria-valuenow={progressPct} aria-valuemin={0} aria-valuemax={100}>
          <div className="ek-progress-fill" style={{ width: `${progressPct}%` }} />
        </div>

        <div className="ek-checklist">
          {activeSituation.steps.map((step, index) => {
            const done = Boolean(checkedSteps[step.id])
            return (
              <label key={step.id} className={`ek-check-row${done ? ' is-done' : ''}`}>
                <input
                  type="checkbox"
                  className="ek-checkbox"
                  checked={done}
                  onChange={() => toggleStep(step.id)}
                />
                <span>
                  <span style={{ marginRight: '6px', color: done ? '#14532d' : '#dc2626' }}>
                    {index + 1}.
                  </span>
                  {isHindi ? step.hi : step.en}
                </span>
              </label>
            )
          })}
        </div>
      </section>

      {/* 3. 1930 Rapid Evidence Prep & Official Helplines */}
      <div className="ek-bottom-grid">
        <section className="ek-card" style={{ background: '#FACC15' }}>
          <h3 className="section-title" style={{ margin: 0, fontSize: '23px' }}>
            {t.evidenceTitle}
          </h3>
          <p className="ek-subtitle" style={{ marginTop: '4px', fontSize: '13px' }}>
            {t.evidenceSub}
          </p>
          <div className="ek-checklist" style={{ marginTop: '14px' }}>
            {EVIDENCE_ITEMS.map((item) => {
              const done = Boolean(checkedEvidence[item.id])
              return (
                <label
                  key={item.id}
                  className={`ek-check-row${done ? ' is-done' : ''}`}
                  style={{ background: done ? '#dcfce7' : '#ffffff', padding: '12px' }}
                >
                  <input
                    type="checkbox"
                    className="ek-checkbox"
                    checked={done}
                    onChange={() => toggleEvidence(item.id)}
                  />
                  <span>{isHindi ? item.hi : item.en}</span>
                </label>
              )
            })}
          </div>
        </section>

        <section className="ek-card">
          <h3 className="section-title" style={{ margin: 0, fontSize: '23px' }}>
            {t.helplinesTitle}
          </h3>
          <div className="ek-helpline-grid">
            {HELPLINES.map((item) => (
              <div key={item.id} className="ek-helpline-card">
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <strong style={{ fontSize: '14px', lineHeight: 1.3 }}>
                    {isHindi ? item.titleHi : item.titleEn}
                  </strong>
                  <span style={{ fontSize: '14px', fontWeight: 700, color: '#111111', wordBreak: 'break-all' }}>
                    {item.value}
                  </span>
                  <span style={{ fontSize: '12px', lineHeight: 1.4, color: 'var(--ink-muted, #333333)' }}>
                    {isHindi ? item.noteHi : item.noteEn}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', width: '100%' }}>
                  {String(item.value).trim() === '1930' && (
                    <>
                      <a
                        href="tel:1930"
                        className="brutal-btn btn-danger"
                        style={{ flex: '1 1 110px', padding: '8px 12px', fontSize: '12px', textDecoration: 'none' }}
                      >
                        {isHindi ? '📞 1930 कॉल करें' : '📞 Call 1930'}
                      </a>
                      <a
                        href={`https://wa.me/?text=${encodeURIComponent(
                          'SAJAG AI Golden Hour Tip: If you lose money to online fraud in India, call 1930 within 60 minutes & report on cybercrime.gov.in. No Police/CBI ever conducts Digital Arrest on video call.',
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="brutal-btn btn-safe"
                        style={{ flex: '1 1 120px', padding: '8px 12px', fontSize: '12px', textDecoration: 'none' }}
                      >
                        {isHindi ? 'WhatsApp पर शेयर करें' : 'Share on WhatsApp'}
                      </a>
                    </>
                  )}
                  <button
                    type="button"
                    className="brutal-btn btn-surface"
                    onClick={() => handleCopyHelpline(item)}
                    style={{ flex: '1 1 110px', padding: '8px 12px', fontSize: '12px' }}
                  >
                    <CopyIcon />
                    <span>{copiedId === item.id ? t.copiedBtn : t.copyBtn}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
      </>
      )}
    </section>
  )
}
