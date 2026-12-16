const cachePrefix = `moneytory-ledger:${self.registration.scope}:`
// Bump this version whenever offline.html changes.
const cacheName = `${cachePrefix}offline-v1`
const offlinePage = new URL('offline.html', self.registration.scope).href

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(cacheName).then((cache) =>
      cache.add(new Request(offlinePage, { cache: 'reload', credentials: 'omit' })),
    ),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys()
      const oldKeys = keys.filter((key) => key.startsWith(cachePrefix) && key !== cacheName)
      await Promise.all(oldKeys.map((key) => caches.delete(key)))
      await self.clients.claim()
    })(),
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (
    request.method !== 'GET' ||
    request.mode !== 'navigate' ||
    request.destination !== 'document' ||
    new URL(request.url).origin !== self.location.origin
  ) {
    return
  }

  event.respondWith(
    fetch(request).catch(async () => {
      const fallback = await caches.match(offlinePage, { cacheName })
      return fallback ?? Response.error()
    }),
  )
})
