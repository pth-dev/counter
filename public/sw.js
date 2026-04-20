const SHELL_CACHE = "day-counter-shell-v3";
const RUNTIME_CACHE = "day-counter-runtime-v3";
const API_CACHE = "day-counter-api-v3";
const OFFLINE_URL = "/offline";

const APP_SHELL = [
  "/vi",
  "/en",
  "/zh",
  OFFLINE_URL,
  "/manifest.webmanifest",
  "/icon-192.svg",
  "/icon-512.svg",
  "/icon-badge.svg",
  "/couple-bg-default.svg",
  "/avatar-left-default.svg",
  "/avatar-right-default.svg",
];

const STATIC_ASSET_PATTERN = /\.(?:css|js|mjs|svg|png|jpg|jpeg|gif|webp|ico|woff2?|ttf)$/i;

function isCacheableResponse(response) {
  return (response.ok && !response.redirected) || response.type === "opaque";
}

async function cacheResponse(cacheName, request, response) {
  if (!isCacheableResponse(response)) {
    return;
  }

  const cache = await caches.open(cacheName);
  await cache.put(request, response.clone());
}

function isNavigationRequest(request) {
  return request.mode === "navigate" || request.destination === "document";
}

function isNextDataRequest(request, url) {
  const acceptHeader = request.headers.get("accept") || "";
  const isRscHeader = request.headers.get("rsc") === "1";
  const isPrefetchHeader = request.headers.get("next-router-prefetch") === "1";

  return (
    url.searchParams.has("_rsc") ||
    isRscHeader ||
    isPrefetchHeader ||
    acceptHeader.includes("text/x-component")
  );
}

function isStaticAssetRequest(request, pathname) {
  if (pathname.startsWith("/_next/static/")) {
    return true;
  }

  return (
    request.destination === "script" ||
    request.destination === "style" ||
    request.destination === "font" ||
    request.destination === "image" ||
    STATIC_ASSET_PATTERN.test(pathname)
  );
}

async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cachedResponse = await cache.match(request);

  const networkFetch = fetch(request)
    .then(async (networkResponse) => {
      await cacheResponse(cacheName, request, networkResponse);
      return networkResponse;
    })
    .catch(() => null);

  if (cachedResponse) {
    void networkFetch;
    return cachedResponse;
  }

  const networkResponse = await networkFetch;

  if (networkResponse) {
    return networkResponse;
  }

  return new Response("Request unavailable.", {
    status: 504,
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}

async function networkFirst(request, cacheName, fallbackUrl, shouldCache = true) {
  const cache = await caches.open(cacheName);

  try {
    const networkResponse = await fetch(request);

    if (shouldCache) {
      await cacheResponse(cacheName, request, networkResponse);
    }

    return networkResponse;
  } catch {
    const cachedResponse = await cache.match(request);

    if (cachedResponse) {
      return cachedResponse;
    }

    if (!fallbackUrl) {
      throw new Error("No fallback configured for this request.");
    }

    const fallbackResponse = await cache.match(fallbackUrl);

    if (fallbackResponse) {
      return fallbackResponse;
    }

    return new Response("Offline", {
      status: 503,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(SHELL_CACHE);

      await Promise.allSettled(
        APP_SHELL.map(async (path) => {
          const response = await fetch(new Request(path, { cache: "reload" }));

          if (!response.ok) {
            throw new Error(`Could not precache ${path}`);
          }

          await cache.put(path, response);
        }),
      );

      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const validCaches = [SHELL_CACHE, RUNTIME_CACHE, API_CACHE];
      const keys = await caches.keys();

      await Promise.all(
        keys
          .filter((key) => !validCaches.includes(key))
          .map((key) => caches.delete(key)),
      );

      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") {
    return;
  }

  const url = new URL(event.request.url);

  if (url.origin !== self.location.origin) {
    return;
  }

  if (isNextDataRequest(event.request, url)) {
    event.respondWith(fetch(event.request));
    return;
  }

  if (isNavigationRequest(event.request)) {
    const shouldCache = url.pathname !== "/";
    event.respondWith(networkFirst(event.request, SHELL_CACHE, OFFLINE_URL, shouldCache));
    return;
  }

  if (url.pathname.startsWith("/api/")) {
    event.respondWith(staleWhileRevalidate(event.request, API_CACHE));
    return;
  }

  if (isStaticAssetRequest(event.request, url.pathname)) {
    event.respondWith(staleWhileRevalidate(event.request, RUNTIME_CACHE));
    return;
  }

  event.respondWith(staleWhileRevalidate(event.request, RUNTIME_CACHE));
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