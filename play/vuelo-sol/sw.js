// Macht das Spiel installierbar und nach dem ersten Laden auch ohne Internet spielbar (alles einmal Gesehene bleibt gespeichert)
const V = 'vuelosol-4';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith('vuelosol-') && n !== V).map((n) => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const big = /\/(data|models|vendor|icons|music)\//.test(u.pathname);
  e.respondWith(caches.open(V).then(async (c) => {
    const old = await c.match(e.request, { ignoreSearch: true }); if (big && old) return old;
    try { const r = await fetch(e.request); if (r.ok) c.put(u.origin + u.pathname, r.clone()); return r; } catch (err) { if (old) return old; throw err; }
  }));
});
