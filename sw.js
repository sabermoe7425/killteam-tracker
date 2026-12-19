/* ============================================================================
   KILL TEAM TACTICAL TRACKER v6.71 - Offline PWA Service Worker (sw.js)
   네트워크 우선(JS/HTML 최신 반영) + 오프라인 폴백 지원 (GitHub Pages & PWABuilder TWA 호환)
   ============================================================================ */
const CACHE_NAME = 'kt-tracker-v6.71';
const CORE_ASSETS = [
  './',
  './index.html',
  './data.js',
  './ploy.js',
  './tokens.js',
  './factions_ext_core.js',
  './factions_imp1.js',
  './factions_imp2.js',
  './factions_chaos.js',
  './factions_aeldari.js',
  './factions_tau_votann.js',
  './factions_tyranids_necrons.js',
  './app.js',
  './tracker.js',
  './combat.js',
  './ops.js',
  './devlan.js',
  './tutorial.js',
  './manifest.json',
  './hero.jpg',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './icon.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => Promise.all(
        CORE_ASSETS.map((asset) => {
          const targetUrl = new URL(asset, self.location.href).href;
          return fetch(new Request(targetUrl, { cache: 'reload' })).then((res) => {
            if (!res || !res.ok) throw new Error(`Precache failed: ${asset}`);
            return cache.put(targetUrl, res);
          });
        })
      ))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const cacheKey = url.origin + url.pathname;
  const isCodeOrDoc = req.mode === 'navigate' || /\.(?:html|js|json|css)$/i.test(url.pathname) || url.pathname.endsWith('/');

  if (isCodeOrDoc) {
    // 코드·HTML·매니페스트는 항상 최신 버전을 우선 로드하고 오프라인일 때만 캐시 사용
    event.respondWith(
      fetch(req)
        .then((netRes) => {
          if (netRes && netRes.status === 200 && netRes.type === 'basic') {
            const copy = netRes.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(cacheKey, copy));
          }
          return netRes;
        })
        .catch(() => caches.match(cacheKey).then((cached) => {
          if (cached) return cached;
          return caches.match(req, { ignoreSearch: true });
        }).then((cached) => {
          if (cached) return cached;
          if (req.mode === 'navigate') {
            const indexKey = new URL('./index.html', self.location.href).href;
            return caches.match(indexKey, { ignoreSearch: true });
          }
          return new Response('', { status: 503, statusText: 'Offline' });
        }))
    );
    return;
  }

  // 아이콘·히어로 배너 등 정적 이미지는 캐시 우선
  event.respondWith(
    caches.match(cacheKey).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((netRes) => {
        if (netRes && netRes.status === 200 && netRes.type === 'basic') {
          const copy = netRes.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(cacheKey, copy));
        }
        return netRes;
      }).catch(() => caches.match(req, { ignoreSearch: true }).then((fallback) => (
        fallback || new Response('', { status: 503, statusText: 'Offline' })
      )));
    })
  );
});
