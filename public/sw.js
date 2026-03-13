// Simple service worker for Subscription Barber PWA

// self.addEventListener("install", (event) => {
//     self.skipWaiting();
// });

// self.addEventListener("activate", (event) => {
//     self.clients.claim();
// });

// Network-first strategy; customize later if you need offline support
// self.addEventListener("fetch", () => {
//     // Intentionally left blank – lets the browser handle requests normally.
// });

self.addEventListener("push", function(event) {

    const data = event.data.json();

    const options = {
      body: data.body,
      icon: "/file.svg",
      data: {
        url: data.url
      }
    };

    event.waitUntil(
      self.registration.showNotification(data.title, options)
    );
  });

  self.addEventListener("notificationclick", function(event) {

    event.notification.close();

    event.waitUntil(
      clients.openWindow(event.notification.data.url)
    );
  });



const CACHE_NAME = "next-pwa-v1"

const urlsToCache = [
  "/",
]

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(urlsToCache)
    })
  )
})

self.addEventListener("fetch", (event) => {
  event.respondWith(
    caches.match(event.request).then((response) => {
      return response || fetch(event.request)
    })
  )
})
