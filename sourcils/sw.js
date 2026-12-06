// Mapping sourcils : fonctionne aussi hors connexion (le modèle de détection est gardé en mémoire après la 1re ouverture).
var CACHE = 'sourcils-v2';
var FILES = ['./', 'index.html', 'manifest.json', 'vision_bundle.mjs', 'face_landmarker.task',
  'wasm/vision_wasm_internal.js', 'wasm/vision_wasm_internal.wasm', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(function (m) {
    return m || fetch(e.request).then(function (r) {
      var copy = r.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, copy); }); return r;
    });
  }));
});
