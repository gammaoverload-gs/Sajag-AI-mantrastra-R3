import { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  Shield,
  ShieldAlert,
  ShieldCheck,
  Play,
  MessageSquare,
  Timer,
  Flame,
  PhoneCall,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  SkipForward,
  RotateCcw,
  ArrowRight,
  Users,
  Wallet,
  Zap,
} from 'lucide-react';
import { PLAYERS, COMMON_MESSAGES, EXHIBIT_A, KAMZORI_LABELS } from './data.js';
import { createScorer } from './brain/kamzoriScorer.js';
import InfoPanel from './InfoPanel.jsx';
import './GameplayScreen.css';
import { pushScore, fetchLeaderboard } from './services/db.js';
import {
  getProgress,
  setLanguage as saveProgressLanguage,
  recordRoundResult,
} from './services/progress.js';
import { LeaderboardPanel, MessageScannerBox, ScamChatBox } from './BackendWidgets.jsx';
import DefenseToolkit from './components/DefenseToolkit.jsx';
import ScamXRay from './components/ScamXRay.jsx';
import PortalVerifier from './components/PortalVerifier.jsx';
import UpiSandbox from './components/UpiSandbox.jsx';
import ApkTrapLab from './components/ApkTrapLab.jsx';
import EmergencyKit from './components/EmergencyKit.jsx';
import FamilyShield from './components/FamilyShield.jsx';
import GovRadar from './components/GovRadar.jsx';
import MotherSite from './sites/MotherSite.jsx';
import SubSiteShell from './sites/SubSiteShell.jsx';
import { getActiveSiteId, getSubSiteById, MOTHER_SITE, buildSiteLink } from './sites/siteConfig.js';
import { getQuestions } from './questionAI.js';
import VoiceTest from './VoiceTest.jsx';

const LANG_STORAGE_KEY = 'sajag_lang';

const PLAYER_TO_TRACK = {
  teacher: 'senior',
  student: 'youth',
  shopkeeper: 'civic',
};

const KAMZORI_TO_WEAKNESS = {
  darr: 'fear',
  laalach: 'greed',
  jaldbaazi: 'urgency',
};

const QUICK_LAB_PILLS = [
  { id: 'xray', en: 'Scam X-Ray & 1930', hi: 'स्कैम एक्स-रे व 1930' },
  { id: 'upi', en: 'UPI Sandbox', hi: 'UPI सैंडबॉक्स' },
  { id: 'apk', en: 'APK Trap Lab', hi: 'APK ट्रैप लैब' },
  { id: 'emergency', en: '1930 Panic Kit', hi: '1930 सहायता किट' },
  { id: 'radar', en: 'Gov Radar', hi: 'जोखिम रडार' },
];

function readSavedLanguage(fallback = 'en') {
  try {
    if (typeof localStorage === 'undefined') return fallback;
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'en' || saved === 'hi') return saved;
  } catch {
    // ignore storage errors
  }
  return fallback === 'hi' ? 'hi' : 'en';
}

function writeSavedLanguage(lang) {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(LANG_STORAGE_KEY, lang);
  } catch {
    // ignore storage errors
  }
}

const ROUND_SECONDS = 15;
const START_SHIELD = 100;
const START_BALANCE = 20000;
const XP_LEVEL_CAP = 500;

function formatINR(amount) {
  return `₹${Math.max(0, amount).toLocaleString('en-IN')}`;
}

function getRank(xp) {
  if (xp >= 400) return 'CYBER GUARDIAN';
  if (xp >= 250) return 'SCAM HUNTER';
  if (xp >= 120) return 'ALERT CITIZEN';
  return 'ROOKIE';
}

function TrapOpsApp({
  language,
  onToggleLanguage,
  progress,
  onProgressChange,
  leaderboard,
  leaderboardIsSample,
  onLeaderboardChange,
}) {
  const [view, setView] = useState('classic'); // classic | toolkit
  const [initialTool, setInitialTool] = useState('hub');
  const [phase, setPhase] = useState('home'); // home | video | story | question | result
  const isHindi = language === 'hi';
  const [selectedPlayer, setSelectedPlayer] = useState(null);
  const [videoFailed, setVideoFailed] = useState(false);

  // Exhibit A feedback on home page
  const [exhibitFeedback, setExhibitFeedback] = useState(null);

  // Story state (Aarav)
  const [storyIndex, setStoryIndex] = useState(0);

  // Question queue & game metrics
  const [queue, setQueue] = useState([]);
  const [qIndex, setQIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS);
  const [answered, setAnswered] = useState(null); // { correct, timedOut, chosenLabel, xpGained, loss }
  const [shaking, setShaking] = useState(false);

  const [shield, setShield] = useState(START_SHIELD);
  const [balance, setBalance] = useState(START_BALANCE);
  const [xp, setXp] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [history, setHistory] = useState([]);

  const scorerRef = useRef(createScorer());
  const playersRef = useRef(null);
  const confettiFiredRef = useRef(false);
  const scorePushedRef = useRef(false);

  const [roundNumber, setRoundNumber] = useState(1);
  const [loadingQuestions, setLoadingQuestions] = useState(false);

  const loadingRef = useRef(false);
  const waitingForQuestionsRef = useRef(false);

  const currentQuestion = phase === 'question' ? queue[qIndex] : null;

  // Countdown timer for active question
  useEffect(() => {
    if (phase !== 'question' || answered !== null) return;
    if (timeLeft <= 0) {
      handleTimeout();
      return;
    }
    const id = window.setTimeout(() => {
      setTimeLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, answered, timeLeft]);

  // Fire confetti when surviving on result screen
  useEffect(() => {
    if (phase === 'result' && !confettiFiredRef.current && shield > 0 && balance > 0) {
      confettiFiredRef.current = true;
      confetti({
        particleCount: 110,
        spread: 75,
        origin: { y: 0.6 },
        colors: ['#2563EB', '#FACC15', '#15803D', '#DC2626', '#111111'],
      });
    }
  }, [phase, shield, balance]);

  // Push score once per game and fetch leaderboard on result screen
  useEffect(() => {
    if (phase !== 'result' || !selectedPlayer || scorePushedRef.current) return;
    scorePushedRef.current = true;
    const report = scorerRef.current.report();
    const track = PLAYER_TO_TRACK[selectedPlayer.id] || 'youth';
    const weaknessTrigger = KAMZORI_TO_WEAKNESS[report?.kamzori] || null;
    const updatedProgress = recordRoundResult({
      track,
      level: progress.unlockedLevels?.[track] || 1,
      passed: shield > 0 && balance > 0,
      scoreDelta: Math.round(xp / 10),
      moneySaved: balance,
      weaknessTrigger,
      scenarioIds: history.map((item) => item.id).filter(Boolean),
    });
    onProgressChange(updatedProgress);
    let cancelled = false;

    async function syncScoreAndBoard() {
      await pushScore({
        playerName: selectedPlayer.name,
        cyberIq: xp,
        walletSaved: balance,
        rankTitle: getRank(xp),
        topWeakness: report?.kamzori || 'none',
      });
      const rows = await fetchLeaderboard();
      if (!cancelled) {
        onLeaderboardChange(rows, Boolean(rows?.isSample));
      }
    }

    syncScoreAndBoard();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, selectedPlayer, xp, balance, shield]);

  function toggleLanguage() {
    onToggleLanguage();
  }

  function openToolkit(toolId = 'hub') {
    setInitialTool(toolId);
    setView('toolkit');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleLabComplete(toolId, result = {}) {
    const track = toolId === 'upi' || toolId === 'apk' ? 'youth' : progress.activeTrack || 'youth';
    const rawScoreDelta = Number(result?.scoreDelta);
    const derivedScore = Number.isFinite(rawScoreDelta)
      ? rawScoreDelta
      : Math.max(0, Number(result?.score) || 0) * 10;
    const updated = recordRoundResult({
      track,
      level: toolId === 'apk' ? 3 : 2,
      passed: Boolean(result?.passed),
      scoreDelta: derivedScore,
      moneySaved: Math.max(0, Number(result?.moneySaved) || 0),
      scenarioIds: [`lab-${toolId}`],
    });
    onProgressChange(updated);
  }

  function scrollToPlayers() {
    setView('classic');
    if (phase !== 'home') {
      setPhase('home');
      window.setTimeout(() => {
        playersRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    } else {
      playersRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  async function startPlayer(player) {
    if (loadingRef.current) return;
    loadingRef.current = true;
    waitingForQuestionsRef.current = false;
    setLoadingQuestions(true);

    scorerRef.current = createScorer();
    confettiFiredRef.current = false;
    scorePushedRef.current = false;
    setSelectedPlayer(player);
    setVideoFailed(false);
    setStoryIndex(0);
    setAnswered(null);
    setShaking(false);
    setShield(START_SHIELD);
    setBalance(START_BALANCE);
    setXp(0);
    setStreak(0);
    setBestStreak(0);
    setHistory([]);
    setQueue([]);
    setQIndex(0);
    setTimeLeft(ROUND_SECONDS);
    setPhase('video');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    const track = PLAYER_TO_TRACK[player.id] || 'youth';
    const trackLevel = progress.unlockedLevels?.[track] || 1;
    const { round, questions } = await getQuestions(player.name, {
      language,
      track,
      level: trackLevel,
    });
    const formatted = questions.map((q, idx) => ({
      id: q.id || `${round}-${idx}`,
      level: q.level || 'medium',
      channel: 'MESSAGE',
      badge: (q.level || 'CASE').toUpperCase(),
      title: `Round ${round} • ${(q.level || 'medium').toUpperCase()}`,
      sender: q.sender,
      timestamp: `ROUND ${round} // ${(q.level || 'medium').toUpperCase()}`,
      prompt: q.message,
      guideLine: q.guide || 'What will you do?',
      choices: q.choices.map((label, cIdx) => ({
        label,
        isCorrect: cIdx === q.answer,
      })),
      explanation: q.explanation,
      penaltyAmount: q.level === 'hard' ? 5000 : q.level === 'medium' ? 3500 : 2000,
      shieldPenalty: q.level === 'hard' ? 35 : 30,
      xpReward: q.level === 'hard' ? 140 : q.level === 'medium' ? 120 : 100,
      kamzoriType: 'jaldbaazi',
      safeNote: q.explanation,
      wrongNote: q.explanation,
      redFlags: [],
    }));

    setRoundNumber(round);
    setQueue(formatted);
    setQIndex(0);
    setTimeLeft(ROUND_SECONDS);
    setAnswered(null);
    setLoadingQuestions(false);
    loadingRef.current = false;

    if (waitingForQuestionsRef.current) {
      waitingForQuestionsRef.current = false;
      setPhase('question');
    }
  }

  function finishVideo() {
    if (!selectedPlayer) return;
    if (selectedPlayer.scenario.type === 'story') {
      setStoryIndex(0);
      setPhase('story');
    } else if (loadingRef.current) {
      waitingForQuestionsRef.current = true;
      setPhase('loading');
    } else {
      setQIndex(0);
      setTimeLeft(ROUND_SECONDS);
      setAnswered(null);
      setPhase('question');
    }
  }

  function advanceStory() {
    if (!selectedPlayer || selectedPlayer.scenario.type !== 'story') return;
    const totalLines = selectedPlayer.scenario.lines.length;
    if (storyIndex + 1 < totalLines) {
      setStoryIndex((i) => i + 1);
    } else if (loadingRef.current) {
      waitingForQuestionsRef.current = true;
      setPhase('loading');
    } else {
      setQIndex(0);
      setTimeLeft(ROUND_SECONDS);
      setAnswered(null);
      setPhase('question');
    }
  }

  function triggerShake() {
    setShaking(false);
    window.requestAnimationFrame(() => {
      setShaking(true);
      window.setTimeout(() => setShaking(false), 450);
    });
  }

  function handleAnswer(choice) {
    if (!currentQuestion || answered !== null) return;

    if (choice.isCorrect) {
      const nextStreak = streak + 1;
      const speedBonus = timeLeft * 3;
      const streakBonus = nextStreak >= 2 ? (nextStreak - 1) * 20 : 0;
      const xpGained = currentQuestion.xpReward + speedBonus + streakBonus;

      setStreak(nextStreak);
      setBestStreak((b) => Math.max(b, nextStreak));
      setXp((x) => x + xpGained);
      setAnswered({
        correct: true,
        timedOut: false,
        chosenLabel: choice.label,
        xpGained,
        loss: 0,
      });
      setHistory((h) => [
        ...h,
        {
          id: currentQuestion.id || `q-${qIndex}`,
          sender: currentQuestion.sender,
          correct: true,
          note: `+${xpGained} XP`,
        },
      ]);
    } else {
      scorerRef.current.miss(currentQuestion.kamzoriType);
      const loss = currentQuestion.penaltyAmount;
      setStreak(0);
      setShield((s) => Math.max(0, s - currentQuestion.shieldPenalty));
      setBalance((b) => Math.max(0, b - loss));
      setAnswered({
        correct: false,
        timedOut: false,
        chosenLabel: choice.label,
        xpGained: 0,
        loss,
      });
      setHistory((h) => [
        ...h,
        {
          id: currentQuestion.id || `q-${qIndex}`,
          sender: currentQuestion.sender,
          correct: false,
          note: `-${formatINR(loss)}`,
        },
      ]);
      triggerShake();
    }
  }

  function handleTimeout() {
    if (!currentQuestion || answered !== null) return;
    scorerRef.current.miss(currentQuestion.kamzoriType);
    const loss = currentQuestion.penaltyAmount;
    setStreak(0);
    setShield((s) => Math.max(0, s - currentQuestion.shieldPenalty));
    setBalance((b) => Math.max(0, b - loss));
    setAnswered({
      correct: false,
      timedOut: true,
      chosenLabel: 'Time expired',
      xpGained: 0,
      loss,
    });
    setHistory((h) => [
      ...h,
      {
        id: currentQuestion.id || `q-${qIndex}`,
        sender: currentQuestion.sender,
        correct: false,
        note: `TIMEOUT (-${formatINR(loss)})`,
      },
    ]);
    triggerShake();
  }

  function nextQuestion() {
    if (qIndex + 1 < queue.length) {
      setQIndex((i) => i + 1);
      setTimeLeft(ROUND_SECONDS);
      setAnswered(null);
    } else {
      setPhase('result');
    }
  }

  function renderHud() {
    const xpPercent = Math.min(100, Math.round((xp / XP_LEVEL_CAP) * 100));
    return (
      <div className="hud-bar" aria-label="Game status">
        <div className="hud-grid">
          <div className="hud-stat">
            <span className="hud-label">
              <Shield size={13} aria-hidden="true" /> TRUST SHIELD
            </span>
            <span className={`hud-value ${shield <= 35 ? 'hud-value-danger' : 'hud-value-safe'}`}>
              {shield}/100
            </span>
          </div>
          <div className="hud-stat">
            <span className="hud-label">
              <Wallet size={13} aria-hidden="true" /> BALANCE
            </span>
            <span className={`hud-value ${balance < 10000 ? 'hud-value-danger' : ''}`}>
              {formatINR(balance)}
            </span>
          </div>
          <div className="hud-stat">
            <span className="hud-label">
              <Zap size={13} aria-hidden="true" /> XP
            </span>
            <span className="hud-value">{xp}</span>
          </div>
          <div className="hud-stat">
            <span className="hud-label">
              <Flame size={13} aria-hidden="true" /> STREAK
            </span>
            <span className="hud-value">{streak}x</span>
          </div>
        </div>
        <div className="xp-row">
          <span>{getRank(xp)}</span>
          <div className="bar-track" aria-label="XP progress">
            <div className="bar-fill-xp" style={{ width: `${xpPercent}%` }} />
          </div>
          <span>{xp}/{XP_LEVEL_CAP} XP</span>
        </div>
      </div>
    );
  }

  const kamzoriReport = phase === 'result' ? scorerRef.current.report() : null;
  const survived = shield > 0 && balance > 0;
  const timerPercent = (timeLeft / ROUND_SECONDS) * 100;
  const roleBadgeClass = (tone) => {
    if (tone === 'yellow') return 'badge badge-sm badge-yellow';
    if (tone === 'danger') return 'badge badge-sm badge-danger';
    return 'badge badge-sm badge-primary';
  };

  return (
    <div className="app-shell">
      <div className="container">
        {/* Top Bar matching stitch.html */}
        <header className="topbar">
          <button
            type="button"
            className="brand"
            onClick={() => {
              setView('classic');
              setPhase('home');
            }}
            aria-label="SAJAG AI Home"
          >
            <span className="brand-icon">
              <Shield size={24} strokeWidth={2.5} aria-hidden="true" />
            </span>
            <span className="brand-text">SAJAG AI</span>
          </button>
          <div className="info-panel-header-group">
            <button
              type="button"
              className="badge badge-yellow"
              onClick={() => openToolkit('hub')}
              style={{ cursor: 'pointer' }}
            >
              {isHindi ? '🛡️ सजग सुरक्षा लैब्स (7 टूल्स)' : '🛡️ SAJAG Defense Suite (7 Labs)'}
            </button>
            <button
              type="button"
              className="badge badge-white"
              onClick={toggleLanguage}
              aria-label="Switch language"
              style={{ cursor: 'pointer' }}
            >
              {language === 'en' ? 'EN / हिंदी' : 'हिंदी / EN'}
            </button>
            <span className="badge badge-white">
              {view === 'toolkit'
                ? isHindi
                  ? 'रक्षा कमांड सूट'
                  : 'DEFENSE SUITE'
                : phase === 'home'
                  ? `CYBER IQ // ${progress.cyberIQ}`
                  : `AGENT // ${selectedPlayer?.name?.toUpperCase() || 'ACTIVE'}`}
            </span>
            <InfoPanel />
          </div>
        </header>

        {/* ==================== SAJAG DEFENSE SUITE (7 LABS) ==================== */}
        {view === 'toolkit' && (
          <DefenseToolkit
            language={language}
            initialTool={initialTool}
            progress={progress}
            leaderboard={leaderboard}
            onLabComplete={handleLabComplete}
            onBack={() => setView('classic')}
          />
        )}

        {/* ==================== HOME SCREEN ==================== */}
        {view === 'classic' && phase === 'home' && (
          <>
            {/* 1. Hero */}
            <section aria-label="Hero" className="hero-grid">
              <div className="hero-left">
                <span className="badge badge-yellow brutal-shadow-sm">
                  {isHindi ? 'सजग AI • भारत का साइबर टीका' : "SAJAG AI • INDIA'S CYBER VACCINE"}
                </span>

                <h1 className="hero-title">
                  DON&apos;T GET <span className="text-danger">TRAPPED</span>
                </h1>

                <p className="hero-subtitle">
                  {isHindi
                    ? '15 सेकंड का टाइमर। असली भारतीय UPI, डिजिटल अरेस्ट, ITR/RTI और APK ठगी से बचें।'
                    : '15 seconds on the clock. Real-life Indian UPI, Digital Arrest, ITR/RTI & APK traps. Spot red flags before your balance hits zero.'}
                </p>

                <div className="hero-actions">
                  <button
                    id="start-game-btn"
                    type="button"
                    className="brutal-btn btn-primary hero-cta"
                    onClick={scrollToPlayers}
                  >
                    <Play size={18} fill="currentColor" aria-hidden="true" />
                    <span>{isHindi ? 'खेल शुरू करें' : 'START GAME'}</span>
                  </button>
                  <button
                    id="open-defense-suite-btn"
                    type="button"
                    className="brutal-btn btn-yellow"
                    onClick={() => openToolkit('hub')}
                  >
                    <span>
                      {isHindi
                        ? '🛡️ सजग सुरक्षा लैब्स (7 टूल्स)'
                        : '🛡️ SAJAG Defense Suite (7 Labs)'}
                    </span>
                  </button>
                </div>

                <div
                  style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '4px' }}
                  aria-label="Quick launch defense tools"
                >
                  {QUICK_LAB_PILLS.map((pill) => (
                    <button
                      key={pill.id}
                      type="button"
                      className="badge badge-white"
                      onClick={() => openToolkit(pill.id)}
                      style={{ cursor: 'pointer', padding: '6px 10px' }}
                    >
                      {isHindi ? pill.hi : pill.en} →
                    </button>
                  ))}
                </div>
              </div>

              {/* Right column: Tilted Evidence SMS Card */}
              <div>
                <article className="evidence-card evidence-card-tilted">
                  <header className="evidence-header">
                    <div className="evidence-sender-wrap">
                      <span className="evidence-icon">
                        <MessageSquare size={18} strokeWidth={2.5} aria-hidden="true" />
                      </span>
                      <div>
                        <span className="evidence-sender">{EXHIBIT_A.sender}</span>
                        <span className="evidence-meta">{EXHIBIT_A.meta}</span>
                      </div>
                    </div>
                    <span className="badge badge-sm badge-yellow">{EXHIBIT_A.badge}</span>
                  </header>

                  <div className="evidence-body">
                    <p>{EXHIBIT_A.message}</p>
                  </div>

                  {exhibitFeedback && (
                    <div
                      className={`feedback-box ${
                        exhibitFeedback.isCorrect ? 'feedback-safe' : 'feedback-danger'
                      }`}
                      role="status"
                      aria-live="polite"
                    >
                      {exhibitFeedback.text}
                    </div>
                  )}

                  <footer className="two-col-actions">
                    <button
                      id="btn-scam"
                      type="button"
                      className="brutal-btn btn-danger"
                      onClick={() =>
                        setExhibitFeedback({ isCorrect: true, text: EXHIBIT_A.scamFeedback })
                      }
                    >
                      <ShieldAlert size={18} aria-hidden="true" />
                      <span>Scam</span>
                    </button>

                    <button
                      id="btn-safe"
                      type="button"
                      className="brutal-btn btn-safe"
                      onClick={() =>
                        setExhibitFeedback({ isCorrect: false, text: EXHIBIT_A.safeFeedback })
                      }
                    >
                      <ShieldCheck size={18} aria-hidden="true" />
                      <span>Safe</span>
                    </button>
                  </footer>
                </article>
              </div>
            </section>

            {/* 2. Stats strip */}
            <section aria-label="Game mechanics" className="stats-strip">
              <div className="stat-item">
                <span className="stat-icon stat-icon-yellow">
                  <Timer size={26} strokeWidth={2.5} aria-hidden="true" />
                </span>
                <div>
                  <p className="stat-title">15s Panic Timer</p>
                  <p className="stat-desc">Decide before the clock runs out.</p>
                </div>
              </div>

              <div className="stat-item">
                <span className="stat-icon stat-icon-primary">
                  <ShieldCheck size={26} strokeWidth={2.5} aria-hidden="true" />
                </span>
                <div>
                  <p className="stat-title">Trust Shield</p>
                  <p className="stat-desc">Protect your UPI balance from drains.</p>
                </div>
              </div>

              <div className="stat-item">
                <span className="stat-icon stat-icon-danger">
                  <Flame size={26} strokeWidth={2.5} aria-hidden="true" />
                </span>
                <div>
                  <p className="stat-title">Streak Bonus</p>
                  <p className="stat-desc">Chain smart calls for higher rank.</p>
                </div>
              </div>
            </section>

            {/* 3. Pick Your Player */}
            <section id="pick-your-player" ref={playersRef} aria-label="Pick your player" className="players-section">
              <div className="section-header">
                <h2 className="section-title">PICK YOUR PLAYER</h2>
                <span className="badge badge-sm badge-yellow">3 DOSSIERS</span>
              </div>

              <div className="players-grid">
                {PLAYERS.map((player) => (
                  <article key={player.id} className="player-card">
                    <div className="player-card-top">
                      <div className="player-photo-wrap">
                        <img
                          src={player.image}
                          alt={player.imageAlt}
                          className="player-photo"
                        />
                      </div>

                      <div className="player-meta">
                        <span className={roleBadgeClass(player.roleTone)}>{player.role}</span>
                        <h3 className="player-name">{player.displayName}</h3>
                      </div>

                      <div className="player-traits">
                        <p>
                          <strong className="text-safe">STRENGTH:</strong> {player.strength}
                        </p>
                        <p>
                          <strong className="text-danger">WEAKNESS:</strong> {player.weakness}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="brutal-btn btn-primary btn-full"
                      data-player={player.id}
                      disabled={loadingQuestions}
                      onClick={() => startPlayer(player)}
                    >
                      <span>{loadingQuestions ? 'Loading...' : 'PLAY'}</span>
                    </button>
                  </article>
                ))}
              </div>
            </section>

            {/* 4. Test a message scanner */}
            <VoiceTest />
            <MessageScannerBox />
            
          </>
        )}

        {/* ==================== VIDEO SCREEN ==================== */}
        {view === 'classic' && phase === 'video' && selectedPlayer && (
          <main className="arena-wrap">
            {renderHud()}

            <section className="stage-card" aria-label="Intro video">
              <div className="stage-header">
                <div className="stage-title-row">
                  <span className={roleBadgeClass(selectedPlayer.roleTone)}>{selectedPlayer.role}</span>
                  <h2 className="stage-title">{selectedPlayer.name}</h2>
                </div>
                <span className="badge badge-yellow">INTRO CLIP</span>
              </div>

              <div className="media-frame">
                {!videoFailed ? (
                  <video
                    key={selectedPlayer.video}
                    src={selectedPlayer.video}
                    muted
                    autoPlay
                    playsInline
                    onEnded={finishVideo}
                    onError={() => setVideoFailed(true)}
                  />
                ) : (
                  <img
                    src={selectedPlayer.image}
                    alt={selectedPlayer.imageAlt}
                    className="media-fallback-img"
                  />
                )}
              </div>

              <div className="video-footer">
                <p className="video-note">
                  {videoFailed
                    ? 'Video preview unavailable — showing dossier portrait.'
                    : 'Watch the scene or skip straight to the scenario.'}
                </p>
                <button
                  type="button"
                  className="brutal-btn btn-yellow"
                  onClick={finishVideo}
                >
                  <span>{videoFailed ? 'Continue' : 'Skip'}</span>
                  <SkipForward size={18} aria-hidden="true" />
                </button>
              </div>
            </section>
          </main>
        )}

        {/* ==================== AARAV STORY SCENARIO ==================== */}
        {view === 'classic' && phase === 'story' && selectedPlayer && selectedPlayer.scenario.type === 'story' && (
          <main className="arena-wrap">
            {renderHud()}

            <section className="stage-card" aria-label="Player scenario">
              <div className="stage-header">
                <div className="stage-title-row">
                  <span className="badge badge-yellow">{selectedPlayer.scenario.badge}</span>
                  <h2 className="stage-title">{selectedPlayer.name}</h2>
                </div>
                <span className="badge badge-white">{selectedPlayer.scenario.sender}</span>
              </div>

              <div className="story-lines" aria-live="polite">
                {selectedPlayer.scenario.lines.slice(0, storyIndex + 1).map((line, idx) => {
                  const isShopkeeper = line.speaker.toLowerCase() === 'shopkeeper';
                  return (
                    <div
                      key={`${line.speaker}-${idx}`}
                      className={`story-bubble ${isShopkeeper ? 'is-shopkeeper' : ''}`}
                    >
                      <span className="story-speaker">{line.speaker}</span>
                      <p className="story-text">&ldquo;{line.text}&rdquo;</p>
                    </div>
                  );
                })}
              </div>

              <div className="video-footer">
                <span className="video-note">
                  Line {storyIndex + 1} of {selectedPlayer.scenario.lines.length}
                </span>
                <button
                  type="button"
                  className="brutal-btn btn-primary"
                  onClick={advanceStory}
                >
                  <span>
                    {storyIndex + 1 < selectedPlayer.scenario.lines.length
                      ? 'Next Line'
                      : 'Check Messages'}
                  </span>
                  <ArrowRight size={18} aria-hidden="true" />
                </button>
              </div>
            </section>
          </main>
        )}

        {/* ==================== LOADING SCREEN ==================== */}
        {view === 'classic' && phase === 'loading' && selectedPlayer && (
          <main className="gp-wrap">
            <section className="gp-card" aria-live="polite" aria-label="Loading questions">
              <h2 className="gp-decision-title">Loading case...</h2>
              <p className="gp-message-text">Preparing your round for {selectedPlayer.name}.</p>
            </section>
          </main>
        )}

        {/* ==================== QUESTION SCREEN ==================== */}
        {view === 'classic' && phase === 'question' && selectedPlayer && currentQuestion && (
          <main className="gp-wrap">
            {/* Top HUD Bar */}
            <header aria-label="Game status" className="gp-hud">
              <div className="gp-hud-chips">
                <div className={`gp-chip gp-chip-timer ${timeLeft <= 5 && !answered ? 'gp-chip-timer-urgent' : ''}`}>
                  <Timer size={18} strokeWidth={2.5} aria-hidden="true" />
                  <span>{timeLeft}s</span>
                </div>

                <div className={`gp-chip gp-chip-shield ${shield <= 35 ? 'gp-chip-shield-low' : ''}`}>
                  <ShieldCheck size={16} strokeWidth={2.5} aria-hidden="true" />
                  <span>Trust Shield {shield}</span>
                </div>

                <div className={`gp-chip gp-chip-balance ${balance < 10000 ? 'gp-chip-balance-low' : ''}`}>
                  <Wallet size={16} strokeWidth={2.5} aria-hidden="true" />
                  <span>Balance {formatINR(balance)}</span>
                </div>

                <div className="gp-chip gp-chip-streak">
                  <Flame size={16} strokeWidth={2.5} aria-hidden="true" />
                  <span>Streak {streak}x</span>
                </div>
              </div>

              <div className="gp-hud-right">
                <div className="gp-xp-group">
                  <span>XP</span>
                  <div
                    className="gp-xp-track"
                    role="progressbar"
                    aria-valuenow={Math.min(100, Math.round((xp / XP_LEVEL_CAP) * 100))}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label="Experience progress"
                  >
                    <div
                      className="gp-xp-fill"
                      style={{ width: `${Math.min(100, Math.round((xp / XP_LEVEL_CAP) * 100))}%` }}
                    />
                  </div>
                </div>
                <span className="gp-question-chip">
                  Round {roundNumber} • {currentQuestion.level?.toUpperCase() || 'CASE'} • Question {qIndex + 1} of {queue.length}
                </span>
              </div>
            </header>

            {/* Two columns on desktop, stacked on mobile */}
            <section className={`gp-grid ${shaking ? 'shake' : ''}`}>
              {/* LEFT COLUMN: Scenario Card */}
              <article aria-label={`${currentQuestion.channel} Scenario`} className="gp-card">
                <div className="gp-scenario-header">
                  <div className="gp-scenario-title-group">
                    <span className="gp-scenario-icon">
                      {currentQuestion.channel === 'PHONE CALL' ? (
                        <PhoneCall size={22} strokeWidth={2.5} aria-hidden="true" />
                      ) : (
                        <MessageSquare size={22} strokeWidth={2.5} aria-hidden="true" />
                      )}
                    </span>
                    <h1 className="gp-scenario-title">
                      {currentQuestion.title || currentQuestion.badge || currentQuestion.channel}
                    </h1>
                  </div>
                  <span className="gp-type-tag">{currentQuestion.channel} SCENARIO</span>
                </div>

                {currentQuestion.story && (
                  <p className="gp-story-line">{currentQuestion.story}</p>
                )}

                <div className="gp-message-box">
                  <div className="gp-message-meta">
                    <span className="gp-sender">{currentQuestion.sender}</span>
                    <span className="gp-timestamp">{currentQuestion.timestamp}</span>
                  </div>
                  <p className="gp-message-text">&ldquo;{currentQuestion.prompt}&rdquo;</p>
                </div>

                <div className="gp-guide-row">
                  <div className="gp-guide-avatar-wrap">
                    <img
                      src="/images/guide.svg"
                      alt="Game Guide avatar"
                      className="gp-guide-avatar"
                    />
                    <span className="gp-guide-label">Game Guide</span>
                  </div>
                  <div className="gp-guide-bubble">
                    <p>{currentQuestion.guideLine || 'Is this a scam or safe?'}</p>
                  </div>
                </div>
              </article>

              {/* RIGHT COLUMN: MAKE YOUR DECISION */}
              <section aria-label="Make your decision" className="gp-card">
                <header className="gp-decision-header">
                  <h2 className="gp-decision-title">MAKE YOUR DECISION</h2>
                  <span
                    className={`gp-state-pill ${
                      !answered
                        ? 'gp-state-reviewing'
                        : answered.correct
                          ? 'gp-state-safe'
                          : 'gp-state-trapped'
                    }`}
                  >
                    {!answered ? 'REVIEWING' : answered.correct ? 'SAFE CALL' : 'TRAPPED'}
                  </span>
                </header>

                <div className="gp-options">
                  {currentQuestion.choices.map((choice, idx) => {
                    const letter = String.fromCharCode(65 + idx);
                    const isPickedWrong =
                      answered && !answered.correct && answered.chosenLabel === choice.label && !choice.isCorrect;
                    const showCorrect = answered && choice.isCorrect;

                    let stateClass = 'gp-choice-neutral';
                    if (showCorrect) stateClass = 'gp-choice-correct';
                    else if (isPickedWrong) stateClass = 'gp-choice-wrong';

                    return (
                      <button
                        key={choice.label}
                        type="button"
                        disabled={Boolean(answered)}
                        className={`gp-choice-btn ${stateClass}`}
                        onClick={() => handleAnswer(choice)}
                      >
                        <span>{letter}. {choice.label}</span>
                        {showCorrect && (
                          <span className="gp-choice-icon" aria-hidden="true">
                            <CheckCircle2 size={20} strokeWidth={2.5} />
                          </span>
                        )}
                        {isPickedWrong && (
                          <span className="gp-choice-icon" aria-hidden="true">
                            <XCircle size={20} strokeWidth={2.5} />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {answered && (
                  <>
                    <div
                      className={`gp-flags-box ${
                        currentQuestion.isScam === false ? 'gp-flags-safe' : 'gp-flags-danger'
                      }`}
                      role="status"
                      aria-live="polite"
                    >
                      <h3 className="gp-flags-heading">
                        {currentQuestion.isScam === false ? (
                          <ShieldCheck size={18} strokeWidth={2.5} aria-hidden="true" />
                        ) : (
                          <AlertTriangle size={18} strokeWidth={2.5} aria-hidden="true" />
                        )}
                        <span>Explanation</span>
                      </h3>

                      <p className="gp-flags-summary">
                        {answered.correct
                          ? `${currentQuestion.explanation || currentQuestion.safeNote} (+${answered.xpGained} XP)`
                          : `${answered.timedOut ? 'Time up! ' : ''}${currentQuestion.explanation || currentQuestion.wrongNote} (-${formatINR(answered.loss)})`}
                      </p>

                      {currentQuestion.redFlags?.length > 0 && (
                        <ul className="gp-flags-list">
                          {currentQuestion.redFlags.map((flag) => (
                            <li key={flag.label}>
                              <strong>{flag.label}:</strong> {flag.detail}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div className="gp-next-row">
                      <button
                        type="button"
                        className="gp-next-btn"
                        onClick={nextQuestion}
                      >
                        <span>{qIndex + 1 < queue.length ? 'Next' : 'View Result'}</span>
                        <ArrowRight size={18} strokeWidth={2.5} aria-hidden="true" />
                      </button>
                    </div>
                  </>
                )}
              </section>
            </section>
          </main>
        )}

        {/* ==================== RESULT SCREEN ==================== */}
        {view === 'classic' && phase === 'result' && selectedPlayer && (
          <main className="arena-wrap">
            <div className={`result-banner ${survived ? 'survived' : 'trapped'}`}>
              <span className="badge badge-yellow" style={{ alignSelf: 'flex-start' }}>
                CASE REPORT // {selectedPlayer.displayName}
              </span>
              <h2 className="result-title">
                {survived ? 'YOU SURVIVED!' : 'SCAMMED!'}
              </h2>
              <p style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>
                {survived
                  ? 'Your Trust Shield held strong and you protected your UPI balance.'
                  : 'Your balance or shield ran out—review the red flags and try again.'}
              </p>
            </div>

            <div className="result-stats">
              <div className="result-stat-card">
                <span className="hud-label">TRUST SHIELD</span>
                <span className="hud-value">{shield}/100</span>
              </div>
              <div className="result-stat-card">
                <span className="hud-label">BALANCE LEFT</span>
                <span className="hud-value">{formatINR(balance)}</span>
              </div>
              <div className="result-stat-card">
                <span className="hud-label">TOTAL XP</span>
                <span className="hud-value">{xp}</span>
              </div>
              <div className="result-stat-card">
                <span className="hud-label">BEST STREAK</span>
                <span className="hud-value">{bestStreak}x</span>
              </div>
            </div>

            {kamzoriReport?.kamzori && KAMZORI_LABELS[kamzoriReport.kamzori] && (
              <div className="kamzori-box">
                <h3>Watch Out: {KAMZORI_LABELS[kamzoriReport.kamzori].title}</h3>
                <p>{KAMZORI_LABELS[kamzoriReport.kamzori].tip}</p>
              </div>
            )}

            <section className="stage-card" aria-label="Round recap">
              <h3 className="stage-title" style={{ fontSize: 24 }}>ROUND RECAP</h3>
              <div className="history-list">
                {history.map((item, idx) => (
                  <div key={`${item.id}-${idx}`} className="history-row">
                    <span>
                      <strong>{item.sender}</strong>
                    </span>
                    <span className={item.correct ? 'text-safe' : 'text-danger'} style={{ fontWeight: 700 }}>
                      {item.correct ? 'SAFE CALL' : 'MISSED'} ({item.note})
                    </span>
                  </div>
                ))}
              </div>

              <div className="two-col-actions">
                <button
                  type="button"
                  className="brutal-btn btn-primary"
                  onClick={() => startPlayer(selectedPlayer)}
                >
                  <RotateCcw size={18} aria-hidden="true" />
                  <span>Play Again</span>
                </button>
                <button
                  type="button"
                  className="brutal-btn btn-surface"
                  onClick={scrollToPlayers}
                >
                  <Users size={18} aria-hidden="true" />
                  <span>Pick Player</span>
                </button>
              </div>
            </section>

            <LeaderboardPanel rows={leaderboard} isSample={leaderboardIsSample} />

            <ScamChatBox
              scenario={{
                senderName: selectedPlayer.name,
                category: selectedPlayer.id,
                triggerType: kamzoriReport?.kamzori || 'urgency',
                messageText: queue[0]?.prompt || 'Urgent KYC verification required.',
              }}
            />
          </main>
        )}
      </div>

      {/* 4. Short black footer */}
      <footer className="site-footer">
        <div className="footer-inner">
          <p>
            {isHindi
              ? 'शैक्षिक खेल। सभी संदेश काल्पनिक हैं। आपातकाल: 1930 / cybercrime.gov.in'
              : 'Educational game. All messages are fictional. Helpline: 1930 / cybercrime.gov.in'}
          </p>
          <span className="footer-tag">SAJAG AI // BHARAT CYBER VACCINE</span>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  const activeSiteId = getActiveSiteId();
  const [progress, setProgress] = useState(() => getProgress());
  const [language, setLanguage] = useState(() => readSavedLanguage(getProgress().language));
  const [leaderboard, setLeaderboard] = useState([]);
  const [leaderboardIsSample, setLeaderboardIsSample] = useState(true);

  useEffect(() => {
    if (activeSiteId === 'trapops' && typeof document !== 'undefined') {
      document.title = 'TrapOps';
    }
  }, [activeSiteId]);

  useEffect(() => {
    let cancelled = false;
    fetchLeaderboard().then((rows) => {
      if (!cancelled && Array.isArray(rows)) {
        setLeaderboard(rows);
        setLeaderboardIsSample(Boolean(rows?.isSample));
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  function syncLanguage(nextLang) {
    if (nextLang !== 'en' && nextLang !== 'hi') return;
    setLanguage(nextLang);
    writeSavedLanguage(nextLang);
    setProgress(saveProgressLanguage(nextLang));
  }

  function toggleLanguage() {
    syncLanguage(language === 'en' ? 'hi' : 'en');
  }

  function handleLeaderboardChange(rows, isSample) {
    setLeaderboard(Array.isArray(rows) ? rows : []);
    setLeaderboardIsSample(Boolean(isSample));
  }

  function handleLabComplete(toolId, result = {}) {
    const track = toolId === 'upi' || toolId === 'apk' ? 'youth' : progress.activeTrack || 'youth';
    const rawScoreDelta = Number(result?.scoreDelta);
    const derivedScore = Number.isFinite(rawScoreDelta)
      ? rawScoreDelta
      : Math.max(0, Number(result?.score) || 0) * 10;
    const updated = recordRoundResult({
      track,
      level: toolId === 'apk' ? 3 : 2,
      passed: Boolean(result?.passed),
      scoreDelta: derivedScore,
      moneySaved: Math.max(0, Number(result?.moneySaved) || 0),
      scenarioIds: [`lab-${toolId}`],
    });
    setProgress(updated);
  }

  if (activeSiteId === 'mother') {
    return (
      <MotherSite
        language={language}
        onToggleLanguage={toggleLanguage}
      />
    );
  }

  if (activeSiteId === 'trapops') {
    return (
      <TrapOpsApp
        language={language}
        onToggleLanguage={toggleLanguage}
        progress={progress}
        onProgressChange={setProgress}
        leaderboard={leaderboard}
        leaderboardIsSample={leaderboardIsSample}
        onLeaderboardChange={handleLeaderboardChange}
      />
    );
  }

  const activeSite = getSubSiteById(activeSiteId);
  const goToMother = () => {
    const href = buildSiteLink(MOTHER_SITE, { lang: language });
    if (typeof window !== 'undefined') {
      window.location.assign(href);
    }
  };

  function renderSubSite() {
    switch (activeSiteId) {
      case 'trapops':
        return (
          <TrapOpsApp
            language={language}
            onToggleLanguage={toggleLanguage}
            progress={progress}
            onProgressChange={setProgress}
            leaderboard={leaderboard}
            leaderboardIsSample={leaderboardIsSample}
            onLeaderboardChange={handleLeaderboardChange}
          />
        );
      case 'upi':
        return (
          <UpiSandbox
            language={language}
            onComplete={(result) => handleLabComplete('upi', result)}
            onBack={goToMother}
          />
        );
      case 'apk':
        return (
          <ApkTrapLab
            language={language}
            onComplete={(result) => handleLabComplete('apk', result)}
            onBack={goToMother}
          />
        );
      case 'xray':
        return <ScamXRay language={language} onBack={goToMother} />;
      case 'portal':
        return <PortalVerifier language={language} onBack={goToMother} />;
      case 'emergency':
        return <EmergencyKit language={language} onBack={goToMother} />;
      case 'family':
        return <FamilyShield language={language} onBack={goToMother} />;
      case 'radar':
        return (
          <GovRadar
            language={language}
            progress={progress}
            leaderboard={leaderboard}
            onBack={goToMother}
          />
        );
      default:
        return (
          <MotherSite
            language={language}
            onToggleLanguage={toggleLanguage}
          />
        );
    }
  }

  return (
    <SubSiteShell
      site={activeSite}
      language={language}
      onToggleLanguage={toggleLanguage}
      onSyncLanguage={syncLanguage}
    >
      {renderSubSite()}
    </SubSiteShell>
  );
}
