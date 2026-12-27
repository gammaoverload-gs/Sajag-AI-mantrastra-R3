import { useState } from 'react'

function getRank(cyberIq, missionsCount) {
  if (missionsCount >= 6 || cyberIq >= 350) return 'BHARAT CYBER GUARDIAN'
  if (missionsCount >= 4 || cyberIq >= 220) return 'SENIOR SCAM HUNTER'
  if (missionsCount >= 3 || cyberIq >= 140) return 'VERIFIED CYBER READY'
  return 'CYBER APPRENTICE'
}

function makeVerificationId(name, iq, missions) {
  const seed = `${name}-${iq}-${missions}-${new Date().getFullYear()}`
  let hash = 0
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0
  }
  return `SAJAG-${hash.toString(36).toUpperCase().slice(0, 8)}`
}

function downloadCertificatePng({ name, cyberIq, rank, missionsCount, verificationId }) {
  if (typeof document === 'undefined') return
  const canvas = document.createElement('canvas')
  canvas.width = 1400
  canvas.height = 990
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  // Strict light Neo-Brutalist paper background
  ctx.fillStyle = '#FAF7F0'
  ctx.fillRect(0, 0, 1400, 990)

  // Hard offset shadow & crisp ink frame
  ctx.fillStyle = '#111111'
  ctx.fillRect(50, 50, 1308, 898)
  ctx.fillStyle = '#FFFFFF'
  ctx.fillRect(38, 38, 1308, 898)
  ctx.strokeStyle = '#111111'
  ctx.lineWidth = 8
  ctx.strokeRect(38, 38, 1308, 898)

  // Top color accent bar
  ctx.fillStyle = '#FACC15'
  ctx.fillRect(42, 42, 650, 24)
  ctx.fillStyle = '#2563EB'
  ctx.fillRect(692, 42, 650, 24)
  ctx.strokeStyle = '#111111'
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.moveTo(42, 66)
  ctx.lineTo(1342, 66)
  ctx.stroke()

  ctx.textAlign = 'center'

  // Eyebrow badge
  ctx.fillStyle = '#FACC15'
  ctx.fillRect(390, 118, 620, 48)
  ctx.strokeStyle = '#111111'
  ctx.lineWidth = 4
  ctx.strokeRect(390, 118, 620, 48)
  ctx.fillStyle = '#111111'
  ctx.font = 'bold 22px monospace'
  ctx.fillText("SAJAG AI • INDIA'S CYBER VACCINE", 700, 150)

  ctx.fillStyle = '#111111'
  ctx.font = 'bold 62px sans-serif'
  ctx.fillText('CYBER READINESS CERTIFICATE', 700, 250)

  ctx.fillStyle = '#374151'
  ctx.font = 'bold 24px monospace'
  ctx.fillText('THIS CERTIFIES THAT', 700, 322)

  ctx.fillStyle = '#1D4ED8'
  ctx.font = 'bold 72px sans-serif'
  ctx.fillText(name || 'Citizen Defender', 700, 412)

  ctx.fillStyle = '#374151'
  ctx.font = '24px monospace'
  ctx.fillText('has completed practical anti-scam training covering', 700, 474)
  ctx.fillText('UPI, APK, ITR/RTI & Digital Arrest defense.', 700, 508)

  // Neo-brutalist metrics strip
  const boxes = [
    ['CYBER IQ', String(cyberIq), '#1D4ED8', '#F5F2E8'],
    ['RANK', rank, '#111111', '#FACC15'],
    ['MISSIONS CLEARED', String(missionsCount), '#047857', '#DCFCE7'],
  ]
  boxes.forEach(([label, val, color, bg], i) => {
    const x = 132 + i * 384
    ctx.fillStyle = '#111111'
    ctx.fillRect(x + 8, 562, 344, 146)
    ctx.fillStyle = bg
    ctx.fillRect(x, 554, 344, 146)
    ctx.strokeStyle = '#111111'
    ctx.lineWidth = 4
    ctx.strokeRect(x, 554, 344, 146)
    ctx.fillStyle = '#374151'
    ctx.font = 'bold 19px monospace'
    ctx.fillText(label, x + 172, 606)
    ctx.fillStyle = color
    ctx.font = i === 1 ? 'bold 21px sans-serif' : 'bold 48px sans-serif'
    ctx.fillText(val, x + 172, 666)
  })

  // Verification footer
  ctx.fillStyle = '#111111'
  ctx.font = 'bold 21px monospace'
  const dateStr = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
  ctx.fillText(`VERIFICATION ID: ${verificationId}    |    ISSUED: ${dateStr}`, 700, 804)

  ctx.fillStyle = '#F5F2E8'
  ctx.fillRect(42, 854, 1300, 78)
  ctx.strokeStyle = '#111111'
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.moveTo(42, 854)
  ctx.lineTo(1342, 854)
  ctx.stroke()
  ctx.fillStyle = '#111111'
  ctx.font = 'bold 22px monospace'
  ctx.fillText('National Cyber Crime Helpline: 1930  •  cybercrime.gov.in  •  Sanchar Saathi (Chakshu)', 700, 901)

  const link = document.createElement('a')
  link.download = `sajag-cyber-certificate-${verificationId}.png`
  link.href = canvas.toDataURL('image/png')
  link.click()
}

export default function CertificateCard({ defaultName = '', cyberIq = 100, missionsCount = 0, language = 'en' }) {
  const isHindi = language === 'hi'
  const [name, setName] = useState(defaultName || '')
  const [nameError, setNameError] = useState('')
  const unlocked = missionsCount >= 3
  const rank = getRank(cyberIq, missionsCount)
  const verificationId = makeVerificationId(name || defaultName || 'Citizen', cyberIq, missionsCount)
  const issuedDate = new Date().toLocaleDateString(isHindi ? 'hi-IN' : 'en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })

  function handleDownload() {
    const cleaned = name.trim() || defaultName.trim()
    if (cleaned.length < 2) {
      setNameError(
        isHindi
          ? 'कृपया प्रमाणपत्र के लिए कम से कम 2 अक्षरों का नाम लिखें।'
          : 'Please enter a name (at least 2 characters) for your certificate.',
      )
      return
    }
    setNameError('')
    downloadCertificatePng({
      name: cleaned,
      cyberIq,
      rank,
      missionsCount,
      verificationId,
    })
  }

  return (
    <section
      className="sajag-certificate"
      style={{
        position: 'relative',
        borderRadius: 0,
        border: '2px solid #111111',
        boxShadow: '4px 4px 0 #111111',
        background: '#FFFFFF',
        padding: '22px 20px 20px',
        display: 'flex',
        flexDirection: 'column',
        gap: '14px',
      }}
    >
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '6px',
          borderBottom: '2px solid #111111',
          background: unlocked
            ? 'linear-gradient(90deg, #059669 0%, #059669 50%, #FACC15 50%, #FACC15 100%)'
            : 'linear-gradient(90deg, #FACC15 0%, #FACC15 50%, #2563EB 50%, #2563EB 100%)',
        }}
      />

      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '10px', marginTop: '4px' }}>
        <div>
          <span
            style={{
              display: 'inline-block',
              fontSize: '10px',
              fontWeight: 700,
              letterSpacing: '0.8px',
              textTransform: 'uppercase',
              padding: '3px 8px',
              border: '2px solid #111111',
              background: unlocked ? '#DCFCE7' : '#FACC15',
              color: unlocked ? '#14532D' : '#111111',
            }}
          >
            {unlocked
              ? isHindi ? 'सर्टिफिकेट अनलॉक हो गया' : 'CERTIFICATE UNLOCKED'
              : isHindi ? '3 मिशन पूरे करके अनलॉक करें' : 'COMPLETE 3 MISSIONS TO UNLOCK'}
          </span>
          <h3
            style={{
              margin: '8px 0 0',
              fontFamily: "var(--ms-font-display, 'Barlow Condensed', sans-serif)",
              fontSize: '28px',
              lineHeight: 1.05,
              fontWeight: 800,
              textTransform: 'uppercase',
              color: '#111111',
            }}
          >
            {isHindi ? 'सजग AI साइबर रेडीनेस प्रमाणपत्र' : 'SAJAG Cyber Readiness Certificate'}
          </h3>
        </div>
        <span
          style={{
            fontSize: '11px',
            fontWeight: 700,
            textTransform: 'uppercase',
            color: '#111111',
            background: '#F5F2E8',
            padding: '6px 10px',
            border: '2px solid #111111',
            boxShadow: '2px 2px 0 #111111',
          }}
        >
          {missionsCount}/3+ {isHindi ? 'मिशन' : 'missions'} · IQ {cyberIq}
        </span>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'stretch' }}>
        <input
          type="text"
          value={name}
          maxLength={48}
          onChange={(e) => {
            setName(e.target.value)
            if (nameError) setNameError('')
          }}
          placeholder={isHindi ? 'प्रमाणपत्र पर दिखने वाला नाम' : 'Enter your name for the certificate'}
          aria-invalid={Boolean(nameError)}
          style={{
            flex: '1 1 220px',
            padding: '10px 12px',
            borderRadius: 0,
            border: `2px solid ${nameError ? '#DC2626' : '#111111'}`,
            background: '#F5F2E8',
            color: '#111111',
            fontFamily: "var(--ms-font-mono, 'Space Mono', monospace)",
            fontSize: '12px',
            minWidth: 0,
          }}
        />
        <button
          type="button"
          className="ms-btn ms-btn-primary"
          disabled={!unlocked}
          onClick={handleDownload}
        >
          {isHindi ? 'प्रमाणपत्र PNG डाउनलोड करें' : 'Download Cyber Readiness Certificate'}
        </button>
        <a
          href={`https://wa.me/?text=${encodeURIComponent(
            `I earned Cyber IQ ${cyberIq} (${rank}) on SAJAG AI — India's Cyber Defense Network! Practice UPI, APK & Digital Arrest safety: https://sajag-ai.kushagrasharmaksmk.workers.dev`,
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          className="ms-btn"
          style={{ background: '#15803D', color: '#FFFFFF' }}
        >
          {isHindi ? 'WhatsApp पर शेयर करें ↗' : 'Share on WhatsApp ↗'}
        </a>
      </div>

      {nameError && (
        <div role="alert" style={{ fontSize: '11px', fontWeight: 700, color: '#7F1D1D', background: '#FEE2E2', border: '2px solid #111111', padding: '6px 10px' }}>
          {nameError}
        </div>
      )}

      <div style={{ fontSize: '11px', color: '#374151', fontWeight: 700, display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
        <span style={{ background: '#FACC15', border: '2px solid #111111', padding: '2px 8px', color: '#111111' }}>
          {isHindi ? 'रैंक' : 'RANK'}: {rank}
        </span>
        <span style={{ background: '#F5F2E8', border: '2px solid #111111', padding: '2px 8px', color: '#111111' }}>
          {isHindi ? 'आईडी' : 'ID'}: {verificationId}
        </span>
        <span style={{ background: '#F5F2E8', border: '2px solid #111111', padding: '2px 8px', color: '#111111' }}>
          {isHindi ? 'जारी तिथि' : 'ISSUED'}: {issuedDate}
        </span>
      </div>
    </section>
  )
}
