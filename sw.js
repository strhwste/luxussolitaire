// Offline-Betrieb: Alle Dateien werden bei der Installation komplett gespeichert.
// Die Kennung ist die Prüfsumme der Dateien (`npm run stamp` nach jeder Änderung),
// dadurch lädt jede neue Version einmal vollständig neu und mischt sich nie mit der alten.
const CACHE = 'luxussolitaire-5fd910922444';
const FILES = [
  './', 'index.html', 'manifest.webmanifest', 'css/style.css',
  'js/main.js', 'js/logic.js', 'js/store.js', 'js/themes.js', 'js/effects.js', 'js/travel.js', 'js/travel-2.js', 'js/travel-art.js',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-180.png',
  'img/australia-klein.webp', 'img/australia.webp', 'img/bavaria-klein.webp', 'img/bavaria.webp',
  'img/blossom-klein.webp', 'img/blossom.webp', 'img/china-klein.webp', 'img/china.webp',
  'img/namibia-klein.webp', 'img/namibia.webp', 'img/night-klein.webp', 'img/night.webp',
  'img/sea-klein.webp', 'img/sea.webp', 'img/southafrica-klein.webp', 'img/southafrica.webp',
  'img/thailand-klein.webp', 'img/thailand.webp', 'img/usa-klein.webp', 'img/usa.webp',
  'img/laos.webp', 'img/laos-klein.webp', 'img/indonesia.webp', 'img/indonesia-klein.webp',
  'img/malaysia.webp', 'img/malaysia-klein.webp', 'img/spain.webp', 'img/spain-klein.webp',
  'img/italy.webp', 'img/italy-klein.webp', 'img/france.webp', 'img/france-klein.webp',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('luxussolitaire-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const key = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith(caches.open(CACHE).then((c) => c.match(key, { ignoreSearch: true })).then((r) => r || fetch(e.request)));
});
