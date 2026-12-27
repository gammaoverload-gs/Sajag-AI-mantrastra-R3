import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

function groqProxyPlugin(env) {
  const apiKey =
    env.GROQ_API_KEY ||
    process.env.GROQ_API_KEY ||
    env.VITE_GROQ_API_KEY ||
    process.env.VITE_GROQ_API_KEY

  return {
    name: 'trapops-groq-proxy',
    configureServer(server) {
      server.middlewares.use('/api/groq-chat', async (req, res) => {
        if (req.method === 'OPTIONS') {
          res.statusCode = 204
          res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
          res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
          res.end()
          return
        }

        if (req.method !== 'POST') {
          res.statusCode = 405
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ error: 'Method not allowed' }))
          return
        }

        if (!apiKey) {
          res.statusCode = 503
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ error: 'GROQ_API_KEY is not configured' }))
          return
        }

        try {
          const chunks = []
          for await (const chunk of req) chunks.push(chunk)
          const buffer = Buffer.concat(chunks)
          if (buffer.byteLength > 32 * 1024) {
            res.statusCode = 413
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ error: 'Request payload exceeds 32KB limit' }))
            return
          }
          const body = buffer.toString('utf8')

          const upstream = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${apiKey}`,
            },
            body,
          })

          const text = await upstream.text()
          res.statusCode = upstream.status
          res.setHeader('Content-Type', 'application/json')
          res.end(text)
        } catch (err) {
          res.statusCode = 502
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ error: err.message || 'Groq proxy error' }))
        }
      })
    },
  }
}

function sajagDevApiPlugin() {
  let telemetry = {
    totalSessions: 124,
    sumCyberIq: 124 * 112,
    totalXp: 18450,
    completedMissions: 312,
    weakSpots: { fear: 48, greed: 61, urgency: 74, authority: 39 },
    scamTypes: {
      'UPI Collect / KYC': 86,
      'Digital Arrest Call': 64,
      'WhatsApp .APK Malware': 52,
      'Fake ITR Refund': 43,
    },
    updatedAt: new Date().toISOString(),
  }
  let scamWave = {
    active: false,
    label: 'Fake Electricity KYC + UPI Collect Surge',
    headline: 'No active simulated scam wave.',
    affectedPillars: ['upi_kyc', 'apk_malware', 'digital_arrest'],
    triggeredAt: null,
  }

  return {
    name: 'sajag-dev-api',
    configureServer(server) {
      const sendJson = (res, status, data) => {
        res.statusCode = status
        res.setHeader('Content-Type', 'application/json')
        res.end(JSON.stringify(data))
      }

      server.middlewares.use('/api/health/ecosystem', (req, res) => {
        if (req.method !== 'GET') return sendJson(res, 405, { error: 'Method not allowed' })
        const services = [
          'sajag-ai',
          'trapsops-mantrastra-r3',
          'sajag-upi',
          'sajag-apk',
          'sajag-xray',
          'sajag-portal',
          'sajag-rescue',
          'sajag-family',
          'sajag-radar',
        ].map((name) => ({
          id: name,
          name,
          url: `https://${name}.kushagrasharmaksmk.workers.dev`,
          online: true,
          status: 200,
          latencyMs: 12,
        }))
        sendJson(res, 200, {
          onlineCount: 9,
          totalCount: 9,
          avgLatencyMs: 12,
          checkedAt: new Date().toISOString(),
          services,
        })
      })

      server.middlewares.use('/api/telemetry/summary', (req, res) => {
        if (req.method !== 'GET') return sendJson(res, 405, { error: 'Method not allowed' })
        const topTrendingScams = Object.entries(telemetry.scamTypes)
          .map(([category, count]) => ({ category, count }))
          .sort((a, b) => b.count - a.count)
        sendJson(res, 200, {
          totalSessions: telemetry.totalSessions,
          avgCyberIq: Math.round(telemetry.sumCyberIq / Math.max(1, telemetry.totalSessions)),
          totalXp: telemetry.totalXp,
          completedMissions: telemetry.completedMissions,
          weakSpots: telemetry.weakSpots,
          topTrendingScams,
          storage: 'memory',
          updatedAt: telemetry.updatedAt,
        })
      })

      server.middlewares.use('/api/telemetry/sync', async (req, res) => {
        if (req.method !== 'POST') return sendJson(res, 405, { error: 'Method not allowed' })
        const chunks = []
        for await (const chunk of req) chunks.push(chunk)
        try {
          const body = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')
          telemetry.totalSessions += 1
          telemetry.sumCyberIq += Math.min(1000, Math.max(0, Number(body.cyberIq) || 100))
          telemetry.totalXp += Math.min(2000, Math.max(0, Number(body.xpDelta) || 0))
          if (body.completedMission) telemetry.completedMissions += 1
          telemetry.updatedAt = new Date().toISOString()
        } catch {
          // ignore invalid dev payload
        }
        sendJson(res, 200, { ok: true, storage: 'memory' })
      })

      server.middlewares.use('/api/demo/scam-wave', async (req, res) => {
        if (req.method === 'GET') return sendJson(res, 200, { ...scamWave, storage: 'memory' })
        if (req.method !== 'POST') return sendJson(res, 405, { error: 'Method not allowed' })
        const chunks = []
        for await (const chunk of req) chunks.push(chunk)
        let body = {}
        try {
          const text = Buffer.concat(chunks).toString('utf8')
          if (text) body = JSON.parse(text)
        } catch {
          body = {}
        }
        const active = typeof body.active === 'boolean' ? body.active : !scamWave.active
        scamWave = {
          ...scamWave,
          active,
          headline: active
            ? `LIVE ALERT: ${scamWave.label} — heightened phishing & UPI collect activity simulated across India.`
            : 'No active simulated scam wave.',
          triggeredAt: active ? new Date().toISOString() : null,
        }
        sendJson(res, 200, { ...scamWave, storage: 'memory' })
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [react(), tailwindcss(), groqProxyPlugin(env), sajagDevApiPlugin()],
    build: {
      rolldownOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules')) {
              if (id.includes('lucide-react')) return 'vendor-icons'
              if (id.includes('@supabase')) return 'vendor-supabase'
              if (id.includes('react')) return 'vendor-react'
              return 'vendor-misc'
            }
            if (id.includes('/src/lib/locales/')) {
              return 'sajag-locales'
            }
            if (id.includes('/src/components/labs/') || id.includes('/src/components/')) {
              return 'sajag-labs'
            }
            if (id.includes('/src/sites/')) {
              return 'sajag-sites'
            }
            return undefined
          },
        },
      },
    },
  }
})
