# SAJAG AI — 3-Minute Live Judge Demo Runbook

## All 9 Live Production URLs

| # | Site ID | Role | Live URL |
|---|---|---|---|
| 1 | `mother` | **SAJAG AI Mother Console** | `https://sajag-ai.kushagrasharmaksmk.workers.dev` |
| 2 | `trapops` | **TrapOps** (Classic Arena + AI Chat) | `https://trapsops-mantrastra-r3.kushagrasharmaksmk.workers.dev` |
| 3 | `upi` | **UPI Shield** (5-Round Sandbox) | `https://sajag-upi.kushagrasharmaksmk.workers.dev` |
| 4 | `apk` | **APK Guard** (4-Round Malware Lab) | `https://sajag-apk.kushagrasharmaksmk.workers.dev` |
| 5 | `xray` | **Scam X-Ray** (Forensics + 1930 Draft) | `https://sajag-xray.kushagrasharmaksmk.workers.dev` |
| 6 | `portal` | **Bharat Verify** (`.gov.in` Checker) | `https://sajag-portal.kushagrasharmaksmk.workers.dev` |
| 7 | `emergency` | **1930 Rescue** (Golden Hour Panic Kit) | `https://sajag-rescue.kushagrasharmaksmk.workers.dev` |
| 8 | `family` | **Parivar Shield** (Safe-Word + Poster) | `https://sajag-family.kushagrasharmaksmk.workers.dev` |
| 9 | `radar` | **Gov Radar** (DPDP Threat Intel) | `https://sajag-radar.kushagrasharmaksmk.workers.dev` |

---

## Pre-Demo Checklist (2 Minutes Before Pitch)
- Open `https://sajag-ai.kushagrasharmaksmk.workers.dev` in a clean browser window.
- Pre-open backup tabs for **Scam X-Ray**, **UPI Shield**, **1930 Rescue**, and **Gov Radar**.
- Confirm system audio is unmuted (for the `Digital Arrest` calm guidance voice clip).
- Keep a terminal ready to show `node --test tests/sajag-smoke.test.mjs` if judges ask about engineering rigor.

---

## 3-Minute Click-by-Click Script

### 0:00 – 0:25 | Mother Console & Architecture Hook (`sajag-ai`)
1. Show the ~500ms boot screen → minimalist landing page → click **Continue as Guest** (or enter a demo handle like `Judge_Demo`).
2. Toggle **`EN / हिंदी`** in the top bar.
3. **Say:** *"SAJAG AI is one codebase powering 9 independently themed, deployed websites—one clean Mother Console plus 8 focused tools covering India's 6 biggest fraud pillars."*

### 0:25 – 1:05 | Scam X-Ray & Zero-PII (`sajag-xray`)
1. Open **Scam X-Ray**.
2. Click the **`Fake ITR Refund`** demo chip → click **Run Forensic X-Ray**.
   - Highlight the animated Risk Gauge (`97/100`), `.gov.in`/`.nic.in` rule violation, and redacted phone/OTP + defanged `hxxps://` link.
3. Click **`Fake ₹500 RTI Portal`** → re-run to show the **`₹10` Central RTI fee rule**.
4. Scroll to the **Copy 1930 Report Draft** box.
   - **Say:** *"Every personal identifier is redacted locally in the browser before AI or complaint drafting—aligned with DPDP principles."*

### 1:05 – 1:40 | Hands-On Muscle Memory (`sajag-portal` + `sajag-upi` / `sajag-apk`)
1. On **Bharat Verify**, click the test chip `https://incometax-refund-gov.in` to visually expose the `-gov.in` hyphen spoof vs `https://incometax.gov.in`.
2. Switch to **UPI Shield** (Round 1 QR-to-receive trap or Round 5 `₹1` Autopay fine print) **or** **APK Guard** (`Shubh_Vivah_Invitation.apk` → click **🔍 Inspect Requested Permissions** to reveal `READ_SMS` + `Accessibility Service`).
   - **Say:** *"We also include genuine safe examples so citizens learn NOT to falsely panic on real `.gov.in` notices, `.pdf` bills, or Kirana payments."*

### 1:40 – 2:20 | Golden Hour & Family Safety (`sajag-rescue` + `sajag-family`)
1. Open **1930 Rescue** → tap the **`On a "Digital Arrest" Call Right Now`** tab.
2. Click **`Play Calm Guidance Audio`** (toggle Hindi or English) for 5–8 seconds.
3. Briefly open **Parivar Shield** → click **Generate Memorable Indian Safe-Word** and preview the printable bilingual **Fridge Safety Card**.
   - **Say:** *"The safe-word stays 100% local in `localStorage` and never enters the WhatsApp share link."*

### 2:20 – 3:00 | Threat Intel & Security Proof (`sajag-radar` + TrapOps)
1. Open **Gov Radar**, click **`Senior Citizens (60+)`** and **`Taxpayers (ITR/RTI)`** to show the 6-pillar matrix & advisory strip shift dynamically.
2. Mention **`trapsops-mantrastra-r3`** for the classic 15s timed arena + live AI scammer chat running behind our zero-trust Cloudflare Worker proxy (`/api/groq-chat`).
3. **Close with:** *"Zero API keys in the browser bundle, 14/14 automated smoke tests passing, and instant offline PWA support."*

---

## Live Fallback Plans
- **Spotty venue Wi-Fi:** Core PWA shell is cached via `public/sw.js`; all 7 L3 modules (`ScamXRay`, `PortalVerifier`, `UpiSandbox`, `ApkTrapLab`, `EmergencyKit`, `FamilyShield`, `GovRadar`) run 100% client-side with zero network dependency.
- **Groq API rate limit / missing key:** `aiChat.js` and `questionAI.js` automatically fall back to realistic bilingual scripted/backup scenarios after 10s (or immediately on HTTP 500).
- **Supabase unavailable:** `src/services/db.js` falls back cleanly to sample leaderboard rows so `GovRadar` and `TrapOps` never crash.
- **Browser blocks `speechSynthesis`:** `EmergencyKit` displays the high-contrast calm-down banner and fallback text notice gracefully.
- **Local demo fallback:** Run `npm run dev` and append `?site=mother`, `?site=xray`, `?site=upi`, `?site=apk`, `?site=portal`, `?site=emergency`, `?site=family`, `?site=radar`, or `?site=trapops`.
