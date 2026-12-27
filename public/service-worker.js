// Service Worker untuk PWA Minnatul Huda
// Versi: 2.0 - Safe cache-first exclusively for same-origin static images (/gambar/)

const IMAGE_CACHE_NAME = 'minnatul-huda-images-v2';

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key.startsWith('minnatul-huda-') && key !== IMAGE_CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }

  // Only cache same-origin static images under /gambar/
  // Never intercept /api/*, HTML documents, Vite dev modules, or cross-origin requests.
  if (url.origin !== self.location.origin || !url.pathname.startsWith('/gambar/')) {
    return;
  }

  event.respondWith(
    caches.open(IMAGE_CACHE_NAME).then(async (cache) => {
      const cached = await cache.match(request);
      if (cached) {
        return cached;
      }

      const response = await fetch(request);
      if (response && response.ok && response.type === 'basic') {
        cache.put(request, response.clone()).catch(() => {});
      }
      return response;
    })
  );
});
