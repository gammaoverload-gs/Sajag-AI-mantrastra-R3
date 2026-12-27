import { useMemo, useState } from 'react'
import { ImposterSpotterDrill, DltHeaderInspector } from './labs/PortalVerifierModes.jsx'
import AdaptiveQuizLab from './shared/AdaptiveQuizLab.jsx'
import { getStrings } from '../lib/i18n.js'

const MULTI_PART_TLDS = [
  'gov.in',
  'nic.in',
  'ac.in',
  'co.in',
  'org.in',
  'net.in',
  'edu.in',
  'res.in',
  'mil.in',
  'gen.in',
  'ind.in',
  'firm.in',
]

const OFFICIAL_PORTALS = [
  {
    id: 'incometax',
    domain: 'incometax.gov.in',
    url: 'https://www.incometax.gov.in',
    nameEn: 'Income Tax e-Filing',
    nameHi: 'इनकम टैक्स ई-फाइलिंग',
    noteEn: 'ITR filing, refunds & Section 143(1) notices',
    noteHi: 'ITR फाइलिंग, रिफंड और नोटिस जांच',
    keywords: ['incometax', 'income-tax', 'itr', 'tax-refund', 'efiling', 'pan-refund'],
  },
  {
    id: 'rti',
    domain: 'rtionline.gov.in',
    url: 'https://rtionline.gov.in',
    nameEn: 'RTI Online (Central)',
    nameHi: 'RTI ऑनलाइन (केंद्रीय)',
    noteEn: 'Official Central RTI fee is only ₹10 (free for BPL)',
    noteHi: 'आधिकारिक केंद्रीय RTI शुल्क केवल ₹10 (BPL निःशुल्क)',
    keywords: ['rtionline', 'rti-online', 'rti-apply', 'rti-india', 'rti-express', 'rti-gov'],
  },
  {
    id: 'cybercrime',
    domain: 'cybercrime.gov.in',
    url: 'https://cybercrime.gov.in',
    nameEn: 'National Cyber Crime Portal (1930)',
    nameHi: 'राष्ट्रीय साइबर क्राइम पोर्टल (1930)',
    noteEn: 'Report financial fraud & cyber complaints. Helpline: 1930',
    noteHi: 'साइबर ठगी की ऑनलाइन शिकायत। हेल्पलाइन: 1930',
    keywords: ['cybercrime', 'cyber-crime', '1930-help', 'i4c-complaint'],
  },
  {
    id: 'sancharsaathi',
    domain: 'sancharsaathi.gov.in',
    url: 'https://sancharsaathi.gov.in',
    nameEn: 'Sanchar Saathi / Chakshu',
    nameHi: 'संचार साथी / चक्षु',
    noteEn: 'Report suspected fraud calls, SMS & stolen phones',
    noteHi: 'फर्जी कॉल, SMS और चोरी हुए फोन की रिपोर्ट',
    keywords: ['sancharsaathi', 'sanchar-saathi', 'chakshu', 'trai-sim'],
  },
  {
    id: 'parivahan',
    domain: 'parivahan.gov.in',
    url: 'https://echallan.parivahan.gov.in',
    nameEn: 'Parivahan e-Challan',
    nameHi: 'परिवहन ई-चालान',
    noteEn: 'Official traffic challans, RC & DL verification',
    noteHi: 'असली ट्रैफिक चालान, RC और लाइसेंस सेवाएं',
    keywords: ['parivahan', 'echallan', 'e-challan', 'challan', 'vahan', 'sarathi', 'rto-'],
  },
  {
    id: 'uidai',
    domain: 'uidai.gov.in',
    url: 'https://uidai.gov.in',
    nameEn: 'UIDAI Aadhaar',
    nameHi: 'UIDAI आधार',
    noteEn: 'Aadhaar download, lock/unlock biometrics & updates',
    noteHi: 'आधार डाउनलोड, बायोमेट्रिक लॉक और अपडेट',
    keywords: ['uidai', 'aadhaar', 'aadhar', 'myaadhaar'],
  },
  {
    id: 'epfo',
    domain: 'epfindia.gov.in',
    url: 'https://www.epfindia.gov.in',
    nameEn: 'EPFO Member Services',
    nameHi: 'EPFO सदस्य सेवाएं',
    noteEn: 'PF passbook, UAN activation & pension status',
    noteHi: 'PF पासबुक, UAN और पेंशन स्थिति जांच',
    keywords: ['epfindia', 'epfo', 'uan-portal', 'pf-claim', 'pf-kyc'],
  },
  {
    id: 'digilocker',
    domain: 'digilocker.gov.in',
    url: 'https://www.digilocker.gov.in',
    nameEn: 'DigiLocker',
    nameHi: 'डिजिलॉकर',
    noteEn: 'Verified digital documents & government certificates',
    noteHi: 'प्रमाणित डिजिटल दस्तावेज़ और सरकारी प्रमाणपत्र',
    keywords: ['digilocker', 'digi-locker'],
  },
]

const TEST_CHIPS = [
  'https://incometax.gov.in',
  'https://parivahan-gov-in.xyz',
  'https://incometax.gov.in.kyc-update.com',
  'https://incometax-refund-gov.in',
  'https://rtionline-apply.org',
  'https://parivahan.gov.in',
]

const DRILL_ROUNDS = [
  {
    id: 'round-itr',
    labelEn: 'Income Tax Refund',
    labelHi: 'इनकम टैक्स रिफंड',
    real: 'https://incometax.gov.in',
    fake: 'https://incometax-refund-gov.in',
    highlightToken: '-gov.in',
    trickEn: 'Hyphen before "gov.in" (-gov.in): the real root domain is "incometax-refund-gov.in" on commercial .in, NOT .gov.in.',
    trickHi: '"gov.in" से पहले हाइफन (-gov.in) लगा है। असली सरकारी डोमेन का अंत ठीक ".gov.in" से होता है, "-gov.in" से नहीं।',
  },
  {
    id: 'round-rti',
    labelEn: 'RTI Filing Portal',
    labelHi: 'RTI आवेदन पोर्टल',
    real: 'https://rtionline.gov.in',
    fake: 'https://rtionline-gov.in',
    highlightToken: '-gov.in',
    trickEn: 'Hyphen spoofing "-gov.in" replaces the dot! Always verify there is a DOT right before gov.in.',
    trickHi: 'डॉट (.) की जगह हाइफन (-) लगाकर "-gov.in" बनाया गया है। हमेशा जांचें कि gov.in से पहले डॉट हो।',
  },
  {
    id: 'round-uidai',
    labelEn: 'Aadhaar Update',
    labelHi: 'आधार अपडेट पोर्टल',
    real: 'https://uidai.gov.in',
    fake: 'https://uidai-update.co.in',
    highlightToken: '.co.in',
    trickEn: 'Commercial ".co.in" TLD impersonating UIDAI. Government websites never use .co.in.',
    trickHi: 'यह निजी ".co.in" डोमेन है जो UIDAI की नकल कर रहा है। सरकारी वेबसाइट कभी .co.in इस्तेमाल नहीं करती।',
  },
  {
    id: 'round-parivahan',
    labelEn: 'Traffic e-Challan',
    labelHi: 'ट्रैफिक ई-चालान',
    real: 'https://echallan.parivahan.gov.in',
    fake: 'https://parivahan.gov.in.check-fine.com',
    highlightToken: '.check-fine.com',
    trickEn: 'Fake subdomain trick! Putting "parivahan.gov.in" early hides the real owner at the end: "check-fine.com".',
    trickHi: 'नकली सब-डोमेन चाल! शुरुआत में "parivahan.gov.in" लिखकर असली मालिक ".check-fine.com" को अंत में छिपाया गया है।',
  },
  {
    id: 'round-cyber',
    labelEn: 'Cybercrime Complaint',
    labelHi: 'साइबर क्राइम शिकायत',
    real: 'https://cybercrime.gov.in',
    fake: 'https://cybercrime-report.org',
    highlightToken: '.org',
    trickEn: 'Uses ".org" instead of ".gov.in". Official National Cyber Crime reporting is strictly cybercrime.gov.in.',
    trickHi: 'यहां ".gov.in" की जगह ".org" लिखा है। राष्ट्रीय साइबर शिकायत केवल cybercrime.gov.in पर ही दर्ज होती है।',
  },
]

const COPY = {
  en: {
    back: 'Back',
    privacyBadge: '100% Client-Side Parser • Zero Network Calls',
    title: 'Bharat Official Portal Verifier & Lookalike Spotter',
    subtitle: 'Dissect any URL safely without opening it, bookmark genuine Indian government portals, and train your eyes to catch deceptive lookalikes.',
    inspectorTitle: '1. Live URL Anatomy Inspector',
    inputLabel: 'Type or Paste Any URL to Inspect',
    inputPlaceholder: 'e.g. https://incometax-refund-gov.in',
    chipsLabel: '1-Click Test Chips:',
    parseError: 'Please enter a valid domain or URL (e.g., https://rtionline.gov.in).',
    protocol: 'Protocol',
    subdomain: 'Subdomain',
    rootDomain: 'Root Domain',
    tld: 'TLD',
    path: 'Path',
    none: '(none)',
    verdictVerified: 'VERIFIED GOVT PORTAL (.gov.in / .nic.in)',
    verdictOtherGovt: 'GOVT DOMAIN (.gov.in / .nic.in) — VERIFY AUTHORITY',
    verdictLookalike: 'DANGEROUS LOOKALIKE / IMPERSONATION',
    verdictExternal: 'UNVERIFIED EXTERNAL DOMAIN',
    flagsLabel: 'Detected Tricks & Warnings',
    altLabel: 'Official Alternative:',
    noFetchNote: 'This tool only inspects text using URL parsing—it never visits or fetches the entered address.',
    directoryTitle: '2. Official Indian Portals Quick Directory',
    directorySubtitle: 'Safe reference list of 8 essential official portals. Copy the verified address and paste it manually into your browser.',
    copyUrl: 'Copy Official URL',
    copiedUrl: 'Copied!',
    drillTitle: '3. Mini-Game: "Spot the Fake Portal" (5 Rounds)',
    drillSubtitle: 'Tap the GENUINE official government portal. Watch closely for hyphens, subdomains, and commercial TLDs.',
    roundLabel: 'Round',
    scoreLabel: 'Score',
    correctBadge: 'CORRECT! REAL PORTAL SPOTTED',
    wrongBadge: 'WATCH OUT! THAT WAS THE LOOKALIKE',
    trickPrefix: 'Deceptive Trick:',
    nextRound: 'Next Round',
    seeScore: 'See Final Score',
    playAgain: 'Play Again',
    drillComplete: 'Drill Complete!',
  },
  hi: {
    back: 'वापस',
    privacyBadge: '100% लोकल ब्राउज़र जांच • कोई नेटवर्क कॉल नहीं',
    title: 'भारत आधिकारिक पोर्टल सत्यापनकर्ता',
    subtitle: 'किसी भी लिंक को खोले बिना सुरक्षित रूप से जांचें, असली सरकारी पोर्टल सेव करें और नकली वेबसाइट पहचानने का अभ्यास करें।',
    inspectorTitle: '1. लाइव URL संरचना निरीक्षक',
    inputLabel: 'जांचने के लिए कोई भी URL लिखें या पेस्ट करें',
    inputPlaceholder: 'जैसे https://incometax-refund-gov.in',
    chipsLabel: '1-क्लिक टेस्ट उदाहरण:',
    parseError: 'कृपया सही डोमेन या URL लिखें (जैसे https://rtionline.gov.in)।',
    protocol: 'प्रोटोकॉल',
    subdomain: 'सब-डोमेन',
    rootDomain: 'मुख्य डोमेन (Root)',
    tld: 'अंतिम भाग (TLD)',
    path: 'पाथ',
    none: '(कुछ नहीं)',
    verdictVerified: 'सत्यापित सरकारी पोर्टल (.gov.in / .nic.in)',
    verdictOtherGovt: 'सरकारी डोमेन (.gov.in / .nic.in) — विभाग जांचें',
    verdictLookalike: 'खतरनाक नकली / हमशक्ल वेबसाइट',
    verdictExternal: 'असत्यापित बाहरी वेबसाइट',
    flagsLabel: 'पकड़ी गई चाल और चेतावनियां',
    altLabel: 'असली आधिकारिक विकल्प:',
    noFetchNote: 'यह टूल केवल टेक्स्ट के रूप में URL जांचता है—यह वेबसाइट को कभी खोलता या लोड नहीं करता।',
    directoryTitle: '2. आधिकारिक भारतीय पोर्टल निर्देशिका',
    directorySubtitle: '8 जरूरी सरकारी वेबसाइटों की सुरक्षित सूची। लिंक कॉपी करके अपने ब्राउज़र में खुद खोलें।',
    copyUrl: 'असली URL कॉपी करें',
    copiedUrl: 'कॉपी हो गया!',
    drillTitle: '3. मिनी-गेम: "नकली पोर्टल पहचानो" (5 राउंड)',
    drillSubtitle: 'दोनों में से असली सरकारी पोर्टल चुनें। हाइफन (-), नकली सब-डोमेन और .com/.org पर ध्यान दें।',
    roundLabel: 'राउंड',
    scoreLabel: 'स्कोर',
    correctBadge: 'सही जवाब! असली पोर्टल पहचान लिया',
    wrongBadge: 'सावधान! वह नकली वेबसाइट थी',
    trickPrefix: 'धोखे की चाल:',
    nextRound: 'अगला राउंड',
    seeScore: 'फाइनल स्कोर देखें',
    playAgain: 'फिर से खेलें',
    drillComplete: 'अभ्यास पूरा हुआ!',
  },
}

function getRankTitle(score, isHindi) {
  if (score === 5) return isHindi ? 'बाज की नज़र (Eagle Eye)' : 'Eagle Eye'
  if (score === 4) return isHindi ? 'तेज पारखी (Sharp Spotter)' : 'Sharp Spotter'
  if (score === 3) return isHindi ? 'सतर्क नागरिक (Getting Alert)' : 'Getting Alert'
  return isHindi ? 'अभ्यास जारी रखें (Keep Practicing)' : 'Keep Practicing'
}

function splitHostname(hostname) {
  const clean = hostname.toLowerCase().replace(/\.+$/, '')
  const parts = clean.split('.').filter(Boolean)
  if (parts.length < 2) {
    return { subdomain: '', rootDomain: clean, tld: '' }
  }

  let tld = parts[parts.length - 1]
  for (const multi of MULTI_PART_TLDS) {
    if (clean === multi || clean.endsWith(`.${multi}`)) {
      tld = multi
      break
    }
  }

  const tldParts = tld.split('.').length
  if (parts.length <= tldParts) {
    return { subdomain: '', rootDomain: clean, tld }
  }

  const rootLabel = parts[parts.length - tldParts - 1]
  const rootDomain = `${rootLabel}.${tld}`
  const subdomain = parts.slice(0, parts.length - tldParts - 1).join('.')

  return { subdomain, rootDomain, tld }
}

function analyzePortalUrl(rawInput, t) {
  const trimmed = (rawInput || '').trim()
  if (!trimmed) return { empty: true }

  // Support defanged links pasted from ScamXRay strictly for local text inspection
  const normalized = trimmed
    .replace(/^hxxps:\/\//i, 'https://')
    .replace(/^hxxp:\/\//i, 'http://')
    .replace(/\[\.\]/g, '.')

  const withScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(normalized) ? normalized : `https://${normalized}`

  let parsed
  try {
    parsed = new URL(withScheme)
  } catch {
    return { invalid: true }
  }

  if (!parsed.hostname || !parsed.hostname.includes('.')) {
    return { invalid: true }
  }

  const protocol = parsed.protocol
  const hostname = parsed.hostname.toLowerCase().replace(/\.+$/, '')
  const pathname = parsed.pathname || '/'
  const { subdomain, rootDomain, tld } = splitHostname(hostname)
  const hasUserinfo = Boolean(parsed.username || parsed.password)
  const isHttps = protocol === 'https:'
  const isGovtTld = tld === 'gov.in' || tld === 'nic.in'
  const hasApk = /\.apk(?:$|[/?#])/i.test(pathname + parsed.search)
  const hasHyphenGovSpoof = /-gov(?:\.|$)|-nic(?:\.|$)|gov-|nic-/i.test(hostname) && !isGovtTld
  const embeddedGovtTrick = /\.(?:gov|nic)\.in\./i.test(hostname) && !isGovtTld
  const hasHomoglyphTrick =
    hostname.includes('xn--') || [...hostname].some((ch) => ch.charCodeAt(0) > 127)

  const matchedOfficial = OFFICIAL_PORTALS.find(
    (p) => hostname === p.domain || hostname.endsWith(`.${p.domain}`),
  )

  let impersonatedPortal = null
  if (!isGovtTld || embeddedGovtTrick || hasUserinfo) {
    impersonatedPortal = OFFICIAL_PORTALS.find((p) => {
      const baseName = p.domain.split('.')[0]
      return hostname.includes(baseName) || p.keywords.some((kw) => hostname.includes(kw))
    })
  }

  const warnings = []
  if (hasUserinfo) {
    warnings.push({
      en: 'Contains "@" userinfo spoofing — the real destination comes AFTER the "@" symbol.',
      hi: 'इसमें "@" की चाल है — असली वेबसाइट हमेशा "@" के बाद वाला हिस्सा होती है।',
    })
  }
  if (embeddedGovtTrick) {
    warnings.push({
      en: 'Fake subdomain trick — ".gov.in" appears in the middle, NOT at the end of the hostname.',
      hi: 'नकली सब-डोमेन चाल — ".gov.in" बीच में लिखा है, डोमेन के अंत में नहीं।',
    })
  }
  if (hasHomoglyphTrick) {
    warnings.push({
      en: 'Punycode / lookalike character trick detected (IDN homoglyph) — visually mimics an official domain using non-standard letters.',
      hi: 'प्यूनिकोड / मिलते-जुलते नकली अक्षरों (IDN homoglyph) की चाल मिली — यह गैर-मानक अक्षरों से असली वेबसाइट जैसी दिखने की कोशिश करती है।',
    })
  }
  if (hasHyphenGovSpoof) {
    warnings.push({
      en: 'Hyphen spoofing detected (e.g., "-gov.in" or "-nic.in") — genuine portals use a DOT before gov.in.',
      hi: 'हाइफन नकल ("-gov.in" या "-nic.in") मिली — असली सरकारी पोर्टल में gov.in से पहले डॉट (.) होता है।',
    })
  }
  if (!isGovtTld && impersonatedPortal) {
    warnings.push({
      en: `Impersonates "${impersonatedPortal.nameEn}" on a non-government TLD (.${tld}).`,
      hi: `यह गैर-सरकारी डोमेन (.${tld}) पर "${impersonatedPortal.nameHi}" की नकल कर रही है।`,
    })
  }
  if (hasApk) {
    warnings.push({
      en: 'Path points to an .apk download — government portals never ask you to install .apk files via links.',
      hi: 'लिंक में .apk फाइल डाउनलोड दिख रही है — सरकारी विभाग कभी .apk इंस्टॉल करने को नहीं कहते।',
    })
  }
  if (!isHttps) {
    warnings.push({
      en: `Insecure protocol (${protocol.replace(':', '').toUpperCase()}) — official portals always enforce HTTPS.`,
      hi: `असुरक्षित कनेक्शन (${protocol.replace(':', '').toUpperCase()}) — असली सरकारी पोर्टल हमेशा HTTPS पर चलते हैं।`,
    })
  }

  let status = 'external'
  let verdict = t.verdictExternal
  let colors = { bg: '#FACC15', border: '#111111', text: '#111111', accent: '#facc15' }

  const isDangerous =
    hasUserinfo ||
    embeddedGovtTrick ||
    hasHomoglyphTrick ||
    hasHyphenGovSpoof ||
    hasApk ||
    (!isGovtTld && Boolean(impersonatedPortal)) ||
    !isHttps

  if (isDangerous) {
    status = 'lookalike'
    verdict = t.verdictLookalike
    colors = { bg: '#fee2e2', border: '#dc2626', text: '#7f1d1d', accent: '#dc2626' }
  } else if (isGovtTld && matchedOfficial) {
    status = 'verified'
    verdict = t.verdictVerified
    colors = { bg: '#dcfce7', border: '#15803d', text: '#14532d', accent: '#15803d' }
  } else if (isGovtTld) {
    status = 'govt_other'
    verdict = t.verdictOtherGovt
    colors = { bg: '#FACC15', border: '#1D4ED8', text: '#111111', accent: '#1D4ED8' }
  }

  return {
    empty: false,
    invalid: false,
    protocol,
    hostname,
    subdomain,
    rootDomain,
    tld,
    pathname,
    hasUserinfo,
    isGovtTld,
    status,
    verdict,
    colors,
    warnings,
    matchedOfficial,
    impersonatedPortal,
  }
}

function makeShuffledOrder() {
  return DRILL_ROUNDS.map(() => Math.random() >= 0.5)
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
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true">
      <rect x="9" y="9" width="13" height="13" />
      <path d="M5 15H4V4h11v1" />
    </svg>
  )
}

function highlightFakePart(url, token) {
  const idx = url.toLowerCase().indexOf(token.toLowerCase())
  if (idx === -1) return url
  return (
    <>
      {url.slice(0, idx)}
      <mark
        style={{
          background: '#dc2626',
          color: '#ffffff',
          padding: '1px 4px',
          fontWeight: 700,
        }}
      >
        {url.slice(idx, idx + token.length)}
      </mark>
      {url.slice(idx + token.length)}
    </>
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

export default function PortalVerifier({ language = 'en', onBack }) {
  const isHindi = language === 'hi'
  const t = isHindi ? COPY.hi : COPY.en

  const [mode, setMode] = useState('drill') // classic | drill | dlt
  const [urlInput, setUrlInput] = useState(TEST_CHIPS[0])
  const [copiedId, setCopiedId] = useState(null)

  const [swapOrder, setSwapOrder] = useState(makeShuffledOrder)
  const [roundIndex, setRoundIndex] = useState(0)
  const [selectedChoice, setSelectedChoice] = useState(null)
  const [score, setScore] = useState(0)
  const [finished, setFinished] = useState(false)

  const analysis = useMemo(() => analyzePortalUrl(urlInput, t), [urlInput, t])

  async function handleCopyPortal(portal) {
    await copyTextSafe(portal.url)
    setCopiedId(portal.id)
    setTimeout(() => {
      setCopiedId((prev) => (prev === portal.id ? null : prev))
    }, 1800)
  }

  const currentRound = DRILL_ROUNDS[roundIndex]
  const realOnRight = swapOrder[roundIndex]
  const optionPair = realOnRight
    ? [
        { url: currentRound.fake, isReal: false },
        { url: currentRound.real, isReal: true },
      ]
    : [
        { url: currentRound.real, isReal: true },
        { url: currentRound.fake, isReal: false },
      ]

  function handlePick(choice) {
    if (selectedChoice !== null) return
    setSelectedChoice(choice)
    if (choice.isReal) {
      setScore((prev) => prev + 1)
    }
  }

  function handleNextRound() {
    if (roundIndex + 1 >= DRILL_ROUNDS.length) {
      setFinished(true)
    } else {
      setRoundIndex((prev) => prev + 1)
      setSelectedChoice(null)
    }
  }

  function handleRestartDrill() {
    setSwapOrder(makeShuffledOrder())
    setRoundIndex(0)
    setSelectedChoice(null)
    setScore(0)
    setFinished(false)
  }

  return (
    <section className="pv-wrap" aria-label={t.title}>
      <style>{`
        .pv-wrap {
          width: 100%;
          max-width: 1080px;
          margin: 0 auto;
          padding: 16px;
          display: flex;
          flex-direction: column;
          gap: 20px;
        }
        .pv-card {
          background: var(--surface, #ffffff);
          border: 3px solid var(--ink, #111111);
          box-shadow: 6px 6px 0 var(--ink, #111111);
          padding: 20px;
        }
        .pv-header-top {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 12px;
        }
        .pv-title {
          margin: 0;
          font-family: var(--font-display, 'Barlow Condensed', sans-serif);
          font-weight: 800;
          font-size: 32px;
          line-height: 1.08;
          text-transform: uppercase;
        }
        .pv-subtitle {
          margin: 8px 0 0;
          font-size: 13px;
          line-height: 1.55;
          color: var(--ink-muted, #333333);
          max-width: 74ch;
        }
        .pv-input {
          width: 100%;
          border: 3px solid var(--ink, #111111);
          background: var(--surface-low, #f2ede0);
          color: var(--ink, #111111);
          font-family: var(--font-mono, 'Space Mono', monospace);
          font-size: 14px;
          font-weight: 700;
          padding: 12px 14px;
        }
        .pv-input:focus {
          outline: 3px solid var(--primary, #1D4ED8);
          outline-offset: 1px;
          background: #ffffff;
        }
        .pv-chips {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-top: 10px;
        }
        .pv-chip {
          border: 2px solid var(--ink, #111111);
          background: var(--surface-low, #f2ede0);
          color: var(--ink, #111111);
          font-family: var(--font-mono, 'Space Mono', monospace);
          font-size: 11px;
          font-weight: 700;
          padding: 6px 10px;
          cursor: pointer;
          word-break: break-all;
        }
        .pv-chip:hover,
        .pv-chip.is-selected {
          background: var(--yellow, #facc15);
        }
        .pv-anatomy-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 10px;
          margin-top: 14px;
        }
        .pv-part {
          border: 3px solid var(--ink, #111111);
          padding: 10px 12px;
          background: #ffffff;
          display: flex;
          flex-direction: column;
          gap: 4px;
          min-width: 0;
        }
        .pv-part-label {
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.7px;
          text-transform: uppercase;
          color: var(--ink-muted, #333333);
        }
        .pv-part-val {
          font-family: var(--font-mono, 'Space Mono', monospace);
          font-size: 13px;
          font-weight: 700;
          word-break: break-word;
        }
        .pv-dir-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 12px;
          margin-top: 16px;
        }
        .pv-dir-card {
          border: 3px solid var(--ink, #111111);
          background: var(--surface-low, #f2ede0);
          padding: 14px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          gap: 10px;
        }
        .pv-drill-options {
          display: grid;
          grid-template-columns: 1fr;
          gap: 12px;
          margin-top: 14px;
        }
        .pv-drill-btn {
          width: 100%;
          text-align: left;
          border: 3px solid var(--ink, #111111);
          box-shadow: 4px 4px 0 var(--ink, #111111);
          background: var(--surface-low, #f2ede0);
          color: var(--ink, #111111);
          font-family: var(--font-mono, 'Space Mono', monospace);
          font-size: 13px;
          font-weight: 700;
          padding: 16px;
          cursor: pointer;
          word-break: break-all;
          transition: transform 80ms ease, background-color 120ms ease;
        }
        .pv-drill-btn:hover:not(:disabled) {
          background: var(--yellow, #facc15);
          transform: translate(1px, 1px);
          box-shadow: 3px 3px 0 var(--ink, #111111);
        }
        .pv-drill-btn:disabled {
          cursor: default;
        }
        @media (min-width: 640px) {
          .pv-title {
            font-size: 38px;
          }
          .pv-anatomy-grid {
            grid-template-columns: repeat(4, 1fr);
          }
          .pv-dir-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          .pv-drill-options {
            grid-template-columns: repeat(2, 1fr);
          }
        }
        @media (min-width: 960px) {
          .pv-dir-grid {
            grid-template-columns: repeat(4, 1fr);
          }
        }
      `}</style>

      {/* Header */}
      <header className="pv-card">
        <div className="pv-header-top">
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
        <h2 className="pv-title">{t.title}</h2>
        <p className="pv-subtitle">{t.subtitle}</p>
      </header>

      <div role="tablist" aria-label="Bharat Verify modes" style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
        {[
          ['drill', isHindi ? '60s इम्पोस्टर ड्रिल' : '60s Imposter Spotter'],
          ['dlt', isHindi ? 'DLT SMS / डोमेन जांच' : 'DLT Header & Domain'],
          ['classic', isHindi ? 'URL निरीक्षक व डायरेक्टरी' : 'Classic Verifier'],
          ['adaptive', getStrings(language).adaptiveQuizTab],
        ].map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={mode === key}
            className={`brutal-btn ${mode === key ? 'btn-primary' : 'btn-surface'}`}
            onClick={() => setMode(key)}
            style={{ padding: '9px 13px', fontSize: '12px', flex: '1 1 120px' }}
          >
            {label}
          </button>
        ))}
      </div>

      {mode === 'drill' && <ImposterSpotterDrill language={language} />}
      {mode === 'dlt' && <DltHeaderInspector language={language} />}
      {mode === 'adaptive' && <AdaptiveQuizLab siteContext="portal" language={language} />}

      {mode === 'classic' && (
      <>
      {/* 1. Live URL Anatomy Inspector */}
      <section className="pv-card">
        <h3 className="section-title" style={{ margin: 0, fontSize: '24px' }}>
          {t.inspectorTitle}
        </h3>
        <div style={{ marginTop: '12px' }}>
          <label htmlFor="pv-url-input" style={{ display: 'block', fontSize: '11px', fontWeight: 700, letterSpacing: '0.7px', textTransform: 'uppercase', marginBottom: '6px' }}>
            {t.inputLabel}
          </label>
          <input
            id="pv-url-input"
            type="text"
            className="pv-input"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder={t.inputPlaceholder}
            spellCheck={false}
          />
          <div style={{ marginTop: '10px', fontSize: '11px', fontWeight: 700, color: 'var(--ink-muted, #333333)' }}>
            {t.chipsLabel}
          </div>
          <div className="pv-chips">
            {TEST_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                className={`pv-chip${urlInput.trim() === chip ? ' is-selected' : ''}`}
                onClick={() => setUrlInput(chip)}
              >
                {chip}
              </button>
            ))}
          </div>
        </div>

        {analysis.invalid && (
          <div className="feedback-box feedback-danger" style={{ marginTop: '14px', fontSize: '13px', fontWeight: 700 }}>
            {t.parseError}
          </div>
        )}

        {!analysis.empty && !analysis.invalid && (
          <div style={{ marginTop: '16px', border: `3px solid ${analysis.colors.border}`, background: analysis.colors.bg, padding: '16px' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
              <span style={{ fontSize: '14px', fontWeight: 700, color: analysis.colors.text, letterSpacing: '0.4px' }}>
                {analysis.verdict}
              </span>
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  padding: '3px 8px',
                  border: '2px solid #111111',
                  background: '#ffffff',
                  color: '#111111',
                  wordBreak: 'break-all',
                }}
              >
                {analysis.hostname}
              </span>
            </div>

            <div className="pv-anatomy-grid">
              <div className="pv-part" style={{ background: analysis.protocol === 'https:' ? '#ffffff' : '#fee2e2' }}>
                <span className="pv-part-label">{t.protocol}</span>
                <span className="pv-part-val">{analysis.protocol.replace(':', '')}://</span>
              </div>
              <div className="pv-part">
                <span className="pv-part-label">{t.subdomain}</span>
                <span className="pv-part-val">{analysis.subdomain || t.none}</span>
              </div>
              <div className="pv-part" style={{ background: analysis.status === 'lookalike' ? '#fee2e2' : analysis.status === 'verified' ? '#dcfce7' : '#ffffff' }}>
                <span className="pv-part-label">{t.rootDomain}</span>
                <span className="pv-part-val">{analysis.rootDomain}</span>
              </div>
              <div className="pv-part" style={{ background: analysis.isGovtTld && analysis.status !== 'lookalike' ? '#dcfce7' : analysis.status === 'lookalike' ? '#fee2e2' : '#FACC15' }}>
                <span className="pv-part-label">{t.tld}</span>
                <span className="pv-part-val">.{analysis.tld}</span>
              </div>
            </div>

            {analysis.pathname && analysis.pathname !== '/' && (
              <div style={{ marginTop: '10px', fontSize: '12px', fontWeight: 700, wordBreak: 'break-all' }}>
                {t.path}: <span style={{ background: '#ffffff', padding: '2px 6px', border: '2px solid #111111' }}>{analysis.pathname}</span>
              </div>
            )}

            {analysis.warnings.length > 0 && (
              <div style={{ marginTop: '12px', borderTop: '2px solid #111111', paddingTop: '10px' }}>
                <div style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.7px', textTransform: 'uppercase', marginBottom: '6px' }}>
                  {t.flagsLabel}
                </div>
                <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '12px', lineHeight: 1.5, fontWeight: 700, color: '#7f1d1d' }}>
                  {analysis.warnings.map((w, idx) => (
                    <li key={idx}>{isHindi ? w.hi : w.en}</li>
                  ))}
                </ul>
              </div>
            )}

            {analysis.impersonatedPortal && analysis.status === 'lookalike' && (
              <div style={{ marginTop: '12px', padding: '10px 12px', border: '2px solid #111111', background: '#dcfce7', color: '#14532d', fontSize: '12px', fontWeight: 700 }}>
                {t.altLabel} {analysis.impersonatedPortal.url}
              </div>
            )}

            {analysis.status === 'verified' && analysis.matchedOfficial && (
              <div style={{ marginTop: '12px', padding: '10px 12px', border: '2px solid #111111', background: '#ffffff', fontSize: '12px', fontWeight: 700 }}>
                {isHindi ? analysis.matchedOfficial.nameHi : analysis.matchedOfficial.nameEn} — {isHindi ? analysis.matchedOfficial.noteHi : analysis.matchedOfficial.noteEn}
              </div>
            )}
          </div>
        )}

        <p style={{ margin: '10px 0 0', fontSize: '11px', color: 'var(--ink-muted, #333333)' }}>{t.noFetchNote}</p>
      </section>

      {/* 2. Official Indian Portals Quick Directory */}
      <section className="pv-card">
        <h3 className="section-title" style={{ margin: 0, fontSize: '24px' }}>
          {t.directoryTitle}
        </h3>
        <p className="pv-subtitle" style={{ marginTop: '4px' }}>
          {t.directorySubtitle}
        </p>

        <div className="pv-dir-grid">
          {OFFICIAL_PORTALS.map((portal) => (
            <div key={portal.id} className="pv-dir-card">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <span style={{ fontSize: '10px', fontWeight: 700, padding: '2px 6px', border: '2px solid #111111', background: '#dcfce7', color: '#14532d', alignSelf: 'flex-start' }}>
                  .gov.in ✓
                </span>
                <strong style={{ fontSize: '14px', lineHeight: 1.3 }}>
                  {isHindi ? portal.nameHi : portal.nameEn}
                </strong>
                <span style={{ fontSize: '11px', fontWeight: 700, color: '#111111', wordBreak: 'break-all' }}>
                  {portal.domain}
                </span>
                <span style={{ fontSize: '11px', lineHeight: 1.4, color: 'var(--ink-muted, #333333)' }}>
                  {isHindi ? portal.noteHi : portal.noteEn}
                </span>
              </div>
              <button
                type="button"
                className="brutal-btn btn-surface"
                onClick={() => handleCopyPortal(portal)}
                style={{ width: '100%', padding: '8px 10px', fontSize: '11px' }}
              >
                <CopyIcon />
                <span>{copiedId === portal.id ? t.copiedUrl : t.copyUrl}</span>
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Mini-Game: Spot the Fake Portal */}
      <section className="pv-card">
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
          <div>
            <h3 className="section-title" style={{ margin: 0, fontSize: '24px' }}>
              {t.drillTitle}
            </h3>
            <p className="pv-subtitle" style={{ marginTop: '4px' }}>
              {t.drillSubtitle}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <span className="badge badge-yellow">
              {t.roundLabel}: {Math.min(roundIndex + 1, DRILL_ROUNDS.length)}/{DRILL_ROUNDS.length}
            </span>
            <span className="badge badge-primary">
              {t.scoreLabel}: {score}/{DRILL_ROUNDS.length}
            </span>
          </div>
        </div>

        {finished ? (
          <div
            style={{
              marginTop: '16px',
              border: '3px solid #111111',
              background: score >= 4 ? '#dcfce7' : '#FACC15',
              padding: '24px',
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '12px',
            }}
          >
            <div style={{ fontSize: '12px', fontWeight: 700, letterSpacing: '0.8px', textTransform: 'uppercase' }}>
              {t.drillComplete}
            </div>
            <div style={{ fontFamily: "var(--font-display, 'Barlow Condensed', sans-serif)", fontSize: '46px', fontWeight: 800, lineHeight: 1 }}>
              {score}/{DRILL_ROUNDS.length}
            </div>
            <span className="badge badge-white" style={{ fontSize: '14px' }}>
              {getRankTitle(score, isHindi)}
            </span>
            <button type="button" className="brutal-btn btn-primary" onClick={handleRestartDrill}>
              {t.playAgain}
            </button>
          </div>
        ) : (
          <div style={{ marginTop: '16px' }}>
            <div style={{ fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.7px' }}>
              {isHindi ? currentRound.labelHi : currentRound.labelEn}
            </div>

            <div className="pv-drill-options">
              {optionPair.map((option) => {
                const answered = selectedChoice !== null
                const isPicked = selectedChoice?.url === option.url
                let bg = 'var(--surface-low, #f2ede0)'
                if (answered) {
                  if (option.isReal) bg = '#dcfce7'
                  else if (isPicked) bg = '#fee2e2'
                }
                return (
                  <button
                    key={option.url}
                    type="button"
                    disabled={answered}
                    className="pv-drill-btn"
                    style={{ background: bg }}
                    onClick={() => handlePick(option)}
                  >
                    {answered && !option.isReal
                      ? highlightFakePart(option.url, currentRound.highlightToken)
                      : option.url}
                  </button>
                )
              })}
            </div>

            {selectedChoice && (
              <div
                style={{
                  marginTop: '14px',
                  border: '3px solid #111111',
                  background: selectedChoice.isReal ? '#dcfce7' : '#fee2e2',
                  color: selectedChoice.isReal ? '#14532d' : '#7f1d1d',
                  padding: '14px 16px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px',
                }}
              >
                <strong style={{ fontSize: '13px', letterSpacing: '0.5px' }}>
                  {selectedChoice.isReal ? t.correctBadge : t.wrongBadge}
                </strong>
                <p style={{ margin: 0, fontSize: '13px', lineHeight: 1.5 }}>
                  <strong>{t.trickPrefix}</strong> {isHindi ? currentRound.trickHi : currentRound.trickEn}
                </p>
                <button
                  type="button"
                  className="brutal-btn btn-primary"
                  onClick={handleNextRound}
                  style={{ alignSelf: 'flex-start', padding: '10px 16px', fontSize: '13px' }}
                >
                  {roundIndex + 1 >= DRILL_ROUNDS.length ? t.seeScore : t.nextRound}
                </button>
              </div>
            )}
          </div>
        )}
      </section>
      </>
      )}
    </section>
  )
}
