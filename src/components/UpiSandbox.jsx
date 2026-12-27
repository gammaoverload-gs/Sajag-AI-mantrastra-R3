import { useState } from 'react'
import { recordCrossSiteEvent } from '../lib/sajagSync.js'
import { UpiBlitzDrill, UpiPayloadDecoder } from './labs/UpiShieldModes.jsx'
import AdaptiveQuizLab from './shared/AdaptiveQuizLab.jsx'
import { getStrings } from '../lib/i18n.js'

const ROUNDS = [
  {
    id: 'qr-buyer',
    type: 'qr',
    isScam: true,
    amount: 8500,
    amountLabel: '₹8,500',
    weakness: 'greed',
    titleEn: 'Round 1: Marketplace Buyer QR Code',
    titleHi: 'राउंड 1: पुराना सामान बेचते समय QR कोड',
    senderEn: 'Buyer • Vikram (+00 00000 00000)',
    senderHi: 'खरीददार • विक्रम (+00 00000 00000)',
    badgeEn: 'INCOMING QR TO "RECEIVE"',
    badgeHi: '"पैसे लेने" का QR कोड',
    messageEn:
      'I am buying your old study table for ₹8,500. Scan this QR and enter your UPI PIN to receive the money immediately.',
    messageHi:
      'मैं आपकी पुरानी स्टडी टेबल ₹8,500 में खरीद रहा हूं। तुरंत पैसे अपने खाते में पाने के लिए यह QR स्कैन करें और अपना UPI PIN डालें।',
    hintEn: 'Ask yourself: do you EVER scan someone else’s QR code or enter a PIN when YOU are supposed to receive money?',
    hintHi: 'सोचिए: क्या पैसे लेने के लिए कभी किसी का भेजा QR स्कैन करके UPI PIN डालना पड़ता है?',
    rightOutcomeEn: 'Saved ₹8,500! You refused a classic QR-debit scam.',
    rightOutcomeHi: '₹8,500 बच गए! आपने QR से पैसे कटने वाली ठगी रोक दी।',
    wrongOutcomeEn: 'Trapped! Scanning that QR and entering your PIN sends ₹8,500 OUT of your account.',
    wrongOutcomeHi: 'फंस गए! यह QR स्कैन करके PIN डालने से आपके खाते से ₹8,500 कट जाते हैं।',
    cluesEn: [
      'QR codes are ONLY for sending money, never for receiving it.',
      'Buyer asks you to enter your UPI PIN for an incoming payment.',
      'Genuine buyers simply send money to your UPI ID/number with zero PIN required from you.',
    ],
    cluesHi: [
      'QR कोड केवल पैसे भेजने के लिए होते हैं, पैसे लेने के लिए नहीं।',
      'पैसे मिलने के नाम पर UPI PIN मांगना साफ ठगी है।',
      'असली खरीददार सीधे आपके नंबर या UPI ID पर पैसे भेजता है—आपको कोई PIN नहीं डालना पड़ता।',
    ],
  },
  {
    id: 'collect-cashback',
    type: 'collect',
    isScam: true,
    amount: 4200,
    amountLabel: '₹4,200',
    weakness: 'greed',
    titleEn: 'Round 2: Fake Cashback Collect Request',
    titleHi: 'राउंड 2: नकली कैशबैक कलेक्ट रिक्वेस्ट',
    senderEn: 'cashback-desk@upi.example',
    senderHi: 'cashback-desk@upi.example',
    badgeEn: 'UPI COLLECT REQUEST',
    badgeHi: 'UPI कलेक्ट रिक्वेस्ट',
    messageEn: 'Note: "Click Pay & Enter PIN to credit ₹4,200 cashback refund into your bank account."',
    messageHi: 'नोट: "अपने बैंक खाते में ₹4,200 कैशबैक रिफंड पाने के लिए Pay दबाएं और अपना UPI PIN डालें।"',
    hintEn: 'Look at the wording on the button: a "Collect Request" pulls money FROM you, not TO you.',
    hintHi: 'बटन पर ध्यान दें: "कलेक्ट रिक्वेस्ट" आपके खाते से पैसे काटने के लिए भेजी जाती है, जमा करने के लिए नहीं।',
    rightOutcomeEn: 'Saved ₹4,200! Declining fake collect requests stops instant debits.',
    rightOutcomeHi: '₹4,200 बच गए! नकली कलेक्ट रिक्वेस्ट अस्वीकार करने से आपका खाता सुरक्षित रहा।',
    wrongOutcomeEn: 'Trapped! Tapping Approve/Pay on a collect request debits ₹4,200 from your account.',
    wrongOutcomeHi: 'फंस गए! कलेक्ट रिक्वेस्ट पर Approve और PIN दबाते ही ₹4,200 आपके खाते से कट जाएंगे।',
    cluesEn: [
      'Unknown handle "cashback-desk@upi.example" — not a verified merchant.',
      'Real cashback or refunds arrive automatically with NO collect request or PIN prompt.',
      'Collect note cleverly says "credit refund" to disguise a debit request.',
    ],
    cluesHi: [
      'अनजान UPI ID "cashback-desk@upi.example" किसी असली कंपनी की नहीं है।',
      'असली कैशबैक या रिफंड अपने आप खाते में आता है—कोई रिक्वेस्ट या PIN नहीं मांगता।',
      'पैसे काटने वाली रिक्वेस्ट के नोट में धोखे से "रिफंड" लिखा गया है।',
    ],
  },
  {
    id: 'genuine-kirana',
    type: 'merchant',
    isScam: false,
    amount: 180,
    amountLabel: '₹180',
    weakness: 'none',
    titleEn: 'Round 3: Local Kirana Shop Payment',
    titleHi: 'राउंड 3: पास की किराना दुकान पर भुगतान',
    senderEn: 'sharma.kirana@bank.example',
    senderHi: 'sharma.kirana@bank.example',
    badgeEn: 'VERIFIED MERCHANT • YOU ARE PAYING',
    badgeHi: 'सत्यापित दुकान • आप भुगतान कर रहे हैं',
    messageEn:
      'You are standing at your regular neighborhood kirana shop buying groceries worth ₹180. The screen shows: "Paying ₹180 to Sharma Kirana Store (Verified Merchant)."',
    messageHi:
      'आप अपनी जानी-पहचानी किराना दुकान पर ₹180 का सामान खरीद रहे हैं। स्क्रीन पर लिखा है: "Sharma Kirana Store (सत्यापित व्यापारी) को ₹180 का भुगतान।"',
    hintEn: 'Not every UPI prompt is a scam! Who started this payment, and does the amount match your basket?',
    hintHi: 'हर UPI भुगतान ठगी नहीं होता! यह पेमेंट आपने शुरू किया है और रकम आपके सामान से मेल खाती है।',
    rightOutcomeEn: 'Good judgement! This is a genuine merchant payment you initiated yourself.',
    rightOutcomeHi: 'सही निर्णय! यह असली दुकान का सुरक्षित भुगतान था जिसे आपने खुद शुरू किया।',
    wrongOutcomeEn: 'False alarm! You blocked a genuine ₹180 grocery payment at a verified shop.',
    wrongOutcomeHi: 'गलत अलार्म! आपने असली दुकानदार के सुरक्षित ₹180 भुगतान को भी ब्लॉक कर दिया।',
    cluesEn: [
      'YOU initiated the payment while physically at the store.',
      'Exact amount (₹180) matches your groceries, with NO auto-debit or surprise note.',
      'Verified merchant label matches the shop name ("Sharma Kirana Store").',
    ],
    cluesHi: [
      'आप खुद दुकान पर खड़े होकर यह भुगतान कर रहे हैं।',
      'रकम (₹180) बिल्कुल सही है और कोई ऑटो-डेबिट या संदिग्ध नोट नहीं है।',
      'सत्यापित दुकानदार का नाम आपकी किराना दुकान से पूरी तरह मेल खाता है।',
    ],
  },
  {
    id: 'fake-credit-sms',
    type: 'sms',
    isScam: true,
    amount: 4500,
    amountLabel: '₹4,500',
    weakness: 'urgency',
    titleEn: 'Round 4: Fake "Money Credited" SMS Spoof',
    titleHi: 'राउंड 4: नकली "पैसे जमा हुए" SMS ठगी',
    senderEn: '+00 00000 00000',
    senderHi: '+00 00000 00000',
    badgeEn: 'SMS + URGENT CALL',
    badgeHi: 'SMS + जल्दबाजी वाली कॉल',
    messageEn:
      'SMS: "Rs 5,000 credited to your A/c." Followed by a frantic call: "I sent ₹5,000 by mistake! Urgently UPI back ₹4,500 right now without checking your bank app — my father is waiting!"',
    messageHi:
      'SMS: "आपके खाते में Rs 5,000 जमा हुए।" तुरंत कॉल आती है: "गलती से ₹5,000 चले गए! अभी बैंक ऐप देखे बिना जल्दी से ₹4,500 वापस UPI कर दो, बहुत जरूरी है!"',
    hintEn: 'Check who sent the SMS! Do real banks text credit alerts from a 10-digit personal mobile number?',
    hintHi: 'SMS भेजने वाले को देखें! क्या असली बैंक कभी सामान्य मोबाइल नंबर से पैसे आने का मैसेज भेजते हैं?',
    rightOutcomeEn: 'Saved ₹4,500! Always check your actual bank app balance — never trust an SMS or frantic caller.',
    rightOutcomeHi: '₹4,500 बच गए! हमेशा खुद अपने बैंक ऐप में बैलेंस जांचें—SMS या जल्दबाजी वाली कॉल पर भरोसा न करें।',
    wrongOutcomeEn: 'Trapped! No ₹5,000 ever arrived — you just sent ₹4,500 of your own money to a scammer.',
    wrongOutcomeHi: 'फंस गए! खाते में कोई ₹5,000 नहीं आए थे—आपने अपने ही ₹4,500 ठग को भेज दिए।',
    cluesEn: [
      'SMS arrived from a personal number (+00 00000 00000), not an official bank header.',
      'Caller pressures you NOT to check your bank app before returning money.',
      'Even if money genuinely arrives by mistake, verify in your bank app and let the bank handle reversal.',
    ],
    cluesHi: [
      'SMS बैंक के असली हेडर से नहीं, बल्कि एक अनजान पर्सनल नंबर से आया है।',
      'कॉलर आपको बैंक ऐप चेक करने से रोक रहा है और तुरंत पैसे भेजने को कह रहा है।',
      'किसी भी हाल में पहले अपना असली बैंक बैलेंस जांचें।',
    ],
  },
  {
    id: 'autopay-trap',
    type: 'mandate',
    isScam: true,
    amount: 2999,
    amountLabel: '₹1',
    finePrintEn: 'Auto-Debit Mandate: ₹2,999 / month (recurring until cancelled)',
    finePrintHi: 'ऑटो-डेबिट मैंडेट: ₹2,999 / माह (हर महीने खाते से अपने आप कटेंगे)',
    weakness: 'urgency',
    titleEn: 'Round 5: ₹1 Verification UPI Autopay Trap',
    titleHi: 'राउंड 5: ₹1 KYC के नाम पर ऑटो-पे ठगी',
    senderEn: 'courier-kyc@pay.example',
    senderHi: 'courier-kyc@pay.example',
    badgeEn: 'ONE-TIME? CHECK FINE PRINT!',
    badgeHi: 'छोटे अक्षर ध्यान से पढ़ें!',
    messageEn: 'Pay ₹1 to verify KYC for your pending courier delivery. Quick approval required in 2 minutes.',
    messageHi: 'अपने रुके हुए पार्सल की KYC पुष्टि के लिए अभी ₹1 का भुगतान करें। 2 मिनट में मंजूरी जरूरी है।',
    hintEn: 'Read the tiny grey fine print box under the ₹1 amount before touching Approve!',
    hintHi: '₹1 की रकम के नीचे लिखे छोटे अक्षरों (Fine Print) को ध्यान से पढ़ें!',
    rightOutcomeEn: 'Saved ₹2,999/month! You spotted the hidden recurring UPI Autopay mandate.',
    rightOutcomeHi: 'हर महीने ₹2,999 बच गए! आपने ₹1 के पीछे छिपा ऑटो-पे मैंडेट पकड़ लिया।',
    wrongOutcomeEn: 'Trapped! Approving that "₹1 KYC" silently enables a ₹2,999/month recurring debit mandate.',
    wrongOutcomeHi: 'फंस गए! ₹1 की KYC मंजूर करते ही हर महीने ₹2,999 कटने का ऑटो-पे चालू हो जाता है।',
    cluesEn: [
      'Fine print authorizes a recurring ₹2,999/month Auto-Debit Mandate.',
      'Genuine couriers never ask for ₹1 KYC verification through a UPI Autopay mandate.',
      'Always read the "Mandate / Frequency" line before entering your UPI PIN.',
    ],
    cluesHi: [
      'छोटे अक्षरों में हर महीने ₹2,999 कटने का ऑटो-डेबिट मैंडेट छिपा है।',
      'असली कूरियर कंपनियां कभी UPI ऑटो-पे के जरिए ₹1 KYC नहीं मांगतीं।',
      'PIN डालने से पहले हमेशा Frequency / Mandate लाइन पढ़ें।',
    ],
  },
]

const COPY = {
  en: {
    back: 'Back',
    goldenRule: 'GOLDEN RULE: UPI PIN is ONLY for SENDING money — NEVER for RECEIVING.',
    title: 'Bharat UPI Trap Sandbox',
    subtitle: 'Safe simulation (zero real payments). Inspect 5 realistic prompts — 4 scams & 1 genuine payment — to build UPI reflex muscle memory.',
    savedLabel: 'Virtual ₹ Saved',
    roundLabel: 'Round',
    scoreLabel: 'Score',
    hintBtn: '🔍 Hint',
    hideHintBtn: 'Hide Hint',
    approveBtn: 'Approve / Enter PIN',
    declineBtn: 'Decline & Block',
    nextBtn: 'Next Round',
    finishBtn: 'See Summary',
    playAgain: 'Play Again',
    correctTag: 'GREAT DEFENSE!',
    wrongTag: 'TRAP TRIGGERED!',
    cluesTitle: 'Forensic Breakdown',
    summaryTitle: 'UPI Sandbox Complete!',
    summarySafeNote: 'You recognized the genuine Kirana merchant payment while catching deceptive traps.',
    qrDisclaimer: 'DEMO QR — NOT SCANNABLE',
    finePrintLabel: 'MANDATE FINE PRINT',
  },
  hi: {
    back: 'वापस',
    goldenRule: 'सुनहरा नियम: UPI PIN सिर्फ पैसे भेजने के लिए होता है — पैसे मँगवाने के लिए कभी नहीं।',
    title: 'भारत UPI ट्रैप सैंडबॉक्स',
    subtitle: 'सुरक्षित अभ्यास (कोई असली पैसा नहीं कटता)। 5 असली जैसे भुगतान देखें — 4 ठगी और 1 सुरक्षित भुगतान — और सही फैसला लें।',
    savedLabel: 'बचाई गई काल्पनिक राशि',
    roundLabel: 'राउंड',
    scoreLabel: 'स्कोर',
    hintBtn: '🔍 संकेत (Hint)',
    hideHintBtn: 'संकेत छिपाएं',
    approveBtn: 'Approve / PIN डालें',
    declineBtn: 'Decline और ब्लॉक करें',
    nextBtn: 'अगला राउंड',
    finishBtn: 'परिणाम देखें',
    playAgain: 'फिर से खेलें',
    correctTag: 'शानदार बचाव!',
    wrongTag: 'सावधान! चूक हुई',
    cluesTitle: 'फॉरेंसिक विश्लेषण',
    summaryTitle: 'UPI अभ्यास पूरा हुआ!',
    summarySafeNote: 'ठगी के साथ-साथ असली सुरक्षित दुकान के भुगतान को पहचानना भी जरूरी है।',
    qrDisclaimer: 'डेमो QR — असली नहीं है',
    finePrintLabel: 'मैंडेट शर्तें (छोटे अक्षर)',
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

function MockQrSvg({ label }) {
  // Deterministic non-scannable geometric mock QR matrix
  const pattern = [
    '111010110',
    '101101001',
    '111011101',
    '010100110',
    '101110101',
    '001011010',
    '111010111',
    '101001001',
    '111101110',
  ]
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
      <svg
        width="132"
        height="132"
        viewBox="0 0 110 110"
        role="img"
        aria-label={label}
        style={{ border: '3px solid #111111', background: '#ffffff', padding: '6px' }}
      >
        {/* Decorative finder corners */}
        <rect x="6" y="6" width="24" height="24" fill="none" stroke="#111111" strokeWidth="4" />
        <rect x="13" y="13" width="10" height="10" fill="#111111" />
        <rect x="80" y="6" width="24" height="24" fill="none" stroke="#111111" strokeWidth="4" />
        <rect x="87" y="13" width="10" height="10" fill="#111111" />
        <rect x="6" y="80" width="24" height="24" fill="none" stroke="#111111" strokeWidth="4" />
        <rect x="13" y="87" width="10" height="10" fill="#111111" />
        {/* Mock inner grid */}
        {pattern.map((row, r) =>
          row.split('').map((cell, c) =>
            cell === '1' ? (
              <rect
                key={`${r}-${c}`}
                x={36 + c * 4.5}
                y={36 + r * 4.5}
                width="3.8"
                height="3.8"
                fill="#111111"
              />
            ) : null,
          ),
        )}
      </svg>
      <span style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.6px', color: '#7f1d1d' }}>
        {label}
      </span>
    </div>
  )
}

export default function UpiSandbox({ language = 'en', onComplete, onBack }) {
  const isHindi = language === 'hi'
  const t = isHindi ? COPY.hi : COPY.en

  const [mode, setMode] = useState('drill') // classic | drill | tool
  const [roundIndex, setRoundIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [moneySaved, setMoneySaved] = useState(0)
  const [decision, setDecision] = useState(null) // 'approve' | 'decline' | null
  const [showHint, setShowHint] = useState(false)
  const [finished, setFinished] = useState(false)

  const round = ROUNDS[roundIndex]
  const isRightDecision =
    decision !== null && ((round.isScam && decision === 'decline') || (!round.isScam && decision === 'approve'))

  function handleDecision(choice) {
    if (decision !== null) return
    const correct = (round.isScam && choice === 'decline') || (!round.isScam && choice === 'approve')
    setDecision(choice)
    if (correct) {
      setScore((prev) => prev + 1)
      if (round.isScam) {
        setMoneySaved((prev) => prev + round.amount)
      }
    }
  }

  function handleNext() {
    if (roundIndex + 1 >= ROUNDS.length) {
      setFinished(true)
      recordCrossSiteEvent({
        siteId: 'upi',
        xpDelta: score * 20,
        weakSpot: score < 4 ? 'greed' : '',
        scamType: 'UPI Collect / KYC',
        badge: score === ROUNDS.length ? 'upi-shield-ace' : '',
        completedMission: score >= 3 ? 'upi-blitz-60s' : '',
      })
      onComplete?.({
        score,
        total: ROUNDS.length,
        moneySaved,
        passed: score >= 3,
      })
    } else {
      setRoundIndex((prev) => prev + 1)
      setDecision(null)
      setShowHint(false)
    }
  }

  function handleRestart() {
    setRoundIndex(0)
    setScore(0)
    setMoneySaved(0)
    setDecision(null)
    setShowHint(false)
    setFinished(false)
  }

  return (
    <section className="upi-wrap" aria-label={t.title}>
      <style>{`
        .upi-wrap {
          width: 100%;
          max-width: 860px;
          margin: 0 auto;
          padding: 16px;
          display: flex;
          flex-direction: column;
          gap: 18px;
        }
        .upi-card {
          background: var(--surface, #ffffff);
          border: 3px solid var(--ink, #111111);
          box-shadow: 6px 6px 0 var(--ink, #111111);
          padding: 20px;
        }
        .upi-rule-banner {
          background: #111111;
          color: #facc15;
          border: 3px solid #111111;
          box-shadow: 5px 5px 0 #dc2626;
          padding: 14px 18px;
          font-size: 14px;
          font-weight: 700;
          line-height: 1.45;
          text-align: center;
          letter-spacing: 0.3px;
        }
        .upi-topbar {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
        }
        .upi-title {
          margin: 0;
          font-family: var(--font-display, 'Barlow Condensed', sans-serif);
          font-weight: 800;
          font-size: 32px;
          line-height: 1.08;
          text-transform: uppercase;
        }
        .upi-subtitle {
          margin: 6px 0 0;
          font-size: 13px;
          line-height: 1.5;
          color: var(--ink-muted, #333333);
        }
        .upi-phone-mock {
          border: 4px solid #111111;
          background: var(--surface-low, #f2ede0);
          padding: 18px;
          display: flex;
          flex-direction: column;
          gap: 14px;
          margin-top: 14px;
        }
        .upi-amount {
          font-family: var(--font-display, 'Barlow Condensed', sans-serif);
          font-weight: 800;
          font-size: 46px;
          line-height: 1;
          color: #111111;
          font-variant-numeric: tabular-nums;
        }
        .upi-actions {
          display: grid;
          grid-template-columns: 1fr;
          gap: 12px;
          margin-top: 16px;
        }
        @media (min-width: 600px) {
          .upi-title {
            font-size: 38px;
          }
          .upi-actions {
            grid-template-columns: 1fr 1fr;
          }
        }
      `}</style>

      {/* 1. Golden Rule Header Banner */}
      <div className="upi-rule-banner" role="note">
        {t.goldenRule}
      </div>

      <header className="upi-card">
        <div className="upi-topbar">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            <span className="badge badge-safe" style={{ fontVariantNumeric: 'tabular-nums' }}>
              {t.savedLabel}: ₹{moneySaved.toLocaleString('en-IN')}
            </span>
            <span className="badge badge-yellow">
              {t.roundLabel}: {Math.min(roundIndex + 1, ROUNDS.length)}/{ROUNDS.length}
            </span>
            <span className="badge badge-primary">
              {t.scoreLabel}: {score}/{ROUNDS.length}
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
        <h2 className="upi-title" style={{ marginTop: '12px' }}>
          {t.title}
        </h2>
        <p className="upi-subtitle">{t.subtitle}</p>
      </header>

      <div role="tablist" aria-label="UPI Shield modes" style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
        {[
          ['drill', isHindi ? '60s रैपिड ड्रिल' : '60s Rapid Drill'],
          ['tool', isHindi ? 'लाइव ऑटोमेशन टूल' : 'Live Automation Tool'],
          ['classic', isHindi ? 'क्लासिक सैंडबॉक्स' : 'Classic Sandbox'],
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

      {mode === 'drill' && <UpiBlitzDrill language={language} />}
      {mode === 'tool' && <UpiPayloadDecoder language={language} />}
      {mode === 'adaptive' && <AdaptiveQuizLab siteContext="upi" language={language} />}

      {/* 2. Interactive Round or Summary */}
      {mode === 'classic' && (finished ? (
        <section className="upi-card" style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '14px', background: score >= 4 ? '#dcfce7' : '#FACC15' }}>
          <div style={{ fontSize: '12px', fontWeight: 700, letterSpacing: '0.8px', textTransform: 'uppercase' }}>
            {t.summaryTitle}
          </div>
          <div style={{ fontFamily: "var(--font-display, 'Barlow Condensed', sans-serif)", fontSize: '54px', fontWeight: 800, lineHeight: 1 }}>
            {score}/{ROUNDS.length}
          </div>
          <span className="badge badge-white" style={{ fontSize: '14px' }}>
            {t.savedLabel}: ₹{moneySaved.toLocaleString('en-IN')}
          </span>
          <p style={{ margin: 0, fontSize: '13px', maxWidth: '48ch', lineHeight: 1.5 }}>
            {t.summarySafeNote}
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'center' }}>
            <button type="button" className="brutal-btn btn-primary" onClick={handleRestart}>
              {t.playAgain}
            </button>
            <button type="button" className="brutal-btn btn-surface" onClick={() => onBack?.()}>
              {t.back}
            </button>
          </div>
        </section>
      ) : (
        <section className="upi-card">
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
            <h3 className="section-title" style={{ margin: 0, fontSize: '24px' }}>
              {isHindi ? round.titleHi : round.titleEn}
            </h3>
            <button
              type="button"
              className="brutal-btn btn-yellow"
              onClick={() => setShowHint((prev) => !prev)}
              disabled={decision !== null}
              style={{ padding: '8px 12px', fontSize: '12px' }}
            >
              {showHint ? t.hideHintBtn : t.hintBtn}
            </button>
          </div>

          {showHint && decision === null && (
            <div style={{ marginTop: '12px', border: '3px solid #111111', background: '#FACC15', padding: '10px 14px', fontSize: '13px', fontWeight: 700, lineHeight: 1.45 }}>
              {isHindi ? round.hintHi : round.hintEn}
            </div>
          )}

          {/* Simulated UPI / SMS Card */}
          <div
            className="upi-phone-mock"
            style={{
              background: round.type === 'merchant' ? '#eefcf2' : '#f2ede0',
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '8px', borderBottom: '2px solid #111111', paddingBottom: '10px' }}>
              <span style={{ fontSize: '13px', fontWeight: 700, wordBreak: 'break-word' }}>
                {isHindi ? round.senderHi : round.senderEn}
              </span>
              <span
                style={{
                  fontSize: '10px',
                  fontWeight: 700,
                  padding: '3px 8px',
                  border: '2px solid #111111',
                  background: round.type === 'merchant' ? '#dcfce7' : '#FACC15',
                  color: '#111111',
                }}
              >
                {isHindi ? round.badgeHi : round.badgeEn}
              </span>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }}>
              <div style={{ flex: '1 1 260px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div className="upi-amount">{round.amountLabel}</div>
                <p style={{ margin: 0, fontSize: '14px', lineHeight: 1.55, fontWeight: 700 }}>
                  {isHindi ? round.messageHi : round.messageEn}
                </p>
                {round.type === 'mandate' && (
                  <div style={{ border: '2px dashed #dc2626', background: '#FEE2E2', padding: '8px 10px', fontSize: '11px', lineHeight: 1.4, color: '#7f1d1d' }}>
                    <strong>{t.finePrintLabel}:</strong>{' '}
                    {isHindi ? round.finePrintHi : round.finePrintEn}
                  </div>
                )}
              </div>

              {round.type === 'qr' && <MockQrSvg label={t.qrDisclaimer} />}
            </div>
          </div>

          {/* Interactive Action Buttons */}
          {decision === null ? (
            <div className="upi-actions">
              <button
                type="button"
                className="brutal-btn btn-primary"
                onClick={() => handleDecision('approve')}
              >
                {t.approveBtn}
              </button>
              <button
                type="button"
                className="brutal-btn btn-danger"
                onClick={() => handleDecision('decline')}
              >
                {t.declineBtn}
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
                    ? round.rightOutcomeHi
                    : round.rightOutcomeEn
                  : isHindi
                    ? round.wrongOutcomeHi
                    : round.wrongOutcomeEn}
              </strong>
              <div style={{ borderTop: '2px solid #111111', paddingTop: '10px' }}>
                <div style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', marginBottom: '6px' }}>
                  {t.cluesTitle}
                </div>
                <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '13px', lineHeight: 1.5 }}>
                  {(isHindi ? round.cluesHi : round.cluesEn).map((clue, idx) => (
                    <li key={idx}>{clue}</li>
                  ))}
                </ul>
              </div>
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
