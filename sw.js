// Service worker Pangkatku: dibuat oleh _src/build.py dari _src/sw.template.js
const VERSI = '1864dd38f1';
const CACHE = 'pangkatku-' + VERSI;
const INTI = ["./", "assets/css/style.css?v=1de71aca77", "assets/img/favicon.svg", "manifest.webmanifest", "assets/js/angka.js?v=e39c6fe309", "assets/js/data.js?v=af5467aca8", "assets/js/hitung.js?v=cd3f6cea0c", "assets/js/skp.js?v=61125f4499", "assets/js/soal.js?v=5ff049c2f9", "assets/js/uji.js?v=f253f8d045", "assets/js/kinerja.js?v=b31e395cfc", "assets/js/berkas-data.js?v=69bb039dba", "assets/js/berkas.js?v=37300f58a9", "assets/js/pohon.js?v=7e20b9015d", "assets/js/kalender.js?v=71f2c36a79", "assets/js/predikat.js?v=a0ceaab232", "assets/js/app.js?v=70c0d03ca1", "assets/fonts/archivo-latin-400-normal.woff2", "assets/fonts/archivo-latin-600-normal.woff2", "assets/fonts/archivo-narrow-latin-600-normal.woff2", "assets/fonts/archivo-narrow-latin-700-normal.woff2"];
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
