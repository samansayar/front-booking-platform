// Simple service worker for Subscription Barber PWA

self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  self.clients.claim();
});

// Network-first strategy; customize later if you need offline support
self.addEventListener("fetch", () => {
  // Intentionally left blank – lets the browser handle requests normally.
});

