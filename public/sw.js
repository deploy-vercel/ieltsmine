
const CACHE_NAME = "ieltsmine-v1";

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      await self.clients.claim();
    })()
  );
});

// Let Next.js and the website handle network requests normally.
// Avoid caching private or dynamic IELTSMINE data.
