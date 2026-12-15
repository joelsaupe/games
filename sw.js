// Service worker for the Sock Fort Games landing page only. Each game has its own worker in its own
// folder, so this one ignores every request outside the landing page and assets/.
// Network first: a newly pushed landing page shows up the next time it's opened, and the saved
// copy is used when there's no connection.
const V = 'site-v10';
const MINE = /^site-v\d+$/;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(['./', './assets/icon.svg', './manifest.webmanifest'])).catch(() => {}).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => MINE.test(k) && k !== V).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url), base = new URL(self.registration.scope);
  if (u.origin !== base.origin || !u.pathname.startsWith(base.pathname)) return;
  const path = u.pathname.slice(base.pathname.length);
  const page = path === '' || path === 'index.html';
  if (!page && !path.startsWith('assets/')) return; // game folders look after themselves
  e.respondWith((async () => {
    const c = await caches.open(V), key = page ? './' : r;
    try {
      // For the page, skip the browser's HTTP cache (GitHub Pages allows 10 minutes) and ask the server.
      const res = await fetch(page ? new Request(u.href, {cache: 'no-cache', credentials: 'same-origin'}) : r);
      if (res.ok) c.put(key, res.clone());
      return res;
    } catch (err) {
      return (await c.match(key, {ignoreSearch: true})) || Response.error();
    }
  })());
});
