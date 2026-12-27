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
  - banner [ref=e5]:
    - generic [ref=e6]:
      - generic [ref=e7]:
        - link "← SAJAG Main" [ref=e8] [cursor=pointer]:
          - /url: https://sajag-ai.kushagrasharmaksmk.workers.dev/?lang=en
        - generic [ref=e13]: Gov Radar
        - generic [ref=e14]: CASE // INTEL-08
      - button "EN / हिंदी" [ref=e16] [cursor=pointer]
  - region "Case file overview" [ref=e18]:
    - generic [ref=e19]:
      - generic [ref=e20]: THREAT PILLAR
      - generic [ref=e21]: Threat Intel
    - generic [ref=e22]:
      - generic [ref=e23]: PRIVACY MODE
      - generic [ref=e24]: Zero-PII • Client-First
    - generic [ref=e25]:
      - generic [ref=e26]: RESCUE DESK
      - generic [ref=e27]: 1930 • cybercrime.gov.in
  - main [ref=e28]:
    - region "Bharat Vulnerability Radar" [ref=e29]:
      - generic [ref=e30]:
        - generic [ref=e31]:
          - generic [ref=e32]: DPDP-Aligned • Zero PII • Aggregated Citizen Telemetry Only
          - button "Back" [ref=e37] [cursor=pointer]
        - heading "Bharat Vulnerability Radar" [level=2] [ref=e41]
        - paragraph [ref=e42]: Anonymized Threat Intel — Behavioral susceptibility across Indian fraud pillars for I4C, MeitY, State Cyber Police, and banks.
      - tablist "Gov Radar modes" [ref=e43]:
        - tab "Live Threat Feed & Radar" [selected] [ref=e44] [cursor=pointer]
        - tab "60s Wave Dispatcher Drill" [ref=e45] [cursor=pointer]
      - generic [ref=e46]:
        - generic [ref=e47]:
          - generic [ref=e48]: Citizens Trained
          - generic [ref=e49]: 1,244
          - generic [ref=e50]: 1,240 + 4 cohort baseline + live sessions
        - generic [ref=e51]:
          - generic [ref=e52]: Virtual Money Protected
          - generic [ref=e53]: ₹49.34 L
          - generic [ref=e54]: simulated losses prevented
        - generic [ref=e55]:
          - generic [ref=e56]: Top Active Threat Pillar
          - generic [ref=e57]: UPI / KYC
          - generic [ref=e58]: 73% • All India
        - generic [ref=e59]:
          - generic [ref=e60]: Average Cyber IQ
          - generic [ref=e61]: "693"
          - generic [ref=e62]: aggregated score index
      - generic [ref=e63]:
        - generic [ref=e64]:
          - generic [ref=e65]:
            - heading "Fraud Pillar Susceptibility Matrix" [level=3] [ref=e66]
            - paragraph [ref=e67]: Baseline Indian threat index blended live with anonymized gameplay weakness triggers.
          - generic [ref=e68]: All India
        - tablist "Cohort Filter" [ref=e69]:
          - tab "All India" [selected] [ref=e70] [cursor=pointer]
          - tab "Senior Citizens (60+)" [ref=e71] [cursor=pointer]
          - tab "Taxpayers (ITR/RTI)" [ref=e72] [cursor=pointer]
          - tab "Youth & Kids (10–22)" [ref=e73] [cursor=pointer]
        - generic [ref=e74]:
          - generic [ref=e75]:
            - generic [ref=e76]:
              - generic [ref=e77]:
                - generic [ref=e78]: UPI Collect / Bank KYC
                - generic [ref=e79]:
                  - generic [ref=e80]: +2% live
                  - generic [ref=e81]: HIGH
                  - generic [ref=e82]: 73%
              - progressbar "UPI Collect / Bank KYC" [ref=e83]
            - generic [ref=e85]:
              - generic [ref=e86]:
                - generic [ref=e87]: Digital Arrest (Fake CBI/Customs)
                - generic [ref=e88]:
                  - generic [ref=e89]: +1% live
                  - generic [ref=e90]: HIGH
                  - generic [ref=e91]: 65%
              - progressbar "Digital Arrest (Fake CBI/Customs)" [ref=e92]
            - generic [ref=e94]:
              - generic [ref=e95]:
                - generic [ref=e96]: Telegram Task / Job Scams
                - generic [ref=e97]:
                  - generic [ref=e98]: +2% live
                  - generic [ref=e99]: HIGH
                  - generic [ref=e100]: 60%
              - progressbar "Telegram Task / Job Scams" [ref=e101]
            - generic [ref=e103]:
              - generic [ref=e104]:
                - generic [ref=e105]: WhatsApp .apk Malware
                - generic [ref=e106]:
                  - generic [ref=e107]: +2% live
                  - generic [ref=e108]: HIGH
                  - generic [ref=e109]: 56%
              - progressbar "WhatsApp .apk Malware" [ref=e110]
            - generic [ref=e112]:
              - generic [ref=e113]:
                - generic [ref=e114]: Fake ITR Refund Portals
                - generic [ref=e115]:
                  - generic [ref=e116]: +1% live
                  - generic [ref=e117]: MODERATE
                  - generic [ref=e118]: 50%
              - progressbar "Fake ITR Refund Portals" [ref=e119]
            - generic [ref=e121]:
              - generic [ref=e122]:
                - generic [ref=e123]: Lookalike RTI Portals (>₹10 Fee)
                - generic [ref=e124]:
                  - generic [ref=e125]: +1% live
                  - generic [ref=e126]: MODERATE
                  - generic [ref=e127]: 37%
              - progressbar "Lookalike RTI Portals (>₹10 Fee)" [ref=e128]
          - generic [ref=e130]:
            - generic [ref=e131]: 6-Pillar Threat Polygon
            - img "6-pillar cyber vulnerability radar chart" [ref=e132]:
              - generic [ref=e142]: Digital Arrest
              - generic [ref=e145]: Fake ITR
              - generic [ref=e148]: Lookalike RTI
              - generic [ref=e151]: .apk Malware
              - generic [ref=e154]: UPI / KYC
              - generic [ref=e157]: Telegram Jobs
            - generic [ref=e160]:
              - generic [ref=e161]: Live Trigger Signals Blended (0)
              - generic [ref=e162]:
                - generic [ref=e163]: "Fear: 0"
                - generic [ref=e164]: "Greed: 0"
                - generic [ref=e165]: "Urgency: 0"
                - generic [ref=e166]: "Authority: 0"
      - status [ref=e167]:
        - generic [ref=e168]: ACTIONABLE GOV / BANK ADVISORY
        - paragraph [ref=e172]: "Priority Drive: Embed in-app bank banners stating UPI PIN is never entered to receive cashback or refunds."
        - generic [ref=e173]:
          - generic [ref=e174]: "OFFICIAL CITIZEN RESCUE CHANNELS:"
          - generic [ref=e175]: 1930 • cybercrime.gov.in • Sanchar Saathi (Chakshu)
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
  50 |   await expect(page.getByText('TRAPOPS', { exact: true }).first()).toBeVisible()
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