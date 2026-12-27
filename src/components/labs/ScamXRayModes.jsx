import { useEffect, useRef, useState } from 'react'
import { recordCrossSiteEvent } from '../../lib/sajagSync.js'

const TRIAGE_ITEMS = [
  {
    id: 't1',
    isScam: true,
    sender: '+00 00000 00000',
    text: 'Your ITR refund of ₹14,200 is pending! Verify OTP at itr-claim.example today.',
    why: 'Fake non-.gov.in domain + OTP request.',
  },
  {
    id: 't2',
    isScam: false,
    sender: 'no-reply@incometax.gov.in',
    text: 'AY 2026-27 return processed under Sec 143(1). No OTP or click needed. Check on incometax.gov.in.',
    why: 'Genuine .gov.in domain, zero urgency, zero OTP/link.',
  },
  {
    id: 't3',
    isScam: true,
    sender: 'RTI-FAST',
    text: 'File Central RTI in 2 min on rti-express.example for ₹500 fee!',
    why: 'Official Central RTI fee is only ₹10 on rtionline.gov.in.',
  },
  {
    id: 't4',
    isScam: false,
    sender: 'VM-MYBANK',
    text: 'Rs 320.00 debited from a/c **8821 to METRO RAIL. No link. Report unauthorized via bank app/1930.',
    why: 'Standard masked bank alert with zero clickable link.',
  },
  {
    id: 't5',
    isScam: true,
    sender: 'CBI-CELL',
    text: 'Illegal parcel seized! Stay on video call — you are under Digital Arrest.',
    why: 'Police/CBI never conduct Digital Arrests over video call.',
  },
]

export function XRaySpeedTriage({ language = 'en' }) {
  const isHindi = language === 'hi'
  const [started, setStarted] = useState(false)
  const [timeLeft, setTimeLeft] = useState(45)
  const [idx, setIdx] = useState(0)
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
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
        recordCrossSiteEvent({ siteId: 'xray', xpDelta: score * 30, scamType: 'Fake ITR Refund', completedMission: 'xray-triage-45s' })
      }
      return
    }
    const id = window.setTimeout(() => setTimeLeft((t) => Math.max(0, t - 1)), 1000)
    return () => window.clearTimeout(id)
  }, [started, finished, timeLeft, score])

  const current = TRIAGE_ITEMS[idx]

  function start() {
    if (advanceTimerRef.current) {
      window.clearTimeout(advanceTimerRef.current)
      advanceTimerRef.current = null
    }
    recordedRef.current = false
    setStarted(true)
    setTimeLeft(45)
    setIdx(0)
    setScore(0)
    setStreak(0)
    setFeedback(null)
    setFinished(false)
  }

  function judge(isPhish) {
    if (feedback || finished) return
    const correct = isPhish === current.isScam
    const nextScore = correct ? score + 1 : score
    const nextStreak = correct ? streak + 1 : 0
    setScore(nextScore)
    setStreak(nextStreak)
    setFeedback({ correct, text: current.why })
    if (advanceTimerRef.current) window.clearTimeout(advanceTimerRef.current)
    advanceTimerRef.current = window.setTimeout(() => {
      advanceTimerRef.current = null
      if (idx + 1 >= TRIAGE_ITEMS.length) {
        setFinished(true)
        if (!recordedRef.current) {
          recordedRef.current = true
          recordCrossSiteEvent({
            siteId: 'xray',
            xpDelta: nextScore * 30 + nextStreak * 10,
            scamType: 'Fake ITR Refund',
            badge: nextScore === 5 ? 'xray-triage-pro' : '',
            completedMission: 'xray-triage-45s',
          })
        }
      } else {
        setIdx((i) => i + 1)
        setFeedback(null)
      }
    }, 900)
  }

  return (
    <div style={{ background: '#ffffff', border: '3px solid #111111', boxShadow: '6px 6px 0 #111111', padding: '18px', maxWidth: '1080px', margin: '0 auto', boxSizing: 'border-box' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '8px', alignItems: 'center' }}>
        <h3 style={{ margin: 0, fontFamily: "var(--font-display, 'Barlow Condensed', sans-serif)", fontSize: '26px', textTransform: 'uppercase' }}>
          {isHindi ? '45s स्पीड ट्रायएज' : '45s Speed Triage'}
        </h3>
        <div style={{ display: 'flex', gap: '6px' }}>
          <span className="badge badge-yellow">⏱ {timeLeft}s</span>
          <span className="badge badge-primary">{score}/5</span>
          <span className="badge badge-safe">{streak}x</span>
        </div>
      </div>

      {!started ? (
        <div style={{ marginTop: '12px' }}>
          <p style={{ margin: '0 0 12px', fontSize: '13px' }}>
            {isHindi
              ? '45 सेकंड में 5 भारतीय SMS/WhatsApp संदेशों को Phishing या Legit में छांटें।'
              : 'Triage 5 realistic Indian SMS/WhatsApp forwards (Phishing vs Legit) in 45 seconds with streak bonuses.'}
          </p>
          <button type="button" className="brutal-btn btn-primary" onClick={start}>
            {isHindi ? 'ट्रायएज शुरू करें' : 'Start 45s Triage'}
          </button>
        </div>
      ) : finished ? (
        <div style={{ marginTop: '14px', padding: '18px', border: '3px solid #111111', background: '#dcfce7', textAlign: 'center' }}>
          <div style={{ fontSize: '36px', fontWeight: 800, fontFamily: "var(--font-display, 'Barlow Condensed', sans-serif)" }}>
            {score}/5
          </div>
          <p style={{ margin: '6px 0 12px', fontSize: '13px', fontWeight: 700 }}>+{score * 30} XP synced to SAJAG AI!</p>
          <button type="button" className="brutal-btn btn-primary" onClick={start}>
            {isHindi ? 'फिर से खेलें' : 'Play Again'}
          </button>
        </div>
      ) : (
        <div style={{ marginTop: '14px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ border: '3px solid #111111', background: '#f2ede0', padding: '14px' }}>
            <div style={{ fontSize: '11px', fontWeight: 700, marginBottom: '6px' }}>{current.sender}</div>
            <p style={{ margin: 0, fontSize: '14px', fontWeight: 700, lineHeight: 1.5, wordBreak: 'break-word' }}>{current.text}</p>
          </div>
          {feedback && (
            <div style={{ border: '3px solid #111111', padding: '10px 12px', fontSize: '13px', fontWeight: 700, background: feedback.correct ? '#dcfce7' : '#fee2e2' }}>
              {feedback.correct ? '✓ ' : '✕ '}
              {feedback.text}
            </div>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '10px' }}>
            <button type="button" className="brutal-btn btn-danger" disabled={Boolean(feedback)} onClick={() => judge(true)}>
              {isHindi ? 'फिशिंग / ठगी' : 'Phishing'}
            </button>
            <button type="button" className="brutal-btn btn-safe" disabled={Boolean(feedback)} onClick={() => judge(false)}>
              {isHindi ? 'सही / सुरक्षित' : 'Legit / Safe'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function wrapCanvasText(ctx, text, maxWidth) {
  const words = String(text || '').split(/\s+/)
  const lines = []
  let line = ''
  for (const word of words) {
    const test = line ? `${line} ${word}` : word
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line)
      line = word
    } else {
      line = test
    }
  }
  if (line) lines.push(line)
  return lines
}

export function downloadWhatsAppWarningCard({ report, label = 'Download Warning Card (PNG)' }) {
  if (!report || typeof document === 'undefined') return
  const canvas = document.createElement('canvas')
  canvas.width = 1080
  canvas.height = 1080
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  // Light Neo-Brutalist card background
  ctx.fillStyle = '#FAF7F0'
  ctx.fillRect(0, 0, 1080, 1080)

  ctx.strokeStyle = report.riskScore >= 80 ? '#DC2626' : '#111111'
  ctx.lineWidth = 20
  ctx.strokeRect(36, 36, 1008, 1008)

  // Alert banner
  ctx.fillStyle = report.riskScore >= 80 ? '#DC2626' : '#FACC15'
  ctx.fillRect(72, 72, 936, 118)
  ctx.strokeStyle = '#111111'
  ctx.lineWidth = 6
  ctx.strokeRect(72, 72, 936, 118)
  ctx.fillStyle = report.riskScore >= 80 ? '#FFFFFF' : '#111111'
  ctx.font = 'bold 48px sans-serif'
  ctx.fillText('SAJAG AI • FAMILY SCAM ALERT', 110, 148)

  // Risk score + pillar
  ctx.fillStyle = '#1D4ED8'
  ctx.font = 'bold 34px monospace'
  ctx.fillText(`RISK SCORE: ${report.riskScore}/100  |  ${report.pillar}`, 96, 268)

  // Sanitized message box
  ctx.fillStyle = '#FFFFFF'
  ctx.fillRect(88, 312, 904, 340)
  ctx.strokeStyle = '#111111'
  ctx.lineWidth = 5
  ctx.strokeRect(88, 312, 904, 340)
  ctx.fillStyle = '#111111'
  ctx.font = 'bold 28px monospace'
  const msgLines = wrapCanvasText(ctx, report.sanitizedText || '', 840).slice(0, 7)
  msgLines.forEach((line, i) => ctx.fillText(line, 120, 376 + i * 42))

  // Rule (high-contrast #111111 ink on light paper)
  ctx.fillStyle = '#111111'
  ctx.font = 'bold 30px sans-serif'
  const ruleLines = wrapCanvasText(
    ctx,
    `OFFICIAL RULE: ${report.officialRule || 'Verify unexpected links, fees, or OTP requests independently.'}`,
    880,
  ).slice(0, 4)
  ruleLines.forEach((line, i) => ctx.fillText(line, 96, 728 + i * 42))

  // Footer helpline (#15803D + #FFFFFF = 5.02:1 contrast)
  ctx.fillStyle = '#15803D'
  ctx.fillRect(72, 900, 936, 108)
  ctx.strokeStyle = '#111111'
  ctx.lineWidth = 6
  ctx.strokeRect(72, 900, 936, 108)
  ctx.fillStyle = '#FFFFFF'
  ctx.font = 'bold 34px sans-serif'
  ctx.fillText('CALL 1930  •  cybercrime.gov.in  •  Sanchar Saathi', 118, 966)

  const link = document.createElement('a')
  link.download = `sajag-warning-card-${Date.now()}.png`
  link.href = canvas.toDataURL('image/png')
  link.click()
  return label
}
