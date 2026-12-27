# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: tests\e2e\ecosystem.spec.mjs >> Site "mother" loads HTTP 200 with zero errors, broken images, or mobile overflow
- Location: tests\e2e\ecosystem.spec.mjs:18:3

# Error details

```
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 3

- Array []
+ Array [
+   "Failed to load resource: the server responded with a status of 401 ()",
+ ]
```

# Page snapshot

```yaml
- generic [ref=e3]:
  - banner [ref=e4]:
    - generic [ref=e5]:
      - generic [ref=e12]:
        - generic [ref=e13]: SAJAG AI
        - generic [ref=e14]: CASE // CYBER DEFENSE NETWORK
      - button "EN / हिंदी" [ref=e16] [cursor=pointer]
  - main [ref=e17]:
    - generic [ref=e18]: INDIA’S CYBER VACCINE // CASE DIRECTORY
    - heading "SAJAG AI — India's Cyber Defense Ecosystem" [level=1] [ref=e19]
    - paragraph [ref=e20]: Eight focused, independently deployed websites built to protect citizens from Digital Arrest, fake ITR/RTI portals, UPI traps, and WhatsApp APK malware.
    - generic [ref=e21]:
      - button "Sign In / Open Console" [ref=e22] [cursor=pointer]
      - button "Continue as Guest" [ref=e23] [cursor=pointer]
  - contentinfo [ref=e24]: "SAJAG AI Network • Educational Cyber Defense • Helpline: 1930 / cybercrime.gov.in"
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test'
  2  | 
  3  | const BASE_OVERRIDE = process.env.E2E_BASE_URL || ''
  4  | 
  5  | const SITES = [
  6  |   { id: 'mother', url: BASE_OVERRIDE ? `${BASE_OVERRIDE}/?site=mother` : 'https://sajag-ai.kushagrasharmaksmk.workers.dev' },
  7  |   { id: 'trapops', url: BASE_OVERRIDE ? `${BASE_OVERRIDE}/?site=trapops` : 'https://trapsops-mantrastra-r3.kushagrasharmaksmk.workers.dev' },
  8  |   { id: 'upi', url: BASE_OVERRIDE ? `${BASE_OVERRIDE}/?site=upi` : 'https://sajag-upi.kushagrasharmaksmk.workers.dev' },
  9  |   { id: 'apk', url: BASE_OVERRIDE ? `${BASE_OVERRIDE}/?site=apk` : 'https://sajag-apk.kushagrasharmaksmk.workers.dev' },
  10 |   { id: 'xray', url: BASE_OVERRIDE ? `${BASE_OVERRIDE}/?site=xray` : 'https://sajag-xray.kushagrasharmaksmk.workers.dev' },
  11 |   { id: 'portal', url: BASE_OVERRIDE ? `${BASE_OVERRIDE}/?site=portal` : 'https://sajag-portal.kushagrasharmaksmk.workers.dev' },
  12 |   { id: 'emergency', url: BASE_OVERRIDE ? `${BASE_OVERRIDE}/?site=emergency` : 'https://sajag-rescue.kushagrasharmaksmk.workers.dev' },
  13 |   { id: 'family', url: BASE_OVERRIDE ? `${BASE_OVERRIDE}/?site=family` : 'https://sajag-family.kushagrasharmaksmk.workers.dev' },
  14 |   { id: 'radar', url: BASE_OVERRIDE ? `${BASE_OVERRIDE}/?site=radar` : 'https://sajag-radar.kushagrasharmaksmk.workers.dev' },
  15 | ]
  16 | 
  17 | for (const site of SITES) {
  18 |   test(`Site "${site.id}" loads HTTP 200 with zero errors, broken images, or mobile overflow`, async ({ page }) => {
  19 |     const consoleErrors = []
  20 |     const failedRequests = []
  21 | 
  22 |     page.on('console', (msg) => {
  23 |       if (msg.type() === 'error') consoleErrors.push(msg.text())
  24 |     })
  25 |     page.on('requestfailed', (req) => {
  26 |       failedRequests.push(`${req.method()} ${req.url()} — ${req.failure()?.errorText || 'failed'}`)
  27 |     })
  28 | 
  29 |     await page.setViewportSize({ width: 390, height: 844 })
  30 |     const response = await page.goto(site.url, { waitUntil: 'networkidle' })
  31 |     expect(response?.status()).toBe(200)
  32 | 
  33 |     const overflow = await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)
  34 |     expect(overflow, `Horizontal overflow detected on ${site.id} at 390px`).toBe(true)
  35 | 
  36 |     const brokenImages = await page.evaluate(() =>
  37 |       Array.from(document.querySelectorAll('img'))
  38 |         .filter((img) => !img.complete || img.naturalWidth === 0)
  39 |         .map((img) => img.src),
  40 |     )
  41 |     expect(brokenImages).toEqual([])
> 42 |     expect(consoleErrors).toEqual([])
     |                           ^ Error: expect(received).toEqual(expected) // deep equality
  43 |     expect(failedRequests).toEqual([])
  44 |   })
  45 | }
  46 | 
  47 | test('TrapOps: home loads, About modal shows Team Carhater, and 1 game step completes', async ({ page }) => {
  48 |   const url = SITES.find((s) => s.id === 'trapops').url
  49 |   await page.goto(url, { waitUntil: 'networkidle' })
  50 |   await expect(page.getByText('TRAPOPS')).toBeVisible()
  51 | 
  52 |   await page.getByRole('button', { name: 'About' }).click()
  53 |   await expect(page.getByText('Carhater')).toBeVisible()
  54 |   await page.getByRole('button', { name: 'Close' }).click()
  55 | 
  56 |   await page.locator('[data-player="shopkeeper"]').click()
  57 |   await page.getByRole('button', { name: /Skip|Continue/i }).click()
  58 |   await expect(page.getByText(/MAKE YOUR DECISION/i)).toBeVisible()
  59 | })
  60 | 
  61 | test('Sub-sites: drills start and automation tools render valid output', async ({ page }) => {
  62 |   // UPI Shield
  63 |   await page.goto(SITES.find((s) => s.id === 'upi').url, { waitUntil: 'networkidle' })
  64 |   await page.getByRole('tab', { name: /Live Automation Tool/i }).click()
  65 |   await expect(page.getByText(/Risk:/i)).toBeVisible()
  66 |   await page.getByRole('tab', { name: /60s Rapid Drill/i }).click()
  67 |   await page.getByRole('button', { name: /Start 60s Blitz/i }).click()
  68 |   await expect(page.getByRole('button', { name: /Fake Collect Trap/i })).toBeVisible()
  69 | 
  70 |   // APK Guard
  71 |   await page.goto(SITES.find((s) => s.id === 'apk').url, { waitUntil: 'networkidle' })
  72 |   await page.getByRole('tab', { name: /Live Automation Tool/i }).click()
  73 |   await expect(page.getByText(/Danger Score:/i)).toBeVisible()
  74 | 
  75 |   // Scam X-Ray
  76 |   await page.goto(SITES.find((s) => s.id === 'xray').url, { waitUntil: 'networkidle' })
  77 |   await page.getByRole('button', { name: /Fake ITR Refund/i }).click()
  78 |   await page.getByRole('button', { name: /Run Forensic X-Ray/i }).click()
  79 |   await expect(page.getByText(/Forensic X-Ray Report/i)).toBeVisible()
  80 | 
  81 |   // Bharat Verify
  82 |   await page.goto(SITES.find((s) => s.id === 'portal').url, { waitUntil: 'networkidle' })
  83 |   await page.getByRole('tab', { name: /DLT Header/i }).click()
  84 |   await expect(page.getByText(/REGISTERED DLT/i)).toBeVisible()
  85 | 
  86 |   // 1930 Rescue
  87 |   await page.goto(SITES.find((s) => s.id === 'emergency').url, { waitUntil: 'networkidle' })
  88 |   await page.getByRole('tab', { name: /Live Automation Tool/i }).click()
  89 |   await expect(page.getByText(/Bank Fraud Freeze Email/i)).toBeVisible()
  90 | })
  91 | 
```