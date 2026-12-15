/* SHELIL GROUP service worker.
 * Purpose: make every browser pick up a new deploy the moment it opens the site.
 * Strategy: network-first with forced revalidation. The cache is only an offline fallback,
 * so a stale file can never be served while the network is available.
 * Bump CACHE_VERSION on every deploy that changes cached files.
 */
const CACHE_VERSION = 'shelil-v3-2026-12-16'
const PRECACHE = ['/', '/manifest.webmanifest']

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    try {
      const cache = await caches.open(CACHE_VERSION)
      await cache.addAll(PRECACHE)
    } catch (_) { /* offline install: the fetch handler fills the cache later */ }
    await self.skipWaiting()
  })())
})

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys()
    await Promise.all(keys.filter((k) => k !== CACHE_VERSION).map((k) => caches.delete(k)))
    await self.clients.claim()
  })())
})

self.addEventListener('message', (event) => {
  if (event.data === 'skip-waiting') self.skipWaiting()
})

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  if (url.origin !== self.location.origin) return
  event.respondWith((async () => {
    try {
      // 'no-cache' forces a revalidation, so a long HTTP cache cannot pin an old logo.
      const fresh = await fetch(req, { cache: 'no-cache' })
      if (fresh && fresh.ok) {
        const cache = await caches.open(CACHE_VERSION)
        cache.put(req, fresh.clone()).catch(() => {})
      }
      return fresh
    } catch (err) {
      const cached = await caches.match(req)
      if (cached) return cached
      throw err
    }
  })())
})
