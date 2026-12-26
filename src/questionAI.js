const GROQ_PROXY_URL = "https://api.groq.com/openai/v1/chat/completions";
const LEVELS = ["easy", "medium", "hard"];
const VALID_TRACKS = ["senior", "youth", "civic"];

const TRACK_LABELS = {
  senior: "senior citizens (60+ elders, pension/family/digital arrest scenarios)",
  youth: "students and young adults (UPI, Telegram tasks, gaming, marketplace scenarios)",
  civic: "Indian taxpayers and citizens (ITR refunds, RTI fees, e-Challan, passport scenarios)",
};

// Backup questions, used if Groq fails. First choice is the correct one here.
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

const shuffle = (list) => [...list].sort(() => Math.random() - 0.5);

// Puts the two choices in random order and records which one is correct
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
  const language = opts.language === "hi" ? "hi" : "en";
  const track = VALID_TRACKS.includes(opts.track) ? opts.track : "youth";
  const parsedLevel = Number(opts.level);
  const level = Number.isFinite(parsedLevel)
    ? Math.min(4, Math.max(1, Math.floor(parsedLevel)))
    : 1;

  return { playerLabel, language, track, level };
}

export async function getQuestions(player, options = {}) {
  const { playerLabel, language, track, level } = normalizeOptions(player, options);
  const round = read("trapops-round", 0) + 1;
  const seen = read("trapops-seen", []);
  let questions;
  let source = "backup";

  try {
    const languageInstruction =
      language === "hi"
        ? 'Write "sender", "message", "right", "wrong", and "explanation" in natural, easy-to-read conversational Hindi (Devanagari script) suitable for senior citizens. Keep "level" in English as "easy", "medium", or "hard".'
        : 'Write "sender", "message", "right", "wrong", and "explanation" in clear Indian English.';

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
      signal: AbortSignal.timeout(10000),
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + (import.meta.env.VITE_GROQ_API_KEY || ""),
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
    const list = JSON.parse(data.choices[0].message.content).questions;
    const fields = ["level", "sender", "message", "right", "wrong", "explanation"];
    const valid =
      list?.length === 3 &&
      list.every((q) => fields.every((f) => typeof q[f] === "string" && q[f]));
    if (!valid) throw new Error("Bad AI reply");

    questions = list.map(toQuestion);
    source = "groq";
  } catch (err) {
    console.warn("Using backup questions:", err.message);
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
