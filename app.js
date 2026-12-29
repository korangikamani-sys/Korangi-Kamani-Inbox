"use strict";
{
const $ = (i) => document.getElementById(i), API = "https://wgtdygjohhjhijaxidzq.supabase.co/functions/v1/goldbot-view", OZ = 100;
const el = (t, c, ...kids) => { const e = document.createElement(t); if (c) e.className = c; e.append(...kids.filter((k) => k != null)); return e; };
const num = (v, d = 2) => Math.abs(+v).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
const usd = (v, d = 2) => (v < 0 ? "-$" : "$") + num(v, d), sg = (v, d = 2) => (+(+v).toFixed(d) > 0 ? "+" : "") + usd(+(+v).toFixed(d), d);
const tone = (v) => { const x = +(+v).toFixed(2); return x > 0 ? "up" : x < 0 ? "dn" : ""; };
const M = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], D = { Sun: "Itwar", Mon: "Peer", Tue: "Mangal", Wed: "Budh", Thu: "Jumerat", Fri: "Juma", Sat: "Hafta" };
const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* band hai */ } } };

// Broaker ka waqt (Eastern Europe) se asli waqt, phir Karachi
const EET = new Intl.DateTimeFormat("en-US", { timeZone: "Europe/Athens", hour: "numeric", hourCycle: "h23" }), KHI = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Karachi", weekday: "short", day: "numeric", month: "numeric", hour: "numeric", minute: "2-digit" });
const utc = (s) => { const u = s - 7200; return +EET.format(u * 1000) === new Date(s * 1000).getUTCHours() ? u : s - 10800; };
const srv = (iso) => utc(Date.parse(iso + "Z") / 1000) * 1000;
const kp = (ms) => Object.fromEntries(KHI.formatToParts(ms).map((x) => [x.type, x.value]));
const kday = (ms) => { const p = kp(ms); return p.day + " " + M[p.month - 1]; }, ktime = (ms) => { const p = kp(ms); return p.hour + ":" + p.minute + " " + p.dayPeriod; };
const kfull = (ms) => D[kp(ms).weekday] + " " + kday(ms) + ", " + ktime(ms), dstr = (s) => { const [, m, d] = s.slice(0, 10).split("-"); return +d + " " + M[m - 1]; };
const ago = (s) => s < 90 ? Math.round(s) + " second" : s < 5400 ? Math.round(s / 60) + " minute" : s < 172800 ? Math.round(s / 3600) + " ghante" : Math.round(s / 86400) + " din";

let real = null, sample = null, quote = null, busy = false, pub = "";
const data = () => sample || real;
const pxNow = (t) => { const s = data().status, bid = quote ? quote.bid : s.price; return t && t.side === "SELL" ? (quote ? quote.ask : s.price) : bid; };
const pnl = (t) => t ? (t.side === "BUY" ? 1 : -1) * (pxNow(t) - t.entry) * t.lots * OZ : 0;
const badge = (x) => el("span", "side " + (x === "BUY" ? "b" : "s"), x);
const kv = (rows) => { const d = el("dl", "kv"); for (const [k, v, c] of rows) d.append(el("div", "", el("dt", "", k), el("dd", c || "", v))); return d; };

/* ---------- Trades ---------- */
function drawTop() {
  const d = data(), s = d.status, t = s.trade, p = pnl(t), eq = s.balance + p, tot = +d.totals.profit + p, day = s.today + (t ? p - t.profit : 0);
  const [a, b] = usd(eq).split("."); $("bal").replaceChildren(a, el("small", "", "." + b));
  const set = (i, v, x) => { $(i).className = tone(v); $(i).textContent = sg(v) + (x || ""); };
  set("day", day); set("tot", tot, tot ? " (" + (tot > 0 ? "+" : "") + (100 * tot / s.start).toFixed(1) + "%)" : "");
  const dead = !sample && (Date.parse(d.now) - Date.parse(d.status_at) + Date.now() - d.seen) / 1000 > 1200, open = quote ? quote.open : s.open;
  $("live").className = "live " + (dead ? "bad" : open ? "on" : ""); $("liveT").textContent = dead ? "Bot khamosh" : open ? "Live" : "Market band";
  drawPos(t, p); drawPrice();
}
function track(lo, hi, now, label, fill, entry) {
  const at = (x) => Math.min(100, Math.max(0, 100 * (x - lo) / (hi - lo || 1))), n = at(now), w = el("div", "trk", el("div", "r"));
  if (fill) { const e = at(entry), f = el("div", "f"); f.style.cssText = `left:${Math.min(e, n)}%;width:${Math.abs(n - e)}%;background:var(--${fill})`; const m = el("div", "e"); m.style.left = e + "%"; w.append(f, m); }
  const v = el("div", "v", label), dot = el("div", "p"); dot.style.left = n + "%"; v.style.left = `clamp(52px, ${n}%, calc(100% - 52px))`; w.append(v, dot); return w;
}
const ends = (a, b, ca, cb) => el("div", "ends", el("div", "m", a[0], el("b", ca, a[1])), el("div", "m", b[0], el("b", cb, b[1])));
function drawPos(t, p) {
  const s = data().status, now = pxNow(t), box = $("pos");
  if (t) {
    const dir = t.side === "BUY" ? 1 : -1, dist = t.risk / (t.lots * OZ), R = (x) => dir * (x - t.entry) / dist, st = R(t.stop), rn = R(now), hi = Math.max(3, rn * 1.15);
    box.replaceChildren(
      el("div", "t", el("div", "", el("h2", "", badge(t.side), "Gold"), el("p", "m", kday(srv(t.time)) + ", " + ktime(srv(t.time)))), el("div", "", el("div", "now " + tone(p), sg(p)), el("p", "m", "Abhi ka profit"))),
      track(Math.min(-1, st, rn), hi, rn, usd(now), p >= 0 ? "up" : "dn", 0),
      el("div", "ends", el("span", "dn", "Nuqsan"), el("span", "up", "Profit")),
      kv([["Amount", usd(t.lots * OZ * t.entry, 0)], ["Lagaya (risk)", usd(t.risk, 0)], ["Lot", String(+t.lots)], ["Trade lagi", usd(t.entry)], ["Abhi price", usd(now)], ["Stop loss", usd(t.stop)]]));
  } else {
    const lv = s.top != null && s.bottom != null;
    box.replaceChildren(...[
      el("div", "t", el("div", "", el("h2", "", s.halted ? "Bot ruka hua hai" : "Koi trade khuli nahi"), el("p", "m", s.halted ? "12% giravat ke baad nayi trades band hain." : "Bot in do prices ka intezar kar raha hai"))),
      lv && track(Math.min(s.bottom, now), Math.max(s.top, now), now, usd(now)),
      lv && ends(["Sell is ke neeche", usd(s.bottom)], ["Buy is ke upar", usd(s.top)], "dn", "up"),
      lv && el("p", "why", now > s.top || now < s.bottom ? "Price hadd se bahar hai. 4 ghante ki candle yahin band hui to signal banega." : `Sell tak ${usd(now - s.bottom)} aur Buy tak ${usd(s.top - now)} baqi. Trade tab lagti hai jab 4 ghante ki candle hadd ke bahar band ho.`),
    ].filter(Boolean));
  }
}
function drawTrades() {
  const d = data(), s = d.status, t = s.trade, T = d.totals, p = pnl(t), dl = $("sum");
  dl.replaceChildren(...[["Trade li", String(+T.n + (t ? 1 : 0))], ["Band hui", String(T.n)], ["Jeeti", String(T.win)], ["Profit", sg(+T.profit + p, 0), tone(+T.profit + p)]].map(([k, v, c]) => el("div", "", el("dt", "", k), el("dd", c || "", v))));
  const rows = [...(t ? [{ ...t, open: true }] : []), ...d.trades], keep = new Set([...document.querySelectorAll(".tr[open]")].map((x) => x.dataset.k));
  if (!rows.length) {
    const b = el("button", "btn q", "Namoona dekho"); b.addEventListener("click", showSample);
    $("tb").replaceChildren(el("div", "none", el("b", "", "Abhi koi trade nahi lagi"), "Trade lagte hi yahan amount, lagaya aur profit aa jayega.", el("br"), b)); $("tn").textContent = ""; return;
  }
  $("tb").replaceChildren(el("div", "hd", el("span", "", "Trade"), el("span", "", "Amount"), el("span", "", "Lagaya"), el("span", "", "Profit")), ...rows.map((x) => {
    const at = srv(x.entry_time || x.time), pr = x.open ? p : +x.profit, k = String(at), r = el("details", "tr");
    const f = [["Lagi", usd(x.entry)], x.open ? ["Abhi", usd(pxNow(t))] : ["Band hui", usd(x.exit)], x.open ? ["Stop loss", usd(x.stop)] : ["Lot", String(+x.lots)]];
    r.append(el("summary", "", el("span", "", badge(x.side), el("small", "", x.open ? "Khuli hai" : [...new Set([kday(at), kday(srv(x.exit_time))])].join(" se "))), el("span", "", usd(x.lots * OZ * x.entry, 0)), el("span", "", usd(x.risk, 0)), el("span", "pr " + tone(pr), sg(pr, 0))),
      kv(f), el("p", "why", [x.reason && x.reason + ".", x.result].filter(Boolean).join(" ")));
    r.dataset.k = k; r.open = keep.has(k); return r;
  }));
  $("tn").textContent = "Amount trade ki poori qeemat hai. Lagaya woh raqam hai jo stop loss lagne par jayegi. Trade par tap karo to poori detail khulegi.";
}

/* ---------- Chart ---------- */
let chart = null, candles = null, marks = null, lines = [], fed = "";
function drawPrice() {
  const d = data(), s = d.status, v = quote ? quote.bid : s.price; if (v == null) return;
  const old = +$("px").dataset.v; $("px").textContent = usd(v);
  if (old && old !== v) { const e = $("px"); e.className = v > old ? "u" : "d"; setTimeout(() => { e.className = ""; }, 350); }
  $("px").dataset.v = v;
  const ref = d.bars.length > 6 && +d.bars[d.bars.length - 6][4];
  if (ref) { const c = v - ref; $("chg").className = tone(c); $("chg").textContent = (c > 0 ? "+" : "-") + num(c) + " (" + num(100 * c / ref) + "%) 24 ghante mein"; }
  if (candles && s.cur) { const [t, o, h, l] = s.cur; candles.update({ time: utc(t) + 18000, open: o, high: Math.max(h, v), low: Math.min(l, v), close: v }); }
}
function drawChart() {
  if (!window.LightweightCharts) return;
  const L = LightweightCharts, d = data(), s = d.status, t = s.trade;
  if (!chart) {
    chart = L.createChart($("ch"), { autoSize: true, layout: { background: { color: "#0f1624" }, textColor: "#9caac2", fontFamily: "Archivo, sans-serif", fontSize: 12 }, grid: { vertLines: { color: "#1a2336" }, horzLines: { color: "#1a2336" } }, rightPriceScale: { borderColor: "#29344b" }, timeScale: { borderColor: "#29344b", timeVisible: true, secondsVisible: false, rightOffset: 4, barSpacing: 8 }, crosshair: { mode: 0 }, handleScroll: { vertTouchDrag: false }, localization: { priceFormatter: (p) => num(p) } });
    candles = chart.addSeries(L.CandlestickSeries, { upColor: "#25c98f", downColor: "#ff6371", wickUpColor: "#25c98f", wickDownColor: "#ff6371", borderVisible: false, priceLineColor: "#ecbc4b", autoscaleInfoProvider: (f) => { const r = f(); if (!r || !r.priceRange) return r; for (const x of lines) { r.priceRange.minValue = Math.min(r.priceRange.minValue, x.v); r.priceRange.maxValue = Math.max(r.priceRange.maxValue, x.v); } return r; } });
    marks = L.createSeriesMarkers(candles, []);
  }
  const key = d.bars[d.bars.length - 1][0] + ":" + (s.cur && s.cur[0]);
  const lv = t ? [[t.entry, "Entry", "#9caac2"], [t.stop, "Stop", "#ff6371"]] : [[s.top, "Buy", "#25c98f"], [s.bottom, "Sell", "#ff6371"]];
  for (const x of lines) candles.removePriceLine(x.l);
  lines = lv.filter((x) => x[0] != null).map(([v, title, color]) => ({ v, l: candles.createPriceLine({ price: v, title, color, lineWidth: 1, lineStyle: 2, axisLabelVisible: true }) }));
  if (fed !== key) { fed = key; candles.setData(d.bars.filter((b) => !s.cur || b[0] < s.cur[0]).map(([a, o, h, l, c]) => ({ time: utc(+a) + 18000, open: +o, high: +h, low: +l, close: +c }))); }
  const bar = (iso) => { const x = Date.parse(iso + "Z") / 1000; return utc(x - x % 14400) + 18000; }, first = utc(+d.bars[0][0]) + 18000, up = "#25c98f", dn = "#ff6371";
  marks.setMarkers([...(t ? [t] : []), ...d.trades].flatMap((x) => { const b = x.side === "BUY"; return [{ time: bar(x.entry_time || x.time), position: b ? "belowBar" : "aboveBar", shape: b ? "arrowUp" : "arrowDown", color: b ? up : dn, text: b ? "Buy" : "Sell" }, x.exit_time && { time: bar(x.exit_time), position: b ? "aboveBar" : "belowBar", shape: "circle", color: "#ecbc4b", text: sg(x.profit, 0) }]; }).filter((x) => x && x.time >= first).sort((a, b) => a.time - b.time));
}

/* ---------- Details ---------- */
const row = (a, b, c, txt) => { const r = el("div", "row", el("span", "", a), el("b", c || "", b || "")); if (txt) r.append(el("p", "", txt)); return r; };
const fill = (id, rows, none) => $(id).replaceChildren(...(rows.length ? rows : [el("p", "m", none)]));
function drawDetails() {
  const d = real, s = d.status, k = d.calls.filter((x) => x.ok !== null).slice(0, 60).reverse(), y = k.filter((x) => x.ok).length;
  fill("log", d.log.slice(0, 10).map((x) => row(x.text, "", "", kfull(Date.parse(x.at)))), "Abhi kuch nahi.");
  fill("notes", d.notes.slice(0, 5).map((n) => row(dstr(n.day), { theek: "Theek", dhyan: "Dhyan do", masla: "Masla" }[n.level], n.level === "masla" ? "dn" : n.level === "theek" ? "up" : "", n.text)), "Roz ka pehla note jald aayega.");
  $("ap").textContent = k.length ? Math.round(100 * y / k.length) + "%" : "--";
  $("at").textContent = k.length + " din mein " + y + " sahi. 50% ka matlab sikka uchhalna hai, is liye bot is par trade nahi karta.";
  $("strip").setAttribute("aria-label", $("at").textContent); $("strip").replaceChildren(...k.map((x) => { const i = el("i", x.ok ? "y" : ""); i.title = dstr(x.day); return i; }));
  fill("news", (s.news || []).map((n) => row(n[1], "", "", kfull(Date.parse(n[0])) + ". 30 minute pehle aur baad nayi trade nahi.")), "Agle 3 din koi bari US news nahi.");
  fill("heads", (s.heads || []).map((h) => { const a = el("a", "", h[0]); if (/^https:\/\//.test(h[1])) { a.href = h[1]; a.target = "_blank"; a.rel = "noreferrer"; } const r = el("div", "row", a); a.style.gridColumn = "1/-1"; return r; }), "Khabrein abhi nahi mili.");
  fill("errs", d.errors.map((e) => row(e.text, "", "", kfull(Date.parse(e.at)))), "Koi ghalti nahi.");
  const b = d.backtest; $("btS").hidden = !b || !b.years;
  if (b && b.years) {
    const pc = (v) => (v > 0 ? "+" : "") + Math.round(v) + "%", n = b.years.map((v) => [v.y, parseFloat(v.r)]), mx = Math.max(...n.map((v) => Math.abs(v[1])));
    $("btH").textContent = `Purane data par ${pc(b.ret)}, sirf gold rakhna ${pc(b.hold)}`;
    $("btP").textContent = `${b.start_day.slice(0, 4)} se ${b.end_day.slice(0, 4)}: ${b.trades} trades, ${Math.round(b.win)}% jeeti, sab se bari giravat ${num(b.dd, 1)}%. 1R = ek trade ka risk. Purana natija aage ki guarantee nahi.`;
    $("bt").replaceChildren(...n.map(([yy, r]) => { const l = el("div", "l"), g = el("div", "r"), i = el("i"); i.style.width = 100 * Math.abs(r) / mx + "%"; (r < 0 ? l : g).append(i); return el("div", "yr", el("span", "m", String(yy)), l, g, el("b", r < 0 ? "dn" : "up", (r > 0 ? "+" : "") + r + "R")); }));
  }
}
function tick() { if (real) $("seen").textContent = `Bot ne aakhri dafa ${ago(Math.max(0, (Date.parse(real.now) - Date.parse(real.status_at) + Date.now() - real.seen) / 1000))} pehle market dekhi. Har 30 second mein dekhta hai, PC band ho tab bhi.`; }
function draw() { $("codeS").hidden = true; $("nav").hidden = false; $("demo").hidden = !sample; const det = $("nD").hasAttribute("aria-current"); $("vT").hidden = det; $("vD").hidden = !det; drawTop(); drawTrades(); if (!det) drawChart(); drawDetails(); tick(); }

/* Namoona: saaf likha hota hai ke asli nahi, aur kahin save nahi hota */
function showSample() {
  const s = real.status, v = quote ? quote.ask : s.price, B = real.bars, at = (i) => new Date(+B[B.length - i][0] * 1000).toISOString().slice(0, 19);
  const mk = (side, lots, i, j, dist, r) => { const e = +B[B.length - i][1], dir = side === "BUY" ? 1 : -1, risk = lots * OZ * dist; return { side, lots, entry: e, exit: e + dir * dist * r, risk, profit: risk * r, entry_time: at(i), exit_time: at(j), reason: "4-ghante ki candle hadd ke bahar band hui", result: r > 0 ? "Trend chala aur trailing stop ne munafa bachaya." : "Breakout jhoota nikla. Nuqsan plan ke andar raha." }; };
  const trades = [mk("BUY", 0.07, 16, 12, 70, -1), mk("SELL", 0.07, 44, 24, 71, 2.1), mk("SELL", 0.06, 70, 62, 82, -0.4)], profit = trades.reduce((a, x) => a + x.profit, 0), entry = +(v + 26.4).toFixed(2);
  const t = { side: "SELL", lots: 0.07, entry, stop: +(entry + 70.2).toFixed(2), risk: 491.4, time: at(7), profit: 26.4 * 7, reason: "4-ghante ki candle hadd ke bahar band hui" };
  sample = { ...real, status: { ...s, trade: t, balance: s.start + profit, today: 62, halted: false }, trades, totals: { n: 3, win: 1, profit, risk: trades.reduce((a, x) => a + x.risk, 0) } };
  draw(); scrollTo(0, 0);
}
$("demoX").addEventListener("click", () => { sample = null; draw(); scrollTo(0, 0); });

/* ---------- Data ---------- */
const clean = (x) => (String(x).match(/(?:#k=|^\s*)([\w-]{16,64})\s*$/) || [])[1] || "";
let key = clean(location.hash);
if (key) { store.set("goldbot-code", key); history.replaceState(null, "", location.pathname); } else key = store.get("goldbot-code") || "";
const ask = (x) => { $("codeH").textContent = x; $("codeS").hidden = false; $("vT").hidden = $("vD").hidden = $("nav").hidden = $("demo").hidden = true; $("live").className = "live"; $("liveT").textContent = ""; };
async function api(body, q = "") {
  const r = await fetch(API + q, { method: body ? "POST" : "GET", headers: { "x-goldbot-view": key, ...(body ? { "content-type": "application/json" } : {}) }, body: body && JSON.stringify(body), signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw { status: r.status };
  return r.json();
}
const offline = () => { $("live").className = "live bad"; $("liveT").textContent = real ? "Net nahi, purana data" : "Net nahi"; };
async function load() {
  if (busy) return; if (!key) return ask("Apna code daalo"); busy = true;
  try { const r = await api(); pub = r.push; r.d.seen = Date.now(); real = r.d; if (sample) { sample.now = real.now; } draw(); store.set("goldbot-data", JSON.stringify(real)); setup(); }
  catch (e) { if (e && e.status === 401) { real = null; ask("Yeh code sahi nahi"); } else { console.error(e); offline(); } }
  busy = false;
}
async function live() {
  if (!real || !key || document.visibilityState !== "visible") return;
  try { quote = await api(null, "?q=price"); drawTop(); const t = data().status.trade; if (t) drawTrades(); } catch { /* agli dafa */ }
}
$("codeF").addEventListener("submit", (e) => { e.preventDefault(); const k = clean($("code").value); if (!k) return ask("Yeh code sahi nahi"); key = k; store.set("goldbot-code", k); load(); });
for (const [a, b] of [["nT", "nD"], ["nD", "nT"]]) $(a).addEventListener("click", () => { $(a).setAttribute("aria-current", "page"); $(b).removeAttribute("aria-current"); draw(); scrollTo(0, 0); });

/* ---------- Phone alert aur install ---------- */
const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1), app = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true, can = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
let sw = null, prompt0 = null, note = "";
const b64 = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)), sub = async () => sw && can ? sw.pushManager.getSubscription() : null;
async function setup() {
  const x = await sub().catch(() => null), on = !!x && Notification.permission === "granted" && store.get("goldbot-alert") === "on", no = can && Notification.permission === "denied", ip = ios && !app, inst = !!prompt0 && !app;
  $("on").hidden = on || no || !can || !sw; $("inst").hidden = !(on && inst); $("cc").hidden = !ip; $("ask").hidden = on && !inst && !ip; $("test").hidden = !on;
  $("askH").textContent = on && inst ? "GoldBot ko app banao" : "Trade lagte hi phone par alert";
  $("askP").textContent = note || (ip ? "iPhone par: Code copy karo, phir Safari ke Share button se Add to Home Screen. Wahan se kholo, code paste karo aur alert on karo." : no ? "Is site ki notifications band hain. Phone ki settings se Allow karo." : !can ? "Yehi link Chrome mein kholo, yahan alert nahi chalte." : on ? "Home screen par apna icon aa jayega." : "Ek test message foran aayega.");
  $("alP").textContent = on ? "On hai. Trade lagte aur band hote hi is phone par message aayega." : "Abhi on nahi. Trades wale page par On karo dabao.";
}
$("on").addEventListener("click", async () => {
  const b = $("on"); b.disabled = true; note = "";
  try {
    if (await Notification.requestPermission() !== "granted") note = Notification.permission === "denied" ? "" : "Allow nahi hua. Dobara dabao aur Allow karo.";
    else {
      let x = await sub();
      if (x && pub && x.options.applicationServerKey) { const a = new Uint8Array(x.options.applicationServerKey), p = b64(pub); if (a.length !== p.length || a.some((v, i) => v !== p[i])) { await x.unsubscribe(); x = null; } }
      x = x || await sw.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(pub) }); await api({ do: "on", sub: x.toJSON() }); store.set("goldbot-alert", "on");
    }
  } catch (e) { note = e && e.status === 409 ? "10 phone pehle se jude hain." : "Alert on nahi ho saka. Internet dekh kar dobara dabao."; }
  b.disabled = false; setup();
});
$("test").addEventListener("click", async () => {
  const b = $("test"); b.disabled = true;
  try { const r = await api({ do: "test", sub: (await sub()).toJSON() }); $("alP").textContent = r.ok ? "Test bhej diya. Message abhi aana chahiye." : r.later ? "Test thori der mein aayega." : "Yeh phone ab juda hua nahi. Trades wale page par alert dobara on karo."; if (r.gone) store.set("goldbot-alert", "off"); }
  catch (e) { if (e && e.status === 404) { store.set("goldbot-alert", "off"); setup(); } else $("alP").textContent = "Test nahi gaya. Internet dekh kar dobara dabao."; }
  b.disabled = false;
});
addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); prompt0 = e; if (real) setup(); });
addEventListener("appinstalled", () => { prompt0 = null; setup(); });
$("inst").addEventListener("click", async () => { const p = prompt0; if (!p) return; prompt0 = null; p.prompt(); await p.userChoice.catch(() => {}); setup(); });
$("cc").addEventListener("click", async () => { try { await navigator.clipboard.writeText(key); $("cc").textContent = "Copy ho gaya"; } catch { $("cc").textContent = "Copy nahi hua"; } });
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").then(() => navigator.serviceWorker.ready).then((r) => { sw = r; if (real) setup(); }).catch(() => {});

if (key) try { const c = JSON.parse(store.get("goldbot-data")); if (c && c.status && c.log) { real = c; draw(); } } catch { real = null; }
load().then(live);
setInterval(() => { if (document.visibilityState === "visible") load(); }, 30000); setInterval(live, 5000); setInterval(tick, 1000);
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") { load(); live(); } });
}
