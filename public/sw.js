// Red primero con respaldo en caché, para poder jugar sin conexión.
const CACHE = 'hornada-v2'

self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()))

self.addEventListener('fetch', (e) => {
  const { request } = e
  const url = new URL(request.url)
  // Las respuestas de la API son personales: nunca se guardan en caché.
  if (request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return
  e.respondWith(
    fetch(request)
      .then((respuesta) => {
        const copia = respuesta.clone()
        if (respuesta.ok) caches.open(CACHE).then((c) => c.put(request, copia))
        return respuesta
      })
      .catch(async () => (await caches.match(request)) ?? (await caches.match('/'))),
  )
})
