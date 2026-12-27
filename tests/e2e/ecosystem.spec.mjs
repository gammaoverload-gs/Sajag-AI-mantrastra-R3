import { test, expect } from '@playwright/test'

const BASE_OVERRIDE = process.env.E2E_BASE_URL || ''

const SITES = [
  { id: 'mother', url: BASE_OVERRIDE ? `${BASE_OVERRIDE}/?site=mother` : 'https://sajag-ai.kushagrasharmaksmk.workers.dev' },
  { id: 'trapops', url: BASE_OVERRIDE ? `${BASE_OVERRIDE}/?site=trapops` : 'https://trapsops-mantrastra-r3.kushagrasharmaksmk.workers.dev' },
  { id: 'upi', url: BASE_OVERRIDE ? `${BASE_OVERRIDE}/?site=upi` : 'https://sajag-upi.kushagrasharmaksmk.workers.dev' },
  { id: 'apk', url: BASE_OVERRIDE ? `${BASE_OVERRIDE}/?site=apk` : 'https://sajag-apk.kushagrasharmaksmk.workers.dev' },
  { id: 'xray', url: BASE_OVERRIDE ? `${BASE_OVERRIDE}/?site=xray` : 'https://sajag-xray.kushagrasharmaksmk.workers.dev' },
  { id: 'portal', url: BASE_OVERRIDE ? `${BASE_OVERRIDE}/?site=portal` : 'https://sajag-portal.kushagrasharmaksmk.workers.dev' },
  { id: 'emergency', url: BASE_OVERRIDE ? `${BASE_OVERRIDE}/?site=emergency` : 'https://sajag-rescue.kushagrasharmaksmk.workers.dev' },
  { id: 'family', url: BASE_OVERRIDE ? `${BASE_OVERRIDE}/?site=family` : 'https://sajag-family.kushagrasharmaksmk.workers.dev' },
  { id: 'radar', url: BASE_OVERRIDE ? `${BASE_OVERRIDE}/?site=radar` : 'https://sajag-radar.kushagrasharmaksmk.workers.dev' },
]

for (const site of SITES) {
  test(`Site "${site.id}" loads HTTP 200 with zero errors, broken images, or mobile overflow`, async ({ page }) => {
    const consoleErrors = []
    const failedRequests = []

    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text())
    })
    page.on('requestfailed', (req) => {
      failedRequests.push(`${req.method()} ${req.url()} — ${req.failure()?.errorText || 'failed'}`)
    })

    await page.setViewportSize({ width: 390, height: 844 })
    const response = await page.goto(site.url, { waitUntil: 'networkidle' })
    expect(response?.status()).toBe(200)

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)
    expect(overflow, `Horizontal overflow detected on ${site.id} at 390px`).toBe(true)

    const brokenImages = await page.evaluate(() =>
      Array.from(document.querySelectorAll('img'))
        .filter((img) => !img.complete || img.naturalWidth === 0)
        .map((img) => img.src),
    )
    expect(brokenImages).toEqual([])
    expect(consoleErrors).toEqual([])
    expect(failedRequests).toEqual([])
  })
}

test('TrapOps: home loads, About modal shows Team Carhater, and 1 game step completes', async ({ page }) => {
  const url = SITES.find((s) => s.id === 'trapops').url
  await page.goto(url, { waitUntil: 'networkidle' })
  await expect(page.getByText('TRAPOPS', { exact: true }).first()).toBeVisible()

  await page.getByRole('button', { name: 'About' }).click()
  await expect(page.getByText('Carhater')).toBeVisible()
  await page.getByRole('button', { name: 'Close' }).click()

  await page.locator('[data-player="shopkeeper"]').click()
  await page.getByRole('button', { name: /Skip|Continue/i }).click()
  await expect(page.getByText(/MAKE YOUR DECISION/i)).toBeVisible()
})

test('Sub-sites: drills start and automation tools render valid output', async ({ page }) => {
  // UPI Shield
  await page.goto(SITES.find((s) => s.id === 'upi').url, { waitUntil: 'networkidle' })
  await page.getByRole('tab', { name: /Live Automation Tool/i }).click()
  await expect(page.getByText(/Risk:/i)).toBeVisible()
  await page.getByRole('tab', { name: /60s Rapid Drill/i }).click()
  await page.getByRole('button', { name: /Start 60s Blitz/i }).click()
  await expect(page.getByRole('button', { name: /Fake Collect Trap/i })).toBeVisible()

  // APK Guard
  await page.goto(SITES.find((s) => s.id === 'apk').url, { waitUntil: 'networkidle' })
  await page.getByRole('tab', { name: /Live Automation Tool/i }).click()
  await expect(page.getByText(/Danger Score:/i)).toBeVisible()

  // Scam X-Ray
  await page.goto(SITES.find((s) => s.id === 'xray').url, { waitUntil: 'networkidle' })
  await page.getByRole('button', { name: /Fake ITR Refund/i }).click()
  await page.getByRole('button', { name: /Run Forensic X-Ray/i }).click()
  await expect(page.getByText(/Forensic X-Ray Report/i)).toBeVisible()

  // Bharat Verify
  await page.goto(SITES.find((s) => s.id === 'portal').url, { waitUntil: 'networkidle' })
  await page.getByRole('tab', { name: /DLT Header/i }).click()
  await expect(page.getByText(/REGISTERED DLT/i)).toBeVisible()

  // 1930 Rescue
  await page.goto(SITES.find((s) => s.id === 'emergency').url, { waitUntil: 'networkidle' })
  await page.getByRole('tab', { name: /Live Automation Tool/i }).click()
  await expect(page.getByText(/Bank Fraud Freeze Email/i)).toBeVisible()
})

test('MotherSite: civic tabs switch, .gov.in links present, PWA assets 200, regional scripts & Guest lock clean', async ({ page }) => {
  const motherUrl = SITES.find((s) => s.id === 'mother').url
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(motherUrl, { waitUntil: 'networkidle' })

  // Verify PWA manifest and PNG raster icons return HTTP 200
  for (const asset of ['/manifest.json', '/pwa-192.png', '/pwa-512.png']) {
    const res = await page.request.get(`${motherUrl}${asset}`)
    expect(res.status(), `Expected ${asset} to return 200`).toBe(200)
  }

  // Verify all 4 civic tabs switch cleanly & official .gov.in links exist on Help tab
  await page.locator('#portal-tab-apps').click()
  await expect(page.getByText(/SAJAG AI Website Directory/i)).toBeVisible()
  await page.locator('#portal-tab-help').click()
  await expect(page.locator('a[href*="cybercrime.gov.in"]')).toBeVisible()
  await page.locator('#portal-tab-contact').click()
  await expect(page.getByText(/Team Carhater/i).first()).toBeVisible()
  await page.locator('#portal-tab-home').click()

  // Language switching (Tamil, Hindi, Bengali) keeps zero horizontal overflow at 390px
  const langSelect = page.getByRole('combobox').first()
  for (const code of ['ta', 'hi', 'bn']) {
    await langSelect.selectOption(code)
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)
    expect(overflow, `Overflow at 390px for language=${code}`).toBe(true)
  }
  await langSelect.selectOption('en')

  // Guest mode on UPI Adaptive Quiz starts cleanly at Round 1 with Rounds 2-4 locked
  const upiUrl = SITES.find((s) => s.id === 'upi').url
  await page.goto(upiUrl, { waitUntil: 'networkidle' })
  await page.getByRole('tab', { name: /Adaptive AI Quiz/i }).click()
  await expect(page.getByRole('button', { name: /^Round 1/i })).toBeEnabled()
  await expect(page.getByRole('button', { name: /^Round 2/i })).toBeDisabled()
  await expect(page.getByRole('button', { name: /^Round 3/i })).toBeDisabled()
  await expect(page.getByRole('button', { name: /^Round 4/i })).toBeDisabled()
})
