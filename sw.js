// Service worker Pangkatku: dibuat oleh _src/build.py dari _src/sw.template.js
const VERSI = 'c1430d13ba';
const CACHE = 'pangkatku-' + VERSI;
const INTI = ["./", "assets/css/style.css?v=b1ffd8b304", "assets/img/favicon.svg", "manifest.webmanifest", "assets/js/angka.js?v=e39c6fe309", "assets/js/data.js?v=af5467aca8", "assets/js/hitung.js?v=cd3f6cea0c", "assets/js/skp.js?v=41d4b209b5", "assets/js/soal.js?v=5ff049c2f9", "assets/js/uji.js?v=f253f8d045", "assets/js/kinerja.js?v=bc04327e4d", "assets/js/berkas-data.js?v=1a0f25172a", "assets/js/berkas.js?v=6584cac8fb", "assets/js/pohon.js?v=82062d0875", "assets/js/kalender.js?v=71f2c36a79", "assets/js/predikat.js?v=a0ceaab232", "assets/js/app.js?v=e99783388b", "assets/fonts/archivo-latin-400-normal.woff2", "assets/fonts/archivo-latin-600-normal.woff2", "assets/fonts/archivo-narrow-latin-600-normal.woff2", "assets/fonts/archivo-narrow-latin-700-normal.woff2"];
const lingkup = new URL(self.registration.scope);

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(INTI.map((u) => new URL(u, lingkup).href))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('pangkatku-') && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== lingkup.origin || !url.pathname.startsWith(lingkup.pathname)) return;
  // halaman: jaringan dulu, simpanan bila luring
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then((res) => {
      if (res.ok) { const salin = res.clone(); caches.open(CACHE).then((c) => c.put(req, salin)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || caches.match(new URL('./', lingkup).href))));
    return;
  }
  // aset berversi: simpanan dulu, lalu jaringan
  e.respondWith(caches.match(req).then((ada) => ada || fetch(req).then((res) => {
    if (res.ok && res.status === 200 && res.type === 'basic') { const salin = res.clone(); caches.open(CACHE).then((c) => c.put(req, salin)); }
    return res;
  })));
});
