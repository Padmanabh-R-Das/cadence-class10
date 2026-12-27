// Works offline: every file is kept on the phone, and refreshed quietly when there is internet.
const V = "cadence-10-2026-12-27-47", QV = "cadence10-questions-1", // the questions are large and change seldom: a store of their own, renewed only when its number changes
  FILES = ["./", "index.html", "app.css", "data.js", "detail.js", "plan.js", "kit.js", "ai.js", "speak.js", "check.js", "steps.js", "own.js", "lotus.js", "day.js", "sync.js", "app.js", "manifest.webmanifest", "privacy.html", "fonts/fraunces-700.woff2", "fonts/mukta-400.woff2", "fonts/mukta-600.woff2", "fonts/mukta-700.woff2", "fonts/mukta-hi-400.woff2", "fonts/mukta-hi-600.woff2", "fonts/mukta-hi-700.woff2", "icons/logo.svg", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-mask-512.png"];
self.addEventListener("install", (e) => { self.skipWaiting(); e.waitUntil(caches.open(V).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "reload" }))))); });
// a page still showing the old version is opened again on the new one; everything typed is saved already
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then(async (k) => { const old = k.filter((x) => x.startsWith("cadence-10-") && x !== V); await Promise.all(k.filter((x) => x.startsWith("cadence10-questions") && x !== QV).map((x) => caches.delete(x))); await Promise.all(old.map((x) => caches.delete(x))); await self.clients.claim(); if (old.length) for (const c of await self.clients.matchAll({ type: "window" })) c.navigate(c.url).catch(() => {}); })));
self.addEventListener("message", (e) => { if (e.data === "go") self.skipWaiting(); });
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url); if (e.request.method !== "GET" || u.origin !== location.origin) return;
  if (/\/q\/[a-z]+\.json$/.test(u.pathname)) return e.respondWith(caches.open(QV).then((c) => c.match(e.request).then((r) => r || fetch(e.request).then((n) => { if (n.ok) c.put(e.request, n.clone()); return n; }))));
  e.respondWith(caches.open(V).then((c) => c.match(e.request.mode === "navigate" ? "./" : e.request, { ignoreSearch: true }).then((r) => r || fetch(e.request).then((n) => { // the account part is large and only for those who sign in: kept from its first use
    if (n.ok && u.pathname.endsWith("/account.js")) c.put(e.request, n.clone()); return n; }))));
});
