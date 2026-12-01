const VERSION = "v1"
const SHELL_CACHE = `gym-shell-${VERSION}`
const ASSETS_CACHE = `gym-assets-${VERSION}`
const STATIC_CACHE = `gym-static-${VERSION}`
const CACHES = [SHELL_CACHE, ASSETS_CACHE, STATIC_CACHE]
const SHELL_URL = "/index.html"
const MAX_ASSETS = 120

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) => cache.add(SHELL_URL))
      .then(() => self.skipWaiting())
  )
})

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith("gym-") && !CACHES.includes(key))
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  )
})

async function networkFirstShell(request) {
  try {
    const response = await fetch(request)
    if (response.ok) {
      const cache = await caches.open(SHELL_CACHE)
      await cache.put(SHELL_URL, response.clone())
    }
    return response
  } catch {
    const cached = await caches.match(SHELL_URL)
    return cached ?? Response.error()
  }
}

async function trimCache(cache, maxEntries) {
  const keys = await cache.keys()
  const excess = keys.length - maxEntries
  if (excess > 0) {
    await Promise.all(keys.slice(0, excess).map((key) => cache.delete(key)))
  }
}

async function cacheFirst(request, cacheName) {
  const cached = await caches.match(request)
  if (cached) {
    return cached
  }
  const response = await fetch(request)
  if (response.ok) {
    const cache = await caches.open(cacheName)
    await cache.put(request, response.clone())
    await trimCache(cache, MAX_ASSETS)
  }
  return response
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(STATIC_CACHE)
  const cached = await cache.match(request)
  const network = fetch(request)
    .then((response) => {
      if (response.ok) {
        void cache.put(request, response.clone())
      }
      return response
    })
    .catch(() => cached ?? Response.error())
  return cached ?? network
}

self.addEventListener("fetch", (event) => {
  const { request } = event
  if (request.method !== "GET") {
    return
  }
  const url = new URL(request.url)
  if (url.origin !== self.location.origin || url.pathname.startsWith("/api/")) {
    return
  }
  if (request.mode === "navigate") {
    event.respondWith(networkFirstShell(request))
    return
  }
  if (url.pathname.startsWith("/assets/")) {
    event.respondWith(cacheFirst(request, ASSETS_CACHE))
    return
  }
  event.respondWith(staleWhileRevalidate(request))
})

self.addEventListener("notificationclick", (event) => {
  event.notification.close()
  const target = new URL(event.notification.data?.url ?? "/", self.location.origin)
  event.waitUntil(
    self.clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((clients) => {
        const client =
          clients.find((candidate) => new URL(candidate.url).pathname === target.pathname) ??
          clients[0]
        if (client) {
          return client.focus().then((focused) =>
            focused && new URL(focused.url).pathname !== target.pathname
              ? focused.navigate(target.href)
              : focused
          )
        }
        return self.clients.openWindow(target.href)
      })
  )
})
