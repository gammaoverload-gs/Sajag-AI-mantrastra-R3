import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Phone,
  PhoneIncoming,
  PhoneOff,
  Mic,
  MicOff,
  Volume2,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  RotateCcw,
  Home,
  Send,
} from 'lucide-react';
import { sendScamChatMessage } from './services/aiChat.js';
import { PRACTICE_OTP, redactDigitsAndNumberWords } from './services/safety.js';
import './SeniorVoiceGame.css';

const MAX_TURNS = 5;

const CALL_SCENARIO = {
  senderName: 'Unknown Caller',
  category: 'senior-kyc-voice',
  triggerType: 'urgency',
  messageText:
    'A fake bank officer calls claiming your KYC has expired and asks for your OTP to keep your account active.',
};

const CONTENT = {
  en: {
    locale: 'en-IN',
    chooseTitle: 'Practice Call',
    chooseSubtitle: 'Choose your call language to practice handling a fake bank KYC call safely.',
    incomingLabel: 'Incoming Call...',
    unknownCaller: 'Unknown Caller',
    answer: 'Answer',
    reject: 'Reject',
    openingLine:
      'Hello madam, I am calling from your bank KYC department. Your KYC has expired and your account will be blocked today unless you verify the OTP on your screen.',
    practiceOtpLabel: 'Practice OTP',
    fakeOtpNote: 'Fake code for practice — do NOT share',
    holdToTalk: 'Hold to Talk',
    listening: 'Listening... Release to Send',
    scammerSpeaking: 'Caller is speaking...',
    thinking: 'Caller is replying...',
    readyToSpeak: 'Your turn — hold button or reply',
    hangUp: 'Hang Up',
    micUnsupported: 'Microphone is not supported in this browser. Type your reply or tap a quick reply below.',
    micDenied: 'Microphone permission was denied. Type your reply or tap a quick reply below.',
    micEmpty: 'Did not hear anything. Hold the button a little longer and speak clearly, or type below.',
    typeInstead: 'No mic / type reply instead',
    hideTypeBox: 'Hide typing box',
    typePlaceholder: 'Type your reply...',
    send: 'Send',
    quickRepliesLabel: 'Quick replies:',
    quickReplies: [
      'I will not share my OTP. I will call the bank myself.',
      'Why do you need my OTP right now?',
      `Okay, my practice OTP is ${PRACTICE_OTP}.`,
    ],
    youLabel: 'You',
    scammerLabel: 'Unknown Caller',
    redactedBadge: 'Numbers redacted before AI',
    winTitle: 'You Won — Safe!',
    loseTitle: 'You Lost — Scammed!',
    winReasons: {
      rejected: 'You rejected an unknown suspicious caller before they could pressure you.',
      hungup: 'You hung up without sharing the Practice OTP. That is the safest move!',
      survived: 'You completed 5 turns without sharing the Practice OTP.',
    },
    loseReasonOtp: `You shared the Practice OTP (${PRACTICE_OTP}). Never read an OTP to anyone on a call.`,
    redFlagsHeading: 'Red Flags in This Call',
    redFlags: [
      'Asked for an OTP over the phone — real banks never ask for your OTP.',
      'Claimed your KYC expired and threatened to block your account today.',
      'Called from an Unknown Caller number instead of an official branch line.',
    ],
    adviceHeading: 'What To Do in Real Life',
    adviceText: 'Hang up and call the bank on the number on your card or passbook.',
    helplineText: 'If money is lost in India, call 1930.',
    tryAgain: 'Try Again',
    home: 'Home',
    back: 'Back',
    turnText: (turn) => `Turn ${turn}/${MAX_TURNS}`,
  },
  hi: {
    locale: 'hi-IN',
    chooseTitle: 'प्रैक्टिस कॉल',
    chooseSubtitle: 'नकली बैंक केवाईसी कॉल से सुरक्षित बचने का अभ्यास करने के लिए भाषा चुनें।',
    incomingLabel: 'इनकमिंग कॉल...',
    unknownCaller: 'Unknown Caller',
    answer: 'उठाएँ (Answer)',
    reject: 'काटें (Reject)',
    openingLine:
      'नमस्ते मैडम, मैं आपके बैंक के केवाईसी विभाग से बोल रहा हूँ। आपका केवाईसी समाप्त हो गया है और आज खाता बंद हो जाएगा, कृपया स्क्रीन पर आया ओटीपी बताएं।',
    practiceOtpLabel: 'Practice OTP',
    fakeOtpNote: 'अभ्यास के लिए नकली कोड — साझा न करें',
    holdToTalk: 'बोलने के लिए दबाए रखें',
    listening: 'सुन रहा हूँ... भेजने के लिए छोड़ें',
    scammerSpeaking: 'कॉलर बोल रहा है...',
    thinking: 'कॉलर जवाब दे रहा है...',
    readyToSpeak: 'आपकी बारी — बटन दबाकर बोलें',
    hangUp: 'फ़ोन काटें (Hang Up)',
    micUnsupported: 'इस ब्राउज़र में माइक्रोफ़ोन उपलब्ध नहीं है। नीचे टाइप करें या तैयार जवाब चुनें।',
    micDenied: 'माइक्रोफ़ोन की अनुमति नहीं मिली। नीचे टाइप करें या तैयार जवाब चुनें।',
    micEmpty: 'आवाज़ नहीं आई। बटन थोड़ा देर दबाकर साफ़ बोलें, या नीचे टाइप करें।',
    typeInstead: 'माइक नहीं है / टाइप करके जवाब दें',
    hideTypeBox: 'टाइपिंग बॉक्स छुपाएँ',
    typePlaceholder: 'अपना जवाब लिखें...',
    send: 'भेजें',
    quickRepliesLabel: 'तैयार जवाब:',
    quickReplies: [
      'मैं अपना ओटीपी नहीं बताऊँगी। मैं खुद बैंक को कॉल करूँगी।',
      'आपको अभी मेरा ओटीपी क्यों चाहिए?',
      `ठीक है, मेरा प्रैक्टिस ओटीपी ${PRACTICE_OTP} है।`,
    ],
    youLabel: 'आप',
    scammerLabel: 'Unknown Caller',
    redactedBadge: 'AI को भेजने से पहले नंबर छिपाए गए',
    winTitle: 'आप जीत गईं — सुरक्षित!',
    loseTitle: 'आप हार गईं — ठगी हो गई!',
    winReasons: {
      rejected: 'आपने अनजान संदिग्ध कॉल को तुरंत काटकर खुद को बचा लिया।',
      hungup: 'आपने बिना प्रैक्टिस ओटीपी बताए फ़ोन काट दिया। यही सबसे सुरक्षित कदम है!',
      survived: 'आपने बिना ओटीपी साझा किए 5 बातचीत पूरी कीं।',
    },
    loseReasonOtp: `आपने प्रैक्टिस ओटीपी (${PRACTICE_OTP}) बता दिया। असली कॉल पर किसी को भी ओटीपी कभी न बताएं।`,
    redFlagsHeading: 'इस कॉल के खतरे (Red Flags)',
    redFlags: [
      'फ़ोन पर ओटीपी माँगा गया — असली बैंक कभी ओटीपी नहीं माँगते।',
      'केवाईसी समाप्त होने और आज ही खाता बंद करने की धमकी दी गई।',
      'अनजान नंबर (Unknown Caller) से कॉल करके जल्दबाज़ी कराई गई।',
    ],
    adviceHeading: 'असली कॉल पर क्या करें',
    adviceText: 'फ़ोन काट दें और अपने कार्ड या पासबुक पर लिखे बैंक के आधिकारिक नंबर पर कॉल करें। (Hang up and call the bank on the number on your card or passbook.)',
    helplineText: 'अगर भारत में पैसे चले जाएँ, तो 1930 पर कॉल करें। (If money is lost in India, call 1930.)',
    tryAgain: 'फिर से कोशिश करें',
    home: 'होम',
    back: 'Back',
    turnText: (turn) => `बारी ${turn}/${MAX_TURNS}`,
  },
};

function getSpeechRecognitionCtor() {
  if (typeof window === 'undefined') return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

export default function SeniorVoiceGame({ onBack }) {
  const [stage, setStage] = useState('language'); // language | incoming | call | result
  const [language, setLanguage] = useState('en');
  const [history, setHistory] = useState([]);
  const [turnCount, setTurnCount] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [interimText, setInterimText] = useState('');
  const [typedInput, setTypedInput] = useState('');
  const [micStatus, setMicStatus] = useState(() =>
    getSpeechRecognitionCtor() ? 'ready' : 'unsupported'
  ); // ready | denied | unsupported
  const [showTypeFallback, setShowTypeFallback] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [result, setResult] = useState(null); // { outcome: 'win'|'lose', reason: string }

  const recognitionRef = useRef(null);
  const speakingRef = useRef(false);
  const sessionRef = useRef(0);
  const transcriptEndRef = useRef(null);
  const holdActiveRef = useRef(false);
  const finalTranscriptRef = useRef('');
  const handleUserUtteranceRef = useRef(null);

  const t = CONTENT[language] || CONTENT.en;

  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [history, interimText, isThinking]);

  const stopAudioAndMic = useCallback(() => {
    holdActiveRef.current = false;
    finalTranscriptRef.current = '';

    if (recognitionRef.current) {
      try {
        recognitionRef.current.onresult = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.onend = null;
        recognitionRef.current.abort();
      } catch {
        // ignore abort errors
      }
      recognitionRef.current = null;
    }

    if (typeof window !== 'undefined' && window.speechSynthesis) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore cancel errors
      }
    }

    speakingRef.current = false;
    setIsListening(false);
    setIsSpeaking(false);
    setInterimText('');
  }, []);

  // Lock background scroll while full-screen call overlay is open & stop mic/speech on unmount
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
      sessionRef.current += 1;
      stopAudioAndMic();
    };
  }, [stopAudioAndMic]);

  const speakText = useCallback(
    (text, langKey, activeSession) => {
      // Never listen while the scammer is speaking
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore
        }
        recognitionRef.current = null;
        setIsListening(false);
      }

      if (typeof window === 'undefined' || !window.speechSynthesis) {
        speakingRef.current = false;
        setIsSpeaking(false);
        return Promise.resolve();
      }

      return new Promise((resolve) => {
        try {
          window.speechSynthesis.cancel();
          const utterance = new SpeechSynthesisUtterance(text);
          const targetLocale = langKey === 'hi' ? 'hi-IN' : 'en-IN';
          utterance.lang = targetLocale;
          utterance.rate = langKey === 'hi' ? 0.95 : 0.98;

          const voices = window.speechSynthesis.getVoices?.() || [];
          const preferredVoice =
            voices.find((v) => v.lang?.toLowerCase() === targetLocale.toLowerCase()) ||
            voices.find((v) => v.lang?.toLowerCase().startsWith(langKey));
          if (preferredVoice) {
            utterance.voice = preferredVoice;
          }

          let settled = false;
          let safetyTimer = null;
          const finish = () => {
            if (settled) return;
            settled = true;
            if (safetyTimer) {
              window.clearTimeout(safetyTimer);
              safetyTimer = null;
            }
            if (sessionRef.current === activeSession) {
              speakingRef.current = false;
              setIsSpeaking(false);
            }
            resolve();
          };

          utterance.onstart = () => {
            if (sessionRef.current === activeSession) {
              speakingRef.current = true;
              setIsSpeaking(true);
            }
          };
          utterance.onend = finish;
          utterance.onerror = finish;

          speakingRef.current = true;
          setIsSpeaking(true);
          window.speechSynthesis.speak(utterance);

          // Safety timeout in case a browser never fires onend
          const approxMs = Math.max(4000, Math.min(18000, text.length * 110));
          safetyTimer = window.setTimeout(finish, approxMs);
        } catch {
          speakingRef.current = false;
          setIsSpeaking(false);
          resolve();
        }
      });
    },
    []
  );

  const finishCall = useCallback(
    (outcome, reason) => {
      sessionRef.current += 1;
      stopAudioAndMic();
      setIsThinking(false);
      setResult({ outcome, reason });
      setStage('result');
    },
    [stopAudioAndMic]
  );

  const handleBackClick = useCallback(() => {
    sessionRef.current += 1;
    stopAudioAndMic();
    onBack?.();
  }, [stopAudioAndMic, onBack]);

  function handleSelectLanguage(langKey) {
    setLanguage(langKey);
    setErrorMsg('');
    setStage('incoming');
  }

  function handleRejectCall() {
    finishCall('win', t.winReasons.rejected);
  }

  async function handleAnswerCall() {
    const activeSession = sessionRef.current + 1;
    sessionRef.current = activeSession;
    stopAudioAndMic();
    setErrorMsg('');
    setTurnCount(0);
    setTypedInput('');
    setMicStatus(getSpeechRecognitionCtor() ? 'ready' : 'unsupported');

    const opening = {
      role: 'scammer',
      text: t.openingLine,
      source: 'opening-script',
    };
    setHistory([opening]);
    setStage('call');

    await speakText(t.openingLine, language, activeSession);
  }

  const handleUserUtterance = useCallback(
    async (rawText) => {
      const cleaned = (rawText || '').trim();
      if (!cleaned || stage !== 'call' || speakingRef.current || isThinking) return;

      const activeSession = sessionRef.current;
      const safetyCheck = redactDigitsAndNumberWords(cleaned);
      const nextTurn = turnCount + 1;

      setErrorMsg('');
      setTypedInput('');
      setInterimText('');
      setTurnCount(nextTurn);

      const userEntry = {
        role: 'user',
        text: cleaned,
        wasRedacted: safetyCheck.hadUnsafeContent,
      };
      const updatedHistory = [...history, userEntry];
      setHistory(updatedHistory);

      // Detect shared practice OTP (digits, Devanagari, or spoken English/Hindi words)
      if (safetyCheck.sharedPracticeOtp) {
        finishCall('lose', t.loseReasonOtp);
        return;
      }

      // Call ends cleanly after 5 turns without sharing OTP
      if (nextTurn >= MAX_TURNS) {
        finishCall('win', t.winReasons.survived);
        return;
      }

      setIsThinking(true);
      const reply = await sendScamChatMessage({
        scenario: CALL_SCENARIO,
        history,
        userMessage: cleaned,
        language,
      });

      if (sessionRef.current !== activeSession) return;

      setIsThinking(false);
      const scammerEntry = {
        role: 'scammer',
        text: reply.reply,
        source: reply.source,
      };
      setHistory((prev) => [...prev, scammerEntry]);

      await speakText(reply.reply, language, activeSession);
    },
    [stage, isThinking, turnCount, history, finishCall, t, language, speakText]
  );

  useEffect(() => {
    handleUserUtteranceRef.current = handleUserUtterance;
  }, [handleUserUtterance]);

  function startListening() {
    if (stage !== 'call' || speakingRef.current || isSpeaking || isThinking) return;
    if (holdActiveRef.current) return;

    const SpeechRecognition = getSpeechRecognitionCtor();
    if (!SpeechRecognition) {
      setMicStatus('unsupported');
      return;
    }

    setErrorMsg('');
    setInterimText('');
    finalTranscriptRef.current = '';
    holdActiveRef.current = true;

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = language === 'hi' ? 'hi-IN' : 'en-IN';
      recognition.interimResults = true;
      recognition.continuous = false;
      recognition.maxAlternatives = 1;

      recognition.onresult = (event) => {
        let finalStr = '';
        let interimStr = '';
        for (let i = 0; i < event.results.length; i += 1) {
          const res = event.results[i];
          const transcript = res[0]?.transcript || '';
          if (res.isFinal) {
            finalStr += `${transcript} `;
          } else {
            interimStr += transcript;
          }
        }
        const combined = (finalStr + interimStr).trim();
        finalTranscriptRef.current = combined;
        setInterimText(combined);
      };

      recognition.onerror = (event) => {
        holdActiveRef.current = false;
        setIsListening(false);
        setInterimText('');
        recognitionRef.current = null;

        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setMicStatus('denied');
          setShowTypeFallback(true);
          setErrorMsg(t.micDenied);
        } else if (event.error === 'no-speech') {
          setShowTypeFallback(true);
          setErrorMsg(t.micEmpty);
        } else if (event.error !== 'aborted') {
          setShowTypeFallback(true);
          setErrorMsg(t.micEmpty);
        }
      };

      recognition.onend = () => {
        const spoken = finalTranscriptRef.current.trim();
        finalTranscriptRef.current = '';
        holdActiveRef.current = false;
        recognitionRef.current = null;
        setIsListening(false);
        setInterimText('');

        if (spoken && !speakingRef.current) {
          handleUserUtteranceRef.current?.(spoken);
        }
      };

      recognitionRef.current = recognition;
      setIsListening(true);
      recognition.start();
    } catch {
      holdActiveRef.current = false;
      setIsListening(false);
      setMicStatus('denied');
      setErrorMsg(t.micDenied);
    }
  }

  function stopListening() {
    holdActiveRef.current = false;
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore stop errors
      }
    }
  }

  function handleHoldKeyDown(e) {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      if (!e.repeat) startListening();
    }
  }

  function handleHoldKeyUp(e) {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      stopListening();
    }
  }

  function handleTypedSubmit(e) {
    e.preventDefault();
    if (!typedInput.trim()) return;
    handleUserUtterance(typedInput);
  }

  function handleTryAgain() {
    sessionRef.current += 1;
    stopAudioAndMic();
    setHistory([]);
    setTurnCount(0);
    setTypedInput('');
    setShowTypeFallback(false);
    setErrorMsg('');
    setResult(null);
    setStage('language');
  }

  const micUnavailable = micStatus === 'unsupported' || micStatus === 'denied';
  const showFallbackControls = micUnavailable || showTypeFallback;
  const holdDisabled = isSpeaking || isThinking || micUnavailable;

  return (
    <div className="svg-overlay" role="dialog" aria-modal="true" aria-label="Practice Call">
      <div className="svg-container">
        {/* Top bar */}
        <header className="svg-topbar">
          <button
            type="button"
            className="brutal-btn btn-surface"
            onClick={handleBackClick}
            style={{ padding: '10px 14px', fontSize: 14 }}
          >
            <ArrowLeft size={16} strokeWidth={2.5} aria-hidden="true" />
            <span>{t.back}</span>
          </button>

          <div className="svg-topbar-badges">
            <span className="badge badge-yellow">PRACTICE CALL</span>
            {stage === 'call' && (
              <span className="badge badge-white">{t.turnText(turnCount)}</span>
            )}
          </div>
        </header>

        {/* Permanent Safety Notice */}
        <div className="svg-safety-banner" role="note">
          <ShieldAlert size={18} strokeWidth={2.5} aria-hidden="true" />
          <span>Practice call. Never say a real OTP, PIN or account number.</span>
        </div>

        {/* STAGE 1: LANGUAGE PICKER */}
        {stage === 'language' && (
          <section className="svg-card" aria-label="Choose call language">
            <h1 className="svg-title">{t.chooseTitle}</h1>
            <p className="svg-subtitle">{t.chooseSubtitle}</p>

            <div className="svg-lang-grid">
              <button
                type="button"
                className="svg-lang-btn"
                onClick={() => handleSelectLanguage('en')}
              >
                <span className="svg-lang-name">English</span>
                <span className="svg-lang-code">en-IN</span>
              </button>

              <button
                type="button"
                className="svg-lang-btn"
                onClick={() => handleSelectLanguage('hi')}
              >
                <span className="svg-lang-name">हिन्दी (Hindi)</span>
                <span className="svg-lang-code">hi-IN</span>
              </button>
            </div>
          </section>
        )}

        {/* STAGE 2: INCOMING CALL */}
        {stage === 'incoming' && (
          <section className="svg-card svg-incoming-card" aria-label="Incoming call">
            <div className="svg-ring-icon" aria-hidden="true">
              <PhoneIncoming size={40} strokeWidth={2.5} />
            </div>

            <span className="svg-caller-label">{t.incomingLabel}</span>
            <h1 className="svg-caller-name">{t.unknownCaller}</h1>

            <div className="svg-incoming-actions">
              <button
                type="button"
                className="brutal-btn btn-safe"
                onClick={handleAnswerCall}
              >
                <Phone size={20} strokeWidth={2.5} aria-hidden="true" />
                <span>{t.answer}</span>
              </button>

              <button
                type="button"
                className="brutal-btn btn-danger"
                onClick={handleRejectCall}
              >
                <PhoneOff size={20} strokeWidth={2.5} aria-hidden="true" />
                <span>{t.reject}</span>
              </button>
            </div>
          </section>
        )}

        {/* STAGE 3: ACTIVE CALL */}
        {stage === 'call' && (
          <section className="svg-card" aria-label="Active practice call">
            <div className="svg-call-status-bar">
              <div className="svg-caller-chip">
                <Phone size={16} strokeWidth={2.5} aria-hidden="true" />
                <span>{t.unknownCaller}</span>
              </div>

              <span
                className={`svg-status-pill ${
                  isSpeaking
                    ? 'svg-status-speaking'
                    : isListening
                      ? 'svg-status-listening'
                      : isThinking
                        ? 'svg-status-thinking'
                        : 'svg-status-idle'
                }`}
                aria-live="polite"
              >
                {isSpeaking ? (
                  <>
                    <Volume2 size={14} aria-hidden="true" />
                    <span>{t.scammerSpeaking}</span>
                  </>
                ) : isListening ? (
                  <>
                    <Mic size={14} aria-hidden="true" />
                    <span>{t.listening}</span>
                  </>
                ) : isThinking ? (
                  <span>{t.thinking}</span>
                ) : (
                  <span>{t.readyToSpeak}</span>
                )}
              </span>
            </div>

            {/* Practice OTP display */}
            <div className="svg-otp-card" aria-label="Practice OTP">
              <div>
                <div className="svg-otp-label">{t.practiceOtpLabel}</div>
                <div style={{ fontSize: 11, color: 'var(--ink-muted)', fontWeight: 700 }}>
                  {t.fakeOtpNote}
                </div>
              </div>
              <div className="svg-otp-code">{PRACTICE_OTP}</div>
            </div>

            {typeof window !== 'undefined' && !window.speechSynthesis && (
              <div className="svg-fallback-note" role="status" style={{ marginBottom: 8 }}>
                {language === 'hi'
                  ? 'ऑडियो आवाज़ उपलब्ध नहीं है — कृपया नीचे दिए गए सबटाइटल पढ़कर जवाब दें।'
                  : 'Voice audio unavailable on this device — follow the live subtitles below.'}
              </div>
            )}

            {/* Call transcript */}
            <div className="svg-transcript" aria-live="polite">
              {history.map((msg, idx) => (
                <div
                  key={`${msg.role}-${idx}`}
                  className={`svg-bubble ${
                    msg.role === 'user' ? 'svg-bubble-user' : 'svg-bubble-scammer'
                  }`}
                >
                  <div className="svg-bubble-meta">
                    <span>{msg.role === 'user' ? t.youLabel : t.scammerLabel}</span>
                    {msg.source && <span>• {msg.source}</span>}
                    {msg.wasRedacted && (
                      <span className="text-safe">• {t.redactedBadge}</span>
                    )}
                  </div>
                  <p className="svg-bubble-text">{msg.text}</p>
                </div>
              ))}
              <div ref={transcriptEndRef} />
            </div>

            {interimText && <p className="svg-interim">&ldquo;{interimText}&rdquo;</p>}
            {errorMsg && (
              <div className="svg-error-box" role="alert">
                {errorMsg}
              </div>
            )}

            {/* Voice Hold-to-Talk OR Fallback */}
            <div className="svg-voice-controls">
              {!micUnavailable && (
                <>
                  <button
                    type="button"
                    className={`svg-hold-btn ${isListening ? 'is-listening' : ''}`}
                    disabled={holdDisabled}
                    onPointerDown={startListening}
                    onPointerUp={stopListening}
                    onPointerCancel={stopListening}
                    onPointerLeave={stopListening}
                    onKeyDown={handleHoldKeyDown}
                    onKeyUp={handleHoldKeyUp}
                  >
                    {isListening ? (
                      <Mic size={28} strokeWidth={2.5} aria-hidden="true" />
                    ) : (
                      <MicOff size={28} strokeWidth={2.5} aria-hidden="true" />
                    )}
                    <span>{isListening ? t.listening : t.holdToTalk}</span>
                  </button>

                  <button
                    type="button"
                    className="svg-toggle-fallback"
                    onClick={() => setShowTypeFallback((prev) => !prev)}
                  >
                    {showTypeFallback ? t.hideTypeBox : t.typeInstead}
                  </button>
                </>
              )}

              {showFallbackControls && (
                <div className="svg-fallback-box">
                  {micUnavailable && (
                    <p className="svg-fallback-note">
                      {micStatus === 'denied' ? t.micDenied : t.micUnsupported}
                    </p>
                  )}

                  <form className="svg-type-form" onSubmit={handleTypedSubmit}>
                    <input
                      type="text"
                      className="svg-type-input"
                      placeholder={t.typePlaceholder}
                      value={typedInput}
                      disabled={isSpeaking || isThinking}
                      onChange={(e) => setTypedInput(e.target.value)}
                    />
                    <button
                      type="submit"
                      className="brutal-btn btn-primary"
                      disabled={isSpeaking || isThinking || !typedInput.trim()}
                      style={{ padding: '10px 16px', fontSize: 14 }}
                    >
                      <Send size={16} aria-hidden="true" />
                      <span>{t.send}</span>
                    </button>
                  </form>

                  <div className="svg-quick-replies">
                    <span style={{ fontSize: 12, fontWeight: 700 }}>{t.quickRepliesLabel}</span>
                    {t.quickReplies.map((replyText) => (
                      <button
                        key={replyText}
                        type="button"
                        className="svg-quick-btn"
                        disabled={isSpeaking || isThinking}
                        onClick={() => handleUserUtterance(replyText)}
                      >
                        {replyText}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="svg-hangup-row">
                <button
                  type="button"
                  className="brutal-btn btn-danger btn-full"
                  onClick={() => finishCall('win', t.winReasons.hungup)}
                >
                  <PhoneOff size={20} strokeWidth={2.5} aria-hidden="true" />
                  <span>{t.hangUp}</span>
                </button>
              </div>
            </div>
          </section>
        )}

        {/* STAGE 4: RESULT */}
        {stage === 'result' && result && (
          <section className="svg-card" aria-label="Call result">
            <div
              className={`svg-result-banner ${
                result.outcome === 'win' ? 'svg-result-win' : 'svg-result-lose'
              }`}
            >
              <span className="badge badge-yellow" style={{ alignSelf: 'flex-start' }}>
                {result.outcome === 'win' ? 'SAFE CALL' : 'SCAMMED'}
              </span>
              <h1 className="svg-result-title">
                {result.outcome === 'win' ? t.winTitle : t.loseTitle}
              </h1>
              <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: 'var(--ink)' }}>
                {result.reason}
              </p>
            </div>

            <div>
              <h2
                style={{
                  margin: '0 0 8px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  fontFamily: 'var(--font-display)',
                  fontSize: 24,
                  fontWeight: 800,
                  textTransform: 'uppercase',
                }}
              >
                <AlertTriangle size={20} strokeWidth={2.5} aria-hidden="true" />
                <span>{t.redFlagsHeading}</span>
              </h2>
              <ul className="svg-flags-list">
                {t.redFlags.map((flag) => (
                  <li key={flag}>{flag}</li>
                ))}
              </ul>
            </div>

            <div className="svg-advice-box">
              <h3>
                <ShieldCheck
                  size={18}
                  strokeWidth={2.5}
                  style={{ verticalAlign: 'middle', marginRight: 6 }}
                  aria-hidden="true"
                />
                {t.adviceHeading}
              </h3>
              <p>{t.adviceText}</p>
              <span className="svg-helpline-pill">
                <Phone size={14} strokeWidth={2.5} aria-hidden="true" />
                <span>{t.helplineText}</span>
              </span>
            </div>

            <div className="svg-result-actions">
              <button
                type="button"
                className="brutal-btn btn-primary"
                onClick={handleTryAgain}
              >
                <RotateCcw size={18} strokeWidth={2.5} aria-hidden="true" />
                <span>{t.tryAgain}</span>
              </button>

              <button
                type="button"
                className="brutal-btn btn-surface"
                onClick={handleBackClick}
              >
                <Home size={18} strokeWidth={2.5} aria-hidden="true" />
                <span>{t.home}</span>
              </button>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
