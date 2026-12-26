import { defang } from './defang.js';

const RULES = [
  [/\b(otp|pin|cvv|password)\b/i, 'Secret code ka zikr', 'darr', 35],
  [/(https?:\/\/|www\.|bit\.ly|\b[a-z0-9-]+\.(xyz|top|link|example)\b)\S*/i, 'Shaq wala link', 'jaldbaazi', 25],
  [/(urgent|turant|immediately|aaj hi|aaj raat|\d+ ?(minute|min|hour|ghante))/i, 'Jaldbaazi', 'jaldbaazi', 20],
  [/(block|freeze|suspend|arrest|police|case|band ho)/i, 'Darane wali bhasha', 'darr', 25],
  [/(cashback|lottery|prize|winner|inaam|reward|refund|selected)/i, 'Laalach', 'laalach', 20],
  [/(fee|fine|charge|bhejo|pay now|transfer)/i, 'Paise ki maang', 'laalach', 25],
  [/(electricity|bijli|light bill|connection cut)/i, 'Bijli bill wali chaal', 'darr', 20],
  [/(\bkyc\b|aadhaar|pan card)/i, 'KYC ya ID ka bahana', 'darr', 20],
  [/(\bapk\b|anydesk|teamviewer|screen share)/i, 'App ya screen access maangna', 'darr', 35],
  [/(part.?time|work from home|daily earning|ghar baithe)/i, 'Nakli job ka laalach', 'laalach', 20],
  [/(digital arrest|\bcbi\b|customs|narcotics)/i, 'Nakli sarkari dhamki', 'darr', 35],
];

export function scan(raw) {
  const flags = [];
  let score = 0;
  for (const [re, why, type, points] of RULES) {
    const m = raw.match(re);
    if (m) { flags.push({ text: defang(m[0]), why, type }); score += points; }
  }
  return {
    score: Math.min(score, 100),
    verdict: flags.length ? 'Red flags mile' : 'Koi red flag nahi mila (phir bhi savdhan)',
    level: { id: 'custom', title: 'Aapka Trap', sender: 'TRAINING SIMULATION', message: defang(raw), flags, chat: [] },
  };
}