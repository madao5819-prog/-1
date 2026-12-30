// オフラインでも遊べるようにするための Service Worker。
// ネットにつながるときは最新版を取りに行き（取れたら保存し直す）、
// つながらない・遅いときは保存しておいた版を使う。
const CACHE = 'beer-dodge-test-v1';
const FILES = [
  './',
  './index.html',
  './face.jpg',
  './view3d.js',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png',
  './manifest.webmanifest',
];
const NETWORK_TIMEOUT = 3000;

// 保存場所（caches）は、同じサイトの仲間内版・体験版・製品版で共有されている。
// ほかの版の保存を消さないよう、自分の古いバージョン（名前が同じで v の番号だけ違うもの）だけを選ぶ
const BASE = CACHE.replace(/v\d+$/, '');
const isMyOld = k => k !== CACHE && k.startsWith(BASE) && /^v\d+$/.test(k.slice(BASE.length));

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(isMyOld).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    // no-cache：ブラウザが覚えている古い版で済ませず、更新がないか毎回たしかめる
    const fromNetwork = fetch(req, { cache: 'no-cache' }).then(res => {
      if (res.ok) cache.put(req, res.clone());
      return res;
    });
    fromNetwork.catch(() => {});
    event.waitUntil(fromNetwork.catch(() => {}));
    const timeout = new Promise(resolve => setTimeout(resolve, NETWORK_TIMEOUT));
    try {
      const res = await Promise.race([fromNetwork, timeout]);
      if (res) return res;
    } catch (_) {
      // オフラインなど
    }
    const cached = await cache.match(req, { ignoreSearch: true })
      || (req.mode === 'navigate' && await cache.match('./index.html'));
    return cached || fromNetwork;
  })());
});
