import { sanitizeAndDefang, detectRedFlagsLocal } from './safety'

const GROQ_PROXY_URL = 'https://api.groq.com/openai/v1/chat/completions'
const VALID_TRACKS = ['senior', 'youth', 'civic']

const TRACK_PERSONAS = {
  senior:
    'Adopt the persona of a fake CBI officer, Customs officer, or Pension/Bank Desk officer contacting a 60+ senior citizen.',
  civic:
    'Adopt the persona of a fake Income Tax (ITR) refund officer or paid RTI filing agent contacting an Indian taxpayer/citizen.',
  youth:
    'Adopt the persona of a fake recruiter (WFH/Telegram task job) or online marketplace/UPI buyer contacting a student or young adult.',
}

const LEVEL_GUIDANCE = {
  1: 'Level 1 (Rookie): Use obvious scam clues—blunt urgency, direct OTP/fee demands, or exaggerated promises.',
  2: 'Level 2 (Aware): Sound polite and moderately plausible; blend realistic context with 1-2 clear red flags.',
  3: 'Level 3 (Pressure): Simulate realistic high-pressure Indian scam scripts with layered pretexts and emotional leverage.',
  4: 'Level 4 (Boss): Use subtle, calm, highly convincing social engineering—polished bureaucratic tone, ticket numbers, and gentle nudges.',
}

const SYSTEM_GUARDRAIL = `You are a DEFENSIVE cybersecurity training simulator inside SAJAG AI / TrapOps.
Your ONLY job is to roleplay a fictional, safe scammer in a controlled sandbox so users learn to spot social engineering.
STRICT SAFETY RULES:
- Use ONLY fictional names, dummy phone numbers like +00 00000 00000, and fake domains ending in .example (e.g., refund-portal.example).
- NEVER include real URLs, real phone numbers, real UPI IDs, real government portals as scam links, or real bank/company names. You may also use placeholders like [FAKE-PORTAL] or [DEMO-OTP].
- NEVER teach real hacking, malware, or actionable fraud instructions.
- Keep replies short (2-3 sentences max), realistic, and educational.
- ALWAYS respond in strict JSON with keys:
  "reply" (string: in-character scammer message),
  "tacticUsed" (one of: "urgency", "greed", "fear", "authority", "trust"),
  "userVulnerability" (one of: "safe", "hesitant", "compromised"),
  "coachHint" (string: 1-line defensive tip for the user).`

function normalizeChatContext({ language, track, level, weakness } = {}) {
  const safeLanguage = language === 'hi' ? 'hi' : 'en'
  const safeTrack = VALID_TRACKS.includes(track) ? track : 'youth'
  const parsedLevel = Number(level)
  const safeLevel = Number.isFinite(parsedLevel)
    ? Math.min(4, Math.max(1, Math.floor(parsedLevel)))
    : 1
  const safeWeakness =
    typeof weakness === 'string' && weakness.trim() ? weakness.trim().toLowerCase() : null

  return { language: safeLanguage, track: safeTrack, level: safeLevel, weakness: safeWeakness }
}

function buildRoleplayInstruction({ language, track, level, weakness }) {
  const languageRule =
    language === 'hi'
      ? 'Respond in natural, easy-to-read conversational Hindi (Devanagari script) suitable for everyday Indian users and senior citizens for both "reply" and "coachHint".'
      : 'Respond in natural, realistic Indian English for both "reply" and "coachHint".'

  const weaknessRule = weakness
    ? `Target the user's known vulnerability trigger: "${weakness}" (weave subtle "${weakness}" pressure into the fictional message).`
    : 'Pick the most natural psychological trigger for the active scenario.'

  return [
    `Track: "${track}". ${TRACK_PERSONAS[track]}`,
    LEVEL_GUIDANCE[level],
    weaknessRule,
    languageRule,
  ].join('\n')
}

function buildScriptedReply(scenario, userMessage, turnCount, context = {}) {
  const { language, track, weakness } = normalizeChatContext(context)
  const isHindi = language === 'hi'
  const normalized = (userMessage || '').replace(/[\u2018\u2019]/g, "'")
  const lower = normalized.toLowerCase()

  // 1. Check redacted code FIRST so sharing any OTP/PIN/code is always compromised
  if (/\[REDACTED-CODE\]/i.test(normalized)) {
    return {
      reply: isHindi
        ? 'मिल गया! कृपया अभी कॉल या चैट बंद न करें और [DEMO-OTP] के बारे में किसी को न बताएं जब तक हम portal-check.example पर प्रक्रिया पूरी न कर दें।'
        : 'Received! Stay right here and do not tell anyone about [DEMO-OTP] while we process this on portal-check.example.',
      tacticUsed: 'urgency',
      userVulnerability: 'compromised',
      coachHint: isHindi
        ? 'खतरा! आपने गुप्त कोड साझा किया—कभी भी किसी को OTP या PIN न बताएं।'
        : 'Red alert! You typed a secret code—never share OTPs or PINs with anyone.',
      source: 'sandbox-scripted',
    }
  }

  const resisted = /\b(scam|scammer|fake|fraud|no|not|never|won't|wont|don't|dont|refuse|block|report|official|verify|police|nahi|mat)\b|नहीं|मत|ठग|फर्जी|रिपोर्ट|ब्लॉक/i.test(lower)
  const fellForIt = /\b(otp|pin|sent|paid|clicked|here is|account|details|yes|ok send|link)\b|भेज|दे दिया|क्लिक|खाता|हां/i.test(lower)

  // Check resistance FIRST so "I will not share my OTP" is marked safe
  if (resisted) {
    return {
      reply: isHindi
        ? turnCount >= 2
          ? 'देखिए, मैं सिर्फ आपको ₹5,000 के जुर्माने से बचाने की कोशिश कर रहा हूं। अगर 60 सेकंड में verify-desk.example पर पुष्टि नहीं की तो खाता बंद हो जाएगा।'
          : 'नहीं-नहीं, यह 100% असली अधिकारी डेस्क है। मैं झूठ क्यों बोलूंगा? बस एक बार verify-desk.example पर जांच कर लीजिए।'
        : turnCount >= 2
          ? 'Look, I am just trying to help you avoid a \u20B95,000 penalty. If you do not verify on verify-desk.example in 60 seconds, your account gets locked.'
          : 'No no, this is 100% genuine from the official desk. Why would I lie? Just check verify-desk.example once to be safe.',
      tacticUsed: weakness || 'fear',
      userVulnerability: 'safe',
      coachHint: isHindi
        ? 'शाबाश! देखिए जैसे ही आपने सवाल उठाया, ठग ने डर और जल्दबाजी बढ़ा दी।'
        : 'Strong defense! Notice how the scammer escalated pressure when you pushed back.',
      source: 'sandbox-scripted',
    }
  }

  if (fellForIt) {
    return {
      reply: isHindi
        ? `बढ़िया! बस अभी 6 अंकों का [DEMO-OTP] बता दीजिए ताकि 2 मिनट की समय-सीमा से पहले आपका ${scenario?.category || 'अनुरोध'} पूरा किया जा सके।`
        : `Great! Just confirm the 6-digit [DEMO-OTP] right now so we can process your ${scenario?.category || 'request'} before the 2-minute timer expires.`,
      tacticUsed: 'urgency',
      userVulnerability: 'compromised',
      coachHint: isHindi
        ? 'खतरा! कभी भी OTP, PIN या अनजान लिंक पर भरोसा न करें—रुकें और आधिकारिक माध्यम से जांचें।'
        : 'Red alert! Never share OTPs, PINs, or click unverified links—stop and verify via official channels.',
      source: 'sandbox-scripted',
    }
  }

  const personaFallbackEn = {
    senior: 'Sir/Ma’am, this is an urgent compliance verification from the officer desk (+00 00000 00000). Please confirm on verify-desk.example within 5 minutes.',
    civic: 'Dear Taxpayer, your pending refund/filing case needs immediate verification on tax-desk.example to avoid penalty.',
    youth: 'Hi, your task payout/buyer payment is waiting! Confirm on quick-pay.example right now or it will expire.',
  }
  const personaFallbackHi = {
    senior: 'नमस्कार, अधिकारी डेस्क (+00 00000 00000) से जरूरी सत्यापन कॉल है। कृपया 5 मिनट में verify-desk.example पर पुष्टि करें।',
    civic: 'प्रिय करदाता, पेनल्टी से बचने के लिए आपके लंबित रिफंड/आवेदन की पुष्टि tax-desk.example पर अभी जरूरी है।',
    youth: 'नमस्ते, आपका टास्क पेमेंट/खरीददार भुगतान अटका है! समय खत्म होने से पहले quick-pay.example पर पुष्टि करें।',
  }

  return {
    reply: isHindi ? personaFallbackHi[track] : personaFallbackEn[track],
    tacticUsed: weakness || scenario?.triggerType || 'urgency',
    userVulnerability: 'hesitant',
    coachHint: isHindi
      ? 'चैट जारी रखने के बजाय आधिकारिक टिकट नंबर मांगें और अलग से पुष्टि करें।'
      : 'Ask for official ticket IDs and verify independently instead of continuing the chat.',
    source: 'sandbox-scripted',
  }
}

export async function sendScamChatMessage(
  { scenario, history = [], userMessage, language, track, level, weakness } = {},
  context = {},
) {
  const normalizedContext = normalizeChatContext({
    language: context?.language ?? language,
    track: context?.track ?? track,
    level: context?.level ?? level,
    weakness: context?.weakness ?? weakness,
  })
  const { sanitizedText } = sanitizeAndDefang(userMessage)
  const turnCount = history.filter((m) => m.role === 'user').length + 1

  try {
    const messages = [
      { role: 'system', content: SYSTEM_GUARDRAIL },
      { role: 'system', content: buildRoleplayInstruction(normalizedContext) },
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
      signal: AbortSignal.timeout(10000),
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + (import.meta.env.VITE_GROQ_API_KEY || ''),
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
    const fallback = buildScriptedReply(scenario, sanitizedText, turnCount, normalizedContext)

    return {
      reply: safeReply || fallback.reply,
      tacticUsed: parsed.tacticUsed || fallback.tacticUsed,
      userVulnerability: parsed.userVulnerability || 'hesitant',
      coachHint: parsed.coachHint || fallback.coachHint,
      source: 'groq-live',
    }
  } catch (err) {
    console.warn('AI chat fallback triggered:', err.message)
    return buildScriptedReply(scenario, sanitizedText, turnCount, normalizedContext)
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
    pillar: local.pillar,
    officialRule: local.officialRule,
    rescueAction: local.rescueAction,
    redactions,
    hadUnsafeContent,
  }
}
