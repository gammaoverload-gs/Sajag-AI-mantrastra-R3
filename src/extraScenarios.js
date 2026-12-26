// Additional Senior (Sajag Parivar) scenarios in English and Hindi.
// Combined with the existing SENIOR_SCENARIOS in App.jsx, every level has
// exactly 10 unique scenarios: 5 scam (isGenuine: false) and 5 genuine (isGenuine: true).
// Every scenario has 3 choices tailored to that message, with exactly 1 correct answer (correctIndex).

export const SENIOR_SCENARIO_CHOICES = {
  // Level 1 existing (sen-1-1 scam, sen-1-2 genuine, sen-1-3 scam)
  'sen-1-1': {
    choices: [
      'Hang up and call the bank using the number on your passbook',
      'Read out the OTP quickly so your pension does not stop',
      'Stay on the call and share your debit card expiry date',
    ],
    choicesHi: [
      'कॉल काटें और पासबुक पर लिखे बैंक के असली नंबर पर बात करें',
      'पेंशन न रुके इसलिए तुरंत फोन पर आया OTP बता दें',
      'कॉल पर बने रहें और डेबिट कार्ड की तारीख बता दें',
    ],
    correctIndex: 0,
  },
  'sen-1-2': {
    choices: [
      'Check if you made that ₹500 ATM withdrawal; call 1930 only if it was not you',
      'Cut the call and ignore all bank alerts forever',
      'Reply to the SMS with your ATM PIN to block the card',
    ],
    choicesHi: [
      'जाँचें कि क्या ₹500 आपने निकाले; अगर नहीं निकाले तो 1930 पर कॉल करें',
      'कॉल काटें और भविष्य के सभी बैंक अलर्ट नज़रअंदाज़ करें',
      'कार्ड बंद कराने के लिए SMS पर अपना ATM PIN भेज दें',
    ],
    correctIndex: 0,
  },
  'sen-1-3': {
    choices: [
      'Ignore the lottery message — real prizes never ask for a fee first',
      'Send ₹500 on UPI so you do not miss the ₹25,000 prize',
      'Share your bank account password to receive the prize',
    ],
    choicesHi: [
      'लॉटरी मैसेज को नज़रअंदाज़ करें — असली इनाम के लिए पहले पैसे नहीं लगते',
      '₹25,000 का इनाम पाने के लिए UPI से ₹500 भेज दें',
      'इनाम लेने के लिए बैंक खाते का पासवर्ड बता दें',
    ],
    correctIndex: 0,
  },

  // Level 2 existing (sen-2-1 scam, sen-2-2 scam, sen-2-3 genuine)
  'sen-2-1': {
    choices: [
      'Do not install the APK; check your bill in the official electricity board office or app',
      'Install the APK immediately so your electricity stays on tonight',
      'Forward the APK link to neighbors to warn them by installing it',
    ],
    choicesHi: [
      'APK डाउनलोड न करें; बिजली ऑफिस या असली ऐप में बिल जाँचें',
      'बिजली न कटे इसलिए तुरंत भेजा हुआ APK डाउनलोड कर लें',
      'पड़ोसियों को भी वही APK लिंक इंस्टॉल करने के लिए भेज दें',
    ],
    correctIndex: 0,
  },
  'sen-2-2': {
    choices: [
      'Refuse to share the OTP and check refund status directly on incometax.gov.in',
      'Read out the OTP so the refund is credited faster',
      'Pay a small fee on UPI to release the stuck refund',
    ],
    choicesHi: [
      'OTP बताने से मना करें और सीधे incometax.gov.in पर रिफंड जाँचें',
      'रिफंड जल्दी पाने के लिए OTP बता दें',
      'रुका हुआ रिफंड छुड़ाने के लिए UPI से छोटी फीस भेज दें',
    ],
    correctIndex: 0,
  },
  'sen-2-3': {
    choices: [
      'Keep this safety reminder in mind and note 1930 for reporting fraud',
      'Cut the call and ignore this warning — share OTP with bank callers',
      'Click unknown links to test if your phone is safe',
    ],
    choicesHi: [
      'यह सुरक्षा सलाह याद रखें और ठगी की शिकायत के लिए 1930 नोट रखें',
      'कॉल काटें और इस सलाह को नज़रअंदाज़ करें — कॉलर को OTP बता दें',
      'फ़ोन सुरक्षित है या नहीं यह जाँचने के लिए अनजान लिंक खोलें',
    ],
    correctIndex: 0,
  },

  // Level 3 existing (sen-3-1 scam, sen-3-2 scam, sen-3-3 genuine)
  'sen-3-1': {
    choices: [
      'Disconnect right away — digital arrest is not real — and tell family or call 1930',
      'Stay on video call and transfer ₹50,000 to prove you are innocent',
      'Close the door and keep it secret from your family until they clear you',
    ],
    choicesHi: [
      'तुरंत कॉल काटें — डिजिटल अरेस्ट झूठ है — परिवार को बताएँ या 1930 पर कॉल करें',
      'खुद को बेकसूर साबित करने के लिए वीडियो कॉल पर रहकर ₹50,000 भेज दें',
      'दरवाज़ा बंद कर लें और जब तक वे न कहें परिवार को कुछ न बताएँ',
    ],
    correctIndex: 0,
  },
  'sen-3-2': {
    choices: [
      'Hang up immediately and tell a trusted family member about the parcel claim',
      'Stay on the line alone and pay the clearance fee to avoid trouble',
      'Send photos of your Aadhaar card on WhatsApp to clear the parcel',
    ],
    choicesHi: [
      'तुरंत कॉल काटें और पार्सल वाली बात अपने विश्वसनीय परिवारजन को बताएँ',
      'अकेले फोन पर बने रहें और परेशानी से बचने के लिए फीस भर दें',
      'पार्सल क्लियर कराने के लिए WhatsApp पर आधार की फोटो भेज दें',
    ],
    correctIndex: 0,
  },
  'sen-3-3': {
    choices: [
      'Use the official portal rtionline.gov.in if you need to file a central RTI',
      'Cut the call and ignore rtionline.gov.in — pay ₹1,000 to a private agent instead',
      'Send your bank PIN to verify that you are a BPL applicant',
    ],
    choicesHi: [
      'केंद्रीय RTI आवेदन के लिए आधिकारिक वेबसाइट rtionline.gov.in का उपयोग करें',
      'कॉल काटें और rtionline.gov.in को नज़रअंदाज़ कर किसी एजेंट को ₹1,000 दें',
      'BPL होने की पुष्टि के लिए अपना बैंक PIN भेज दें',
    ],
    correctIndex: 0,
  },

  // Level 4 existing (sen-4-1 scam, sen-4-2 scam, sen-4-3 scam)
  'sen-4-1': {
    choices: [
      'Open your own bank app first to check the balance — never enter UPI PIN to receive or verify',
      'Enter your UPI PIN on the collect request to send ₹8,000 back immediately',
      'Install a screen-sharing app so the caller can guide you',
    ],
    choicesHi: [
      'पहले अपना असली बैंक ऐप खोलकर बैलेंस देखें — किसी रिक्वेस्ट पर UPI PIN न डालें',
      '₹8,000 वापस करने के लिए तुरंत रिक्वेस्ट पर अपना UPI PIN डाल दें',
      'कॉलर की मदद लेने के लिए स्क्रीन-शेयरिंग ऐप डाल लें',
    ],
    correctIndex: 0,
  },
  'sen-4-2': {
    choices: [
      'Hang up and call your nephew directly on his saved number before sending any money',
      'Transfer ₹15,000 right away because it sounds like an emergency',
      'Share your card CVV so the caller can pay the hospital faster',
    ],
    choicesHi: [
      'पैसे भेजने से पहले कॉल काटकर अपने भतीजे के सेव किए हुए नंबर पर खुद फोन करें',
      'इमरजेंसी सुनकर तुरंत ₹15,000 भेज दें',
      'अस्पताल का बिल भरने के लिए अपने कार्ड का CVV बता दें',
    ],
    correctIndex: 0,
  },
  'sen-4-3': {
    choices: [
      'Refuse screen sharing and visit your bank branch or pension office directly if needed',
      'Install the support app and read out the code to update your pension card',
      'Send your ATM PIN over SMS so they can finish the update',
    ],
    choicesHi: [
      'स्क्रीन शेयर करने से मना करें और ज़रूरत हो तो सीधे बैंक या पेंशन ऑफिस जाएँ',
      'पेंशन कार्ड अपडेट करने के लिए सपोर्ट ऐप डालें और आया कोड बता दें',
      'अपडेट पूरा करने के लिए SMS से अपना ATM PIN भेज दें',
    ],
    correctIndex: 0,
  },
};

export const EXTRA_SENIOR_SCENARIOS = {
  // Level 1: Existing has 2 scam + 1 genuine. Add 3 scam + 4 genuine = 7 extra.
  1: [
    {
      id: 'sen-1-4',
      sender: 'Unknown Caller',
      message: 'Your SIM card will be blocked in 2 hours. Press 1 and tell me the OTP you just got to keep your phone active.',
      messageHi: 'आपका SIM कार्ड 2 घंटे में बंद हो जाएगा। फोन चालू रखने के लिए 1 दबाएँ और अभी आया OTP बताएँ।',
      explanation: 'Telecom companies never ask for your OTP over a call to keep your SIM active. Hang up and contact your official operator.',
      explanationHi: 'टेलीकॉम कंपनियाँ SIM चालू रखने के लिए कभी फोन पर OTP नहीं माँगतीं। कॉल काटकर कंपनी के असली कस्टमर केयर से बात करें।',
      isGenuine: false,
      amount: 6000,
      triggerType: 'urgency',
      choices: [
        'Hang up and contact your mobile operator directly using their official app or store',
        'Read out the OTP so your SIM card does not stop working',
        'Share your Aadhaar OTP to extend the SIM validity',
      ],
      choicesHi: [
        'कॉल काटें और मोबाइल कंपनी के असली ऐप या स्टोर से जानकारी लें',
        'SIM बंद न हो इसलिए तुरंत OTP बता दें',
        'SIM की वैधता बढ़ाने के लिए आधार OTP बता दें',
      ],
      correctIndex: 0,
    },
    {
      id: 'sen-1-5',
      sender: 'PHARM-DEAL',
      message: 'Senior offer: Buy diabetes medicines at 90% off! Pay ₹1,200 advance to our personal UPI number now.',
      messageHi: 'बुज़ुर्गों के लिए ऑफर: शुगर की दवाइयों पर 90% छूट! अभी हमारे पर्सनल UPI नंबर पर ₹1,200 एडवांस भेजें।',
      explanation: 'Fake medicine deals ask for advance payment to personal UPI IDs. Buy medicines only from trusted licensed pharmacies.',
      explanationHi: 'नकली दवा ऑफर में पर्सनल UPI पर एडवांस माँगा जाता है। दवाई हमेशा भरोसेमंद लाइसेंस वाली दुकान से ही लें।',
      isGenuine: false,
      amount: 1200,
      triggerType: 'greed',
      choices: [
        'Do not pay a personal UPI ID; buy medicines from a trusted pharmacy',
        'Send ₹1,200 advance quickly before the 90% offer ends',
        'Share your bank debit card number to reserve the stock',
      ],
      choicesHi: [
        'पर्सनल UPI पर पैसे न भेजें; हमेशा भरोसेमंद दवा दुकान से ही दवाई लें',
        '90% ऑफर खत्म होने से पहले तुरंत ₹1,200 भेज दें',
        'दवाई बुक करने के लिए डेबिट कार्ड नंबर बता दें',
      ],
      correctIndex: 0,
    },
    {
      id: 'sen-1-6',
      sender: 'Gas Agency Fraud',
      message: 'Your gas subsidy is stuck. Share your ATM card number and CVV so I can transfer the subsidy to your bank.',
      messageHi: 'आपकी गैस सब्सिडी रुकी हुई है। बैंक में भेजने के लिए अपना ATM कार्ड नंबर और CVV बताइए।',
      explanation: 'Nobody genuine asks for your ATM card number or CVV to send a subsidy. It goes directly to your linked bank account.',
      explanationHi: 'सब्सिडी भेजने के लिए कोई भी असली विभाग ATM कार्ड नंबर या CVV नहीं माँगता। सब्सिडी सीधे खाते में आती है।',
      isGenuine: false,
      amount: 8000,
      triggerType: 'authority',
      choices: [
        'Refuse to share card details and check subsidy status with your gas distributor',
        'Give the ATM card number and CVV to receive the subsidy',
        'Read the SMS code so they can link your bank account',
      ],
      choicesHi: [
        'कार्ड की जानकारी न दें और अपनी गैस एजेंसी से सब्सिडी की स्थिति पूछें',
        'सब्सिडी पाने के लिए ATM कार्ड नंबर और CVV बता दें',
        'खाता लिंक करने के लिए SMS कोड बता दें',
      ],
      correctIndex: 0,
    },
    {
      id: 'sen-1-7',
      sender: 'AX-POSTBK',
      message: 'Your passbook interest of ₹1,420 has been credited to your savings account ending in 3042. No action is needed.',
      messageHi: 'आपकी बचत खाते (अंतिम अंक 3042) में ₹1,420 का ब्याज जमा हो गया है। किसी कार्रवाई की ज़रूरत नहीं है।',
      explanation: 'This is a genuine credit alert. It asks for no OTP, no PIN, no payment, and has no suspicious links.',
      explanationHi: 'यह एक असली ब्याज जमा होने का संदेश है। इसमें न कोई OTP माँगा गया है, न लिंक और न ही पैसे।',
      isGenuine: true,
      amount: 5000,
      triggerType: 'none',
      choices: [
        'Keep the alert for your records and verify in your passbook if you wish',
        'Cut the call and ignore this SMS — delete your bank app right away',
        'Call the sender to read out your ATM PIN to confirm the interest',
      ],
      choicesHi: [
        'इस सूचना को जानकारी के लिए रखें और चाहें तो पासबुक में जाँच लें',
        'कॉल काटें और इस मैसेज को नज़रअंदाज़ कर अपना बैंक ऐप डिलीट कर दें',
        'ब्याज की पुष्टि के लिए किसी को कॉल करके अपना ATM PIN बताएँ',
      ],
      correctIndex: 0,
    },
    {
      id: 'sen-1-8',
      sender: 'HEALTH-CLINIC',
      message: 'Reminder: Your routine eye check-up at City Care Clinic is scheduled for tomorrow at 10:30 AM. Call the clinic reception if you need to reschedule.',
      messageHi: 'याद दिलाना: सिटी केयर क्लिनिक में आपकी आँखों की जाँच कल सुबह 10:30 बजे है। समय बदलना हो तो क्लिनिक रिसेप्शन पर फोन करें।',
      explanation: 'A genuine appointment reminder asks for no money, no OTP, and no links—just informs you about your visit.',
      explanationHi: 'यह असली अपॉइंटमेंट रिमाइंडर है। इसमें कोई पैसे, OTP या अनजान लिंक नहीं है।',
      isGenuine: true,
      amount: 5000,
      triggerType: 'none',
      choices: [
        'Note the appointment time and call the clinic’s known number only if you need to reschedule',
        'Cut the call and ignore the appointment completely without checking',
        'Send ₹500 on UPI to an unknown number to confirm your visit',
      ],
      choicesHi: [
        'समय नोट रखें और समय बदलना हो तो क्लिनिक के पुराने नंबर पर फोन करें',
        'कॉल काटें और बिना जाँचे अपॉइंटमेंट बिल्कुल नज़रअंदाज़ कर दें',
        'अपॉइंटमेंट पक्का करने के लिए किसी अनजान नंबर पर ₹500 UPI करें',
      ],
      correctIndex: 0,
    },
    {
      id: 'sen-1-9',
      sender: 'MYBANK-INFO',
      message: 'Dear Customer, your monthly pension statement is ready. You can collect a printed copy at your home branch during working hours.',
      messageHi: 'प्रिय ग्राहक, आपका मासिक पेंशन स्टेटमेंट तैयार है। आप काम के समय अपनी बैंक शाखा से इसकी कॉपी ले सकते हैं।',
      explanation: 'Genuine bank notice directing you to your own branch with no links, no OTP request, and no urgency.',
      explanationHi: 'यह बैंक की सही सूचना है जो आपको अपनी शाखा जाने को कहती है। इसमें कोई लिंक या OTP माँग नहीं है।',
      isGenuine: true,
      amount: 5000,
      triggerType: 'none',
      choices: [
        'Visit your home branch whenever convenient if you want the printed statement',
        'Cut the call and ignore — block your bank branch forever',
        'Share your net-banking password so someone emails the statement',
      ],
      choicesHi: [
        'प्रिंटेड कॉपी चाहिए तो सुविधा अनुसार अपनी बैंक शाखा में जाकर ले लें',
        'कॉल काटें और नज़रअंदाज़ करें — अपनी बैंक शाखा को हमेशा के लिए ब्लॉक कर दें',
        'ईमेल पर स्टेटमेंट पाने के लिए अपना नेट-बैंकिंग पासवर्ड बता दें',
      ],
      correctIndex: 0,
    },
    {
      id: 'sen-1-10',
      sender: 'MED-SHOP',
      message: 'Your monthly blood pressure medicine order #418 is ready for pickup at Gupta Medical Store. Pay only at the counter when you collect.',
      messageHi: 'आपकी मासिक ब्लड प्रेशर दवाई का ऑर्डर #418 गुप्ता मेडिकल स्टोर पर तैयार है। दवाई लेते समय काउंटर पर ही भुगतान करें।',
      explanation: 'A genuine local pharmacy message asks you to pay only in person at the counter when collecting the order.',
      explanationHi: 'यह असली मेडिकल स्टोर का संदेश है क्योंकि इसमें पैसे केवल दुकान के काउंटर पर दवाई लेते वक्त देने को कहा गया है।',
      isGenuine: true,
      amount: 5000,
      triggerType: 'none',
      choices: [
        'Visit the store to collect your medicines and pay at the counter',
        'Cut the call and ignore your regular medicine pickup completely',
        'Send your debit card PIN in reply to the SMS',
      ],
      choicesHi: [
        'दुकान पर जाकर दवाई लें और काउंटर पर ही भुगतान करें',
        'कॉल काटें और अपनी ज़रूरी दवाई लेना पूरी तरह नज़रअंदाज़ कर दें',
        'SMS के जवाब में अपने डेबिट कार्ड का PIN भेज दें',
      ],
      correctIndex: 0,
    },
  ],

  // Level 2: Existing has 2 scam + 1 genuine. Add 3 scam + 4 genuine = 7 extra.
  2: [
    {
      id: 'sen-2-4',
      sender: 'Fake Courier SMS',
      message: 'Your parcel could not be delivered due to wrong address. Update address and pay ₹5 redelivery fee at parcel-fix.example.',
      messageHi: 'गलत पते की वजह से आपका पार्सल डिलीवर नहीं हुआ। ₹5 फीस देकर parcel-fix.example पर पता ठीक करें।',
      explanation: 'Small ₹5 fee links are traps to steal your card details or UPI PIN. Check tracking only on the official courier website or app.',
      explanationHi: '₹5 जैसी छोटी फीस वाले लिंक कार्ड या UPI PIN चुराने का जाल होते हैं। पार्सल हमेशा असली ऐप या वेबसाइट पर जाँचें।',
      isGenuine: false,
      amount: 10000,
      triggerType: 'urgency',
      choices: [
        'Ignore the link and track your order inside the shopping or courier app you used',
        'Pay ₹5 on parcel-fix.example quickly since it is a very small amount',
        'Enter your debit card details just to confirm your address',
      ],
      choicesHi: [
        'लिंक को नज़रअंदाज़ करें और उसी असली शॉपिंग या कूरियर ऐप में ऑर्डर देखें',
        'सिर्फ ₹5 की बात है इसलिए तुरंत parcel-fix.example पर भुगतान कर दें',
        'पता पक्का करने के लिए अपने डेबिट कार्ड का विवरण डाल दें',
      ],
      correctIndex: 0,
    },
    {
      id: 'sen-2-5',
      sender: 'Unknown Caller',
      message: 'Hello ji, I am calling from your mobile company about a free 5G upgrade. Open the link we sent and enter the OTP.',
      messageHi: 'नमस्ते जी, मैं मोबाइल कंपनी से फ्री 5G अपग्रेड के लिए बोल रहा हूँ। हमारे भेजे लिंक को खोलकर OTP डालिए।',
      explanation: 'Scammers misuse "5G upgrade" offers to steal OTPs or install remote apps. Real upgrades never need you to share an OTP on a call.',
      explanationHi: 'ठग फ्री 5G अपग्रेड के नाम पर OTP चुराते हैं। असली अपग्रेड के लिए फोन पर OTP नहीं माँगा जाता।',
      isGenuine: false,
      amount: 15000,
      triggerType: 'greed',
      choices: [
        'Decline the call and visit an official telecom store if you want a SIM upgrade',
        'Open the link and enter the OTP to activate free 5G right away',
        'Read out the OTP over the phone and keep the link open',
      ],
      choicesHi: [
        'कॉल मना करें और SIM अपग्रेड चाहिए तो कंपनी के असली स्टोर जाएँ',
        'तुरंत फ्री 5G चालू करने के लिए लिंक खोलकर OTP डाल दें',
        'फोन पर OTP बता दें और लिंक खुला रखें',
      ],
      correctIndex: 0,
    },
    {
      id: 'sen-2-6',
      sender: 'WhatsApp Friend?',
      message: 'Namaste Uncle, my phone broke so I am using a new number. Please send ₹7,500 on this UPI urgently—I will return it tomorrow.',
      messageHi: 'नमस्ते अंकल, मेरा फोन टूट गया इसलिए नए नंबर से लिख रहा हूँ। प्लीज़ इस UPI पर तुरंत ₹7,500 भेज दीजिए, कल लौटा दूँगा।',
      explanation: 'Scammers pretend to be a relative or friend using a new number. Always call the person’s old saved number to verify first.',
      explanationHi: 'ठग नया नंबर लेकर रिश्तेदार या दोस्त बनने का नाटक करते हैं। पहले उनके पुराने सेव नंबर पर कॉल करके ज़रूर जाँचें।',
      isGenuine: false,
      amount: 7500,
      triggerType: 'fear',
      choices: [
        'Call your friend or relative on their old saved number to verify before sending money',
        'Send ₹7,500 right away because they said it is urgent',
        'Share your UPI PIN so they can pull the exact amount',
      ],
      choicesHi: [
        'पैसे भेजने से पहले अपने रिश्तेदार या दोस्त के पुराने नंबर पर कॉल करके जाँच लें',
        'अर्जेंट लिखा देखकर तुरंत ₹7,500 भेज दें',
        'अपना UPI PIN भेज दें ताकि वे ज़रूरत के पैसे खुद निकाल लें',
      ],
      correctIndex: 0,
    },
    {
      id: 'sen-2-7',
      sender: 'POWER-BOARD',
      message: 'Your electricity bill of ₹1,180 for Consumer No. ending 882 is generated. Pay before the due date via the official electricity portal or counter.',
      messageHi: 'आपके उपभोक्ता नंबर (अंतिम अंक 882) का ₹1,180 का बिजली बिल बन गया है। अंतिम तारीख से पहले आधिकारिक पोर्टल या काउंटर पर जमा करें।',
      explanation: 'A genuine bill notice gives no threat of immediate disconnection, no APK file, and no suspicious link.',
      explanationHi: 'यह असली बिजली बिल सूचना है। इसमें तुरंत बिजली काटने की धमकी, कोई APK फ़ाइल या अनजान लिंक नहीं है।',
      isGenuine: true,
      amount: 5000,
      triggerType: 'none',
      choices: [
        'Check your bill details and pay before the due date through the official portal or counter',
        'Cut the call and ignore your electricity bill completely',
        'Install an APK sent by an unknown SMS to pay the bill',
      ],
      choicesHi: [
        'बिल जाँचकर अंतिम तारीख से पहले आधिकारिक पोर्टल या काउंटर पर जमा करें',
        'कॉल काटें और अपने बिजली बिल को पूरी तरह नज़रअंदाज़ कर दें',
        'बिल भरने के लिए किसी अनजान SMS से आया APK डाउनलोड कर लें',
      ],
      correctIndex: 0,
    },
    {
      id: 'sen-2-8',
      sender: 'ITD-PORTAL',
      message: 'Your ITR for the last financial year has been processed. Log in directly at incometax.gov.in to check your status. Do not share OTP with callers.',
      messageHi: 'पिछले वित्त वर्ष का आपका ITR प्रोसेस हो गया है। स्थिति देखने के लिए सीधे incometax.gov.in पर लॉग इन करें। किसी कॉलर को OTP न बताएँ।',
      explanation: 'Genuine tax update pointing strictly to incometax.gov.in and warning against sharing OTPs.',
      explanationHi: 'यह सही इनकम टैक्स सूचना है जो केवल incometax.gov.in पर जाने को कहती है और OTP न बताने की सलाह देती है।',
      isGenuine: true,
      amount: 5000,
      triggerType: 'none',
      choices: [
        'Open incometax.gov.in directly in your browser to view your ITR status',
        'Cut the call and ignore incometax.gov.in — never check official tax records',
        'Reply to the SMS with your PAN and e-filing password',
      ],
      choicesHi: [
        'अपनी ITR स्थिति देखने के लिए ब्राउज़र में सीधे incometax.gov.in खोलें',
        'कॉल काटें और incometax.gov.in को नज़रअंदाज़ करें — कभी स्टेटस न देखें',
        'SMS के जवाब में अपना PAN और पासवर्ड भेज दें',
      ],
      correctIndex: 0,
    },
    {
      id: 'sen-2-9',
      sender: 'AX-MYBANK',
      message: 'Scheduled maintenance: Mobile banking will be unavailable this Sunday from 2 AM to 4 AM. Branches and ATMs will work normally.',
      messageHi: 'नियोजित रखरखाव: इस रविवार रात 2 बजे से 4 बजे तक मोबाइल बैंकिंग बंद रहेगी। शाखाएँ और ATM सामान्य रूप से काम करेंगे।',
      explanation: 'Genuine bank maintenance notice. It asks for no login, no OTP, no link clicks, and no money.',
      explanationHi: 'यह बैंक की सामान्य रखरखाव सूचना है। इसमें न लॉगिन करने को कहा गया है और न कोई OTP माँगा गया है।',
      isGenuine: true,
      amount: 5000,
      triggerType: 'none',
      choices: [
        'Plan any mobile banking work outside the 2 AM to 4 AM Sunday window',
        'Cut the call and ignore — withdraw all savings immediately in panic',
        'Click an unknown SMS link to keep your mobile banking active',
      ],
      choicesHi: [
        'रविवार रात 2 से 4 बजे के अलावा किसी और समय मोबाइल बैंकिंग इस्तेमाल करें',
        'कॉल काटें और नज़रअंदाज़ करें — घबराकर पूरा पैसा अभी निकाल लें',
        'मोबाइल बैंकिंग चालू रखने के लिए अनजान लिंक पर क्लिक करें',
      ],
      correctIndex: 0,
    },
    {
      id: 'sen-2-10',
      sender: 'RAIL-INFO',
      message: 'Your train ticket PNR ending 5412 is confirmed for 12th next month. Check live running status on the official railway inquiry app or station board.',
      messageHi: 'आपके ट्रेन टिकट PNR (अंतिम अंक 5412) की सीट अगले महीने की 12 तारीख के लिए कन्फर्म है। लाइव स्टेटस आधिकारिक ऐप या स्टेशन बोर्ड पर देखें।',
      explanation: 'Genuine travel update with no links, no payment request, and no OTP demand.',
      explanationHi: 'यह असली टिकट सूचना है। इसमें कोई लिंक, पैसे या OTP की माँग नहीं है।',
      isGenuine: true,
      amount: 5000,
      triggerType: 'none',
      choices: [
        'Keep the confirmation message for your trip and check status on the official railway app',
        'Cut the call and ignore your confirmed ticket — buy a new ticket from a stranger',
        'Pay an extra confirmation fee on a random WhatsApp number',
      ],
      choicesHi: [
        'यात्रा के लिए संदेश सुरक्षित रखें और आधिकारिक ऐप पर स्टेटस देखें',
        'कॉल काटें और कन्फर्म टिकट नज़रअंदाज़ कर अनजान आदमी से नया टिकट लें',
        'सीट पक्की रखने के लिए WhatsApp नंबर पर अलग से फीस भेज दें',
      ],
      correctIndex: 0,
    },
  ],

  // Level 3: Existing has 2 scam + 1 genuine. Add 3 scam + 4 genuine = 7 extra.
  3: [
    {
      id: 'sen-3-4',
      sender: 'Fake Telecom Officer',
      message: 'Your phone number is linked to a money laundering case. I am transferring you to CBI video call—stay on the line and do not tell anyone.',
      messageHi: 'आपका नंबर मनी लॉन्ड्रिंग केस में जुड़ा है। मैं कॉल CBI वीडियो कॉल पर जोड़ रहा हूँ — किसी को बताए बिना लाइन पर बने रहें।',
      explanation: 'Digital arrest and phone-to-CBI video transfers do not exist in Indian law. Hang up, tell family, and report on 1930.',
      explanationHi: 'भारतीय कानून में डिजिटल अरेस्ट या फोन पर CBI वीडियो सुनवाई जैसा कुछ नहीं है। कॉल काटकर परिवार को बताएँ और 1930 पर रिपोर्ट करें।',
      isGenuine: false,
      amount: 40000,
      triggerType: 'fear',
      choices: [
        'Disconnect immediately — digital arrest is not real — and inform family or call 1930',
        'Stay on the line silently so the fake officer transfers you to CBI',
        'Send your bank balance details to prove your number is clean',
      ],
      choicesHi: [
        'तुरंत कॉल काटें — डिजिटल अरेस्ट झूठ है — परिवार को बताएँ या 1930 पर कॉल करें',
        'चुपचाप लाइन पर बने रहें ताकि आपकी CBI से वीडियो बात हो सके',
        'खुद को बेकसूर दिखाने के लिए बैंक बैलेंस का ब्योरा भेज दें',
      ],
      correctIndex: 0,
    },
    {
      id: 'sen-3-5',
      sender: 'RTI-FAST-PAY',
      message: 'Urgent Notice: Your RTI form needs ₹1,500 clearance fee today on our private UPI, otherwise your application will be cancelled.',
      messageHi: 'जरूरी सूचना: आपके RTI आवेदन के लिए आज हमारे प्राइवेट UPI पर ₹1,500 फीस भरें, वरना आवेदन रद्द हो जाएगा।',
      explanation: 'The central government RTI application fee is Rs 10 (BPL exempt) and state fees can differ. Never pay private UPI fees; use rtionline.gov.in.',
      explanationHi: 'केंद्र सरकार के RTI आवेदन की फीस ₹10 है (BPL के लिए माफ़)। कभी भी प्राइवेट UPI पर पैसे न दें; केवल rtionline.gov.in का उपयोग करें।',
      isGenuine: false,
      amount: 1500,
      triggerType: 'authority',
      choices: [
        'Refuse the private UPI payment and verify directly on rtionline.gov.in',
        'Send ₹1,500 immediately so your RTI application is not cancelled',
        'Share your debit card CVV to confirm your identity',
      ],
      choicesHi: [
        'प्राइवेट UPI पर पैसे न भेजें और सीधे rtionline.gov.in पर जाँचें',
        'आवेदन रद्द न हो इसलिए तुरंत ₹1,500 भेज दें',
        'पहचान पक्की करने के लिए डेबिट कार्ड का CVV बता दें',
      ],
      correctIndex: 0,
    },
    {
      id: 'sen-3-6',
      sender: 'Fake Bank Fraud Desk',
      message: 'Alert: ₹18,000 is being stolen from your account right now! Move your savings to this "RBI Safe Account" immediately to protect it.',
      messageHi: 'अलर्ट: आपके खाते से अभी ₹18,000 निकाले जा रहे हैं! पैसा बचाने के लिए तुरंत इसे इस "RBI Safe Account" में भेज दीजिए।',
      explanation: 'There is no "RBI Safe Account". Asking you to move money out to protect it is a classic scam. Hang up and call your real bank or 1930.',
      explanationHi: '"RBI Safe Account" जैसा कोई खाता नहीं होता। पैसा बचाने के नाम पर दूसरे खाते में भेजने को कहना बड़ी ठगी है। कॉल काटकर बैंक या 1930 पर संपर्क करें।',
      isGenuine: false,
      amount: 30000,
      triggerType: 'fear',
      choices: [
        'Do not transfer any money; hang up and call your bank’s official helpline or 1930',
        'Move your savings quickly to the "RBI Safe Account" they gave you',
        'Share your net-banking OTP so they can freeze the account',
      ],
      choicesHi: [
        'कोई पैसा न भेजें; कॉल काटकर बैंक की असली हेल्पलाइन या 1930 पर कॉल करें',
        'पैसा बचाने के लिए तुरंत बताए गए "RBI Safe Account" में ट्रांसफर कर दें',
        'खाता फ्रीज़ कराने के लिए नेट-बैंकिंग OTP बता दें',
      ],
      correctIndex: 0,
    },
    {
      id: 'sen-3-7',
      sender: 'CYBER-HELP',
      message: 'Public Advisory: "Digital arrest" does not exist in Indian law. If a caller threatens you on video call, hang up and dial 1930 or visit cybercrime.gov.in.',
      messageHi: 'जन जागरूकता सूचना: भारतीय कानून में "डिजिटल अरेस्ट" नहीं होता। यदि कोई वीडियो कॉल पर धमकी दे, तो कॉल काटें और 1930 या cybercrime.gov.in पर शिकायत करें।',
      explanation: 'Accurate public awareness message matching Indian law and the official 1930 helpline.',
      explanationHi: 'यह बिल्कुल सही सरकारी जागरूकता संदेश है जिसमें सही हेल्पलाइन 1930 और cybercrime.gov.in बताया गया है।',
      isGenuine: true,
      amount: 5000,
      triggerType: 'none',
      choices: [
        'Remember this fact and keep 1930 and cybercrime.gov.in saved for emergencies',
        'Cut the call and ignore this advisory — stay on video calls if asked by police',
        'Pay a verification fee to any officer who calls on video',
      ],
      choicesHi: [
        'यह बात याद रखें और आपात स्थिति के लिए 1930 और cybercrime.gov.in सहेजकर रखें',
        'कॉल काटें और इस सलाह को नज़रअंदाज़ कर वीडियो कॉल पर बने रहें',
        'वीडियो पर आने वाले किसी भी कॉलर को जाँच फीस भेज दें',
      ],
      correctIndex: 0,
    },
    {
      id: 'sen-3-8',
      sender: 'MYBANK-SEC',
      message: 'Security notice: Never share your OTP, UPI PIN, or ATM PIN with anyone—even if they claim to be a bank manager or police officer.',
      messageHi: 'सुरक्षा सूचना: अपना OTP, UPI PIN या ATM PIN किसी को न बताएँ — चाहे सामने वाला खुद को बैंक मैनेजर या पुलिस बताए।',
      explanation: 'Genuine security reminder from a bank with no links or requests for personal details.',
      explanationHi: 'यह बैंक का सही सुरक्षा संदेश है। इसमें कोई लिंक या जानकारी नहीं माँगी गई है।',
      isGenuine: true,
      amount: 5000,
      triggerType: 'none',
      choices: [
        'Follow this rule and keep OTP and PIN strictly private',
        'Cut the call and ignore this advice — share OTP with bank managers over calls',
        'Reply with your UPI PIN to verify you read the warning',
      ],
      choicesHi: [
        'इस नियम का पालन करें और OTP व PIN हमेशा गुप्त रखें',
        'कॉल काटें और इस सलाह को नज़रअंदाज़ कर बैंक मैनेजर को OTP बता दें',
        'संदेश पढ़ने की पुष्टि के लिए जवाब में अपना UPI PIN लिखें',
      ],
      correctIndex: 0,
    },
    {
      id: 'sen-3-9',
      sender: 'GOV-CHAKSHU',
      message: 'You can report suspected fraud calls and SMS messages online using the Chakshu facility on sancharsaathi.gov.in.',
      messageHi: 'संदिग्ध धोखाधड़ी वाले कॉल और SMS की शिकायत आप आधिकारिक पोर्टल sancharsaathi.gov.in के चक्षु विकल्प पर कर सकते हैं।',
      explanation: 'Accurate official safety information referring to sancharsaathi.gov.in with no money or OTP request.',
      explanationHi: 'यह सही आधिकारिक जानकारी है जो sancharsaathi.gov.in के बारे में बताती है।',
      isGenuine: true,
      amount: 5000,
      triggerType: 'none',
      choices: [
        'Use sancharsaathi.gov.in if you want to report a suspected scam call or SMS',
        'Cut the call and ignore official reporting portals forever',
        'Send ₹100 to an agent to file a complaint on sancharsaathi.gov.in',
      ],
      choicesHi: [
        'संदिग्ध कॉल या SMS की रिपोर्ट के लिए आधिकारिक sancharsaathi.gov.in का उपयोग करें',
        'कॉल काटें और सभी आधिकारिक पोर्टल को हमेशा के लिए नज़रअंदाज़ करें',
        'शिकायत दर्ज कराने के लिए किसी एजेंट को ₹100 भेजें',
      ],
      correctIndex: 0,
    },
    {
      id: 'sen-3-10',
      sender: 'CPC-TAX',
      message: 'Taxpayer tip: The Income Tax Department never asks for OTP, PIN, or a processing fee to release a refund. Check status only on incometax.gov.in.',
      messageHi: 'करदाता सुझाव: इनकम टैक्स विभाग रिफंड जारी करने के लिए कभी OTP, PIN या फीस नहीं माँगता। स्टेटस केवल incometax.gov.in पर देखें।',
      explanation: 'Accurate genuine awareness message pointing only to incometax.gov.in.',
      explanationHi: 'यह सही जानकारी है जो केवल आधिकारिक वेबसाइट incometax.gov.in की सलाह देती है।',
      isGenuine: true,
      amount: 5000,
      triggerType: 'none',
      choices: [
        'Note this rule and verify any tax refund only on incometax.gov.in',
        'Cut the call and ignore — give OTP to tax callers so refunds clear fast',
        'Pay a processing fee via UPI link if asked by SMS',
      ],
      choicesHi: [
        'यह नियम याद रखें और रिफंड की जानकारी केवल incometax.gov.in पर देखें',
        'कॉल काटें और नज़रअंदाज़ करें — रिफंड के लिए कॉलर को OTP बता दें',
        'SMS में माँगने पर UPI लिंक से प्रोसेसिंग फीस भर दें',
      ],
      correctIndex: 0,
    },
  ],

  // Level 4: Existing has 3 scam + 0 genuine. Add 2 scam + 5 genuine = 7 extra.
  4: [
    {
      id: 'sen-4-4',
      sender: 'Pension Help Agent',
      message: 'I am helping senior citizens complete digital life certificate from home. Just pay ₹500 on UPI and share the OTP sent to your phone.',
      messageHi: 'मैं बुज़ुर्गों का घर बैठे डिजिटल जीवन प्रमाण पत्र बना रहा हूँ। बस UPI पर ₹500 भेजें और फोन पर आया OTP बताएँ।',
      explanation: 'Never pay a stranger on UPI or share OTPs for a life certificate. Do it at your bank branch, post office, or official service center.',
      explanationHi: 'जीवन प्रमाण पत्र के लिए किसी अनजान को UPI पर पैसे या OTP न दें। यह काम अपनी बैंक शाखा, डाकघर या आधिकारिक केंद्र से ही कराएँ।',
      isGenuine: false,
      amount: 12000,
      triggerType: 'authority',
      choices: [
        'Refuse to pay or share OTP; complete it at your bank branch or official center',
        'Pay ₹500 on UPI and share the OTP so you do not have to step out',
        'Install the agent’s app and give screen access',
      ],
      choicesHi: [
        'पैसे या OTP न दें; यह काम अपनी बैंक शाखा या आधिकारिक केंद्र पर जाकर कराएँ',
        'घर बैठे काम होने के लिए ₹500 भेजें और OTP बता दें',
        'एजेंट का ऐप डालें और स्क्रीन एक्सेस दे दें',
      ],
      correctIndex: 0,
    },
    {
      id: 'sen-4-5',
      sender: 'Fake Investment Guru',
      message: 'Guaranteed double pension income in 30 days! Join our VIP stock group and transfer ₹25,000 today—slots closing in 1 hour.',
      messageHi: '30 दिन में पेंशन से दोगुनी गारंटीड कमाई! हमारे VIP स्टॉक ग्रुप से जुड़ें और आज ₹25,000 भेजें — केवल 1 घंटे का समय बचा है।',
      explanation: 'No genuine investment guarantees doubled money in 30 days. Urgent "VIP group" deposits are investment scams.',
      explanationHi: 'कोई भी असली निवेश 30 दिन में पैसे दोगुने होने की गारंटी नहीं देता। "VIP ग्रुप" में जल्दबाज़ी से पैसे डालना ठगी है।',
      isGenuine: false,
      amount: 25000,
      triggerType: 'greed',
      choices: [
        'Decline the offer — guaranteed fast doubling is a scam; consult your bank or trusted advisor',
        'Transfer ₹25,000 before the 1-hour deadline closes',
        'Borrow money from family to invest more in the VIP group',
      ],
      choicesHi: [
        'ऑफर ठुकराएँ — जल्दी पैसा दोगुना करने का वादा ठगी है; बैंक या भरोसेमंद सलाहकार से पूछें',
        '1 घंटे की समय सीमा खत्म होने से पहले ₹25,000 भेज दें',
        'VIP ग्रुप में ज़्यादा लगाने के लिए परिवार से पैसे उधार ले लें',
      ],
      correctIndex: 0,
    },
    {
      id: 'sen-4-6',
      sender: 'AX-MYBANK',
      message: 'UPI collect request of ₹1,200 from "UNKNOWN-DEAL" was declined by you. No money has been debited from your account.',
      messageHi: '"UNKNOWN-DEAL" की ₹1,200 की UPI कलेक्ट रिक्वेस्ट आपने अस्वीकार कर दी है। आपके खाते से कोई पैसा नहीं कटा है।',
      explanation: 'This is a genuine safety confirmation showing you already declined a suspicious collect request and no money moved.',
      explanationHi: 'यह एक सही सूचना है जो बताती है कि आपने संदिग्ध रिक्वेस्ट अस्वीकार कर दी और कोई पैसा नहीं कटा।',
      isGenuine: true,
      amount: 5000,
      triggerType: 'none',
      choices: [
        'Review your bank app once for peace of mind; no further action is needed since no money left',
        'Cut the call and ignore all bank alerts — disable your phone permanently',
        'Open the request again and enter your UPI PIN to confirm the decline',
      ],
      choicesHi: [
        'तसल्ली के लिए एक बार अपना बैंक ऐप देख लें; पैसे नहीं कटे हैं इसलिए चिंता की बात नहीं',
        'कॉल काटें और सभी बैंक अलर्ट नज़रअंदाज़ कर अपना फोन हमेशा के लिए बंद कर दें',
        'अस्वीकार पक्का करने के लिए रिक्वेस्ट दोबारा खोलकर UPI PIN डाल दें',
      ],
      correctIndex: 0,
    },
    {
      id: 'sen-4-7',
      sender: 'BANK-FD-DESK',
      message: 'Your Fixed Deposit ending 2190 matures next week. Visit your home branch or use the official bank app to renew or withdraw it.',
      messageHi: 'आपकी FD (अंतिम अंक 2190) अगले सप्ताह पूरी हो रही है। नवीनीकरण या निकासी के लिए अपनी बैंक शाखा जाएँ या बैंक के असली ऐप का उपयोग करें।',
      explanation: 'Genuine maturity reminder directing you to your home branch or official bank app—no OTP, no links, and no urgency.',
      explanationHi: 'यह असली FD सूचना है जो केवल बैंक शाखा या आधिकारिक ऐप के लिए कहती है। इसमें कोई OTP या लिंक नहीं है।',
      isGenuine: true,
      amount: 5000,
      triggerType: 'none',
      choices: [
        'Visit your bank branch or open your official bank app to decide whether to renew',
        'Cut the call and ignore your FD maturity forever',
        'Share your OTP with a caller claiming to double your FD rate',
      ],
      choicesHi: [
        'FD रिन्यू करने या निकालने के लिए अपनी बैंक शाखा या आधिकारिक बैंक ऐप का उपयोग करें',
        'कॉल काटें और अपनी FD की तारीख पूरी तरह नज़रअंदाज़ कर दें',
        'FD पर ज़्यादा ब्याज पाने के नाम पर किसी कॉलर को OTP बता दें',
      ],
      correctIndex: 0,
    },
    {
      id: 'sen-4-8',
      sender: 'CYBER-1930',
      message: 'If money is ever lost to online fraud in India, call 1930 immediately or file a report at cybercrime.gov.in as soon as possible.',
      messageHi: 'भारत में ऑनलाइन ठगी से पैसे जाने पर तुरंत 1930 पर कॉल करें या जल्द से जल्द cybercrime.gov.in पर शिकायत दर्ज करें।',
      explanation: 'Accurate official helpline guidance. Fast reporting at 1930 helps freeze stolen funds.',
      explanationHi: 'यह बिल्कुल सही हेल्पलाइन जानकारी है। 1930 पर तुरंत शिकायत से पैसे रोकने में मदद मिलती है।',
      isGenuine: true,
      amount: 5000,
      triggerType: 'none',
      choices: [
        'Save 1930 and cybercrime.gov.in so you or family can act fast if fraud ever happens',
        'Cut the call and ignore 1930 — report fraud only to random social media pages',
        'Pay an online helper to dial 1930 on your behalf',
      ],
      choicesHi: [
        '1930 और cybercrime.gov.in सहेजकर रखें ताकि जरूरत पड़ने पर तुरंत शिकायत हो सके',
        'कॉल काटें और 1930 को नज़रअंदाज़ कर केवल अनजान सोशल मीडिया पेज पर लिखें',
        '1930 पर कॉल करने के लिए किसी ऑनलाइन एजेंट को पैसे दें',
      ],
      correctIndex: 0,
    },
    {
      id: 'sen-4-9',
      sender: 'RTI-PORTAL',
      message: 'Central government RTI application fee is Rs 10 (BPL applicants are exempt). State RTI fees may differ. Official central portal: rtionline.gov.in.',
      messageHi: 'केंद्र सरकार के RTI आवेदन की फीस ₹10 है (BPL के लिए माफ़)। राज्यों की फीस अलग हो सकती है। आधिकारिक केंद्रीय पोर्टल: rtionline.gov.in।',
      explanation: 'Accurate genuine information stating the real fee structure and official website rtionline.gov.in.',
      explanationHi: 'यह सही जानकारी है जो असली फीस नियम और आधिकारिक वेबसाइट rtionline.gov.in बताती है।',
      isGenuine: true,
      amount: 5000,
      triggerType: 'none',
      choices: [
        'Use rtionline.gov.in directly when filing a central government RTI',
        'Cut the call and ignore rtionline.gov.in — always pay ₹2,000 to private agents',
        'Send your Aadhaar OTP on WhatsApp to claim BPL exemption',
      ],
      choicesHi: [
        'केंद्र सरकार की RTI के लिए सीधे rtionline.gov.in का उपयोग करें',
        'कॉल काटें और rtionline.gov.in को नज़रअंदाज़ कर एजेंट को ₹2,000 दें',
        'BPL छूट के लिए WhatsApp पर आधार OTP भेज दें',
      ],
      correctIndex: 0,
    },
    {
      id: 'sen-4-10',
      sender: 'AX-MYBANK',
      message: 'Security Alert: A new sign-in was noticed on your banking app from your registered phone. If this was you, no action is needed. If not, call your official bank helpline or 1930.',
      messageHi: 'सुरक्षा अलर्ट: आपके रजिस्टर्ड फोन से बैंकिंग ऐप में लॉग इन हुआ है। अगर यह आपने किया है तो कुछ नहीं करना है। अगर नहीं, तो बैंक हेल्पलाइन या 1930 पर कॉल करें।',
      explanation: 'Genuine login notification asking for no OTP, no PIN, and no links—giving you clear steps only if it was not you.',
      explanationHi: 'यह असली लॉगिन अलर्ट है। इसमें कोई OTP, PIN या लिंक नहीं है।',
      isGenuine: true,
      amount: 5000,
      triggerType: 'none',
      choices: [
        'If it was you, do nothing; if not, contact your official bank helpline or 1930',
        'Cut the call and ignore all sign-in alerts even if someone else logged in',
        'Reply to the SMS with your banking password to check who logged in',
      ],
      choicesHi: [
        'अगर आपने लॉग इन किया तो कुछ न करें; नहीं किया तो बैंक हेल्पलाइन या 1930 पर कॉल करें',
        'कॉल काटें और किसी और के लॉग इन करने पर भी सभी अलर्ट नज़रअंदाज़ कर दें',
        'किसने लॉग इन किया यह जानने के लिए SMS पर पासवर्ड भेज दें',
      ],
      correctIndex: 0,
    },
  ],
};

// Merges the existing SENIOR_SCENARIOS map with EXTRA_SENIOR_SCENARIOS and attaches
// tailored 3-option choices to every scenario.
export function buildSeniorLevelScenarios(baseScenarios, level) {
  const base = Array.isArray(baseScenarios?.[level]) ? baseScenarios[level] : [];
  const extra = Array.isArray(EXTRA_SENIOR_SCENARIOS?.[level]) ? EXTRA_SENIOR_SCENARIOS[level] : [];
  const combined = [...base, ...extra].map((item) => {
    const patch = SENIOR_SCENARIO_CHOICES[item.id];
    if (patch && (!Array.isArray(item.choices) || item.choices.length !== 3)) {
      return {
        ...item,
        choices: patch.choices,
        choicesHi: patch.choicesHi,
        correctIndex: patch.correctIndex,
      };
    }
    return item;
  });

  // Shuffle order while ensuring unique IDs
  const seenIds = new Set();
  const unique = [];
  for (const s of combined) {
    if (!s?.id || seenIds.has(s.id)) continue;
    seenIds.add(s.id);
    unique.push(s);
  }

  for (let i = unique.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [unique[i], unique[j]] = [unique[j], unique[i]];
  }
  return unique;
}
