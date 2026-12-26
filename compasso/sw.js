// Offline copy for the installed app: serve from cache, refresh in the background.
const C = 'compasso-2';
self.addEventListener('install', () => self.skipWaiting()); self.addEventListener('activate', (e) => e.waitUntil(clients.claim()));
self.addEventListener('fetch', (e) => { const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/')) return; e.respondWith(caches.open(C).then(async (c) => { const hit = await c.match(e.request), net = fetch(e.request).then((r) => { if (r.ok) c.put(e.request, r.clone()); return r; }); if (hit) { net.catch(() => {}); return hit; } return net; })); });
