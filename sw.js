/* PrinceA Studio : ouvrir l'appli même sans réseau.
   Réseau d'abord (on a toujours la dernière version en ligne), copie gardée dans le téléphone en secours.
   Firebase (connexion, données) n'est jamais touché ici : il a sa propre mémoire hors connexion. */
const CACHE = 'princea-v1';
const OK_HOSTS = ['www.gstatic.com', 'fonts.googleapis.com', 'fonts.gstatic.com'];
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  const own = u.origin === self.location.origin;
  if (!own && !(OK_HOSTS.includes(u.hostname) && (u.hostname !== 'www.gstatic.com' || u.pathname.startsWith('/firebasejs/')))) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    try {
      const res = await fetch(r);
      if (res && (res.ok || res.type === 'opaque')) c.put(r, res.clone()).catch(() => {});
      return res;
    } catch (err) {
      const hit = await c.match(r, {ignoreSearch: own && r.mode === 'navigate'});
      if (hit) return hit;
      if (r.mode === 'navigate') { const idx = await c.match('./') || await c.match('index.html'); if (idx) return idx; }
      throw err;
    }
  })());
});
