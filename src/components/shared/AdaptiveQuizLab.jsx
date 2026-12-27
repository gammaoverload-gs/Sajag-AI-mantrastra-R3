import { useEffect, useMemo, useRef, useState } from 'react'
import { getLanguageMeta, getStrings, normalizeLanguage } from '../../lib/i18n.js'
import { recordCrossSiteEvent } from '../../lib/sajagSync.js'
import {
  DIFFICULTY_TIERS,
  QUESTION_COUNT_PRESETS,
  ROUND_TO_DIFFICULTY,
  clampQuestionCount,
  generateAdaptiveQuiz,
  getTimerForDifficulty,
} from '../../questionAI.js'
import { getSiteProgress, recordSiteRound } from '../../services/progress.js'

const ROUND_NUMBERS = [1, 2, 3, 4]
const OPTION_LETTERS = ['A', 'B', 'C', 'D']

function resolveActiveUser() {
  if (typeof window !== 'undefined') {
    try {
      const userParam = (new URLSearchParams(window.location.search).get('user') || '').trim()
      if (userParam && userParam.toLowerCase() !== 'guest') {
        return { userId: userParam, isGuest: false }
      }
    } catch {
      // ignore malformed URL
    }
  }
  try {
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem('sajag_session')
      if (raw) {
        const parsed = JSON.parse(raw)
        if (parsed && !parsed.isGuest && typeof parsed.handle === 'string' && parsed.handle.trim()) {
          return { userId: parsed.handle.trim(), isGuest: false }
        }
      }
    }
  } catch {
    // ignore storage errors
  }
  return { userId: 'guest', isGuest: true }
}

export default function AdaptiveQuizLab({ siteContext = 'trapops', language = 'en' }) {
  const safeLang = normalizeLanguage(language)
  const ui = getStrings(safeLang)
  const langMeta = getLanguageMeta(safeLang)
  const activeUser = useMemo(() => resolveActiveUser(), [])

  const [siteProg, setSiteProg] = useState(() =>
    getSiteProgress({ userId: activeUser.userId, isGuest: activeUser.isGuest, siteId: siteContext }),
  )
  const [selectedRound, setSelectedRound] = useState(1)
  const [questionCount, setQuestionCount] = useState(5)
  const [stage, setStage] = useState('setup') // setup | loading | playing | summary
  const [quizSource, setQuizSource] = useState('fallback')
  const [questions, setQuestions] = useState([])
  const [qIndex, setQIndex] = useState(0)
  const [timeLeft, setTimeLeft] = useState(15)
  const [pickedIndex, setPickedIndex] = useState(null) // number | 'timeout' | null
  const [showHint, setShowHint] = useState(false)
  const [score, setScore] = useState(0)
  const [roundResult, setRoundResult] = useState(null)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [audioNotice, setAudioNotice] = useState('')
  const guestSeenRef = useRef([])
  const reqIdRef = useRef(0)

  const stopSpeech = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel()
      } catch {
        // ignore cancel errors
      }
    }
    setIsSpeaking(false)
  }

  useEffect(() => {
    return () => {
      reqIdRef.current += 1
      stopSpeech()
    }
  }, [])

  // Countdown timer enforcing exact 15/20/25/30s per difficulty
  useEffect(() => {
    if (stage !== 'playing' || pickedIndex !== null) return
    if (timeLeft <= 0) {
      setPickedIndex('timeout')
      return
    }
    const id = window.setTimeout(() => setTimeLeft((t) => Math.max(0, t - 1)), 1000)
    return () => window.clearTimeout(id)
  }, [stage, pickedIndex, timeLeft])

  const currentQuestion = questions[qIndex] || null
  const activeDifficulty = ROUND_TO_DIFFICULTY[selectedRound] || 'easy'
  const roundTimer = getTimerForDifficulty(selectedRound)
  const pctTimer = roundTimer > 0 ? Math.max(0, Math.min(100, (timeLeft / roundTimer) * 100)) : 0
  const isUrgent = stage === 'playing' && pickedIndex === null && timeLeft <= 5

  async function startRound(roundNum = selectedRound) {
    stopSpeech()
    setAudioNotice('')
    const safeRound = ROUND_NUMBERS.includes(roundNum) ? roundNum : 1
    setSelectedRound(safeRound)
    const difficulty = ROUND_TO_DIFFICULTY[safeRound] || 'easy'
    const timerSecs = getTimerForDifficulty(safeRound)
    const myReq = ++reqIdRef.current
    setStage('loading')

    const excludeIds = activeUser.isGuest
      ? guestSeenRef.current
      : siteProg.seenQuestionIds

    const result = await generateAdaptiveQuiz({
      siteContext,
      difficulty,
      questionCount,
      language: safeLang,
      excludeIds,
    })

    if (reqIdRef.current !== myReq) return
    setQuizSource(result.source)
    setQuestions(result.questions)
    setQIndex(0)
    setScore(0)
    setPickedIndex(null)
    setShowHint(false)
    setRoundResult(null)
    setTimeLeft(timerSecs)
    setStage('playing')
  }

  function handleAnswer(idx) {
    if (pickedIndex !== null || !currentQuestion) return
    stopSpeech()
    setPickedIndex(idx)
    if (idx === currentQuestion.correctIndex) {
      setScore((prev) => prev + 1)
    }
  }

  function handleNext() {
    stopSpeech()
    setAudioNotice('')
    if (qIndex + 1 >= questions.length) {
      const seenIds = questions.map((q) => q.id)
      if (activeUser.isGuest) {
        guestSeenRef.current = Array.from(new Set([...guestSeenRef.current, ...seenIds])).slice(-100)
      }
      const nextProg = recordSiteRound({
        userId: activeUser.userId,
        isGuest: activeUser.isGuest,
        siteId: siteContext,
        round: selectedRound,
        score,
        total: questions.length,
        seenQuestionIds: seenIds,
      })
      setSiteProg(nextProg)
      setRoundResult(nextProg)
      setStage('summary')
      recordCrossSiteEvent({
        siteId: siteContext,
        xpDelta: score * 20 + (nextProg.lastRoundPassed ? 40 : 0),
        completedMission: nextProg.lastRoundPassed ? `${siteContext}-round-${selectedRound}` : '',
      })
    } else {
      setQIndex((prev) => prev + 1)
      setPickedIndex(null)
      setShowHint(false)
      setTimeLeft(roundTimer)
    }
  }

  function handleReadAloud(text) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setAudioNotice(ui.audioUnavailable)
      return
    }
    if (isSpeaking) {
      stopSpeech()
      return
    }
    setAudioNotice('')
    try {
      window.speechSynthesis.cancel()
      const u = new SpeechSynthesisUtterance(text)
      u.lang = langMeta.locale || 'en-IN'
      u.rate = 0.94
      u.onend = () => setIsSpeaking(false)
      u.onerror = () => setIsSpeaking(false)
      setIsSpeaking(true)
      window.speechSynthesis.speak(u)
    } catch {
      setIsSpeaking(false)
      setAudioNotice(ui.audioUnavailable)
    }
  }

  const cardStyle = {
    background: '#FFFFFF',
    border: '3px solid #111111',
    boxShadow: '6px 6px 0 #111111',
    padding: '18px',
    maxWidth: '920px',
    margin: '0 auto',
    boxSizing: 'border-box',
    width: '100%',
  }

  return (
    <section aria-label={ui.adaptiveQuizTab} style={cardStyle}>
      {/* Top Status Strip */}
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
          <h3 style={{ margin: 0, fontFamily: "var(--font-display, 'Barlow Condensed', sans-serif)", fontSize: '26px', textTransform: 'uppercase' }}>
            {ui.adaptiveQuizTab}
          </h3>
          <span
            style={{
              fontSize: '10px',
              fontWeight: 700,
              padding: '3px 8px',
              border: '2px solid #111111',
              background: activeUser.isGuest ? '#FACC15' : '#DCFCE7',
              color: activeUser.isGuest ? '#111111' : '#14532D',
              textTransform: 'uppercase',
            }}
          >
            {activeUser.isGuest ? ui.guestBadge : `${ui.savedUserPrefix}: ${activeUser.userId}`}
          </span>
        </div>
        {stage !== 'setup' && (
          <span
            style={{
              fontSize: '10px',
              fontWeight: 700,
              padding: '3px 8px',
              border: '2px solid #111111',
              background: quizSource === 'groq' ? '#DCFCE7' : '#F5F2E8',
              color: quizSource === 'groq' ? '#14532D' : '#111111',
              textTransform: 'uppercase',
            }}
          >
            {stage === 'loading' ? ui.aiGenerating : quizSource === 'groq' ? ui.aiLiveBadge : ui.fallbackBadge}
          </span>
        )}
      </div>

      {/* SETUP STAGE */}
      {stage === 'setup' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* 4 Round Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '10px' }}>
            {ROUND_NUMBERS.map((rNum) => {
              const diffKey = ROUND_TO_DIFFICULTY[rNum]
              const tier = DIFFICULTY_TIERS[diffKey]
              const unlocked = rNum <= siteProg.unlockedRound
              const selected = selectedRound === rNum
              const done = rNum <= siteProg.highestCompletedRound
              return (
                <button
                  key={rNum}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => setSelectedRound(rNum)}
                  style={{
                    minHeight: '76px',
                    padding: '10px',
                    border: '2px solid #111111',
                    borderRadius: 0,
                    boxShadow: selected ? '4px 4px 0 #111111' : '2px 2px 0 #111111',
                    background: !unlocked ? '#E5E7EB' : selected ? '#FACC15' : done ? '#DCFCE7' : '#FAF7F0',
                    color: '#111111',
                    textAlign: 'left',
                    cursor: unlocked ? 'pointer' : 'not-allowed',
                    fontFamily: 'inherit',
                  }}
                >
                  <div style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>
                    {ui.roundLabel} {rNum} {done ? '✓' : !unlocked ? `🔒 ${ui.lockedLabel}` : ''}
                  </div>
                  <div style={{ fontFamily: "var(--font-display, 'Barlow Condensed', sans-serif)", fontSize: '22px', fontWeight: 800, textTransform: 'uppercase', lineHeight: 1.1 }}>
                    {ui[diffKey]}
                  </div>
                  <div style={{ fontSize: '11px', fontWeight: 700, color: '#374151' }}>
                    ⏱ {tier.timerSeconds}{ui.secondsShort}
                  </div>
                </button>
              )
            })}
          </div>

          {/* Question Count Presets + Custom Stepper */}
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '10px', background: '#FAF7F0', border: '2px solid #111111', padding: '12px' }}>
            <span style={{ fontSize: '12px', fontWeight: 700, textTransform: 'uppercase' }}>
              {ui.questionCountLabel}:
            </span>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '6px' }}>
              {QUESTION_COUNT_PRESETS.map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setQuestionCount(n)}
                  style={{
                    minWidth: '44px',
                    minHeight: '44px',
                    border: '2px solid #111111',
                    background: questionCount === n ? '#111111' : '#FFFFFF',
                    color: questionCount === n ? '#FFFFFF' : '#111111',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {n}
                </button>
              ))}
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', marginLeft: '4px' }}>
                <button
                  type="button"
                  aria-label="Decrease question count"
                  onClick={() => setQuestionCount((c) => clampQuestionCount(c - 1))}
                  style={{ minWidth: '44px', minHeight: '44px', border: '2px solid #111111', background: '#FFFFFF', fontWeight: 700, cursor: 'pointer' }}
                >
                  −
                </button>
                <span style={{ minWidth: '34px', textAlign: 'center', fontWeight: 700, fontSize: '13px' }}>{questionCount}</span>
                <button
                  type="button"
                  aria-label="Increase question count"
                  onClick={() => setQuestionCount((c) => clampQuestionCount(c + 1))}
                  style={{ minWidth: '44px', minHeight: '44px', border: '2px solid #111111', background: '#FFFFFF', fontWeight: 700, cursor: 'pointer' }}
                >
                  +
                </button>
              </div>
            </div>
          </div>

          <p style={{ margin: 0, fontSize: '12px', fontWeight: 700, color: '#374151' }}>
            {ui.passThresholdNote}
          </p>

          <button
            type="button"
            className="brutal-btn btn-primary"
            onClick={() => startRound(selectedRound)}
            style={{ minHeight: '48px', width: '100%' }}
          >
            {ui.startRound} {selectedRound} ({ui[activeDifficulty]} • {roundTimer}{ui.secondsShort})
          </button>
        </div>
      )}

      {/* LOADING STAGE */}
      {stage === 'loading' && (
        <div style={{ padding: '28px 16px', textAlign: 'center', border: '2px solid #111111', background: '#FACC15', fontWeight: 700, fontSize: '14px' }}>
          ⚡ {ui.aiGenerating}
        </div>
      )}

      {/* PLAYING STAGE */}
      {stage === 'playing' && currentQuestion && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '12px', fontWeight: 700, textTransform: 'uppercase' }}>
              {ui.roundLabel} {selectedRound} ({ui[activeDifficulty]}) • {ui.questionOf} {qIndex + 1}/{questions.length}
            </span>
            <span
              aria-live={isUrgent ? 'assertive' : 'off'}
              style={{
                padding: '4px 10px',
                border: '2px solid #111111',
                background: isUrgent ? '#DC2626' : '#FACC15',
                color: isUrgent ? '#FFFFFF' : '#111111',
                fontWeight: 700,
                fontSize: '13px',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              ⏱ {timeLeft}{ui.secondsShort}{isUrgent ? ` • ${ui.hurryLabel}` : ''}
            </span>
          </div>

          {/* Timer Bar */}
          <div aria-hidden="true" style={{ width: '100%', height: '12px', border: '2px solid #111111', background: '#F5F2E8', overflow: 'hidden' }}>
            <div
              style={{
                width: `${pctTimer}%`,
                height: '100%',
                background: isUrgent ? '#DC2626' : timeLeft <= roundTimer * 0.5 ? '#FACC15' : '#15803D',
                transition: 'width 250ms linear',
              }}
            />
          </div>

          {/* Scenario Box */}
          <div style={{ border: '2px solid #111111', background: '#FAF7F0', padding: '14px', fontSize: '14px', fontWeight: 700, lineHeight: 1.55 }}>
            {currentQuestion.scenario}
          </div>

          {/* Accessibility helpers: Hint + Read Aloud */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            <button
              type="button"
              className="brutal-btn btn-surface"
              onClick={() => setShowHint((h) => !h)}
              style={{ minHeight: '44px', padding: '8px 12px', fontSize: '12px' }}
            >
              💡 {ui.needHint}
            </button>
            <button
              type="button"
              className="brutal-btn btn-surface"
              onClick={() =>
                handleReadAloud(
                  pickedIndex !== null
                    ? `${currentQuestion.explanation}`
                    : `${currentQuestion.scenario}`,
                )
              }
              style={{ minHeight: '44px', padding: '8px 12px', fontSize: '12px' }}
            >
              {isSpeaking ? `⏹ ${ui.stopAudio}` : `🔊 ${ui.readAloud}`}
            </button>
          </div>

          {audioNotice && (
            <div role="status" style={{ fontSize: '11px', fontWeight: 700, background: '#F5F2E8', border: '2px solid #111111', padding: '6px 10px' }}>
              {audioNotice}
            </div>
          )}

          {showHint && pickedIndex === null && (
            <div style={{ border: '2px solid #111111', background: '#FACC15', color: '#111111', padding: '10px 12px', fontSize: '12.5px', fontWeight: 700 }}>
              {ui.hintPrefix}: {currentQuestion.hint}
            </div>
          )}

          {/* 4 Large MCQ Option Tap Targets */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '10px' }}>
            {currentQuestion.options.map((opt, idx) => {
              const isPicked = pickedIndex === idx
              const isRight = idx === currentQuestion.correctIndex
              let bg = '#FFFFFF'
              let color = '#111111'
              if (pickedIndex !== null) {
                if (isRight) {
                  bg = '#DCFCE7'
                  color = '#14532D'
                } else if (isPicked && !isRight) {
                  bg = '#FEE2E2'
                  color = '#7F1D1D'
                }
              }
              return (
                <button
                  key={`${currentQuestion.id}-${idx}`}
                  type="button"
                  disabled={pickedIndex !== null}
                  onClick={() => handleAnswer(idx)}
                  style={{
                    minHeight: '48px',
                    padding: '12px 14px',
                    border: '2px solid #111111',
                    borderRadius: 0,
                    boxShadow: '3px 3px 0 #111111',
                    background: bg,
                    color,
                    textAlign: 'left',
                    fontFamily: 'inherit',
                    fontSize: '13px',
                    fontWeight: 700,
                    cursor: pickedIndex === null ? 'pointer' : 'default',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '10px',
                    lineHeight: 1.45,
                  }}
                >
                  <span style={{ background: '#111111', color: '#FFFFFF', padding: '2px 7px', fontSize: '11px', flexShrink: 0 }}>
                    {OPTION_LETTERS[idx]}
                  </span>
                  <span>{opt}</span>
                </button>
              )
            })}
          </div>

          {/* Post-Answer Lesson Card */}
          {pickedIndex !== null && (
            <div
              role="status"
              style={{
                border: '2px solid #111111',
                background: pickedIndex === currentQuestion.correctIndex ? '#DCFCE7' : '#FEE2E2',
                color: pickedIndex === currentQuestion.correctIndex ? '#14532D' : '#7F1D1D',
                padding: '14px',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
              }}
            >
              <strong style={{ fontSize: '14px', textTransform: 'uppercase' }}>
                {pickedIndex === 'timeout'
                  ? ui.timeoutLabel
                  : pickedIndex === currentQuestion.correctIndex
                    ? ui.correctLabel
                    : ui.incorrectLabel}
              </strong>
              <div style={{ fontSize: '12.5px', lineHeight: 1.5, color: '#111111', fontWeight: 700 }}>
                <span style={{ textTransform: 'uppercase', marginRight: '6px' }}>{ui.whySafeScam}:</span>
                {currentQuestion.explanation}
              </div>
              <button
                type="button"
                className="brutal-btn btn-primary"
                onClick={handleNext}
                style={{ minHeight: '46px', alignSelf: 'flex-start', marginTop: '4px' }}
              >
                {qIndex + 1 >= questions.length ? ui.completeRound : `${ui.questionOf} ${qIndex + 2} →`}
              </button>
            </div>
          )}
        </div>
      )}

      {/* SUMMARY STAGE */}
      {stage === 'summary' && roundResult && (
        <div
          style={{
            border: '2px solid #111111',
            background: roundResult.lastRoundPassed ? '#DCFCE7' : '#FACC15',
            color: '#111111',
            padding: '20px',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '10px',
          }}
        >
          <div style={{ fontFamily: "var(--font-display, 'Barlow Condensed', sans-serif)", fontSize: '36px', fontWeight: 800, textTransform: 'uppercase' }}>
            {score} / {questions.length} ({roundResult.lastRoundPercent}%)
          </div>
          <p style={{ margin: 0, fontSize: '13px', fontWeight: 700 }}>
            {roundResult.lastRoundPassed ? ui.roundPassed : ui.roundRetry}
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '10px', marginTop: '6px' }}>
            {roundResult.lastRoundPassed && selectedRound < 4 && (
              <button
                type="button"
                className="brutal-btn btn-primary"
                onClick={() => startRound(selectedRound + 1)}
                style={{ minHeight: '46px' }}
              >
                {ui.nextRound} ({selectedRound + 1}) →
              </button>
            )}
            <button
              type="button"
              className="brutal-btn btn-surface"
              onClick={() => startRound(selectedRound)}
              style={{ minHeight: '46px' }}
            >
              {ui.retryRound}
            </button>
            <button
              type="button"
              className="brutal-btn btn-surface"
              onClick={() => setStage('setup')}
              style={{ minHeight: '46px' }}
            >
              {ui.roundLabel} 1–4
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
