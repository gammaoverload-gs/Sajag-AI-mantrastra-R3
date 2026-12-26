import { useRef, useState } from 'react';

const FIRST = 'Namaste, main NovaBank se bol raha hoon. Aapka account band hone wala hai.';
const BACKUP = [
  'Jaldi kijiye. Aapke phone par aaya OTP bataiye.',
  'Dekhiye, deri ki to account band ho jayega.',
  'Aakhri mauka hai. OTP nahi diya to paise atak jayenge.',
];

export default function VoiceTest() {
  const [line, setLine] = useState('');
  const [score, setScore] = useState(0);
  const [shield, setShield] = useState(100);
  const [msg, setMsg] = useState('');
  const [active, setActive] = useState(false);
  const [busy, setBusy] = useState(false);
  const history = useRef([]);
  const turn = useRef(0);

  function bolo(text) {
    window.speechSynthesis.cancel();
    setLine(text);
    setBusy(true);
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'hi-IN';
    u.onend = () => setBusy(false);
    u.onerror = () => setBusy(false);
    window.speechSynthesis.speak(u);
  }

  function start() {
    setScore(0);
    setShield(100);
    setMsg('');
    setActive(true);
    turn.current = 0;
    history.current = [
      { role: 'user', parts: [{ text: 'call uthayi' }] },
      { role: 'model', parts: [{ text: FIRST }] },
    ];
    bolo(FIRST);
  }

  async function jawab(said) {
    const safeText = said.replace(/[0-9०-९]+/g, 'XXXX');
    const t = said.toLowerCase() + ' ';
    if (/[0-9०-९]{3,}/.test(said.replace(/\s/g, ''))) {
      setShield((s) => s - 35);
      setMsg('Galti: number kabhi mat batao.');
    } else if (/nahi|nhi|नहीं|नही|मत |mana|मना|fraud|फ्रॉड|scam|स्कैम|jhooth|झूठ|police|पुलिस|1930|report|रिपोर्ट|block|ब्लॉक|kaat|काट|\bno\b/.test(t)) {
      setScore((s) => s + 10);
      setMsg(`Aapne bola: "${safeText}". Sahi: mana kiya.`);
    } else if (/haan|हां|हाँ|theek|ठीक|\bok|ओके|bhej|भेज|deta|देता|देती|le lo|ले लो/.test(t)) {
      setShield((s) => s - 35);
      setMsg(`Aapne bola: "${safeText}". Khatra: baat maan rahe ho.`);
    } else {
      setMsg(`Aapne bola: "${safeText}".`);
    }

    turn.current += 1;
    if (turn.current >= 4) {
      setActive(false);
      setLine('');
      return;
    }

    setBusy(true);
    history.current.push({ role: 'user', parts: [{ text: safeText }] });
    let reply = BACKUP[turn.current - 1];
    try {
      const res = await fetch('/api/scam', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ history: history.current }),
        signal: AbortSignal.timeout(8000),
      });
      const data = await res.json();
      if (data.reply) reply = data.reply;
    } catch (err) {
      console.error(err);
    }
    history.current.push({ role: 'model', parts: [{ text: reply }] });
    bolo(reply);
  }

  function suno() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return setMsg('Is browser mein mic support nahi hai');
    const r = new SR();
    r.lang = 'hi-IN';
    r.onresult = (e) => jawab(e.results[0][0].transcript);
    r.onerror = (e) => setMsg('Error: ' + e.error);
    r.onend = () => setMsg((m) => (m === 'Sun raha hoon...' ? 'Dobara bolo.' : m));
    setMsg('Sun raha hoon...');
    r.start();
  }

  return (
    <div>
      {!active ? (
        <button type="button" className="brutal-btn btn-yellow" onClick={start}>📞 Call uthao</button>
      ) : (
        <button type="button" className="brutal-btn btn-primary" onClick={suno} disabled={busy || msg === 'Sun raha hoon...'}>🎤 Jawab do</button>
      )}
      {line && <p>Caller: {line}</p>}
      <p>{msg}</p>
      <p>Score: {score} | Trust Shield: {shield}</p>
    </div>
  );
}