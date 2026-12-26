// Static, hand-verified questions for "Real or Fake Scheme?" mode (English & Hindi).
// No AI generation. No invented scheme facts, dates, or amounts.
// Verified facts used:
// - PM-KISAN: official site pmkisan.gov.in; eligible farmer families receive Rs 6,000 a year in 3 instalments.
// - PM Surya Ghar (rooftop solar): official site pmsuryaghar.gov.in; applying on the portal is free.
// All fake URLs end in .example.com and MUST be rendered as plain text (not clickable).

export const SCHEME_INFO_NOTICE = {
  en: 'Information checked: December 2026. Confirm on the official site. This app is not a government service.',
  hi: 'Information checked: December 2026. Confirm on the official site. This app is not a government service. (जानकारी की जाँच: दिसंबर 2026। कृपया आधिकारिक वेबसाइट पर पुष्टि करें। यह ऐप सरकारी सेवा नहीं है।)',
};

export const SCHEME_QUESTIONS = [
  // ---- PM-KISAN (4 questions: 2 real, 2 fake) ----
  {
    id: 'sch-kisan-1',
    scheme: 'PM-KISAN',
    schemeHi: 'PM-KISAN',
    type: 'pick-link',
    typeLabel: 'Pick the Real Link',
    typeLabelHi: 'असली लिंक चुनें',
    isReal: true,
    sender: 'Official Site Check',
    senderHi: 'आधिकारिक वेबसाइट जाँच',
    message: 'You want to check PM-KISAN online. Which of these is the official government website?',
    messageHi: 'आप PM-KISAN की जानकारी ऑनलाइन देखना चाहते हैं। इनमें से कौन-सी आधिकारिक सरकारी वेबसाइट है?',
    choices: [
      'pmkisan.gov.in',
      'pmkisan-bonus.example.com',
      'pmkisan-apply.example.com',
    ],
    choicesHi: [
      'pmkisan.gov.in',
      'pmkisan-bonus.example.com',
      'pmkisan-apply.example.com',
    ],
    answer: 0,
    explanation: 'The official PM-KISAN website is pmkisan.gov.in. Sites ending in .example.com are fake lookalikes.',
    explanationHi: 'PM-KISAN की असली वेबसाइट pmkisan.gov.in है। .example.com वाले लिंक नकली हैं।',
  },
  {
    id: 'sch-kisan-2',
    scheme: 'PM-KISAN',
    schemeHi: 'PM-KISAN',
    type: 'red-flag',
    typeLabel: 'Spot the Red Flag',
    typeLabelHi: 'खतरा पहचानें',
    isReal: false,
    sender: 'PMK-EXTRA',
    senderHi: 'PMK-EXTRA',
    message: 'Extra bonus alert! Eligible farmers can get an extra bonus under PM-KISAN. Download the app from pmkisan-bonus.example.com.',
    messageHi: 'एक्स्ट्रा बोनस अलर्ट! पात्र किसानों को PM-KISAN में एक्स्ट्रा बोनस मिलेगा। pmkisan-bonus.example.com से ऐप डाउनलोड करें।',
    choices: [
      'It promises an extra bonus and sends you to a fake .example.com link',
      'It mentions the name PM-KISAN',
      'It talks about farmer families',
    ],
    choicesHi: [
      'यह एक्स्ट्रा बोनस का वादा करता है और नकली .example.com लिंक पर भेजता है',
      'इसमें PM-KISAN का नाम लिखा है',
      'इसमें किसान परिवारों की बात है',
    ],
    answer: 0,
    explanation: 'PM-KISAN gives eligible farmer families Rs 6,000 a year in 3 instalments on pmkisan.gov.in. Promises of extra bonus on unofficial links are a red flag.',
    explanationHi: 'PM-KISAN में पात्र किसान परिवारों को साल में ₹6,000 तीन किस्तों में मिलते हैं और असली साइट pmkisan.gov.in है। नकली लिंक पर एक्स्ट्रा बोनस का वादा खतरा है।',
  },
  {
    id: 'sch-kisan-3',
    scheme: 'PM-KISAN',
    schemeHi: 'PM-KISAN',
    type: 'real-or-fake',
    typeLabel: 'Real or Fake Message',
    typeLabelHi: 'असली या नकली मैसेज',
    isReal: true,
    sender: 'PMK-INFO',
    senderHi: 'PMK-INFO',
    message: 'PM-KISAN gives eligible farmer families Rs 6,000 a year in 3 instalments. Official website: pmkisan.gov.in.',
    messageHi: 'PM-KISAN पात्र किसान परिवारों को साल में ₹6,000 तीन किस्तों में देता है। आधिकारिक वेबसाइट: pmkisan.gov.in।',
    choices: [
      'Real information — matches the official portal pmkisan.gov.in',
      'Fake — PM-KISAN uses a private .example.com website',
      'Fake — it should ask for an OTP inside the SMS',
    ],
    choicesHi: [
      'असली जानकारी — यह आधिकारिक पोर्टल pmkisan.gov.in से मेल खाती है',
      'नकली — PM-KISAN की वेबसाइट .example.com पर होती है',
      'नकली — मैसेज में OTP माँगा जाना चाहिए था',
    ],
    answer: 0,
    explanation: 'This is accurate: eligible farmer families receive Rs 6,000 a year in 3 instalments, and the official site is pmkisan.gov.in.',
    explanationHi: 'यह जानकारी सही है: पात्र किसान परिवारों को साल में ₹6,000 तीन किस्तों में मिलते हैं और आधिकारिक वेबसाइट pmkisan.gov.in है।',
  },
  {
    id: 'sch-kisan-4',
    scheme: 'PM-KISAN',
    schemeHi: 'PM-KISAN',
    type: 'red-flag',
    typeLabel: 'Spot the Red Flag',
    typeLabelHi: 'खतरा पहचानें',
    isReal: false,
    sender: 'KISAN-DESK',
    senderHi: 'KISAN-DESK',
    message: 'Your PM-KISAN instalment is waiting. Share your OTP right now or open pmkisan-otp.example.com to confirm.',
    messageHi: 'आपकी PM-KISAN किस्त रुकी है। पुष्टि के लिए अभी अपना OTP बताएँ या pmkisan-otp.example.com खोलें।',
    choices: [
      'Asking for your OTP and pointing to pmkisan-otp.example.com',
      'Using the word instalment',
      'Sending a short text message',
    ],
    choicesHi: [
      'आपका OTP माँगना और pmkisan-otp.example.com पर भेजना',
      'किस्त शब्द का उपयोग करना',
      'छोटा SMS भेजना',
    ],
    answer: 0,
    explanation: 'Nobody genuine asks for your OTP, and the official PM-KISAN site is pmkisan.gov.in — not a .example.com link.',
    explanationHi: 'कोई भी असली विभाग आपका OTP नहीं माँगता और PM-KISAN की असली वेबसाइट pmkisan.gov.in है, कोई .example.com लिंक नहीं।',
  },

  // ---- PM Surya Ghar (4 questions: 2 real, 2 fake) ----
  {
    id: 'sch-surya-1',
    scheme: 'PM Surya Ghar',
    schemeHi: 'PM Surya Ghar',
    type: 'pick-link',
    typeLabel: 'Pick the Real Link',
    typeLabelHi: 'असली लिंक चुनें',
    isReal: true,
    sender: 'Official Site Check',
    senderHi: 'आधिकारिक वेबसाइट जाँच',
    message: 'You want to apply for PM Surya Ghar (rooftop solar). Which website is the official portal?',
    messageHi: 'आप PM Surya Ghar (रूफटॉप सोलर) के लिए आवेदन करना चाहते हैं। आधिकारिक पोर्टल कौन-सा है?',
    choices: [
      'pmsuryaghar.gov.in',
      'pmsuryaghar-fee.example.com',
      'solar-register.example.com',
    ],
    choicesHi: [
      'pmsuryaghar.gov.in',
      'pmsuryaghar-fee.example.com',
      'solar-register.example.com',
    ],
    answer: 0,
    explanation: 'The official PM Surya Ghar portal is pmsuryaghar.gov.in, and applying on the portal is free.',
    explanationHi: 'PM Surya Ghar का आधिकारिक पोर्टल pmsuryaghar.gov.in है और पोर्टल पर आवेदन करना बिल्कुल मुफ़्त है।',
  },
  {
    id: 'sch-surya-2',
    scheme: 'PM Surya Ghar',
    schemeHi: 'PM Surya Ghar',
    type: 'red-flag',
    typeLabel: 'Spot the Red Flag',
    typeLabelHi: 'खतरा पहचानें',
    isReal: false,
    sender: 'SOLAR-PAY',
    senderHi: 'SOLAR-PAY',
    message: 'To register for PM Surya Ghar rooftop solar, pay a fee to apply on pmsuryaghar-pay.example.com.',
    messageHi: 'PM Surya Ghar रूफटॉप सोलर के रजिस्ट्रेशन के लिए pmsuryaghar-pay.example.com पर आवेदन फीस भरें।',
    choices: [
      'Asking for a fee to apply on a fake .example.com site',
      'Mentioning rooftop solar',
      'Writing PM Surya Ghar in the message',
    ],
    choicesHi: [
      'नकली .example.com वेबसाइट पर आवेदन की फीस माँगना',
      'रूफटॉप सोलर का नाम लिखना',
      'मैसेज में PM Surya Ghar लिखना',
    ],
    answer: 0,
    explanation: 'Applying on the official PM Surya Ghar portal (pmsuryaghar.gov.in) is free. Any message charging a fee to apply is a red flag.',
    explanationHi: 'आधिकारिक पोर्टल pmsuryaghar.gov.in पर आवेदन मुफ़्त है। आवेदन की फीस माँगने वाला मैसेज नकली है।',
  },
  {
    id: 'sch-surya-3',
    scheme: 'PM Surya Ghar',
    schemeHi: 'PM Surya Ghar',
    type: 'real-or-fake',
    typeLabel: 'Real or Fake Message',
    typeLabelHi: 'असली या नकली मैसेज',
    isReal: true,
    sender: 'SURYA-INFO',
    senderHi: 'SURYA-INFO',
    message: 'PM Surya Ghar (rooftop solar): Applying on the official portal pmsuryaghar.gov.in is free.',
    messageHi: 'PM Surya Ghar (रूफटॉप सोलर): आधिकारिक पोर्टल pmsuryaghar.gov.in पर आवेदन करना मुफ़्त है।',
    choices: [
      'Real information — applying on pmsuryaghar.gov.in is free',
      'Fake — you must pay a fee to apply on the portal',
      'Fake — the real portal ends in .example.com',
    ],
    choicesHi: [
      'असली जानकारी — pmsuryaghar.gov.in पर आवेदन मुफ़्त है',
      'नकली — पोर्टल पर आवेदन के लिए फीस देनी होती है',
      'नकली — असली पोर्टल .example.com पर होता है',
    ],
    answer: 0,
    explanation: 'This is correct: applying on the official portal pmsuryaghar.gov.in is free, and it asks for no OTP or APK.',
    explanationHi: 'यह सही जानकारी है: आधिकारिक पोर्टल pmsuryaghar.gov.in पर आवेदन मुफ़्त है और इसमें कोई OTP या APK नहीं माँगा गया।',
  },
  {
    id: 'sch-surya-4',
    scheme: 'PM Surya Ghar',
    schemeHi: 'PM Surya Ghar',
    type: 'red-flag',
    typeLabel: 'Spot the Red Flag',
    typeLabelHi: 'खतरा पहचानें',
    isReal: false,
    sender: 'SOLAR-APP',
    senderHi: 'SOLAR-APP',
    message: 'Install the PM Surya Ghar registration APK file from suryaghar-app.example.com to apply quickly.',
    messageHi: 'जल्दी आवेदन करने के लिए suryaghar-app.example.com से PM Surya Ghar रजिस्ट्रेशन APK फ़ाइल डाउनलोड करें।',
    choices: [
      'Asking you to install an APK file from a fake .example.com link',
      'Mentioning online application',
      'Saying it is for PM Surya Ghar',
    ],
    choicesHi: [
      'नकली .example.com लिंक से APK फ़ाइल इंस्टॉल करने को कहना',
      'ऑनलाइन आवेदन की बात करना',
      'PM Surya Ghar का नाम लिखना',
    ],
    answer: 0,
    explanation: 'An APK file from an unknown link can harm your phone and steal OTPs. Apply only on the official portal pmsuryaghar.gov.in (it is free).',
    explanationHi: 'अनजान लिंक की APK फ़ाइल आपके फोन और OTP को नुकसान पहुँचा सकती है। हमेशा आधिकारिक वेबसाइट pmsuryaghar.gov.in से ही मुफ़्त आवेदन करें।',
  },
];

export function getShuffledSchemeQuestions() {
  const arr = [...SCHEME_QUESTIONS];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
