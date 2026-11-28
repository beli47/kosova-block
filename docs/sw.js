// Macht das Spiel offline spielbar. Erste Version aus dem Netz, danach aus dem Speicher des Handys;
// im Hintergrund wird nachgeladen, sodass Updates beim nächsten Start da sind.
const VERSION = 'kosova-blocks-20261128162238';
const DATEIEN = ['./', 'index.html', 'game.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(DATEIEN)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((namen) => Promise.all(namen.filter((n) => n !== VERSION).map((n) => caches.delete(n)))).then(() => self.clients.claim()),
  );
});
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(
    caches.open(VERSION).then(async (cache) => {
      const treffer = await cache.match(e.request, { ignoreSearch: true });
      const netz = fetch(e.request)
        .then((r) => {
          if (r && r.ok) cache.put(e.request, r.clone());
          return r;
        })
        .catch(() => treffer);
      return treffer || netz;
    }),
  );
});
