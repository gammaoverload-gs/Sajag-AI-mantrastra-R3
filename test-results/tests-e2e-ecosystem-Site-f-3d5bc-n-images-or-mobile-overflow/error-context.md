# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: tests\e2e\ecosystem.spec.mjs >> Site "family" loads HTTP 200 with zero errors, broken images, or mobile overflow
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
      - strong [ref=e9]: Parivar Shield
    - button "EN / हिंदी" [ref=e11] [cursor=pointer]
  - main [ref=e12]:
    - region "SAJAG Family Shield" [ref=e13]:
      - generic [ref=e14]:
        - generic [ref=e15]:
          - generic [ref=e16]: PARIVAR SURAKSHA PACT • 100% LOCAL
          - button "Back" [ref=e21] [cursor=pointer]
        - heading "SAJAG Family Shield" [level=2] [ref=e25]
        - paragraph [ref=e26]: Protect grandparents, parents, and kids together with simple offline habits that defeat AI voice clones and panic scams.
      - generic [ref=e27]:
        - generic [ref=e28]:
          - heading "1. AI Voice-Clone Safe-Word Builder" [level=3] [ref=e29]
          - generic [ref=e30]: 100% Local — Never Sent to Server
        - paragraph [ref=e35]: AI can clone a loved one’s voice asking for urgent hospital money in seconds.Agree on one secret family code-word offline — if a caller cannot say it, hang up and call back directly.
        - generic [ref=e36]:
          - generic [ref=e37]: Custom Secret Safe-Word
          - generic [ref=e38]:
            - textbox "Custom Secret Safe-Word" [ref=e39]:
              - /placeholder: e.g. MANGO-SHIMLA-42
            - button "Generate Memorable Indian Safe-Word" [ref=e40] [cursor=pointer]
            - button "Save Locally" [ref=e41] [cursor=pointer]
        - paragraph [ref=e42]: No safe-word saved yet. Generate or type one above.
      - generic [ref=e43]:
        - generic [ref=e44]:
          - heading "2. Household Cyber-Safety Checklist (5-Point Score)" [level=3] [ref=e45]
          - generic [ref=e46]: "Family Shield Strength: 0% (0/5)"
        - progressbar "Family Shield Strength" [ref=e47]
        - generic [ref=e48]:
          - generic [ref=e49] [cursor=pointer]:
            - checkbox "1.Seniors briefed on \"No Digital Arrest on Video Call\"" [ref=e50]
            - generic [ref=e51]:
              - generic [ref=e52]: "1."
              - text: Seniors briefed on "No Digital Arrest on Video Call"
          - generic [ref=e53] [cursor=pointer]:
            - checkbox "2.Family Safe-Word agreed offline (in person)" [ref=e54]
            - generic [ref=e55]:
              - generic [ref=e56]: "2."
              - text: Family Safe-Word agreed offline (in person)
          - generic [ref=e57] [cursor=pointer]:
            - checkbox "3.Unknown .apk installs blocked on parents’ Android phones" [ref=e58]
            - generic [ref=e59]:
              - generic [ref=e60]: "3."
              - text: Unknown .apk installs blocked on parents’ Android phones
          - generic [ref=e61] [cursor=pointer]:
            - checkbox "4.Bank UPI daily transaction limit set" [ref=e62]
            - generic [ref=e63]:
              - generic [ref=e64]: "4."
              - text: Bank UPI daily transaction limit set
          - generic [ref=e65] [cursor=pointer]:
            - checkbox "5.1930 saved in speed-dial on every family phone" [ref=e66]
            - generic [ref=e67]:
              - generic [ref=e68]: "5."
              - text: 1930 saved in speed-dial on every family phone
      - generic [ref=e69]:
        - generic [ref=e70]:
          - heading "3. Print-Ready Bilingual \"Fridge Safety Card\"" [level=3] [ref=e71]
          - paragraph [ref=e72]: Print and stick on your fridge or near the home landline so everyone sees the 4 Golden Rules daily.
          - generic [ref=e73] [cursor=pointer]:
            - checkbox "Include Safe-Word on Print (optional — unchecked keeps it blank to write by hand)" [disabled] [ref=e74]
            - generic [ref=e75]: Include Safe-Word on Print (optional — unchecked keeps it blank to write by hand)
        - article [ref=e76]:
          - generic [ref=e77]:
            - generic [ref=e78]: SAJAG AI • FAMILY CYBER SAFETY CARD
            - generic [ref=e79]: परिवार साइबर सुरक्षा कार्ड — फ्रिज पर लगाएं
          - generic [ref=e80]:
            - generic [ref=e81]:
              - strong [ref=e82]: 1. NO Digital Arrest over phone or video call.
              - generic [ref=e83]: फोन या वीडियो कॉल पर कभी "डिजिटल अरेस्ट" नहीं होता।
            - generic [ref=e84]:
              - strong [ref=e85]: 2. Official govt portals ONLY end in .gov.in / .nic.in.
              - generic [ref=e86]: असली सरकारी वेबसाइट केवल .gov.in / .nic.in पर खत्म होती है।
            - generic [ref=e87]:
              - strong [ref=e88]: 3. Central RTI fee is ONLY ₹10 (free for BPL).
              - generic [ref=e89]: केंद्रीय RTI शुल्क केवल ₹10 है (BPL के लिए निःशुल्क)।
            - generic [ref=e90]:
              - strong [ref=e91]: 4. NEVER install WhatsApp .apk files or share your screen.
              - generic [ref=e92]: व्हाट्सएप पर आई .apk फाइल कभी इंस्टॉल न करें और स्क्रीन शेयर न करें।
          - generic [ref=e93]: "Our Family Safe-Word / हमारा परिवार कोड-वर्ड:"
          - generic [ref=e96]:
            - generic [ref=e97]: "Emergency Freeze & Reporting / आपातकालीन सहायता:"
            - generic [ref=e98]: 1930 • cybercrime.gov.in • Sanchar Saathi (Chakshu)
        - generic [ref=e99]:
          - button "Print / Save Fridge Poster" [ref=e100] [cursor=pointer]
          - link "Send Family Safety Pact on WhatsApp" [ref=e106] [cursor=pointer]:
            - /url: https://wa.me/?text=Namaste%20Parivar!%20%2F%20%E0%A4%A8%E0%A4%AE%E0%A4%B8%E0%A5%8D%E0%A4%A4%E0%A5%87%20%E0%A4%AA%E0%A4%B0%E0%A4%BF%E0%A4%B5%E0%A4%BE%E0%A4%B0!%0ALet%E2%80%99s%20make%20our%20Family%20Cyber%20Safety%20Pact%20(no%20secrets%20shared%20here)%3A%0A1)%20NO%20Digital%20Arrest%20on%20video%20calls%20%E2%80%94%20hang%20up%20immediately.%0A2)%20Official%20govt%20portals%20only%20end%20in%20.gov.in%20%2F%20.nic.in%20(RTI%20fee%20is%20only%20%E2%82%B910).%0A3)%20Never%20install%20WhatsApp%20.apk%20files%20or%20share%20OTP%20%2F%20screen.%0A4)%20Next%20time%20we%20meet%20in%20person%2C%20let%E2%80%99s%20pick%20our%20secret%20Family%20Safe-Word%20against%20AI%20voice-clone%20calls!%0A5)%20Save%201930%20in%20speed-dial%20%26%20report%20on%20cybercrime.gov.in.%0A%0A%E0%A4%86%E0%A4%87%E0%A4%8F%20%E0%A4%AE%E0%A4%BF%E0%A4%B2%E0%A4%95%E0%A4%B0%20%E0%A4%98%E0%A4%B0%20%E0%A4%AE%E0%A5%87%E0%A4%82%20%E0%A4%AF%E0%A4%B9%20%E0%A4%86%E0%A4%B8%E0%A4%BE%E0%A4%A8%20%E0%A4%A8%E0%A4%BF%E0%A4%AF%E0%A4%AE%20%E0%A4%85%E0%A4%AA%E0%A4%A8%E0%A4%BE%E0%A4%8F%E0%A4%82%20%E0%A4%94%E0%A4%B0%20%E0%A4%91%E0%A4%A8%E0%A4%B2%E0%A4%BE%E0%A4%87%E0%A4%A8%20%E0%A4%B8%E0%A5%81%E0%A4%B0%E0%A4%95%E0%A5%8D%E0%A4%B7%E0%A4%BF%E0%A4%A4%20%E0%A4%B0%E0%A4%B9%E0%A5%87%E0%A4%82%E0%A5%A4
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