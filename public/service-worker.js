
// Service Worker Sederhana untuk PWA Minnatul Huda
// Versi: 1.2

const CACHE_NAME = 'minnatul-huda-cache-v1';

// Install Event
self.addEventListener('install', (event) => {
  self.skipWaiting();
});

// Activate Event
self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

// Fetch Event - Disabled for stability in preview environments
// We let the browser handle all network requests naturally.
// This prevents CORS and "Failed to load resource" errors caused by the SW proxy.
/*
self.addEventListener('fetch', (event) => {
  // Pass-through strategy
});
*/
