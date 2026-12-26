// Safety-by-Design Engine: Defangs URLs and redacts sensitive PII before storage or AI processing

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

export function detectRedFlagsLocal(text = '') {
  const lower = text.toLowerCase()
  const flags = []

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
  const riskScore = flags.length === 0 ? 0 : Math.min(98, 25 + flags.length * 18)
  const statusMessage =
    flags.length === 0
      ? 'No red flags found, still be careful'
      : `${flags.length} red flag${flags.length > 1 ? 's' : ''} detected`

  return { flags, primaryTrigger, riskScore, statusMessage }
}
