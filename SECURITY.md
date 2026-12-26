# Security Policy

## DPDP-Aligned, Zero-PII Design Principles

SAJAG AI is built as a preventive, educational cybersecurity platform that avoids collecting, transmitting, or storing real citizen PII:

- **Client-Side Redaction (`src/services/safety.js`):** Before text enters AI roleplay or complaint drafts, `sanitizeAndDefang` defangs URLs (`hxxps://...[.]...`) and redacts 10-digit Indian phone numbers, UPI IDs, emails, OTP/PIN codes, and 12–16 digit Aadhaar/card numbers. `ScamXRay.jsx` additionally applies local PAN redaction (`[REDACTED-PAN]`).
- **On-Device Evidence & Family Secrets:** Uploaded screenshots in `ScamXRay.jsx` are previewed strictly in browser memory via `URL.createObjectURL` and revoked on removal/unmount. Family Safe-Words (`sajag_family_safeword`) and checklists live strictly in `localStorage` and are never transmitted or embedded in WhatsApp share URLs.
- **No Real Fraud Artifacts:** All scenarios and AI prompts mandate fictional names, dummy numbers (`+00 00000 00000`), and `.example` domains (real `.gov.in` / `.nic.in` portals are cited only for official verification and rescue).

## Server-Side Secret Isolation

- **No Client-Side LLM Keys:** `GROQ_API_KEY` is never exposed to Vite client builds (`VITE_GROQ_API_KEY` is prohibited in `src/` and `worker/`, enforced by `tests/sajag-smoke.test.mjs` and `.github/workflows/ci.yml`).
- **Cloudflare Worker Proxy (`worker/index.js`):** All AI calls route through `/api/groq-chat` with:
  - Runtime secret injection (`env.GROQ_API_KEY`)
  - Same-origin CORS policy
  - `POST` / `OPTIONS` method restriction (`405` otherwise)
  - `32KB` request payload limit (`413` otherwise)
  - Strict JSON schema & model allowlist (`openai/gpt-oss-120b`)
- **Service Worker Safety (`public/sw.js`):** Immediately bypasses all non-`GET`, `/api/*`, and cross-origin requests.

## Supported Versions

| Version | Supported |
|---|---|
| `v1.0.x` (`main`) | Yes |

## Reporting a Vulnerability

If you discover a security issue (e.g., secret exposure, XSS, proxy bypass, or unsafe redirect), please **do not** open a public GitHub issue with exploit details.

1. Use **GitHub Private Vulnerability Reporting** (`Security` tab → `Report a vulnerability`) on `gammaoverload-gs/TrapsOps-mantrastra-r3`, **or** contact the repository maintainer privately via GitHub.
2. Include the affected file/URL, clear reproduction steps, and suggested mitigation.
3. We aim to acknowledge reports within **48 hours** and issue a fix or mitigation guidance promptly.

## Real-World Cybercrime Help (India)

This repository cannot investigate real fraud. If you are experiencing active cyber fraud in India:
- Call **1930** (National Cyber Crime Helpline, 24×7)
- Report online at **https://cybercrime.gov.in**
- Report fraud calls/SMS via **Sanchar Saathi (Chakshu)** at **https://sancharsaathi.gov.in**
