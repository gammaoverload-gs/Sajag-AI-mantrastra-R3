# SAJAG AI — Technical Architecture

This repository (`gammaoverload-gs/TrapsOps-mantrastra-r3`) powers **SAJAG AI**, a single-codebase, **9-website cybersecurity ecosystem** deployed on Cloudflare Workers (1 Mother Console + 8 independent sub-websites).

---

## 1. Single-Repo, 9-Website Build Strategy

All 9 websites share one React 19 + Vite 8 codebase (`src/`), eliminating code duplication across shared safety rules, bilingual content, and backend services while allowing every fraud module to ship as its own isolated domain and theme.

At build time, `scripts/deploy-sites.mjs` passes `VITE_SITE_MODE=<id>` to `npm run build`, then deploys `./dist` to the corresponding Cloudflare Worker via `npx wrangler deploy --name <workerName>`:

| Site ID | Worker Name | Live URL | Purpose |
|---|---|---|---|
| `mother` | `sajag-ai` | `https://sajag-ai.kushagrasharmaksmk.workers.dev` | Minimalist Mother Console & launcher |
| `trapops` | `trapsops-mantrastra-r3` | `https://trapsops-mantrastra-r3.kushagrasharmaksmk.workers.dev` | Classic TrapOps arena & AI scammer chat |
| `upi` | `sajag-upi` | `https://sajag-upi.kushagrasharmaksmk.workers.dev` | 5-round UPI & QR trap sandbox |
| `apk` | `sajag-apk` | `https://sajag-apk.kushagrasharmaksmk.workers.dev` | WhatsApp `.apk` & permission lab |
| `xray` | `sajag-xray` | `https://sajag-xray.kushagrasharmaksmk.workers.dev` | Forensic X-Ray & 1930 draft generator |
| `portal` | `sajag-portal` | `https://sajag-portal.kushagrasharmaksmk.workers.dev` | `.gov.in` / `.nic.in` portal verifier |
| `emergency` | `sajag-rescue` | `https://sajag-rescue.kushagrasharmaksmk.workers.dev` | Golden Hour & Digital Arrest panic kit |
| `family` | `sajag-family` | `https://sajag-family.kushagrasharmaksmk.workers.dev` | Voice-clone safe-word & Fridge Card |
| `radar` | `sajag-radar` | `https://sajag-radar.kushagrasharmaksmk.workers.dev` | Anonymized Bharat Vulnerability Radar |

### Override Environment Variables
`src/sites/siteConfig.js` reads each `VITE_URL_<UPPER_ID>` variable statically so Vite can inline custom domains at build time. When unset, production builds (`VITE_SITE_MODE` defined) resolve to `https://<workerName>.kushagrasharmaksmk.workers.dev`, and local dev builds resolve to `/?site=<id>`.

---

## 2. Runtime Site Resolution & Hostname Auto-Detection

`getActiveSiteId()` in `src/sites/siteConfig.js` resolves the active website in strict priority order:

1. **`VITE_SITE_MODE`** — If set to a valid site ID (`mother` or any of the 8 sub-sites), that build is locked to that website.
2. **`?site=<id>` query parameter** — Used during local development (`npm run dev`) so all 9 sites can be tested from `localhost`.
3. **`window.location.hostname` auto-detection** — Matches `trapsops-mantrastra-r3` → `'trapops'`, or any sub-site's `workerName` (`sajag-upi`, `sajag-apk`, `sajag-xray`, `sajag-portal`, `sajag-rescue`, `sajag-family`, `sajag-radar`) → its corresponding ID.
4. **Default fallback** — Returns `'mother'`.

In `src/App.jsx`, `'trapops'` renders `<TrapOpsApp />` directly (preserving its exact standalone layout and `document.title = 'TrapOps'`), while the other 7 sub-sites render inside `<SubSiteShell />` with their own theme CSS variables, `?lang=` / `?user=` query hydration, and `← SAJAG AI Main` navigation link.

---

## 3. Zero-Trust Cloudflare Worker Proxy (`worker/index.js`)

Frontend modules (`src/services/aiChat.js` and `src/questionAI.js`) never contain API keys and never call `api.groq.com` directly. They `POST` to the same-origin endpoint `/api/groq-chat`.

In production (`wrangler.jsonc`), `"run_worker_first": ["/api/*"]` ensures `/api/groq-chat` always enters `worker/index.js` before static asset routing:

- **CORS:** Same-origin reflection only (`Origin === request origin`); `OPTIONS` preflight returns `204`.
- **Method guard:** Only `POST` and `OPTIONS` allowed (all others return HTTP `405`).
- **Secret check:** Reads `env.GROQ_API_KEY` from Worker runtime secrets; returns HTTP `500` JSON if unconfigured.
- **Size guard:** Enforces a strict `32KB` cap on both `Content-Length` and actual body bytes (HTTP `413`).
- **Schema & model allowlist:** Validates JSON object + non-empty `messages` array; restricts `model` to `openai/gpt-oss-120b` (HTTP `400` otherwise).
- **Field allowlist:** Forwards only `{ model, messages, temperature, max_completion_tokens, reasoning_effort, response_format }` to Groq with `AbortSignal.timeout(15000)`.
- **Static SPA fallback:** All non-`/api/` paths delegate to `env.ASSETS.fetch(request)` with HTML navigation fallback to `/index.html`.

In local development, `vite.config.js` runs an equivalent Node-only dev middleware on `/api/groq-chat` reading `GROQ_API_KEY` strictly in Node.

---

## 4. Zero-PII Local Sanitization Pipeline

Before user-pasted text or chat messages reach AI roleplay, storage, or complaint drafts:

1. **`src/services/safety.js` (`sanitizeAndDefang`)**:
   - Defangs `http://`, `https://`, and `www.` links (`hxxps://...[.]...`)
   - Redacts 10-digit Indian phone numbers (`[REDACTED-PHONE]`)
   - Redacts UPI handles (`[REDACTED-UPI]`)
   - Redacts email addresses (`[REDACTED-EMAIL]`)
   - Redacts OTP/PIN/code patterns (`[REDACTED-CODE]`)
   - Redacts 12–16 digit Aadhaar/card numbers (`[REDACTED-NUMBER]`)
2. **`src/components/ScamXRay.jsx` (`redactPanLocal`)**:
   - Adds local PAN redaction (`[REDACTED-PAN]`) before displaying or copying the 1930 complaint draft.
   - Previews attached evidence screenshots strictly in browser memory via `URL.createObjectURL` with `URL.revokeObjectURL` cleanup (never uploaded).
3. **`src/services/safety.js` (`detectRedFlagsLocal`)**:
   - Validates 4 official Indian rules (`.gov.in`/`.nic.in`, `₹10` Central RTI fee, `.apk` & screen-share malware, and Digital Arrest) alongside 6 general social-engineering rules, returning `pillar`, `officialRule`, and `rescueAction`.
4. **Known edge case:** If a 12-digit Aadhaar number appears immediately before the word `otp` without punctuation, the OTP regex in `safety.js` currently runs before the 12–16 digit rule and consumes the last 4 digits.

---

## 5. Offline PWA Caching Rules (`public/sw.js`)

- Pre-caches the core shell (`/`, `/index.html`, `/manifest.json`, `/sajag-icon.svg`) under cache key `sajag-ai-shell-v1` and removes stale caches on `activate`.
- **Mandatory bypasses:** Immediately skips all non-`GET` requests, all `/api/*` paths (protecting live `/api/groq-chat`), and all cross-origin requests (protecting Supabase and Google Fonts).
- Uses **Network-First with Cache Fallback** for same-origin static `GET` requests and falls back to `/index.html` on offline navigation failures.
- Registered in `index.html` only on `https:` or `localhost` after `window.load`.
