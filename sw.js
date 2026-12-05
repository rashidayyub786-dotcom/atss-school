/* ATSS Smart Trip Manager – offline helper.
   Keeps the app and its tools available without internet.
   Student data from Supabase is NEVER stored here. */
const CACHE = 'atss-app-v2';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (/\.supabase\.(co|in)$/.test(url.hostname)) return;          // live data: always network
  const own = url.origin === self.location.origin;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (own) {                                                       // app page: newest when online
      try { const r = await fetch(req); if (r.ok) cache.put(req, r.clone()); return r; }
      catch { const m = await cache.match(req, { ignoreSearch: true }); if (m) return m; throw new Error('offline'); }
    }
    const m = await cache.match(req);                                // libraries & fonts: saved copy
    if (m) return m;
    const r = await fetch(req);
    if (r.ok || r.type === 'opaque') cache.put(req, r.clone());
    return r;
  })());
});
