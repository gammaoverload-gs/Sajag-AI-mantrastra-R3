# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: tests\e2e\ecosystem.spec.mjs >> Site "radar" loads HTTP 200 with zero errors, broken images, or mobile overflow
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
  - generic [ref=e5]:
    - generic [ref=e6]:
      - link "← SAJAG AI Main" [ref=e7] [cursor=pointer]:
        - /url: https://sajag-ai.kushagrasharmaksmk.workers.dev/?lang=en
      - strong [ref=e9]: Gov Radar
    - button "EN / हिंदी" [ref=e11] [cursor=pointer]
  - main [ref=e12]:
    - region "Bharat Vulnerability Radar" [ref=e13]:
      - generic [ref=e14]:
        - generic [ref=e15]:
          - generic [ref=e16]: DPDP-Aligned • Zero PII • Aggregated Citizen Telemetry Only
          - button "Back" [ref=e21] [cursor=pointer]
        - heading "Bharat Vulnerability Radar" [level=2] [ref=e25]
        - paragraph [ref=e26]: Anonymized Threat Intel — Behavioral susceptibility across Indian fraud pillars for I4C, MeitY, State Cyber Police, and banks.
      - generic [ref=e27]:
        - generic [ref=e28]:
          - generic [ref=e29]: Citizens Trained
          - generic [ref=e30]: 1,244
          - generic [ref=e31]: 1,240 + 4 cohort baseline + live sessions
        - generic [ref=e32]:
          - generic [ref=e33]: Virtual Money Protected
          - generic [ref=e34]: ₹49.34 L
          - generic [ref=e35]: simulated losses prevented
        - generic [ref=e36]:
          - generic [ref=e37]: Top Active Threat Pillar
          - generic [ref=e38]: UPI / KYC
          - generic [ref=e39]: 73% • All India
        - generic [ref=e40]:
          - generic [ref=e41]: Average Cyber IQ
          - generic [ref=e42]: "693"
          - generic [ref=e43]: aggregated score index
      - generic [ref=e44]:
        - generic [ref=e45]:
          - generic [ref=e46]:
            - heading "Fraud Pillar Susceptibility Matrix" [level=3] [ref=e47]
            - paragraph [ref=e48]: Baseline Indian threat index blended live with anonymized gameplay weakness triggers.
          - generic [ref=e49]: All India
        - tablist "Cohort Filter" [ref=e50]:
          - tab "All India" [selected] [ref=e51] [cursor=pointer]
          - tab "Senior Citizens (60+)" [ref=e52] [cursor=pointer]
          - tab "Taxpayers (ITR/RTI)" [ref=e53] [cursor=pointer]
          - tab "Youth & Kids (10–22)" [ref=e54] [cursor=pointer]
        - generic [ref=e55]:
          - generic [ref=e56]:
            - generic [ref=e57]:
              - generic [ref=e58]:
                - generic [ref=e59]: UPI Collect / Bank KYC
                - generic [ref=e60]:
                  - generic [ref=e61]: +2% live
                  - generic [ref=e62]: HIGH
                  - generic [ref=e63]: 73%
              - progressbar "UPI Collect / Bank KYC" [ref=e64]
            - generic [ref=e66]:
              - generic [ref=e67]:
                - generic [ref=e68]: Digital Arrest (Fake CBI/Customs)
                - generic [ref=e69]:
                  - generic [ref=e70]: +1% live
                  - generic [ref=e71]: HIGH
                  - generic [ref=e72]: 65%
              - progressbar "Digital Arrest (Fake CBI/Customs)" [ref=e73]
            - generic [ref=e75]:
              - generic [ref=e76]:
                - generic [ref=e77]: Telegram Task / Job Scams
                - generic [ref=e78]:
                  - generic [ref=e79]: +2% live
                  - generic [ref=e80]: HIGH
                  - generic [ref=e81]: 60%
              - progressbar "Telegram Task / Job Scams" [ref=e82]
            - generic [ref=e84]:
              - generic [ref=e85]:
                - generic [ref=e86]: WhatsApp .apk Malware
                - generic [ref=e87]:
                  - generic [ref=e88]: +2% live
                  - generic [ref=e89]: HIGH
                  - generic [ref=e90]: 56%
              - progressbar "WhatsApp .apk Malware" [ref=e91]
            - generic [ref=e93]:
              - generic [ref=e94]:
                - generic [ref=e95]: Fake ITR Refund Portals
                - generic [ref=e96]:
                  - generic [ref=e97]: +1% live
                  - generic [ref=e98]: MODERATE
                  - generic [ref=e99]: 50%
              - progressbar "Fake ITR Refund Portals" [ref=e100]
            - generic [ref=e102]:
              - generic [ref=e103]:
                - generic [ref=e104]: Lookalike RTI Portals (>₹10 Fee)
                - generic [ref=e105]:
                  - generic [ref=e106]: +1% live
                  - generic [ref=e107]: MODERATE
                  - generic [ref=e108]: 37%
              - progressbar "Lookalike RTI Portals (>₹10 Fee)" [ref=e109]
          - generic [ref=e111]:
            - generic [ref=e112]: 6-Pillar Threat Polygon
            - img "6-pillar cyber vulnerability radar chart" [ref=e113]:
              - generic [ref=e123]: Digital Arrest
              - generic [ref=e126]: Fake ITR
              - generic [ref=e129]: Lookalike RTI
              - generic [ref=e132]: .apk Malware
              - generic [ref=e135]: UPI / KYC
              - generic [ref=e138]: Telegram Jobs
            - generic [ref=e141]:
              - generic [ref=e142]: Live Trigger Signals Blended (0)
              - generic [ref=e143]:
                - generic [ref=e144]: "Fear: 0"
                - generic [ref=e145]: "Greed: 0"
                - generic [ref=e146]: "Urgency: 0"
                - generic [ref=e147]: "Authority: 0"
      - status [ref=e148]:
        - generic [ref=e149]: ACTIONABLE GOV / BANK ADVISORY
        - paragraph [ref=e153]: "Priority Drive: Embed in-app bank banners stating UPI PIN is never entered to receive cashback or refunds."
        - generic [ref=e154]:
          - generic [ref=e155]: "OFFICIAL CITIZEN RESCUE CHANNELS:"
          - generic [ref=e156]: 1930 • cybercrime.gov.in • Sanchar Saathi (Chakshu)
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