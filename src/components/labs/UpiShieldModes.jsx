import { useEffect, useMemo, useRef, useState } from 'react'
import { recordCrossSiteEvent } from '../../lib/sajagSync.js'

const BLITZ_CASES = [
  {
    id: 'b1',
    isScam: true,
    uri: 'upi://collect?pa=cashback-claim@okfake&pn=PrizeDesk&am=4999&tn=Receive+Cashback+PIN',
    labelEn: 'Incoming Collect: "Enter PIN to Receive ₹4,999 Cashback"',
    labelHi: 'कलेक्ट रिक्वेस्ट: "₹4,999 कैशबैक पाने के लिए PIN डालें"',
    reasonEn: 'Collect pulls money OUT. Never enter PIN to receive cashback.',
    reasonHi: 'कलेक्ट रिक्वेस्ट खाते से पैसे काटती है। कैशबैक के लिए PIN नहीं लगता।',
  },
  {
    id: 'b2',
    isScam: false,
    uri: 'upi://pay?pa=annapurna.mart@okaxis&pn=Annapurna+Mart&am=240&mc=5411&tr=TXN8821',
    labelEn: 'Your Scan at Checkout: Pay ₹240 to Annapurna Mart (mc=5411)',
    labelHi: 'दुकान पर स्कैन: Annapurna Mart को ₹240 का भुगतान (mc=5411)',
    reasonEn: 'Verified grocery merchant code (5411) for a purchase you initiated.',
    reasonHi: 'यह सत्यापित किराना दुकान का भुगतान है जिसे आपने खुद शुरू किया।',
  },
  {
    id: 'b3',
    isScam: true,
    uri: 'upi://pay?pa=kyc-officer99@ybl&pn=PowerKYC&am=1&mode=04&tn=AutoDebit+2999+Monthly',
    labelEn: 'SMS Link: "Pay ₹1 to update Electricity KYC"',
    labelHi: 'SMS लिंक: "बिजली KYC के लिए ₹1 भरें"',
    reasonEn: 'Disguised Autopay mandate (mode=04) & personal KYC handle.',
    reasonHi: '₹1 के नाम पर ऑटो-पे मैंडेट व नकली KYC हैंडल।',
  },
  {
    id: 'b4',
    isScam: false,
    uri: 'upi://pay?pa=metro.rail@sbi&pn=City+Metro+Card&am=150&mc=4111&tr=MTR4410',
    labelEn: 'Inside Official Metro App: Recharge Pass ₹150',
    labelHi: 'आधिकारिक मेट्रो ऐप में: ₹150 कार्ड रिचार्ज',
    reasonEn: 'Genuine transit merchant initiated directly inside your app.',
    reasonHi: 'आधिकारिक ऐप से किया गया सुरक्षित मेट्रो रिचार्ज।',
  },
  {
    id: 'b5',
    isScam: true,
    uri: 'upi://collect?pa=olx-buyer-army@paytm&pn=Buyer+Advance&am=8000&tn=Scan+QR+To+Get+Paid',
    labelEn: 'Marketplace Buyer: "Accept Request to Receive ₹8,000"',
    labelHi: 'खरीददार: "₹8,000 लेने के लिए रिक्वेस्ट स्वीकार करें"',
    reasonEn: 'Sellers never approve a collect request or enter PIN to get paid.',
    reasonHi: 'सामान बेचने पर पैसे लेने के लिए कभी रिक्वेस्ट स्वीकार नहीं करनी होती।',
  },
  {
    id: 'b6',
    isScam: true,
    uri: 'upi://pay?pa=itr.refund.help@axl&pn=Tax+Refund&am=1999&tn=Processing+Fee',
    labelEn: 'WhatsApp Msg: "Pay ₹1,999 Fee to Release ITR Refund"',
    labelHi: 'WhatsApp संदेश: "ITR रिफंड के लिए ₹1,999 फीस भरें"',
    reasonEn: 'Govt tax refunds never charge upfront UPI processing fees.',
    reasonHi: 'सरकारी टैक्स रिफंड कभी पहले UPI फीस नहीं मांगता।',
  },
]

const SAMPLE_PAYLOADS = [
  {
    label: 'Fake Cashback Collect',
    uri: 'upi://collect?pa=refund-desk99@okfake&pn=Instant+Refund&am=4200&tn=Enter+PIN+to+receive+refund&mode=02',
  },
  {
    label: '₹1 Autopay KYC Trap',
    uri: 'upi://pay?pa=power.kyc.help@ybl&pn=Electricity+KYC&am=1&tr=KYC9981&tn=AutoDebit+2999+monthly&mode=04',
  },
  {
    label: 'Legit Grocery Merchant',
    uri: 'upi://pay?pa=sharma.kirana@sbi&pn=Sharma+Kirana+Store&am=180&mc=5411&tr=INV202612&tn=Groceries',
  },
]

function parseUpiPayload(raw) {
  const input = String(raw || '').trim()
  if (!input) return { empty: true }
  const match = input.match(/upi:\/\/(pay|collect)\?(.+)/i)
  const scheme = match ? match[1].toLowerCase() : input.toLowerCase().includes('collect') ? 'collect' : 'unknown'
  const query = match ? match[2] : input.includes('?') ? input.split('?')[1] : input

  const params = new URLSearchParams(query)
  const fields = {
    intent: scheme,
    pa: params.get('pa') || '',
    pn: params.get('pn') || '',
    am: params.get('am') || '',
    tr: params.get('tr') || '',
    tn: params.get('tn') || '',
    mode: params.get('mode') || '',
    mc: params.get('mc') || '',
  }

  let score = 0
  const flags = []
  const blob = `${fields.pa} ${fields.pn} ${fields.tn}`.toLowerCase()

  if (scheme === 'collect') {
    score += 45
    flags.push('Collect intent detected (pulls money FROM your account).')
  }
  if (/refund|cashback|prize|lottery|reward|kyc|help|desk|support|officer|army|refund-/.test(blob)) {
    score += 28
    flags.push('Suspicious bait/impersonation keyword in VPA, name, or note.')
  }
  if (/enter\s*pin|receive|credit|to\s*get\s*paid/.test(fields.tn.toLowerCase())) {
    score += 25
    flags.push('Note falsely claims you must pay/enter PIN to receive money.')
  }
  if (fields.mode === '04' || /autodebit|autopay|mandate|monthly|recurring/.test(blob)) {
    score += 30
    flags.push('Recurring mandate / Autopay indicator detected — check frequency!')
  }
  const amountNum = Number(fields.am)
  if (Number.isFinite(amountNum) && amountNum === 1 && /kyc|verify|refund|deliver/.test(blob)) {
    score += 22
    flags.push('₹1 verification lure commonly hides recurring debits or card/UPI theft.')
  }
  if (Number.isFinite(amountNum) && amountNum >= 2000 && !fields.mc) {
    score += 12
    flags.push('High amount with no verified merchant category code (mc).')
  }
  if (!fields.pa.includes('@')) {
    score += 15
    flags.push('Missing or malformed UPI VPA address (pa).')
  }

  const riskScore = Math.min(99, score)
  const verdict = riskScore >= 70 ? 'CRITICAL TRAP' : riskScore >= 35 ? 'SUSPICIOUS — VERIFY' : 'LOOKS NORMAL'
  return { empty: false, fields, riskScore, verdict, flags }
}

export function UpiBlitzDrill({ language = 'en' }) {
  const isHindi = language === 'hi'
  const [started, setStarted] = useState(false)
  const [timeLeft, setTimeLeft] = useState(60)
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
        recordCrossSiteEvent({
          siteId: 'upi',
          xpDelta: score * 25,
          scamType: 'UPI Collect / KYC',
          badge: score >= 5 ? 'upi-blitz-pro' : '',
          completedMission: 'upi-blitz-60s',
        })
      }
      return
    }
    const id = window.setTimeout(() => setTimeLeft((t) => Math.max(0, t - 1)), 1000)
    return () => window.clearTimeout(id)
  }, [started, finished, timeLeft, score])

  const current = BLITZ_CASES[idx]

  function handleStart() {
    if (advanceTimerRef.current) {
      window.clearTimeout(advanceTimerRef.current)
      advanceTimerRef.current = null
    }
    recordedRef.current = false
    setStarted(true)
    setTimeLeft(60)
    setIdx(0)
    setScore(0)
    setStreak(0)
    setFeedback(null)
    setFinished(false)
  }

  function pick(choice) {
    if (feedback || finished) return
    const correct = (current.isScam && choice === 'trap') || (!current.isScam && choice === 'safe')
    const nextScore = correct ? score + 1 : score
    const nextStreak = correct ? streak + 1 : 0
    setScore(nextScore)
    setStreak(nextStreak)
    setFeedback({ correct, text: isHindi ? current.reasonHi : current.reasonEn })

    if (advanceTimerRef.current) window.clearTimeout(advanceTimerRef.current)
    advanceTimerRef.current = window.setTimeout(() => {
      advanceTimerRef.current = null
      if (idx + 1 >= BLITZ_CASES.length) {
        setFinished(true)
        if (!recordedRef.current) {
          recordedRef.current = true
          recordCrossSiteEvent({
            siteId: 'upi',
            xpDelta: nextScore * 25 + nextStreak * 10,
            weakSpot: correct ? '' : 'greed',
            scamType: 'UPI Collect / KYC',
            badge: nextScore >= 5 ? 'upi-blitz-pro' : '',
            completedMission: 'upi-blitz-60s',
          })
        }
      } else {
        setIdx((i) => i + 1)
        setFeedback(null)
      }
    }, 950)
  }

  return (
    <div style={{ background: '#ffffff', border: '3px solid #111111', boxShadow: '6px 6px 0 #111111', padding: '18px', maxWidth: '860px', margin: '0 auto', boxSizing: 'border-box' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '8px', alignItems: 'center' }}>
        <h3 style={{ margin: 0, fontFamily: "var(--font-display, 'Barlow Condensed', sans-serif)", fontSize: '26px', textTransform: 'uppercase' }}>
          {isHindi ? '60s कलेक्ट-रिक्वेस्ट ब्लिट्ज़' : '60s Collect-Request Blitz'}
        </h3>
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          <span className="badge badge-yellow">⏱ {timeLeft}s</span>
          <span className="badge badge-primary">{score}/{BLITZ_CASES.length}</span>
          <span className="badge badge-safe">{streak}x</span>
        </div>
      </div>

      {!started ? (
        <div style={{ marginTop: '14px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <p style={{ margin: 0, fontSize: '13px', lineHeight: 1.5 }}>
            {isHindi
              ? '60 सेकंड में 6 असली और नकली UPI पेमेंट/कलेक्ट स्ट्रिंग पहचानें और Cyber IQ बढ़ाएं।'
              : 'Classify 6 merchant pay intents vs fake "Receive Money / Enter PIN" collect traps in 60 seconds to earn Cyber IQ & XP.'}
          </p>
          <button type="button" className="brutal-btn btn-primary" onClick={handleStart} style={{ alignSelf: 'flex-start' }}>
            {isHindi ? 'ब्लिट्ज़ शुरू करें' : 'Start 60s Blitz'}
          </button>
        </div>
      ) : finished ? (
        <div style={{ marginTop: '16px', padding: '18px', border: '3px solid #111111', background: '#dcfce7', textAlign: 'center' }}>
          <div style={{ fontSize: '36px', fontWeight: 800, fontFamily: "var(--font-display, 'Barlow Condensed', sans-serif)" }}>
            {score}/{BLITZ_CASES.length}
          </div>
          <p style={{ margin: '6px 0 12px', fontSize: '13px', fontWeight: 700 }}>
            {isHindi ? `+${score * 25} XP SAJAG AI में जोड़े गए!` : `+${score * 25} XP synced to SAJAG AI Cyber IQ!`}
          </p>
          <button type="button" className="brutal-btn btn-primary" onClick={handleStart}>
            {isHindi ? 'फिर से खेलें' : 'Play Again'}
          </button>
        </div>
      ) : (
        <div style={{ marginTop: '14px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ border: '3px solid #111111', background: '#f2ede0', padding: '14px' }}>
            <strong style={{ fontSize: '14px', display: 'block', marginBottom: '8px' }}>
              {isHindi ? current.labelHi : current.labelEn}
            </strong>
            <code style={{ display: 'block', fontSize: '11px', wordBreak: 'break-all', overflowWrap: 'anywhere', background: '#ffffff', padding: '8px', border: '2px solid #111111' }}>
              {current.uri}
            </code>
          </div>

          {feedback && (
            <div style={{ border: '3px solid #111111', padding: '10px 12px', fontSize: '13px', fontWeight: 700, background: feedback.correct ? '#dcfce7' : '#fee2e2', color: feedback.correct ? '#14532d' : '#7f1d1d' }}>
              {feedback.correct ? '✓ ' : '✕ '}
              {feedback.text}
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '10px' }}>
            <button type="button" className="brutal-btn btn-danger" disabled={Boolean(feedback)} onClick={() => pick('trap')}>
              {isHindi ? 'नकली / ठगी' : 'Fake Collect Trap'}
            </button>
            <button type="button" className="brutal-btn btn-safe" disabled={Boolean(feedback)} onClick={() => pick('safe')}>
              {isHindi ? 'सुरक्षित भुगतान' : 'Genuine Pay Intent'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export function UpiPayloadDecoder({ language = 'en' }) {
  const isHindi = language === 'hi'
  const [payload, setPayload] = useState(SAMPLE_PAYLOADS[0].uri)
  const result = useMemo(() => parseUpiPayload(payload), [payload])

  return (
    <div style={{ background: '#ffffff', border: '3px solid #111111', boxShadow: '6px 6px 0 #111111', padding: '18px', maxWidth: '860px', margin: '0 auto', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <h3 style={{ margin: 0, fontFamily: "var(--font-display, 'Barlow Condensed', sans-serif)", fontSize: '26px', textTransform: 'uppercase' }}>
        {isHindi ? 'ऑटो UPI पेलोड डिकोडर' : 'Auto UPI Payload Decoder'}
      </h3>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
        {SAMPLE_PAYLOADS.map((s) => (
          <button key={s.label} type="button" className="badge badge-yellow" style={{ cursor: 'pointer' }} onClick={() => setPayload(s.uri)}>
            {s.label}
          </button>
        ))}
      </div>
      <textarea
        value={payload}
        onChange={(e) => setPayload(e.target.value)}
        placeholder="upi://pay?pa=...&pn=...&am=...&tr=...&mode=..."
        style={{ width: '100%', minHeight: '78px', border: '3px solid #111111', padding: '10px', fontFamily: 'monospace', fontSize: '12px', boxSizing: 'border-box', wordBreak: 'break-all' }}
      />
      {!result.empty && (
        <div style={{ border: '3px solid #111111', padding: '14px', background: result.riskScore >= 70 ? '#fee2e2' : result.riskScore >= 35 ? '#FACC15' : '#dcfce7' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '8px', alignItems: 'center', marginBottom: '10px' }}>
            <strong style={{ fontSize: '14px' }}>{result.verdict}</strong>
            <span className="badge badge-white">Risk: {result.riskScore}/100</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '8px', fontSize: '12px' }}>
            {Object.entries(result.fields).map(([k, v]) => (
              <div key={k} style={{ background: '#ffffff', border: '2px solid #111111', padding: '6px 8px', wordBreak: 'break-all' }}>
                <strong style={{ textTransform: 'uppercase', fontSize: '10px' }}>{k}</strong>
                <div>{v || '—'}</div>
              </div>
            ))}
          </div>
          {result.flags.length > 0 && (
            <ul style={{ margin: '10px 0 0', paddingLeft: '18px', fontSize: '12px', fontWeight: 700 }}>
              {result.flags.map((f, i) => (
                <li key={i}>{f}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
