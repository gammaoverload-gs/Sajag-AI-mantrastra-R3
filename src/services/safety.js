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

  // 1. Defang URLs (http/https/www)
  text = text.replace(/(https?:\/\/[^\s]+|www\.[^\s]+)/gi, (match) => {
    redactions.push({ type: 'URL_DEFANGED', originalLength: match.length })
    return `[DEFANGED-LINK: ${defangUrl(match)}]`
  })

  // 2. Redact Indian & International Phone Numbers
  text = text.replace(/(?:\+91[\s-]?)?[6-9]\d{9}\b/g, () => {
    redactions.push({ type: 'PHONE_REDACTED' })
    return '[REDACTED-PHONE]'
  })

  // 3. Redact UPI IDs (e.g. name@okaxis, 9876543210@ybl)
  text = text.replace(/\b[a-zA-Z0-9.\-_]{2,}@(?:ok\w+|ybl|ibl|axl|paytm|upi|sbi|hdfcbank|icici)\b/gi, () => {
    redactions.push({ type: 'UPI_REDACTED' })
    return '[REDACTED-UPI]'
  })

  // 4. Redact Email Addresses
  text = text.replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, () => {
    redactions.push({ type: 'EMAIL_REDACTED' })
    return '[REDACTED-EMAIL]'
  })

  // 5. Redact 4-to-6 digit OTPs or 12-to-16 digit Card/Aadhaar numbers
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
      regex: /(urgent|immediately|within \d+ (min|hour|hr)|account.*(block|suspend|freeze)|last chance|expire|today only|abhi|turant)/i,
      tip: 'Scammers force rushed decisions so you skip verification.',
    },
    {
      type: 'greed',
      label: 'Too-Good-To-Be-True Reward',
      regex: /(won|winner|lottery|cashback|bonus|free iphone|?\s?\d{4,}|stipend|part[\s-]?time.*earn|guaranteed return|double your)/i,
      tip: 'Unsolicited prizes or high-pay zero-skill offers are classic bait.',
    },
    {
      type: 'fear',
      label: 'Fear / Authority Threat',
      regex: /(police|cyber cell|customs|arrest|legal action|kyc.*fail|pan.*link|electricity.*disconnect|fine|penalty|warrant|dean|hod)/i,
      tip: 'Real authorities never demand instant payment or OTPs over chat.',
    },
    {
      type: 'credential',
      label: 'OTP / UPI / Credential Harvest',
      regex: /(otp|pin|cvv|password|scan.*qr|approve.*request|upi|bank details|kyc update|verify.*link)/i,
      tip: 'You never need to enter a UPI PIN or OTP to RECEIVE money.',
    },
    {
      type: 'link',
      label: 'Suspicious / Shortened Link',
      regex: /(http|hxxp|bit\.ly|tinyurl|t\.me|\.xyz|\.top|\.click|\[defanged-link)/i,
      tip: 'Never click unverified links; navigate to official portals manually.',
    },
  ]

  for (const rule of rules) {
    if (rule.regex.test(lower)) {
      flags.push({ type: rule.type, label: rule.label, tip: rule.tip })
    }
  }

  const primaryTrigger = flags[0]?.type || 'urgency'
  const riskScore = Math.min(98, 25 + flags.length * 18)

  return { flags, primaryTrigger, riskScore }
}
