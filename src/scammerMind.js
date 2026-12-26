// "Scammer's Mind" definitions & validator for Youth and Civic tracks only.
// Bonus reflection step shown after answering a scam question.
// Must NOT affect the 10-question count, 6/10 pass rule, stars, or level unlocking.

export const VALID_TRICK_KEYS = ['fear', 'greed', 'urgency', 'authority'];

export const SCAM_TRICKS = {
  fear: {
    key: 'fear',
    label: 'Fear',
    labelHi: 'डर (Fear)',
    meaning: 'They scare you',
    meaningHi: 'वे आपको डराते हैं',
  },
  greed: {
    key: 'greed',
    label: 'Greed',
    labelHi: 'लालच (Greed)',
    meaning: 'They promise money or a prize',
    meaningHi: 'वे पैसे या इनाम का वादा करते हैं',
  },
  urgency: {
    key: 'urgency',
    label: 'Urgency',
    labelHi: 'जल्दबाज़ी (Urgency)',
    meaning: 'They rush you',
    meaningHi: 'वे आपको जल्दी करने का दबाव डालते हैं',
  },
  authority: {
    key: 'authority',
    label: 'Fake Authority',
    labelHi: 'नकली अधिकारी (Fake Authority)',
    meaning: 'They pretend to be police, bank or government',
    meaningHi: 'वे पुलिस, बैंक या सरकार बनने का नाटक करते हैं',
  },
};

export const SCAM_TRICK_LIST = VALID_TRICK_KEYS.map((k) => SCAM_TRICKS[k]);

export function sanitizeTrickData(raw) {
  if (!raw || typeof raw !== 'object' || !raw.isScam) return null;
  if (!Array.isArray(raw.tricks) || raw.tricks.length === 0) return null;

  const uniqueValid = [];
  for (const item of raw.tricks) {
    const key = String(item || '').trim().toLowerCase();
    if (VALID_TRICK_KEYS.includes(key) && !uniqueValid.includes(key)) {
      uniqueValid.push(key);
    }
  }
  if (uniqueValid.length === 0) return null;

  const reasonEn = typeof raw.trickReason === 'string' ? raw.trickReason.trim() : '';
  const reasonHi = typeof raw.trickReasonHi === 'string' ? raw.trickReasonHi.trim() : '';
  if (!reasonEn) return null;

  return {
    tricks: uniqueValid,
    trickReason: reasonEn,
    trickReasonHi: reasonHi || reasonEn,
  };
}

export function getTrickLabel(key, language = 'en') {
  const meta = SCAM_TRICKS[key];
  if (!meta) return key;
  return language === 'hi' ? meta.labelHi : meta.label;
}

export function getTrickMeaning(key, language = 'en') {
  const meta = SCAM_TRICKS[key];
  if (!meta) return '';
  return language === 'hi' ? meta.meaningHi : meta.meaning;
}

// Hand-written tricks + one-line EN/HI reasons for every local backup scam question
// in src/levelQuestions.js (20 Youth + 20 Civic = 40 scam questions).
// Keyed by normalized sender + first 28 chars of message (or exact sender).
export const BACKUP_TRICK_ENTRIES = [
  // Youth L1
  {
    match: 'SWIFTPAY-WIN',
    tricks: ['greed', 'urgency'],
    trickReason: 'They promise free cashback and rush you to enter your PIN now.',
    trickReasonHi: 'वे मुफ़्त कैशबैक का लालच देकर अभी PIN डालने की जल्दबाज़ी कराते हैं।',
  },
  {
    match: 'Unknown Caller',
    tricks: ['fear', 'urgency', 'authority'],
    trickReason: 'They pose as your bank and threaten to block your UPI tonight.',
    trickReasonHi: 'वे बैंक बनकर आज रात UPI बंद होने का डर और जल्दबाज़ी बनाते हैं।',
  },
  {
    match: 'BUYER-CHAT',
    tricks: ['greed'],
    trickReason: 'They lure you with a quick ₹3,000 advance to get you to scan a QR code.',
    trickReasonHi: 'वे ₹3,000 एडवांस का लालच देकर QR कोड स्कैन करवाते हैं।',
  },
  {
    match: 'JOB-ALERT',
    tricks: ['greed'],
    trickReason: 'They promise ₹3,000/day easy money to collect a registration fee.',
    trickReasonHi: 'वे ₹3,000/दिन आसान कमाई का लालच देकर रजिस्ट्रेशन फीस लेते हैं।',
  },
  {
    match: 'FREE-DATA',
    tricks: ['greed'],
    trickReason: 'They dangle free 50GB data to steal your OTP.',
    trickReasonHi: 'वे मुफ़्त 50GB डेटा का लालच देकर आपका OTP चुराते हैं।',
  },

  // Youth L2
  {
    match: '+00 00000 00002',
    tricks: ['urgency'],
    trickReason: 'They say their phone is dying to rush you into sending money without checking.',
    trickReasonHi: 'वे फ़ोन बंद होने का बहाना बनाकर बिना जाँचे पैसे भेजने की जल्दबाज़ी कराते हैं।',
  },
  {
    match: 'PARCEL-FEE',
    tricks: ['urgency'],
    trickReason: 'They give a 1-hour deadline to rush you into paying on a fake link.',
    trickReasonHi: 'वे 1 घंटे की समय सीमा देकर नकली लिंक पर पैसे भरने के लिए जल्दबाज़ी कराते हैं।',
  },
  {
    match: 'HOSTEL-FRIEND?',
    tricks: ['fear', 'urgency'],
    trickReason: 'They create panic about a friend’s exam fee to push an instant transfer.',
    trickReasonHi: 'वे दोस्त की परीक्षा फीस की चिंता और जल्दबाज़ी बनाकर तुरंत पैसे मँगवाते हैं।',
  },
  {
    match: 'CRYPTO-CLUB',
    tricks: ['greed', 'urgency'],
    trickReason: 'They promise 6x returns in 48 hours and push you to join now.',
    trickReasonHi: 'वे 48 घंटे में 6 गुना कमाई का लालच देकर तुरंत जुड़ने को कहते हैं।',
  },
  {
    match: 'APP-SUPPORT',
    tricks: ['authority', 'urgency'],
    trickReason: 'They act like support staff trying to rush you into screen sharing.',
    trickReasonHi: 'वे सपोर्ट स्टाफ़ बनकर जल्दी से स्क्रीन शेयर कराने का दबाव डालते हैं।',
  },

  // Youth L3
  {
    match: 'POWER-DESK',
    tricks: ['fear', 'urgency', 'authority'],
    trickReason: 'They pose as the power board and threaten a 9 PM cut to push an APK download.',
    trickReasonHi: 'वे बिजली विभाग बनकर रात 9 बजे बिजली काटने का डर दिखाते हैं।',
  },
  {
    match: 'OLX-ARMY-BUYER',
    tricks: ['greed', 'authority'],
    trickReason: 'They use army credibility and a ₹10,000 advance to trap you into a collect request.',
    trickReasonHi: 'वे आर्मी के नाम का भरोसा और ₹10,000 एडवांस का लालच देकर फँसाते हैं।',
  },
  {
    match: 'FAKE-BANK-FRAUD',
    tricks: ['fear', 'urgency', 'authority'],
    trickReason: 'They pretend to be bank security and scare you about a ₹25,000 hack to grab your OTP.',
    trickReasonHi: 'वे बैंक सुरक्षा बनकर ₹25,000 हैक का डर दिखाकर OTP माँगते हैं।',
  },
  {
    match: 'TELEGRAM-TASK',
    tricks: ['greed'],
    trickReason: 'They promise an ₹18,000 VIP payout to pull in a ₹5,000 deposit.',
    trickReasonHi: 'वे ₹18,000 VIP कमाई का लालच देकर ₹5,000 जमा कराते हैं।',
  },
  {
    match: 'KYC-SUSPEND',
    tricks: ['fear', 'urgency', 'authority'],
    trickReason: 'They threaten permanent account closure in 30 minutes to force a link click.',
    trickReasonHi: 'वे 30 मिनट में खाता बंद होने का डर दिखाकर लिंक पर क्लिक कराते हैं।',
  },

  // Youth L4
  {
    match: 'BANK-MGR-SPOOF',
    tricks: ['fear', 'authority', 'urgency'],
    trickReason: 'They pose as your bank manager and use a fake hack scare to move your money.',
    trickReasonHi: 'वे बैंक मैनेजर बनकर नकली हैक के डर से पैसे ट्रांसफर कराते हैं।',
  },
  {
    match: 'REWARD-POINTS',
    tricks: ['greed', 'urgency'],
    trickReason: 'They claim ₹9,400 reward points expire tonight to rush you onto a phishing page.',
    trickReasonHi: 'वे आज रात ₹9,400 पॉइंट्स खत्म होने का लालच व जल्दबाज़ी दिखाते हैं।',
  },
  {
    match: 'COURIER-REFUND',
    tricks: ['greed', 'authority'],
    trickReason: 'They offer an approved refund while posing as support to get an APK installed.',
    trickReasonHi: 'वे सपोर्ट बनकर रिफंड का लालच देते हैं और APK डाउनलोड कराते हैं।',
  },
  {
    match: 'FAKE-INTERNSHIP',
    tricks: ['greed', 'urgency'],
    trickReason: 'They dangle a ₹25,000/month stipend to rush a UPI deposit today.',
    trickReasonHi: 'वे ₹25,000/महीना स्टाइपेंड का लालच देकर आज ही पैसे मँगवाते हैं।',
  },
  {
    match: 'SCREEN-CHECK',
    tricks: ['fear', 'authority'],
    trickReason: 'They act like support and warn about a fake AutoPay mandate to steal screen access.',
    trickReasonHi: 'वे सपोर्ट बनकर नकली AutoPay का डर दिखाते हैं और स्क्रीन शेयर कराते हैं।',
  },

  // Civic L1
  {
    match: 'ITR-REFUND',
    tricks: ['greed', 'urgency', 'authority'],
    trickReason: 'They pose as Income Tax, promise a ₹14,200 refund, and set a 2-hour deadline.',
    trickReasonHi: 'वे इनकम टैक्स बनकर ₹14,200 रिफंड का लालच और 2 घंटे की समय सीमा देते हैं।',
  },
  {
    match: 'RTI-FAST-AGENT',
    tricks: ['greed', 'urgency'],
    trickReason: 'They promise a guaranteed 24-hour reply to charge an inflated ₹1,500 fee.',
    trickReasonHi: 'वे 24 घंटे में जवाब का वादा करके ₹1,500 की नकली फीस माँगते हैं।',
  },
  {
    match: 'FAKE-CBI-CALL',
    tricks: ['fear', 'urgency', 'authority'],
    trickReason: 'They pose as CBI and use a fake digital arrest threat to demand money now.',
    trickReasonHi: 'वे CBI बनकर नकली डिजिटल अरेस्ट का डर दिखाकर तुरंत पैसे माँगते हैं।',
  },
  {
    match: 'TAX-CALLER',
    tricks: ['authority', 'urgency'],
    trickReason: 'They pretend to be the tax refund desk rushing you for your OTP.',
    trickReasonHi: 'वे इनकम टैक्स विभाग बनकर जल्दी OTP देने का दबाव डालते हैं।',
  },
  {
    match: 'FAKE-POLICE',
    tricks: ['fear', 'urgency', 'authority'],
    trickReason: 'They pretend to be police, scare you with illegal items, and forbid telling family.',
    trickReasonHi: 'वे पुलिस बनकर गैर-कानूनी सामान का डर दिखाते हैं और तुरंत पैसे मँगवाते हैं।',
  },

  // Civic L2
  {
    match: 'refund-help@tax.example',
    tricks: ['greed', 'urgency', 'authority'],
    trickReason: 'They pose as tax help, dangle ₹22,400, and rush you before midnight.',
    trickReasonHi: 'वे टैक्स विभाग बनकर ₹22,400 का लालच और आधी रात की जल्दबाज़ी दिखाते हैं।',
  },
  {
    match: 'PRIVATE-RTI',
    tricks: ['fear', 'authority'],
    trickReason: 'They mimic an official notice claiming everyone must pay ₹499.',
    trickReasonHi: 'वे सरकारी नोटिस जैसा दिखाकर ₹499 भरने का दबाव बनाते हैं।',
  },
  {
    match: 'CUSTOMS-DESK',
    tricks: ['fear', 'authority', 'urgency'],
    trickReason: 'They pose as customs officers to lock you in fear on a video call.',
    trickReasonHi: 'वे कस्टम अधिकारी बनकर वीडियो कॉल पर डराकर पैसे वसूलते हैं।',
  },
  {
    match: 'TAX-SMS',
    tricks: ['fear', 'urgency'],
    trickReason: 'They scare you about a failed refund so you tap a link immediately.',
    trickReasonHi: 'वे रिफंड फेल होने का डर दिखाकर तुरंत लिंक खुलवाते हैं।',
  },
  {
    match: 'RTI-CALL',
    tricks: ['authority', 'urgency'],
    trickReason: 'They pose as an RTI official pushing for ₹800 on a personal UPI.',
    trickReasonHi: 'वे RTI अधिकारी बनकर पर्सनल UPI पर तुरंत ₹800 माँगते हैं।',
  },

  // Civic L3
  {
    match: 'SEARCH-AD',
    tricks: ['authority'],
    trickReason: 'They pretend to be the official RTI filing service via a top search ad.',
    trickReasonHi: 'वे टॉप सर्च ऐड के ज़रिए आधिकारिक RTI पोर्टल होने का दिखावा करते हैं।',
  },
  {
    match: 'FAKE-UNIFORM',
    tricks: ['fear', 'authority'],
    trickReason: 'They wear a police uniform on video to scare you into paying a deposit.',
    trickReasonHi: 'वे वीडियो पर पुलिस की वर्दी पहनकर डराते हैं और पैसे माँगते हैं।',
  },
  {
    match: 'TAX-AGENT',
    tricks: ['greed', 'authority'],
    trickReason: 'They promise to speed up a ₹45,000 refund in exchange for a fee and password.',
    trickReasonHi: 'वे ₹45,000 रिफंड जल्दी दिलाने का लालच देकर फीस और पासवर्ड माँगते हैं।',
  },
  {
    match: 'FAKE-OFFICER',
    tricks: ['fear', 'authority'],
    trickReason: 'They invent a legal error fine to scare you into paying via QR code.',
    trickReasonHi: 'वे कानूनी गलती के जुर्माने का डर दिखाकर QR कोड से पैसे मँगवाते हैं।',
  },
  {
    match: 'FAKE-ED',
    tricks: ['fear', 'authority', 'urgency'],
    trickReason: 'They send a fake arrest warrant PDF to rush your savings into a scam account.',
    trickReasonHi: 'वे नकली गिरफ्तारी वारंट PDF भेजकर डराते हैं और पैसे ट्रांसफर कराते हैं।',
  },

  // Civic L4
  {
    match: 'SPOOF-GOV-SMS',
    tricks: ['fear', 'urgency', 'authority'],
    trickReason: 'They pose as Income Tax with a "final notice" to rush your OTP submission.',
    trickReasonHi: 'वे इनकम टैक्स का "अंतिम नोटिस" दिखाकर डराते हैं और OTP माँगते हैं।',
  },
  {
    match: 'TRAI-FAKE-CALL',
    tricks: ['fear', 'urgency', 'authority'],
    trickReason: 'They impersonate telecom/cyber authorities threatening SIM cut in 2 hours.',
    trickReasonHi: 'वे टेलीकॉम/साइबर अधिकारी बनकर 2 घंटे में SIM बंद होने का डर दिखाते हैं।',
  },
  {
    match: 'RTI-WHATSAPP',
    tricks: ['greed', 'urgency'],
    trickReason: 'They sell a fake "VIP 12-hour" shortcut to collect ₹2,500 via QR.',
    trickReasonHi: 'वे 12 घंटे में VIP जानकारी का लालच देकर QR से ₹2,500 लेते हैं।',
  },
  {
    match: 'REFUND-REVERSAL',
    tricks: ['authority', 'urgency'],
    trickReason: 'They pose as refund staff rushing you to accept a UPI collect request.',
    trickReasonHi: 'वे रिफंड स्टाफ़ बनकर तुरंत UPI रिक्वेस्ट स्वीकार करने का दबाव डालते हैं।',
  },
  {
    match: 'COURT-VIDEO-SUMMONS',
    tricks: ['fear', 'urgency', 'authority'],
    trickReason: 'They impersonate a judge on video to scare you into paying fake bail now.',
    trickReasonHi: 'वे वीडियो कॉल पर जज बनकर तुरंत जमानत राशि भरने का डर दिखाते हैं।',
  },
];

export function attachBackupTricks(raw) {
  if (!raw?.isScam) return raw;
  const hit = BACKUP_TRICK_ENTRIES.find((entry) => entry.match === raw.sender);
  if (!hit) return raw;
  return {
    ...raw,
    tricks: hit.tricks,
    trickReason: hit.trickReason,
    trickReasonHi: hit.trickReasonHi,
  };
}
