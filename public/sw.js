self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  // Let the browser do its default thing
  // for non-GET requests.
  if (event.request.method !== 'GET') return;

  // We are not currently implementing complex offline caching, 
  // but a fetch event listener is required for the PWA install prompt.
  event.respondWith(fetch(event.request).catch(() => new Response("Offline")));
});
