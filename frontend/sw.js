const CACHE_NAME = "giet-hostel-shell-v1";
const URLS_TO_CACHE = [
  "/",
  "/index.html",
  "/styles.css",
  "/main.js",
  "/signup.html",
  "/login.html",
  "/GIET.jpeg",
];

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(URLS_TO_CACHE))
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.map((k) => {
          if (k !== CACHE_NAME) return caches.delete(k);
        })
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  // Only handle GET requests
  if (req.method !== "GET") return;

  // Avoid caching large media like video files and opaque cross-origin responses
  const url = new URL(req.url);
  const isSameOrigin = url.origin === self.location.origin;
  const isMedia = req.destination === "video" || req.url.endsWith(".mp4");

  // For navigation requests, try network first then fallback to cache
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((networkRes) => {
          // update cache for navigation responses
          if (isSameOrigin) {
            caches
              .open(CACHE_NAME)
              .then((cache) => cache.put(req, networkRes.clone()));
          }
          return networkRes;
        })
        .catch(() => caches.match("/index.html"))
    );
    return;
  }

  // For same-origin static assets use cache-first, but don't cache large media
  if (isSameOrigin && !isMedia) {
    event.respondWith(
      caches.match(req).then((cached) => {
        if (cached) return cached;
        return fetch(req)
          .then((res) => {
            // only cache successful responses
            if (res && res.status === 200 && res.type !== "opaque") {
              caches
                .open(CACHE_NAME)
                .then((cache) => cache.put(req, res.clone()));
            }
            return res;
          })
          .catch(() => {
            // if image fetch fails, return a fallback image if available
            if (req.destination === "image") return caches.match("/GIET.jpeg");
          });
      })
    );
    return;
  }

  // For cross-origin or media requests, let network handle them (no caching here)
});
