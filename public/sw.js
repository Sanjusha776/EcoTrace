
const CACHE_NAME = "ecotrace-cache-v6";

const STATIC_FILES = [
  "/manifest.webmanifest",
  "/icons/ecotrace-icon-192.png",
  "/icons/ecotrace-icon-512.png"
];

// Install service worker and cache essential app files.
self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);

      // Fetch and cache the main HTML page.
      const pageResponse = await fetch("/", {
        cache: "no-cache"
      });

      if (!pageResponse.ok) {
        throw new Error("Could not fetch the EcoTrace app page.");
      }

      await cache.put("/", pageResponse.clone());

      // Extract Vite-generated JavaScript and CSS paths.
      const html = await pageResponse.text();

      const assetPaths = [
        ...html.matchAll(/(?:src|href)="([^"]+)"/g)
      ]
        .map((match) => match[1])
        .filter((path) => path.startsWith("/"));

      // Cache generated JavaScript and CSS.
      for (const path of assetPaths) {
        const response = await fetch(path);

        if (response.ok) {
          await cache.put(path, response);
        } else {
          throw new Error(`Failed to cache app resource: ${path}`);
        }
      }

      // Cache manifest and app icons.
      for (const path of STATIC_FILES) {
        try {
          const response = await fetch(path);

          if (response.ok) {
            await cache.put(path, response);
          }
        } catch {
          console.warn("Could not cache:", path);
        }
      }
    })()
  );

  self.skipWaiting();
});

// Activate service worker and remove old EcoTrace caches.
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const cacheNames = await caches.keys();

      await Promise.all(
        cacheNames
          .filter(
            (name) =>
              name.startsWith("ecotrace-cache-") &&
              name !== CACHE_NAME
          )
          .map((name) => caches.delete(name))
      );

      await self.clients.claim();
    })()
  );
});

// Handle network requests.
self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);

  // Only handle same-origin GET requests.
  if (
    request.method !== "GET" ||
    url.origin !== self.location.origin
  ) {
    return;
  }

  // Navigation: network first, then cached app page.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(async () => {
        const cache = await caches.open(CACHE_NAME);

        return (
          (await cache.match("/")) ||
          Response.error()
        );
      })
    );

    return;
  }

  // Static resources: cache first, then network.
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE_NAME);

      // Find cached resources by URL path.
      const cachedResponse = await cache.match(url.pathname, {
        ignoreSearch: true
      });

      if (cachedResponse) {
        return cachedResponse;
      }

      // Try the network if the resource is not cached.
      try {
        const response = await fetch(request);

        if (response.ok) {
          await cache.put(request, response.clone());
        }

        return response;
      } catch (error) {
        console.error(
          "EcoTrace resource unavailable offline:",
          url.pathname,
          error
        );

        return Response.error();
      }
    })()
  );
});
