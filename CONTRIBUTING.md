# Contributing to SAJAG AI

Thank you for helping strengthen India's open-source cyber-defense toolkit.

## Prerequisites
- Node.js **20+**
- `npm`
- Optional: Cloudflare Wrangler (`npx wrangler`) for Worker deployments

## Branch & Pull Request Workflow
1. Fork or branch from `main` (e.g., `feat/new-upi-scenario` or `fix/safety-aadhaar-order`).
2. Keep changes focused and preserve existing public exports and bilingual (`en` + `hi`) coverage.
3. Never commit `.env`, `.env.local`, API keys (`gsk_*`), or real citizen PII (use `+00 00000 00000` and `.example` domains).
4. Open a pull request against `main`—GitHub Actions CI (`.github/workflows/ci.yml`) must pass.

## Local Development (`?site=<id>`)
```bash
npm install
npm run dev
```

Preview any of the 9 websites locally using the `?site=` query parameter:
- Mother Console: `http://localhost:5173/` (or `/?site=mother`)
- TrapOps: `http://localhost:5173/?site=trapops`
- UPI Shield: `http://localhost:5173/?site=upi`
- APK Guard: `http://localhost:5173/?site=apk`
- Scam X-Ray: `http://localhost:5173/?site=xray`
- Bharat Verify: `http://localhost:5173/?site=portal`
- 1930 Rescue: `http://localhost:5173/?site=emergency`
- Parivar Shield: `http://localhost:5173/?site=family`
- Gov Radar: `http://localhost:5173/?site=radar`

*(Optional)* Add `GROQ_API_KEY` (without the `VITE_` prefix) to `.env.local` for live `/api/groq-chat` responses in Vite's Node dev middleware. Without it, all modules gracefully use built-in offline fallbacks.

## Verification Checklist (Run Before Every PR)
```bash
npm run lint
node --test tests/sajag-smoke.test.mjs
npm run build
```

All 14 smoke tests must pass, including the static secret check verifying zero `gsk_` or `VITE_GROQ_API_KEY` strings in `src/` or `worker/`.

## Multi-Site Cloudflare Deployment
```bash
# Deploy a single website
node scripts/deploy-sites.mjs <mother|trapops|upi|apk|xray|portal|emergency|family|radar>

# Deploy all 9 websites sequentially
node scripts/deploy-sites.mjs all
```

Configure the Groq API key strictly as a Worker secret for any deployed Worker serving `/api/groq-chat`:
```bash
npx wrangler secret put GROQ_API_KEY --name <workerName>
```
