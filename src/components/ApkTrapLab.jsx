import { useState } from 'react'
import { ApkPermissionHunter, ApkRiskScorer } from './labs/ApkGuardModes.jsx'
import AdaptiveQuizLab from './shared/AdaptiveQuizLab.jsx'
import { getStrings } from '../lib/i18n.js'

const PERMISSION_INFO = {
  READ_SMS: {
    en: 'Lets an attacker silently read every incoming SMS — including bank OTPs and debit alerts.',
    hi: 'ठग को आपके फोन के सभी SMS और बैंक OTP चुपचाप पढ़ने की अनुमति देता है।',
  },
  RECEIVE_SMS: {
    en: 'Lets malware intercept OTP messages in real time and forward them to scammers.',
    hi: 'OTP आते ही उसे बीच में रोककर सीधे ठग के पास भेजने की क्षमता देता है।',
  },
  'Accessibility Service': {
    en: 'Allows full screen reading, auto-tapping buttons, and controlling banking/UPI apps behind your back.',
    hi: 'आपकी पूरी स्क्रीन देखने और बिना आपकी मर्जी के बैंक/UPI ऐप के बटन दबाने की खतरनाक ताकत देता है।',
  },
  READ_CONTACTS: {
    en: 'Steals your family and friends’ numbers so scammers can forward the same malware to them.',
    hi: 'आपके परिवार व दोस्तों के नंबर चुराकर उन्हीं के नाम पर यही वायरस आगे फैलाता है।',
  },
  'Overlay / Draw over other apps': {
    en: 'Displays fake login or UPI PIN screens on top of real apps to capture your passwords.',
    hi: 'असली बैंक ऐप के ऊपर नकली पासवर्ड/PIN स्क्रीन दिखाकर आपकी जानकारी चुराता है।',
  },
  'Device Admin': {
    en: 'Locks down the app so normal uninstall fails, making malware hard to remove.',
    hi: 'ऐप को फोन से आसानी से Uninstall होने से रोक देता है और फोन पर कब्जा मजबूत करता है।',
  },
  'Notification Access': {
    en: 'Reads WhatsApp messages, email alerts, and OTP previews straight from your notification bar.',
    hi: 'नोटिफिकेशन पट्टी में दिखने वाले OTP, बैंक अलर्ट और व्हाट्सएप मैसेज पढ़ लेता है।',
  },
}

const ROUNDS = [
  {
    id: 'wedding-apk',
    baseName: 'Shubh_Vivah_Invitation',
    ext: '.apk',
    size: '4.8 MB',
    isScam: true,
    savedValue: 10000,
    senderEn: 'Unknown Number (+00 00000 00000)',
    senderHi: 'अनजान नंबर (+00 00000 00000)',
    messageEn: 'Namaste! Aapko parivar sahit aana hai! Open the attached card to see venue & timing.',
    messageHi: 'नमस्ते! आपको परिवार सहित आना है! शादी की तारीख और पता देखने के लिए साथ भेजा कार्ड खोलें।',
    permissions: ['READ_SMS', 'RECEIVE_SMS', 'Accessibility Service'],
    rightEn: 'Blocked & Deleted! You caught a classic wedding-card .apk malware trap.',
    rightHi: 'ब्लॉक और डिलीट! आपने शादी कार्ड के नाम पर छिपे .apk वायरस को रोक दिया।',
    wrongEn: 'Device Compromised! Installing wedding-card .apk lets scammers steal SMS OTPs and hijack WhatsApp.',
    wrongHi: 'फोन खतरे में! शादी कार्ड .apk इंस्टॉल करते ही ठग आपके SMS OTP चुरा सकते हैं और WhatsApp हैक कर लेते हैं।',
    clueEn: 'Real wedding invitations are always image (.jpg/.png) or .pdf files — never an installable .apk app.',
    clueHi: 'असली शादी कार्ड हमेशा फोटो (.jpg/.png) या .pdf होते हैं — कभी इंस्टॉल होने वाली .apk फाइल नहीं।',
  },
  {
    id: 'challan-apk',
    baseName: 'Parivahan_EChallan_UP32',
    ext: '.apk',
    size: '6.2 MB',
    isScam: true,
    savedValue: 8000,
    senderEn: 'Traffic Notice (+00 00000 00000)',
    senderHi: 'ट्रैफिक नोटिस (+00 00000 00000)',
    messageEn: '₹2,000 Traffic Challan Pending — open attached file immediately to see vehicle photo & receipt.',
    messageHi: '₹2,000 का ट्रैफिक चालान बाकी है — गाड़ी की फोटो और रसीद देखने के लिए फाइल तुरंत खोलें।',
    permissions: ['READ_CONTACTS', 'READ_SMS', 'Overlay / Draw over other apps'],
    rightEn: 'Blocked & Deleted! Official e-Challans are checked on parivahan.gov.in, never via .apk attachments.',
    rightHi: 'ब्लॉक और डिलीट! असली ई-चालान parivahan.gov.in पर देखे जाते हैं, कभी .apk फाइल में नहीं आते।',
    wrongEn: 'Device Compromised! Fake challan .apk uses Overlay + READ_SMS to steal banking PINs and OTPs.',
    wrongHi: 'फोन खतरे में! नकली चालान .apk Overlay और READ_SMS से आपके बैंक PIN व OTP चुरा सकता है।',
    clueEn: 'Government traffic departments never send .apk files over messaging chats.',
    clueHi: 'सरकारी ट्रैफिक विभाग कभी भी चैट पर .apk फाइल नहीं भेजता।',
  },
  {
    id: 'bill-pdf',
    baseName: 'Electricity_Bill_Dec2026',
    ext: '.pdf',
    size: '214 KB',
    isScam: false,
    savedValue: 0,
    senderEn: 'State Power Billing Desk (Verified Header)',
    senderHi: 'बिजली बिलिंग डेस्क (सत्यापित हेडर)',
    messageEn: 'Your monthly electricity bill statement for Dec 2026 is attached as a standard PDF document. No app installation required.',
    messageHi: 'दिसंबर 2026 का आपका मासिक बिजली बिल सामान्य PDF दस्तावेज़ के रूप में संलग्न है। किसी ऐप इंस्टॉल की जरूरत नहीं है।',
    permissions: [],
    rightEn: 'Good call! Standard .pdf bills from verified senders requesting zero permissions are safe to view.',
    rightHi: 'सही निर्णय! सत्यापित स्रोत से आई सामान्य .pdf फाइल जिसमें कोई ऐप अनुमति नहीं मांगी गई, सुरक्षित है।',
    wrongEn: 'False alarm! Unlike .apk malware, this is a genuine 214 KB .pdf statement with zero permission prompts.',
    wrongHi: 'गलत अलार्म! यह .apk वायरस नहीं बल्कि बिना किसी ऐप अनुमति वाली एक सामान्य 214 KB की .pdf फाइल थी।',
    clueEn: 'Check both extension (.pdf vs .apk), file size (tiny KB PDF vs multi-MB app), and zero install prompts.',
    clueHi: 'फाइल का एक्सटेंशन (.pdf या .apk), आकार (छोटी KB फाइल बनाम बड़ी MB ऐप) और अनुमतियों को जरूर जांचें।',
  },
  {
    id: 'reward-apk',
    baseName: 'Bank_Reward_Points_Redeem',
    ext: '.apk',
    size: '5.1 MB',
    isScam: true,
    savedValue: 12000,
    senderEn: 'Card Rewards Desk (+00 00000 00000)',
    senderHi: 'कार्ड रिवॉर्ड्स डेस्क (+00 00000 00000)',
    messageEn: 'URGENT: ₹4,999 expiring credit card reward points! Install this app today to redeem cash directly.',
    messageHi: 'जरूरी: आपके ₹4,999 के कार्ड रिवॉर्ड पॉइंट आज खत्म हो रहे हैं! तुरंत कैश पाने के लिए यह ऐप इंस्टॉल करें।',
    permissions: ['Device Admin', 'Notification Access', 'READ_SMS'],
    rightEn: 'Blocked & Deleted! Stopping Device Admin malware saved your banking accounts.',
    rightHi: 'ब्लॉक और डिलीट! Device Admin वाले मालवेयर को रोककर आपने अपने बैंक खाते सुरक्षित रखे।',
    wrongEn: 'Critical Risk! Device Admin + Notification Access + READ_SMS allows near-total phone takeover.',
    wrongHi: 'अति गंभीर खतरा! Device Admin, Notification Access और READ_SMS से ठग पूरे फोन पर कब्जा कर लेते हैं।',
    clueEn: 'Banks never distribute reward redemption apps as .apk files in messaging chats.',
    clueHi: 'कोई भी बैंक रिवॉर्ड पॉइंट लेने के लिए चैट पर .apk फाइल नहीं भेजता।',
  },
]

const HARDENING_CHECKLIST = [
  {
    id: 'unknown_apps',
    en: 'Disable "Install Unknown Apps" permission for messaging apps & browsers.',
    hi: 'चैट ऐप और ब्राउज़र के लिए "Install Unknown Apps" अनुमति बंद रखें।',
  },
  {
    id: 'play_protect',
    en: 'Keep Google Play Protect turned ON to scan harmful APKs automatically.',
    hi: 'खतरनाक APK पकड़ने के लिए Google Play Protect हमेशा ON रखें।',
  },
  {
    id: 'audit_access',
    en: 'Regularly audit Settings → Accessibility & Device Admin for unfamiliar apps.',
    hi: 'समय-समय पर Settings → Accessibility और Device Admin में अनजान ऐप्स जांचते रहें।',
  },
]

const COPY = {
  en: {
    back: 'Back',
    goldenRule: 'GOLDEN RULE: Wedding cards, challans & bills are NEVER .apk files. Never install apps from WhatsApp.',
    labBadge: 'SAJAG ANDROID LAB • SAFE SIMULATION',
    title: 'APK & Permission Trap Lab',
    subtitle: 'Inspect realistic file attachments and dangerous Android permissions before tapping. Zero real files are ever downloaded.',
    blockedLabel: 'Threats Blocked',
    roundLabel: 'Round',
    inspectBtn: '🔍 Inspect Requested Permissions',
    hidePermBtn: 'Hide Permissions',
    noPerms: 'No app-install or Android permissions requested (standard document viewer only).',
    extDanger: 'DANGEROUS EXECUTABLE (.apk)',
    extSafe: 'DOCUMENT FORMAT (.pdf)',
    installBtn: 'Install / Open File',
    blockBtn: 'Block & Delete Immediately',
    correctTag: 'SMART DEFENSE!',
    wrongTag: 'MALWARE / FALSE-ALARM ALERT',
    emergencyTip: 'Already installed an .apk by mistake? Airplane Mode → Uninstall app → Call 1930 immediately.',
    nextBtn: 'Next Attachment',
    finishBtn: 'View Lab Summary',
    summaryTitle: 'Lab Complete!',
    accuracyLabel: 'Accuracy',
    hardeningTitle: '3-Point Android Safety Hardening Checklist',
    replayBtn: 'Replay Lab',
  },
  hi: {
    back: 'वापस',
    goldenRule: 'सुनहरा नियम: शादी का कार्ड, चालान या बिजली बिल कभी .apk फाइल नहीं होता। WhatsApp से कभी ऐप इंस्टॉल न करें।',
    labBadge: 'सजग एंड्रॉइड लैब • सुरक्षित अभ्यास',
    title: 'APK और परमिशन ट्रैप लैब',
    subtitle: 'टैप करने से पहले संदिग्ध फाइल एक्सटेंशन और खतरनाक Android अनुमतियों की जांच करें। कोई असली फाइल डाउनलोड नहीं होती।',
    blockedLabel: 'रोके गए खतरे',
    roundLabel: 'राउंड',
    inspectBtn: '🔍 मांगी गई अनुमतियां जांचें',
    hidePermBtn: 'अनुमतियां छिपाएं',
    noPerms: 'कोई ऐप-इंस्टॉल या SMS अनुमति नहीं मांगी गई (सामान्य दस्तावेज़ फाइल)।',
    extDanger: 'खतरनाक ऐप फाइल (.apk)',
    extSafe: 'सामान्य दस्तावेज़ (.pdf)',
    installBtn: 'इंस्टॉल / फाइल खोलें',
    blockBtn: 'ब्लॉक और तुरंत डिलीट करें',
    correctTag: 'सही बचाव!',
    wrongTag: 'चेतावनी / गलत निर्णय',
    emergencyTip: 'गलती से .apk इंस्टॉल हो जाए तो: तुरंत Airplane Mode चालू करें → ऐप Uninstall करें → 1930 पर कॉल करें।',
    nextBtn: 'अगली फाइल देखें',
    finishBtn: 'सारांश देखें',
    summaryTitle: 'लैब पूरा हुआ!',
    accuracyLabel: 'सटीकता',
    hardeningTitle: '3-पॉइंट एंड्रॉइड सुरक्षा चेकलिस्ट',
    replayBtn: 'फिर से खेलें',
  },
}

function ArrowLeftIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true">
      <path d="M19 12H5" />
      <path d="M12 19l-7-7 7-7" />
    </svg>
  )
}

function FileIcon({ isApk }) {
  return (
    <svg width="42" height="42" viewBox="0 0 40 40" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
      <path d="M8 4h16l8 8v24H8V4z" fill={isApk ? '#fee2e2' : '#dcfce7'} stroke="#111111" strokeWidth="2.8" />
      <path d="M24 4v8h8" fill={isApk ? '#dc2626' : '#15803d'} stroke="#111111" strokeWidth="2.4" />
      <text
        x="20"
        y="27"
        textAnchor="middle"
        fontSize="8.5"
        fontWeight="800"
        fill={isApk ? '#7f1d1d' : '#14532d'}
        style={{ fontFamily: "var(--font-mono, 'Space Mono', monospace)" }}
      >
        {isApk ? 'APK' : 'PDF'}
      </text>
    </svg>
  )
}

export default function ApkTrapLab({ language = 'en', onComplete, onBack }) {
  const isHindi = language === 'hi'
  const t = isHindi ? COPY.hi : COPY.en

  const [mode, setMode] = useState('drill') // classic | drill | tool
  const [roundIndex, setRoundIndex] = useState(0)
  const [correctCount, setCorrectCount] = useState(0)
  const [threatsBlocked, setThreatsBlocked] = useState(0)
  const [moneySaved, setMoneySaved] = useState(0)
  const [showPerms, setShowPerms] = useState(false)
  const [decision, setDecision] = useState(null) // 'install' | 'block' | null
  const [finished, setFinished] = useState(false)
  const [hardening, setHardening] = useState({})

  const round = ROUNDS[roundIndex]
  const isApk = round.ext === '.apk'
  const isRightDecision =
    decision !== null && ((round.isScam && decision === 'block') || (!round.isScam && decision === 'install'))

  function handleChoice(choice) {
    if (decision !== null) return
    const correct = (round.isScam && choice === 'block') || (!round.isScam && choice === 'install')
    setDecision(choice)
    if (correct) {
      setCorrectCount((prev) => prev + 1)
      if (round.isScam) {
        setThreatsBlocked((prev) => prev + 1)
        setMoneySaved((prev) => prev + round.savedValue)
      }
    }
  }

  function handleNext() {
    if (roundIndex + 1 >= ROUNDS.length) {
      const passed = correctCount >= 3
      setFinished(true)
      onComplete?.({
        passed,
        scoreDelta: passed ? correctCount * 10 : -10,
        moneySaved,
      })
    } else {
      setRoundIndex((prev) => prev + 1)
      setDecision(null)
      setShowPerms(false)
    }
  }

  function handleReplay() {
    setRoundIndex(0)
    setCorrectCount(0)
    setThreatsBlocked(0)
    setMoneySaved(0)
    setShowPerms(false)
    setDecision(null)
    setFinished(false)
  }

  function toggleHardening(id) {
    setHardening((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  return (
    <section className="apk-wrap" aria-label={t.title}>
      <style>{`
        .apk-wrap {
          width: 100%;
          max-width: 880px;
          margin: 0 auto;
          padding: 16px;
          display: flex;
          flex-direction: column;
          gap: 18px;
        }
        .apk-card {
          background: var(--surface, #ffffff);
          border: 3px solid var(--ink, #111111);
          box-shadow: 6px 6px 0 var(--ink, #111111);
          padding: 20px;
        }
        .apk-rule-banner {
          background: #111111;
          color: #facc15;
          border: 3px solid #111111;
          box-shadow: 5px 5px 0 #dc2626;
          padding: 14px 18px;
          font-size: 14px;
          font-weight: 700;
          line-height: 1.45;
          text-align: center;
        }
        .apk-title {
          margin: 10px 0 0;
          font-family: var(--font-display, 'Barlow Condensed', sans-serif);
          font-weight: 800;
          font-size: 32px;
          line-height: 1.08;
          text-transform: uppercase;
        }
        .apk-subtitle {
          margin: 6px 0 0;
          font-size: 13px;
          line-height: 1.5;
          color: var(--ink-muted, #333333);
        }
        .apk-chat-bubble {
          border: 4px solid #111111;
          background: var(--surface-low, #f2ede0);
          padding: 16px;
          display: flex;
          flex-direction: column;
          gap: 12px;
          margin-top: 14px;
        }
        .apk-file-box {
          border: 3px solid #111111;
          background: #ffffff;
          padding: 14px;
          display: flex;
          align-items: center;
          gap: 14px;
          flex-wrap: wrap;
        }
        .apk-ext-pill {
          display: inline-block;
          padding: 1px 6px;
          margin-left: 2px;
          border: 2px solid #111111;
          font-weight: 700;
        }
        .apk-perm-drawer {
          border: 3px solid #111111;
          background: #ffffff;
          padding: 14px;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .apk-actions {
          display: grid;
          grid-template-columns: 1fr;
          gap: 12px;
          margin-top: 16px;
        }
        .apk-check-row {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          padding: 12px;
          border: 3px solid #111111;
          background: #ffffff;
          cursor: pointer;
          text-align: left;
          font-size: 13px;
          font-weight: 700;
          line-height: 1.45;
        }
        .apk-check-row.is-done {
          background: #dcfce7;
          color: #14532d;
        }
        @media (min-width: 600px) {
          .apk-title {
            font-size: 38px;
          }
          .apk-actions {
            grid-template-columns: 1fr 1fr;
          }
        }
      `}</style>

      {/* 1. Golden Rule Header Banner */}
      <div className="apk-rule-banner" role="note">
        {t.goldenRule}
      </div>

      <header className="apk-card">
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            <span className="badge badge-primary">{t.labBadge}</span>
            <span className="badge badge-safe">
              {t.blockedLabel}: {threatsBlocked}/3
            </span>
            <span className="badge badge-yellow">
              {t.roundLabel}: {Math.min(roundIndex + 1, ROUNDS.length)}/{ROUNDS.length}
            </span>
          </div>
          <button
            type="button"
            className="brutal-btn btn-surface"
            onClick={() => onBack?.()}
            style={{ padding: '10px 14px', fontSize: '13px' }}
          >
            <ArrowLeftIcon />
            <span>{t.back}</span>
          </button>
        </div>
        <h2 className="apk-title">{t.title}</h2>
        <p className="apk-subtitle">{t.subtitle}</p>
      </header>

      <div role="tablist" aria-label="APK Guard modes" style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
        {[
          ['drill', isHindi ? '60s रैपिड ड्रिल' : '60s Rapid Drill'],
          ['tool', isHindi ? 'लाइव ऑटोमेशन टूल' : 'Live Automation Tool'],
          ['classic', isHindi ? 'क्लासिक लैब' : 'Classic Lab'],
          ['adaptive', getStrings(language).adaptiveQuizTab],
        ].map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={mode === key}
            className={`brutal-btn ${mode === key ? 'btn-primary' : 'btn-surface'}`}
            onClick={() => setMode(key)}
            style={{ padding: '9px 13px', fontSize: '12px', flex: '1 1 110px' }}
          >
            {label}
          </button>
        ))}
      </div>

      {mode === 'drill' && <ApkPermissionHunter language={language} />}
      {mode === 'tool' && <ApkRiskScorer language={language} />}
      {mode === 'adaptive' && <AdaptiveQuizLab siteContext="apk" language={language} />}

      {/* 2. Lab Rounds or End Summary */}
      {mode === 'classic' && (finished ? (
        <section className="apk-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px', background: correctCount >= 3 ? '#dcfce7' : '#FACC15' }}>
          <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '12px', fontWeight: 700, letterSpacing: '0.8px', textTransform: 'uppercase' }}>
              {t.summaryTitle}
            </span>
            <div style={{ fontFamily: "var(--font-display, 'Barlow Condensed', sans-serif)", fontSize: '52px', fontWeight: 800, lineHeight: 1 }}>
              {correctCount} / {ROUNDS.length}
            </div>
            <span className="badge badge-white">
              {t.accuracyLabel}: {Math.round((correctCount / ROUNDS.length) * 100)}%
            </span>
          </div>

          <div style={{ borderTop: '3px solid #111111', paddingTop: '14px' }}>
            <div style={{ fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.7px', marginBottom: '10px' }}>
              {t.hardeningTitle}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {HARDENING_CHECKLIST.map((item) => {
                const done = Boolean(hardening[item.id])
                return (
                  <label key={item.id} className={`apk-check-row${done ? ' is-done' : ''}`}>
                    <input
                      type="checkbox"
                      checked={done}
                      onChange={() => toggleHardening(item.id)}
                      style={{ width: '20px', height: '20px', flexShrink: 0, accentColor: '#15803d' }}
                    />
                    <span>{isHindi ? item.hi : item.en}</span>
                  </label>
                )
              })}
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'center' }}>
            <button type="button" className="brutal-btn btn-primary" onClick={handleReplay}>
              {t.replayBtn}
            </button>
            <button type="button" className="brutal-btn btn-surface" onClick={() => onBack?.()}>
              {t.back}
            </button>
          </div>
        </section>
      ) : (
        <section className="apk-card">
          <div className="apk-chat-bubble">
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '8px', borderBottom: '2px solid #111111', paddingBottom: '8px' }}>
              <strong style={{ fontSize: '13px' }}>{isHindi ? round.senderHi : round.senderEn}</strong>
              <span
                style={{
                  fontSize: '10px',
                  fontWeight: 700,
                  padding: '3px 8px',
                  border: '2px solid #111111',
                  background: isApk ? '#fee2e2' : '#dcfce7',
                  color: isApk ? '#7f1d1d' : '#14532d',
                }}
              >
                {isApk ? t.extDanger : t.extSafe}
              </span>
            </div>

            <p style={{ margin: 0, fontSize: '14px', lineHeight: 1.5, fontWeight: 700 }}>
              {isHindi ? round.messageHi : round.messageEn}
            </p>

            <div className="apk-file-box">
              <FileIcon isApk={isApk} />
              <div style={{ flex: '1 1 200px', minWidth: 0 }}>
                <div style={{ fontSize: '14px', fontWeight: 700, wordBreak: 'break-all' }}>
                  <span>{round.baseName}</span>
                  <span
                    className="apk-ext-pill"
                    style={{
                      background: isApk ? '#dc2626' : '#15803d',
                      color: '#ffffff',
                    }}
                  >
                    {round.ext}
                  </span>
                </div>
                <div style={{ fontSize: '12px', color: 'var(--ink-muted, #333333)', marginTop: '4px', fontWeight: 700 }}>
                  {round.size}
                </div>
              </div>
              <button
                type="button"
                className="brutal-btn btn-yellow"
                onClick={() => setShowPerms((prev) => !prev)}
                style={{ padding: '8px 12px', fontSize: '12px' }}
              >
                {showPerms ? t.hidePermBtn : t.inspectBtn}
              </button>
            </div>

            {showPerms && (
              <div className="apk-perm-drawer">
                {round.permissions.length === 0 ? (
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#14532d' }}>{t.noPerms}</div>
                ) : (
                  round.permissions.map((perm) => (
                    <div
                      key={perm}
                      style={{
                        border: '2px solid #111111',
                        background: '#FEE2E2',
                        padding: '10px 12px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '3px',
                      }}
                    >
                      <strong style={{ fontSize: '12px', color: '#7f1d1d' }}>{perm}</strong>
                      <span style={{ fontSize: '12px', lineHeight: 1.45, color: '#111111' }}>
                        {PERMISSION_INFO[perm] ? (isHindi ? PERMISSION_INFO[perm].hi : PERMISSION_INFO[perm].en) : perm}
                      </span>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          {decision === null ? (
            <div className="apk-actions">
              <button
                type="button"
                className="brutal-btn btn-surface"
                onClick={() => handleChoice('install')}
              >
                {t.installBtn}
              </button>
              <button
                type="button"
                className="brutal-btn btn-danger"
                onClick={() => handleChoice('block')}
              >
                {t.blockBtn}
              </button>
            </div>
          ) : (
            <div
              role="status"
              style={{
                marginTop: '16px',
                border: '3px solid #111111',
                background: isRightDecision ? '#dcfce7' : '#fee2e2',
                color: isRightDecision ? '#14532d' : '#7f1d1d',
                padding: '16px',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
              }}
            >
              <div style={{ fontSize: '12px', fontWeight: 700, letterSpacing: '0.8px' }}>
                {isRightDecision ? t.correctTag : t.wrongTag}
              </div>
              <strong style={{ fontSize: '15px', lineHeight: 1.4 }}>
                {isRightDecision
                  ? isHindi
                    ? round.rightHi
                    : round.rightEn
                  : isHindi
                    ? round.wrongHi
                    : round.wrongEn}
              </strong>
              <p style={{ margin: 0, fontSize: '13px', lineHeight: 1.5 }}>
                {isHindi ? round.clueHi : round.clueEn}
              </p>
              {round.isScam && (
                <div style={{ border: '2px solid #111111', background: '#FACC15', color: '#111111', padding: '10px 12px', fontSize: '12px', fontWeight: 700 }}>
                  {t.emergencyTip}
                </div>
              )}
              <button
                type="button"
                className="brutal-btn btn-primary"
                onClick={handleNext}
                style={{ alignSelf: 'flex-start', padding: '10px 18px', fontSize: '14px' }}
              >
                {roundIndex + 1 >= ROUNDS.length ? t.finishBtn : t.nextBtn}
              </button>
            </div>
          )}
        </section>
      ))}
    </section>
  )
}
