const CACHE_NAME = "helpreader-app-v1";

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(["./", "./index.html", "./manifest.webmanifest"]))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith("helpreader-app-") && key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) {
    return;
  }

  const isDocument =
    request.mode === "navigate" ||
    new URL(request.url).pathname.endsWith("/index.html");
  event.respondWith(
    caches.match(request).then(async (cachedResponse) => {
      if (cachedResponse && !isDocument) return cachedResponse;
      try {
        const response = await fetch(request);
        if (response.ok) {
          const responseCopy = response.clone();
          event.waitUntil(
            caches.open(CACHE_NAME).then((cache) => cache.put(request, responseCopy))
          );
        }
        return response;
      } catch (error) {
        if (cachedResponse) return cachedResponse;
        if (isDocument) {
          const offlinePage = await caches.match("./index.html");
          if (offlinePage) return offlinePage;
        }
        throw error;
      }
    })
  );
});
