import { useEffect, useRef, useState } from 'react'
import { recordCrossSiteEvent } from '../../lib/sajagSync.js'

const STORY_NODES = [
  {
    scammer: '“This is CBI & Customs Mumbai. A FedEx parcel with drugs is in your name. You are under Digital Arrest — stay on video call!”',
    options: [
      { label: 'Ask for written FIR/summons via local police station & refuse video arrest', safe: true, note: 'Spot on! Indian law has NO "Digital Arrest" over video call.' },
      { label: 'Stay on Skype call and share Aadhaar copy to prove innocence', safe: false, note: 'Never stay isolated on a video call or share Aadhaar with unknown callers.' },
    ],
  },
  {
    scammer: '“Sir, if you cut the call, we will dispatch a warrant in 15 minutes. Move ₹50,000 into a Supreme Court verification account now.”',
    options: [
      { label: 'Hang up immediately, call a family member, and verify via 1930 / cybercrime.gov.in', safe: true, note: 'Perfect! Courts and police never hold "verification accounts".' },
      { label: 'Transfer ₹50,000 quickly so it is refunded after checking', safe: false, note: 'No government agency ever asks you to transfer money to prove innocence.' },
    ],
  },
  {
    scammer: '“Wait — call this senior officer number (+00 00000 00000) and keep your phone silent from your children.”',
    options: [
      { label: 'Block the number, break isolation, and report it on Sanchar Saathi (Chakshu)', safe: true, note: 'You defeated the full Digital Arrest script! +120 XP synced.' },
      { label: 'Keep it secret from family and dial the caller’s number', safe: false, note: 'Secrecy is the scammer’s #1 weapon — always involve family.' },
    ],
  },
]

export function DigitalArrestCounter({ language = 'en' }) {
  const isHindi = language === 'hi'
  const [step, setStep] = useState(0)
  const [score, setScore] = useState(0)
  const [feedback, setFeedback] = useState(null)
  const [done, setDone] = useState(false)
  const advanceTimerRef = useRef(null)

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current) window.clearTimeout(advanceTimerRef.current)
    }
  }, [])

  const node = STORY_NODES[step]

  function choose(opt) {
    if (feedback || done) return
    const nextScore = opt.safe ? score + 1 : score
    setScore(nextScore)
    setFeedback(opt)
    if (advanceTimerRef.current) window.clearTimeout(advanceTimerRef.current)
    advanceTimerRef.current = window.setTimeout(() => {
      advanceTimerRef.current = null
      if (step + 1 >= STORY_NODES.length) {
        setDone(true)
        recordCrossSiteEvent({
          siteId: 'family',
          xpDelta: nextScore * 40,
          weakSpot: nextScore < 3 ? 'fear' : '',
          scamType: 'Digital Arrest Call',
          badge: nextScore === 3 ? 'arrest-buster' : '',
          completedMission: 'digital-arrest-counter',
        })
      } else {
        setStep((s) => s + 1)
        setFeedback(null)
      }
    }, 1100)
  }

  function reset() {
    if (advanceTimerRef.current) {
      window.clearTimeout(advanceTimerRef.current)
      advanceTimerRef.current = null
    }
    setStep(0)
    setScore(0)
    setFeedback(null)
    setDone(false)
  }

  return (
    <div style={{ background: '#ffffff', border: '3px solid #111111', boxShadow: '6px 6px 0 #111111', padding: '18px', boxSizing: 'border-box' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
        <h3 style={{ margin: 0, fontFamily: "var(--font-display, 'Barlow Condensed', sans-serif)", fontSize: '26px', textTransform: 'uppercase' }}>
          {isHindi ? 'डिजिटल अरेस्ट काउंटर ड्रिल' : 'Digital Arrest Counter Drill'}
        </h3>
        <span className="badge badge-primary">{score}/{STORY_NODES.length}</span>
      </div>

      {done ? (
        <div style={{ marginTop: '14px', padding: '18px', border: '3px solid #111111', background: score === 3 ? '#dcfce7' : '#FACC15', textAlign: 'center' }}>
          <div style={{ fontSize: '34px', fontWeight: 800, fontFamily: "var(--font-display, 'Barlow Condensed', sans-serif)" }}>
            {score}/{STORY_NODES.length} {isHindi ? 'सही कानूनी जवाब' : 'Legal Counters Landed'}
          </div>
          <p style={{ margin: '6px 0 12px', fontSize: '13px', fontWeight: 700 }}>+{score * 40} XP synced to SAJAG AI!</p>
          <button type="button" className="brutal-btn btn-primary" onClick={reset}>Replay Drill</button>
        </div>
      ) : (
        <div style={{ marginTop: '14px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ border: '3px solid #111111', background: '#fee2e2', color: '#7f1d1d', padding: '14px', fontSize: '14px', fontWeight: 700, lineHeight: 1.5 }}>
            {node.scammer}
          </div>
          {feedback && (
            <div style={{ border: '3px solid #111111', padding: '10px 12px', fontSize: '13px', fontWeight: 700, background: feedback.safe ? '#dcfce7' : '#FACC15' }}>
              {feedback.safe ? '✓ ' : '⚠ '}
              {feedback.note}
            </div>
          )}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {node.options.map((opt, idx) => (
              <button
                key={idx}
                type="button"
                disabled={Boolean(feedback)}
                className="brutal-btn btn-surface"
                onClick={() => choose(opt)}
                style={{ textAlign: 'left', justifyContent: 'flex-start', padding: '12px 14px', fontSize: '13px' }}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
