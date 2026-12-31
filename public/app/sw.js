/* Service worker of the app shell (lane n42-app). Scope: /app/ only.
   - The shell (this folder) is kept on the device so the app opens with no internet. It is answered from the device at once and refreshed
     in the background, so the next start has the newest shell. A new version of this file takes over at the next start, never in the middle of a game.
   - Game pages and their files (/n3d/...) are NEVER answered from here: a game frame is outside this scope and always asks the network,
     so nobody plays an old game after an update. Nothing is sent anywhere by this file. */
const V = 'nova-app-b4';
const SHELL = ['./', 'index.html', 'app.css?v=1', 'app.js?v=1', 'memory.js?v=1', 'friends.json?v=1', 'manifest.webmanifest', 'privacy.html', 'terms.html',
  'img/hero.webp', 'img/nova.webp', 'img/newnova.webp', 'img/rio.webp', 'img/nova-face.webp', 'img/newnova-face.webp', 'img/rio-face.webp', 'img/icon-192.png'];
const SCOPE = new URL('./', self.location).pathname;
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' }))))); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.indexOf('nova-app-') === 0 && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== self.location.origin || u.pathname.indexOf(SCOPE) !== 0) return; /* games, the database, everything else: straight to the network */
  const isHome = u.pathname === SCOPE || u.pathname === SCOPE + 'index.html', key = isHome ? new Request(SCOPE + 'index.html') : r; /* /app/, /app/?src=installed, /app/?account=1: one page */
  e.respondWith(caches.open(V).then(c => c.match(key).then(hit => {
    const net = fetch(r).then(res => { if (res && res.ok && res.type === 'basic') c.put(key, res.clone()); return res; });
    if (hit) { e.waitUntil(net.catch(() => { })); return hit; }
    return net.catch(() => r.mode === 'navigate' ? c.match(SCOPE + 'index.html') : Response.error());
  })));
});
