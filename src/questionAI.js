import { getLanguageMeta, normalizeLanguage } from "./lib/i18n.js";

const GROQ_PROXY_URL = "/api/groq-chat";
const LEVELS = ["easy", "medium", "hard"];
const VALID_TRACKS = ["senior", "youth", "civic"];

export const DIFFICULTY_TIERS = {
  easy: { round: 1, difficulty: "easy", label: "Easy", timerSeconds: 15 },
  medium: { round: 2, difficulty: "medium", label: "Medium", timerSeconds: 20 },
  hard: { round: 3, difficulty: "hard", label: "Tough", timerSeconds: 25 },
  very_hard: { round: 4, difficulty: "very_hard", label: "Toughest", timerSeconds: 30 },
};

export const ROUND_TO_DIFFICULTY = {
  1: "easy",
  2: "medium",
  3: "hard",
  4: "very_hard",
};

export const QUESTION_COUNT_PRESETS = [3, 5, 8, 10];

export function clampQuestionCount(count) {
  const num = Number(count);
  if (!Number.isFinite(num)) return 5;
  return Math.min(15, Math.max(3, Math.floor(num)));
}

export function normalizeDifficulty(difficultyOrRound) {
  if (typeof difficultyOrRound === "number" && ROUND_TO_DIFFICULTY[difficultyOrRound]) {
    return ROUND_TO_DIFFICULTY[difficultyOrRound];
  }
  const key = String(difficultyOrRound || "").trim().toLowerCase();
  if (DIFFICULTY_TIERS[key]) return key;
  if (key === "1") return "easy";
  if (key === "2") return "medium";
  if (key === "3" || key === "tough") return "hard";
  if (key === "4" || key === "toughest" || key === "very-hard") return "very_hard";
  return "easy";
}

export function getTimerForDifficulty(difficultyOrRound) {
  const key = normalizeDifficulty(difficultyOrRound);
  return DIFFICULTY_TIERS[key].timerSeconds;
}

const TRACK_LABELS = {
  senior: "senior citizens (60+ elders, pension/family/digital arrest scenarios)",
  youth: "students and young adults (UPI, Telegram tasks, gaming, marketplace scenarios)",
  civic: "Indian taxpayers and citizens (ITR refunds, RTI fees, e-Challan, passport scenarios)",
};

// Legacy 2-choice backup questions for TrapOps getQuestions()
const BACKUP = [
  ["easy", "+00 00000 00000", "You won Rs 50,000! Send Rs 500 to claim it.", "Ignore and block", "Pay Rs 500", "Real prizes do not ask you to pay first."],
  ["easy", "Unknown caller", "Your account is blocked. Tell me your OTP now.", "Hang up", "Share the OTP", "Never share an OTP with a caller."],
  ["medium", "+00 00000 00000", "Rs 900 sent to you by mistake. Please return it urgently.", "Check the bank app first", "Return it now", "A fake SMS can claim money arrived."],
  ["medium", "Buyer on chat", "I sent a request. Enter your UPI PIN to receive the money.", "Decline the request", "Enter the PIN", "You never need a PIN to receive money."],
  ["hard", "Courier desk", "Parcel on hold. Pay Rs 5 at post-help.example to reschedule.", "Check on the official courier app", "Pay the Rs 5", "A tiny fee can be bait to steal payment details."],
  ["hard", "Support agent", "To process your refund, install our screen sharing app.", "Refuse and use the official app", "Install the app", "Screen sharing lets a stranger see your PIN and OTP."],
];

const BACKUP_HI = [
  ["easy", "+00 00000 00000", "आपने ₹50,000 जीते हैं! इनाम पाने के लिए अभी ₹500 भेजें।", "अनदेखा करें और ब्लॉक करें", "₹500 भेज दें", "असली इनाम कभी पहले पैसे नहीं मांगते।"],
  ["easy", "अनजान कॉलर", "आपका खाता बंद हो गया है। अभी अपना OTP बताइए।", "फोन काट दें", "OTP बता दें", "किसी भी कॉलर को OTP कभी न बताएं।"],
  ["medium", "बैंक अलर्ट", "आपके खाते **4821 से ₹450 कटे। यदि आपने नहीं किया तो बैंक ऐप से बताएं। (कोई लिंक नहीं)", "सुरक्षित सूचना मानें", "डरकर अनजान नंबर पर कॉल करें", "असली अलर्ट में कोई संदिग्ध लिंक या OTP की मांग नहीं होती।"],
  ["medium", "खरीददार (चैट)", "मैंने पैसे भेजे हैं। रकम पाने के लिए अपना UPI पिन डालें।", "रिक्वेस्ट अस्वीकार करें", "UPI पिन डाल दें", "पैसे प्राप्त करने के लिए कभी भी UPI पिन की जरूरत नहीं होती।"],
  ["hard", "नकली RTI डेस्क", "तुरंत RTI फाइल करने के लिए rti-fast.example पर ₹500 जमा करें।", "केवल सरकारी पोर्टल पर ₹10 में करें", "₹500 जमा कर दें", "केंद्रीय RTI का असली शुल्क केवल ₹10 है।"],
  ["hard", "सपोर्ट एजेंट", "आपका रिफंड अटका है, ठीक करने के लिए स्क्रीन-शेयर ऐप इंस्टॉल करें।", "मना करें और आधिकारिक ऐप इस्तेमाल करें", "ऐप इंस्टॉल कर लें", "स्क्रीन-शेयर ऐप से ठग आपका OTP और पिन देख लेते हैं।"],
];

// Rich 4-option fallback MCQ bank spanning all 4 difficulty tiers & Indian fraud pillars
const ADAPTIVE_FALLBACK_BANK = [
  // EASY (Round 1 — 15s)
  {
    id: "fq-e-01", siteContext: "upi", difficulty: "easy",
    scenario: "A marketplace buyer says: 'Scan this QR code and enter your UPI PIN to receive ₹8,500.' What do you do?",
    options: ["Decline — UPI PIN is only for sending money", "Enter PIN to check your balance", "Ask them to send ₹1 first and enter PIN", "Share the QR screenshot with friends"],
    correctIndex: 0,
    hint: "Ask yourself: does receiving money ever require a PIN?",
    explanation: "In India, UPI PIN is strictly for approving outgoing debits — never for receiving payments.",
  },
  {
    id: "fq-e-02", siteContext: "apk", difficulty: "easy",
    scenario: "An unknown WhatsApp number sends 'Shubh_Vivah_Invite.apk' (4.8 MB). What is safest?",
    options: ["Delete and block without installing", "Install briefly to see the wedding venue", "Forward it to family first", "Enable Unknown Sources to preview"],
    correctIndex: 0,
    hint: "Look at the file extension: .apk vs .pdf.",
    explanation: "Wedding invites and e-Challans are never .apk apps; installing them allows SMS/OTP theft.",
  },
  {
    id: "fq-e-03", siteContext: "portal", difficulty: "easy",
    scenario: "An SMS says your Central RTI application requires an urgent ₹500 fee on rti-express.example.",
    options: ["Ignore it — Central RTI fee is only ₹10 on rtionline.gov.in", "Pay ₹500 immediately to avoid delay", "Call the SMS sender for a discount", "Send ₹250 as advance"],
    correctIndex: 0,
    hint: "Check both the domain TLD and the official Central RTI fee.",
    explanation: "Official Central RTI fee is only ₹10 (free for BPL) strictly on rtionline.gov.in.",
  },
  {
    id: "fq-e-04", siteContext: "emergency", difficulty: "easy",
    scenario: "A caller claiming to be from CBI says you are under 'Digital Arrest' on video call. What is true?",
    options: ["Indian police/CBI never conduct Digital Arrests over calls", "Stay silently on video call until verified", "Transfer a refundable bond immediately", "Keep it secret from family members"],
    correctIndex: 0,
    hint: "Does Indian law allow arrest over WhatsApp/Skype video?",
    explanation: "No Indian agency ever conducts Digital Arrests on video calls or asks for verification transfers.",
  },
  {
    id: "fq-e-05", siteContext: "trapops", difficulty: "easy",
    scenario: "A stranger texts: 'Congrats! You won ₹50,000 in a lucky draw. Share your 6-digit OTP to unlock it.'",
    options: ["Block and report — never share OTPs", "Share only the first 3 digits", "Reply with your UPI ID instead", "Send ₹100 processing fee"],
    correctIndex: 0,
    hint: "Can a prize ever require your secret login OTP?",
    explanation: "Sharing an OTP hands control of your bank or account directly to the scammer.",
  },
  // MEDIUM (Round 2 — 20s)
  {
    id: "fq-m-01", siteContext: "upi", difficulty: "medium",
    scenario: "You receive an SMS from +00 00000 00000 saying 'Rs 5,000 credited' followed by a frantic call asking you to UPI ₹4,500 back right now.",
    options: ["Verify directly inside your official bank app first", "Return ₹4,500 immediately to help", "Refund ₹500 as a test", "Click the link inside the SMS"],
    correctIndex: 0,
    hint: "Check who sent the SMS: a bank header or a personal number?",
    explanation: "Scammers spoof credit texts from personal numbers. Always confirm inside your bank statement/app.",
  },
  {
    id: "fq-m-02", siteContext: "portal", difficulty: "medium",
    scenario: "Which of these URLs is the genuine Indian Income Tax e-Filing portal?",
    options: ["https://incometax.gov.in", "https://incometax-refund-gov.in", "https://incometax.gov.in.kyc-update.com", "https://it-refund-india.org"],
    correctIndex: 0,
    hint: "The domain must END with .gov.in or .nic.in.",
    explanation: "Hyphen spoofing (-gov.in) and embedded subdomains (.gov.in.example) are phishing tricks.",
  },
  {
    id: "fq-m-03", siteContext: "xray", difficulty: "medium",
    scenario: "You get a bank debit SMS with NO clickable link, NO OTP demand, and masked account **4821. What is the best reading?",
    options: ["Likely a genuine informational bank alert", "Immediate Critical Malware threat", "Forward it to 1930 right away", "Uninstall your banking app"],
    correctIndex: 0,
    hint: "Not every urgent-looking bank SMS is a scam — check for red flags.",
    explanation: "Authentic transaction alerts carry masked digits and zero phishing URLs or OTP requests.",
  },
  {
    id: "fq-m-04", siteContext: "apk", difficulty: "medium",
    scenario: "A courier support agent asks you to install AnyDesk to 're-schedule your ₹99 delivery refund'.",
    options: ["Refuse — screen-share apps expose PINs and OTPs", "Install it only for 2 minutes", "Turn on mobile data and grant access", "Enter your debit card PIN during sharing"],
    correctIndex: 0,
    hint: "What can a remote screen-sharing app see on your phone?",
    explanation: "Screen-share apps let scammers watch live OTPs, UPI PINs, and initiate unauthorized transfers.",
  },
  {
    id: "fq-m-05", siteContext: "family", difficulty: "medium",
    scenario: "Someone calls sounding just like your nephew crying for urgent hospital money via UPI.",
    options: ["Hang up and call back using your saved contact + ask family safe-word", "Send ₹20,000 immediately before checking", "Ask the caller for another UPI ID", "Trust the voice alone"],
    correctIndex: 0,
    hint: "AI voice clones imitate panic very convincingly.",
    explanation: "Always break the call, dial the saved family number directly, and verify with a secret offline safe-word.",
  },
  // HARD (Round 3 — 25s)
  {
    id: "fq-h-01", siteContext: "upi", difficulty: "hard",
    scenario: "A delivery link asks you to approve a '₹1 verification mandate' with fine print showing mode=04 and ₹2,999/month.",
    options: ["Decline — mode=04 sets up a recurring UPI AutoPay debit", "Pay ₹1 because it is a tiny amount", "Change your name before approving", "Approve and delete the SMS"],
    correctIndex: 0,
    hint: "Look closely at the UPI parameter mode=04.",
    explanation: "Scammers hide high-value recurring AutoPay mandates behind harmless-sounding ₹1 verification prompts.",
  },
  {
    id: "fq-h-02", siteContext: "apk", difficulty: "hard",
    scenario: "An APK manifest requests READ_SMS + BIND_ACCESSIBILITY_SERVICE + SYSTEM_ALERT_WINDOW. What can this combo do?",
    options: ["Read OTPs, draw fake PIN screens, and auto-tap UPI apps", "Improve PDF rendering speed", "Reduce battery consumption", "Block spam SMS safely"],
    correctIndex: 0,
    hint: "Think about what Accessibility + Overlay + SMS rights enable together.",
    explanation: "That triple combination is the classic Android banking trojan profile enabling silent full-account takeover.",
  },
  {
    id: "fq-h-03", siteContext: "emergency", difficulty: "hard",
    scenario: "Money was just debited fraudulently from your bank account 8 minutes ago. What is the RIGHT sequence?",
    options: ["Bank Freeze → Dial 1930 → cybercrime.gov.in → Evidence Lock", "Post publicly on social media → Wait 2 days → Call 1930", "Delete SMS alerts → Uninstall UPI → Wait for refund", "Call the scammer back to negotiate"],
    correctIndex: 0,
    hint: "Speed in the first 60 minutes (Golden Hour) matters most.",
    explanation: "Immediately freezing banking channels and calling 1930 maximizes the chance to place a lien on stolen funds.",
  },
  {
    id: "fq-h-04", siteContext: "portal", difficulty: "hard",
    scenario: "An SMS arrives from 'paytm-kyc-update.xyz' instead of a registered Indian DLT header like 'AD-HDFCBK-S'. What does '-S' mean?",
    options: ["Service / transactional message registered under TRAI DLT", "Scam alert override", "Screen-share enabled", "SIM blocked warning"],
    correctIndex: 0,
    hint: "TRAI DLT suffixes indicate -S (Service), -G (Govt), -T (Transactional), -P (Promo).",
    explanation: "Registered DLT headers with -S/-T/-G suffixes help distinguish verified institutional alerts from spoofed links.",
  },
  {
    id: "fq-h-05", siteContext: "xray", difficulty: "hard",
    scenario: "A Telegram recruiter pays ₹150 for liking 3 videos, then invites you to a '₹5,000 VIP prepaid task' for 30% return.",
    options: ["Stop immediately — classic prepaid task scam bait", "Invest ₹5,000 since they already paid ₹150", "Refer two friends to double the return", "Borrow money for the VIP tier"],
    correctIndex: 0,
    hint: "Small early payouts are used to manufacture false trust.",
    explanation: "Prepaid task scams always give tiny initial rewards to lure victims into losing large deposits later.",
  },
  // VERY HARD (Round 4 — 30s)
  {
    id: "fq-vh-01", siteContext: "portal", difficulty: "very_hard",
    scenario: "A polished email links to 'https://incometax.gov.in@refund-claim.example/login'. Where does the browser actually go?",
    options: ["refund-claim.example (everything before '@' is ignored userinfo)", "incometax.gov.in official server", "Both sites simultaneously", "Blocked automatically by every browser"],
    correctIndex: 0,
    hint: "Look for the '@' symbol inside the URL authority component.",
    explanation: "In standard URL syntax, anything before '@' is treated as username info; the true host is after '@'.",
  },
  {
    id: "fq-vh-02", siteContext: "portal", difficulty: "very_hard",
    scenario: "A link reads 'https://xn--incometx-9ya.gov.in.verify.example' inside an official-looking tax notice.",
    options: ["Reject — combines punycode (xn--) and fake subdomain spoofing", "Trust it because it starts with incometax", "Trust it because it uses https://", "Open it in Incognito mode to be safe"],
    correctIndex: 0,
    hint: "Check both the punycode prefix (xn--) and the final root domain.",
    explanation: "HTTPS only encrypts traffic to the attacker's server; punycode and trailing .example expose impersonation.",
  },
  {
    id: "fq-vh-03", siteContext: "apk", difficulty: "very_hard",
    scenario: "An app silently requests RECEIVE_BOOT_COMPLETED + REQUEST_INSTALL_PACKAGES + DEVICE_ADMIN after disguised sideloading.",
    options: ["Persistent dropper trojan — isolate phone, uninstall via Safe Mode", "Standard wallpaper app permissions", "Temporary OS patch helper", "Safe if it has zero SMS permissions"],
    correctIndex: 0,
    hint: "Boot persistence + silent APK installer + uninstall lock.",
    explanation: "These rights let malware survive reboots, install secondary payloads silently, and resist normal removal.",
  },
  {
    id: "fq-vh-04", siteContext: "radar", difficulty: "very_hard",
    scenario: "A sudden spike shows fake 'Electricity Disconnect Tonight' SMS hitting 60+ seniors with APK links. Best advisory?",
    options: ["Regional Hindi voice alert + 1930 banner + block APK installs", "Technical English GitHub advisory only", "Post a gaming meme in student Discord", "Wait for next quarter's audit report"],
    correctIndex: 0,
    hint: "Match the channel and language to the most vulnerable cohort.",
    explanation: "Rapid threat response pairs simple vernacular outreach with direct preventive steps for the targeted demographic.",
  },
  {
    id: "fq-vh-05", siteContext: "emergency", difficulty: "very_hard",
    scenario: "A caller cites your real masked name, a fake ticket number, and urges transferring funds to a 'Supreme Court escrow A/c'.",
    options: ["Hang up — real courts & investigators never hold escrow transfers", "Verify by transferring ₹100 first", "Stay online until your lawyer joins the call", "Share Aadhaar PDF to clear the ticket"],
    correctIndex: 0,
    hint: "Official-sounding ticket numbers do not change Indian legal procedure.",
    explanation: "Social engineers blend partial data leaks with authority pressure; Indian courts never demand phone-ordered escrow transfers.",
  },
];

const shuffle = (list) => [...list].sort(() => Math.random() - 0.5);

function toQuestion({ level, sender, message, right, wrong, explanation }, i) {
  const choices = shuffle([right, wrong]);
  return {
    id: `${Date.now()}-${i}`,
    level,
    sender,
    message,
    guide: "What will you do?",
    choices,
    answer: choices.indexOf(right),
    explanation,
  };
}

function backupRound(language = "en") {
  const pool = language === "hi" ? BACKUP_HI : BACKUP;
  return LEVELS.map((lvl, i) => {
    const [level, sender, message, right, wrong, explanation] = shuffle(
      pool.filter((q) => q[0] === lvl)
    )[0];
    return toQuestion({ level, sender, message, right, wrong, explanation }, i);
  });
}

function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function normalizeOptions(player, options = {}) {
  const isPlayerObject = typeof player === "object" && player !== null;
  const opts = isPlayerObject ? player : options || {};
  const playerLabel =
    typeof player === "string" && player.trim() ? player.trim() : opts.player || "Indian citizen";
  const language = normalizeLanguage(opts.language);
  const track = VALID_TRACKS.includes(opts.track) ? opts.track : "youth";
  const parsedLevel = Number(opts.level);
  const level = Number.isFinite(parsedLevel)
    ? Math.min(4, Math.max(1, Math.floor(parsedLevel)))
    : 1;

  return { playerLabel, language, track, level };
}

function selectAdaptiveFallback({ siteContext, difficulty, questionCount, excludeIds = [] }) {
  const excluded = new Set(Array.isArray(excludeIds) ? excludeIds : []);
  const timerSeconds = getTimerForDifficulty(difficulty);

  // Rank candidates: exact tier + exact site first, then exact tier any site, then other tiers not excluded
  const fresh = ADAPTIVE_FALLBACK_BANK.filter((q) => !excluded.has(q.id));
  const tierAndSite = fresh.filter((q) => q.difficulty === difficulty && q.siteContext === siteContext);
  const tierOnly = fresh.filter((q) => q.difficulty === difficulty && q.siteContext !== siteContext);
  const otherFresh = fresh.filter((q) => q.difficulty !== difficulty);

  const combined = [...shuffle(tierAndSite), ...shuffle(tierOnly), ...shuffle(otherFresh)];
  const chosen = combined.slice(0, questionCount);

  return chosen.map((item) => {
    const tagged = item.options.map((text, idx) => ({ text, isCorrect: idx === item.correctIndex }));
    const mixed = shuffle(tagged);
    return {
      id: item.id,
      siteContext: siteContext || item.siteContext,
      difficulty,
      timerSeconds,
      scenario: item.scenario,
      options: mixed.map((m) => m.text),
      correctIndex: mixed.findIndex((m) => m.isCorrect),
      hint: item.hint,
      explanation: item.explanation,
    };
  });
}

export async function generateAdaptiveQuiz({
  siteContext = "trapops",
  difficulty = "easy",
  questionCount = 5,
  language = "en",
  excludeIds = [],
  excludeTopics = [],
} = {}) {
  const safeDifficulty = normalizeDifficulty(difficulty);
  const safeCount = clampQuestionCount(questionCount);
  const safeLang = normalizeLanguage(language);
  const langMeta = getLanguageMeta(safeLang);
  const timerSeconds = getTimerForDifficulty(safeDifficulty);

  try {
    const avoidList = [...(Array.isArray(excludeIds) ? excludeIds : []), ...(Array.isArray(excludeTopics) ? excludeTopics : [])]
      .filter(Boolean)
      .slice(-20);

    const prompt = `Generate ${safeCount} unique Indian cybersecurity awareness multiple-choice questions for module "${siteContext}".
Difficulty tier: "${safeDifficulty}" (Round ${DIFFICULTY_TIERS[safeDifficulty].round} of 4, ${timerSeconds}s per question).
Language: Write ALL visible text ("scenario", "options", "hint", "explanation") in ${langMeta.promptName}.
Rules:
- Each question MUST have exactly 4 distinct options and a valid 0-3 "correctIndex".
- Use ONLY fictional names, +00 00000 00000, and .example domains.
- Never repeat: ${avoidList.join(" | ") || "none"}
Reply strictly as JSON: {"questions":[{"scenario":"","options":["","","",""],"correctIndex":0,"hint":"","explanation":""}]}`;

    const res = await fetch(GROQ_PROXY_URL, {
      method: "POST",
      signal: AbortSignal.timeout(8000),
      headers: {
        "Content-Type": "application/json",
        "X-Sajag-Quiz-Key": `${siteContext}:${safeDifficulty}:${safeLang}:${safeCount}`,
      },
      body: JSON.stringify({
        model: "openai/gpt-oss-120b",
        temperature: 0.7,
        reasoning_effort: "low",
        max_completion_tokens: 2400,
        response_format: { type: "json_object" },
        messages: [{ role: "user", content: prompt }],
      }),
    });

    if (!res.ok) throw new Error(`Proxy HTTP ${res.status}`);
    const data = await res.json();
    if (data?.fallback) throw new Error("Fallback signal");
    const list = JSON.parse(data.choices?.[0]?.message?.content || "{}").questions;
    const valid =
      Array.isArray(list) &&
      list.length >= Math.min(safeCount, 1) &&
      list.every(
        (q) =>
          typeof q?.scenario === "string" &&
          q.scenario.trim() &&
          Array.isArray(q.options) &&
          q.options.length === 4 &&
          new Set(q.options.map((o) => String(o).trim())).size === 4 &&
          Number.isInteger(q.correctIndex) &&
          q.correctIndex >= 0 &&
          q.correctIndex <= 3 &&
          typeof q.hint === "string" &&
          typeof q.explanation === "string"
      );
    if (!valid) throw new Error("Invalid MCQ JSON");

    return {
      source: "groq",
      difficulty: safeDifficulty,
      timerSeconds,
      questionCount: list.slice(0, safeCount).length,
      language: safeLang,
      questions: list.slice(0, safeCount).map((q, idx) => ({
        id: `ai-${safeDifficulty}-${Date.now()}-${idx}`,
        siteContext,
        difficulty: safeDifficulty,
        timerSeconds,
        scenario: q.scenario.trim(),
        options: q.options.map((o) => String(o).trim()),
        correctIndex: q.correctIndex,
        hint: q.hint.trim(),
        explanation: q.explanation.trim(),
      })),
    };
  } catch {
    const questions = selectAdaptiveFallback({
      siteContext,
      difficulty: safeDifficulty,
      questionCount: safeCount,
      excludeIds,
    });
    return {
      source: "fallback",
      difficulty: safeDifficulty,
      timerSeconds,
      questionCount: questions.length,
      language: safeLang,
      questions,
    };
  }
}

export async function getQuestions(player, options = {}) {
  const { playerLabel, language, track, level } = normalizeOptions(player, options);
  const langMeta = getLanguageMeta(language);
  const round = read("trapops-round", 0) + 1;
  const seen = read("trapops-seen", []);
  let questions;
  let source = "backup";

  try {
    const languageInstruction =
      language === "en"
        ? 'Write "sender", "message", "right", "wrong", and "explanation" in clear Indian English.'
        : `Write "sender", "message", "right", "wrong", and "explanation" in ${langMeta.promptName}. Keep "level" in English as "easy", "medium", or "hard".`;

    const prompt = `Make 3 new Indian cyber/scam awareness quiz questions for player "${playerLabel}" on the "${track}" track (${TRACK_LABELS[track]}).
Order: easy, medium, hard. Difficulty tier: Level ${level} of 4, Round ${round}; higher levels and rounds must have subtler, multi-clue traps (maximum subtlety at level 4 / round 5).
Draw from realistic Indian fraud scenarios such as ITR refund phishing, fake RTI portals charging above Rs 10, Digital Arrest threats, malicious .apk files, UPI collect-to-receive traps, and Telegram prepaid task scams.
At least one of the three MUST be a genuine, safe message (no suspicious link, no OTP/PIN demand, no fee overcharge) so users practice avoiding false alarms.
${languageInstruction}
Use ONLY fictional names, dummy phone numbers like +00 00000 00000, and fake domains ending in .example. Do not include real bank or company names, real phone numbers, or real scam URLs.
Do not repeat these: ${seen.join(" | ")}
Reply strictly as JSON: {"questions":[{"level":"","sender":"","message":"","right":"correct action","wrong":"wrong action","explanation":""}]}`;

    const res = await fetch(GROQ_PROXY_URL, {
      method: "POST",
      signal: AbortSignal.timeout(8000),
      headers: {
        "Content-Type": "application/json",
        "X-Sajag-Quiz-Key": `trapops:${track}:l${level}:${language}:3`,
      },
      body: JSON.stringify({
        model: "openai/gpt-oss-120b",
        temperature: 0.9,
        reasoning_effort: "low",
        max_completion_tokens: 2000,
        response_format: { type: "json_object" },
        messages: [{ role: "user", content: prompt }],
      }),
    });
    if (!res.ok) throw new Error(`Groq error ${res.status}`);

    const data = await res.json();
    if (data?.fallback) throw new Error("Fallback signal");
    const list = JSON.parse(data.choices[0].message.content).questions;
    const fields = ["level", "sender", "message", "right", "wrong", "explanation"];
    const valid =
      list?.length === 3 &&
      list.every((q) => fields.every((f) => typeof q[f] === "string" && q[f]));
    if (!valid) throw new Error("Bad AI reply");

    questions = list.map(toQuestion);
    source = "groq";
  } catch {
    questions = backupRound(language);
  }

  try {
    localStorage.setItem("trapops-round", JSON.stringify(round));
    localStorage.setItem(
      "trapops-seen",
      JSON.stringify([...seen, ...questions.map((q) => q.message)].slice(-12))
    );
  } catch {
    // storage blocked: the game still works
  }

  return { round, source, questions };
}
