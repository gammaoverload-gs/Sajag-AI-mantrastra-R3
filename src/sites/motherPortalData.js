// Bilingual static content for SAJAG AI MotherSite civic portal tabs

export const PILOT_TESTIMONIALS = [
  {
    id: 't-student',
    cohortEn: 'College Student',
    cohortHi: 'कॉलेज छात्र',
    nameEn: 'Riya Verma, Pune',
    nameHi: 'रिया वर्मा, पुणे',
    toolEn: 'TrapOps Arena',
    toolHi: 'ट्रैपऑप्स एरिना',
    accent: '#2563EB',
    quoteEn:
      'The 15-second timer trained my reflex. Two days later I spotted a fake Telegram YouTube-like task group asking for a ₹1,000 VIP fee and blocked it immediately.',
    quoteHi:
      '15 सेकंड के टाइमर ने मेरी सतर्कता तेज कर दी। दो दिन बाद ही मैंने टेलीग्राम पर ₹1,000 VIP फीस मांगने वाले नकली टास्क ग्रुप को तुरंत ब्लॉक कर दिया।',
  },
  {
    id: 't-senior',
    cohortEn: 'Senior Citizen (60+)',
    cohortHi: 'वरिष्ठ नागरिक (60+)',
    nameEn: 'Harishchandra Joshi, Jaipur',
    nameHi: 'हरिश्चंद्र जोशी, जयपुर',
    toolEn: '1930 Rescue',
    toolHi: '1930 रेस्क्यू',
    accent: '#DC2626',
    quoteEn:
      'I received a terrifying "CBI Customs Digital Arrest" call. Hearing the Hindi calm-down rule gave me confidence to cut the call and talk to my son first.',
    quoteHi:
      'मुझे डराने वाली "CBI कस्टम्स डिजिटल अरेस्ट" कॉल आई। हिंदी मार्गदर्शन सुनकर मैंने तुरंत कॉल काटा और अपने बेटे से बात की।',
  },
  {
    id: 't-shopkeeper',
    cohortEn: 'Local Shopkeeper',
    cohortHi: 'दुकानदार',
    nameEn: 'Mahesh Gupta, Lucknow',
    nameHi: 'महेश गुप्ता, लखनऊ',
    toolEn: 'UPI Shield',
    toolHi: 'UPI शील्ड',
    accent: '#047857',
    quoteEn:
      'A buyer sent a QR saying "scan and enter PIN to receive ₹8,500". Because I practiced inside UPI Shield, I remembered PIN is only for sending money.',
    quoteHi:
      'एक खरीदार ने QR भेजकर कहा "₹8,500 लेने के लिए PIN डालें"। UPI शील्ड में अभ्यास किया था, इसलिए याद रहा PIN सिर्फ पैसे भेजने के लिए होता है।',
  },
  {
    id: 't-parent',
    cohortEn: 'Parent & Family',
    cohortHi: 'माता-पिता व परिवार',
    nameEn: 'Sunita Nair, Kochi',
    nameHi: 'सुनीता नायर, कोच्चि',
    toolEn: 'Parivar Shield',
    toolHi: 'परिवार शील्ड',
    accent: '#4D7C0F',
    quoteEn:
      'We printed the bilingual Fridge Card and set a secret family safe-word for emergency calls. My parents feel much calmer answering unknown numbers now.',
    quoteHi:
      'हमने द्विभाषी फ्रिज कार्ड प्रिंट किया और आपातकालीन कॉल के लिए गुप्त कोड-वर्ड तय किया। अब माता-पिता अनजान कॉल पर निश्चिंत रहते हैं।',
  },
]

export const OFFICIAL_PORTAL_DIRECTORY = [
  {
    id: 'i4c',
    tagEn: 'VERIFIED .GOV.IN',
    tagHi: 'सत्यापित .GOV.IN',
    titleEn: 'National Cyber Crime Reporting Portal (MHA / I4C)',
    titleHi: 'राष्ट्रीय साइबर अपराध रिपोर्टिंग पोर्टल (MHA / I4C)',
    descEn:
      'File financial fraud, Digital Arrest, identity theft, and cybercrime complaints. Dial 1930 within the Golden Hour to freeze funds.',
    descHi:
      'वित्तीय ठगी, डिजिटल अरेस्ट और साइबर अपराध की आधिकारिक शिकायत दर्ज करें। पैसे फ्रीज करने के लिए तुरंत 1930 पर कॉल करें।',
    links: [
      { labelEn: 'cybercrime.gov.in ↗', labelHi: 'cybercrime.gov.in ↗', href: 'https://cybercrime.gov.in' },
    ],
    accent: '#DC2626',
  },
  {
    id: 'ncrb',
    tagEn: 'VERIFIED .GOV.IN',
    tagHi: 'सत्यापित .GOV.IN',
    titleEn: 'NCRB & CyTrain (National Crime Records Bureau)',
    titleHi: 'NCRB और CyTrain (राष्ट्रीय अपराध रिकॉर्ड ब्यूरो)',
    descEn:
      'Official national crime statistics and free government-curated cybercrime awareness and training courses.',
    descHi:
      'आधिकारिक अपराध आंकड़े और सरकारी साइबर जागरूकता व प्रशिक्षण पाठ्यक्रम।',
    links: [
      { labelEn: 'ncrb.gov.in ↗', labelHi: 'ncrb.gov.in ↗', href: 'https://www.ncrb.gov.in' },
      { labelEn: 'cytrain.ncrb.in ↗', labelHi: 'cytrain.ncrb.in ↗', href: 'https://cytrain.ncrb.in' },
    ],
    accent: '#1D4ED8',
  },
  {
    id: 'sanchar',
    tagEn: 'VERIFIED .GOV.IN',
    tagHi: 'सत्यापित .GOV.IN',
    titleEn: 'Sanchar Saathi & Chakshu (DoT)',
    titleHi: 'संचार साथी और चक्षु (DoT)',
    descEn:
      'Report suspected fraud calls, SMS, or WhatsApp messages via Chakshu; check SIMs in your name and block lost/stolen phones.',
    descHi:
      'चक्षु पर संदिग्ध कॉल, SMS या व्हाट्सएप संदेश की रिपोर्ट करें; अपने नाम पर सिम जांचें और खोया फोन ब्लॉक करें।',
    links: [
      { labelEn: 'sancharsaathi.gov.in ↗', labelHi: 'sancharsaathi.gov.in ↗', href: 'https://sancharsaathi.gov.in' },
      {
        labelEn: 'Report on Chakshu ↗',
        labelHi: 'चक्षु पर रिपोर्ट करें ↗',
        href: 'https://www.sancharsaathi.gov.in/sfc/Home/sfc-complaint.jsp',
      },
    ],
    accent: '#0E7490',
  },
  {
    id: 'npci',
    tagEn: 'OFFICIAL NPCI',
    tagHi: 'आधिकारिक NPCI',
    titleEn: 'NPCI UPI Dispute Redressal & MyUPI',
    titleHi: 'NPCI UPI विवाद निवारण व MyUPI',
    descEn:
      'Raise failed or unauthorized UPI transaction disputes, track complaint timelines, and manage AutoPay mandates.',
    descHi:
      'असफल या अनधिकृत UPI लेनदेन की शिकायत करें और AutoPay मैंडेट नियंत्रित करें।',
    links: [
      {
        labelEn: 'Dispute Guide ↗',
        labelHi: 'विवाद गाइड ↗',
        href: 'https://www.npci.org.in/what-we-do/upi/dispute-redressal-mechanism',
      },
      { labelEn: 'upihelp.npci.org.in ↗', labelHi: 'upihelp.npci.org.in ↗', href: 'https://upihelp.npci.org.in' },
    ],
    accent: '#047857',
  },
  {
    id: 'rbi',
    tagEn: 'OFFICIAL RBI',
    tagHi: 'आधिकारिक RBI',
    titleEn: 'RBI CMS Ombudsman & Sachet (Helpline 14448)',
    titleHi: 'RBI CMS लोकपाल व सचेत (हेल्पलाइन 14448)',
    descEn:
      'Escalate unresolved bank grievances on RBI CMS (call 14448) or report illegal loan apps and unauthorized deposit schemes on Sachet.',
    descHi:
      'बैंक शिकायतों के समाधान हेतु RBI CMS (हेल्पलाइन 14448) और अवैध लोन ऐप्स की रिपोर्ट हेतु सचेत का उपयोग करें।',
    links: [
      { labelEn: 'cms.rbi.org.in ↗', labelHi: 'cms.rbi.org.in ↗', href: 'https://cms.rbi.org.in' },
      { labelEn: 'sachet.rbi.org.in ↗', labelHi: 'sachet.rbi.org.in ↗', href: 'https://sachet.rbi.org.in' },
    ],
    accent: '#4F46E5',
  },
  {
    id: 'certin',
    tagEn: 'OFFICIAL MEITY',
    tagHi: 'आधिकारिक MeitY',
    titleEn: 'CERT-In (Indian Computer Emergency Response Team)',
    titleHi: 'CERT-In (भारतीय कंप्यूटर आपातकालीन प्रतिक्रिया दल)',
    descEn:
      'National cybersecurity advisories, malware alerts, and technical incident/vulnerability reporting.',
    descHi:
      'राष्ट्रीय साइबर सुरक्षा चेतावनियां, मालवेयर अलर्ट और तकनीकी घटना रिपोर्टिंग।',
    links: [
      { labelEn: 'cert-in.org.in ↗', labelHi: 'cert-in.org.in ↗', href: 'https://www.cert-in.org.in' },
    ],
    accent: '#2563EB',
  },
  {
    id: 'consumer',
    tagEn: 'VERIFIED .GOV.IN',
    tagHi: 'सत्यापित .GOV.IN',
    titleEn: 'National Consumer Helpline (NCH)',
    titleHi: 'राष्ट्रीय उपभोक्ता हेल्पलाइन (NCH)',
    descEn:
      'Report online shopping frauds, fake delivery orders, non-refunds, and deceptive e-commerce offers.',
    descHi:
      'ऑनलाइन शॉपिंग ठगी, नकली डिलीवरी और रिफंड न मिलने की शिकायत दर्ज करें।',
    links: [
      { labelEn: 'consumerhelpline.gov.in ↗', labelHi: 'consumerhelpline.gov.in ↗', href: 'https://consumerhelpline.gov.in' },
    ],
    accent: '#4D7C0F',
  },
]

export const FAQ_ITEMS = [
  {
    id: 'faq-free',
    qEn: 'Is SAJAG AI free and safe (Zero-PII)?',
    qHi: 'क्या सजग AI मुफ़्त और सुरक्षित (शून्य-PII) है?',
    aEn: 'Yes. SAJAG AI is free for citizens and designed for DPDP-aligned Zero-PII privacy. Phone numbers, Aadhaar/PAN patterns, OTPs, and suspicious URLs are redacted/defanged locally inside your browser, and screenshots or family safe-words are never uploaded.',
    aHi: 'हाँ। सजग AI नागरिकों के लिए पूरी तरह मुफ़्त और DPDP-अनुरूप शून्य-PII है। फोन नंबर, आधार/पैन, OTP और लिंक आपके ब्राउज़र में ही सुरक्षित रूप से छिपाए जाते हैं; स्क्रीनशॉट या फैमिली कोड-वर्ड कभी अपलोड नहीं होते।',
  },
  {
    id: 'faq-offline',
    qEn: 'Can I install SAJAG AI as an app and use it offline?',
    qHi: 'क्या मैं सजग AI को ऐप की तरह इंस्टॉल कर ऑफ़लाइन उपयोग कर सकता हूँ?',
    aEn: 'Yes! Click "Install App" in the header (or the install icon in Chrome/Edge address bar) to add SAJAG AI to your Windows/Mac desktop or phone home screen. Core pages, rules, checklists, and drills remain resilient over spotty networks.',
    aHi: 'हाँ! हेडर में "ऐप इंस्टॉल करें" दबाकर इसे अपने कंप्यूटर या फोन होम स्क्रीन पर जोड़ें। मुख्य नियम, चेकलिस्ट और अभ्यास धीमे इंटरनेट या ऑफ़लाइन में भी काम करते हैं।',
  },
  {
    id: 'faq-1930',
    qEn: 'How fast should I call 1930 after losing money?',
    qHi: 'पैसे कटने के बाद 1930 पर कितनी जल्दी कॉल करें?',
    aEn: 'Immediately — within the first 60 minutes ("Golden Hour"). Faster reporting gives banks and I4C the best chance to place a lien on the fraudster’s account before funds are withdrawn.',
    aHi: 'तुरंत — पहले 60 मिनट ("गोल्डन आवर") के भीतर। जितनी जल्दी रिपोर्ट होगी, बैंक और I4C द्वारा पैसे फ्रीज होने की संभावना उतनी ही अधिक होती है।',
  },
  {
    id: 'faq-govt',
    qEn: 'Is SAJAG AI an official Government of India portal?',
    qHi: 'क्या सजग AI भारत सरकार का आधिकारिक पोर्टल है?',
    aEn: 'No. SAJAG AI is an independent educational cyber-awareness ecosystem built by Team Carhater. Every official complaint link redirects straight to verified government portals like cybercrime.gov.in, sancharsaathi.gov.in, and cms.rbi.org.in.',
    aHi: 'नहीं। सजग AI टीम Carhater की एक स्वतंत्र शैक्षिक साइबर जागरूकता पहल है। सभी आधिकारिक शिकायत लिंक सीधे सत्यापित सरकारी पोर्टलों पर ले जाते हैं।',
  },
]

export const TEAM_MEMBERS = [
  {
    name: 'Krishna Kant Saroj',
    roleEn: 'Core Arena UI, Game Mechanics & Scam Case Files',
    roleHi: 'कोर एरिना UI, गेम मैकेनिक्स और स्कैम केस फाइल्स',
  },
  {
    name: 'Anshumaan Pandey',
    roleEn: 'AI Scam Logic, Red-Flag Detection & Interactive Flows',
    roleHi: 'AI स्कैम लॉजिक, रेड-फ्लैग पहचान और इंटरैक्टिव फ्लो',
  },
  {
    name: 'Kushagra Sharma',
    roleEn: 'System Architecture, Cloudflare Workers, Security & Multi-Site Scaling',
    roleHi: 'सिस्टम आर्किटेक्चर, Cloudflare Workers, सुरक्षा और मल्टी-साइट स्केलिंग',
  },
]
