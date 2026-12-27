import { useEffect, useMemo, useRef, useState } from 'react'
import { recordCrossSiteEvent } from '../../lib/sajagSync.js'

const IMPOSTER_CASES = [
  {
    id: 'imp1',
    isFake: true,
    value: 'https://incometax-refund-gov.in',
    type: 'URL',
    why: 'Hyphen spoofing (-gov.in) replaces the official dot before gov.in.',
  },
  {
    id: 'imp2',
    isFake: false,
    value: 'https://rtionline.gov.in',
    type: 'URL',
    why: 'Authentic Central RTI portal ending cleanly in .gov.in.',
  },
  {
    id: 'imp3',
    isFake: true,
    value: 'https://xn--incometx-3za.gov.in',
    type: 'Punycode',
    why: 'Punycode homoglyph (xn--) disguises non-ASCII lookalike characters.',
  },
  {
    id: 'imp4',
    isFake: true,
    value: 'TRAI-HQ (+00 00000 00000)',
    type: 'Caller ID',
    why: 'TRAI never calls from personal numbers to disconnect SIM cards.',
  },
  {
    id: 'imp5',
    isFake: false,
    value: 'VM-UPIBNK-S',
    type: 'DLT SMS',
    why: 'Registered TRAI DLT service suffix (-S) with verified entity header.',
  },
]

const DLT_SUFFIX_INFO = {
  S: 'Service (Transactional / Account Alerts)',
  T: 'Transactional (OTPs & Banking)',
  P: 'Promotional (Marketing Offers)',
  G: 'Government (Official Govt Messages)',
}

function inspectUrlOrHeader(raw) {
  const input = String(raw || '').trim()
  if (!input) return { empty: true }

  // 1. Check Indian TRAI DLT SMS header format (e.g., VM-UPIBNK, AD-HDFCBK, VM-HDFCBK-S)
  const dltMatch = input.match(/^([A-Z]{2})-([A-Z0-9]{3,10})(?:-([SGPT]))?$/i)
  if (dltMatch && !input.includes('.')) {
    const operator = dltMatch[1].toUpperCase()
    const entity = dltMatch[2].toUpperCase()
    const suffix = dltMatch[3] ? dltMatch[3].toUpperCase() : null
    const suspiciousEntity = /KYC|LOTTERY|PRIZE|REFUND|WIN|GIFT|CASH/.test(entity)
    return {
      empty: false,
      kind: 'DLT_HEADER',
      score: suspiciousEntity ? 68 : suffix === 'G' ? 5 : suffix === 'T' || suffix === 'S' ? 12 : 28,
      verdict: suspiciousEntity ? 'SUSPICIOUS HEADER' : suffix ? `REGISTERED DLT (${DLT_SUFFIX_INFO[suffix]})` : 'VALID DLT FORMAT (NO SUFFIX)',
      details: [
        `Operator/Circle Prefix: ${operator}`,
        `Entity ID: ${entity}`,
        suffix ? `TRAI Category Suffix (-${suffix}): ${DLT_SUFFIX_INFO[suffix]}` : 'No trailing category suffix (-S/-G/-P/-T) detected (legacy 2-part format).',
        suspiciousEntity ? 'Warning: Contains bait keyword inside entity header — verify in official app.' : 'Still confirm no suspicious non-.gov.in links or OTP requests appear inside the SMS body.',
      ],
    }
  }

  // 2. Domain / URL inspection
  const cleaned = input.replace(/^hxxps:\/\//i, 'https://').replace(/^hxxp:\/\//i, 'http://').replace(/\[\.\]/g, '.')
  const withScheme = /^[a-z]+:\/\//i.test(cleaned) ? cleaned : `https://${cleaned}`
  let host = cleaned.toLowerCase()
  try {
    host = new URL(withScheme).hostname.toLowerCase()
  } catch {
    // keep raw cleaned text
  }

  const findings = []
  let score = 0
  const isOfficialGovt = host.endsWith('.gov.in') || host.endsWith('.nic.in')

  const hasNonAscii = [...host].some((ch) => ch.charCodeAt(0) > 127)
  if (host.includes('xn--') || hasNonAscii) {
    score += 65
    findings.push('Punycode / non-ASCII homoglyph characters detected — classic lookalike attack.')
  }
  if (/-gov\.|-nic\.|gov-|nic-/i.test(host) && !isOfficialGovt) {
    score += 55
    findings.push('Hyphen spoofing (-gov.in / -nic.in) — real Indian portals use a DOT before gov.in.')
  }
  if (/\.(?:xyz|top|click|site|online|tk|vip|buzz)$/i.test(host)) {
    score += 35
    findings.push('High-risk cheap TLD frequently abused in phishing campaigns.')
  }
  if (/incometax|rtionline|parivahan|uidai|epfo|paytm|kyc|refund|challan/.test(host) && !isOfficialGovt) {
    score += 38
    findings.push('Govt/financial brand keyword on an unofficial non-.gov.in / non-.nic.in domain.')
  }
  if (/\.gov\.in\./i.test(host) && !isOfficialGovt) {
    score += 55
    findings.push('Embedded .gov.in subdomain trick — real owner is at the END of the hostname.')
  }
  if (isOfficialGovt && score === 0) {
    findings.push('Valid official Indian government domain ending (.gov.in / .nic.in).')
  }

  const riskScore = Math.min(99, score)
  return {
    empty: false,
    kind: 'DOMAIN',
    host,
    score: riskScore,
    verdict: riskScore >= 55 ? 'IMPERSONATION / PHISHING' : riskScore >= 25 ? 'UNVERIFIED — CHECK CAREFULLY' : isOfficialGovt ? 'OFFICIAL GOVT DOMAIN' : 'EXTERNAL DOMAIN',
    details: findings.length ? findings : ['No obvious typosquatting detected; verify independently before entering credentials.'],
  }
}

export function ImposterSpotterDrill({ language = 'en' }) {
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
        recordCrossSiteEvent({ siteId: 'portal', xpDelta: score * 25, scamType: 'Fake ITR Refund', completedMission: 'imposter-spotter' })
      }
      return
    }
    const id = window.setTimeout(() => setTimeLeft((t) => Math.max(0, t - 1)), 1000)
    return () => window.clearTimeout(id)
  }, [started, finished, timeLeft, score])

  const current = IMPOSTER_CASES[idx]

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

  function judge(isImposter) {
    if (feedback || finished) return
    const correct = isImposter === current.isFake
    const nextScore = correct ? score + 1 : score
    setScore(nextScore)
    setFeedback({ correct, text: current.why })
    if (advanceTimerRef.current) window.clearTimeout(advanceTimerRef.current)
    advanceTimerRef.current = window.setTimeout(() => {
      advanceTimerRef.current = null
      if (idx + 1 >= IMPOSTER_CASES.length) {
        setFinished(true)
        if (!recordedRef.current) {
          recordedRef.current = true
          recordCrossSiteEvent({
            siteId: 'portal',
            xpDelta: nextScore * 25,
            badge: nextScore === IMPOSTER_CASES.length ? 'imposter-spotter-pro' : '',
            completedMission: 'imposter-spotter',
          })
        }
      } else {
        setIdx((i) => i + 1)
        setFeedback(null)
      }
    }, 900)
  }

  return (
    <div style={{ background: '#ffffff', border: '3px solid #111111', boxShadow: '6px 6px 0 #111111', padding: '18px', boxSizing: 'border-box' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '8px', alignItems: 'center' }}>
        <h3 style={{ margin: 0, fontFamily: "var(--font-display, 'Barlow Condensed', sans-serif)", fontSize: '26px', textTransform: 'uppercase' }}>
          {isHindi ? '60s इम्पोस्टर स्पॉटर' : '60s Imposter Spotter'}
        </h3>
        <div style={{ display: 'flex', gap: '6px' }}>
          <span className="badge badge-yellow">⏱ {timeLeft}s</span>
          <span className="badge badge-primary">{score}/{IMPOSTER_CASES.length}</span>
        </div>
      </div>

      {!started ? (
        <div style={{ marginTop: '12px' }}>
          <p style={{ margin: '0 0 12px', fontSize: '13px' }}>
            {isHindi
              ? 'नकली .gov.in लिंक, प्यूनिकोड होमोग्लिफ और फर्जी TRAI/पुलिस कॉलर ID पहचानें।'
              : 'Spot cloned .gov.in URLs, punycode homoglyphs, and spoofed TRAI/Police caller IDs in 60 seconds.'}
          </p>
          <button type="button" className="brutal-btn btn-primary" onClick={start}>
            {isHindi ? 'ड्रिल शुरू करें' : 'Start 60s Drill'}
          </button>
        </div>
      ) : finished ? (
        <div style={{ marginTop: '14px', padding: '18px', border: '3px solid #111111', background: '#dcfce7', textAlign: 'center' }}>
          <div style={{ fontSize: '36px', fontWeight: 800, fontFamily: "var(--font-display, 'Barlow Condensed', sans-serif)" }}>
            {score}/{IMPOSTER_CASES.length}
          </div>
          <p style={{ margin: '6px 0 12px', fontSize: '13px', fontWeight: 700 }}>+{score * 25} XP synced to SAJAG AI!</p>
          <button type="button" className="brutal-btn btn-primary" onClick={start}>Play Again</button>
        </div>
      ) : (
        <div style={{ marginTop: '14px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ border: '3px solid #111111', background: '#f2ede0', padding: '14px' }}>
            <span className="badge badge-white" style={{ marginBottom: '8px' }}>{current.type}</span>
            <div style={{ fontFamily: 'monospace', fontSize: '14px', fontWeight: 700, wordBreak: 'break-all' }}>{current.value}</div>
          </div>
          {feedback && (
            <div style={{ border: '3px solid #111111', padding: '10px 12px', fontSize: '13px', fontWeight: 700, background: feedback.correct ? '#dcfce7' : '#fee2e2' }}>
              {feedback.correct ? '✓ ' : '✕ '}
              {feedback.text}
            </div>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '10px' }}>
            <button type="button" className="brutal-btn btn-danger" disabled={Boolean(feedback)} onClick={() => judge(true)}>
              Imposter / Fake
            </button>
            <button type="button" className="brutal-btn btn-safe" disabled={Boolean(feedback)} onClick={() => judge(false)}>
              Authentic / Registered
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export function DltHeaderInspector({ language = 'en' }) {
  const isHindi = language === 'hi'
  const [value, setValue] = useState('AD-HDFCBK-S')
  const res = useMemo(() => inspectUrlOrHeader(value), [value])

  return (
    <div style={{ background: '#ffffff', border: '3px solid #111111', boxShadow: '6px 6px 0 #111111', padding: '18px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: '10px' }}>
      <h3 style={{ margin: 0, fontFamily: "var(--font-display, 'Barlow Condensed', sans-serif)", fontSize: '26px', textTransform: 'uppercase' }}>
        {isHindi ? 'डोमेन और TRAI DLT SMS हेडर निरीक्षक' : 'Domain & TRAI DLT SMS Header Inspector'}
      </h3>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
        {['VM-UPIBNK', 'AD-HDFCBK-S', 'CP-GOVIND-G', 'paytm-kyc-update.xyz', 'https://incometax-refund-gov.in'].map((chip) => (
          <button key={chip} type="button" className="badge badge-yellow" style={{ cursor: 'pointer', wordBreak: 'break-all' }} onClick={() => setValue(chip)}>
            {chip}
          </button>
        ))}
      </div>
      <input
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="VM-UPIBNK, AD-HDFCBK-S, or paytm-kyc-update.xyz"
        style={{ width: '100%', border: '3px solid #111111', padding: '10px', fontFamily: 'monospace', fontSize: '13px', boxSizing: 'border-box' }}
      />
      {!res.empty && (
        <div style={{ border: '3px solid #111111', padding: '14px', background: res.score >= 55 ? '#fee2e2' : res.score >= 25 ? '#FACC15' : '#dcfce7' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
            <strong style={{ fontSize: '13px' }}>{res.verdict}</strong>
            <span className="badge badge-white">Risk: {res.score}/100</span>
          </div>
          <ul style={{ margin: '8px 0 0', paddingLeft: '18px', fontSize: '12px', fontWeight: 700, lineHeight: 1.5 }}>
            {res.details.map((d, i) => (
              <li key={i}>{d}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
