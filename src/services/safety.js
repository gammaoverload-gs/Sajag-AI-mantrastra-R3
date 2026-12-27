// Safety-by-Design Engine: Defangs URLs and redacts sensitive PII before storage or AI processing

export const PRACTICE_OTP = '482913'

const DEVANAGARI_DIGITS = {
  '०': '0',
  '१': '1',
  '२': '2',
  '३': '3',
  '४': '4',
  '५': '5',
  '६': '6',
  '७': '7',
  '८': '8',
  '९': '9',
}

// Unambiguous spoken number words (safe to redact even standalone)
const UNAMBIGUOUS_WORD_TO_DIGIT = {
  zero: '0',
  one: '1',
  two: '2',
  three: '3',
  four: '4',
  five: '5',
  six: '6',
  seven: '7',
  eight: '8',
  nine: '9',
  shunya: '0',
  sunya: '0',
  ek: '1',
  teen: '3',
  tin: '3',
  char: '4',
  chaar: '4',
  paanch: '5',
  panch: '5',
  chhe: '6',
  che: '6',
  cheh: '6',
  saat: '7',
  sat: '7',
  aath: '8',
  aat: '8',
  nau: '9',
  'शून्य': '0',
  'जीरो': '0',
  'ज़िरो': '0',
  'एक': '1',
  'दो': '2',
  'तीन': '3',
  'चार': '4',
  'पांच': '5',
  'पाँच': '5',
  'छह': '6',
  'छः': '6',
  'सात': '7',
  'आठ': '8',
  'नौ': '9',
}

const AMBIGUOUS_WORD_TO_DIGIT = {
  oh: '0',
  do: '2',
  no: '9',
}

function normalizeDevanagariDigits(text = '') {
  return text.replace(/[०-९]/g, (ch) => DEVANAGARI_DIGITS[ch] || ch)
}

function tokenizeWords(text = '') {
  return normalizeDevanagariDigits(text)
    .toLowerCase()
    .match(/[0-9]+|[a-z]+|[\u0900-\u097F]+/g) || []
}

function isPotentialNumToken(token) {
  return (
    /^[0-9]+$/.test(token) ||
    UNAMBIGUOUS_WORD_TO_DIGIT[token] !== undefined ||
    AMBIGUOUS_WORD_TO_DIGIT[token] !== undefined
  )
}

function tokenToDigit(token, prevIsNum, nextIsNum) {
  if (/^[0-9]+$/.test(token)) return token
  if (UNAMBIGUOUS_WORD_TO_DIGIT[token] !== undefined) return UNAMBIGUOUS_WORD_TO_DIGIT[token]
  if (AMBIGUOUS_WORD_TO_DIGIT[token] !== undefined && (prevIsNum || nextIsNum)) {
    return AMBIGUOUS_WORD_TO_DIGIT[token]
  }
  return null
}

export function extractSpokenDigitString(rawText = '') {
  if (!rawText || typeof rawText !== 'string') return ''
  const tokens = tokenizeWords(rawText)
  let out = ''
  for (let i = 0; i < tokens.length; i += 1) {
    const prevIsNum = i > 0 && isPotentialNumToken(tokens[i - 1])
    const nextIsNum = i + 1 < tokens.length && isPotentialNumToken(tokens[i + 1])
    const d = tokenToDigit(tokens[i], prevIsNum, nextIsNum)
    if (d !== null) out += d
  }
  return out
}

export function detectSharedPracticeOtp(rawText = '', practiceOtp = PRACTICE_OTP) {
  if (!rawText || typeof rawText !== 'string') return false
  const normalizedDigits = normalizeDevanagariDigits(rawText).replace(/[^0-9]/g, '')
  if (normalizedDigits.includes(practiceOtp)) return true
  return extractSpokenDigitString(rawText).includes(practiceOtp)
}

export function redactDigitsAndNumberWords(rawText = '') {
  if (!rawText || typeof rawText !== 'string') {
    return { sanitizedText: '', redactions: [], hadUnsafeContent: false, sharedPracticeOtp: false }
  }

  const sharedPracticeOtp = detectSharedPracticeOtp(rawText, PRACTICE_OTP)
  const base = sanitizeAndDefang(rawText)
  const redactions = [...base.redactions]
  const text = normalizeDevanagariDigits(base.sanitizedText)

  const rawTokens = text.match(/[A-Za-z]+|\p{Script=Devanagari}+|[0-9]+|[^\sA-Za-z0-9\p{Script=Devanagari}]+|\s+/gu) || []
  const wordIndices = []
  rawTokens.forEach((tok, idx) => {
    if (/^[A-Za-z]+$|^\p{Script=Devanagari}+$|^[0-9]+$/u.test(tok)) wordIndices.push(idx)
  })
  const wordPosMap = new Map()
  wordIndices.forEach((tokIdx, pos) => wordPosMap.set(tokIdx, pos))

  const redactedTokens = rawTokens.map((tok, idx) => {
    if (!wordPosMap.has(idx)) return tok
    const lower = tok.toLowerCase()
    if (/^[0-9]+$/.test(tok)) {
      redactions.push({ type: 'DIGIT_REDACTED' })
      return '[REDACTED-NUM]'
    }
    if (UNAMBIGUOUS_WORD_TO_DIGIT[lower] !== undefined) {
      redactions.push({ type: 'SPOKEN_NUMBER_REDACTED' })
      return '[REDACTED-NUM]'
    }
    if (AMBIGUOUS_WORD_TO_DIGIT[lower] !== undefined) {
      const pos = wordPosMap.get(idx)
      const prevTok = pos > 0 ? rawTokens[wordIndices[pos - 1]].toLowerCase() : ''
      const nextTok = pos + 1 < wordIndices.length ? rawTokens[wordIndices[pos + 1]].toLowerCase() : ''
      if (isPotentialNumToken(prevTok) || isPotentialNumToken(nextTok)) {
        redactions.push({ type: 'SPOKEN_NUMBER_REDACTED' })
        return '[REDACTED-NUM]'
      }
    }
    return tok
  })

  const collapsed = redactedTokens
    .join('')
    .replace(/\[REDACTED-NUM\](?:[\s,\-.]+\[REDACTED-NUM\])+/g, '[REDACTED-NUM]')
    .replace(/\s{2,}/g, ' ')
    .trim()

  return {
    sanitizedText: collapsed,
    redactions,
    hadUnsafeContent: redactions.length > 0,
    sharedPracticeOtp,
  }
}

export function defangUrl(url) {
  return url
    .replace(/^https?:\/\//i, (m) => (m.toLowerCase().startsWith('https') ? 'hxxps://' : 'hxxp://'))
    .replace(/\./g, '[.]')
}

export function sanitizeAndDefang(rawText = '') {
  if (!rawText || typeof rawText !== 'string') {
    return { sanitizedText: '', redactions: [], hadUnsafeContent: false }
  }

  let text = rawText.trim()
  const redactions = []

  // 1. Defang URLs
  text = text.replace(/(https?:\/\/[^\s]+|www\.[^\s]+)/gi, (match) => {
    redactions.push({ type: 'URL_DEFANGED', originalLength: match.length })
    return `[DEFANGED-LINK: ${defangUrl(match)}]`
  })

  // 2. Redact Indian & International Phone Numbers
  text = text.replace(/(?:\+91[\s-]?)?[6-9]\d{9}\b/g, () => {
    redactions.push({ type: 'PHONE_REDACTED' })
    return '[REDACTED-PHONE]'
  })

  // 3. Redact UPI IDs
  text = text.replace(/\b[a-zA-Z0-9.\-_]{2,}@(?:ok\w+|ybl|ibl|axl|paytm|upi|sbi|hdfcbank|icici)\b/gi, () => {
    redactions.push({ type: 'UPI_REDACTED' })
    return '[REDACTED-UPI]'
  })

  // 4. Redact Email Addresses
  text = text.replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, () => {
    redactions.push({ type: 'EMAIL_REDACTED' })
    return '[REDACTED-EMAIL]'
  })

  // 5. Redact 4-6 digit codes written after or before OTP/PIN/code
  text = text.replace(/\b(otp|pin|code)\s*(?:is|:|-)?\s*\d{4,6}\b/gi, (_, label) => {
    redactions.push({ type: 'OTP_PIN_REDACTED' })
    return `${label.toUpperCase()} [REDACTED-CODE]`
  })
  text = text.replace(/\b\d{4,6}(\s*(?:is\s+(?:my|the)\s+|is\s+)?(?:otp|pin|code))\b/gi, (_, suffix) => {
    redactions.push({ type: 'OTP_PIN_REDACTED' })
    return `[REDACTED-CODE]${suffix}`
  })

  // 6. Redact 12-to-16 digit Card/Aadhaar numbers
  text = text.replace(/\b\d{4}[\s-]?\d{4}[\s-]?\d{4}(?:[\s-]?\d{4})?\b/g, () => {
    redactions.push({ type: 'ID_OR_CARD_REDACTED' })
    return '[REDACTED-NUMBER]'
  })

  return {
    sanitizedText: text,
    redactions,
    hadUnsafeContent: redactions.length > 0,
  }
}

const DEFAULT_RESCUE_ACTION = 'Call 1930 / report on cybercrime.gov.in or Sanchar Saathi Chakshu'

const GOVT_SERVICE_REGEX =
  /\b(itr|income[\s-]?tax(?:\s+refund)?|tax\s+refund|rti|right\s+to\s+information|pm[\s-]?kisan|passport(?:\s+seva)?|aadhaar|aadhar|uidai|e[\s-]?challan|echallan|traffic\s+challan)\b/i

const RTI_REGEX = /\b(rti|right\s+to\s+information)\b/i
const APK_REGEX = /(?:\.|\[\.\])apk\b/i
const SCREEN_SHARE_REGEX = /\b(any[\s-]?desk|team[\s-]?viewer|rust[\s-]?desk)\b/i
const DIGITAL_ARREST_REGEX =
  /\b(digital|virtual|online)\s+arrest(ed)?\b|\b(stay|remain|keep|be|don'?t\s+(?:cut|leave|hang\s+up|disconnect))\s+(?:on\s+)?(?:the\s+|this\s+)?(?:video|skype|zoom|whatsapp)\s*call\b|\b(cbi|ed|enforcement\s+directorate|trai|customs|ncb|narcotics|cyber\s+crime\s+branch)\b[\s\S]{0,80}\b(parcel|package|drugs?|contraband|money\s+launder\w*|warrant|arrest|fir|seiz\w*|sim\s*(?:card)?\s*block\w*|disconnect|illegal|case|investigation|video\s+call|verification\s+account|safe\s+account|freeze|account\s+block\w*)\b|\b(parcel|package|drugs?|contraband|money\s+launder\w*|warrant|arrest|fir|seiz\w*|sim\s*(?:card)?\s*block\w*|illegal|case|video\s+call|fedex|dhl)\b[\s\S]{0,80}\b(cbi|ed|enforcement\s+directorate|trai|customs|ncb|narcotics)\b/i

const BARE_DOMAIN_REGEX =
  /(?<![@\w.-])(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.|\[\.\]))+(?:in|com|org|net|co|io|info|xyz|top|click|site|online|app|link|live|shop|club|vip|buzz|ly|me|cc|tk|ml|ga|cf|gq|gov|nic|edu|biz|pro|cloud|store|website|space|fun|tech|dev|ai|tv|pw|icu|cyou|cfd|sbs|rest|page|blog|work|life|today|world|zone|digital|portal|support|help|services)\b/gi

function extractHostname(rawUrl) {
  const refanged = rawUrl
    .replace(/^hxxps:\/\//i, 'https://')
    .replace(/^hxxp:\/\//i, 'http://')
    .replace(/\[\.\]/g, '.')
    .replace(/^[a-z]+:\/\//i, '')

  const authority = refanged.split(/[/?#\s\]),;!]/)[0] || ''
  const hostWithPort = authority.includes('@') ? authority.split('@').pop() : authority
  const host = (hostWithPort || '').split(':')[0].replace(/\.+$/, '').toLowerCase()

  return host.includes('.') ? host : null
}

function extractDomains(text) {
  const domains = new Set()

  // Extract from [DEFANGED-LINK: ...] blocks and explicit raw/defanged URLs
  let remainder = text.replace(/\[DEFANGED-LINK:\s*((?:\[\.\]|[^[\]])+)\]/gi, (_, inner) => {
    const host = extractHostname(inner.trim())
    if (host) domains.add(host)
    return ' '
  })

  remainder = remainder.replace(/(?:hxxps?:\/\/|https?:\/\/|www(?:\.|\[\.\]))[^\s\])]+/gi, (match) => {
    const host = extractHostname(match)
    if (host) domains.add(host)
    return ' '
  })

  // Strip email addresses before scanning for bare domains
  remainder = remainder.replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, ' ')

  let bareMatch
  BARE_DOMAIN_REGEX.lastIndex = 0
  while ((bareMatch = BARE_DOMAIN_REGEX.exec(remainder)) !== null) {
    const host = extractHostname(bareMatch[0])
    if (host) domains.add(host)
  }

  return Array.from(domains)
}

function isOfficialGovtDomain(domain) {
  return domain.endsWith('.gov.in') || domain.endsWith('.nic.in')
}

function extractAmounts(text) {
  const amounts = []
  const patterns = [
    /(?:\u20B9|\brs\.?\s*|\binr\s*)\s*(\d[\d,]*(?:\.\d{1,2})?)/gi,
    /(\d[\d,]*(?:\.\d{1,2})?)\s*(?:rupees|\/-)/gi,
    /\b(?:fee|fees|charges?|cost|amount|processing)\s*(?:is|of|:|-|=)?\s*(\d[\d,]*(?:\.\d{1,2})?)\b/gi,
  ]

  for (const regex of patterns) {
    let match
    while ((match = regex.exec(text)) !== null) {
      const value = Number(match[1].replace(/,/g, ''))
      if (Number.isFinite(value)) {
        amounts.push(value)
      }
    }
  }

  return amounts
}

function validateIndianOfficialRules(text = '') {
  const officialFlags = []

  // 3. APK & Screen-Share Malware Rule (Critical)
  const hasApk = APK_REGEX.test(text)
  const hasScreenShare = SCREEN_SHARE_REGEX.test(text)
  if (hasApk || hasScreenShare) {
    const detail =
      hasApk && hasScreenShare
        ? 'Detected both an .apk file reference and a remote screen-sharing app (AnyDesk/TeamViewer/RustDesk).'
        : hasApk
          ? 'Detected an .apk file reference (e.g., wedding card.apk, challan.apk).'
          : 'Detected a remote screen-sharing app reference (AnyDesk, TeamViewer, or RustDesk).'

    officialFlags.push({
      type: 'malware_takeover',
      label: 'Critical Malware / Takeover Risk',
      severity: 'critical',
      pillar: 'Malware & Device Takeover',
      officialRule:
        'Never install unknown .apk files (e.g., wedding card.apk, challan.apk) or share your screen using AnyDesk, TeamViewer, or RustDesk with strangers.',
      rescueAction: DEFAULT_RESCUE_ACTION,
      tip: `Critical Malware/Takeover risk: ${detail} Never install .apk files from messages or grant remote screen access.`,
    })
  }

  // 4. Digital Arrest Rule (Critical)
  if (DIGITAL_ARREST_REGEX.test(text)) {
    const ruleText = 'Indian police/CBI never conduct Digital Arrests over phone or video calls.'
    officialFlags.push({
      type: 'digital_arrest',
      label: 'Digital Arrest Scam',
      severity: 'critical',
      pillar: 'Digital Arrest & Impersonation',
      officialRule: ruleText,
      rescueAction: DEFAULT_RESCUE_ACTION,
      tip: ruleText,
    })
  }

  // 1. Official Govt Domain Rule (High)
  if (GOVT_SERVICE_REGEX.test(text)) {
    const domains = extractDomains(text)
    const fakeDomains = domains.filter((domain) => !isOfficialGovtDomain(domain))
    if (fakeDomains.length > 0) {
      const defangedList = fakeDomains.map((d) => defangUrl(d)).join(', ')
      const ruleText =
        'Official Indian government portals only use .gov.in or .nic.in domains (e.g., incometax.gov.in, rtionline.gov.in, parivahan.gov.in).'
      officialFlags.push({
        type: 'fake_govt_portal',
        label: 'High-Risk Fake Govt Portal',
        severity: 'high',
        pillar: 'Fake Govt Portal',
        officialRule: ruleText,
        rescueAction: DEFAULT_RESCUE_ACTION,
        tip: `High-Risk Fake Govt Portal (${defangedList}): ${ruleText}`,
      })
    }
  }

  // 2. RTI Fee Rule (High)
  if (RTI_REGEX.test(text)) {
    const highFees = extractAmounts(text).filter((amount) => amount > 10)
    if (highFees.length > 0) {
      const ruleText = 'Official Central RTI fee is only \u20B910 on rtionline.gov.in (free for BPL).'
      officialFlags.push({
        type: 'rti_fee_overcharge',
        label: 'Fake / Overpriced RTI Fee',
        severity: 'high',
        pillar: 'Fake Govt Fee',
        officialRule: ruleText,
        rescueAction: DEFAULT_RESCUE_ACTION,
        tip: `${ruleText} Flagged fee: \u20B9${Math.max(...highFees)}.`,
      })
    }
  }

  return officialFlags
}

export function detectRedFlagsLocal(text = '') {
  const lower = text.toLowerCase()
  const officialFlags = validateIndianOfficialRules(text)
  const flags = [...officialFlags]

  const rules = [
    {
      type: 'urgency',
      label: 'Artificial Urgency',
      regex: /\b(urgent|immediately|within \d+ (?:min|mins|minute|minutes|hour|hours|hr|hrs)|last chance|expire|expires|today only|abhi|turant)\b|account.*(block|suspend|freeze)/i,
      tip: 'Scammers force rushed decisions so you skip verification.',
    },
    {
      type: 'greed',
      label: 'Too-Good-To-Be-True Reward',
      regex: /\b(won|winner|lottery|cashback|bonus|free iphone|stipend|guaranteed return|double your)\b|part[\s-]?time.*earn/i,
      tip: 'Unsolicited prizes or high-pay zero-skill offers are classic bait.',
    },
    {
      type: 'money_demand',
      label: 'Money Demand',
      regex: /\b(registration|processing|verification|customs|booking|joining|advance)\s+fee\b|\b(pay|send|transfer|deposit|bhejo)\b[^.\n]{0,24}(?:\u20B9|rs\.?\s*)\s?\d[\d,]*(?:\.\d{1,2})?/i,
      tip: 'Real banks, employers, and refunds never demand an upfront fee or payment.',
    },
    {
      type: 'fear',
      label: 'Fear / Authority Threat',
      regex: /\b(police|cyber cell|customs|arrest|legal action|fine|penalty|warrant|dean|hod)\b|kyc.*fail|pan.*link|electricity.*disconnect/i,
      tip: 'Real authorities never demand instant payment or OTPs over chat.',
    },
    {
      type: 'credential',
      label: 'OTP / UPI / Credential Harvest',
      regex: /\b(otp|pin|cvv|password|upi|bank details|kyc update)\b|scan.*qr|approve.*request|verify.*link/i,
      tip: 'You never need to enter a UPI PIN or OTP to RECEIVE money.',
    },
    {
      type: 'link',
      label: 'Suspicious / Shortened Link',
      regex: /(https?:\/\/|hxxps?:\/\/|\bbit\.ly\b|\btinyurl\b|\bt\.me\b|\.xyz\b|\.top\b|\.click\b|\[defanged-link)/i,
      tip: 'Never click unverified links; navigate to official portals manually.',
    },
  ]

  for (const rule of rules) {
    if (rule.regex.test(lower)) {
      flags.push({ type: rule.type, label: rule.label, tip: rule.tip })
    }
  }

  const primaryTrigger = flags[0]?.type || 'none'
  const baseScore = flags.length === 0 ? 0 : Math.min(98, 25 + flags.length * 18)
  const hasCriticalRule = officialFlags.some((f) => f.severity === 'critical')
  const hasHighRule = officialFlags.some((f) => f.severity === 'high')
  const riskScore = hasCriticalRule
    ? Math.min(98, Math.max(baseScore, 90))
    : hasHighRule
      ? Math.min(98, Math.max(baseScore, 80))
      : baseScore

  const statusMessage =
    flags.length === 0
      ? 'No red flags found, still be careful'
      : `${flags.length} red flag${flags.length > 1 ? 's' : ''} detected`

  const pillar = officialFlags[0]?.pillar || (flags.length > 0 ? 'Social Engineering' : 'none')
  const officialRule =
    officialFlags.length > 0 ? officialFlags.map((f) => f.officialRule).join(' | ') : null
  const rescueAction = flags.length > 0 ? DEFAULT_RESCUE_ACTION : null

  return { flags, primaryTrigger, riskScore, statusMessage, pillar, officialRule, rescueAction }
}
