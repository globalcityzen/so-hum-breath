// Keeps the page usable without a connection. Online, the newest version always wins.
const CACHE = 'so-hum-3', CORE = ['./', 'manifest.webmanifest', 'icon.png', 'voice.json'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('so-hum-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), ours = u.href.startsWith(self.registration.scope), font = /^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (e.request.method !== 'GET' || !(ours || font)) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    try { const r = await fetch(e.request); if (r.ok || r.type === 'opaque') e.waitUntil(c.put(e.request, r.clone())); return r; }
    catch { return await c.match(e.request, { ignoreSearch: ours }) || (e.request.mode === 'navigate' && await c.match('./')) || Response.error(); }
  })());
});
