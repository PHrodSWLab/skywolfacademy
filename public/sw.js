const CACHE_NAME = 'skywolf-static-v15';
const CORE_ASSETS = [
  './',
  './index.html',
  './encyclopedia.html',
  './repertoire.html',
  './intonation.html',
  './dulcimer.html',
  './sheng.html',
  './kalimba.html',
  './ethereal-drum.html',
  './paigu.html',
  './tin-whistle.html',
  './chord-strike.html',
  './stem.html',
  './economy.html',
  './party.html',
  './manifest.webmanifest',
  './llms.txt',
  './og-cover.jpg',
  './img/hall-encyclopedia.jpg',
  './img/hall-repertoire.jpg',
  './img/hall-intonation.jpg',
  './img/inst-dulcimer.jpg',
  './img/inst-sheng.jpg',
  './img/inst-kalimba.jpg',
  './img/inst-ethereal-drum.jpg',
  './img/inst-paigu.jpg',
  './img/inst-tin-whistle.jpg',
  './img/game-chord-strike.jpg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req))
  );
});
