import { useEffect, useMemo, useState } from 'react'
import { SUB_SITES, buildSiteLink, isLockedSiteBuild } from './siteConfig.js'
import {
  buildSyncedUrl,
  fetchEcosystemHealth,
  fetchScamWave,
  fetchTelemetrySummary,
  getEasyReadMode,
  getSyncedState,
  setEasyReadMode,
  toggleScamWave,
} from '../lib/sajagSync.js'
import CertificateCard from './CertificateCard.jsx'
import { SUPPORTED_LANGUAGES, getStrings, normalizeLanguage } from '../lib/i18n.js'
import {
  FAQ_ITEMS,
  OFFICIAL_PORTAL_DIRECTORY,
  PILOT_TESTIMONIALS,
  TEAM_MEMBERS,
} from './motherPortalData.js'

const SESSION_KEY = 'sajag_session'
const VALID_TABS = ['home', 'apps', 'help', 'contact']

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

const CARD_CTA_BG = {
  trapops: '#2563EB',
  upi: '#047857',
  apk: '#E11D48',
  xray: '#0E7490',
  portal: '#4F46E5',
  emergency: '#DC2626',
  family: '#4D7C0F',
  radar: '#1D4ED8',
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

const FLAGSHIP_IDS = ['trapops', 'xray', 'emergency']

const COPY = {
  en: {
    brandSub: 'CASE // CYBER DEFENSE NETWORK',
    ribbonHelpline: 'EMERGENCY: 1930',
    installBtn: 'Install App',
    installFallbackTitle: 'Install SAJAG AI on this device',
    installFallbackDesktop:
      'Chrome / Edge: Click the install icon (⊕ / computer icon) on the right side of the address bar, then click Install.',
    installFallbackMobile:
      'Android Chrome: Menu (⋮) → Install app. iPhone Safari: Share → Add to Home Screen.',
    installClose: 'Close',
    tabHome: 'Home',
    tabApps: 'Defense Apps',
    tabHelp: 'Help & Official Portals',
    tabContact: 'Contact & About',
    heroBadge: 'INDIA’S CYBER VACCINE // CITIZEN PORTAL',
    heroTitle: "SAJAG AI — India's Cyber Defense Network",
    heroDesc:
      'Eight focused, independently deployed web apps protecting Indian families, students, taxpayers, and senior citizens from Digital Arrest, fake ITR/RTI portals, UPI traps, and WhatsApp APK malware.',
    ctaExplore: 'Explore 8 Defense Apps',
    ctaReport: 'Report Cyber Fraud Now',
    howTitle: 'How SAJAG AI Protects You',
    step1Title: '01. Train in 15 Seconds',
    step1Desc: 'Build fast scam-spotting reflexes on realistic UPI, Digital Arrest, and APK scenarios.',
    step2Title: '02. Inspect Links & APKs',
    step2Desc: 'Locally defang suspicious messages, check .gov.in domains, and score risky permissions with Zero-PII.',
    step3Title: '03. Act in Golden Hour',
    step3Desc: 'Execute the exact freeze checklist, copy a ready 1930 draft, and reach verified government portals.',
    statIq: 'YOUR CYBER IQ',
    statMissions: 'MISSIONS CLEARED',
    statSites: 'LIVE DEFENSE APPS',
    testimonialsBadge: 'PILOT FEEDBACK',
    testimonialsTitle: 'Citizen Voices',
    testimonialsSub: 'How students, elders, shopkeepers, and parents use SAJAG AI against everyday Indian cyber traps.',
    flagshipTitle: 'Start with 3 Flagship Tools',
    seeAllApps: 'Open All 8 Defense Apps →',
    consoleEyebrow: 'CASE FILE DIRECTORY // 08 SITES',
    consoleTitle: 'SAJAG AI Website Directory',
    consoleSub: 'Each card opens an independent, dedicated web application with its own theme and purpose.',
    openSite: 'Open Website ↗',
    signIn: 'Sign In',
    signOut: 'Sign Out',
    loginTitle: 'Set Citizen Handle',
    loginSub: 'Optional local display handle carried across SAJAG AI websites.',
    handleLabel: 'Display Name / Handle',
    handlePlaceholder: 'e.g. Aarav, Sunita, or Vikram',
    personaLabel: 'Persona',
    saveHandle: 'Save Handle',
    guestBtn: 'Continue as Guest',
    privacyBadge: 'Zero-PII • Stored locally only (sajag_session)',
    checkingServices: 'CHECKING 9 SERVICES...',
    servicesOnline: 'SERVICES ONLINE',
    refreshHealthTitle: 'Refresh ecosystem health',
    tickerAria: 'Live India Scam Telemetry Ticker',
    tickerLabel: 'LIVE INDIA TELEMETRY:',
    avgIqLabel: 'Avg IQ:',
    waveEnd: 'End Simulation',
    waveActive: '● Scam Wave Active',
    waveStart: 'Simulate Scam Wave',
    waveFallbackHeadline:
      'LIVE ALERT: Fake Electricity KYC + UPI Collect Surge — heightened simulated scam activity.',
    statusCleared: '✓ CLEARED',
    statusVisited: '● VISITED',
    helpEyebrow: 'GOLDEN HOUR RESPONSE // FIRST 60 MINUTES',
    helpTitle: 'Help & Official Reporting Portals',
    helpSub: 'Never pay extortionists or stay on a "Digital Arrest" call. Report directly on verified official portals below.',
    call1930: '📞 Dial 1930 (Cybercrime)',
    call112: '📞 Dial 112 (Emergency)',
    goldenSteps: [
      'Disconnect the suspicious call and STOP all OTP/PIN sharing or transfers immediately.',
      'Notify your bank to freeze card/UPI access, then dial 1930 within the first 60 minutes.',
      'Save UTR/Transaction ID, screenshots, and caller details — file directly on cybercrime.gov.in.',
    ],
    portalsTitle: 'Official Government Cyber-Fraud Directory',
    faqTitle: 'Frequently Asked Questions',
    aboutEyebrow: 'TEAM CARHATER // OPEN AWARENESS INITIATIVE',
    aboutTitle: 'About SAJAG AI & Contact Us',
    aboutDesc:
      'Built by Team Carhater to make practical cyber hygiene fast, bilingual, and accessible on any Indian phone or desktop.',
    archTitle: 'Architecture Transparency',
    archBullets: [
      '9 independent Cloudflare Worker websites routed via single-repo build config (VITE_SITE_MODE).',
      'Zero frontend API keys: live AI calls pass through our server-side /api/groq-chat Worker proxy.',
      'DPDP-aligned Zero-PII: redaction, URL defanging, screenshots, and family safe-words stay inside your browser.',
    ],
    teamTitle: 'Team Carhater',
    contactTitle: 'Feedback & New Scam Pattern Report',
    contactName: 'Your Name (Optional)',
    contactCat: 'Category',
    contactCatOptions: ['General Feedback', 'New Scam Pattern', 'Bug / UI Issue', 'Institutional Demo'],
    contactMsg: 'Message',
    contactPlaceholder: 'Share feedback or describe a fictionalized scam pattern (never include real OTPs, Aadhaar, or bank numbers)...',
    contactCopy: 'Copy Support Summary',
    contactCopied: 'Copied!',
    contactMail: 'Open Email Draft ↗',
    contactErr: 'Please write at least 10 characters in your message before copying or emailing.',
    contactSuccess: 'Support summary copied! You can paste it into email or share during the demo.',
    disclaimer:
      'SAJAG AI is an independent citizen cyber-awareness initiative by Team Carhater. It is not an official Government of India website; all official reporting links redirect directly to verified government portals.',
  },
  hi: {
    brandSub: 'केस // साइबर सुरक्षा नेटवर्क',
    ribbonHelpline: 'आपातकाल: 1930',
    installBtn: 'ऐप इंस्टॉल करें',
    installFallbackTitle: 'इस डिवाइस पर सजग AI इंस्टॉल करें',
    installFallbackDesktop:
      'Chrome / Edge: एड्रेस बार के दाईं ओर इंस्टॉल आइकन (⊕) पर क्लिक करें और Install चुनें।',
    installFallbackMobile:
      'Android Chrome: मेनू (⋮) → ऐप इंस्टॉल करें। iPhone Safari: Share → Add to Home Screen।',
    installClose: 'बंद करें',
    tabHome: 'होम',
    tabApps: 'सुरक्षा ऐप्स',
    tabHelp: 'सहायता व सरकारी पोर्टल',
    tabContact: 'संपर्क व परिचय',
    heroBadge: 'भारत का साइबर टीका // नागरिक पोर्टल',
    heroTitle: 'सजग AI — भारत का साइबर सुरक्षा नेटवर्क',
    heroDesc:
      'डिजिटल अरेस्ट, नकली ITR/RTI पोर्टल, UPI ठगी और WhatsApp APK मालवेयर से भारतीय परिवारों, छात्रों, करदाताओं और वरिष्ठ नागरिकों की रक्षा के लिए 8 अलग वेब ऐप्स।',
    ctaExplore: 'सभी 8 सुरक्षा ऐप्स देखें',
    ctaReport: 'तुरंत साइबर ठगी रिपोर्ट करें',
    howTitle: 'सजग AI आपकी सुरक्षा कैसे करता है',
    step1Title: '01. 15 सेकंड में अभ्यास',
    step1Desc: 'UPI, डिजिटल अरेस्ट और APK परिदृश्यों पर तेज़ी से ठगी पहचानने की आदत बनाएं।',
    step2Title: '02. लिंक और APK जांच',
    step2Desc: 'शून्य-PII के साथ संदिग्ध संदेश साफ करें, .gov.in जांचें और खतरनाक अनुमतियां परखें।',
    step3Title: '03. गोल्डन आवर कार्रवाई',
    step3Desc: 'फंड फ्रीज चेकलिस्ट पूरी करें, 1930 ड्राफ्ट कॉपी करें और सीधे सरकारी पोर्टल खोलें।',
    statIq: 'आपका साइबर IQ',
    statMissions: 'पूर्ण मिशन',
    statSites: 'लाइव सुरक्षा ऐप्स',
    testimonialsBadge: 'पायलट प्रतिक्रिया',
    testimonialsTitle: 'नागरिकों की आवाज़',
    testimonialsSub: 'छात्र, बुज़ुर्ग, दुकानदार और माता-पिता रोज़मर्रा की ठगी से बचने में सजग AI का कैसे उपयोग करते हैं।',
    flagshipTitle: '3 प्रमुख टूल्स से शुरुआत करें',
    seeAllApps: 'सभी 8 सुरक्षा ऐप्स खोलें →',
    consoleEyebrow: 'केस फाइल निर्देशिका // 08 वेबसाइटें',
    consoleTitle: 'सजग AI वेबसाइट निर्देशिका',
    consoleSub: 'हर कार्ड एक अलग, समर्पित साइबर सुरक्षा वेबसाइट खोलता है।',
    openSite: 'वेबसाइट खोलें ↗',
    signIn: 'साइन इन',
    signOut: 'लॉग आउट',
    loginTitle: 'नागरिक नाम चुनें',
    loginSub: 'सजग AI वेबसाइटों पर साथ चलने वाला एक लोकल नाम।',
    handleLabel: 'प्रदर्शित नाम / हैंडल',
    handlePlaceholder: 'जैसे आरव, सुनीता या विक्रम',
    personaLabel: 'श्रेणी चुनें',
    saveHandle: 'नाम सेव करें',
    guestBtn: 'अतिथि के रूप में जारी रखें',
    privacyBadge: 'शून्य-PII • केवल इसी ब्राउज़र में सेव (sajag_session)',
    checkingServices: '9 सेवाओं की जांच...',
    servicesOnline: 'सेवाएं ऑनलाइन',
    refreshHealthTitle: 'इकोसिस्टम स्वास्थ्य रिफ्रेश करें',
    tickerAria: 'लाइव भारत स्कैम टेलीमेट्री टिकर',
    tickerLabel: 'लाइव भारत स्कैम ट्रेंड्स:',
    avgIqLabel: 'औसत IQ:',
    waveEnd: 'अलर्ट बंद करें',
    waveActive: '● स्कैम वेव सक्रिय',
    waveStart: 'स्कैम वेव डेमो चलाएं',
    waveFallbackHeadline:
      'लाइव अलर्ट: नकली बिजली KYC + UPI कलेक्ट रिक्वेस्ट — सिम्युलेटेड स्कैम गतिविधि सक्रिय।',
    statusCleared: '✓ पूर्ण',
    statusVisited: '● विज़िट किया',
    helpEyebrow: 'गोल्डन आवर मदद // पहले 60 मिनट',
    helpTitle: 'सहायता और आधिकारिक रिपोर्टिंग पोर्टल',
    helpSub: 'किसी "डिजिटल अरेस्ट" कॉल पर न रुकें और पैसे न भेजें। नीचे दिए गए सत्यापित सरकारी पोर्टल पर सीधे शिकायत करें।',
    call1930: '📞 1930 डायल करें (साइबर क्राइम)',
    call112: '📞 112 डायल करें (आपातकाल)',
    goldenSteps: [
      'संदिग्ध कॉल तुरंत काट दें और OTP/PIN या कोई भी भुगतान रोकें।',
      'बैंक को कॉल कर कार्ड/UPI फ्रीज करें, फिर पहले 60 मिनट में 1930 डायल करें।',
      'UTR/ट्रांजेक्शन ID, स्क्रीनशॉट और कॉलर नंबर सेव करें — cybercrime.gov.in पर शिकायत दर्ज करें।',
    ],
    portalsTitle: 'आधिकारिक सरकारी साइबर-ठगी निर्देशिका',
    faqTitle: 'अक्सर पूछे जाने वाले प्रश्न (FAQ)',
    aboutEyebrow: 'टीम Carhater // जन जागरूकता पहल',
    aboutTitle: 'सजग AI परिचय और संपर्क',
    aboutDesc:
      'टीम Carhater द्वारा निर्मित ताकि व्यावहारिक साइबर सुरक्षा हर भारतीय फोन और कंप्यूटर पर सरल, द्विभाषी और तेज़ हो।',
    archTitle: 'तकनीकी पारदर्शिता',
    archBullets: [
      'सिंगल-रिपो बिल्ड (VITE_SITE_MODE) से संचालित 9 स्वतंत्र Cloudflare Worker वेबसाइटें।',
      'शून्य फ्रंटएंड API कुंजी: लाइव AI कॉल सर्वर-साइड /api/groq-chat Worker प्रॉक्सी से जाती हैं।',
      'DPDP-अनुरूप शून्य-PII: रिडक्शन, URL डिफैंगिंग, स्क्रीनशॉट और कोड-वर्ड आपके ब्राउज़र में ही रहते हैं।',
    ],
    teamTitle: 'टीम Carhater',
    contactTitle: 'प्रतिक्रिया व नया स्कैम पैटर्न रिपोर्ट करें',
    contactName: 'आपका नाम (वैकल्पिक)',
    contactCat: 'श्रेणी',
    contactCatOptions: ['सामान्य प्रतिक्रिया', 'नया स्कैम पैटर्न', 'बग / UI सुझाव', 'संस्थागत डेमो'],
    contactMsg: 'संदेश',
    contactPlaceholder: 'अपना सुझाव या काल्पनिक स्कैम पैटर्न लिखें (कभी असली OTP, आधार या बैंक नंबर न लिखें)...',
    contactCopy: 'सपोर्ट सारांश कॉपी करें',
    contactCopied: 'कॉपी हो गया!',
    contactMail: 'ईमेल ड्राफ्ट खोलें ↗',
    contactErr: 'कृपया कॉपी या ईमेल करने से पहले कम से कम 10 अक्षर लिखें।',
    contactSuccess: 'सपोर्ट सारांश कॉपी हो गया! आप इसे ईमेल में पेस्ट कर सकते हैं।',
    disclaimer:
      'सजग AI टीम Carhater द्वारा शुरू की गई एक स्वतंत्र नागरिक साइबर-जागरूकता पहल है। यह भारत सरकार की आधिकारिक वेबसाइट नहीं है; सभी आधिकारिक रिपोर्टिंग लिंक सीधे सत्यापित सरकारी पोर्टलों पर ले जाते हैं।',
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

function readHashTab() {
  if (typeof window === 'undefined') return 'home'
  const raw = window.location.hash.replace(/^#/, '').trim().toLowerCase()
  return VALID_TABS.includes(raw) ? raw : 'home'
}

function isStandaloneMode() {
  if (typeof window === 'undefined') return false
  return Boolean(
    window.matchMedia?.('(display-mode: standalone)')?.matches ||
      window.navigator?.standalone === true,
  )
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

export default function MotherSite({ language = 'en', onToggleLanguage, onSyncLanguage }) {
  const safeLang = normalizeLanguage(language)
  const isHindi = safeLang === 'hi'
  const t = isHindi ? COPY.hi : COPY.en
  const ui = getStrings(safeLang)
  const openInNewTab = isLockedSiteBuild()

  const [activeTab, setActiveTab] = useState(readHashTab)
  const [session, setSession] = useState(readSession)
  const [showAuthModal, setShowAuthModal] = useState(false)
  const [category, setCategory] = useState('all')
  const [handleInput, setHandleInput] = useState(() => readSession()?.handle || '')
  const [personaInput, setPersonaInput] = useState(() => readSession()?.persona || 'student')
  const [health, setHealth] = useState(null)
  const [telemetry, setTelemetry] = useState(null)
  const [scamWave, setScamWave] = useState({ active: false, label: '', headline: '' })
  const [waveBusy, setWaveBusy] = useState(false)
  const [syncedState, setSyncedState] = useState(() => getSyncedState())
  const [easyRead, setEasyRead] = useState(() => getEasyReadMode())
  const [openFaqId, setOpenFaqId] = useState(FAQ_ITEMS[0].id)

  useEffect(() => {
    setEasyReadMode(easyRead)
  }, [easyRead])

  // PWA Install Prompt state
  const [deferredPrompt, setDeferredPrompt] = useState(null)
  const [isInstalled, setIsInstalled] = useState(isStandaloneMode)
  const [showInstallHelp, setShowInstallHelp] = useState(false)

  // Contact form state
  const [contactName, setContactName] = useState('')
  const [contactCatIdx, setContactCatIdx] = useState(0)
  const [contactMsg, setContactMsg] = useState('')
  const [contactError, setContactError] = useState('')
  const [contactNotice, setContactNotice] = useState('')

  useEffect(() => {
    document.title = "SAJAG AI — India's Cyber Defense Network"
  }, [])

  useEffect(() => {
    const onHash = () => setActiveTab(readHashTab())
    const refreshSync = () => setSyncedState(getSyncedState())
    window.addEventListener('hashchange', onHash)
    window.addEventListener('focus', refreshSync)
    document.addEventListener('visibilitychange', refreshSync)
    return () => {
      window.removeEventListener('hashchange', onHash)
      window.removeEventListener('focus', refreshSync)
      document.removeEventListener('visibilitychange', refreshSync)
    }
  }, [])

  useEffect(() => {
    if (!showAuthModal && !showInstallHelp) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setShowAuthModal(false)
        setShowInstallHelp(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [showAuthModal, showInstallHelp])

  useEffect(() => {
    const onBeforeInstall = (event) => {
      event.preventDefault()
      setDeferredPrompt(event)
    }
    const onAppInstalled = () => {
      setIsInstalled(true)
      setDeferredPrompt(null)
      setShowInstallHelp(false)
    }
    window.addEventListener('beforeinstallprompt', onBeforeInstall)
    window.addEventListener('appinstalled', onAppInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall)
      window.removeEventListener('appinstalled', onAppInstalled)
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

  function switchTab(nextTab) {
    if (!VALID_TABS.includes(nextTab)) return
    setActiveTab(nextTab)
    if (typeof window !== 'undefined' && window.location.hash !== `#${nextTab}`) {
      window.history.replaceState(null, '', `#${nextTab}`)
    }
    window.scrollTo?.({ top: 0, behavior: 'smooth' })
  }

  function handleTabKeyDown(event, index) {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
    event.preventDefault()
    const dir = event.key === 'ArrowRight' ? 1 : -1
    const nextIdx = (index + dir + VALID_TABS.length) % VALID_TABS.length
    switchTab(VALID_TABS[nextIdx])
  }

  async function handleInstallClick() {
    if (deferredPrompt) {
      try {
        deferredPrompt.prompt()
        const choice = await deferredPrompt.userChoice
        if (choice?.outcome === 'accepted') {
          setIsInstalled(true)
        }
        setDeferredPrompt(null)
      } catch {
        setShowInstallHelp(true)
      }
      return
    }
    setShowInstallHelp((prev) => !prev)
  }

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

  function completeLogin(nextSession) {
    writeSession(nextSession)
    setSession(nextSession)
    setShowAuthModal(false)
  }

  function handleAuthSubmit(event) {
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
  }

  async function handleCopyContact() {
    const cleanMsg = contactMsg.trim()
    if (cleanMsg.length < 10) {
      setContactError(t.contactErr)
      setContactNotice('')
      return
    }
    setContactError('')
    const catLabel = t.contactCatOptions[contactCatIdx] || t.contactCatOptions[0]
    const summary = [
      'SAJAG AI SUPPORT / FEEDBACK SUMMARY',
      `Category: ${catLabel}`,
      `From: ${contactName.trim() || 'Anonymous Citizen'}`,
      `Date: ${new Date().toISOString()}`,
      `Message: ${cleanMsg}`,
    ].join('\n')
    try {
      await navigator.clipboard.writeText(summary)
    } catch {
      const temp = document.createElement('textarea')
      temp.value = summary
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
    setContactNotice(t.contactSuccess)
  }

  const visibleSites = useMemo(() => {
    if (category === 'all') return SUB_SITES
    return SUB_SITES.filter((site) => site.category === category)
  }, [category])

  const flagshipSites = useMemo(
    () => FLAGSHIP_IDS.map((id) => SUB_SITES.find((s) => s.id === id)).filter(Boolean),
    [],
  )

  const personaObj = PERSONAS.find((p) => p.id === session?.persona) || PERSONAS[0]
  const isAllOnline = health?.onlineCount === 9
  const activeCatLabel = t.contactCatOptions[contactCatIdx] || t.contactCatOptions[0]
  const mailtoHref = `mailto:?subject=${encodeURIComponent(`[SAJAG AI] ${activeCatLabel}`)}&body=${encodeURIComponent(`From: ${contactName.trim() || 'Citizen'}\nCategory: ${activeCatLabel}\n\n${contactMsg.trim()}`)}`

  function renderSiteCard(site) {
    const baseHref = buildSiteLink(site, {
      lang: safeLang,
      user: session?.isGuest ? '' : session?.handle || '',
      a11y: easyRead,
    })
    const href = buildSyncedUrl(baseHref, { iq: syncedState.cyberIq, a11y: easyRead })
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
            <span className="ms-card-case">{site.caseCode || `CASE // ${site.id.toUpperCase()}`}</span>
            <span className="ms-card-pillar">{isHindi ? site.pillar.hi : site.pillar.en}</span>
            {isCleared && <span className="ms-status-cleared">{t.statusCleared}</span>}
            {isVisited && <span className="ms-status-visited">{t.statusVisited}</span>}
          </div>
          <h3 className="ms-card-title">{isHindi ? site.name.hi : site.name.en}</h3>
          <p className="ms-card-tagline">{isHindi ? site.tagline.hi : site.tagline.en}</p>
        </div>
        <span className="ms-card-cta">{t.openSite}</span>
      </a>
    )
  }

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
          --ms-green: #15803D;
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
        /* Top civic utility ribbon */
        .ms-ribbon {
          background: var(--ms-cream);
          border-bottom: 2px solid var(--ms-ink);
          padding: 6px 0;
        }
        .ms-ribbon-inner {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          flex-wrap: wrap;
        }
        .ms-header {
          position: sticky;
          top: 0;
          z-index: 30;
          background: var(--ms-paper);
          border-bottom: 2px solid var(--ms-ink);
        }
        .ms-header-inner {
          min-height: 64px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          flex-wrap: wrap;
          padding: 10px 0 8px;
        }
        .ms-brand {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          background: none;
          border: none;
          padding: 0;
          cursor: pointer;
          text-align: left;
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
          letter-spacing: 0.65px;
          text-transform: uppercase;
          color: var(--ms-muted);
          margin-top: 2px;
        }
        .ms-actions {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
        }
        /* Primary Portal Tab Bar */
        .ms-nav-wrap {
          background: var(--ms-surface);
          border-top: 2px solid var(--ms-ink);
          padding: 8px 0;
        }
        .ms-nav-tabs {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }
        .ms-nav-tab {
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
          transition: transform 90ms ease, box-shadow 90ms ease, background-color 120ms ease;
        }
        .ms-nav-tab:hover {
          background: var(--ms-yellow);
          transform: translate(1px, 1px);
          box-shadow: 2px 2px 0 var(--ms-ink);
        }
        .ms-nav-tab.is-active {
          background: var(--ms-ink);
          color: #FFFFFF;
        }
        .ms-nav-tab:focus-visible,
        .ms-btn:focus-visible,
        .ms-tab:focus-visible,
        .ms-card:focus-visible,
        .ms-input:focus-visible,
        .ms-textarea:focus-visible {
          outline: 3px solid var(--ms-blue);
          outline-offset: 2px;
        }
        /* Shared Neo-Brutalist primitives */
        .ms-pill-sos {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 4px 10px;
          border: 2px solid var(--ms-ink);
          box-shadow: 2px 2px 0 var(--ms-ink);
          background: var(--ms-red);
          color: #FFFFFF;
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
          text-decoration: none;
          letter-spacing: 0.4px;
        }
        .ms-health-pill {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 4px 10px;
          border: 2px solid var(--ms-ink);
          box-shadow: 2px 2px 0 var(--ms-ink);
          background: var(--ms-yellow);
          color: var(--ms-ink);
          font-family: var(--ms-font-mono);
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
          cursor: pointer;
          font-variant-numeric: tabular-nums;
        }
        .ms-health-dot {
          width: 7px;
          height: 7px;
          border: 1.5px solid var(--ms-ink);
          flex-shrink: 0;
        }
        .ms-user-badge {
          display: inline-flex;
          align-items: center;
          padding: 4px 9px;
          border: 2px solid var(--ms-ink);
          background: var(--ms-surface);
          color: var(--ms-ink);
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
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
          letter-spacing: 0.35px;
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
          color: #FFFFFF;
        }
        .ms-btn-primary:hover:not(:disabled) {
          background: #1D4ED8;
          color: #FFFFFF;
        }
        .ms-btn-danger {
          background: var(--ms-red);
          color: #FFFFFF;
        }
        .ms-btn-danger:hover:not(:disabled) {
          background: #B91C1C;
          color: #FFFFFF;
        }
        .ms-btn-yellow {
          background: var(--ms-yellow);
          color: var(--ms-ink);
        }
        .ms-btn-sm {
          padding: 5px 10px;
          font-size: 10px;
          box-shadow: 2px 2px 0 var(--ms-ink);
        }
        .ms-btn:disabled {
          background: var(--ms-cream);
          color: #374151;
          box-shadow: none;
          cursor: not-allowed;
        }
        .ms-main {
          flex: 1;
          padding: 28px 0 48px;
          display: flex;
          flex-direction: column;
          gap: 24px;
        }
        .ms-panel {
          background: var(--ms-surface);
          border: 2px solid var(--ms-ink);
          box-shadow: 4px 4px 0 var(--ms-ink);
          padding: 20px;
        }
        .ms-eyebrow {
          display: inline-block;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.85px;
          text-transform: uppercase;
          color: var(--ms-ink);
          background: var(--ms-yellow);
          padding: 4px 10px;
          border: 2px solid var(--ms-ink);
          margin-bottom: 10px;
        }
        .ms-h1 {
          margin: 0;
          font-family: var(--ms-font-display);
          font-size: clamp(34px, 5.4vw, 56px);
          line-height: 0.98;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: -0.02em;
          color: var(--ms-ink);
        }
        .ms-h2 {
          margin: 0;
          font-family: var(--ms-font-display);
          font-size: clamp(26px, 3.6vw, 36px);
          line-height: 1.05;
          font-weight: 800;
          text-transform: uppercase;
          color: var(--ms-ink);
        }
        .ms-p {
          margin: 8px 0 0;
          font-size: 13px;
          line-height: 1.6;
          color: var(--ms-muted);
        }
        .ms-stats-row {
          display: grid;
          grid-template-columns: 1fr;
          gap: 12px;
        }
        .ms-stat-box {
          background: var(--ms-cream);
          border: 2px solid var(--ms-ink);
          box-shadow: 3px 3px 0 var(--ms-ink);
          padding: 14px;
        }
        .ms-stat-val {
          font-family: var(--ms-font-display);
          font-size: 34px;
          line-height: 1;
          font-weight: 800;
          color: var(--ms-ink);
        }
        .ms-stat-lbl {
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.6px;
          color: var(--ms-muted);
          text-transform: uppercase;
          margin-top: 4px;
        }
        .ms-steps-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 14px;
        }
        .ms-quote-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 14px;
        }
        .ms-quote-card {
          background: var(--ms-surface);
          border: 2px solid var(--ms-ink);
          box-shadow: 4px 4px 0 var(--ms-ink);
          padding: 16px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          gap: 12px;
          position: relative;
        }
        .ms-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 16px;
        }
        .ms-grid-flagship {
          display: grid;
          grid-template-columns: 1fr;
          gap: 16px;
        }
        .ms-card {
          background: var(--ms-surface);
          border: 2px solid var(--ms-ink);
          box-shadow: 4px 4px 0 var(--ms-ink);
          padding: 20px 18px 18px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          gap: 16px;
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
          text-transform: uppercase;
          color: var(--ms-ink);
          background: var(--ms-yellow);
          border: 2px solid var(--ms-ink);
          padding: 2px 6px;
        }
        .ms-card-pillar {
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
          color: var(--ms-ink);
          background: var(--ms-cream);
          border: 2px solid var(--ms-ink);
          padding: 2px 6px;
        }
        .ms-status-cleared {
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
          padding: 2px 6px;
          border: 2px solid var(--ms-ink);
          background: #DCFCE7;
          color: #14532D;
        }
        .ms-status-visited {
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
          padding: 2px 6px;
          border: 2px solid var(--ms-ink);
          background: #FEF08A;
          color: #111111;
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
          border: 2px solid var(--ms-ink);
          box-shadow: 3px 3px 0 var(--ms-ink);
          background: var(--card-btn-bg, #2563EB);
          color: #FFFFFF;
          font-family: var(--ms-font-mono);
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
        }
        .ms-alert-banner {
          border: 2px solid var(--ms-ink);
          border-left: 8px solid var(--ms-red);
          box-shadow: 4px 4px 0 var(--ms-ink);
          background: #FEE2E2;
          color: #7F1D1D;
          padding: 14px 16px;
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          font-size: 12px;
          font-weight: 700;
        }
        .ms-ticker {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 8px;
          padding: 12px 14px;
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
          text-transform: uppercase;
          font-size: 10px;
          padding: 3px 8px;
        }
        .ms-ticker-chip {
          padding: 3px 8px;
          background: var(--ms-surface);
          border: 2px solid var(--ms-ink);
          color: var(--ms-ink);
          font-size: 11px;
          font-weight: 700;
        }
        .ms-ticker-iq {
          margin-left: auto;
          padding: 3px 8px;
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
          gap: 8px;
        }
        .ms-tab {
          padding: 8px 14px;
          border: 2px solid var(--ms-ink);
          box-shadow: 3px 3px 0 var(--ms-ink);
          background: var(--ms-surface);
          color: var(--ms-ink);
          font-family: var(--ms-font-mono);
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          cursor: pointer;
        }
        .ms-tab.is-active {
          background: var(--ms-ink);
          color: #FFFFFF;
        }
        .ms-portals-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 14px;
        }
        .ms-faq-btn {
          width: 100%;
          text-align: left;
          background: var(--ms-cream);
          border: 2px solid var(--ms-ink);
          padding: 12px 14px;
          font-family: var(--ms-font-mono);
          font-size: 12px;
          font-weight: 700;
          color: var(--ms-ink);
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          cursor: pointer;
        }
        .ms-input,
        .ms-textarea {
          width: 100%;
          padding: 10px 12px;
          border: 2px solid var(--ms-ink);
          border-radius: 0;
          background: var(--ms-cream);
          color: var(--ms-ink);
          font-family: var(--ms-font-mono);
          font-size: 12px;
        }
        .ms-textarea {
          min-height: 108px;
          resize: vertical;
        }
        .ms-modal-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(17, 17, 17, 0.55);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 16px;
          z-index: 60;
        }
        .ms-modal-card {
          width: 100%;
          max-width: 440px;
          background: var(--ms-surface);
          border: 3px solid var(--ms-ink);
          box-shadow: 6px 6px 0 var(--ms-ink);
          padding: 22px;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .ms-footer {
          background: var(--ms-cream);
          color: var(--ms-ink);
          border-top: 2px solid var(--ms-ink);
          padding: 20px 16px;
          text-align: center;
          font-size: 11px;
          line-height: 1.6;
          font-weight: 700;
        }
        @media (min-width: 640px) {
          .ms-stats-row,
          .ms-steps-grid,
          .ms-grid-flagship {
            grid-template-columns: repeat(3, 1fr);
          }
          .ms-quote-grid,
          .ms-portals-grid,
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
        }
        @media print {
          @page {
            size: A4 landscape;
            margin: 12mm;
          }
          .ms-ribbon,
          .ms-header,
          .ms-footer,
          .ms-tabs,
          .ms-grid,
          .ms-ticker,
          .ms-alert-banner,
          .ms-no-print,
          .sajag-certificate input,
          .sajag-certificate button {
            display: none !important;
          }
          .ms-root,
          .ms-main {
            background: #FFFFFF;
            padding: 0;
          }
          .sajag-certificate {
            box-shadow: none !important;
            break-inside: avoid;
          }
        }
      `}</style>

      {/* Civic Utility Ribbon */}
      <div className="ms-ribbon">
        <div className="ms-container ms-ribbon-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <a href="tel:1930" className="ms-pill-sos">
              📞 {t.ribbonHelpline}
            </a>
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
          </div>
          <div className="ms-actions">
            {!isInstalled && (
              <button type="button" className="ms-btn ms-btn-sm ms-btn-yellow" onClick={handleInstallClick}>
                ⬇ {t.installBtn}
              </button>
            )}
            <button
              type="button"
              className="ms-btn ms-btn-sm"
              aria-pressed={easyRead}
              title={ui.easyReadLabel}
              onClick={() => setEasyRead((prev) => !prev)}
              style={{
                background: easyRead ? '#111111' : '#FFFFFF',
                color: easyRead ? '#FACC15' : '#111111',
              }}
            >
              A+
            </button>
            <select
              aria-label={ui.languageLabel}
              className="ms-btn ms-btn-sm"
              value={safeLang}
              onChange={(e) => {
                const next = normalizeLanguage(e.target.value)
                if (onSyncLanguage) onSyncLanguage(next)
                else onToggleLanguage?.(next)
              }}
              style={{ textTransform: 'none', maxWidth: '126px', padding: '5px 8px' }}
            >
              {SUPPORTED_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>{l.nativeName}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Main Header & Civic Portal Primary Tab Bar */}
      <header className="ms-header">
        <div className="ms-container ms-header-inner">
          <button type="button" className="ms-brand" onClick={() => switchTab('home')}>
            <span className="ms-brand-mark">
              <ShieldMark size={36} />
            </span>
            <span>
              <div className="ms-brand-name">SAJAG AI</div>
              <div className="ms-brand-sub">{t.brandSub}</div>
            </span>
          </button>

          <div className="ms-actions">
            {session ? (
              <>
                <span className="ms-user-badge">
                  {session.handle} • {isHindi ? personaObj.hi : personaObj.en}
                </span>
                <button type="button" className="ms-btn ms-btn-sm" onClick={handleSignOut}>
                  {t.signOut}
                </button>
              </>
            ) : (
              <button type="button" className="ms-btn ms-btn-sm" onClick={() => setShowAuthModal(true)}>
                {t.signIn}
              </button>
            )}
          </div>
        </div>

        <nav className="ms-nav-wrap" aria-label="Primary portal navigation">
          <div className="ms-container">
            <div className="ms-nav-tabs" role="tablist">
              {[
                { id: 'home', label: ui.tabHome },
                { id: 'apps', label: ui.tabApps },
                { id: 'help', label: ui.tabHelp },
                { id: 'contact', label: ui.tabContact },
              ].map((tab, idx) => (
                <button
                  key={tab.id}
                  id={`portal-tab-${tab.id}`}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  aria-controls={`portal-panel-${tab.id}`}
                  className={`ms-nav-tab${activeTab === tab.id ? ' is-active' : ''}`}
                  onClick={() => switchTab(tab.id)}
                  onKeyDown={(e) => handleTabKeyDown(e, idx)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </nav>
      </header>

      {/* Install fallback popover */}
      {showInstallHelp && (
        <div className="ms-container" style={{ marginTop: '14px' }}>
          <div className="ms-panel" style={{ background: '#FEF08A', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
            <div style={{ flex: '1 1 260px' }}>
              <strong style={{ fontSize: '13px', textTransform: 'uppercase' }}>{t.installFallbackTitle}</strong>
              <p className="ms-p" style={{ color: '#111111', fontSize: '12px' }}>{t.installFallbackDesktop}</p>
              <p className="ms-p" style={{ color: '#111111', fontSize: '12px' }}>{t.installFallbackMobile}</p>
            </div>
            <button type="button" className="ms-btn ms-btn-sm" onClick={() => setShowInstallHelp(false)}>
              {t.installClose}
            </button>
          </div>
        </div>
      )}

      {/* TAB 1: HOME */}
      {activeTab === 'home' && (
        <main id="portal-panel-home" role="tabpanel" aria-labelledby="portal-tab-home" className="ms-container ms-main">
          <section className="ms-panel" style={{ borderTop: '8px solid #2563EB' }}>
            <span className="ms-eyebrow">{t.heroBadge}</span>
            <h1 className="ms-h1">{t.heroTitle}</h1>
            <p className="ms-p" style={{ maxWidth: '66ch', fontSize: '14px' }}>{t.heroDesc}</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '18px' }}>
              <button type="button" className="ms-btn ms-btn-primary" onClick={() => switchTab('apps')}>
                {t.ctaExplore}
              </button>
              <button type="button" className="ms-btn ms-btn-danger" onClick={() => switchTab('help')}>
                {t.ctaReport}
              </button>
            </div>

            <div className="ms-stats-row" style={{ marginTop: '20px' }}>
              <div className="ms-stat-box">
                <div className="ms-stat-val">{syncedState.cyberIq}</div>
                <div className="ms-stat-lbl">{t.statIq}</div>
              </div>
              <div className="ms-stat-box">
                <div className="ms-stat-val">{syncedState.completedMissions.length}</div>
                <div className="ms-stat-lbl">{t.statMissions}</div>
              </div>
              <div className="ms-stat-box">
                <div className="ms-stat-val">{health ? `${health.onlineCount}/9` : '9/9'}</div>
                <div className="ms-stat-lbl">{t.statSites}</div>
              </div>
            </div>
          </section>

          <section>
            <h2 className="ms-h2" style={{ marginBottom: '12px' }}>{t.howTitle}</h2>
            <div className="ms-steps-grid">
              {[
                { title: t.step1Title, desc: t.step1Desc, color: '#FACC15' },
                { title: t.step2Title, desc: t.step2Desc, color: '#2563EB' },
                { title: t.step3Title, desc: t.step3Desc, color: '#DC2626' },
              ].map((step) => (
                <div key={step.title} className="ms-panel" style={{ borderTop: `6px solid ${step.color}` }}>
                  <h3 style={{ margin: 0, fontFamily: 'var(--ms-font-display)', fontSize: '24px', textTransform: 'uppercase' }}>
                    {step.title}
                  </h3>
                  <p className="ms-p" style={{ fontSize: '12px' }}>{step.desc}</p>
                </div>
              ))}
            </div>
          </section>

          <section>
            <span className="ms-eyebrow">{t.testimonialsBadge}</span>
            <h2 className="ms-h2">{t.testimonialsTitle}</h2>
            <p className="ms-p" style={{ marginBottom: '14px' }}>{t.testimonialsSub}</p>
            <div className="ms-quote-grid">
              {PILOT_TESTIMONIALS.map((item) => (
                <article key={item.id} className="ms-quote-card" style={{ borderTop: `6px solid ${item.accent}` }}>
                  <div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '10px' }}>
                      <span className="ms-card-case">{isHindi ? item.cohortHi : item.cohortEn}</span>
                      <span className="ms-card-pillar">{isHindi ? item.toolHi : item.toolEn}</span>
                    </div>
                    <p style={{ margin: 0, fontSize: '12.5px', lineHeight: 1.6, color: '#111111' }}>
                      “{isHindi ? item.quoteHi : item.quoteEn}”
                    </p>
                  </div>
                  <strong style={{ fontSize: '11px', textTransform: 'uppercase', color: '#374151' }}>
                    — {isHindi ? item.nameHi : item.nameEn}
                  </strong>
                </article>
              ))}
            </div>
          </section>

          <section>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '10px', marginBottom: '12px' }}>
              <h2 className="ms-h2">{t.flagshipTitle}</h2>
              <button type="button" className="ms-btn ms-btn-sm ms-btn-primary" onClick={() => switchTab('apps')}>
                {t.seeAllApps}
              </button>
            </div>
            <div className="ms-grid-flagship">{flagshipSites.map(renderSiteCard)}</div>
          </section>
        </main>
      )}

      {/* TAB 2: DEFENSE APPS DIRECTORY */}
      {activeTab === 'apps' && (
        <main id="portal-panel-apps" role="tabpanel" aria-labelledby="portal-tab-apps" className="ms-container ms-main">
          {scamWave?.active && (
            <div role="alert" className="ms-alert-banner">
              <span>🚨 {scamWave.headline || `ACTIVE SCAM WAVE: ${scamWave.label}`}</span>
              <button type="button" className="ms-btn ms-btn-sm ms-btn-danger" onClick={handleToggleWave} disabled={waveBusy}>
                {t.waveEnd}
              </button>
            </div>
          )}

          <div className="ms-no-print" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: '12px' }}>
            <div>
              <span className="ms-eyebrow">{t.consoleEyebrow}</span>
              <h1 className="ms-h1" style={{ fontSize: 'clamp(30px, 4.4vw, 44px)' }}>{t.consoleTitle}</h1>
              <p className="ms-p">{t.consoleSub}</p>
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
              <span className="ms-ticker-label">{t.tickerLabel}</span>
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

          <div className="ms-tabs" role="tablist" aria-label="Filter defense websites">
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

          <div className="ms-grid">{visibleSites.map(renderSiteCard)}</div>
        </main>
      )}

      {/* TAB 3: HELP & OFFICIAL PORTALS */}
      {activeTab === 'help' && (
        <main id="portal-panel-help" role="tabpanel" aria-labelledby="portal-tab-help" className="ms-container ms-main">
          <section className="ms-panel" style={{ background: '#FEE2E2', borderLeft: '10px solid #DC2626' }}>
            <span className="ms-eyebrow" style={{ background: '#111111', color: '#FACC15' }}>{t.helpEyebrow}</span>
            <h1 className="ms-h1" style={{ fontSize: 'clamp(30px, 4.4vw, 44px)', color: '#7F1D1D' }}>{t.helpTitle}</h1>
            <p className="ms-p" style={{ color: '#7F1D1D', fontWeight: 700 }}>{t.helpSub}</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '14px' }}>
              <a href="tel:1930" className="ms-btn ms-btn-danger">{t.call1930}</a>
              <a href="tel:112" className="ms-btn">{t.call112}</a>
            </div>
            <ol style={{ margin: '16px 0 0', paddingLeft: '20px', fontSize: '12.5px', lineHeight: 1.65, fontWeight: 700, color: '#111111' }}>
              {t.goldenSteps.map((step) => (
                <li key={step} style={{ marginBottom: '4px' }}>{step}</li>
              ))}
            </ol>
          </section>

          <section>
            <h2 className="ms-h2" style={{ marginBottom: '12px' }}>{t.portalsTitle}</h2>
            <div className="ms-portals-grid">
              {OFFICIAL_PORTAL_DIRECTORY.map((portal) => (
                <article key={portal.id} className="ms-panel" style={{ borderTop: `6px solid ${portal.accent}`, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '12px' }}>
                  <div>
                    <span className="ms-card-case">{isHindi ? portal.tagHi : portal.tagEn}</span>
                    <h3 style={{ margin: '8px 0 0', fontFamily: 'var(--ms-font-display)', fontSize: '23px', lineHeight: 1.1, textTransform: 'uppercase' }}>
                      {isHindi ? portal.titleHi : portal.titleEn}
                    </h3>
                    <p className="ms-p" style={{ fontSize: '12px' }}>{isHindi ? portal.descHi : portal.descEn}</p>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {portal.links.map((lnk) => (
                      <a
                        key={lnk.href}
                        href={lnk.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ms-btn ms-btn-sm ms-btn-primary"
                      >
                        {isHindi ? lnk.labelHi : lnk.labelEn}
                      </a>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="ms-panel">
            <h2 className="ms-h2" style={{ marginBottom: '12px' }}>{t.faqTitle}</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {FAQ_ITEMS.map((item) => {
                const open = openFaqId === item.id
                return (
                  <div key={item.id}>
                    <button
                      type="button"
                      className="ms-faq-btn"
                      aria-expanded={open}
                      onClick={() => setOpenFaqId(open ? '' : item.id)}
                    >
                      <span>{isHindi ? item.qHi : item.qEn}</span>
                      <span>{open ? '−' : '+'}</span>
                    </button>
                    {open && (
                      <div style={{ border: '2px solid #111111', borderTop: 'none', background: '#FFFFFF', padding: '12px 14px', fontSize: '12px', lineHeight: 1.6, color: '#374151' }}>
                        {isHindi ? item.aHi : item.aEn}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </section>
        </main>
      )}

      {/* TAB 4: CONTACT & ABOUT */}
      {activeTab === 'contact' && (
        <main id="portal-panel-contact" role="tabpanel" aria-labelledby="portal-tab-contact" className="ms-container ms-main">
          <section className="ms-panel" style={{ borderTop: '6px solid #2563EB' }}>
            <span className="ms-eyebrow">{t.aboutEyebrow}</span>
            <h1 className="ms-h1" style={{ fontSize: 'clamp(30px, 4.4vw, 44px)' }}>{t.aboutTitle}</h1>
            <p className="ms-p">{t.aboutDesc}</p>

            <h3 style={{ margin: '18px 0 8px', fontFamily: 'var(--ms-font-display)', fontSize: '24px', textTransform: 'uppercase' }}>
              {t.archTitle}
            </h3>
            <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '12.5px', lineHeight: 1.65, color: '#374151' }}>
              {t.archBullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          </section>

          <section className="ms-panel">
            <h2 className="ms-h2" style={{ marginBottom: '12px' }}>{t.teamTitle}</h2>
            <div className="ms-steps-grid">
              {TEAM_MEMBERS.map((member) => (
                <div key={member.name} className="ms-stat-box" style={{ background: '#FFFFFF' }}>
                  <div style={{ fontFamily: 'var(--ms-font-display)', fontSize: '24px', fontWeight: 800, textTransform: 'uppercase' }}>
                    {member.name}
                  </div>
                  <p className="ms-p" style={{ fontSize: '11.5px' }}>{isHindi ? member.roleHi : member.roleEn}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="ms-panel">
            <h2 className="ms-h2" style={{ marginBottom: '12px' }}>{t.contactTitle}</h2>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                handleCopyContact()
              }}
              style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
            >
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
                <label style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>
                  <span>{t.contactName}</span>
                  <input type="text" className="ms-input" value={contactName} onChange={(e) => setContactName(e.target.value)} maxLength={60} />
                </label>
                <label style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>
                  <span>{t.contactCat}</span>
                  <select className="ms-input" value={contactCatIdx} onChange={(e) => setContactCatIdx(Number(e.target.value))}>
                    {t.contactCatOptions.map((opt, idx) => (
                      <option key={opt} value={idx}>{opt}</option>
                    ))}
                  </select>
                </label>
              </div>
              <label style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>
                <span>{t.contactMsg}</span>
                <textarea
                  className="ms-textarea"
                  value={contactMsg}
                  onChange={(e) => {
                    setContactMsg(e.target.value)
                    if (contactError) setContactError('')
                  }}
                  placeholder={t.contactPlaceholder}
                  maxLength={1000}
                />
              </label>

              {contactError && (
                <div role="alert" style={{ background: '#FEE2E2', border: '2px solid #111111', padding: '8px 10px', color: '#7F1D1D', fontSize: '12px', fontWeight: 700 }}>
                  {contactError}
                </div>
              )}
              {contactNotice && (
                <div role="status" style={{ background: '#DCFCE7', border: '2px solid #111111', padding: '8px 10px', color: '#14532D', fontSize: '12px', fontWeight: 700 }}>
                  {contactNotice}
                </div>
              )}

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                <button type="submit" className="ms-btn ms-btn-primary">
                  {contactNotice ? t.contactCopied : t.contactCopy}
                </button>
                <a
                  href={mailtoHref}
                  className="ms-btn"
                  onClick={(e) => {
                    if (contactMsg.trim().length < 10) {
                      e.preventDefault()
                      setContactError(t.contactErr)
                    }
                  }}
                >
                  {t.contactMail}
                </a>
              </div>
            </form>
          </section>
        </main>
      )}

      {/* Optional Citizen Handle Modal */}
      {showAuthModal && (
        <div className="ms-modal-backdrop" role="dialog" aria-modal="true" aria-label={t.loginTitle}>
          <form className="ms-modal-card" onSubmit={handleAuthSubmit}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ margin: 0, fontFamily: 'var(--ms-font-display)', fontSize: '28px', textTransform: 'uppercase' }}>
                {t.loginTitle}
              </h2>
              <button type="button" className="ms-btn ms-btn-sm" onClick={() => setShowAuthModal(false)}>
                ✕
              </button>
            </div>
            <p className="ms-p" style={{ margin: 0, fontSize: '12px' }}>{t.loginSub}</p>
            <label style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>
              <span>{t.handleLabel}</span>
              <input
                type="text"
                className="ms-input"
                value={handleInput}
                onChange={(e) => setHandleInput(e.target.value)}
                placeholder={t.handlePlaceholder}
                maxLength={32}
              />
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
              {PERSONAS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className={`ms-tab${personaInput === p.id ? ' is-active' : ''}`}
                  onClick={() => setPersonaInput(p.id)}
                >
                  {isHindi ? p.hi : p.en}
                </button>
              ))}
            </div>
            <button type="submit" className="ms-btn ms-btn-primary">{t.saveHandle}</button>
            <button type="button" className="ms-btn" onClick={handleGuest}>{t.guestBtn}</button>
            <span style={{ fontSize: '11px', color: '#374151', fontWeight: 700 }}>{t.privacyBadge}</span>
          </form>
        </div>
      )}

      <footer className="ms-footer">
        <div className="ms-container">{t.disclaimer}</div>
      </footer>
    </div>
  )
}
