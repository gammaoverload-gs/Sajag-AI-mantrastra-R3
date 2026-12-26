# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: tests\e2e\ecosystem.spec.mjs >> Site "emergency" loads HTTP 200 with zero errors, broken images, or mobile overflow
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
      - strong [ref=e9]: 1930 Rescue
    - button "EN / हिंदी" [ref=e11] [cursor=pointer]
  - main [ref=e12]:
    - region "Golden Hour Rescue & Digital Arrest Panic Kit" [ref=e13]:
      - generic [ref=e14]:
        - generic [ref=e15]:
          - generic [ref=e16]: GOLDEN HOUR • FIRST 60 MINUTES MATTER
          - button "Back" [ref=e20] [cursor=pointer]
        - heading "Golden Hour Rescue & Digital Arrest Panic Kit" [level=2] [ref=e24]
        - paragraph [ref=e25]: Stay calm. Pick what happened right now and follow the step-by-step checklist to protect your money, phone, and family.
      - tablist "Emergency Situation Selector" [ref=e26]:
        - tab "Money Debited (UPI / Bank)" [selected] [ref=e27] [cursor=pointer]
        - tab "Installed Fake .APK App" [ref=e28] [cursor=pointer]
        - tab "On a \"Digital Arrest\" Call Right Now" [ref=e29] [cursor=pointer]
        - tab "OTP / Aadhaar / SIM Compromised" [ref=e30] [cursor=pointer]
      - tabpanel "Golden Hour Fund Freeze Protocol (First 60 Minutes)" [ref=e31]:
        - generic [ref=e32]:
          - generic [ref=e33]:
            - heading "Golden Hour Fund Freeze Protocol (First 60 Minutes)" [level=3] [ref=e34]
            - paragraph [ref=e35]: Act fast — reporting within 60 minutes maximizes chances of freezing scammed funds.
          - generic [ref=e36]: "Steps Completed: 0/5"
        - progressbar [ref=e38]
        - generic [ref=e39]:
          - generic [ref=e40] [cursor=pointer]:
            - checkbox "1.Call 1930 (National Cyber Crime Helpline) IMMEDIATELY to trigger a bank-to-bank lien/freeze request." [ref=e41]
            - generic [ref=e42]:
              - generic [ref=e43]: "1."
              - text: Call 1930 (National Cyber Crime Helpline) IMMEDIATELY to trigger a bank-to-bank lien/freeze request.
          - generic [ref=e44] [cursor=pointer]:
            - checkbox "2.Open your bank app or call your bank’s official helpline (on your passbook/card) to temporarily block UPI, debit/credit card, and net banking." [ref=e45]
            - generic [ref=e46]:
              - generic [ref=e47]: "2."
              - text: Open your bank app or call your bank’s official helpline (on your passbook/card) to temporarily block UPI, debit/credit card, and net banking.
          - generic [ref=e48] [cursor=pointer]:
            - checkbox "3.Submit a formal financial fraud complaint on cybercrime.gov.in using the Transaction ID / UTR and keep the acknowledgement number safe." [ref=e49]
            - generic [ref=e50]:
              - generic [ref=e51]: "3."
              - text: Submit a formal financial fraud complaint on cybercrime.gov.in using the Transaction ID / UTR and keep the acknowledgement number safe.
          - generic [ref=e52] [cursor=pointer]:
            - checkbox "4.Save screenshots of SMS alerts, UPI receipts, chat logs, and caller numbers — do NOT delete them." [ref=e53]
            - generic [ref=e54]:
              - generic [ref=e55]: "4."
              - text: Save screenshots of SMS alerts, UPI receipts, chat logs, and caller numbers — do NOT delete them.
          - generic [ref=e56] [cursor=pointer]:
            - 'checkbox "5.Beware of secondary scams: NEVER pay any \"recovery agent\", caller, or Telegram group promising to get your money back." [ref=e57]'
            - generic [ref=e58]:
              - generic [ref=e59]: "5."
              - text: "Beware of secondary scams: NEVER pay any \"recovery agent\", caller, or Telegram group promising to get your money back."
      - generic [ref=e60]:
        - generic [ref=e61]:
          - heading "1930 Rapid Evidence Prep Checklist" [level=3] [ref=e62]
          - paragraph [ref=e63]: Keep these 5 details ready before dialing 1930 so the operator can log your freeze request fast.
          - generic [ref=e64]:
            - generic [ref=e65] [cursor=pointer]:
              - checkbox "Transaction ID / UTR Number" [ref=e66]
              - generic [ref=e67]: Transaction ID / UTR Number
            - generic [ref=e68] [cursor=pointer]:
              - checkbox "Exact Date & Time of Incident" [ref=e69]
              - generic [ref=e70]: Exact Date & Time of Incident
            - generic [ref=e71] [cursor=pointer]:
              - checkbox "Scammer Phone Number / UPI ID" [ref=e72]
              - generic [ref=e73]: Scammer Phone Number / UPI ID
            - generic [ref=e74] [cursor=pointer]:
              - checkbox "Bank Account / Card Last 4 Digits" [ref=e75]
              - generic [ref=e76]: Bank Account / Card Last 4 Digits
            - generic [ref=e77] [cursor=pointer]:
              - checkbox "Screenshots (SMS, Chats, Call Logs)" [ref=e78]
              - generic [ref=e79]: Screenshots (SMS, Chats, Call Logs)
        - generic [ref=e80]:
          - heading "Official Emergency Helplines & Portals" [level=3] [ref=e81]
          - generic [ref=e82]:
            - generic [ref=e83]:
              - generic [ref=e84]:
                - strong [ref=e85]: 1930 (National Cyber Crime Helpline)
                - generic [ref=e86]: "1930"
                - generic [ref=e87]: 24x7 Golden Hour financial fraud freeze desk
              - button "Copy" [ref=e88] [cursor=pointer]
            - generic [ref=e93]:
              - generic [ref=e94]:
                - strong [ref=e95]: National Cyber Crime Portal
                - generic [ref=e96]: https://cybercrime.gov.in
                - generic [ref=e97]: Official online complaint filing & status tracking
              - button "Copy" [ref=e98] [cursor=pointer]
            - generic [ref=e103]:
              - generic [ref=e104]:
                - strong [ref=e105]: Sanchar Saathi (Chakshu & TAFCOP)
                - generic [ref=e106]: https://sancharsaathi.gov.in
                - generic [ref=e107]: Report fraud calls/SMS & check SIMs in your name
              - button "Copy" [ref=e108] [cursor=pointer]
            - generic [ref=e113]:
              - generic [ref=e114]:
                - strong [ref=e115]: RBI Sachet / Bank Freeze
                - generic [ref=e116]: https://sachet.rbi.org.in
                - generic [ref=e117]: Report unauthorized schemes & freeze via your bank card helpline
              - button "Copy" [ref=e118] [cursor=pointer]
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