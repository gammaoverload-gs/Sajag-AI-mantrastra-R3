# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: tests\e2e\ecosystem.spec.mjs >> TrapOps: home loads, About modal shows Team Carhater, and 1 game step completes
- Location: tests\e2e\ecosystem.spec.mjs:47:1

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByText('TRAPOPS')
Expected: visible
Error: strict mode violation: getByText('TRAPOPS') resolved to 2 elements:
    1) <span class="brand-text">TRAPOPS</span> aka getByRole('button', { name: 'TrapOps Home' })
    2) <span class="footer-tag">TRAPOPS // CASE FILE</span> aka getByText('TRAPOPS // CASE FILE')

Call log:
  - Expect "toBeVisible" getByText('TRAPOPS') with timeout 5000ms
  - waiting for getByText('TRAPOPS')

```

# Page snapshot

```yaml
- generic [ref=e3]:
  - generic [ref=e4]:
    - banner [ref=e5]:
      - button "TrapOps Home" [ref=e6] [cursor=pointer]:
        - generic [ref=e10]: TRAPOPS
      - generic [ref=e11]:
        - generic [ref=e12]: CASE FILE // UPI-01
        - button "About" [ref=e13] [cursor=pointer]
    - region "Hero" [ref=e14]:
      - generic [ref=e15]:
        - generic [ref=e16]: SCAM SURVIVAL ARENA // CASE FILE
        - heading "DON'T GET TRAPPED" [level=1] [ref=e17]
        - paragraph [ref=e18]: 15 seconds on the clock. Real-life Indian UPI traps. Spot the red flags before your bank balance hits zero.
        - button "START GAME" [ref=e20] [cursor=pointer]
      - article [ref=e25]:
        - generic [ref=e26]:
          - generic [ref=e31]:
            - generic [ref=e32]: VM-UPIBNK
            - generic [ref=e33]: SMS // JUST NOW
          - generic [ref=e34]: EXHIBIT A
        - paragraph [ref=e36]: "ALERT: Your UPI ID will be blocked in 10 mins due to pending KYC. Update now at kyc-update.example to avoid ₹15,000 hold."
        - generic [ref=e37]:
          - button "Scam" [ref=e38] [cursor=pointer]
          - button "Safe" [ref=e44] [cursor=pointer]
    - region "Game mechanics" [ref=e49]:
      - generic [ref=e55]:
        - paragraph [ref=e56]: 15s Panic Timer
        - paragraph [ref=e57]: Decide before the clock runs out.
      - generic [ref=e63]:
        - paragraph [ref=e64]: Trust Shield
        - paragraph [ref=e65]: Protect your UPI balance from drains.
      - generic [ref=e70]:
        - paragraph [ref=e71]: Streak Bonus
        - paragraph [ref=e72]: Chain smart calls for higher rank.
    - region "Pick your player" [ref=e73]:
      - generic [ref=e74]:
        - heading "PICK YOUR PLAYER" [level=2] [ref=e75]
        - generic [ref=e76]: 3 DOSSIERS
      - generic [ref=e77]:
        - article [ref=e78]:
          - generic [ref=e79]:
            - img "Illustration of a kirana shop owner holding a phone" [ref=e81]
            - generic [ref=e82]:
              - generic [ref=e83]: SHOP OWNER
              - heading "RAMESH VERMA" [level=3] [ref=e84]
            - generic [ref=e85]:
              - paragraph [ref=e86]:
                - strong [ref=e87]: "STRENGTH:"
                - text: Spots fake QR screenshots fast.
              - paragraph [ref=e88]:
                - strong [ref=e89]: "WEAKNESS:"
                - text: Rushed during peak evening billing.
          - button "PLAY" [ref=e90] [cursor=pointer]
        - article [ref=e92]:
          - generic [ref=e93]:
            - img "Illustration of a hostel student checking a phone" [ref=e95]
            - generic [ref=e96]:
              - generic [ref=e97]: HOSTEL STUDENT
              - heading "AARAV NAIR" [level=3] [ref=e98]
            - generic [ref=e99]:
              - paragraph [ref=e100]:
                - strong [ref=e101]: "STRENGTH:"
                - text: Catches shady links and fake apps.
              - paragraph [ref=e102]:
                - strong [ref=e103]: "WEAKNESS:"
                - text: Tempted by instant cashback offers.
          - button "PLAY" [ref=e104] [cursor=pointer]
        - article [ref=e106]:
          - generic [ref=e107]:
            - img "Illustration of a retired teacher reading a message on her phone" [ref=e109]
            - generic [ref=e110]:
              - generic [ref=e111]: RETIRED TEACHER
              - heading "SUNITA KULKARNI" [level=3] [ref=e112]
            - generic [ref=e113]:
              - paragraph [ref=e114]:
                - strong [ref=e115]: "STRENGTH:"
                - text: Calm under pressure, reads twice.
              - paragraph [ref=e116]:
                - strong [ref=e117]: "WEAKNESS:"
                - text: Trusts official-sounding bank callers.
          - button "PLAY" [ref=e118] [cursor=pointer]
    - generic [ref=e120]:
      - button "📞 Call uthao" [ref=e121] [cursor=pointer]
      - paragraph
      - paragraph [ref=e122]: "Score: 0 | Trust Shield: 100"
    - region "Test a message" [ref=e123]:
      - generic [ref=e124]:
        - heading "TEST A MESSAGE" [level=2] [ref=e125]
        - generic [ref=e126]: LOCAL SANDBOX
      - generic [ref=e127]:
        - generic [ref=e128]:
          - generic [ref=e129]: Sender (optional)
          - textbox "Sender (optional)" [ref=e130]:
            - /placeholder: e.g. Unknown Number or SMS Header
        - generic [ref=e131]:
          - generic [ref=e132]: Paste suspicious message
          - textbox "Paste suspicious message" [ref=e133]:
            - /placeholder: "Example: Urgent! Pay Rs 999 registration fee to claim cashback..."
        - button "Analyze Message" [ref=e135] [cursor=pointer]
  - contentinfo [ref=e136]:
    - generic [ref=e137]:
      - paragraph [ref=e138]: Educational game. All messages are fictional.
      - generic [ref=e139]: TRAPOPS // CASE FILE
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
  42 |     expect(consoleErrors).toEqual([])
  43 |     expect(failedRequests).toEqual([])
  44 |   })
  45 | }
  46 | 
  47 | test('TrapOps: home loads, About modal shows Team Carhater, and 1 game step completes', async ({ page }) => {
  48 |   const url = SITES.find((s) => s.id === 'trapops').url
  49 |   await page.goto(url, { waitUntil: 'networkidle' })
> 50 |   await expect(page.getByText('TRAPOPS')).toBeVisible()
     |                                           ^ Error: expect(locator).toBeVisible() failed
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