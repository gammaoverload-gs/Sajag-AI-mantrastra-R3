import { useEffect, useRef, useState } from 'react'
import { recordCrossSiteEvent } from '../../lib/sajagSync.js'

const WAVES = [
  {
    id: 'w1',
    title: 'Pension & Jeevan Pramaan OTP Call Surge',
    target: 'senior',
    channel: 'Hindi Voice Calls + Bank SMS',
  },
  {
    id: 'w2',
    title: 'Telegram YouTube-Like Prepaid Task Surge',
    target: 'youth',
    channel: 'Campus Reels & Hostel WhatsApp Alerts',
  },
  {
    id: 'w3',
    title: 'Fake ITR Refund & ₹500 RTI Lookalike Surge',
    target: 'civic',
    channel: 'Taxpayer Email & .gov.in Banner Notice',
  },
  {
    id: 'w4',
    title: 'Fake Digital Arrest Video Call Surge',
    target: 'senior',
    channel: '1930 Voice Advisory & Family Safe-Word Pact',
  },
]

const DEMOGRAPHICS = [
  { id: 'senior', label: 'Senior Citizens (60+)' },
  { id: 'youth', label: 'Students & Youth' },
  { id: 'civic', label: 'Shopkeepers & Taxpayers' },
]

export function WaveDispatcherDrill({ language = 'en' }) {
  const isHindi = language === 'hi'
  const [started, setStarted] = useState(false)
  const [timeLeft, setTimeLeft] = useState(60)
  const [idx, setIdx] = useState(0)
  const [score, setScore] = useState(0)
  const [feedback, setFeedback] = useState(null)
  const [finished, setFinished] = useState(false)

  const advanceTimerRef = useRef(null)
  const recordedRef = useRef(false)

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current) window.clearTimeout(advanceTimerRef.current)
    }
  }, [])

  useEffect(() => {
    if (!started || finished) return
    if (timeLeft <= 0) {
      if (advanceTimerRef.current) {
        window.clearTimeout(advanceTimerRef.current)
        advanceTimerRef.current = null
      }
      setFinished(true)
      if (!recordedRef.current) {
        recordedRef.current = true
        recordCrossSiteEvent({ siteId: 'radar', xpDelta: score * 30, completedMission: 'wave-dispatcher-60s' })
      }
      return
    }
    const id = window.setTimeout(() => setTimeLeft((t) => Math.max(0, t - 1)), 1000)
    return () => window.clearTimeout(id)
  }, [started, finished, timeLeft, score])

  const current = WAVES[idx]

  function start() {
    if (advanceTimerRef.current) {
      window.clearTimeout(advanceTimerRef.current)
      advanceTimerRef.current = null
    }
    recordedRef.current = false
    setStarted(true)
    setTimeLeft(60)
    setIdx(0)
    setScore(0)
    setFeedback(null)
    setFinished(false)
  }

  function dispatch(demoId) {
    if (feedback || finished) return
    const correct = demoId === current.target
    const nextScore = correct ? score + 1 : score
    setScore(nextScore)
    setFeedback({ correct, text: `Priority channel: ${current.channel}` })
    if (advanceTimerRef.current) window.clearTimeout(advanceTimerRef.current)
    advanceTimerRef.current = window.setTimeout(() => {
      advanceTimerRef.current = null
      if (idx + 1 >= WAVES.length) {
        setFinished(true)
        if (!recordedRef.current) {
          recordedRef.current = true
          recordCrossSiteEvent({
            siteId: 'radar',
            xpDelta: nextScore * 30,
            badge: nextScore === WAVES.length ? 'cyber-commander' : '',
            completedMission: 'wave-dispatcher-60s',
          })
        }
      } else {
        setIdx((i) => i + 1)
        setFeedback(null)
      }
    }, 950)
  }

  return (
    <div style={{ background: '#ffffff', border: '3px solid #111111', boxShadow: '6px 6px 0 #111111', padding: '18px', boxSizing: 'border-box' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '8px', alignItems: 'center' }}>
        <h3 style={{ margin: 0, fontFamily: "var(--font-display, 'Barlow Condensed', sans-serif)", fontSize: '26px', textTransform: 'uppercase' }}>
          {isHindi ? '60s वेव डिस्पैचर कमांड ड्रिल' : '60s Wave Dispatcher Drill'}
        </h3>
        <div style={{ display: 'flex', gap: '6px' }}>
          <span className="badge badge-yellow">⏱ {timeLeft}s</span>
          <span className="badge badge-primary">{score}/{WAVES.length}</span>
        </div>
      </div>

      {!started ? (
        <div style={{ marginTop: '12px' }}>
          <p style={{ margin: '0 0 12px', fontSize: '13px' }}>
            {isHindi
              ? 'आने वाले स्कैम वेव को सबसे अधिक संवेदनशील नागरिक वर्ग से जोड़ें और सही चेतावनी भेजें।'
              : 'Match incoming scam waves to the most vulnerable Indian demographic and trigger the right advisory channel.'}
          </p>
          <button type="button" className="brutal-btn btn-primary" onClick={start}>Start Wave Dispatcher</button>
        </div>
      ) : finished ? (
        <div style={{ marginTop: '14px', padding: '18px', border: '3px solid #111111', background: '#dcfce7', textAlign: 'center' }}>
          <div style={{ fontSize: '36px', fontWeight: 800, fontFamily: "var(--font-display, 'Barlow Condensed', sans-serif)" }}>
            {score}/{WAVES.length}
          </div>
          <p style={{ margin: '6px 0 12px', fontSize: '13px', fontWeight: 700 }}>+{score * 30} XP synced to SAJAG AI!</p>
          <button type="button" className="brutal-btn btn-primary" onClick={start}>Play Again</button>
        </div>
      ) : (
        <div style={{ marginTop: '14px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ border: '3px solid #111111', background: '#f2ede0', padding: '14px', fontWeight: 700, fontSize: '15px' }}>
            🚨 {current.title}
          </div>
          {feedback && (
            <div style={{ border: '3px solid #111111', padding: '10px 12px', fontSize: '13px', fontWeight: 700, background: feedback.correct ? '#dcfce7' : '#fee2e2' }}>
              {feedback.correct ? '✓ ' : '✕ '}
              {feedback.text}
            </div>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '10px' }}>
            {DEMOGRAPHICS.map((demo) => (
              <button key={demo.id} type="button" disabled={Boolean(feedback)} className="brutal-btn btn-surface" onClick={() => dispatch(demo.id)} style={{ padding: '12px', fontSize: '12px' }}>
                {demo.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
