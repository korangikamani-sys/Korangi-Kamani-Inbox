// GoldBot: phone alert, aur net na ho to app phir bhi khule
const V = "goldbot-2", FILES = ["./", "app.js", "chart.js", "archivo.woff2", "manifest.webmanifest", "icon-192.png"];
self.addEventListener("install", (e) => { self.skipWaiting(); e.waitUntil(caches.open(V).then((c) => c.addAll(FILES))); });
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith("goldbot-") && x !== V).map((x) => caches.delete(x)))).then(() => clients.claim())));
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || !u.href.startsWith(registration.scope)) return;
  e.respondWith(fetch(e.request).then((r) => {
    if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(V).then((x) => x.put(u.pathname.endsWith("/") ? "./" : u.pathname, c))); }
    return r;
  }).catch(async () => (await caches.match(u.pathname)) || (e.request.mode === "navigate" && await caches.match("./")) || Response.error()));
});
self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data.json(); } catch { /* khali message */ }
  e.waitUntil(registration.showNotification(d.title || "GoldBot", { body: d.body || "Nayi khabar hai, app kholo.", icon: "icon-192.png", badge: "badge.png", tag: "goldbot-" + (d.id || "x"), timestamp: d.at || Date.now(), vibrate: [200, 100, 200] }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: "window" }).then((w) => { const x = w.find((c) => c.url.startsWith(registration.scope)); return x ? x.focus() : clients.openWindow(registration.scope); }));
});
