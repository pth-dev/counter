const CACHE_NAME = "day-counter-v1";
const APP_SHELL = ["/", "/manifest.webmanifest"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(APP_SHELL);
    }),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key)),
      ),
    ),
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") {
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }

      return fetch(event.request)
        .then((networkResponse) => {
          const cloned = networkResponse.clone();

          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, cloned);
          });

          return networkResponse;
        })
        .catch(() => caches.match("/"));
    }),
  );
});

self.addEventListener("push", (event) => {
  let data = {
    title: "Day Counter Reminder",
    message: "Open the app to check your day count.",
    badgeCount: 0,
    url: "/",
  };

  if (event.data) {
    try {
      data = { ...data, ...event.data.json() };
    } catch {
      // Ignore malformed payload and use default content.
    }
  }

  event.waitUntil(
    (async () => {
      if (typeof self.registration.setAppBadge === "function") {
        try {
          if (data.badgeCount > 0) {
            await self.registration.setAppBadge(data.badgeCount);
          } else {
            await self.registration.clearAppBadge();
          }
        } catch {
          // Ignore badge API errors and still show notification.
        }
      }

      await self.registration.showNotification(data.title, {
        body: data.message,
        badge: "/icon-badge.svg",
        icon: "/icon-512.svg",
        data: { url: data.url },
        tag: "day-counter-reminder",
      });
    })(),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((allClients) => {
      const target = allClients.find((client) => "focus" in client);

      if (target) {
        target.focus();
        return target.navigate(event.notification.data?.url ?? "/");
      }

      return clients.openWindow(event.notification.data?.url ?? "/");
    }),
  );
});