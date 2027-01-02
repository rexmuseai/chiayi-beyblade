const CACHE = 'beyblade-v54';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png', './icons/beyblade.png', './icons/cart.png', './icons/gavel.png', './icons/swords.png', './icons/trophy.png', './icons/medal.png', './icons/clash.webp', './icons/clash-anim.webp', './icons/logo-badge.png', './icons/favicon.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  // 賽事資料永遠抓最新，不用快取
  if (url.pathname.endsWith('events.json') || url.pathname.endsWith('battles.json') || url.pathname.endsWith('stats.json')) {
    e.respondWith(fetch(e.request, { cache: 'no-store' }));
    return;
  }
  // 其他檔案：先網路、失敗用快取（離線也能開）
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
