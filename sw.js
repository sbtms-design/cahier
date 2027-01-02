const CACHE = 'appli-ile-84';
const FILES = [
 "./",
 "css/app.css",
 "css/clairiere.jpg",
 "css/ile.jpg",
 "css/jeux.css",
 "favicon.png",
 "fonts/4739a03e5d47.woff2",
 "fonts/97a8d656ca6d.woff2",
 "fonts/d19131c6a2fb.woff2",
 "fonts/eb90147d50ae.woff2",
 "fonts/fonts.css",
 "icons/icon-180.png",
 "icons/icon-192.png",
 "icons/icon-512.png",
 "icons/maskable-512.png",
 "index.html",
 "js/anglais.js",
 "js/anglais2.js",
 "js/app.js",
 "js/arts.js",
 "js/avatar.js",
 "js/clairiere/grandstander.woff2",
 "js/clairiere/index.html",
 "js/clairiere/jeu.out.js",
 "js/clairiere/nunito.woff2",
 "js/clairiere/style.css",
 "js/complements.js",
 "js/core.js",
 "js/culture.js",
 "js/emc.js",
 "js/eps.js",
 "js/francais.js",
 "js/francais2.js",
 "js/francais3.js",
 "js/geo-cartes.js",
 "js/geo2.js",
 "js/geographie.js",
 "js/hall.js",
 "js/histoire.js",
 "js/hotel.js",
 "js/hotel3d.js",
 "js/house.js",
 "js/ile/grandstander.woff2",
 "js/ile/index.html",
 "js/ile/jeu.js",
 "js/ile/kalam-400.woff2",
 "js/ile/kalam-700.woff2",
 "js/ile/nunito.woff2",
 "js/ile/polices.css",
 "js/ile/style.css",
 "js/ile/voix/CREDITS.txt",
 "js/ile/voix/liste.json",
 "js/lien-lit.js",
 "js/lien-qr.js",
 "js/lien.js",
 "js/maths-fm.js",
 "js/maths-gpa.js",
 "js/maths-nc.js",
 "js/maths.js",
 "js/maths2.js",
 "js/matieres.js",
 "js/musique.js",
 "js/programme.js",
 "js/sciences.js",
 "js/specialites.js",
 "js/specialites2.js",
 "js/zoo.js",
 "manifest.webmanifest"
];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE && k !== 'voix').map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // voix enregistrées : le nom du fichier change avec son contenu, donc le cache suffit
  if (/\/voix\/[0-9a-f]+\.bin$/.test(req.url)) {
    e.respondWith(caches.open('voix').then((c) => c.match(req).then((r) => r || fetch(req).then((res) => {
      if (res.ok) c.put(req, res.clone());
      return res;
    }))));
    return;
  }
  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || caches.match('./')))
  );
});
