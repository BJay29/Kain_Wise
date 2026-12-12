/* KainWise service worker: offline app shell + cached API data */
const VERSION = 'kainwise-v3'; // app shell cache. Bump this when the shell changes.
const API_CACHE = 'kainwise-api-v1'; // last data loaded from the API
const SHELL = ['/', '/index.html', '/manifest.webmanifest', '/icons/icon-192.png', '/icons/icon-512.png', '/icons/logo-mark-256.png', '/icons/logo-full-720.png'];

// The page passes the API address when it registers this worker: /sw.js?api=https://...
const API_ORIGIN = (() => {
  try { return new URL(new URL(self.location).searchParams.get('api')).origin; } catch { return null; }
})();

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      // Only remove old app shell caches. Keep the API cache and the 3D dish image cache.
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('kainwise-v') && k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Data for logged-in users is stored under a separate key so a guest never sees it.
function cacheKey(request, url) {
  const auth = request.headers.has('Authorization');
  return new Request(auth ? `${url.href}${url.search ? '&' : '?'}__kw=auth` : url.href);
}

// Network first, but never make the user wait long when saved data exists.
// If the server is slow (for example waking up on Render) or offline, answer with the
// saved response right away. The request keeps running and updates the saved data.
const SLOW_MS = 2500;

async function apiRequest(request, url, event) {
  const cache = await caches.open(API_CACHE);
  const key = cacheKey(request, url);
  const cached = await cache.match(key);

  const network = fetch(request).then((res) => {
    if (res.ok) cache.put(key, res.clone());
    return res;
  });
  event.waitUntil(network.catch(() => {})); // let it finish and update the saved data

  if (!cached) return network; // first visit: nothing saved yet, so wait for the server

  const slow = new Promise((resolve) => setTimeout(() => resolve(cached), SLOW_MS));
  const answer = await Promise.race([network.catch(() => cached), slow]);
  return answer.status >= 500 ? cached : answer;
}

// Remove everything saved for logged-in users (called on login and logout).
async function clearPrivate() {
  const cache = await caches.open(API_CACHE);
  const keys = await cache.keys();
  await Promise.all(keys.filter((k) => new URL(k.url).searchParams.has('__kw')).map((k) => cache.delete(k)));
}

self.addEventListener('message', (event) => {
  if (event.data?.type === 'CLEAR_PRIVATE') event.waitUntil(clearPrivate());
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  if (API_ORIGIN && url.origin === API_ORIGIN) {
    event.respondWith(apiRequest(request, url, event));
    return;
  }

  // Page navigations: network first, fall back to the cached app shell when offline.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((res) => {
          const copy = res.clone();
          caches.open(VERSION).then((c) => c.put('/index.html', copy));
          return res;
        })
        .catch(() => caches.match('/index.html'))
    );
    return;
  }

  // Same-origin assets and Google Fonts: stale-while-revalidate.
  const cacheable = url.origin === self.location.origin || /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!cacheable) return;
  event.respondWith(
    caches.open(VERSION).then(async (cache) => {
      const cached = await cache.match(request);
      const network = fetch(request)
        .then((res) => {
          if (res && (res.ok || res.type === 'opaque')) cache.put(request, res.clone());
          return res;
        })
        .catch(() => cached);
      return cached || network;
    })
  );
});