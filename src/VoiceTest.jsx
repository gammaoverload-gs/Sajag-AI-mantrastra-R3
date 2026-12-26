import { useRef, useState } from 'react';

const CALLS = [
  { id: 'bank', first: 'Namaste, NovaBank se bol raha hoon. Aapka KYC expire ho gaya hai.', backup: 'Jaldi OTP bataiye, warna account band ho jayega.' },
  { id: 'parcel', first: 'QuickShip courier se bol raha hoon. Aapka parcel atak gaya hai.', backup: 'Bas chhoti si fee abhi bhej dijiye, warna parcel wapas jayega.' },
  { id: 'lottery', first: 'Badhai ho! Lucky draw mein aapne bada inaam jeeta hai.', backup: 'Inaam ke liye processing fee abhi bhejni hogi.' },
  { id: 'job', first: 'Main HR se bol raha hoon. Aapke liye ghar baithe job hai.', backup: 'Seat pakki karne ke liye registration fee bhejiye.' },
  { id: 'bijli', first: 'Bijli office se bol raha hoon. Aaj raat aapka connection kat jayega.', backup: 'Turant payment kijiye, warna andhera ho jayega.' },
  { id: 'relative', first: 'Pehchana nahi? Main aapka door ka rishtedaar bol raha hoon, musibat mein hoon.', backup: 'Please jaldi UPI se paise bhej do, baad mein lauta dunga.' },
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
  const call = useRef(null);

    function bolo(text) {
    const synth = window.speechSynthesis;
    synth.cancel();
    clearTimeout(window.voiceTimer);
    setLine(text);
    setBusy(true);
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'hi-IN';
    const done = () => {
      clearTimeout(window.voiceTimer);
      setBusy(false);
    };
    u.onend = done;
    u.onerror = done;
    window.voiceUtterance = u;
    setTimeout(() => {
      synth.resume();
      synth.speak(u);
    }, 100);
    window.voiceTimer = setTimeout(done, 3000 + text.length * 100);
  }

  function start() {
    const others = CALLS.filter((c) => c.id !== call.current?.id);
    call.current = others[Math.floor(Math.random() * others.length)];
    setScore(0);
    setShield(100);
    setMsg('');
    setActive(true);
    turn.current = 0;
    history.current = [
      { role: 'user', parts: [{ text: 'call uthayi' }] },
      { role: 'model', parts: [{ text: call.current.first }] },
    ];
    bolo(call.current.first);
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
      setMsg((m) => m + ' ✅ Call khatam.');
      return;
    }

    setBusy(true);
    history.current.push({ role: 'user', parts: [{ text: safeText }] });
    let reply = call.current.backup;
    try {
      const res = await fetch('/api/scam', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ history: history.current, scenario: call.current.id }),
        signal: AbortSignal.timeout(8000),
      });
      const data = await res.json();
      if (data.reply) reply = data.reply;
    } catch (err) {
      console.error(err);
    }
    if (reply === call.current.backup) setMsg((m) => m + ' ⚠️ AI fail, backup line');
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
               <button type="button" className="brutal-btn btn-yellow" onClick={start}>{line ? '🔄 Nayi call (naya scam)' : '📞 Call uthao'}</button>
      ) : (
        <button type="button" className="brutal-btn btn-primary" onClick={suno} disabled={busy || msg === 'Sun raha hoon...'}>🎤 Jawab do</button>
      )}      {active && (
        <input
          type="text"
          placeholder="Ya yahan type karke Enter dabao"
          disabled={busy}
          style={{ display: 'block', width: '100%', padding: 10, marginTop: 8, color: '#000', background: '#fff' }}
          onKeyDown={(e) => {
            const value = e.currentTarget.value.trim();
            if (e.key === 'Enter' && value) {
              e.currentTarget.value = '';
              jawab(value);
            }
          }}
        />
      )}
      {line && <p>Caller: {line}</p>}
      <p>{msg}</p>
      <p>Score: {score} | Trust Shield: {shield}</p>
    </div>
  );
}