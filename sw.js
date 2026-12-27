// Opens from the phone's own copy, then refreshes that copy when there is internet.
const NAME = 'moi-dengi-1';
const FILES = ['./', 'manifest.webmanifest', 'golos-cyr.woff2', 'golos-lat.woff2', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith('moi-dengi-') && k !== NAME).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const key = e.request.mode === 'navigate' ? './' : e.request;
  const fresh = caches.open(NAME).then(c => fetch(e.request, {cache: 'no-cache'}).then(r => { if (r.ok) return c.put(key, r.clone()).then(() => r); return r; }));
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(caches.match(key).then(hit => hit || fresh));
});
