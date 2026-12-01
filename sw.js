const CACHE = 'control-asistencia-v1';
const BASE = ['./', 'index.html', 'manifest.webmanifest', 'icono.svg', 'icono-192.png', 'icono-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(claves => Promise.all(claves.filter(c => c !== CACHE).map(c => caches.delete(c))))
      .then(() => self.clients.claim())
  );
});

// Sirve lo cacheado al instante y lo actualiza en segundo plano: una versión nueva se ve en la apertura siguiente.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.open(CACHE).then(async cache => {
      const guardado = await cache.match(e.request, { ignoreSearch: true });
      const red = fetch(e.request).then(r => {
        if (r.ok) cache.put(e.request, r.clone());
        return r;
      });
      return guardado || red.catch(() => cache.match('index.html'));
    })
  );
});
