/**
 * PyNotes service worker (injectManifest strategy via @astrojs/pwa).
 *
 * Provides offline revision: caches the app shell and sample files so students
 * can revise without a network connection. Pyodide itself is loaded from CDN
 * and cached by the browser; the worker here focuses on core navigation assets.
 */

const CACHE_NAME = 'pynotes-v1';
const ASSETS = [
  '/',
  '/class11/',
  '/class12/',
  '/pyqs/',
  '/sample-files/story.txt',
  '/sample-files/students.csv',
  '/sample-files/data.dat',
];

self.addEventListener('install', (event) => {
  const e = event as any;
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
});

self.addEventListener('activate', (event) => {
  const e = event as any;
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      )
    )
  );
});

self.addEventListener('fetch', (event) => {
  const e = event as any;
  const { request } = e;
  const url = new URL(request.url);

  // Only handle same-origin GET requests.
  if (url.origin !== self.location.origin || request.method !== 'GET') {
    return;
  }

  e.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        // Cache sample files and HTML pages for offline use.
        if (response.ok && (url.pathname.startsWith('/sample-files/') || request.destination === 'document')) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
        }
        return response;
      });
    })
  );
});
