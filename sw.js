// Speichert die App fürs Offline-Nutzen auf dem iPad
const CACHE = 'gluehwein-v7';
const DATEIEN = ['./', 'index.html', 'monitor-karte.html', 'manifest.json', 'icon.png', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(DATEIEN)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Erst aus dem Netz (damit Änderungen ankommen), sonst aus dem Speicher.
// Schriften von Google werden beim ersten Laden mitgespeichert.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const eigen = new URL(e.request.url).origin === self.location.origin;
  e.respondWith(
    (eigen ? fetch(e.request.url, { cache: 'no-store' }) : fetch(e.request))
      .then(antwort => {
        const kopie = antwort.clone();
        caches.open(CACHE).then(c => c.put(e.request, kopie));
        return antwort;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
