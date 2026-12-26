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

  // Deep obsidian background
  ctx.fillStyle = '#0b1120'
  ctx.fillRect(0, 0, 1400, 990)

  // Outer gold/emerald frame
  ctx.strokeStyle = '#10b981'
  ctx.lineWidth = 14
  ctx.strokeRect(36, 36, 1328, 918)
  ctx.strokeStyle = '#facc15'
  ctx.lineWidth = 4
  ctx.strokeRect(62, 62, 1276, 866)

  ctx.textAlign = 'center'

  ctx.fillStyle = '#22d3ee'
  ctx.font = 'bold 26px sans-serif'
  ctx.fillText("SAJAG AI • INDIA'S GAMIFIED CYBER VACCINE", 700, 155)

  ctx.fillStyle = '#f8fafc'
  ctx.font = 'bold 64px sans-serif'
  ctx.fillText('CYBER READINESS CERTIFICATE', 700, 245)

  ctx.fillStyle = '#94a3b8'
  ctx.font = '26px sans-serif'
  ctx.fillText('This certifies that', 700, 325)

  ctx.fillStyle = '#facc15'
  ctx.font = 'bold 72px sans-serif'
  ctx.fillText(name || 'Citizen Defender', 700, 420)

  ctx.fillStyle = '#cbd5e1'
  ctx.font = '26px sans-serif'
  ctx.fillText('has completed practical anti-scam training covering UPI, APK, ITR/RTI & Digital Arrest defense.', 700, 490)

  // Metrics strip
  const boxes = [
    ['CYBER IQ', String(cyberIq), '#22d3ee'],
    ['RANK', rank, '#facc15'],
    ['MISSIONS CLEARED', String(missionsCount), '#34d399'],
  ]
  boxes.forEach(([label, val, color], i) => {
    const x = 140 + i * 380
    ctx.fillStyle = '#0f172a'
    ctx.fillRect(x, 555, 340, 145)
    ctx.strokeStyle = color
    ctx.lineWidth = 3
    ctx.strokeRect(x, 555, 340, 145)
    ctx.fillStyle = '#94a3b8'
    ctx.font = 'bold 20px monospace'
    ctx.fillText(label, x + 170, 608)
    ctx.fillStyle = color
    ctx.font = i === 1 ? 'bold 22px sans-serif' : 'bold 48px sans-serif'
    ctx.fillText(val, x + 170, 668)
  })

  // Verification footer
  ctx.fillStyle = '#94a3b8'
  ctx.font = '22px monospace'
  const dateStr = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
  ctx.fillText(`VERIFICATION ID: ${verificationId}    |    ISSUED: ${dateStr}`, 700, 815)

  ctx.fillStyle = '#10b981'
  ctx.font = 'bold 22px sans-serif'
  ctx.fillText('National Cyber Crime Helpline: 1930  •  cybercrime.gov.in  •  Sanchar Saathi (Chakshu)', 700, 875)

  const link = document.createElement('a')
  link.download = `sajag-cyber-certificate-${verificationId}.png`
  link.href = canvas.toDataURL('image/png')
  link.click()
}

export default function CertificateCard({ defaultName = '', cyberIq = 100, missionsCount = 0, language = 'en' }) {
  const isHindi = language === 'hi'
  const [name, setName] = useState(defaultName || '')
  const unlocked = missionsCount >= 3
  const rank = getRank(cyberIq, missionsCount)
  const verificationId = makeVerificationId(name || defaultName || 'Citizen', cyberIq, missionsCount)

  return (
    <section
      style={{
        borderRadius: '14px',
        border: unlocked ? '1px solid rgba(52, 211, 153, 0.55)' : '1px solid rgba(148, 163, 184, 0.2)',
        background: unlocked
          ? 'linear-gradient(135deg, rgba(6, 78, 59, 0.45), rgba(15, 23, 42, 0.96))'
          : '#0f172a',
        padding: '20px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
      }}
    >
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
        <div>
          <span style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', color: unlocked ? '#34d399' : '#facc15' }}>
            {unlocked ? (isHindi ? 'सर्टिफिकेट अनलॉक हो गया' : 'CERTIFICATE UNLOCKED') : (isHindi ? '3 मिशन पूरे करके अनलॉक करें' : 'COMPLETE 3 MISSIONS TO UNLOCK')}
          </span>
          <h3 style={{ margin: '4px 0 0', fontSize: '20px', color: '#f8fafc' }}>
            {isHindi ? 'सजग AI साइबर रेडीनेस प्रमाणपत्र' : 'SAJAG Cyber Readiness Certificate'}
          </h3>
        </div>
        <span style={{ fontSize: '12px', fontWeight: 700, color: '#cbd5e1', padding: '5px 10px', borderRadius: '999px', border: '1px solid rgba(148,163,184,0.28)' }}>
          {missionsCount}/3+ {isHindi ? 'मिशन' : 'missions'} · IQ {cyberIq}
        </span>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={isHindi ? 'प्रमाणपत्र पर दिखने वाला नाम' : 'Enter your name for the certificate'}
          style={{
            flex: '1 1 220px',
            padding: '10px 12px',
            borderRadius: '10px',
            border: '1px solid rgba(148, 163, 184, 0.3)',
            background: '#0b1120',
            color: '#f8fafc',
            fontSize: '13px',
          }}
        />
        <button
          type="button"
          className="ms-btn ms-btn-primary"
          disabled={!unlocked}
          onClick={() =>
            downloadCertificatePng({
              name: name.trim() || defaultName || 'Citizen Defender',
              cyberIq,
              rank,
              missionsCount,
              verificationId,
            })
          }
          style={{ opacity: unlocked ? 1 : 0.5, cursor: unlocked ? 'pointer' : 'not-allowed' }}
        >
          {isHindi ? 'प्रमाणपत्र PNG डाउनलोड करें' : 'Download Cyber Readiness Certificate'}
        </button>
      </div>

      <div style={{ fontSize: '11px', color: '#94a3b8', display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
        <span>Rank: <strong style={{ color: '#facc15' }}>{rank}</strong></span>
        <span>ID: <strong style={{ color: '#22d3ee' }}>{verificationId}</strong></span>
      </div>
    </section>
  )
}
