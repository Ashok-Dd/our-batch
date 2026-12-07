/* The offline worker. scripts/make-pwa.mjs copies this to public/sw.js at build time, filling in the version and the file list. */
const VERSION = "__VERSION__";
const SHELL_CACHE = `cse-shell-${VERSION}`;
const FILE_CACHE = `cse-files-${VERSION}`;
const SHELL = ["/", "/manifest.webmanifest", "/icons/icon-192.png", "/icons/icon-512.png", "/apple-touch-icon.png", "/fonts/chewy.woff2", "/fonts/fredoka.woff2"];
const FILES = __FILES__;

self.addEventListener("install", (event) => {
  // only the small shell is waited for; the photos and videos are fetched in the background (see "warm")
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) => Promise.allSettled(SHELL.map((url) => cache.add(url)))).then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((names) => Promise.all(names.filter((name) => name.startsWith("cse-") && name !== SHELL_CACHE && name !== FILE_CACHE).map((name) => caches.delete(name))))
      .then(() => self.clients.claim()),
  );
});

/** Keeps a copy of a url (retrying once); never throws. */
async function keep(cache, url) {
  if (await cache.match(url)) return;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await fetch(url, { cache: "reload" });
      if (response.ok && response.status === 200) { await cache.put(url, response); return; }
    } catch { /* try again once */ }
  }
}

/** Downloads everything in the background, a few files at a time, so the whole app works offline. */
async function warm(urls) {
  const cache = await caches.open(FILE_CACHE);
  const queue = Array.from(new Set([...(urls || []), ...FILES]));
  const workers = Array.from({ length: 4 }, async () => {
    while (queue.length) await keep(cache, queue.shift());
  });
  await Promise.all(workers);
}

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "warm") event.waitUntil(warm(event.data.urls));
});

/** Videos and the song are asked for in pieces (Range); a cached file has to answer the same way, or Safari will not play it. */
async function answerRange(request, cached) {
  const buffer = await cached.arrayBuffer();
  const match = /bytes=(\d*)-(\d*)/.exec(request.headers.get("range") || "");
  const total = buffer.byteLength;
  let start = match && match[1] ? Number(match[1]) : 0;
  let end = match && match[2] ? Number(match[2]) : total - 1;
  if (match && !match[1] && match[2]) { start = Math.max(0, total - Number(match[2])); end = total - 1; }
  end = Math.min(end, total - 1);
  return new Response(buffer.slice(start, end + 1), {
    status: 206,
    statusText: "Partial Content",
    headers: { "Content-Type": cached.headers.get("Content-Type") || "application/octet-stream", "Content-Range": `bytes ${start}-${end}/${total}`, "Content-Length": String(end - start + 1), "Accept-Ranges": "bytes" },
  });
}

async function findCached(request) {
  return (await caches.match(request, { ignoreSearch: false })) || (await caches.match(request.url));
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // opening the site: the network if it answers (so updates arrive), otherwise the saved home page
  if (request.mode === "navigate") {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response.ok) { const cache = await caches.open(SHELL_CACHE); cache.put("/", response.clone()); }
        return response;
      } catch {
        return (await caches.match("/")) || Response.error();
      }
    })());
    return;
  }

  // the service worker itself is never kept
  if (url.pathname === "/sw.js") return;

  // everything else is "saved copy first": the code, photos, videos, fonts and the song
  event.respondWith((async () => {
    const cached = await findCached(request);
    if (cached) return request.headers.has("range") ? answerRange(request, cached) : cached;
    const response = await fetch(request);
    if (response.ok && response.status === 200) {
      const cache = await caches.open(FILE_CACHE);
      cache.put(request, response.clone());
    }
    return response;
  })());
});
