// Zero-dependency multi-site Cloudflare Workers deployment script for SAJAG AI

import { spawnSync } from 'node:child_process'

const DOMAIN_SUFFIX = 'kushagrasharmaksmk.workers.dev'

const SITES = [
  { id: 'mother', workerName: 'sajag-ai' },
  { id: 'trapops', workerName: 'trapsops-mantrastra-r3' },
  { id: 'upi', workerName: 'sajag-upi' },
  { id: 'apk', workerName: 'sajag-apk' },
  { id: 'xray', workerName: 'sajag-xray' },
  { id: 'portal', workerName: 'sajag-portal' },
  { id: 'emergency', workerName: 'sajag-rescue' },
  { id: 'family', workerName: 'sajag-family' },
  { id: 'radar', workerName: 'sajag-radar' },
]

const target = (process.argv[2] || '').trim().toLowerCase()

if (!target) {
  console.error(
    `Usage: node scripts/deploy-sites.mjs <${SITES.map((s) => s.id).join('|')}|all>`,
  )
  process.exit(1)
}

const selected =
  target === 'all' ? SITES : SITES.filter((site) => site.id === target)

if (selected.length === 0) {
  console.error(`Unknown target "${target}". Valid targets: ${SITES.map((s) => s.id).join(', ')}, all`)
  process.exit(1)
}

const isWin = process.platform === 'win32'

function run(command, args, env) {
  const result = spawnSync(command, args, {
    stdio: 'inherit',
    shell: isWin,
    env,
  })
  if (result.status !== 0) {
    process.exit(result.status ?? 1)
  }
}

for (const site of selected) {
  console.log(`\n=== Building "${site.id}" for Worker "${site.workerName}" ===`)
  run('npm', ['run', 'build'], {
    ...process.env,
    VITE_SITE_MODE: site.id,
  })

  console.log(`=== Deploying "${site.workerName}" to Cloudflare Workers ===`)
  run('npx', ['wrangler', 'deploy', '--name', site.workerName], process.env)

  console.log(`LIVE URL: https://${site.workerName}.${DOMAIN_SUFFIX}`)
}
