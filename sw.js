// GoldBot: phone alert, aur net na ho to app phir bhi khule
importScripts("banner.js");
const V = "goldbot-11", SHELL = ["./", "app.js"], FIXED = ["splash.js", "banner.js", "chart.js", "outfit.woff2", "bull.webp", "bear.webp", "note.webp", "manifest.webmanifest", "icon-192.png", "badge.png"];
self.addEventListener("install", (e) => { self.skipWaiting(); e.waitUntil(caches.open(V).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: "no-cache" }))).then(() => Promise.allSettled(FIXED.map((u) => c.add(new Request(u, { cache: "no-cache" }))))))); });
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith("goldbot-") && x !== V).map((x) => caches.delete(x)))).then(() => clients.claim())));
let pageOld = false;
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url); if (e.request.method !== "GET" || !u.href.startsWith(registration.scope)) return;
  const name = u.pathname.slice(new URL(registration.scope).pathname.length), key = name === "" || name === "index.html" ? "./" : name;
  if (FIXED.includes(key)) return e.respondWith(caches.open(V).then(async (c) => (await c.match(key)) || fetch(e.request))); // bhari files phone mein hi rehti hain
  e.respondWith((async () => { // page aur code: taza mile to taza, net sust ho to 3 second mein purana
    const c = await caches.open(V), net = fetch(e.request, { cache: "no-cache" }).then((r) => { if (r.ok && SHELL.includes(key)) e.waitUntil(c.put(key, r.clone())); return r; }), old = await c.match(key), page = key === "./";
    if (!old) return net;
    const good = net.then((r) => r.ok ? r : old, () => old); if (key === "app.js") return pageOld ? old : good;
    const out = await Promise.race([good, new Promise((r) => setTimeout(() => r(old), 3000))]); if (page) pageOld = out === old; return out;
  })());
});
self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data.json(); } catch { /* khali message */ }
  e.waitUntil((async () => {
    const o = { body: d.body || "Nayi khabar hai, app kholo.", icon: "icon-192.png", badge: "badge.png", tag: "goldbot-" + (d.id || "x"), timestamp: d.at || Date.now(), vibrate: d.kind === "loss" || d.kind === "halt" ? [400, 150, 400] : [120, 80, 120, 80, 240] };
    try {
      const make = (async () => { const [me] = await Promise.all([goldbotMe(d.kind), goldbotFont()]); return Promise.all([toUrl(goldbotIcon(d.kind)), toUrl(goldbotBanner(d, me), "image/jpeg")]); })();
      const r = await Promise.race([make, new Promise((x) => setTimeout(x, 4000))]); if (r) [o.icon, o.image] = r;
    } catch { /* sada notification bhi chalegi */ }
    await registration.showNotification(d.title || "GoldBot", o);
  })());
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: "window" }).then((w) => { const x = w.find((c) => c.url.startsWith(registration.scope)); return x ? x.focus() : clients.openWindow(registration.scope); }));
});
