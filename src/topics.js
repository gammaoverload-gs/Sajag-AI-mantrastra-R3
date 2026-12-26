export const TOPICS = [
  {
    id: 'upi',
    title: 'UPI Scams',
    displayName: 'UPI SCAMS',
    badge: 'UPI',
    badgeTone: 'primary',
    description: 'Fake payment SMS, QR code traps, collect requests, and KYC/OTP scams.',
  },
  {
    id: 'itr',
    title: 'ITR Refund',
    displayName: 'ITR REFUND',
    badge: 'TAX',
    badgeTone: 'yellow',
    description: 'Fake refund SMS or email, spoofed income tax links, OTP or fee traps.',
  },
  {
    id: 'rti',
    title: 'RTI',
    displayName: 'RTI',
    badge: 'RTI',
    badgeTone: 'safe',
    description: 'Fake agents, inflated fees, and lookalike RTI websites.',
  },
  {
    id: 'digital-arrest',
    title: 'Digital Arrest',
    displayName: 'DIGITAL ARREST',
    badge: 'LAW',
    badgeTone: 'danger',
    description: 'Fake police, CBI, or customs video calls demanding money to clear a case.',
  },
  {
    id: 'mixed',
    title: 'Mixed Mode',
    displayName: 'MIXED MODE',
    badge: 'ALL 4',
    badgeTone: 'yellow',
    description: '2 questions from every topic in random order across 5 interactive question types.',
  },
];

export const TOPIC_MAP = Object.fromEntries(TOPICS.map((t) => [t.id, t]));

export const CORE_TOPIC_IDS = ['upi', 'itr', 'rti', 'digital-arrest'];

export const QUESTION_TYPES = {
  'scam-or-safe': {
    id: 'scam-or-safe',
    label: 'Scam or Safe',
    guide: 'Is this message a Scam or Safe?',
    channel: 'MESSAGE',
  },
  'tap-red-flag': {
    id: 'tap-red-flag',
    label: 'Tap the red flag',
    guide: 'Which detail is the biggest red flag here?',
    channel: 'MESSAGE',
  },
  'what-next': {
    id: 'what-next',
    label: 'What should you do next?',
    guide: 'What is the safest next step?',
    channel: 'MESSAGE',
  },
  'real-or-fake-link': {
    id: 'real-or-fake-link',
    label: 'Real or fake link',
    guide: 'Pick the official website link.',
    channel: 'LINK CHECK',
  },
  'fake-call': {
    id: 'fake-call',
    label: 'Fake call',
    guide: 'Read the caller’s line and choose your reply.',
    channel: 'PHONE CALL',
  },
};

export function getTopicById(topicId) {
  return TOPIC_MAP[topicId] || TOPIC_MAP.upi;
}
