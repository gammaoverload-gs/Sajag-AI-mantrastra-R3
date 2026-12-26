// 10-question generator & validator for Youth (TrapOps Arena) and Civic Spotter tracks.
// Keeps src/questionAI.js untouched as requested.
// Guarantees every level returns 10 unique questions: 5 scam + 5 genuine,
// random order, harder from Level 1 to Level 4, with 3 message-specific choices (1 correct).

import { getTopicById } from './topics.js';
import { attachBackupTricks, sanitizeTrickData } from './scammerMind.js';

const GROQ_PROXY_URL = '/api/groq-chat';
const REQUIRED_COUNT = 10;
const REQUIRED_SCAM = 5;
const REQUIRED_GENUINE = 5;

const LEVEL_DIFFICULTY = {
  1: { name: 'Rookie', label: 'easy', desc: 'obvious red flags and basic safety checks' },
  2: { name: 'Aware', label: 'medium', desc: 'realistic everyday SMS, link, and call traps' },
  3: { name: 'Pressure', label: 'hard', desc: 'urgent authority threats, fake deadlines, and social engineering' },
  4: { name: 'Boss', label: 'hard', desc: 'subtle, sophisticated lookalike scams mixed with realistic genuine notices' },
};

const SYSTEM_PROMPT = `You are a DEFENSIVE Indian cyber scam-awareness quiz writer for SAJAG AI.
CRITICAL FACTS — NEVER CONTRADICT:
1. "Digital arrest" does not exist in Indian law. Police, CBI and ED never arrest anyone over a video call or demand money to clear a case.
2. Nobody genuine ever asks for your OTP, UPI PIN, ATM PIN, CVV or banking password.
3. The Income Tax Department never asks for OTP, PIN or a fee to release a refund. Official site: incometax.gov.in.
4. Central government RTI application fee is Rs 10 (BPL applicants are exempt). State fees can differ. Official central portal: rtionline.gov.in.
5. You never need a UPI PIN to receive money.
6. Report cyber fraud by calling 1930 or at cybercrime.gov.in. Report suspect calls/SMS via Chakshu on sancharsaathi.gov.in.
7. Never invent laws, fees or phone numbers. Use only fictional senders, placeholder phone numbers like +00 00000 00000, and fake URLs ending in .example.

STRICT RULES:
- Return EXACTLY 10 unique questions: EXACTLY 5 with "isScam": true and EXACTLY 5 with "isScam": false.
- Each question MUST have EXACTLY 3 distinct choices written specifically for THAT message, with EXACTLY 1 correct answer ("answer": 0, 1, or 2).
- For genuine messages ("isScam": false), the correct answer must NEVER be "cut the call and ignore" or similar blanket dismissal.
- Return STRICT JSON ONLY: no markdown fences or extra text.`;

function shuffle(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function normalizeTextKey(str) {
  return String(str || '').trim().toLowerCase().replace(/\s+/g, ' ');
}

function isBadGenuineAnswer(text) {
  const s = normalizeTextKey(text);
  return (
    (s.includes('cut the call') && s.includes('ignore')) ||
    (s.includes('hang up') && s.includes('ignore')) ||
    s === 'ignore and block' ||
    s === 'ignore completely'
  );
}

export function validateTenQuestions(list) {
  if (!Array.isArray(list) || list.length !== REQUIRED_COUNT) return false;

  const seenMessages = new Set();
  let scamCount = 0;
  let genuineCount = 0;

  for (const q of list) {
    if (!q || typeof q !== 'object') return false;
    if (typeof q.sender !== 'string' || !q.sender.trim()) return false;
    if (typeof q.message !== 'string' || !q.message.trim()) return false;
    if (typeof q.explanation !== 'string' || !q.explanation.trim()) return false;
    if (typeof q.isScam !== 'boolean') return false;

    const msgKey = normalizeTextKey(q.message);
    if (seenMessages.has(msgKey)) return false;
    seenMessages.add(msgKey);

    if (!Array.isArray(q.choices) || q.choices.length !== 3) return false;
    const choiceKeys = new Set();
    for (const c of q.choices) {
      if (typeof c !== 'string' || !c.trim()) return false;
      const ck = normalizeTextKey(c);
      if (choiceKeys.has(ck)) return false;
      choiceKeys.add(ck);
    }

    if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer > 2) return false;

    if (q.isScam) {
      scamCount += 1;
    } else {
      genuineCount += 1;
      if (isBadGenuineAnswer(q.choices[q.answer])) return false;
    }
  }

  return scamCount === REQUIRED_SCAM && genuineCount === REQUIRED_GENUINE;
}

function normalizeAndShuffleQuestion(raw, idx, fallbackTopic, levelNum) {
  const meta = LEVEL_DIFFICULTY[levelNum] || LEVEL_DIFFICULTY[1];
  const topicId = raw.topic || fallbackTopic || 'upi';
  const topicMeta = getTopicById(topicId);

  const originalChoices = raw.choices.map((c) => String(c).trim());
  const correctLabel = originalChoices[raw.answer];
  const shuffledChoices = shuffle(originalChoices);
  const newAnswer = shuffledChoices.indexOf(correctLabel);

  const trickData = raw.isScam ? sanitizeTrickData(raw) : null;

  return {
    id: raw.id || `lvl-${levelNum}-${topicId}-${idx}`,
    topic: topicId,
    topicLabel: topicMeta.displayName,
    type: raw.type || (raw.channel === 'PHONE CALL' ? 'fake-call' : 'what-next'),
    typeLabel: raw.typeLabel || (raw.isScam ? 'Spot the Trap' : 'Verify Safely'),
    channel: raw.channel || 'MESSAGE',
    level: meta.label,
    sender: raw.sender.trim(),
    message: raw.message.trim(),
    guide: raw.guide || 'Read carefully and pick the safest response for this message.',
    choices: shuffledChoices,
    answer: newAnswer >= 0 ? newAnswer : 0,
    explanation: raw.explanation.trim(),
    isScam: Boolean(raw.isScam),
    tricks: trickData ? trickData.tricks : [],
    trickReason: trickData ? trickData.trickReason : '',
    trickReasonHi: trickData ? trickData.trickReasonHi : '',
  };
}

// Local backups: 10 unique questions per level (5 scam + 5 genuine) for Youth (Levels 1-4)
const YOUTH_BACKUPS = {
  1: [
    {
      sender: 'SWIFTPAY-WIN',
      channel: 'MESSAGE',
      isScam: true,
      message: 'Congrats! You won ₹5,000 cashback. Enter your UPI PIN to receive the money in your account now.',
      choices: [
        'Ignore the request — you never need a UPI PIN to receive money',
        'Enter your UPI PIN quickly before the cashback expires',
        'Forward the message to friends and share your UPI ID and PIN',
      ],
      answer: 0,
      explanation: 'Entering a UPI PIN always sends money out, never receives it.',
    },
    {
      sender: 'Unknown Caller',
      channel: 'PHONE CALL',
      isScam: true,
      message: 'Your bank KYC just expired. Read me the 6-digit OTP on your phone so your UPI is not blocked tonight.',
      choices: [
        'Hang up and contact your bank using the official number on your card or passbook',
        'Read out the OTP so your UPI app stays active',
        'Stay on the call and send your debit card CVV as backup',
      ],
      answer: 0,
      explanation: 'Real banks never ask for your OTP over a call.',
    },
    {
      sender: 'BUYER-CHAT',
      channel: 'MESSAGE',
      isScam: true,
      message: 'I want to buy your old bike! Scan this QR code and enter your PIN to receive ₹3,000 advance.',
      choices: [
        'Refuse to scan the QR — scanning and entering PIN pays money out',
        'Scan the QR and enter your PIN to collect the ₹3,000 advance',
        'Send ₹1 first to test if the buyer’s QR code sends money back',
      ],
      answer: 0,
      explanation: 'QR codes are for paying money, never for receiving money.',
    },
    {
      sender: 'JOB-ALERT',
      channel: 'MESSAGE',
      isScam: true,
      message: 'Part-time job: Earn ₹3,000/day liking videos! Pay ₹499 registration fee to this personal UPI ID to start.',
      choices: [
        'Ignore the offer — genuine jobs never ask for a fee on a personal UPI ID',
        'Pay ₹499 quickly to unlock the daily task link',
        'Send your Aadhaar and bank password to register for free',
      ],
      answer: 0,
      explanation: 'Upfront fee "like-and-earn" offers are task scams.',
    },
    {
      sender: 'FREE-DATA',
      channel: 'MESSAGE',
      isScam: true,
      message: 'Free 50GB data pack for students! Claim it by logging in at free-data-offer.example with your phone OTP.',
      choices: [
        'Do not open the link or enter any OTP — check offers only in your official telecom app',
        'Open free-data-offer.example and submit the OTP immediately',
        'Share the link in your class group so everyone claims it',
      ],
      answer: 0,
      explanation: 'Fake free-data sites steal OTPs and hijack accounts.',
    },
    {
      sender: 'AX-MYBANK',
      channel: 'MESSAGE',
      isScam: false,
      message: 'Rs. 120.00 debited from A/c **4821 to CHAI POINT via UPI. If not done by you, report inside your bank app or call 1930.',
      choices: [
        'Confirm if you bought chai for ₹120; call 1930 only if it was unauthorized',
        'Cut the call and ignore all bank debit alerts forever',
        'Reply to the SMS with your UPI PIN to cancel the payment',
      ],
      answer: 0,
      explanation: 'Genuine debit alert with masked account number and no credential request.',
    },
    {
      sender: 'VD-UPISVC',
      channel: 'MESSAGE',
      isScam: false,
      message: 'UPI collect request of ₹299 from Campus Books was declined by you. No money was debited from your account.',
      choices: [
        'No action needed since you declined it and no money left your account',
        'Cut the call and ignore — delete your bank account immediately',
        'Send ₹299 manually to an unknown number to clear the notification',
      ],
      answer: 0,
      explanation: 'Genuine confirmation that your declined request moved zero rupees.',
    },
    {
      sender: 'COLLEGE-LIB',
      channel: 'MESSAGE',
      isScam: false,
      message: 'Reminder: Your borrowed textbook is due at the college library desk on Friday by 4 PM.',
      choices: [
        'Return or renew the book at the library desk before Friday 4 PM',
        'Cut the call and ignore the library deadline completely',
        'Pay a random online agent to return the book digitally',
      ],
      answer: 0,
      explanation: 'Harmless reminder with no links, no OTP request, and no payment demand.',
    },
    {
      sender: 'CYBER-1930',
      channel: 'MESSAGE',
      isScam: false,
      message: 'Safety Tip: Never share your OTP or UPI PIN with anyone. Report cyber fraud anytime by calling 1930 or at cybercrime.gov.in.',
      choices: [
        'Save 1930 and cybercrime.gov.in in case you ever need to report fraud',
        'Cut the call and ignore 1930 — share your OTP with support callers',
        'Click unknown SMS links to verify your safety status',
      ],
      answer: 0,
      explanation: 'Accurate public awareness message pointing to 1930 and cybercrime.gov.in.',
    },
    {
      sender: 'MYBANK-INFO',
      channel: 'MESSAGE',
      isScam: false,
      message: 'Scheduled maintenance: UPI services will pause briefly this Sunday from 2:00 AM to 3:30 AM. No action is required from you.',
      choices: [
        'Plan any urgent payments outside the Sunday 2:00 AM to 3:30 AM window',
        'Cut the call and ignore — send your PIN to keep UPI working',
        'Install a third-party app from a link to bypass maintenance',
      ],
      answer: 0,
      explanation: 'Routine bank maintenance notice asking for no login, OTP, or money.',
    },
  ],
  2: [
    {
      sender: '+00 00000 00002',
      channel: 'MESSAGE',
      isScam: true,
      message: 'Bro I accidentally sent ₹1,500 to your UPI. My phone is dying, send it back urgently to this other UPI ID!',
      choices: [
        'Check your actual bank/UPI app balance before sending a single rupee',
        'Transfer ₹1,500 immediately to the new UPI ID to help them out',
        'Forward the SMS screenshot and ask them to send a collect request',
      ],
      answer: 0,
      explanation: 'Fake credit SMS scams trick people into sending their own money back.',
    },
    {
      sender: 'PARCEL-FEE',
      channel: 'MESSAGE',
      isScam: true,
      message: 'Your order could not be delivered. Pay ₹10 redelivery fee at fast-parcel-fix.example within 1 hour.',
      choices: [
        'Ignore the link and check delivery status inside the shopping app you ordered from',
        'Pay ₹10 on fast-parcel-fix.example since the fee is tiny',
        'Enter your card CVV to confirm your home address',
      ],
      answer: 0,
      explanation: 'Tiny fee links harvest card details and UPI credentials.',
    },
    {
      sender: 'HOSTEL-FRIEND?',
      channel: 'MESSAGE',
      isScam: true,
      message: 'Hey, I lost my phone so texting from this new number. Can you UPI ₹4,000 for my exam fee? I will repay tonight.',
      choices: [
        'Call your friend on their old saved number to verify before sending money',
        'Send ₹4,000 right away so they do not miss their exam fee',
        'Share your UPI PIN so they can pay the fee directly',
      ],
      answer: 0,
      explanation: 'Impersonation scams use fake "new number" emergencies. Always verify by calling the known number.',
    },
    {
      sender: 'CRYPTO-CLUB',
      channel: 'MESSAGE',
      isScam: true,
      message: 'Exclusive student pool: Turn ₹2,000 into ₹12,000 in 48 hours! Join now and send money to our admin UPI.',
      choices: [
        'Stay away — guaranteed 6x returns in 48 hours is a classic scam',
        'Deposit ₹2,000 quickly to test if the pool pays out',
        'Invite roommates to join and earn referral cash',
      ],
      answer: 0,
      explanation: 'No real investment guarantees huge fixed returns in 48 hours.',
    },
    {
      sender: 'APP-SUPPORT',
      channel: 'PHONE CALL',
      isScam: true,
      message: 'To reverse your failed ₹850 food-delivery payment, install our screen-share app and open your UPI app.',
      choices: [
        'Refuse screen sharing and raise the refund ticket inside the official food app',
        'Install the screen-share app so the agent can process the refund faster',
        'Show only your UPI PIN box briefly on screen',
      ],
      answer: 0,
      explanation: 'Screen-sharing apps let scammers capture your OTPs, PINs, and bank balances.',
    },
    {
      sender: 'FOOD-APP',
      channel: 'MESSAGE',
      isScam: false,
      message: 'Your refund of ₹240 for Order #9021 has been initiated to your original payment method. Check order history in the app.',
      choices: [
        'Track the refund directly in your official food-delivery app order history',
        'Cut the call and ignore — never check if your refund arrives',
        'Share your OTP with an SMS sender to speed up the refund',
      ],
      answer: 0,
      explanation: 'Legitimate refund updates point you to your existing app and ask for no credentials.',
    },
    {
      sender: 'METRO-CARD',
      channel: 'MESSAGE',
      isScam: false,
      message: 'Your metro smart card ending 1190 has been recharged with ₹300. Updated balance will reflect at the next station gate tap.',
      choices: [
        'Keep the receipt SMS and tap your card at the gate as usual',
        'Cut the call and ignore — report your own recharge as fraud without checking',
        'Reply with your debit card number to activate the balance',
      ],
      answer: 0,
      explanation: 'Normal recharge confirmation with no link or request for sensitive info.',
    },
    {
      sender: 'AX-MYBANK',
      channel: 'MESSAGE',
      isScam: false,
      message: 'Alert: Rs. 1,500 received in A/c **4821 from R. VERMA via UPI. Check your bank app statement for details.',
      choices: [
        'Verify the credit in your official bank app if you were expecting ₹1,500',
        'Cut the call and ignore — uninstall your bank app immediately',
        'Enter your UPI PIN on a link to claim the ₹1,500',
      ],
      answer: 0,
      explanation: 'Genuine credit alerts never require you to click a link or enter a PIN.',
    },
    {
      sender: 'GOV-CHAKSHU',
      channel: 'MESSAGE',
      isScam: false,
      message: 'Received a suspicious scam call or SMS? Report it using Chakshu on the official portal sancharsaathi.gov.in.',
      choices: [
        'Use sancharsaathi.gov.in to report suspected spam or scam communications',
        'Cut the call and ignore official reporting portals completely',
        'Pay an agent on Telegram to file a Chakshu report',
      ],
      answer: 0,
      explanation: 'Accurate official info pointing only to sancharsaathi.gov.in.',
    },
    {
      sender: 'UPI-APP',
      channel: 'MESSAGE',
      isScam: false,
      message: 'You successfully changed your UPI transaction limit inside the app settings. If not done by you, lock your account in the app or call 1930.',
      choices: [
        'Do nothing if you changed it; otherwise lock your account in the app or call 1930',
        'Cut the call and ignore even if you never changed your limit',
        'Call an unknown number from SMS and share your new PIN',
      ],
      answer: 0,
      explanation: 'Genuine security alert giving clear safe steps only if unauthorized.',
    },
  ],
  3: [
    {
      sender: 'POWER-DESK',
      channel: 'MESSAGE',
      isScam: true,
      message: 'Your flat’s electricity will be cut at 9 PM tonight due to unpaid bill. Download our QuickPay APK file from bill-now.example.',
      choices: [
        'Do not install the APK; check your bill only on the official electricity board website or app',
        'Install the APK file right away to stop power disconnection',
        'Call the personal mobile number in the SMS and share your OTP',
      ],
      answer: 0,
      explanation: 'Unknown APK files can steal SMS OTPs and banking access.',
    },
    {
      sender: 'OLX-ARMY-BUYER',
      channel: 'PHONE CALL',
      isScam: true,
      message: 'I am sending ₹10,000 advance for your laptop through our army portal. Accept the UPI collect request and enter your PIN.',
      choices: [
        'Decline the collect request — you never enter UPI PIN to receive payment',
        'Accept the collect request and enter your UPI PIN to get ₹10,000',
        'Send ₹10 first to verify the buyer’s account',
      ],
      answer: 0,
      explanation: 'Accepting a collect request with your UPI PIN always debits money from your account.',
    },
    {
      sender: 'FAKE-BANK-FRAUD',
      channel: 'PHONE CALL',
      isScam: true,
      message: 'We blocked a ₹25,000 hack on your debit card! Read out the OTP right now to cancel the transaction permanently.',
      choices: [
        'Hang up and call the official bank helpline printed on the back of your card',
        'Read out the OTP quickly so the ₹25,000 hack is reversed',
        'Share your ATM PIN to lock the debit card',
      ],
      answer: 0,
      explanation: 'Scammers create panic about fake fraud alerts to steal your real OTP.',
    },
    {
      sender: 'TELEGRAM-TASK',
      channel: 'MESSAGE',
      isScam: true,
      message: 'You earned ₹300 on your trial task! Now unlock the ₹18,000 VIP tier by transferring ₹5,000 prepaid deposit.',
      choices: [
        'Stop immediately — paid prepaid tiers are classic task-scam traps',
        'Pay ₹5,000 because you already received ₹300 earlier',
        'Transfer ₹2,500 as half-deposit to test the VIP tier',
      ],
      answer: 0,
      explanation: 'Task scammers pay a tiny amount first to build trust, then steal large deposits.',
    },
    {
      sender: 'KYC-SUSPEND',
      channel: 'MESSAGE',
      isScam: true,
      message: 'Final Warning: Your wallet will be permanently closed in 30 minutes. Complete video KYC at wallet-kyc-check.example.',
      choices: [
        'Ignore the link and open your official wallet app directly to check KYC status',
        'Click wallet-kyc-check.example immediately before the 30-minute timer ends',
        'Upload PAN, Aadhaar, and banking password on that webpage',
      ],
      answer: 0,
      explanation: 'Urgent countdown warnings with unofficial .example links are phishing attacks.',
    },
    {
      sender: 'CYBER-ADVISORY',
      channel: 'MESSAGE',
      isScam: false,
      message: 'Reminder: Calling 1930 quickly after losing money in a cyber scam helps authorities freeze the stolen amount.',
      choices: [
        'Remember to call 1930 immediately if online financial fraud ever occurs',
        'Cut the call and ignore 1930 — wait several weeks before telling anyone',
        'Pay a private recovery agent on social media instead of calling 1930',
      ],
      answer: 0,
      explanation: 'True cyber safety information matching India’s official 1930 helpline.',
    },
    {
      sender: 'BANK-SEC',
      channel: 'MESSAGE',
      isScam: false,
      message: 'Your card ending 7710 was added to a new UPI profile on your device. If not done by you, report immediately in your bank app or call 1930.',
      choices: [
        'Confirm you linked the card yourself; if not, report via your bank app or 1930',
        'Cut the call and ignore all card security alerts forever',
        'Reply to the SMS with your full card number and CVV',
      ],
      answer: 0,
      explanation: 'Genuine security alert that only directs you to your official bank app or 1930.',
    },
    {
      sender: 'EXAM-PORTAL',
      channel: 'MESSAGE',
      isScam: false,
      message: 'Your semester exam hall ticket is published. Download it by logging into the official university student portal.',
      choices: [
        'Log in manually to your university’s official student portal to download it',
        'Cut the call and ignore your exam hall ticket completely',
        'Send your student password to an unknown WhatsApp helper',
      ],
      answer: 0,
      explanation: 'Genuine academic update with no suspicious link or money request.',
    },
    {
      sender: 'UPI-SAFE',
      channel: 'MESSAGE',
      isScam: false,
      message: 'Security Tip: Always verify the recipient name shown on your screen before entering your UPI PIN.',
      choices: [
        'Double-check the recipient’s name and amount before entering your UPI PIN',
        'Cut the call and ignore recipient names when sending money quickly',
        'Share your UPI PIN with friends so they verify payments for you',
      ],
      answer: 0,
      explanation: 'Safe, genuine awareness advice with no links or requests.',
    },
    {
      sender: 'CYBER-PORTAL',
      channel: 'MESSAGE',
      isScam: false,
      message: 'You can track the status of your filed cybercrime complaint online at cybercrime.gov.in using your acknowledgement number.',
      choices: [
        'Use cybercrime.gov.in with your acknowledgement number if you filed a complaint',
        'Cut the call and ignore cybercrime.gov.in — rely only on random callers',
        'Share your banking OTP to check complaint status',
      ],
      answer: 0,
      explanation: 'Accurate official portal guidance with no payment or credential request.',
    },
  ],
  4: [
    {
      sender: 'BANK-MGR-SPOOF',
      channel: 'PHONE CALL',
      isScam: true,
      message: 'We noticed suspicious access on your UPI. To keep your balance safe, temporarily move ₹20,000 to our "verification UPI vault".',
      choices: [
        'Hang up and contact your bank directly — banks never ask you to move money to a vault',
        'Transfer ₹20,000 temporarily to protect your account balance',
        'Share your net-banking password so they can verify the access log',
      ],
      answer: 0,
      explanation: 'No bank ever asks you to transfer money to a "safe" or "verification" account.',
    },
    {
      sender: 'REWARD-POINTS',
      channel: 'MESSAGE',
      isScam: true,
      message: 'Your credit card has ₹9,400 reward points expiring tonight! Redeem on card-points-claim.example by entering your card number and OTP.',
      choices: [
        'Ignore the link and check genuine reward points inside your bank’s official app',
        'Open card-points-claim.example and enter the OTP before midnight',
        'Forward the OTP to the customer care number listed on that site',
      ],
      answer: 0,
      explanation: 'Fake expiring reward-points links phish credit card numbers and OTPs.',
    },
    {
      sender: 'COURIER-REFUND',
      channel: 'MESSAGE',
      isScam: true,
      message: 'Your returned headset refund is approved! Install AnySupport APK to auto-link your UPI account and receive ₹2,499.',
      choices: [
        'Do not install any APK; track refunds strictly in the official shopping app',
        'Install AnySupport APK and open your UPI app to collect ₹2,499',
        'Share your debit card CVV as an alternative refund method',
      ],
      answer: 0,
      explanation: 'Remote-access APKs give scammers full control of your screen and OTPs.',
    },
    {
      sender: 'FAKE-INTERNSHIP',
      channel: 'MESSAGE',
      isScam: true,
      message: 'Selected for Remote Internship (₹25,000/month stipend)! Pay ₹1,950 refundable laptop security fee on our personal UPI today.',
      choices: [
        'Decline and verify on the company’s official website — real internships never ask for UPI security fees',
        'Pay ₹1,950 quickly because it is labeled refundable',
        'Send your PAN, Aadhaar, and bank login PIN to confirm joining',
      ],
      answer: 0,
      explanation: 'Real companies never ask interns to pay a security deposit to a personal UPI ID.',
    },
    {
      sender: 'SCREEN-CHECK',
      channel: 'PHONE CALL',
      isScam: true,
      message: 'Caller asks you to share your screen during a video call so they can "help you block" a fake UPI AutoPay mandate.',
      choices: [
        'End the call and inspect UPI AutoPay mandates directly inside your official UPI app',
        'Share your screen while opening your UPI app and entering your PIN',
        'Give them the OTP that arrives during the call',
      ],
      answer: 0,
      explanation: 'Managing AutoPay mandates must always be done privately inside your official UPI app.',
    },
    {
      sender: 'MYBANK-ALERT',
      channel: 'MESSAGE',
      isScam: false,
      message: 'Your UPI AutoPay mandate of ₹199/month for Music Stream is scheduled for debit in 2 days. Manage or cancel anytime in your UPI app.',
      choices: [
        'Open your official UPI app if you want to review or cancel the ₹199 subscription',
        'Cut the call and ignore all subscription alerts even if you want to cancel',
        'Call a stranger from an unknown SMS and share your PIN to cancel',
      ],
      answer: 0,
      explanation: 'Genuine pre-debit notification with no links and no request for credentials.',
    },
    {
      sender: 'SHOP-ORDER',
      channel: 'MESSAGE',
      isScam: false,
      message: 'Delivery update: Your order is out for delivery today. Share the 4-digit delivery confirmation PIN only with the delivery person in person at your door.',
      choices: [
        'Give the delivery PIN only in person after checking your package arrives',
        'Cut the call and ignore your delivery — share the PIN with anyone who calls',
        'Send the delivery PIN along with your banking OTP over chat',
      ],
      answer: 0,
      explanation: 'Genuine delivery confirmation PINs are shared only at your doorstep—never banking OTPs.',
    },
    {
      sender: 'AX-MYBANK',
      channel: 'MESSAGE',
      isScam: false,
      message: 'E-statement for your savings account **4821 is ready inside your official banking app. Remember: We never ask for OTP or PIN via calls.',
      choices: [
        'View the statement by opening your official banking app directly',
        'Cut the call and ignore — delete your bank app and send your password via email',
        'Click an unknown shortened link to download the statement faster',
      ],
      answer: 0,
      explanation: 'Genuine statement notice pointing to your official app with no credentials requested.',
    },
    {
      sender: 'CYBER-1930',
      channel: 'MESSAGE',
      isScam: false,
      message: 'Official reminder: Keep transaction SMS alerts enabled so you spot unauthorized payments early. Report fraud at 1930 or cybercrime.gov.in.',
      choices: [
        'Keep SMS alerts turned on and report any fraud immediately at 1930 or cybercrime.gov.in',
        'Cut the call and ignore — turn off all bank transaction alerts permanently',
        'Forward your transaction SMS and OTP to random tech-support pages',
      ],
      answer: 0,
      explanation: 'Accurate safety guidance referencing official reporting channels.',
    },
    {
      sender: 'SANCHAAR-INFO',
      channel: 'MESSAGE',
      isScam: false,
      message: 'You can check mobile connections registered in your name and report suspected fraud calls using official tools on sancharsaathi.gov.in.',
      choices: [
        'Visit sancharsaathi.gov.in directly when you want to verify numbers or report fraud',
        'Cut the call and ignore official portals — pay private callers to check your SIMs',
        'Share your Aadhaar OTP on WhatsApp with an unknown helper',
      ],
      answer: 0,
      explanation: 'Genuine official government resource pointing to sancharsaathi.gov.in.',
    },
  ],
};

// Local backups: 10 unique questions per level (5 scam + 5 genuine) for Civic Spotter (Levels 1-4)
const CIVIC_BACKUPS = {
  1: [
    {
      sender: 'ITR-REFUND',
      topic: 'itr',
      channel: 'MESSAGE',
      isScam: true,
      message: 'Your Income Tax refund of ₹14,200 is approved! Pay ₹299 processing fee at itr-release.example within 2 hours.',
      choices: [
        'Ignore the link — Income Tax never charges a fee to release refunds',
        'Pay ₹299 at itr-release.example quickly to claim ₹14,200',
        'Share your PAN and banking password on that page',
      ],
      answer: 0,
      explanation: 'The Income Tax Department never asks for a fee, OTP, or PIN to release a refund. Official site: incometax.gov.in.',
    },
    {
      sender: 'RTI-FAST-AGENT',
      topic: 'rti',
      channel: 'MESSAGE',
      isScam: true,
      message: 'Guaranteed RTI reply in 24 hours! Pay ₹1,500 agent fee today at rti-express-help.example.',
      choices: [
        'Avoid this site — central RTI fee is Rs 10 (BPL exempt) on rtionline.gov.in',
        'Pay ₹1,500 so you get a guaranteed 24-hour reply',
        'Send your debit card CVV to the agent to speed up filing',
      ],
      answer: 0,
      explanation: 'Central government RTI fee is Rs 10 (BPL exempt). State fees can differ. Official central portal: rtionline.gov.in.',
    },
    {
      sender: 'FAKE-CBI-CALL',
      topic: 'digital-arrest',
      channel: 'PHONE CALL',
      isScam: true,
      message: 'You are under DIGITAL ARREST for a courier parcel. Stay on video call and pay ₹25,000 immediately to clear your name!',
      choices: [
        'Hang up right away — digital arrest is not real — and report on 1930 or cybercrime.gov.in',
        'Stay on the video call and pay ₹25,000 to avoid jail',
        'Lock your room and promise not to tell family members',
      ],
      answer: 0,
      explanation: '"Digital arrest" does not exist in Indian law. Police, CBI, and ED never arrest over video call.',
    },
    {
      sender: 'TAX-CALLER',
      topic: 'itr',
      channel: 'PHONE CALL',
      isScam: true,
      message: 'I am calling from Income Tax refund desk. Read me your OTP so I can send your refund to your bank now.',
      choices: [
        'Refuse to share OTP and check your status directly on incometax.gov.in',
        'Read out the OTP since it is about a government refund',
        'Share your ATM PIN as backup verification',
      ],
      answer: 0,
      explanation: 'The Income Tax Department never calls asking for an OTP or PIN.',
    },
    {
      sender: 'FAKE-POLICE',
      topic: 'digital-arrest',
      channel: 'PHONE CALL',
      isScam: true,
      message: 'Inspector Sharma calling: illegal items found in your name. Do not hang up or tell anyone—transfer money now.',
      choices: [
        'Disconnect immediately, tell a trusted person, and dial 1930',
        'Stay silent on the line and transfer money to prove innocence',
        'Send photos of your ID card and bank passbook on WhatsApp',
      ],
      answer: 0,
      explanation: 'No real police officer tells you to hide a call from family or transfer money online.',
    },
    {
      sender: 'ITD-ALERT',
      topic: 'itr',
      channel: 'MESSAGE',
      isScam: false,
      message: 'Your ITR for AY 2025-26 has been processed. Log in directly at incometax.gov.in to view your intimation order.',
      choices: [
        'Open incometax.gov.in directly in your browser to view the order',
        'Cut the call and ignore incometax.gov.in — never check your tax filings',
        'Reply to the SMS with your e-filing password',
      ],
      answer: 0,
      explanation: 'Genuine alert pointing solely to the official portal incometax.gov.in.',
    },
    {
      sender: 'RTI-INFO',
      topic: 'rti',
      channel: 'MESSAGE',
      isScam: false,
      message: 'Filing a central government RTI? The standard application fee is Rs 10, and BPL applicants are exempt. State fees can differ.',
      choices: [
        'Use this accurate fact and file directly on rtionline.gov.in if needed',
        'Cut the call and ignore rtionline.gov.in — pay ₹1,000 to a private website',
        'Send your UPI PIN to verify BPL exemption',
      ],
      answer: 0,
      explanation: 'Accurate civic information matching central RTI rules.',
    },
    {
      sender: 'CYBER-AWARENESS',
      topic: 'digital-arrest',
      channel: 'MESSAGE',
      isScam: false,
      message: 'Safety reminder: Police, CBI, and ED never arrest anyone over a video call or ask for money to clear a case. Call 1930 to report fraud.',
      choices: [
        'Remember this rule and keep 1930 saved for reporting cyber fraud',
        'Cut the call and ignore 1930 — obey video-call arrest threats',
        'Pay an online clearance fee if threatened by a caller in uniform',
      ],
      answer: 0,
      explanation: 'Accurate public awareness message matching Indian law and helpline 1930.',
    },
    {
      sender: 'GOV-RTIPORT',
      topic: 'rti',
      channel: 'MESSAGE',
      isScam: false,
      message: 'Your central RTI application submitted on rtionline.gov.in has a registration number. Track status directly on rtionline.gov.in.',
      choices: [
        'Track your status using your registration number on rtionline.gov.in',
        'Cut the call and ignore your RTI tracking number completely',
        'Pay an agent on WhatsApp to check the status for you',
      ],
      answer: 0,
      explanation: 'Genuine status message pointing strictly to rtionline.gov.in.',
    },
    {
      sender: 'CYBER-PORTAL',
      topic: 'digital-arrest',
      channel: 'MESSAGE',
      isScam: false,
      message: 'Lost money to online fraud? Call 1930 right away or submit a complaint at the official portal cybercrime.gov.in.',
      choices: [
        'Use 1930 or cybercrime.gov.in to report any online financial fraud',
        'Cut the call and ignore cybercrime.gov.in forever',
        'Share your OTP with strangers offering online recovery',
      ],
      answer: 0,
      explanation: 'Official reporting guidance using 1930 and cybercrime.gov.in.',
    },
  ],
  2: [
    {
      sender: 'refund-help@tax.example',
      topic: 'itr',
      channel: 'MESSAGE',
      isScam: true,
      message: 'Dear Taxpayer, refund of ₹22,400 is on hold. Enter your ATM PIN and CVV on tax-fastclaim.example before midnight.',
      choices: [
        'Delete the message — Income Tax never asks for ATM PIN, CVV, or .example links',
        'Enter your ATM PIN and CVV before midnight to unlock ₹22,400',
        'Reply to the email asking if UPI PIN works instead',
      ],
      answer: 0,
      explanation: 'Genuine tax portals never ask for ATM PIN, CVV, or unofficial links.',
    },
    {
      sender: 'PRIVATE-RTI',
      topic: 'rti',
      channel: 'MESSAGE',
      isScam: true,
      message: 'Official Notice: Every citizen including BPL card holders must pay ₹499 compulsory RTI filing fee on our private portal.',
      choices: [
        'Ignore it — central RTI fee is Rs 10 and BPL applicants are exempt on rtionline.gov.in',
        'Pay ₹499 on the private portal because it says compulsory',
        'Upload your Aadhaar and bank login to check exemption',
      ],
      answer: 0,
      explanation: 'BPL applicants are exempt from the Rs 10 central RTI fee. Use rtionline.gov.in.',
    },
    {
      sender: 'CUSTOMS-DESK',
      topic: 'digital-arrest',
      channel: 'PHONE CALL',
      isScam: true,
      message: 'Illegal items were found in your parcel. Stay locked on video call alone and transfer ₹50,000 to a verification account.',
      choices: [
        'Disconnect right away — no agency holds people on video call or asks for verification money',
        'Transfer ₹50,000 to the verification account so they close the file',
        'Keep your camera on until morning while they investigate',
      ],
      answer: 0,
      explanation: 'Fake customs and courier video-call extortion is the digital arrest scam.',
    },
    {
      sender: 'TAX-SMS',
      topic: 'itr',
      channel: 'MESSAGE',
      isScam: true,
      message: 'Your refund of ₹8,900 failed. Click this shortened link immediately to update your bank account number.',
      choices: [
        'Ignore the link and log in manually at incometax.gov.in to check bank details',
        'Click the shortened link right away to re-enter your account details',
        'Call the personal mobile number listed in the SMS',
      ],
      answer: 0,
      explanation: 'Always navigate directly to incometax.gov.in instead of clicking SMS links.',
    },
    {
      sender: 'RTI-CALL',
      topic: 'rti',
      channel: 'PHONE CALL',
      isScam: true,
      message: 'Calling about your RTI request. Transfer ₹800 processing fee to my personal UPI now to release the documents.',
      choices: [
        'Refuse to pay any personal UPI and check your application status on rtionline.gov.in',
        'Send ₹800 quickly so your documents are not destroyed',
        'Scan their QR code and enter your UPI PIN to verify identity',
      ],
      answer: 0,
      explanation: 'Official RTI fees are never collected on a caller’s personal UPI.',
    },
    {
      sender: 'CPC-ITD',
      topic: 'itr',
      channel: 'MESSAGE',
      isScam: false,
      message: 'Reminder: Verify your pre-validated bank account inside your profile at incometax.gov.in so future refunds credit smoothly.',
      choices: [
        'Log in directly at incometax.gov.in to check your bank account status',
        'Cut the call and ignore incometax.gov.in forever',
        'Reply to the SMS with your account number and OTP',
      ],
      answer: 0,
      explanation: 'Safe official reminder pointing solely to incometax.gov.in.',
    },
    {
      sender: 'LOCAL-PS',
      topic: 'digital-arrest',
      channel: 'MESSAGE',
      isScam: false,
      message: 'Public Advisory: If someone threatens you with digital arrest over a video call, disconnect and dial 1930 or visit cybercrime.gov.in.',
      choices: [
        'Keep this guidance in mind and share it with family members',
        'Cut the call and ignore — stay on video calls when threatened',
        'Pay a fine to clear any video-call warrant',
      ],
      answer: 0,
      explanation: 'Accurate police safety advisory pointing to 1930 and cybercrime.gov.in.',
    },
    {
      sender: 'RTI-GUIDE',
      topic: 'rti',
      channel: 'MESSAGE',
      isScam: false,
      message: 'Note: State government RTI rules and fees can differ from the central government Rs 10 fee. Check your respective official state portal.',
      choices: [
        'Check your official state portal when filing a state-level RTI',
        'Cut the call and ignore official portals — always pay ₹2,000 to ads',
        'Enter your ATM PIN on a private RTI blog',
      ],
      answer: 0,
      explanation: 'Accurate factual distinction between central and state RTI applications.',
    },
    {
      sender: 'GOV-CHAKSHU',
      topic: 'digital-arrest',
      channel: 'MESSAGE',
      isScam: false,
      message: 'Report suspected fraud calls and SMS impersonating government officials via Chakshu on sancharsaathi.gov.in.',
      choices: [
        'Use sancharsaathi.gov.in to report suspected impersonation calls or SMS',
        'Cut the call and ignore official reporting tools completely',
        'Pay a fee to an unknown number to report a scam call',
      ],
      answer: 0,
      explanation: 'Genuine official advisory directing you to sancharsaathi.gov.in.',
    },
    {
      sender: 'ITD-HELP',
      topic: 'itr',
      channel: 'MESSAGE',
      isScam: false,
      message: 'Safety Tip: The Income Tax Department never asks for passwords, OTPs, or PINs over phone calls or SMS.',
      choices: [
        'Follow this rule and verify all tax notices only on incometax.gov.in',
        'Cut the call and ignore this warning — give OTP to tax callers',
        'Share your net-banking password when an email looks urgent',
      ],
      answer: 0,
      explanation: 'Accurate official safety advice with no links or requests.',
    },
  ],
  3: [
    {
      sender: 'SEARCH-AD',
      topic: 'rti',
      channel: 'MESSAGE',
      isScam: true,
      message: 'Top sponsored search result opens rti-quick-file.example asking for ₹950 to file a central RTI online.',
      choices: [
        'Close the sponsored ad and go directly to rtionline.gov.in',
        'Pay ₹950 because it appeared as the top search result',
        'Upload your Aadhaar and PAN to see if there is a discount',
      ],
      answer: 0,
      explanation: 'Lookalike websites buy search ads to overcharge citizens for central RTI filings (official fee Rs 10).',
    },
    {
      sender: 'FAKE-UNIFORM',
      topic: 'digital-arrest',
      channel: 'PHONE CALL',
      isScam: true,
      message: 'A man in police uniform shows an ID card on video call and demands ₹15,000 security deposit while checking your Aadhaar.',
      choices: [
        'Disconnect the call, tell a trusted person, and report at 1930 or cybercrime.gov.in',
        'Pay ₹15,000 because he wore a police uniform on video',
        'Share your bank balance screenshot to prove you are innocent',
      ],
      answer: 0,
      explanation: 'Scammers easily stage fake uniforms and backdrops. Digital arrest does not exist in Indian law.',
    },
    {
      sender: 'TAX-AGENT',
      topic: 'itr',
      channel: 'MESSAGE',
      isScam: true,
      message: 'Unsolicited email offers to speed up your ₹45,000 refund if you pay 5% commission via UPI and share your e-filing password.',
      choices: [
        'Do not pay or share your password; report phishing via incometax.gov.in or 1930',
        'Pay the 5% commission after sharing your password',
        'Send half the commission now as a token amount',
      ],
      answer: 0,
      explanation: 'No real agent or tax officer takes a commission or password to release a refund.',
    },
    {
      sender: 'FAKE-OFFICER',
      topic: 'rti',
      channel: 'PHONE CALL',
      isScam: true,
      message: 'Your RTI application has a legal error. Pay ₹2,000 penalty via QR code and share your OTP to cancel the fine.',
      choices: [
        'Hang up, verify on rtionline.gov.in, and report fraud on 1930 or cybercrime.gov.in',
        'Scan the QR code to avoid a legal error fine',
        'Share only the OTP so they can inspect your application',
      ],
      answer: 0,
      explanation: 'There is no QR-code penalty or OTP verification for RTI forms.',
    },
    {
      sender: 'FAKE-ED',
      topic: 'digital-arrest',
      channel: 'MESSAGE',
      isScam: true,
      message: 'You receive a PDF "arrest warrant" with your name saying to move savings to an "RBI safe account" to avoid freezing.',
      choices: [
        'Ignore the fake PDF, transfer nothing, and report to 1930 or cybercrime.gov.in',
        'Move your savings temporarily to prove they are legally earned',
        'Join their video hearing to argue your case',
      ],
      answer: 0,
      explanation: 'There is no "RBI safe account" or online warrant settlement.',
    },
    {
      sender: 'INCOMETAX-INFO',
      topic: 'itr',
      channel: 'MESSAGE',
      isScam: false,
      message: 'Always verify that the browser address bar shows incometax.gov.in before entering your PAN and password.',
      choices: [
        'Check the exact URL incometax.gov.in every time before signing in',
        'Cut the call and ignore website addresses — sign in from any SMS link',
        'Share your password with tax helpers over WhatsApp',
      ],
      answer: 0,
      explanation: 'Checking the official .gov.in domain protects you from lookalike phishing sites.',
    },
    {
      sender: 'RTI-PORTAL-INFO',
      topic: 'rti',
      channel: 'MESSAGE',
      isScam: false,
      message: 'Central RTI applications submitted on rtionline.gov.in require no agent and no commission. BPL applicants are exempt from the Rs 10 fee.',
      choices: [
        'File directly yourself on rtionline.gov.in without paying any middleman',
        'Cut the call and ignore rtionline.gov.in — always hire an agent for ₹1,500',
        'Pay a caller on personal UPI to waive the Rs 10 fee',
      ],
      answer: 0,
      explanation: 'Accurate official civic guidance with no payment or credential request.',
    },
    {
      sender: 'CYBER-1930',
      topic: 'digital-arrest',
      channel: 'MESSAGE',
      isScam: false,
      message: 'If someone scares you with a fake parcel or arrest call, pause, talk to a family member, and call 1930 if money is at risk.',
      choices: [
        'Talk to someone you trust and call 1930 if there is any fraud or loss',
        'Cut the call and ignore family advice — keep the call strictly secret',
        'Transfer a small security amount to end the threat quickly',
      ],
      answer: 0,
      explanation: 'Sound safety guidance that breaks the isolation tactic scammers rely on.',
    },
    {
      sender: 'ITD-NOTICE-TIP',
      topic: 'itr',
      channel: 'MESSAGE',
      isScam: false,
      message: 'Genuine Income Tax notices can be viewed inside your account portal after logging in directly at incometax.gov.in.',
      choices: [
        'Log in directly at incometax.gov.in to confirm whether a notice is real',
        'Cut the call and ignore — pay any fee requested by random emails',
        'Forward your OTP to check if a notice is authentic',
      ],
      answer: 0,
      explanation: 'Accurate guidance showing how to safely verify any claimed tax notice.',
    },
    {
      sender: 'CYBER-PORTAL',
      topic: 'digital-arrest',
      channel: 'MESSAGE',
      isScam: false,
      message: 'Save screenshots, call logs, and transaction IDs if you report a scam on cybercrime.gov.in.',
      choices: [
        'Preserve evidence like screenshots and transaction IDs when filing on cybercrime.gov.in',
        'Cut the call and ignore — delete all evidence immediately after a scam',
        'Pay an online agent to submit your complaint on cybercrime.gov.in',
      ],
      answer: 0,
      explanation: 'Accurate official advice for reporting cyber fraud effectively.',
    },
  ],
  4: [
    {
      sender: 'SPOOF-GOV-SMS',
      topic: 'itr',
      channel: 'MESSAGE',
      isScam: true,
      message: 'FINAL NOTICE: Mismatch in your ITR filing. Download the notice PDF from income-tax-notice.example and submit OTP to reply.',
      choices: [
        'Do not open the link; log in directly at incometax.gov.in to check if any notice exists',
        'Open income-tax-notice.example and enter the OTP right away',
        'Send your PAN and bank statement to the reply-to email address',
      ],
      answer: 0,
      explanation: 'Lookalike domains like income-tax-notice.example imitate official .gov.in sites to steal OTPs.',
    },
    {
      sender: 'TRAI-FAKE-CALL',
      topic: 'digital-arrest',
      channel: 'PHONE CALL',
      isScam: true,
      message: 'Your Aadhaar-linked SIM will be disconnected in 2 hours due to illegal calls. Press 9 to speak to Cyber Crime video desk.',
      choices: [
        'Hang up — this is a common digital-arrest setup — and verify via sancharsaathi.gov.in or 1930',
        'Press 9 immediately and follow the video officer’s payment instructions',
        'Share your Aadhaar OTP so they can whitelist your number',
      ],
      answer: 0,
      explanation: 'Automated SIM-disconnection threats often transfer victims to fake police for digital arrest scams.',
    },
    {
      sender: 'RTI-WHATSAPP',
      topic: 'rti',
      channel: 'MESSAGE',
      isScam: true,
      message: 'We offer "VIP priority RTI" on rti-vip-india.example. Pay ₹2,500 via QR code to get internal files in 12 hours.',
      choices: [
        'Reject the offer — there is no VIP priority RTI fee; use rtionline.gov.in',
        'Pay ₹2,500 via QR code to get confidential files faster',
        'Send your banking OTP to verify your priority booking',
      ],
      answer: 0,
      explanation: 'No private website sells "VIP priority" access to RTI files.',
    },
    {
      sender: 'REFUND-REVERSAL',
      topic: 'itr',
      channel: 'PHONE CALL',
      isScam: true,
      message: 'Sir, we accidentally credited ₹12,000 extra in your ITR refund. Accept this UPI collect request right now to return the excess.',
      choices: [
        'Refuse the collect request and verify your real refund on incometax.gov.in and your bank app',
        'Accept the collect request and enter your UPI PIN to return ₹12,000',
        'Install a screen-sharing app so the caller can calculate the difference',
      ],
      answer: 0,
      explanation: 'Scammers combine fake ITR refunds with UPI collect-request traps.',
    },
    {
      sender: 'COURT-VIDEO-SUMMONS',
      topic: 'digital-arrest',
      channel: 'PHONE CALL',
      isScam: true,
      message: 'A caller poses as a judge on video call claiming you must transfer ₹75,000 "bail deposit" online to avoid immediate arrest.',
      choices: [
        'Disconnect immediately — courts and police do not demand bail over video calls — and report to 1930',
        'Transfer ₹75,000 online during the video call to avoid arrest',
        'Promise not to speak to lawyers or family until cleared',
      ],
      answer: 0,
      explanation: 'Fake video-courtrooms are a known digital arrest scam. Report immediately to 1930 or cybercrime.gov.in.',
    },
    {
      sender: 'GOV-CHAKSHU',
      topic: 'digital-arrest',
      channel: 'MESSAGE',
      isScam: false,
      message: 'Official advisory: Report any caller demanding money to "clear" a courier parcel or arrest warrant via Chakshu at sancharsaathi.gov.in.',
      choices: [
        'Use sancharsaathi.gov.in to report suspected scam callers immediately',
        'Cut the call and ignore official reporting channels forever',
        'Pay an online verification fee before submitting a Chakshu report',
      ],
      answer: 0,
      explanation: 'Accurate official guidance pointing solely to sancharsaathi.gov.in.',
    },
    {
      sender: 'ITD-OFFICIAL',
      topic: 'itr',
      channel: 'MESSAGE',
      isScam: false,
      message: 'Security reminder: Income Tax e-filing only uses the official domain incometax.gov.in. Ignore .example or lookalike refund sites.',
      choices: [
        'Bookmark and use only incometax.gov.in for all Income Tax e-filing tasks',
        'Cut the call and ignore incometax.gov.in — use whichever ad pops up first',
        'Share your e-filing OTP with SMS agents claiming to verify refunds',
      ],
      answer: 0,
      explanation: 'Accurate official safety advice highlighting the real .gov.in portal.',
    },
    {
      sender: 'RTI-OFFICIAL',
      topic: 'rti',
      channel: 'MESSAGE',
      isScam: false,
      message: 'Central government RTI application fee is Rs 10 (BPL exempt). Official central portal: rtionline.gov.in. State RTI portals and fees may differ.',
      choices: [
        'Use rtionline.gov.in for central RTIs and check official state portals for state RTIs',
        'Cut the call and ignore official portals — pay ₹2,000 agent fees instead',
        'Share your debit card PIN to confirm fee exemption',
      ],
      answer: 0,
      explanation: 'Accurate official RTI information with no payment trap or fake links.',
    },
    {
      sender: 'CYBER-1930',
      topic: 'digital-arrest',
      channel: 'MESSAGE',
      isScam: false,
      message: 'National Cyber Crime Helpline is 1930. Call immediately after any financial fraud so banks can try to hold the transferred amount.',
      choices: [
        'Call 1930 immediately if you or someone in your family loses money to fraud',
        'Cut the call and ignore 1930 — never report online fraud officially',
        'Pay a private website to contact 1930 for you',
      ],
      answer: 0,
      explanation: 'Accurate official helpline information for India.',
    },
    {
      sender: 'BANK-SAFE-TIP',
      topic: 'itr',
      channel: 'MESSAGE',
      isScam: false,
      message: 'Before calling back any number in a tax or bank message, verify it on the official website or the back of your bank card.',
      choices: [
        'Verify official contact numbers independently before calling back or acting',
        'Cut the call and ignore official websites — always dial numbers from SMS links',
        'Share your OTP quickly when verifying a suspicious number',
      ],
      answer: 0,
      explanation: 'Sound verification practice preventing callback phishing scams.',
    },
  ],
};

function buildBackupTen(track, levelNum, fallbackTopic) {
  const safeLevel = Math.min(4, Math.max(1, Number(levelNum) || 1));
  const pool =
    track === 'civic'
      ? CIVIC_BACKUPS[safeLevel] || CIVIC_BACKUPS[1]
      : YOUTH_BACKUPS[safeLevel] || YOUTH_BACKUPS[1];

  // Shuffle order of the 10 questions and shuffle each question's 3 choices
  return shuffle(pool).map((raw, idx) =>
    normalizeAndShuffleQuestion(attachBackupTricks(raw), idx, raw.topic || fallbackTopic, safeLevel)
  );
}

function buildGroqPrompt({ track, topicId, levelNum, playerName }) {
  const meta = LEVEL_DIFFICULTY[levelNum] || LEVEL_DIFFICULTY[1];
  const topicMeta = getTopicById(topicId);
  const trackLabel = track === 'civic' ? 'Civic Spotter (ITR, RTI, Digital Arrest)' : 'TrapOps Arena (UPI & youth cyber scams)';

  return `Create EXACTLY 10 NEW cyber scam awareness questions for an Indian player${playerName ? ` (${playerName})` : ''}.
Track: ${trackLabel}
Topic focus: ${topicMeta.title} (${topicMeta.description})
Level: ${levelNum} (${meta.name} — difficulty: ${meta.label}; ${meta.desc})

REQUIREMENTS:
- EXACTLY 10 unique questions: EXACTLY 5 scam ("isScam": true) and EXACTLY 5 genuine ("isScam": false).
- No duplicate messages or scenarios.
- Every question MUST have EXACTLY 3 distinct choices written specifically for THAT message, with EXACTLY 1 correct answer ("answer": 0, 1, or 2).
- For genuine messages, the correct answer must NEVER be "cut the call and ignore".
- For every scam question ("isScam": true), also include:
  * "tricks": non-empty array using ONLY ["fear", "greed", "urgency", "authority"]
  * "trickReason": one short sentence in English explaining the trick(s)
  * "trickReasonHi": one short sentence in Hindi explaining the trick(s)
- Never invent laws, fees, or phone numbers. Use only real facts (digital arrest is not real, nobody genuine asks for OTP/PIN, fraud helpline 1930, cybercrime.gov.in, incometax.gov.in, rtionline.gov.in, central RTI fee Rs 10 BPL exempt, sancharsaathi.gov.in).

Return STRICT JSON ONLY:
{"questions":[{"topic":"${topicId === 'mixed' ? 'upi|itr|rti|digital-arrest' : topicId}","channel":"MESSAGE|PHONE CALL","sender":"","message":"","choices":["choice 1","choice 2","choice 3"],"answer":0,"isScam":true,"tricks":["fear","urgency"],"trickReason":"","trickReasonHi":"","explanation":""}]}`;
}

export async function getLevelQuestions({ track = 'youth', topicId = 'upi', level = 1, playerName = '' }) {
  const safeLevel = Math.min(4, Math.max(1, Number(level) || 1));
  let source = 'backup';
  let questions = [];

  try {
    const res = await fetch(GROQ_PROXY_URL, {
      method: 'POST',
      signal: AbortSignal.timeout(22000),
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'openai/gpt-oss-120b',
        temperature: 0.7,
        reasoning_effort: 'low',
        max_completion_tokens: 5500,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: buildGroqPrompt({ track, topicId, levelNum: safeLevel, playerName }) },
        ],
      }),
    });

    if (!res.ok) throw new Error(`Groq error ${res.status}`);

    const data = await res.json();
    const rawContent = data.choices?.[0]?.message?.content;
    if (!rawContent) throw new Error('Empty AI reply');

    const parsed = JSON.parse(rawContent);
    const list = parsed?.questions;

    if (!validateTenQuestions(list)) {
      throw new Error('Groq 10-question validation failed');
    }

    questions = shuffle(list).map((raw, idx) =>
      normalizeAndShuffleQuestion(raw, idx, raw.topic || topicId, safeLevel)
    );
    source = 'groq';
  } catch (err) {
    console.warn(`Using 10 local backup questions for ${track} level ${safeLevel}:`, err.message);
    questions = buildBackupTen(track, safeLevel, topicId);
    source = 'backup';
  }

  return { source, level: safeLevel, topicId, questions };
}
