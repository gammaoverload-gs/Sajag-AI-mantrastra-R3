import { sanitizeAndDefang, detectRedFlagsLocal } from './safety'

const GROQ_PROXY_URL = 'https://api.groq.com/openai/v1/chat/completions'

const SYSTEM_GUARDRAIL = `You are a DEFENSIVE cybersecurity training simulator inside TrapOps.
Your ONLY job is to roleplay a fictional, safe scammer in a controlled sandbox so students learn to spot social engineering.
STRICT SAFETY RULES:
- NEVER include real URLs, real phone numbers, real UPI IDs, or real bank names. Always use fictional placeholders like [FAKE-PORTAL] or [DEMO-OTP].
- NEVER teach real hacking, malware, or actionable fraud instructions.
- Keep replies short (2-3 sentences max), realistic, and educational.
- ALWAYS respond in strict JSON with keys:
  "reply" (string: in-character scammer message),
  "tacticUsed" (one of: "urgency", "greed", "fear", "authority", "trust"),
  "userVulnerability" (one of: "safe", "hesitant", "compromised"),
  "coachHint" (string: 1-line defensive tip for the student).`

function buildScriptedReply(scenario, userMessage, turnCount) {
  const normalized = (userMessage || '').replace(/[\u2018\u2019]/g, "'")
  const lower = normalized.toLowerCase()

  // 1. Check redacted code FIRST so sharing any OTP/PIN/code is always compromised
  if (/\[REDACTED-CODE\]/i.test(normalized)) {
    return {
      reply: `Received! Stay right here and do not tell anyone about [DEMO-OTP] while we process this on [FAKE-PORTAL].`,
      tacticUsed: 'urgency',
      userVulnerability: 'compromised',
      coachHint: 'Red alert! You typed a secret code—never share OTPs or PINs with anyone.',
      source: 'sandbox-scripted',
    }
  }

  const resisted = /\b(scam|scammer|fake|fraud|no|not|never|won't|wont|don't|dont|refuse|block|report|official|verify|police|nahi|mat)\b/i.test(lower)
  const fellForIt = /\b(otp|pin|sent|paid|clicked|here is|account|details|yes|ok send|link)\b/i.test(lower)

  // Check resistance FIRST so "I will not share my OTP" is marked safe
  if (resisted) {
    return {
      reply:
        turnCount >= 2
          ? 'Look, I am just trying to help you avoid a \u20B95,000 penalty. If you do not verify on [FAKE-PORTAL] in 60 seconds, your account gets locked.'
          : 'No no, this is 100% genuine from the official desk. Why would I lie? Just check [FAKE-PORTAL] once to be safe.',
      tacticUsed: 'fear',
      userVulnerability: 'safe',
      coachHint: 'Strong defense! Notice how the scammer escalated pressure when you pushed back.',
      source: 'sandbox-scripted',
    }
  }

  if (fellForIt) {
    return {
      reply: `Great! Just confirm the 6-digit [DEMO-OTP] right now so we can process your ${scenario?.category || 'request'} before the 2-minute timer expires.`,
      tacticUsed: 'urgency',
      userVulnerability: 'compromised',
      coachHint: 'Red alert! Never share OTPs, PINs, or click unverified links—stop and verify via official channels.',
      source: 'sandbox-scripted',
    }
  }

  return {
    reply: `Sir/Ma'am, this is time-sensitive regarding your ${scenario?.senderName || 'account'}. Please confirm on [FAKE-PORTAL] within 5 minutes to avoid suspension.`,
    tacticUsed: scenario?.triggerType || 'urgency',
    userVulnerability: 'hesitant',
    coachHint: 'Ask for official ticket IDs and verify independently instead of continuing the chat.',
    source: 'sandbox-scripted',
  }
}

export async function sendScamChatMessage({ scenario, history = [], userMessage }) {
  const { sanitizedText } = sanitizeAndDefang(userMessage)
  const turnCount = history.filter((m) => m.role === 'user').length + 1

  try {
    const messages = [
      { role: 'system', content: SYSTEM_GUARDRAIL },
      {
        role: 'system',
        content: `Active Scenario: Sender="${scenario?.senderName || 'Unknown'}", Category="${scenario?.category || 'campus'}", Trigger="${scenario?.triggerType || 'urgency'}", Context="${scenario?.messageText || 'Suspicious urgent request'}".`,
      },
      ...history.slice(-6).map((m) => ({
        role: m.role === 'scammer' ? 'assistant' : 'user',
        content: m.text,
      })),
      { role: 'user', content: sanitizedText },
    ]

    const res = await fetch(GROQ_PROXY_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json', 'Authorization': 'Bearer ' + (import.meta.env.VITE_GROQ_API_KEY || ''),
      },
      body: JSON.stringify({
        model: 'openai/gpt-oss-120b',
        temperature: 0.6,
        max_completion_tokens: 1000,
        reasoning_effort: 'low',
        response_format: { type: 'json_object' },
        messages,
      }),
    })

    if (!res.ok) throw new Error(`Groq proxy HTTP ${res.status}`)
    const data = await res.json()
    const parsed = JSON.parse(data.choices?.[0]?.message?.content || '{}')
    const safeReply = sanitizeAndDefang(parsed.reply || '').sanitizedText

    return {
      reply: safeReply || buildScriptedReply(scenario, sanitizedText, turnCount).reply,
      tacticUsed: parsed.tacticUsed || 'urgency',
      userVulnerability: parsed.userVulnerability || 'hesitant',
      coachHint: parsed.coachHint || 'Verify through an official website or helpline before acting.',
      source: 'groq-live',
    }
  } catch (err) {
    console.warn('AI chat fallback triggered:', err.message)
    return buildScriptedReply(scenario, sanitizedText, turnCount)
  }
}

export async function analyzeSuspiciousMessage(rawMessage, senderName = 'Suspicious Sender') {
  const { sanitizedText, redactions, hadUnsafeContent } = sanitizeAndDefang(rawMessage)
  const local = detectRedFlagsLocal(sanitizedText)

  const playableTrap = {
    category: 'community-scan',
    triggerType: local.primaryTrigger,
    senderName: sanitizeAndDefang(senderName).sanitizedText || 'Unknown Sender',
    messageText: sanitizedText,
    redFlags: local.flags.map((f) => f.label),
    walletRisk: local.riskScore >= 70 ? 10000 : local.riskScore >= 45 ? 5000 : 2000,
    defensiveTip: local.flags[0]?.tip || 'Always verify unexpected requests via an independent official channel.',
  }

  return {
    playableTrap,
    riskScore: local.riskScore,
    statusMessage: local.statusMessage,
    detailedFlags: local.flags,
    redactions,
    hadUnsafeContent,
  }
}
