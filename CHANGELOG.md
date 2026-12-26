# Changelog

All notable changes to **SAJAG AI / TrapOps** are documented in this file.
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and Semantic Versioning.

## [1.0.0] - 2026-12-26

Initial production release of the **SAJAG AI — India's Gamified Cyber Vaccine** 9-website ecosystem built on top of TrapOps.

### Added
- **Multi-Website Architecture (`src/sites/`, `scripts/deploy-sites.mjs`):**
  - `src/sites/siteConfig.js` with `MOTHER_SITE`, 8 themed `SUB_SITES`, `VITE_SITE_MODE` build locking, `?site=` local preview routing, `window.location.hostname` auto-detection, and `buildSiteLink`.
  - `src/sites/MotherSite.jsx` minimalist boot splash, landing page, local Zero-PII session login (`sajag_session`), `EN / हिंदी` toggle, and filterable 8-site directory.
  - `src/sites/SubSiteShell.jsx` themed standalone wrapper with dynamic `document.title`, `?lang=`/`?user=` hydration, and print-hidden top strip.
  - `scripts/deploy-sites.mjs` zero-dependency multi-Worker build & deploy CLI targeting all 9 Cloudflare Workers (`sajag-ai`, `trapsops-mantrastra-r3`, `sajag-upi`, `sajag-apk`, `sajag-xray`, `sajag-portal`, `sajag-rescue`, `sajag-family`, `sajag-radar`).
- **7 Standalone L3 Defense & Forensics Modules (`src/components/`):**
  - `ScamXRay.jsx` — Forensic message/link analyzer, demo chips, local screenshot preview, animated risk gauge, PAN/PII redaction, and 1-tap `1930` complaint draft.
  - `PortalVerifier.jsx` — Client-side `.gov.in`/`.nic.in` URL anatomy inspector, 8-portal safe directory, and 5-round "Spot the Fake Portal" drill.
  - `UpiSandbox.jsx` — 5-round UPI/QR/Autopay payment trap simulator (4 scams + 1 genuine Kirana payment).
  - `ApkTrapLab.jsx` — 4-round `.apk` malware & Android permission inspector (3 malware traps + 1 genuine `.pdf` bill).
  - `EmergencyKit.jsx` — Golden Hour 4-situation triage checklists, Digital Arrest calm-down banner + `speechSynthesis` audio (`hi-IN`/`en-IN`), 1930 evidence prep, and helpline copy cards.
  - `FamilyShield.jsx` — Local AI voice-clone safe-word generator (`sajag_family_safeword`), 5-point household checklist, printable bilingual Fridge Safety Card, and safe WhatsApp pact share link.
  - `GovRadar.jsx` — DPDP-aligned anonymized age-cohort vs. 6-pillar threat matrix blended with live gameplay weaknesses, KPI cards, inline SVG radar polygon, and advisory strip.
  - `DefenseToolkit.jsx` — Unified command-suite orchestrator component wrapping all 7 modules.
- **Core Intelligence & Bilingual Data:**
  - Automated Indian Official Rule Validator inside `src/services/safety.js` (`.gov.in`/`.nic.in`, `₹10` Central RTI fee, `.apk` & screen-share malware, Digital Arrest) returning `pillar`, `officialRule`, and `rescueAction`.
  - `src/services/progress.js` (`sajag_ai_progress_v1`) with `try/catch`-guarded `localStorage` tracking levels, stars, Cyber IQ, weaknesses, `totalSaved`, and certificate unlock.
  - `SAJAG_SCENARIOS` in `src/data.js` — 27 bilingual (`en` + Devanagari `hi`) scenarios across `senior`, `youth`, and `civic` tracks (Levels 1–4, including 4 genuine safe messages).
  - Context-aware bilingual AI prompts and offline fallbacks in `src/services/aiChat.js` and `src/questionAI.js`.
- **Zero-Trust Proxy & Offline PWA:**
  - `worker/index.js` & `wrangler.jsonc` — Cloudflare Worker `/api/groq-chat` proxy (32KB limit, model allowlist `openai/gpt-oss-120b`, runtime `env.GROQ_API_KEY`, same-origin CORS, static SPA fallback).
  - `public/manifest.json`, `public/sw.js` (`sajag-ai-shell-v1`), `public/sajag-icon.svg`, and updated `index.html` with Open Graph tags and guarded Service Worker registration.
- **Quality, Governance & CI/CD:**
  - `tests/sajag-smoke.test.mjs` (14 smoke tests across 5 suites using `node:test`).
  - `.github/workflows/ci.yml` verifying install, smoke tests, build, and zero secret leaks in `dist/`.
  - `README.md`, `docs/ARCHITECTURE.md`, `docs/THREAT_MODEL.md`, `docs/DEMO_RUNBOOK.md`, `SECURITY.md`, `CONTRIBUTING.md`, `.env.example`, and MIT `LICENSE`.

### Security
- Removed all `VITE_GROQ_API_KEY` and direct `api.groq.com` browser calls from frontend code; isolated Groq authentication strictly in `worker/index.js` (`env.GROQ_API_KEY`) and Vite's Node-only dev middleware.
- Added standalone `TrapOpsApp` preservation so `trapsops-mantrastra-r3` renders cleanly with its original UI while `sajag-ai` and the 7 sub-sites run independently.
