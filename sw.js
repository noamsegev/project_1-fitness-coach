// Service worker: a small helper the phone keeps running for this app.
// It saves a copy of the app's files so the app opens instantly and works offline.
// Strategy "network first": when online, always fetch the newest version from
// GitHub Pages (so updates show up right away); when offline, use the saved copy.
const CACHE = 'coach-v10';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'assets/body.jpg',
  'assets/icon-180.png', 'assets/icon-192.png', 'assets/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  // Only handle this app's own files. Calls to Garmin, Google or the AI go straight to the network.
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(
    // cache: 'no-cache' asks GitHub Pages "has this changed?" every time, instead of trusting the
    // browser's own 10-minute copy. That's what makes updates show up on the next open.
    fetch(e.request, { cache: 'no-cache' })
      .then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request).then(r => r || caches.match('index.html')))
  );
});
