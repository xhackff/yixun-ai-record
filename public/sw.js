/* 一寻爱记录 Service Worker：缓存应用外壳与静态资源，离线可打开基础界面。 */
const CACHE_NAME = 'yixun-ai-record-shell-v3';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
];
const CACHEABLE_CDN_HOSTS = ['lf-miaoda-static.feishucdn.com'];
const STATIC_ASSET_RE = /\.(?:js|css|png|jpg|jpeg|webp|svg|woff2?|ttf|json|webmanifest)(?:[?#]|$)/i;

function isCacheableStatic(request, url) {
  if (request.destination === 'document') return false;
  if (url.pathname.endsWith('/sw.js')) return false;
  if (url.origin === self.location.origin) return STATIC_ASSET_RE.test(url.pathname) || request.destination === 'manifest';
  return CACHEABLE_CDN_HOSTS.includes(url.host) && STATIC_ASSET_RE.test(url.pathname);
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // 页面导航：网络优先，离线回退到缓存的外壳。
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put('./index.html', copy));
          return response;
        })
        .catch(() => caches.match('./index.html')),
    );
    return;
  }

  // 带哈希的静态资源与 PWA 图标：缓存优先；首次访问后离线可恢复界面。
  if (isCacheableStatic(request, url)) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request)
          .then((response) => {
            if (response.ok || response.type === 'opaque') {
              const copy = response.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
            }
            return response;
          })
          .catch(() => cached);
      }),
    );
  }
});
