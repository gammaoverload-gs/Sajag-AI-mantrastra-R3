import { useEffect, useState } from 'react'
import { recordCrossSiteEvent } from '../../lib/sajagSync.js'

const CORRECT_ORDER = [
  { id: 'bank', en: 'Call Bank & Freeze UPI / Card', hi: 'बैंक को कॉल कर UPI / कार्ड फ्रीज करें' },
  { id: '1930', en: 'Dial 1930 (Golden Hour Lien)', hi: '1930 डायल करें (गोल्डन आवर फ्रीज)' },
  { id: 'portal', en: 'File Complaint on cybercrime.gov.in', hi: 'cybercrime.gov.in पर शिकायत दर्ज करें' },
  { id: 'evidence', en: 'Lock Evidence & Reset Passwords', hi: 'सबूत सेव करें और पासवर्ड बदलें' },
]

const SHUFFLED_BUTTONS = [CORRECT_ORDER[2], CORRECT_ORDER[0], CORRECT_ORDER[3], CORRECT_ORDER[1]]

export function GoldenHourDrill({ language = 'en' }) {
  const isHindi = language === 'hi'
  const [started, setStarted] = useState(false)
  const [timeLeft, setTimeLeft] = useState(60)
  const [picked, setPicked] = useState([])
  const [mistakes, setMistakes] = useState(0)
  const [notice, setNotice] = useState('')
  const [finished, setFinished] = useState(false)

  useEffect(() => {
    if (!started || finished) return
    if (timeLeft <= 0) {
      setFinished(true)
      return
    }
    const id = window.setTimeout(() => setTimeLeft((t) => Math.max(0, t - 1)), 1000)
    return () => window.clearTimeout(id)
  }, [started, finished, timeLeft])

  function start() {
    setStarted(true)
    setTimeLeft(60)
    setPicked([])
    setMistakes(0)
    setNotice('')
    setFinished(false)
  }

  function handleTap(step) {
    if (finished || picked.includes(step.id)) return
    const expected = CORRECT_ORDER[picked.length]
    if (step.id === expected.id) {
      const next = [...picked, step.id]
      setPicked(next)
      setNotice('')
      if (next.length === CORRECT_ORDER.length) {
        setFinished(true)
        const xp = Math.max(40, 140 - mistakes * 20)
        recordCrossSiteEvent({
          siteId: 'emergency',
          xpDelta: xp,
          weakSpot: mistakes > 0 ? 'fear' : '',
          badge: mistakes === 0 ? 'golden-hour-hero' : '',
          completedMission: 'golden-hour-drill',
        })
      }
    } else {
      setMistakes((m) => m + 1)
      setNotice(
        isHindi
          ? `गलत क्रम! पहले करें: "${expected.hi}"`
          : `Out of order! Execute "${expected.en}" next.`,
      )
    }
  }

  return (
    <div style={{ background: '#ffffff', border: '3px solid #111111', boxShadow: '6px 6px 0 #111111', padding: '18px', maxWidth: '1080px', margin: '0 auto', boxSizing: 'border-box' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '8px', alignItems: 'center' }}>
        <h3 style={{ margin: 0, fontFamily: "var(--font-display, 'Barlow Condensed', sans-serif)", fontSize: '26px', textTransform: 'uppercase' }}>
          {isHindi ? '60s गोल्डन आवर ड्रिल' : '60s Golden Hour Drill'}
        </h3>
        <div style={{ display: 'flex', gap: '6px' }}>
          <span className="badge badge-yellow">⏱ {timeLeft}s</span>
          <span className="badge badge-primary">{picked.length}/4</span>
        </div>
      </div>

      {!started ? (
        <div style={{ marginTop: '12px' }}>
          <p style={{ margin: '0 0 12px', fontSize: '13px', lineHeight: 1.5 }}>
            {isHindi
              ? 'पैसे कटने के बाद सही क्रम चुनें: बैंक फ्रीज → 1930 कॉल → cybercrime.gov.in → सबूत लॉक।'
              : 'Tap the exact Golden Hour freeze sequence under pressure: Bank Freeze → 1930 Call → cybercrime.gov.in → Evidence Lock.'}
          </p>
          <button type="button" className="brutal-btn btn-danger" onClick={start}>
            {isHindi ? 'क्राइसिस ड्रिल शुरू करें' : 'Start 60s Drill'}
          </button>
        </div>
      ) : finished ? (
        <div style={{ marginTop: '14px', padding: '18px', border: '3px solid #111111', background: picked.length === 4 ? '#dcfce7' : '#fee2e2', textAlign: 'center' }}>
          <div style={{ fontSize: '32px', fontWeight: 800, fontFamily: "var(--font-display, 'Barlow Condensed', sans-serif)" }}>
            {picked.length === 4 ? (isHindi ? 'फंड फ्रीज क्रम पूरा!' : 'Golden Hour Complete!') : (isHindi ? 'समय समाप्त' : 'Time Up')}
          </div>
          <p style={{ margin: '6px 0 12px', fontSize: '13px', fontWeight: 700 }}>
            Mistakes: {mistakes} • {picked.length === 4 ? `+${Math.max(40, 140 - mistakes * 20)} XP synced!` : 'Retry to master the sequence.'}
          </p>
          <button type="button" className="brutal-btn btn-primary" onClick={start}>
            {isHindi ? 'फिर से प्रयास करें' : 'Retry Drill'}
          </button>
        </div>
      ) : (
        <div style={{ marginTop: '14px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {notice && (
            <div style={{ border: '3px solid #111111', background: '#fee2e2', color: '#7f1d1d', padding: '10px', fontSize: '13px', fontWeight: 700 }}>
              {notice}
            </div>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px' }}>
            {SHUFFLED_BUTTONS.map((step) => {
              const orderNum = picked.indexOf(step.id) + 1
              return (
                <button
                  key={step.id}
                  type="button"
                  disabled={orderNum > 0}
                  onClick={() => handleTap(step)}
                  className={`brutal-btn ${orderNum > 0 ? 'btn-safe' : 'btn-surface'}`}
                  style={{ textAlign: 'left', justifyContent: 'flex-start', padding: '14px', fontSize: '13px' }}
                >
                  {orderNum > 0 ? `${orderNum}. ` : ''}
                  {isHindi ? step.hi : step.en}
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

function downloadTxt(filename, content) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

async function copySafe(text) {
  try {
    await navigator.clipboard.writeText(text)
  } catch {
    const ta = document.createElement('textarea')
    ta.value = text
    document.body.appendChild(ta)
    ta.select()
    document.execCommand('copy')
    document.body.removeChild(ta)
  }
}

export function ComplaintGenerator({ language = 'en' }) {
  const isHindi = language === 'hi'
  const [form, setForm] = useState({
    name: '',
    scamType: 'UPI Collect / Fake Refund',
    amount: '',
    utr: '',
    scammer: '',
    last4: '',
    when: new Date().toISOString().slice(0, 16),
    summary: '',
  })
  const [copiedKey, setCopiedKey] = useState('')

  const narrative = [
    'CYBERCRIME.GOV.IN INCIDENT NARRATIVE',
    `Complainant: ${form.name || '[Your Name]'}`,
    `Fraud Category: ${form.scamType}`,
    `Date/Time: ${form.when}`,
    `Amount Lost: ₹${form.amount || '0'}`,
    `Transaction ID / UTR: ${form.utr || '[Enter UTR]'}`,
    `Scammer Phone / UPI ID: ${form.scammer || '[Enter Scammer Details]'}`,
    `Affected Account / Card (Last 4 Digits): ${form.last4 || '[XXXX]'}`,
    '',
    'Incident Summary:',
    form.summary || 'Unauthorized digital fraud occurred via deceptive social engineering. Requesting immediate lien/freeze under the Golden Hour protocol.',
  ].join('\n')

  const bankEmail = [
    `Subject: URGENT FRAUD FREEZE REQUEST — ₹${form.amount || '0'} | UTR: ${form.utr || '[UTR]'}`,
    '',
    'To the Branch Manager / Nodal Fraud Officer,',
    '',
    `I am reporting an unauthorized ${form.scamType} transaction on ${form.when} from my account/card ending in ${form.last4 || 'XXXX'} for ₹${form.amount || '0'}.`,
    `Transaction ID / UTR: ${form.utr || '[UTR]'}`,
    `Beneficiary / Scammer ID: ${form.scammer || '[UPI/Phone]'}`,
    '',
    'Please place an immediate freeze/lien request, temporarily block UPI/card channels if needed, and share the dispute reference number. I am simultaneously reporting this to 1930 and cybercrime.gov.in.',
    '',
    `Regards,\n${form.name || '[Your Name]'}`,
  ].join('\n')

  async function handleCopy(key, text) {
    await copySafe(text)
    setCopiedKey(key)
    window.setTimeout(() => setCopiedKey(''), 1800)
  }

  return (
    <div style={{ background: '#ffffff', border: '3px solid #111111', boxShadow: '6px 6px 0 #111111', padding: '18px', maxWidth: '1080px', margin: '0 auto', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: '14px' }}>
      <h3 style={{ margin: 0, fontFamily: "var(--font-display, 'Barlow Condensed', sans-serif)", fontSize: '26px', textTransform: 'uppercase' }}>
        {isHindi ? '1-क्लिक शिकायत व बैंक फ्रीज जेनरेटर' : '1-Click Complaint & Bank Freeze Generator'}
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '10px' }}>
        {[
          ['name', isHindi ? 'आपका नाम' : 'Your Name', 'text'],
          ['amount', isHindi ? 'राशि (₹)' : 'Amount Lost (₹)', 'number'],
          ['utr', 'UTR / Txn ID', 'text'],
          ['scammer', isHindi ? 'ठग फोन / UPI' : 'Scammer Phone / UPI', 'text'],
          ['last4', isHindi ? 'अंतिम 4 अंक' : 'Card/Acct Last 4', 'text'],
          ['when', isHindi ? 'तारीख / समय' : 'Date & Time', 'datetime-local'],
        ].map(([k, label, type]) => (
          <label key={k} style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '11px', fontWeight: 700 }}>
            <span>{label}</span>
            <input
              type={type}
              value={form[k]}
              onChange={(e) => setForm((f) => ({ ...f, [k]: e.target.value }))}
              style={{ border: '2px solid #111111', padding: '8px', fontSize: '12px', width: '100%', boxSizing: 'border-box' }}
            />
          </label>
        ))}
      </div>

      <textarea
        value={form.summary}
        onChange={(e) => setForm((f) => ({ ...f, summary: e.target.value }))}
        placeholder={isHindi ? 'संक्षिप्त विवरण लिखें...' : 'Brief description of what happened...'}
        style={{ width: '100%', minHeight: '68px', border: '2px solid #111111', padding: '8px', fontSize: '12px', boxSizing: 'border-box' }}
      />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '12px' }}>
        {[
          ['narrative', 'cybercrime.gov.in Narrative', narrative, 'cybercrime-complaint.txt'],
          ['email', 'Bank Fraud Freeze Email', bankEmail, 'bank-freeze-email.txt'],
        ].map(([key, title, content, file]) => (
          <div key={key} style={{ border: '3px solid #111111', background: '#f2ede0', padding: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <strong style={{ fontSize: '12px', textTransform: 'uppercase' }}>{title}</strong>
            <pre style={{ margin: 0, background: '#ffffff', border: '2px solid #111111', padding: '10px', fontSize: '11px', whiteSpace: 'pre-wrap', wordBreak: 'break-word', maxHeight: '200px', overflowY: 'auto' }}>
              {content}
            </pre>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button type="button" className="brutal-btn btn-primary" style={{ padding: '7px 12px', fontSize: '11px' }} onClick={() => handleCopy(key, content)}>
                {copiedKey === key ? 'Copied!' : 'Copy'}
              </button>
              <button type="button" className="brutal-btn btn-surface" style={{ padding: '7px 12px', fontSize: '11px' }} onClick={() => downloadTxt(file, content)}>
                Download .txt
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
