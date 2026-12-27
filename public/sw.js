// SAJAG AI Service Worker — Safe Network-First shell caching
// Strictly bypasses /api/*, non-GET requests, and all cross-origin traffic.

const CACHE_NAME = 'sajag-ai-shell-v2'
const CORE_SHELL = [
  '/',
  '/index.html',
  '/manifest.json',
  '/sajag-icon.svg',
  '/pwa-192.png',
  '/pwa-512.png',
]

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        Promise.all(
          CORE_SHELL.map((asset) =>
            cache.add(asset).catch(() => undefined),
          ),
        ),
      )
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((staleKey) => caches.delete(staleKey)),
        ),
      )
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event

  // CRITICAL: Never intercept non-GET requests (e.g., POST /api/groq-chat)
  if (request.method !== 'GET') return

  let url
  try {
    url = new URL(request.url)
  } catch {
    return
  }

  // CRITICAL: Never intercept cross-origin requests (e.g., Supabase, fonts, CDNs)
  if (url.origin !== self.location.origin) return

  // CRITICAL: Never intercept API endpoints
  if (url.pathname.startsWith('/api/')) return

  event.respondWith(
    fetch(request)
      .then((networkResponse) => {
        if (networkResponse && networkResponse.ok && networkResponse.type === 'basic') {
          const clone = networkResponse.clone()
          caches
            .open(CACHE_NAME)
            .then((cache) => cache.put(request, clone))
            .catch(() => {})
        }
        return networkResponse
      })
      .catch(async () => {
        const cached = await caches.match(request)
        if (cached) return cached

        if (request.mode === 'navigate') {
          const fallback = (await caches.match('/index.html')) || (await caches.match('/'))
          if (fallback) return fallback
        }

        return new Response('Offline — resource not cached', {
          status: 503,
          headers: { 'Content-Type': 'text/plain; charset=utf-8' },
        })
      }),
  )
})
