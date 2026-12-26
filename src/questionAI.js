const GROQ_PROXY_URL = "https://api.groq.com/openai/v1/chat/completions";
const LEVELS = ["easy", "medium", "hard"];

// Backup questions, used if Groq fails. First choice is the correct one here.
const BACKUP = [
  ["easy", "+00 00000 00001", "You won Rs 50,000! Send Rs 500 to claim it.", "Ignore and block", "Pay Rs 500", "Real prizes do not ask you to pay first."],
  ["easy", "Unknown caller", "Your account is blocked. Tell me your OTP now.", "Hang up", "Share the OTP", "Never share an OTP with a caller."],
  ["medium", "+00 00000 00002", "Rs 900 sent to you by mistake. Please return it urgently.", "Check the bank app first", "Return it now", "A fake SMS can claim money arrived."],
  ["medium", "Buyer on chat", "I sent a request. Enter your UPI PIN to receive the money.", "Decline the request", "Enter the PIN", "You never need a PIN to receive money."],
  ["hard", "Courier desk", "Parcel on hold. Pay Rs 5 at post-help.example to reschedule.", "Check on the official courier app", "Pay the Rs 5", "A tiny fee can be bait to steal payment details."],
  ["hard", "Support agent", "To process your refund, install our screen sharing app.", "Refuse and use the official app", "Install the app", "Screen sharing lets a stranger see your PIN and OTP."],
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

function backupRound() {
  return LEVELS.map((lvl, i) => {
    const [level, sender, message, right, wrong, explanation] = shuffle(
      BACKUP.filter((q) => q[0] === lvl)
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

export async function getQuestions(player) {
  const round = read("trapops-round", 0) + 1;
  const seen = read("trapops-seen", []);
  let questions;
  let source = "backup";

  try {
    const prompt = `Make 3 new UPI/cyber scam awareness quiz questions for a player in India: ${player}.
Order: easy, medium, hard. This is round ${round}; higher rounds must have subtler clues (maximum at round 5).
At least one of the three must be a genuine, safe message.
Use only fictional names, numbers like +00 00000 00000 and links ending in .example. No real bank or company names.
Do not repeat these: ${seen.join(" | ")}
Reply as JSON: {"questions":[{"level":"","sender":"","message":"","right":"correct action","wrong":"wrong action","explanation":""}]}`;

    const res = await fetch(GROQ_PROXY_URL, {
      method: "POST",
      signal: AbortSignal.timeout(10000),
      headers: {
        "Content-Type": "application/json", "Authorization": "Bearer " + (import.meta.env.VITE_GROQ_API_KEY || ""),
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
    questions = backupRound();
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
