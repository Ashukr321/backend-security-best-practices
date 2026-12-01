// Network-first for pages (offline: cached copy, then the home page);
// cache-first for build assets, icons and repo images.
const CACHE = "backend-security-v1";
const STATIC = /^\/(_next\/static|icons|content)\//;

self.addEventListener("install", (event) => {
    event.waitUntil(caches.open(CACHE).then((cache) => cache.add("/")));
    self.skipWaiting();
});

self.addEventListener("activate", (event) => {
    event.waitUntil(
        caches
            .keys()
            .then((keys) =>
                Promise.all(
                    keys
                        .filter((k) => k !== CACHE)
                        .map((k) => caches.delete(k)),
                ),
            )
            .then(() => self.clients.claim()),
    );
});

const put = (request, response) => {
    if (response.ok) {
        const copy = response.clone();
        caches.open(CACHE).then((cache) => cache.put(request, copy));
    }
    return response;
};

self.addEventListener("fetch", (event) => {
    const { request } = event;
    const url = new URL(request.url);
    if (request.method !== "GET" || url.origin !== self.location.origin) return;

    if (request.mode === "navigate") {
        event.respondWith(
            fetch(request)
                .then((response) => put(request, response))
                .catch(
                    async () =>
                        (await caches.match(request)) ||
                        (await caches.match("/")) ||
                        Response.error(),
                ),
        );
    } else if (STATIC.test(url.pathname)) {
        event.respondWith(
            caches
                .match(request)
                .then(
                    (hit) =>
                        hit ||
                        fetch(request).then((response) =>
                            put(request, response),
                        ),
                ),
        );
    }
});
