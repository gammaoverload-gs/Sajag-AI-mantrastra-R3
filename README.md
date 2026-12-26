# SAJAG AI — India's Gamified Cyber Vaccine

SAJAG AI is a bilingual (`English` + `हिन्दी`) multi-generational cyber-defense training platform and forensic rescue toolkit tailored for Indian citizens — spanning **Senior Citizens (`senior`, 60+)**, **Youth & Students (`youth`)**, and **Taxpayers & Citizens (`civic`)**.

Built on top of React 19, Vite 8, Tailwind CSS 4, a zero-trust Cloudflare Worker proxy, and an offline-capable PWA shell.

---

## 1. Problem Statement & 6-Pillar Indian Threat Model

Indian digital fraud targets trust, fear, and urgency rather than technical bugs. Citizens need hands-on muscle memory *before* an attack and calm step-by-step rescue tools *during* the Golden Hour.

| # | Indian Fraud Pillar | Common Real-World Bait | Official Rule Taught |
|---|---|---|---|
| 1 | **Govt / Tax / Civic** | Fake ITR refund `.com` links, lookalike RTI portals charging `₹500` | Official portals only end in `.gov.in` / `.nic.in`; Central RTI fee is only `₹10` on `rtionline.gov.in` (free for BPL). |
| 2 | **Financial / UPI / Banking** | "Enter UPI PIN to receive cashback", fake credit SMS, `₹1` Autopay mandates | UPI PIN is **only** for sending money — never for receiving. |
| 3 | **Fear / Authority** | "Digital Arrest" video calls (fake CBI/ED/TRAI/Customs), AI voice-clone distress calls | Indian police/CBI never conduct Digital Arrests over phone or video calls. |
| 4 | **Employment / Gaming** | Telegram YouTube-like prepaid tasks, fake WFH deposits, free UC phishing | Real employers never require prepaid deposits to unlock earned salary. |
| 5 | **Marketplace / Travel** | Second-hand buyer QR-to-receive scams, fake search-ad flight refund helplines | Verify helplines inside official apps; never scan a QR to receive money. |
| 6 | **Malware (`.apk`) & Hijacking** | `Shubh_Vivah_Invitation.apk`, `Parivahan_EChallan.apk`, `AnyDesk` / `TeamViewer` / `RustDesk` | Wedding cards, challans, and bills are never `.apk` files; never share your screen with strangers. |

---

## 2. System Architecture

```text
+----------------------------------------------------------------------+
|                Browser / Android Installable PWA                     |
|  index.html + public/manifest.json + public/sw.js (shell cache v1)   |
|                                                                      |
|  +-----------------------+  +-------------------------------------+  |
|  | 3 Tracks / 27 Cases   |  | 7 Standalone L3 Defense Modules     |  |
|  | src/data.js (EN + HI) |  | GovRadar · ScamXRay · PortalVerifier|  |
|  | src/services/         |  | EmergencyKit · FamilyShield         |  |
|  |   progress.js         |  | UpiSandbox · ApkTrapLab             |  |
|  +-----------+-----------+  +------------------+------------------+  |
|              |                                 |                     |
|              v                                 v                     |
|     Local Zero-PII & Official Rule Engine (src/services/safety.js)   |
|     (URL defang · phone/UPI/email/OTP/Aadhaar redact · Indian rules) |
+--------------+-----------------------------------+-------------------+
               |                                   |
   POST /api/groq-chat (bypassed by sw.js)     Supabase JS (cross-origin)
               v                                   v
+----------------------------------+   +-------------------------------+
| Cloudflare Worker (worker/index) |   | Supabase Leaderboard & Traps  |
| - Validates JSON, <=32KB, model  |   | src/services/db.js            |
| - Injects env.GROQ_API_KEY       |   | (graceful offline fallback)   |
| - Serves ./dist static SPA       |   +-------------------------------+
+--------------+-------------------+
               |
               v
+----------------------------------+
| Groq Chat Completions API        |
| Model: openai/gpt-oss-120b       |
| (Strict JSON + 10s AbortTimeout) |
+----------------------------------+
```

---

## 3. Complete Module Inventory

### Core Services & Data
- **`src/services/safety.js`** — Exports `defangUrl`, `sanitizeAndDefang`, and `detectRedFlagsLocal`. Runs local PII redaction, URL defanging, and automated Indian Official Rule Validation (`.gov.in`/`.nic.in`, `₹10` RTI fee, `.apk` & screen-share malware, Digital Arrest), returning `pillar`, `officialRule`, and `rescueAction`.
- **`src/services/progress.js`** — `localStorage`-backed progress engine (`sajag_ai_progress_v1`) with `try/catch` guards tracking `language`, `activeTrack`, `unlockedLevels` (`1–4`), `cyberIQ`, `totalSaved`, `stars`, `weaknesses`, `completedIds`, and `certificateUnlocked` (auto-unlocks on clearing Level 3).
- **`src/services/aiChat.js`** — Exports `analyzeSuspiciousMessage` (forwarding `pillar`, `officialRule`, `rescueAction`) and context-aware `sendScamChatMessage` (`language`, `track`, `level`, `weakness`) calling `/api/groq-chat` with `AbortSignal.timeout(10000)` and bilingual offline scripted fallbacks.
- **`src/questionAI.js`** — Exports `getQuestions(player, { language, track, level })` generating non-repeating 3-question rounds (including safe messages) via `/api/groq-chat` with English & Hindi offline backup pools.
- **`src/data.js`** — Preserves all existing TrapOps exports (`PLAYERS`, `COMMON_MESSAGES`, `EXHIBIT_A`, `KAMZORI_LABELS`) and exports **`SAJAG_SCENARIOS`**: **27 bilingual (`en` + `hi`) scenarios** across 3 tracks (`senior`: 9, `youth`: 9, `civic`: 9) and Levels 1–4, including **4 genuine safe (`isScam: false`) alerts** in Level 2.
- **`src/services/db.js`** — Optional Supabase client for leaderboard & community traps with built-in sample fallback.

### 7 Standalone L3 Defense Modules (`src/components/`)
| Component | Purpose |
|---|---|
| `GovRadar.jsx` | Anonymized **Bharat Vulnerability Radar** with DPDP header, 4 KPI cards, 4 cohort filter tabs, 6-pillar pure CSS/SVG matrix blended with live `progress.weaknesses`, and Gov/Bank advisory strip. |
| `ScamXRay.jsx` | **Scam X-Ray & 1930 Rescue Desk** with 4 one-click demo chips, local-only screenshot preview (`URL.createObjectURL` + cleanup), animated risk gauge, PAN + PII sanitization preview, and 1-tap `1930` / `cybercrime.gov.in` complaint draft. |
| `PortalVerifier.jsx` | **Official Portal Verifier & Lookalike Spotter** with pure client-side `new URL()` anatomy breakdown, 8-portal safe directory (copy URL only), and a 5-round "Spot the Fake Portal" reflex drill. |
| `EmergencyKit.jsx` | **Golden Hour Rescue & Digital Arrest Panic Kit** with 4 emergency triage tabs, tickable checklists, calm-down banner + `speechSynthesis` audio (`hi-IN`/`en-IN`), 5-item 1930 evidence checklist, and helpline copy cards. |
| `FamilyShield.jsx` | **Parivar Suraksha Pact** with local-only AI voice-clone safe-word generator (`sajag_family_safeword`), 5-point household checklist (`sajag_family_checklist`), print-ready bilingual Fridge Safety Card, and safe WhatsApp pact share link. |
| `UpiSandbox.jsx` | **Bharat UPI Trap Sandbox** — 5 realistic rounds (QR buyer scam, fake collect request, genuine Kirana payment, spoofed credit SMS, `₹1` Autopay mandate trap) with hint toggle and forensic reveal. |
| `ApkTrapLab.jsx` | **APK & Permission Trap Lab** — 4 rounds (3 `.apk` traps + 1 genuine `.pdf` bill) with file extension highlighter, plain-language Android permission inspector (`READ_SMS`, `Accessibility`, `Device Admin`), and 3-point hardening checklist. |

### Infrastructure & PWA
- **`worker/index.js`** & **`wrangler.jsonc`** — Cloudflare Worker serving `./dist` via `ASSETS` binding with `run_worker_first: ["/api/*"]`, zero-trust `/api/groq-chat` proxy (32KB cap, model allowlist `openai/gpt-oss-120b`, runtime `env.GROQ_API_KEY`).
- **`public/manifest.json`**, **`public/sw.js`**, **`public/sajag-icon.svg`**, **`index.html`** — Installable standalone PWA with custom shield-and-radar icon, Open Graph meta tags, and a Network-First service worker (`sajag-ai-shell-v1`) that strictly bypasses non-`GET`, `/api/*`, and cross-origin traffic.
- **Official Rescue Workflow** — Every warning and rescue card directs citizens to **1930**, **cybercrime.gov.in**, and **Sanchar Saathi (Chakshu / TAFCOP)**.

---

## 4. Zero-PII & DPDP Privacy Guarantees

- **Client-Side Redaction Before AI/Storage:** `sanitizeAndDefang` in `src/services/safety.js` defangs URLs and redacts 10-digit Indian phone numbers, UPI IDs, emails, OTP/PIN codes, and 12–16 digit Aadhaar/card numbers before passing text to chat or storage. `ScamXRay.jsx` adds a local display/draft PAN redaction pass (`[REDACTED-PAN]`).
  - *Known note for future hardening:* if a 12-digit Aadhaar number appears immediately before the word `otp` with no punctuation (e.g., `1234 5678 9012 otp`), the OTP regex runs first in `safety.js` and consumes the trailing 4 digits; separating them with punctuation or running the 12–16 digit rule first will close that edge case.
- **Zero Secrets in Browser Bundle:** No `VITE_GROQ_API_KEY` or `gsk_` strings exist in `src/` or `worker/`. Production Groq calls authenticate strictly via `env.GROQ_API_KEY` inside `worker/index.js`.
- **On-Device Family Data:** Screenshots attached in `ScamXRay.jsx` use local `URL.createObjectURL` memory previews (never uploaded). Family safe-words (`sajag_family_safeword`) and checklists live strictly in `localStorage` and are never embedded in WhatsApp share URLs.

---

## 5. Commands: Dev, Test, Build & Deploy

### Local Development
```bash
npm install
# Optional: set GROQ_API_KEY in .env.local (proxied by vite.config.js in Node only)
npm run dev
```

### Automated Smoke Tests & Lint
```bash
node --test tests/sajag-smoke.test.mjs
npm run lint
```

### Production Build
```bash
npm run build
npm run preview
```

### Cloudflare Workers Deployment
```bash
npx wrangler secret put GROQ_API_KEY
npx wrangler deploy
```

---

## 6. 3-Minute Live Judge Demo Script

1. **0:00–0:30 — The Hook & Threat Model:** Open SAJAG AI, toggle **English ↔ हिन्दी**, and highlight the 3 tracks (`Senior 60+`, `Taxpayer ITR/RTI`, `Youth`) covering all 6 Indian fraud pillars plus PWA installability.
2. **0:30–1:15 — Scam X-Ray & Zero-PII (`ScamXRay.jsx`):** Click **`Fake ITR Refund`** and **`Fake ₹500 RTI Portal`** demo chips. Point out the animated risk gauge (`97/100`), exact official rules (`.gov.in`/`.nic.in` and `₹10` Central RTI fee), live redacted phone/OTP/defanged URLs, and click **Copy 1930 Report Draft**.
3. **1:15–1:50 — Visual Muscle Memory (`PortalVerifier.jsx` / `UpiSandbox.jsx` / `ApkTrapLab.jsx`):** Paste `https://incometax-refund-gov.in` in the URL Anatomy Inspector to expose the `-gov.in` hyphen spoof, then show one round of the UPI QR / `₹1` Autopay trap or `Shubh_Vivah_Invitation.apk` permission inspector (`READ_SMS` + `Accessibility`).
4. **1:50–2:25 — Golden Hour & Family Safety (`EmergencyKit.jsx` / `FamilyShield.jsx`):** Open the **Digital Arrest** triage tab and press **Play Calm Guidance Audio** (`hi-IN` / `en-IN`). Briefly show the **Family Shield** safe-word generator and printable bilingual Fridge Card.
5. **2:25–3:00 — Gov / Investor View (`GovRadar.jsx` + Security Proof):** Show **Bharat Vulnerability Radar** reacting live to gameplay weaknesses with DPDP Zero-PII framing and **1930 / cybercrime.gov.in / Sanchar Saathi**, closing on Cloudflare Worker zero-trust secret isolation (`node --test tests/sajag-smoke.test.mjs`).
