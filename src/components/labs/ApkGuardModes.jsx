import { useEffect, useMemo, useRef, useState } from 'react'
import { recordCrossSiteEvent } from '../../lib/sajagSync.js'

const PERMISSION_RULES = [
  { key: 'READ_SMS', weight: 28, desc: 'Reads incoming bank OTPs & debit alerts silently.' },
  { key: 'RECEIVE_SMS', weight: 22, desc: 'Intercepts OTP SMS in real time.' },
  { key: 'BIND_ACCESSIBILITY_SERVICE', weight: 32, desc: 'Reads full screen & auto-taps banking/UPI apps.' },
  { key: 'SYSTEM_ALERT_WINDOW', weight: 24, desc: 'Draws fake login/PIN overlays over real bank apps.' },
  { key: 'DEVICE_ADMIN', weight: 26, desc: 'Blocks normal app uninstall to keep attacker persistence.' },
  { key: 'REQUEST_INSTALL_PACKAGES', weight: 18, desc: 'Silently drops additional malicious APKs.' },
  { key: 'RECEIVE_BOOT_COMPLETED', weight: 16, desc: 'Auto-starts silently every time the phone restarts.' },
  { key: 'READ_CONTACTS', weight: 14, desc: 'Steals family numbers to spread the trap further.' },
  { key: 'READ_CALL_LOG', weight: 10, desc: 'Tracks bank/helpline call patterns.' },
]

const HUNTER_CASES = [
  {
    id: 'h1',
    name: 'Shubh_Vivah_Card.apk',
    dangerous: true,
    perms: ['READ_SMS', 'BIND_ACCESSIBILITY_SERVICE', 'SYSTEM_ALERT_WINDOW'],
    why: 'Wedding card requesting SMS + Accessibility + Overlay = textbook OTP-theft trojan.',
  },
  {
    id: 'h2',
    name: 'Simple_PDF_Reader.apk',
    dangerous: false,
    perms: ['READ_EXTERNAL_STORAGE'],
    why: 'Normal storage-only document viewer with zero SMS, Accessibility, or Overlay rights.',
  },
  {
    id: 'h3',
    name: 'RTO_EChallan_Pay.apk',
    dangerous: true,
    perms: ['READ_SMS', 'RECEIVE_SMS', 'READ_CONTACTS'],
    why: 'Traffic fines are never APKs — SMS + Contacts steals OTPs & self-propagates.',
  },
  {
    id: 'h4',
    name: 'Bank_KYC_Verify_2026.apk',
    dangerous: true,
    perms: ['DEVICE_ADMIN', 'BIND_ACCESSIBILITY_SERVICE', 'READ_SMS'],
    why: 'Device Admin + Accessibility + READ_SMS allows full device takeover.',
  },
]

const SAMPLE_MANIFESTS = [
  {
    label: 'Wedding Trojan',
    json: JSON.stringify({ file: 'Shubh_Vivah_Invite.apk', permissions: ['READ_SMS', 'BIND_ACCESSIBILITY_SERVICE', 'SYSTEM_ALERT_WINDOW'] }, null, 2),
  },
  {
    label: 'KYC Takeover',
    json: JSON.stringify({ file: 'Bank_KYC_Update.apk', permissions: ['DEVICE_ADMIN', 'READ_SMS', 'RECEIVE_SMS', 'READ_CONTACTS'] }, null, 2),
  },
  {
    label: 'Safe Bill PDF',
    json: JSON.stringify({ file: 'Electricity_Bill_Dec2026.pdf', permissions: [] }, null, 2),
  },
]

function scorePermissions(fileName = '', perms = []) {
  let score = 0
  const findings = []
  const lower = String(fileName || '').toLowerCase()
  const unique = Array.from(new Set(perms.map((p) => String(p).toUpperCase())))

  if (lower.endsWith('.apk')) {
    score += 18
    findings.push('Installable .apk package — never open wedding cards, challans, or bills as .apk.')
  }
  for (const rule of PERMISSION_RULES) {
    if (unique.includes(rule.key)) {
      score += rule.weight
      findings.push(`${rule.key}: ${rule.desc}`)
    }
  }
  if (unique.includes('READ_SMS') && unique.includes('BIND_ACCESSIBILITY_SERVICE')) {
    score += 15
    findings.push('COMBO ALERT: READ_SMS + Accessibility enables silent OTP theft & auto-transfer.')
  }
  if (unique.includes('READ_SMS') && unique.includes('SYSTEM_ALERT_WINDOW')) {
    score += 10
    findings.push('COMBO ALERT: READ_SMS + Overlay enables fake bank PIN capture screens.')
  }
  return { dangerScore: Math.min(100, score), findings }
}

export function ApkPermissionHunter({ language = 'en' }) {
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
        recordCrossSiteEvent({ siteId: 'apk', xpDelta: score * 30, scamType: 'WhatsApp .APK Malware', completedMission: 'apk-hunter-60s' })
      }
      return
    }
    const id = window.setTimeout(() => setTimeLeft((t) => Math.max(0, t - 1)), 1000)
    return () => window.clearTimeout(id)
  }, [started, finished, timeLeft, score])

  const current = HUNTER_CASES[idx]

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

  function decide(flagMalware) {
    if (feedback || finished) return
    const correct = flagMalware === current.dangerous
    const nextScore = correct ? score + 1 : score
    setScore(nextScore)
    setFeedback({ correct, text: current.why })
    if (advanceTimerRef.current) window.clearTimeout(advanceTimerRef.current)
    advanceTimerRef.current = window.setTimeout(() => {
      advanceTimerRef.current = null
      if (idx + 1 >= HUNTER_CASES.length) {
        setFinished(true)
        if (!recordedRef.current) {
          recordedRef.current = true
          recordCrossSiteEvent({
            siteId: 'apk',
            xpDelta: nextScore * 30,
            weakSpot: correct ? '' : 'urgency',
            scamType: 'WhatsApp .APK Malware',
            badge: nextScore === HUNTER_CASES.length ? 'apk-hunter-pro' : '',
            completedMission: 'apk-hunter-60s',
          })
        }
      } else {
        setIdx((i) => i + 1)
        setFeedback(null)
      }
    }, 950)
  }

  return (
    <div style={{ background: '#ffffff', border: '3px solid #111111', boxShadow: '6px 6px 0 #111111', padding: '18px', maxWidth: '880px', margin: '0 auto', boxSizing: 'border-box' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '8px', alignItems: 'center' }}>
        <h3 style={{ margin: 0, fontFamily: "var(--font-display, 'Barlow Condensed', sans-serif)", fontSize: '26px', textTransform: 'uppercase' }}>
          {isHindi ? '60s परमिशन हंटर' : '60s Permission Hunter'}
        </h3>
        <div style={{ display: 'flex', gap: '6px' }}>
          <span className="badge badge-yellow">⏱ {timeLeft}s</span>
          <span className="badge badge-primary">{score}/{HUNTER_CASES.length}</span>
        </div>
      </div>

      {!started ? (
        <div style={{ marginTop: '12px' }}>
          <p style={{ margin: '0 0 12px', fontSize: '13px', lineHeight: 1.5 }}>
            {isHindi
              ? 'नकली Wedding/KYC/RTO APK मेनिफेस्ट देखकर खतरनाक अनुमति कॉम्बो पहचानें।'
              : 'Flag malicious Android permission combos (READ_SMS, BIND_ACCESSIBILITY_SERVICE, SYSTEM_ALERT_WINDOW) within 60 seconds.'}
          </p>
          <button type="button" className="brutal-btn btn-primary" onClick={start}>
            {isHindi ? 'हंट शुरू करें' : 'Start Permission Hunter'}
          </button>
        </div>
      ) : finished ? (
        <div style={{ marginTop: '14px', padding: '18px', border: '3px solid #111111', background: '#dcfce7', textAlign: 'center' }}>
          <div style={{ fontSize: '36px', fontWeight: 800, fontFamily: "var(--font-display, 'Barlow Condensed', sans-serif)" }}>
            {score}/{HUNTER_CASES.length}
          </div>
          <p style={{ margin: '6px 0 12px', fontSize: '13px', fontWeight: 700 }}>
            +{score * 30} XP synced to SAJAG AI!
          </p>
          <button type="button" className="brutal-btn btn-primary" onClick={start}>
            {isHindi ? 'फिर से खेलें' : 'Play Again'}
          </button>
        </div>
      ) : (
        <div style={{ marginTop: '14px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ border: '3px solid #111111', background: '#f2ede0', padding: '14px' }}>
            <strong style={{ fontSize: '15px', wordBreak: 'break-all' }}>{current.name}</strong>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '10px' }}>
              {current.perms.map((p) => (
                <span key={p} style={{ fontSize: '11px', fontWeight: 700, padding: '4px 8px', border: '2px solid #111111', background: '#ffffff', wordBreak: 'break-all' }}>
                  {p}
                </span>
              ))}
            </div>
          </div>
          {feedback && (
            <div style={{ border: '3px solid #111111', padding: '10px 12px', fontSize: '13px', fontWeight: 700, background: feedback.correct ? '#dcfce7' : '#fee2e2' }}>
              {feedback.correct ? '✓ ' : '✕ '}
              {feedback.text}
            </div>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '10px' }}>
            <button type="button" className="brutal-btn btn-danger" disabled={Boolean(feedback)} onClick={() => decide(true)}>
              {isHindi ? 'खतरनाक APK' : 'Flag Malware'}
            </button>
            <button type="button" className="brutal-btn btn-safe" disabled={Boolean(feedback)} onClick={() => decide(false)}>
              {isHindi ? 'सामान्य फाइल' : 'Safe Manifest'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export function ApkRiskScorer({ language = 'en' }) {
  const isHindi = language === 'hi'
  const [fileName, setFileName] = useState('Shubh_Vivah_Invite.apk')
  const [selectedPerms, setSelectedPerms] = useState(['READ_SMS', 'BIND_ACCESSIBILITY_SERVICE'])
  const [manifestJson, setManifestJson] = useState('')

  function loadPreset(preset) {
    setManifestJson(preset.json)
    try {
      const parsed = JSON.parse(preset.json)
      if (parsed.file) setFileName(parsed.file)
      if (Array.isArray(parsed.permissions)) setSelectedPerms(parsed.permissions)
    } catch {
      // ignore invalid preset
    }
  }

  function applyManifest(text) {
    setManifestJson(text)
    try {
      const parsed = JSON.parse(text)
      if (parsed.file) setFileName(String(parsed.file))
      if (Array.isArray(parsed.permissions)) setSelectedPerms(parsed.permissions.map(String))
    } catch {
      // allow user to keep typing JSON
    }
  }

  function togglePerm(key) {
    setSelectedPerms((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]))
  }

  const analysis = useMemo(() => scorePermissions(fileName, selectedPerms), [fileName, selectedPerms])

  return (
    <div style={{ background: '#ffffff', border: '3px solid #111111', boxShadow: '6px 6px 0 #111111', padding: '18px', maxWidth: '880px', margin: '0 auto', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <h3 style={{ margin: 0, fontFamily: "var(--font-display, 'Barlow Condensed', sans-serif)", fontSize: '26px', textTransform: 'uppercase' }}>
        {isHindi ? 'ऑटो APK रिस्क स्कोरर' : 'Automated APK Risk Scorer'}
      </h3>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
        {SAMPLE_MANIFESTS.map((p) => (
          <button key={p.label} type="button" className="badge badge-yellow" style={{ cursor: 'pointer' }} onClick={() => loadPreset(p)}>
            {p.label}
          </button>
        ))}
      </div>

      <input
        type="text"
        value={fileName}
        onChange={(e) => setFileName(e.target.value)}
        placeholder="e.g. RTO_EChallan.apk"
        style={{ width: '100%', border: '3px solid #111111', padding: '10px', fontFamily: 'monospace', fontSize: '13px', boxSizing: 'border-box' }}
      />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: '8px' }}>
        {PERMISSION_RULES.map((rule) => {
          const active = selectedPerms.includes(rule.key)
          return (
            <label key={rule.key} style={{ display: 'flex', alignItems: 'center', gap: '6px', border: '2px solid #111111', padding: '8px', background: active ? '#fee2e2' : '#f2ede0', fontSize: '11px', fontWeight: 700, cursor: 'pointer', wordBreak: 'break-all' }}>
              <input type="checkbox" checked={active} onChange={() => togglePerm(rule.key)} />
              <span>{rule.key}</span>
            </label>
          )
        })}
      </div>

      <textarea
        value={manifestJson}
        onChange={(e) => applyManifest(e.target.value)}
        placeholder='Optional manifest JSON: {"file":"app.apk","permissions":["READ_SMS"]}'
        style={{ width: '100%', minHeight: '72px', border: '3px solid #111111', padding: '8px', fontFamily: 'monospace', fontSize: '11px', boxSizing: 'border-box' }}
      />

      <div style={{ border: '3px solid #111111', padding: '14px', background: analysis.dangerScore >= 70 ? '#fee2e2' : analysis.dangerScore >= 35 ? '#FACC15' : '#dcfce7' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
          <strong style={{ fontSize: '15px' }}>Danger Score: {analysis.dangerScore}/100</strong>
          <span
            className="badge"
            style={{
              background: analysis.dangerScore >= 70 ? '#DC2626' : analysis.dangerScore >= 35 ? '#111111' : '#15803D',
              color: analysis.dangerScore >= 70 ? '#FFFFFF' : analysis.dangerScore >= 35 ? '#FACC15' : '#FFFFFF',
            }}
          >
            {analysis.dangerScore >= 70 ? 'CRITICAL' : analysis.dangerScore >= 35 ? 'HIGH RISK' : 'SAFE'}
          </span>
        </div>
        {analysis.findings.length > 0 && (
          <ul style={{ margin: '10px 0 0', paddingLeft: '18px', fontSize: '12px', fontWeight: 700, lineHeight: 1.5 }}>
            {analysis.findings.map((f, i) => (
              <li key={i}>{f}</li>
            ))}
          </ul>
        )}
        {analysis.dangerScore >= 35 && (
          <div style={{ marginTop: '10px', border: '2px solid #111111', background: '#FFFFFF', color: '#111111', padding: '10px', fontSize: '12px', fontWeight: 700, lineHeight: 1.45 }}>
            {isHindi
              ? 'गलती से इंस्टॉल हो जाए तो: 1) तुरंत Airplane Mode चालू करें  2) ऐप Uninstall करें  3) Accessibility / Device Admin अनुमति हटाएं  4) दूसरे साफ फोन से 1930 पर कॉल करें।'
              : 'If already installed: 1) Turn ON Airplane Mode immediately  2) Uninstall the app  3) Revoke Accessibility / Device Admin rights  4) Call 1930 from a clean phone.'}
          </div>
        )}
      </div>
    </div>
  )
}
