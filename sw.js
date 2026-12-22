// Works offline: every file is kept on the phone, and refreshed quietly when there is internet.
const V = "cadence-10-2026-12-22-6", FILES = ["./", "index.html", "app.css", "data.js", "plan.js", "kit.js", "ai.js", "sync-config.js", "sync.js", "app.js", "manifest.webmanifest", "fonts/fraunces-700.woff2", "fonts/mukta-400.woff2", "fonts/mukta-600.woff2", "fonts/mukta-700.woff2", "fonts/mukta-hi-400.woff2", "fonts/mukta-hi-600.woff2", "fonts/mukta-hi-700.woff2", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png"];
self.addEventListener("install", (e) => { self.skipWaiting(); e.waitUntil(caches.open(V).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "reload" }))))); });
// a page still showing the old version is opened again on the new one; everything typed is saved already
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then(async (k) => { const old = k.filter((x) => x.startsWith("cadence-10-") && x !== V); await Promise.all(old.map((x) => caches.delete(x))); await self.clients.claim(); if (old.length) for (const c of await self.clients.matchAll({ type: "window" })) c.navigate(c.url).catch(() => {}); })));
self.addEventListener("message", (e) => { if (e.data === "go") self.skipWaiting(); });
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url); if (e.request.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith(caches.open(V).then((c) => c.match(e.request.mode === "navigate" ? "./" : e.request, { ignoreSearch: true }).then((r) => r || fetch(e.request))));
});
