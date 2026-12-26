# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: tests\e2e\ecosystem.spec.mjs >> Site "portal" loads HTTP 200 with zero errors, broken images, or mobile overflow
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
      - strong [ref=e9]: Bharat Verify
    - button "EN / हिंदी" [ref=e11] [cursor=pointer]
  - main [ref=e12]:
    - region "Bharat Official Portal Verifier & Lookalike Spotter" [ref=e13]:
      - generic [ref=e14]:
        - generic [ref=e15]:
          - generic [ref=e16]: 100% Client-Side Parser • Zero Network Calls
          - button "Back" [ref=e21] [cursor=pointer]
        - heading "Bharat Official Portal Verifier & Lookalike Spotter" [level=2] [ref=e25]
        - paragraph [ref=e26]: Dissect any URL safely without opening it, bookmark genuine Indian government portals, and train your eyes to catch deceptive lookalikes.
      - generic [ref=e27]:
        - heading "1. Live URL Anatomy Inspector" [level=3] [ref=e28]
        - generic [ref=e29]:
          - generic [ref=e30]: Type or Paste Any URL to Inspect
          - textbox "Type or Paste Any URL to Inspect" [ref=e31]:
            - /placeholder: e.g. https://incometax-refund-gov.in
            - text: https://incometax.gov.in
          - generic [ref=e32]: "1-Click Test Chips:"
          - generic [ref=e33]:
            - button "https://incometax.gov.in" [ref=e34] [cursor=pointer]
            - button "https://incometax-refund-gov.in" [ref=e35] [cursor=pointer]
            - button "https://rtionline-apply.org" [ref=e36] [cursor=pointer]
            - button "https://parivahan.gov.in" [ref=e37] [cursor=pointer]
        - generic [ref=e38]:
          - generic [ref=e39]:
            - generic [ref=e40]: VERIFIED GOVT PORTAL (.gov.in / .nic.in)
            - generic [ref=e41]: incometax.gov.in
          - generic [ref=e42]:
            - generic [ref=e43]:
              - generic [ref=e44]: Protocol
              - generic [ref=e45]: https://
            - generic [ref=e46]:
              - generic [ref=e47]: Subdomain
              - generic [ref=e48]: (none)
            - generic [ref=e49]:
              - generic [ref=e50]: Root Domain
              - generic [ref=e51]: incometax.gov.in
            - generic [ref=e52]:
              - generic [ref=e53]: TLD
              - generic [ref=e54]: .gov.in
          - generic [ref=e55]: Income Tax e-Filing — ITR filing, refunds & Section 143(1) notices
        - paragraph [ref=e56]: This tool only inspects text using URL parsing—it never visits or fetches the entered address.
      - generic [ref=e57]:
        - heading "2. Official Indian Portals Quick Directory" [level=3] [ref=e58]
        - paragraph [ref=e59]: Safe reference list of 8 essential official portals. Copy the verified address and paste it manually into your browser.
        - generic [ref=e60]:
          - generic [ref=e61]:
            - generic [ref=e62]:
              - generic [ref=e63]: .gov.in ✓
              - strong [ref=e64]: Income Tax e-Filing
              - generic [ref=e65]: incometax.gov.in
              - generic [ref=e66]: ITR filing, refunds & Section 143(1) notices
            - button "Copy Official URL" [ref=e67] [cursor=pointer]
          - generic [ref=e72]:
            - generic [ref=e73]:
              - generic [ref=e74]: .gov.in ✓
              - strong [ref=e75]: RTI Online (Central)
              - generic [ref=e76]: rtionline.gov.in
              - generic [ref=e77]: Official Central RTI fee is only ₹10 (free for BPL)
            - button "Copy Official URL" [ref=e78] [cursor=pointer]
          - generic [ref=e83]:
            - generic [ref=e84]:
              - generic [ref=e85]: .gov.in ✓
              - strong [ref=e86]: National Cyber Crime Portal (1930)
              - generic [ref=e87]: cybercrime.gov.in
              - generic [ref=e88]: "Report financial fraud & cyber complaints. Helpline: 1930"
            - button "Copy Official URL" [ref=e89] [cursor=pointer]
          - generic [ref=e94]:
            - generic [ref=e95]:
              - generic [ref=e96]: .gov.in ✓
              - strong [ref=e97]: Sanchar Saathi / Chakshu
              - generic [ref=e98]: sancharsaathi.gov.in
              - generic [ref=e99]: Report suspected fraud calls, SMS & stolen phones
            - button "Copy Official URL" [ref=e100] [cursor=pointer]
          - generic [ref=e105]:
            - generic [ref=e106]:
              - generic [ref=e107]: .gov.in ✓
              - strong [ref=e108]: Parivahan e-Challan
              - generic [ref=e109]: parivahan.gov.in
              - generic [ref=e110]: Official traffic challans, RC & DL verification
            - button "Copy Official URL" [ref=e111] [cursor=pointer]
          - generic [ref=e116]:
            - generic [ref=e117]:
              - generic [ref=e118]: .gov.in ✓
              - strong [ref=e119]: UIDAI Aadhaar
              - generic [ref=e120]: uidai.gov.in
              - generic [ref=e121]: Aadhaar download, lock/unlock biometrics & updates
            - button "Copy Official URL" [ref=e122] [cursor=pointer]
          - generic [ref=e127]:
            - generic [ref=e128]:
              - generic [ref=e129]: .gov.in ✓
              - strong [ref=e130]: EPFO Member Services
              - generic [ref=e131]: epfindia.gov.in
              - generic [ref=e132]: PF passbook, UAN activation & pension status
            - button "Copy Official URL" [ref=e133] [cursor=pointer]
          - generic [ref=e138]:
            - generic [ref=e139]:
              - generic [ref=e140]: .gov.in ✓
              - strong [ref=e141]: DigiLocker
              - generic [ref=e142]: digilocker.gov.in
              - generic [ref=e143]: Verified digital documents & government certificates
            - button "Copy Official URL" [ref=e144] [cursor=pointer]
      - generic [ref=e149]:
        - generic [ref=e150]:
          - generic [ref=e151]:
            - 'heading "3. Mini-Game: \"Spot the Fake Portal\" (5 Rounds)" [level=3] [ref=e152]'
            - paragraph [ref=e153]: Tap the GENUINE official government portal. Watch closely for hyphens, subdomains, and commercial TLDs.
          - generic [ref=e154]:
            - generic [ref=e155]: "Round: 1/5"
            - generic [ref=e156]: "Score: 0/5"
        - generic [ref=e157]:
          - generic [ref=e158]: Income Tax Refund
          - generic [ref=e159]:
            - button "https://incometax.gov.in" [ref=e160] [cursor=pointer]
            - button "https://incometax-refund-gov.in" [ref=e161] [cursor=pointer]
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