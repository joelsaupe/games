// Service worker: caches the game so it works offline.
// Bump the version on every change you ship, or installed copies keep the old files.
// It only deletes this game's own caches, so the other games on the site keep theirs.
const SLUG = 'peekaboo-pairs';
const V = SLUG + '-v1';
const MINE = new RegExp('^' + SLUG + '-v\\d+$');
const CORE = ['./', './index.html', './manifest.webmanifest', './voice/manifest.json',
  './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './icons/apple-touch-icon.png'];

// Also cache any recorded voice clips that voice/manifest.json lists, so the natural voice works offline.
// A missing or empty list is fine: the game falls back to the device's speech voice.
async function cacheClips(c){
  try {
    const m = await (await fetch('./voice/manifest.json', {cache: 'no-cache'})).json();
    if (m && Array.isArray(m.clips) && m.clips.length) await c.addAll(m.clips.map(id => `./voice/${id}.${m.ext || 'm4a'}`));
  } catch (e) {}
}
self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(CORE).then(() => cacheClips(c))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => MINE.test(k) && k !== V).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// Serve from the cache right away, and refresh the cache from the network in the background.
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  const font = u.host === 'fonts.googleapis.com' || u.host === 'fonts.gstatic.com';
  if (u.origin !== location.origin && !font) return;
  e.respondWith(caches.open(V).then(async c => {
    const hit = await c.match(r, {ignoreSearch: true});
    const net = fetch(r).then(res => {
      if (res && (res.ok || res.type === 'opaque')) c.put(r, res.clone());
      return res;
    }).catch(() => null);
    if (hit) { e.waitUntil(net); return hit; }
    const res = await net;
    if (res) return res;
    if (r.mode === 'navigate') return (await c.match('./index.html')) || Response.error();
    return Response.error();
  }));
});
