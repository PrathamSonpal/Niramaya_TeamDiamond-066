const CACHE_NAME = "niramaya-cache-v2"; // Increment version when files change

const FILES_TO_CACHE = [
  "/",
  "/index.html",
  "/symptoms.html",
  "/skincheck.html",
  "/pulsechecker.html", // Fixed spelling
  "/patient.html",      // Fixed spelling
  "https://cdn.tailwindcss.com", // Cache external dependencies if possible
  "https://fonts.googleapis.com/css2?family=Lexend:wght@300;400;600;800&display=swap"
];

// INSTALL: Pre-cache the files
self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      console.log("[Service Worker] Pre-caching offline assets");
      return cache.addAll(FILES_TO_CACHE);
    })
  );
  self.skipWaiting(); // Make the new service worker take over immediately
});

// ACTIVATE: Clean up old caches
self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keyList => {
      return Promise.all(keyList.map(key => {
        if (key !== CACHE_NAME) {
          console.log("[Service Worker] Removing old cache", key);
          return caches.delete(key);
        }
      }));
    })
  );
  return self.clients.claim();
});

// FETCH: Network-First or Cache-First strategy
self.addEventListener("fetch", event => {
  event.respondWith(
    caches.match(event.request).then(response => {
      // Return cached file OR fetch from network
      return response || fetch(event.request).catch(() => {
        // Fallback: If both fail (offline + not in cache), you could return an offline page here
      });
    })
  );
});