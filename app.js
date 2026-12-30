"use strict";
{
const $ = (i) => document.getElementById(i), API = "https://wgtdygjohhjhijaxidzq.supabase.co/functions/v1/goldbot-view", OZ = 100;
const el = (t, c, ...kids) => { const e = document.createElement(t); if (c) e.className = c; e.append(...kids.filter((k) => k != null)); return e; };
const num = (v, d = 2) => Math.abs(+v).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
const usd = (v, d = 2) => (v < 0 ? "-$" : "$") + num(v, d), sg = (v, d = 2) => (+(+v).toFixed(d) > 0 ? "+" : "") + usd(+(+v).toFixed(d), d);
const big = (v, plus) => { const a = Math.abs(v), g = plus && +(+v).toFixed(0) > 0 ? "+" : v < 0 ? "-" : ""; return a >= 1e6 ? g + "$" + num(a / 1e6) + "M" : a >= 1e5 ? g + "$" + num(a / 1e3, 0) + "K" : plus ? sg(v, 0) : usd(v, 0); };
const tone = (v) => { const x = +(+v).toFixed(2); return x > 0 ? "up" : x < 0 ? "dn" : ""; };
const M = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], D = { Sun: "Itwar", Mon: "Peer", Tue: "Mangal", Wed: "Budh", Thu: "Jumerat", Fri: "Juma", Sat: "Hafta" };
const mem = {}, store = { get: (k) => { if (k in mem) return mem[k]; try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { mem[k] = v; try { localStorage.setItem(k, v); } catch { /* band hai */ } } };

// Broaker ka waqt (Eastern Europe) se asli waqt, phir Karachi
const EET = new Intl.DateTimeFormat("en-US", { timeZone: "Europe/Athens", hour: "numeric", hourCycle: "h23" }), KHI = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Karachi", weekday: "short", day: "numeric", month: "numeric", hour: "numeric", minute: "2-digit" });
const utc = (s) => { if (cn()) return s; const u = s - 7200; return +EET.format(u * 1000) === new Date(s * 1000).getUTCHours() ? u : s - 10800; };
const srv = (iso) => cn() ? Date.parse(iso) : utc(Date.parse(iso + "Z") / 1000) * 1000; // coins ka waqt pehle se asli hota hai
const kp = (ms) => Object.fromEntries(KHI.formatToParts(ms).map((x) => [x.type, x.value]));
const kday = (ms) => { const p = kp(ms); return p.day + " " + M[p.month - 1]; }, ktime = (ms) => { const p = kp(ms); return p.hour + ":" + p.minute + " " + p.dayPeriod; };
const kfull = (ms) => D[kp(ms).weekday] + " " + kday(ms) + ", " + ktime(ms), dstr = (s) => { const [, m, d] = s.slice(0, 10).split("-"); return +d + " " + M[m - 1]; };
const ago = (s) => s < 90 ? Math.round(s) + " second" : s < 5400 ? Math.round(s / 60) + " minute" : s < 172800 ? Math.round(s / 3600) + " ghante" : Math.round(s / 86400) + " din";

// Teen market: gold ka hisaab upar se aata hai, coins ka apna alag account hai. Sab safhe usi ka dikhate hain jo chuna ho
const COIN = { btc: ["Bitcoin", "BTC"], eth: ["Ethereum", "ETH"] };
let asset = COIN[store.get("goldbot-asset")] ? store.get("goldbot-asset") : "xau", seenCoin = null;
const cn = () => !sample && asset !== "xau" && !!(real && real.coins && real.coins[asset]), nm = () => cn() ? COIN[asset][0] : "gold", Nm = () => cn() ? COIN[asset][0] : "Gold", oz = () => cn() ? 1 : OZ;
const view = () => { if (!cn()) return real; if (!seenCoin || seenCoin.of !== real || seenCoin.asset !== asset) seenCoin = { ...real, ...real.coins[asset], calls: [], of: real, asset }; return seenCoin; };
let miss = 0, real = null, sample = null, quote = null, busy = null, pub = "", at = 0;
const data = () => sample || view(), who = () => cn() ? asset : "xau", Q = () => quote && quote.of === who() ? quote : null, isOpen = () => Q() ? quote.open : data().status.open;
const pxNow = (t) => { const s = data().status, q = Q(); return t && t.side === "SELL" ? (q ? q.ask : s.ask || s.price) : (q ? q.bid : s.price); };
const pnl = (t) => t ? (t.side === "BUY" ? 1 : -1) * (pxNow(t) - t.entry) * t.lots * oz() : 0;
const NS = "http://www.w3.org/2000/svg", sv = (t, a, x) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (x != null) e.textContent = x; return e; }, set = (e, a) => { for (const k in a) e.setAttribute(k, a[k]); };
const kv = (rows) => { const d = el("dl", "kv"); for (const [k, v] of rows) d.append(el("div", "", el("dt", "", k), el("dd", "", v))); return d; };
const side = (t) => t.side === "BUY" ? "Buy" : "Sell", tola = (v, p) => (v / p / .375).toFixed(1), calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const buzz = (p) => { try { if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(p); } catch { /* theek */ } };
const text = (id, v) => { const e = typeof id === "string" ? $(id) : id; if (e.textContent !== v) e.textContent = v; };
const clk = () => real && real.seen ? Date.now() + Date.parse(real.now) - real.seen : Date.now(); // server ka waqt, phone ki ghari ghalat ho tab bhi sahi
let toastT = 0; const toast = (x) => { $("toast").textContent = x; clearTimeout(toastT); toastT = setTimeout(() => { $("toast").textContent = ""; }, 2600); };
// Sirf wohi hissa dobara banta hai jo badla ho: ungli ke neeche se button ghaib nahi hota
const sigs = {}, put = (id, sig, make) => { const k = JSON.stringify(sig); if (sigs[id] === k) return false; sigs[id] = k; make($(id)); return true; };
// Ghoomti ginti. Har hindsa apni asli chaurai leta hai, warna "1" ke gird khali jagah rehti hai
let WD = null; const widths = () => { const x = document.createElement("canvas").getContext("2d"); x.font = "600 100px Outfit, sans-serif"; WD = {}; for (let i = 0; i < 10; i++) WD[i] = x.measureText(String(i)).width / 100 + "em"; for (const r of document.querySelectorAll(".roll")) { const e = r.parentElement; if (!e._x || e._f) continue; [...e._x].forEach((c, i) => { if (WD[c]) r.children[i].style.width = WD[c]; }); } };
function roll(e, x, fix) {
  if (e._x === x) return; e._f = fix; const old = e._x; e._x = x; let r = e.firstElementChild;
  if (!r || !r.classList.contains("roll")) { r = el("span", "roll"); r.setAttribute("role", "text"); e.replaceChildren(r); }
  r.setAttribute("aria-label", x);
  if (!old || old.length !== x.length || [...x].some((c, i) => /\d/.test(c) !== /\d/.test(old[i]))) {
    const from = old ? old.replace(/\D/g, "").padStart(20, "0").slice(-x.replace(/\D/g, "").length) : ""; let n = 0;
    r.replaceChildren(...[...x].map((c) => { if (!/\d/.test(c)) return el("span", "", c); const col = el("span"); for (let i = 0; i < 10; i++) col.append(el("i", "", String(i))); col.style.setProperty("--n", from[n++] || 0); return el("span", "dg", col); }));
    for (const c of r.children) c.setAttribute("aria-hidden", "true"); void r.offsetHeight;
  }
  [...x].forEach((c, i) => { const k = r.children[i]; if (/\d/.test(c)) { k.firstChild.style.setProperty("--n", c); if (WD && !fix) k.style.width = WD[c]; } else if (k.textContent !== c) k.textContent = c; });
}

/* ---------- Home ---------- */
// Market kyun band hai: price nahi mil rahi, roz ka waqfa, chhutti ya hafta
const NY = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", weekday: "short", hour: "numeric", hourCycle: "h23" });
function why() {
  const s = data().status; if (isOpen()) return ""; if ((Q() ? quote.shut : s.shut) === false) return "price";
  const p = Object.fromEntries(NY.formatToParts(clk()).map((x) => [x.type, x.value])), h = +p.hour, d = p.weekday; return h === 17 && !["Fri", "Sat", "Sun"].includes(d) ? "waqfa" : "band";
}
const WHY = { price: ["Price nahi mil rahi", "Price dene wali jagah jawab nahi de rahi. Bot khud har 30 second mein dobara dekhta hai."], waqfa: ["Market ka waqfa hai", "Gold ki market roz raat ek ghante ke liye rukti hai. Khulte hi bot khud chal parega."], band: ["Market band hai", "Gold ki market Peer se Juma khulti hai. Khulte hi bot khud chal parega."] };
let R = {};
const ARROW = "M6 18L18 6M9 6h9v9", dirIcon = (t) => { const s = sv("svg", { viewBox: "0 0 24 24", "aria-hidden": "true" }); s.append(sv("path", { d: ARROW })); return el("span", "dir " + (t.side === "BUY" ? "b" : "s"), s); };
const pill = (v) => el("span", "pill " + tone(v), sg(v, 0));
function home() {
  const d = data(), s = d.status, t = s.trade;
  put("pos", [t && [t.time, t.stop], s.top, s.bottom, s.halted, why(), s.cur && s.cur[0]], (box) => {
    R = { lp: R.lp, ln: R.ln, ob: R.ob, ov: R.ov };
    if (t) {
      R.pnl = el("div", "pnl"); R.pct = el("span", "pill"); R.now = el("b"); const cell = (k, v) => el("div", "", el("span", "", k), typeof v === "string" ? el("b", "", v) : v);
      return box.replaceChildren(el("div", "hh", el("h2", "", side(t) + " " + nm() + " khuli hai"), R.pct), R.pnl, el("div", "duo", cell("Amount", usd(t.lots * oz() * t.entry, 0)), cell("Lagaye", usd(t.risk, 0)), cell("Trade lagi", usd(t.entry)), cell(Nm() + " abhi", R.now), cell("Stop loss", usd(t.stop)), cell("Kab lagi", kday(srv(t.time)) + ", " + ktime(srv(t.time)).replace(":00", ""))));
    }
    if (s.halted || !isOpen() || !s.cur) return box.replaceChildren(el("h2", "", s.halted ? "Bot ruka hua hai" : WHY[why() || "band"][0]), el("p", "say", s.halted ? "Demo balance 12% gir gaya tha, is liye nayi trades band hain." : WHY[why() || "band"][1]));
    R.end = utc(s.cur[0]) * 1000 + 144e5; R.cd = el("div"); R.arc = sv("circle", { cx: 33, cy: 33, r: 28, stroke: "#c1ff3d", "stroke-linecap": "round", pathLength: 1, "stroke-dasharray": "1 1" }); const g = sv("svg", { viewBox: "0 0 66 66", "aria-hidden": "true" }); g.append(sv("circle", { cx: 33, cy: 33, r: 28, stroke: "#292b25" }), R.arc);
    R.sd = el("span"); R.bd = el("span"); R.sb = el("div", "", el("span", "", "Sell lagegi"), el("b", "", s.bottom == null ? "--" : usd(s.bottom)), R.sd); R.bb = el("div", "", el("span", "", "Buy lagegi"), el("b", "", s.top == null ? "--" : usd(s.top)), R.bd);
    box.replaceChildren(el("div", "hh", R.hd = el("h2", "", "Agla faisla"), el("span", "m", ktime(R.end) + " par")), el("div", "cdn", R.cd, g), el("div", "duo", R.sb, R.bb));
  });
  list(); tickHome(); clock();
}
function stat() { // upar wali line: har safhe par
  if (off || !real) return; const d = data(), px = pxNow(null);
  const wait = !sample && (!real.fresh || Date.now() - real.seen > 9e4), dead = !sample && !wait && (Date.parse(d.now) - Date.parse(d.status_at) + Date.now() - d.seen) / 1000 > 1200, o = isOpen();
  $("live").className = "live " + (dead ? "bad" : o && !wait ? "on" : ""); text("liveT", wait ? "Aa raha hai" : dead ? "Bot khamosh hai" : o ? "Live, " + nm() + " " + usd(px) : why() === "price" ? "Price nahi mil rahi" : "Market band");
}
function tickHome() {
  const d = data(), s = d.status, t = s.trade, p = pnl(t), eq = s.balance + p, day = s.today + (t ? p - t.profit : 0), px = pxNow(null); if (px == null) return;
  roll($("bal"), usd(eq)); text("day", sg(day)); const T = +d.totals.profit + p; text("tot", sg(T) + (T ? " (" + (T < 0 ? "-" : "") + num(100 * T / s.start, 1) + "%)" : ""));
  text("tola", cn() ? num(eq / px, 3) + " " + Nm() + " ke barabar" : tola(eq, px) + " tola sone ke barabar"); text("balH", cn() ? "Demo balance, " + Nm() : "Demo balance, Gold"); const h = $("hero").classList; h.toggle("up", !!t && p > 0); h.toggle("dn", !!t && p < 0); boss(!!t && p < 0);
  const all = book(1e9), L = all.reduce((q, x) => q + x.risk, 0), B = all.reduce((q, x) => q + x.got, 0);
  roll($("lA"), big(L)); roll($("lB"), big(B, 1)); $("lZ").className = tone(B); text("lAn", all.length ? all.length + (all.length === 1 ? " trade" : " trades") : "abhi koi trade nahi"); text("lBn", all.length ? per100(L, B) : "trade ke baad");
  if (t && R.pnl) { roll(R.pnl, sg(p)); R.pnl.className = "pnl " + tone(p); { const q = Math.round(100 * p / t.risk); text(R.pct, (q > 0 ? "+" : "") + (q || 0) + "%"); } R.pct.className = "pill " + tone(p); text(R.now, usd(pxNow(t))); }
  if (R.sd) { const a = px - s.bottom, b = s.top - px; text(R.sd, a > 0 ? "$" + num(a) + " door" : ktime(R.end).replace(":00", "") + " ka intezar"); text(R.bd, b > 0 ? "$" + num(b) + " door" : ktime(R.end).replace(":00", "") + " ka intezar"); R.sb.className = a <= b ? "hot" : ""; R.bb.className = b < a ? "hot" : ""; }
  stat();
  if (at === 0) candle ? tickCandle() : line();
}
function clock() { if (R.end) { const l = Math.max(0, Math.round((R.end - clk()) / 1000)), z = (n) => String(n).padStart(2, "0"); roll(R.cd, z(Math.floor(l / 3600)) + ":" + z(Math.floor(l / 60) % 60) + ":" + z(l % 60), true); R.arc.setAttribute("stroke-dashoffset", Math.min(1, l / 14400)); text(R.hd, l ? "Agla faisla" : "Faisla ho raha hai"); if (l === 0 && !R.asked) { R.asked = 1; setTimeout(load, 6000); } } if (at === 3) seen(); }
const per100 = (l, b) => l ? "har $100 par " + sg(100 * b / l, 0) : "";

/* ---------- Gold ka chart ---------- */
let span = 60, candle = false, G = null, pts = [], scrub = null;
function line() {
  const d = data(), s = d.status, t = s.trade, v = pxNow(null), W = $("plot").clientWidth, H = 226, g = $("ln"); g.setAttribute("aria-label", Nm() + " ki price"); if (!W || v == null) return;
  const src = d.bars.filter((x) => !s.cur || x[0] < s.cur[0]).slice(-(cn() ? Math.round(span * 7 / 5) : span)), step = Math.ceil(src.length / 64), b = src.filter((_, i) => (src.length - 1 - i) % step === 0).map((x) => [utc(+x[0]) * 1000 + 144e5, +x[4]]); b.push([Date.now(), v]); if (b.length < 2) return caption(usd(v), Nm() + ", chart jama ho raha hai");
  const lv = t ? [["Trade lagi", t.entry], ["Stop loss", t.stop]] : [["Buy", s.top], ["Sell", s.bottom]], vals = b.map((x) => x[1]).concat(lv.map((x) => x[1]).filter((x) => x != null)), lo = Math.min(...vals), hi = Math.max(...vals), X = (i) => (W - 30) * i / (b.length - 1), Y = (q) => 24 + (H - 50) * (hi - q) / ((hi - lo) || 1);
  if (!G) {
    const lg = sv("linearGradient", { id: "lf", x1: 0, x2: 0, y1: 0, y2: 1 }); lg.append(sv("stop", { offset: 0, "stop-color": "#c1ff3d", "stop-opacity": .28 }), sv("stop", { offset: 1, "stop-color": "#c1ff3d", "stop-opacity": 0 })); const df = sv("defs", {}); df.append(lg);
    G = { f: sv("path", { fill: "url(#lf)" }), l: [0, 1].map(() => [sv("line", { x1: 0, stroke: "#6d7066", "stroke-dasharray": "2 6", "stroke-linecap": "round" }), sv("text", {})]), p: sv("path", { fill: "none", stroke: "#c1ff3d", "stroke-width": 2.6, "stroke-linejoin": "round", "stroke-linecap": "round", pathLength: 1 }), dots: sv("g", { fill: "#1a1b17", stroke: "#c1ff3d", "stroke-width": 2 }), h: sv("circle", { r: 9, fill: "#c1ff3d", class: "pls" }), e: sv("circle", { r: 5, fill: "#c1ff3d" }), sl: sv("line", { y1: 0, y2: H, stroke: "#fff", "stroke-width": 1, opacity: 0 }), sd: sv("circle", { r: 6, fill: "#fff", opacity: 0 }) };
    g.replaceChildren(df, G.f, ...G.l.map((x) => x[0]), G.p, G.dots, G.h, G.e, ...G.l.map((x) => x[1]), G.sl, G.sd); if (!calm) { G.p.setAttribute("class", "draw"); setTimeout(() => { if (G) G.p.removeAttribute("class"); }, 1300); }
  }
  g.setAttribute("viewBox", `0 0 ${W} ${H}`); pts = b.map((x, i) => [X(i), Y(x[1]), x[0], x[1]]);
  let p = "M" + pts[0][0] + " " + pts[0][1].toFixed(1); for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], m = (x0 + x1) / 2; p += `C${m.toFixed(1)} ${y0.toFixed(1)} ${m.toFixed(1)} ${y1.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`; }
  const e = pts[pts.length - 1]; G.p.setAttribute("d", p); G.f.setAttribute("d", p + `V${H}H0Z`); set(G.h, { cx: e[0], cy: e[1] }); set(G.e, { cx: e[0], cy: e[1] });
  const nth = Math.max(4, Math.round(pts.length / 9)), dk = pts.filter((_, i) => i && i % nth === 0 && i < pts.length - 2); while (G.dots.childElementCount < dk.length) G.dots.append(sv("circle", { r: 3.4 })); while (G.dots.childElementCount > dk.length) G.dots.lastChild.remove(); dk.forEach((q, i) => set(G.dots.children[i], { cx: q[0], cy: q[1] }));
  const yy = lv.map((x) => x[1] == null ? -50 : Y(x[1])), tight = Math.abs(yy[0] - yy[1]) < 34;
  lv.forEach(([n, q], i) => { const [l, x] = G.l[i], y = q == null ? -50 : Y(q); set(l, { y1: y, y2: y, x2: W }); const near = Math.abs(y - e[1]) < 30; set(x, { y: (tight ? yy[i] > yy[1 - i] || (yy[0] === yy[1] && i) : y > H / 2) ? y + 17 : y - 8, x: near ? 16 : W - 14, "text-anchor": near ? "start" : "end" }); if (q != null) text(x, n + " " + num(q)); });
  const q = scrub == null ? null : pts.reduce((a, x) => Math.abs(x[0] - scrub) < Math.abs(a[0] - scrub) ? x : a), dif = v - b[0][1];
  if (q) { set(G.sl, { x1: q[0], x2: q[0], opacity: .5 }); set(G.sd, { cx: q[0], cy: q[1], opacity: 1 }); } else { G.sl.setAttribute("opacity", 0); G.sd.setAttribute("opacity", 0); }
  caption(q ? usd(q[3]) : usd(v), q ? kfull(q[2]) : Nm() + ", " + (dif < 0 ? "-" : "+") + "$" + num(dif) + " is arse mein");
}
const caption = (a, b) => { const c = $("cap"); if (!c.firstChild) c.append("", el("small")); if (c.firstChild.nodeType !== 3) c.prepend(""); c.firstChild.data = a; text(c.querySelector("small"), b); };
let chart = null, candles = null, marks = null, lines = [], fed = "", lib = null;
// Chhoti candles (1 minute se 1 ghanta) server se aati hain, aakhri candle live price ke sath hilti hai. 4 ghante wali bot ki apni candles hain
const TF = { 60: "1 minute ki", 300: "5 minute ki", 3600: "1 ghante ki", 14400: "4 ghante ki" }, mk = () => who(), tfOf = () => { const v = +store.get("goldbot-tf-" + mk()); return TF[v] ? v : cn() ? 60 : 14400; };
let tf = 14400, fine = null, fineBusy = "";
const small = () => tf !== 14400 && !sample, fkey = () => mk() + ":" + tf;
async function loadFine() {
  if (!small() || !candle || at !== 0 || document.hidden) return; const k = fkey(); if (fineBusy === k) return; fineBusy = k;
  try { const r = await api(null, "?q=bars&a=" + mk() + "&s=" + tf); if (!Array.isArray(r.b)) throw new Error("candles"); if (k === fkey() && small()) { fine = { k, b: r.b, at: Date.now() }; fed = ""; await drawChart(); } } catch { /* agli dafa */ } finally { if (fineBusy === k) fineBusy = ""; }
}
function setTf(v) { tf = v; for (const b of $("tf").children) b.setAttribute("aria-pressed", String(+b.dataset.s === tf)); }
const script = (src) => new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });
const zoom = () => { const n = small() ? (fine && fine.k === fkey() ? fine.b.length : 0) : data().bars.length; if (small()) return chart.timeScale().setVisibleLogicalRange({ from: n - 60, to: n + 4 }); chart.timeScale().setVisibleLogicalRange({ from: n - (cn() ? Math.round(span * 7 / 5) : span), to: n + 3 }); };
function tickCandle() {
  const s = data().status, v = pxNow(null); if (v == null) return;
  if (small()) {
    const ok = fine && fine.k === fkey(); caption(usd(v), Nm() + ", " + TF[tf] + " candles" + (ok ? (fine.b.length < 5 ? ", abhi jama ho rahi hain" : "") : " aa rahi hain")); if (!ok || !candles || !isOpen() || fed !== "f" + fkey()) return;
    const t = Math.floor(clk() / 1000 / tf) * tf, l = fine.b[fine.b.length - 1]; let x = l;
    if (!l || t > l[0]) fine.b.push(x = [t, v, v, v, v]); else { l[2] = Math.max(l[2], v); l[3] = Math.min(l[3], v); l[4] = v; }
    return candles.update({ time: x[0] + 18000, open: x[1], high: x[2], low: x[3], close: x[4] });
  } if (candles && s.cur && fed.startsWith(who())) { const [t, o, h, l] = s.cur; candles.update({ time: utc(t) + 18000, open: o, high: Math.max(h, v), low: Math.min(l, v), close: v }); } caption(usd(v), Nm() + ", har candle 4 ghante");
}
async function drawChart() {
  if (!window.LightweightCharts) await (lib = lib || script("chart.js").catch((e) => { lib = null; throw e; }));
  const L = LightweightCharts, d = data(), s = d.status, t = s.trade;
  if (!chart) {
    chart = L.createChart($("ch"), { autoSize: true, layout: { background: { color: "#1a1b17" }, textColor: "#a3a69b", fontFamily: "Outfit, sans-serif", fontSize: 12 }, grid: { vertLines: { visible: false }, horzLines: { color: "#262822" } }, rightPriceScale: { borderVisible: false }, timeScale: { borderVisible: false, timeVisible: true, secondsVisible: false }, crosshair: { mode: 0 }, handleScroll: { vertTouchDrag: false }, localization: { priceFormatter: (p) => num(p) } });
    candles = chart.addSeries(L.CandlestickSeries, { upColor: "#c1ff3d", downColor: "#ff4257", wickUpColor: "#c1ff3d", wickDownColor: "#ff4257", borderVisible: false, priceLineColor: "#fff" });
    marks = L.createSeriesMarkers(candles, []);
  }
  const sm = small(), have = sm && fine && fine.k === fkey(); if (sm && (!have || Date.now() - fine.at > 25000)) loadFine();
  const k = sm ? (have ? "f" + fkey() : "-") : who() + (d.bars.length ? d.bars[d.bars.length - 1][0] : "") + ":" + (s.cur && s.cur[0]);
  for (const x of lines) candles.removePriceLine(x);
  lines = (t ? [[t.entry, "Trade lagi"], [t.stop, "Stop"]] : [[s.top, "Buy"], [s.bottom, "Sell"]]).filter((x) => x[0] != null).map(([price, title]) => candles.createPriceLine({ price, title, color: "#8b8e82", lineWidth: 1, lineStyle: 1, axisLabelVisible: true }));
  if (fed !== k) { const near = fed === "" && chart.at === fkey() && chart.timeScale().getVisibleLogicalRange(); fed = k; candles.setData(sm ? (have ? fine.b.map(([a, o, h, l, c]) => ({ time: a + 18000, open: o, high: h, low: l, close: c })) : []) : d.bars.filter((b) => !s.cur || b[0] < s.cur[0]).map(([a, o, h, l, c]) => ({ time: utc(+a) + 18000, open: +o, high: +h, low: +l, close: +c }))); if (near && sm) chart.timeScale().setVisibleLogicalRange(near); else if (!sm || have) { zoom(); chart.at = fkey(); } }
  const bar = (iso) => { if (sm) { const x = srv(iso) / 1000; return x - x % tf + 18000; } const x = Date.parse(cn() ? iso : iso + "Z") / 1000; return utc(x - x % 14400) + 18000; }, first = sm ? (have && fine.b.length ? fine.b[0][0] + 18000 : Infinity) : utc(+d.bars[0][0]) + 18000;
  marks.setMarkers([...(t ? [t] : []), ...d.trades].flatMap((x) => { const b = x.side === "BUY"; return [{ time: bar(x.entry_time || x.time), position: b ? "belowBar" : "aboveBar", shape: b ? "arrowUp" : "arrowDown", color: "#fff", text: side(x) }, x.exit_time && { time: bar(x.exit_time), position: b ? "aboveBar" : "belowBar", shape: "circle", color: x.profit > 0 ? "#c1ff3d" : "#ff4257", text: sg(x.profit, 0) }]; }).filter((x) => x && x.time >= first).sort((a, b) => a.time - b.time));
  tickCandle();
}
{ const f = (e) => { scrub = e.clientX - $("plot").getBoundingClientRect().left; line(); }, end = () => { if (scrub != null) { scrub = null; line(); } };
  $("ln").addEventListener("pointerdown", (e) => { buzz(6); f(e); }); $("ln").addEventListener("pointermove", (e) => { if (scrub != null) f(e); }); for (const k of ["pointerup", "pointercancel", "pointerleave"]) $("ln").addEventListener(k, end); }

/* ---------- Kamai: har tukra ek trade, lambai = kitne lagaye ---------- */
const hue = (v) => tone(v) === "up" ? "#c1ff3d" : tone(v) ? "#e2263d" : "#7d8074";
let days = 1e9, pick = null, grow = 0, sweep = 0;
function book(n) {
  const d = data(), t = d.status.trade, today = kday(clk());
  return [...(t ? [{ side: t.side, risk: +t.risk, got: pnl(t), at: clk(), open: true, id: "o" }] : []), ...d.trades.map((x) => ({ side: x.side, risk: +x.risk, got: +x.profit, at: srv(x.exit_time), id: x.entry_time }))].filter((x) => x.open || (n === 0 ? kday(x.at) === today : x.at >= clk() - n * 864e5));
}
function arc(a, b, R, q) { const P = (g, w) => (150 + w * Math.sin(g)).toFixed(2) + " " + (150 - w * Math.cos(g)).toFixed(2), big = b - a > Math.PI ? 1 : 0; return `M${P(a, R)}A${R} ${R} 0 ${big} 1 ${P(b, R)}L${P(b, q)}A${q} ${q} 0 ${big} 0 ${P(a, q)}Z`; }
function ring(b) {
  const seg = b.length ? b.slice().reverse() : [{ risk: 1, none: true }], sum = seg.reduce((q, x) => q + x.risk, 0), gap = seg.length > 1 ? .05 : 0; let a = 0;
  $("rs").replaceChildren(...seg.map((x) => { const w = 2 * Math.PI * x.risk / sum * grow, on = pick === x.id, e = sv("path", { d: arc(a + gap / 2, Math.max(a + gap / 2 + .001, a + w - gap / 2 - (gap ? 0 : .0002)), on ? 149 : 142, 92), fill: x.none ? "#292b25" : hue(x.got), opacity: pick && !on ? .35 : 1, "data-id": x.id || "", "stroke-linejoin": "round", "stroke-width": x.none ? 0 : 5, stroke: x.none ? "none" : hue(x.got) }); a += w; return e; }));
}
function kamai(enter) {
  const b = book(days), S = (f, k) => b.filter(f).reduce((q, x) => q + x[k], 0), L = S(() => 1, "risk"), T = S(() => 1, "got"), W = b.filter((x) => tone(x.got) === "up").length, N = b.filter((x) => tone(x.got) === "dn").length, cur = b.find((x) => x.id === pick);
  if (enter && !calm) { cancelAnimationFrame(sweep); const t0 = performance.now(), f = (t) => { const k = Math.min(1, (t - t0) / 750); grow = 1 - Math.pow(1 - k, 3); ring(book(days)); if (k < 1) sweep = requestAnimationFrame(f); }; grow = 0; sweep = requestAnimationFrame(f); sigs.rs = ""; }
  else if (grow === 0) grow = 1;
  if (!enter || calm) put("rs", [days, pick, b.map((x) => [x.id, tone(x.got)]), data() === sample], () => ring(b));
  $("rs").setAttribute("aria-label", `${b.length} trades, lagaye ${usd(L, 0)}, banaye ${sg(T, 0)}`);
  text("m1", cur ? side(cur) + (cur.open ? ", khuli hai" : ", " + kday(cur.at)) : "Banaye"); roll($("m2"), big(cur ? cur.got : T, 1)); $("m2").className = tone(cur ? cur.got : T); text("m3", (cur ? usd(cur.risk, 0) : usd(L, 0)) + " lagaye");
  put("leg", [W, N, b.length], (e) => { const i = (c, x) => { const k = el("i"); k.style.background = c; return el("span", "", k, x); }; e.replaceChildren(...(b.length ? [i("#c1ff3d", W + " profit mein"), i("#e2263d", N + " nuqsan mein"), b.length - W - N ? i("#7d8074", b.length - W - N + " barabar") : ""] : [i("#292b25", "Har trade ka ek tukra banega")])); });
  roll($("kA"), big(L)); text("kAn", b.length + (b.length === 1 ? " trade" : " trades")); roll($("kB"), big(T, 1)); $("kZ").className = tone(T); text("kBn", L ? per100(L, T) : "trade ke baad");
  text("kn", (b.length ? "" : data().trades.length ? "Is muddat mein koi trade nahi. " : "") + "Lagaye matlab woh raqam jo stop loss lagne par jati." + (b.some((x) => x.open) ? " Khuli trade bhi shamil hai." : "") + (days === 0 && b.length ? " Yahan poori trade ka profit hai, sirf aaj ka hissa nahi." : ""));
  $("pw").hidden = !b.length; const mx = Math.max(1, ...b.map((x) => Math.max(x.risk, Math.abs(x.got)))), wd = (v) => (58 * Math.abs(v) / mx).toFixed(1) + "%";
  put("pairs", [days, Math.round(mx / 60), b.map((x) => [x.id, tone(x.got), x.open ? 0 : x.got])], (e) => e.replaceChildren(...b.map((x) => { const a = el("i"), c = el("i"), v = el("span", tone(x.got), sg(x.got, 0)); a.style.cssText = "background:#55584d;width:" + wd(x.risk); c.style.cssText = `background:${hue(x.got)};width:` + wd(x.got); if (x.open) { R.ob = c; R.ov = v; } return el("div", "pr", el("div", "hh", el("b", "", side(x) + " " + nm()), el("span", "m", x.open ? "Khuli hai" : kday(x.at))), el("div", "br", a, usd(x.risk, 0) + " lagaye"), el("div", "br", c, v)); })));
  if (b[0] && b[0].open && R.ov && R.ov.isConnected) { text(R.ov, sg(b[0].got, 0)); R.ob.style.width = wd(b[0].got); }
}
$("rs").addEventListener("click", (e) => { const id = e.target.dataset && e.target.dataset.id; if (!id) return; buzz(8); pick = pick === id ? null : id; kamai(); });

/* ---------- Trades ---------- */
let filt = "a";
function list() {
  const d = data(), t = d.status.trade, all = [...(t ? [{ ...t, open: true }] : []), ...d.trades], rows = all.filter((x) => filt === "a" || (filt === "o" ? x.open : !x.open && tone(x.profit) === (filt === "w" ? "up" : "dn")));
  put("tb", [filt, rows.map((x) => [x.entry_time || x.time, x.profit && !x.open ? x.profit : 0, x.stop]), all.length, data() === sample], (box) => {
    const keep = new Set([...box.querySelectorAll(".tr[open]")].map((x) => x.dataset.k)); R.lp = R.ln = null;
    if (!rows.length) { const b = el("button", "btn", "Namoona dekho"); b.addEventListener("click", showSample); return box.replaceChildren(el("div", "none", el("b", "", all.length ? "Yahan kuch nahi" : "Abhi koi trade nahi lagi"), all.length ? "Upar se doosra khana chuno." : "Trade lagte hi yahan amount, lagaye aur profit aa jayega.", all.length ? null : el("br"), all.length ? null : b)); }
    box.replaceChildren(...rows.map((x) => {
      const w = srv(x.entry_time || x.time), r = el("details", "tr"), amt = x.lots * oz() * x.entry, pr = x.open ? pnl(t) : +x.profit, pl = pill(pr), out = x.open ? "abhi khuli hai" : kday(srv(x.exit_time)); if (x.open) R.lp = pl;
      const k = kv([["Amount", usd(amt, 0)], ["Lagaye", usd(x.risk, 0)], [x.open ? "Abhi ka profit" : tone(pr) === "up" ? "Profit" : tone(pr) ? "Nuqsan" : "Barabar", sg(pr)], ["Trade lagi", usd(x.entry)], [x.open ? "Stop loss" : "Trade band", usd(x.open ? x.stop : x.exit)], [cn() ? "Kitna" : "Lot", +x.lots + (cn() ? " " + COIN[asset][1] : "")]]); if (x.open) R.ln = k.querySelectorAll("dd")[2];
      r.append(el("summary", "", dirIcon(x), el("div", "", el("b", "", side(x) + " " + usd(amt, 0)), el("small", "", usd(x.risk, 0) + " lagaye, " + out)), pl), k, el("p", "say", [x.reason && x.reason + ".", x.result].filter(Boolean).join(" ")));
      r.dataset.k = String(w); r.open = keep.has(r.dataset.k); return r;
    }));
  });
  if (t && R.lp) { const p = pnl(t); text(R.lp, sg(p, 0)); R.lp.className = "pill " + tone(p); text(R.ln, sg(p)); }
  text("tn", all.length ? "Trade par tap karo to poori detail khulegi. Amount trade ki poori qeemat hai, lagaye woh raqam jo stop loss lagne par jayegi." : "");
}

/* ---------- Bot ---------- */
const row = (a, b, c, txt) => el("div", "row", el("span", "", a), el("b", c || "", b || ""), txt ? el("p", "", txt) : null);
const fill = (id, rows, none) => put(id, rows.length ? rows.map((r) => r.textContent) : none, (e) => e.replaceChildren(...(rows.length ? rows : [el("p", "m", none)])));
const seen = () => { if (real) text("seen", `Aakhri dafa ${ago(Math.max(0, (Date.parse(real.now) - Date.parse(data().status_at) + Date.now() - real.seen) / 1000))} pehle market dekhi. PC band ho tab bhi chalta hai.`); };
function bot() {
  const d = real, s = d.status, k = d.calls.filter((x) => x.ok !== null).slice(0, 60).reverse(), y = k.filter((x) => x.ok).length;
  const mine = (x) => { const c = Object.values(COIN).find((c) => x.text.startsWith(c[0])); return cn() ? c === COIN[asset] : !c; }; fill("log", d.log.filter(mine).slice(0, 10).map((x) => row(x.text, "", "", kfull(Date.parse(x.at)))), "Abhi kuch nahi.");
  fill("notes", d.notes.slice(0, 5).map((n) => row(dstr(n.day), { theek: "Theek", dhyan: "Dhyan do", masla: "Masla" }[n.level], n.level === "masla" ? "dn" : n.level === "theek" ? "up" : "", n.text)), "Roz ka pehla note jald aayega.");
  text("ap", k.length ? Math.round(100 * y / k.length) + "% sahi" : "--"); text("at", k.length + " din mein " + y + " sahi. 50% ka matlab sikka uchhalna hai, is liye bot is par trade nahi karta.");
  put("strip", k.map((x) => [x.day, x.ok]), (e) => { e.setAttribute("aria-label", $("at").textContent); e.replaceChildren(...k.map((x) => el("i", x.ok ? "y" : ""))); });
  fill("news", (s.news || []).map((n) => row(n[1], "", "", kfull(Date.parse(n[0])) + ". 30 minute pehle aur baad nayi trade nahi.")), "Agle 3 din koi bari US news nahi.");
  text("hdH", Nm() + " ki khabrein"); fill("heads", (data().status.heads || []).map((h) => { const a = el("a", "", h[0]); if (/^https:\/\//.test(h[1])) { a.href = h[1]; a.target = "_blank"; a.rel = "noreferrer"; } return el("div", "row", a); }), "Khabrein abhi nahi mili.");
  fill("errs", d.errors.map((e) => row(e.text, "", "", kfull(Date.parse(e.at)))), "Koi ghalti nahi."); seen();
  $("ap").closest(".pan").hidden = cn(); const b = data().backtest; text("btH", "Purane data par, " + Nm()); if (!b || !b.years) { $("btS").hidden = !cn(); text("btP", "Abhi natija tayyar nahi."); $("bt").replaceChildren(); delete sigs.bt; }
  if (b && b.years) put("bt", b, (e) => { const pc = (v) => (v > 0 ? "+" : "") + Math.round(v) + "%", n = b.years.map((v) => [v.y, parseFloat(v.r)]), mx = Math.max(...n.map((v) => Math.abs(v[1]))); text("btP", `Bot ${pc(b.ret)}, sirf ${nm()} rakhna ${pc(b.hold)}. ${b.start_day.slice(0, 4)} se ${b.end_day.slice(0, 4)}: ${b.trades} trades, ${Math.round(b.win)}% jeeti, sab se bari giravat ${num(b.dd, 1)}%. 1R = ek trade ka risk. Purana natija aage ki guarantee nahi.`);
    e.replaceChildren(...n.map(([yy, r]) => { const l = el("div", "l"), g = el("div", "r"), i = el("i"); i.style.width = 100 * Math.abs(r) / mx + "%"; (r < 0 ? l : g).append(i); return el("div", "yr", el("span", "m", String(yy)), l, g, el("b", r < 0 ? "dn" : "up", (r > 0 ? "+" : "") + r + "R")); })); });
}

/* ---------- Jashn ---------- */
let joyRaf = 0, joyT = 0;
function joy(h, v, p) {
  const J = $("joy"); J.hidden = false; $("joyN")._x = null; $("joyN").replaceChildren(); text("joyH", h); text("joyP", p); roll($("joyN"), "+$0".padEnd(sg(v, 0).length, "0").replace(/0(?=(000)+$)/g, "0")); setTimeout(() => roll($("joyN"), sg(v, 0)), 350); buzz([30, 60, 30, 60, 120]); clearTimeout(joyT); joyT = setTimeout(unjoy, 9000); if (calm) return;
  const c = $("fx"), W = c.width = Math.round(innerWidth * 1.5), H = c.height = Math.round(innerHeight * 1.5), x = c.getContext("2d"), coins = Array.from({ length: 64 }, () => ({ x: Math.random() * W, y: -Math.random() * H * 1.1 - 40, r: 15 + Math.random() * 24, v: 3 + Math.random() * 5, a: Math.random() * 7, w: .06 + Math.random() * .13, s: (Math.random() - .5) * 1.4 }));
  let last = performance.now(); cancelAnimationFrame(joyRaf);
  (function f(t) { if (J.hidden) return; const dt = Math.min(3, (t - last) / 16.7) || 1; last = t; x.clearRect(0, 0, W, H); let left = 0;
    for (const o of coins) { o.v += .09 * dt; o.y += o.v * dt; o.x += o.s * dt; o.a += o.w * dt; if (o.y < H + 60) left++; else continue; const k = Math.cos(o.a), rx = Math.max(2, Math.abs(k) * o.r); x.fillStyle = "#8a5a08"; x.beginPath(); x.ellipse(o.x + 3 * Math.sign(k), o.y + 2, rx, o.r, 0, 0, 7); x.fill(); x.fillStyle = k > 0 ? "#ffcf4a" : "#e9ae26"; x.beginPath(); x.ellipse(o.x, o.y, rx, o.r, 0, 0, 7); x.fill(); x.strokeStyle = "#fff0b0"; x.lineWidth = 2.5; x.beginPath(); x.ellipse(o.x, o.y, rx * .72, o.r * .72, 0, 0, 7); x.stroke(); }
    if (left) joyRaf = requestAnimationFrame(f); else x.clearRect(0, 0, W, H); })(last);
}
const unjoy = () => { $("joy").hidden = true; clearTimeout(joyT); cancelAnimationFrame(joyRaf); if (at === 0) money(16); };
$("joy").addEventListener("click", unjoy);
function cheer() { // sirf nayi khushi par, ek dafa
  const d = data(), z = cn() ? "-" + asset : "", t = d.status.trade, l = d.trades[0], id = l ? l.entry_time : "-", was = store.get("goldbot-last" + z); store.set("goldbot-last" + z, id); if (!was && t) { const x = pnl(t) / t.risk; return store.set("goldbot-step" + z, JSON.stringify([t.time, x >= 1 ? Math.floor(x) : x >= .5 ? .5 : 0])); } // pehli dafa dekha: purani khushi dobara nahi
  if (was && l && was !== id && +l.profit > 0) return joy(Nm() + " trade band, profit hua", +l.profit, usd(l.risk, 0) + " lagaye the. Demo paisa hai.");
  if (!t) return; const p = pnl(t), x = p / t.risk, n = x >= 1 ? Math.floor(x) : x >= .5 ? .5 : 0, o = JSON.parse(store.get("goldbot-step" + z) || "[]"), top = o[0] === t.time ? o[1] : 0;
  if (n > top) { store.set("goldbot-step" + z, JSON.stringify([t.time, n])); joy("Profit mein hai", p, Nm() + " " + side(t) + " abhi khuli hai, kam zyada ho sakta hai."); } else if (o[0] !== t.time) store.set("goldbot-step" + z, JSON.stringify([t.time, 0]));
}

/* ---------- Safhe ---------- */
const pages = $("pages"), NB = [...document.querySelectorAll("nav button[data-v]")];
const AST = $("ast"), dots = () => { AST.hidden = !real || !real.coins || !!sample || pages.hidden; if (AST.hidden) return; for (const b of AST.children) { const k = b.dataset.a, c = k === "xau" ? real : real.coins[k]; b.hidden = !c; if (!c) continue; b.setAttribute("aria-pressed", String(k === (cn() ? asset : "xau"))); const t = c.status.trade, p = t ? (k === asset && !sample ? pnl(t) : t.profit) : 0; b.lastChild.className = t ? tone(p) || "z" : ""; b.setAttribute("aria-label", b.textContent + (t ? ", trade khuli hai" : "")); } };
let home0 = ""; function market(k, soft) { if (k === asset) return; asset = k; if (!soft) store.set("goldbot-asset", k); quote = null; scrub = null; pick = null; fed = ""; fine = null; R = {}; for (const x in sigs) delete sigs[x]; wsT = asked = wsAt = 0; still = null; tfFor = asset; setTf(tfOf()); stream(); G && ($("ln").replaceChildren(), G = null); $("cap").replaceChildren(); home(); kamai(); bot(); show(true); live(); }
for (const b of AST.children) b.addEventListener("click", () => { buzz(8); market(b.dataset.a); });
let tfFor = "";
function show(enter) { if (!real) return; if (tfFor !== who()) { tfFor = who(); setTf(tfOf()); } stat(); dots(); if (at === 0) { home(); if (candle) paintChart(); } else if (at === 1) kamai(enter); else if (at === 2) list(); else bot(); hero(); }
function mark(i) { if (i === at) return; at = i; pick = null; for (const b of NB) +b.dataset.v === i ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"); show(true); }
let aim = null; pages.addEventListener("touchstart", () => { aim = null; }, { passive: true });
pages.addEventListener("scroll", () => { if (aim != null) { if (Math.abs(pages.scrollLeft - aim * pages.clientWidth) > 2) return; aim = null; } mark(Math.max(0, Math.min(3, Math.round(pages.scrollLeft / pages.clientWidth)))); }, { passive: true });
const go = (i) => { buzz(8); const same = i === at; if (same) return pages.children[i].scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" }); pages.children[i].scrollTop = 0; aim = i; pages.scrollTo({ left: i * pages.clientWidth, behavior: calm || Math.abs(i - at) > 1 ? "auto" : "smooth" }); mark(i); };
for (const b of NB) b.addEventListener("click", () => go(+b.dataset.v));
$("lb").addEventListener("click", () => go(1));
let wide = innerWidth; addEventListener("resize", () => { if (innerWidth !== wide) { wide = innerWidth; pages.scrollLeft = at * pages.clientWidth; } if (real && at === 0 && !candle) line(); });
$("vT").addEventListener("scroll", () => hero(), { passive: true });
const tabs = (id, f) => { for (const b of $(id).children) b.addEventListener("click", () => { buzz(6); for (const x of $(id).children) x.setAttribute("aria-pressed", String(x === b)); f(b.dataset); }); };
tabs("per", (x) => { span = +x.n; line(); }); tabs("seg", (x) => { days = +x.d; pick = null; kamai(true); }); tabs("flt", (x) => { filt = x.f; list(); }); tabs("sec", (x) => { for (const i of ["b1", "b2", "b3"]) $(i).hidden = i !== x.s; $("vD").scrollTop = 0; });
const mode = (on) => { candle = on; $("cd").setAttribute("aria-pressed", String(on)); $("cd").classList.toggle("on", on); $("ln").style.display = on ? "none" : ""; $("ch").hidden = !on; $("per").hidden = on; $("tf").hidden = !on; $("plot").classList.toggle("tall", on); };
const paintChart = async () => { if (!candle) return line(); try { await drawChart(); } catch { mode(false); line(); toast("Candles nahi khul sakin, net dekho"); } };
$("cd").addEventListener("click", () => { buzz(8); mode(!candle); store.set("goldbot-cd", candle ? "1" : "0"); paintChart(); });
for (const b of $("tf").children) b.addEventListener("click", () => { buzz(6); setTf(+b.dataset.s); store.set("goldbot-tf-" + mk(), String(tf)); fed = ""; paintChart(); });
mode(store.get("goldbot-cd") !== "0");
// Neeche kheench kar taza karo
{ let y0 = null, pull = 0; const P = $("ptr"); for (const pg of document.querySelectorAll(".page")) { pg.addEventListener("touchstart", (e) => { if (e.touches.length > 1) return; y0 = pg.scrollTop <= 0 && e.touches.length === 1 && !e.target.closest("canvas,#plot") ? e.touches[0].clientY : null; pull = 0; }, { passive: true }); pg.addEventListener("touchmove", (e) => { if (y0 == null) return; pull = Math.max(0, Math.min(64, (e.touches[0].clientY - y0 - 12) * .4)); P.className = ""; P.style.height = pull + "px"; P.textContent = pull > 46 ? "Chhor do" : pull > 8 ? "Neeche kheencho" : ""; }, { passive: true }); const e = () => { if (y0 == null) return; y0 = null; P.className = "back"; P.style.height = "0"; if (pull > 46) refresh(); pull = 0; }; pg.addEventListener("touchend", e); pg.addEventListener("touchcancel", e); } }

/* ---------- Upar wala cartoon: note girte hain, tap par urte hain ---------- */
let still = null; const hero = () => { const x = at !== 0 || document.hidden || $("vT").scrollTop > 300; if (x !== still) { still = x; $("hero").classList.toggle("off", x); } };
if (!calm) for (const [id, w, n] of [["rk", 7.5, 7], ["rf", 5.2, 5]]) for (let i = 0; i < n; i++) { const b = el("b"), t = w * (.85 + (i * 37 % 10) / 28); b.style.cssText = `left:${(id === "rk" ? [6, 82, 46, 24, 68, 92, 35] : [-5, 86, 5, 78, -1])[i]}%;--a:${(i * 67) % 120 - 60}deg;--x:${(i % 2 ? -1 : 1) * (12 + i * 7)}px;animation-duration:${t.toFixed(2)}s;animation-delay:-${(t * (i * .37 + .15) % t).toFixed(2)}s`; $(id).append(b); }
function money(n) { // haath se note urte hain
  if (calm || !$("rf").animate) return;
  for (let i = 0; i < n; i++) {
    const u = el("u"), x = (Math.random() - .58) * 330, y = -60 - Math.random() * 130, a = Math.random() * 360; $("rf").append(u);
    u.animate([{ transform: `translate3d(0,0,0) rotateZ(${a - 60}deg) scale(.5)`, easing: "cubic-bezier(.1,.7,.4,1)" }, { transform: `translate3d(${x * .7}px,${y}px,0) rotateZ(${a}deg) rotateX(${200 + Math.random() * 200}deg)`, offset: .36, easing: "cubic-bezier(.5,0,.9,.6)" }, { transform: `translate3d(${x * 1.25}px,330px,0) rotateZ(${a + 120}deg) rotateX(${700 + Math.random() * 300}deg)` }], { duration: 1300 + Math.random() * 700, delay: Math.random() * 130, fill: "backwards" }).onfinish = () => u.remove();
  }
}
let sad = false; const boss = (x) => { if (x === sad) return; sad = x; $("mi").src = x ? "bear.webp" : "bull.webp"; $("mi").alt = x ? "Naraz bear, haath mein ek note" : "Boss bull, haath mein note"; if (!calm && $("me").animate) $("mi").animate([{ transform: "translateY(60%) scale(.9)" }, { transform: "none" }], { duration: 600, easing: "cubic-bezier(.3,1.5,.5,1)" }); }; // nuqsan mein bear, warna bull
$("me").addEventListener("click", () => { buzz([10, 40, 20]); if ($("rf").childElementCount < 45) money(sad ? 1 : 12); if (!calm && $("me").firstChild.animate) $("me").firstChild.animate([{ transform: "scale(1)" }, { transform: "scale(1.07) rotate(-2deg)" }, { transform: "scale(1)" }], { duration: 420, easing: "cubic-bezier(.3,1.6,.5,1)" }); });

/* Namoona: saaf likha hota hai ke asli nahi, aur kahin save nahi hota */
function showSample() {
  home0 = asset; market("xau", true);
  const s = real.status, v = quote ? quote.ask : s.price, B = real.bars, at = (i) => new Date(+B[B.length - i][0] * 1000).toISOString().slice(0, 19);
  const mk = (side, lots, i, j, dist, r) => { const e = +B[B.length - i][1], dir = side === "BUY" ? 1 : -1, risk = lots * OZ * dist; return { side, lots, entry: e, exit: e + dir * dist * r, risk, profit: risk * r, entry_time: at(i), exit_time: at(j), reason: "4-ghante ki candle hadd ke bahar band hui", result: r > 0 ? "Trend chala aur trailing stop ne munafa bachaya." : "Breakout jhoota nikla. Nuqsan plan ke andar raha." }; };
  const trades = [mk("BUY", 0.07, 16, 12, 70, -1), mk("SELL", 0.07, 44, 24, 71, 2.1), mk("SELL", 0.06, 70, 62, 82, -0.4), mk("SELL", 0.07, 112, 96, 69, 1.3), mk("BUY", 0.06, 150, 146, 81, -1)], profit = trades.reduce((a, x) => a + x.profit, 0), entry = +(v + 26.4).toFixed(2);
  const t = { side: "SELL", lots: 0.07, entry, stop: +(entry + 70.2).toFixed(2), risk: 491.4, time: at(7), profit: 26.4 * 7, reason: "4-ghante ki candle hadd ke bahar band hui" };
  sample = { ...real, status: { ...s, trade: t, balance: s.start + profit, today: 62, halted: false }, trades, totals: { n: trades.length, win: trades.filter((x) => x.profit > 0).length, profit, risk: trades.reduce((a, x) => a + x.risk, 0) } };
  $("demo").hidden = false; dots(); const p = pnl(t); pick = null; go(0); if (at === 0) show(); $("vT").scrollTop = 0; joy("Profit mein hai", p, "Yeh sirf namoona hai, asli trade nahi.");
}
$("demoX").addEventListener("click", () => { sample = null; pick = null; $("demo").hidden = true; const k = home0; home0 = ""; if (k && k !== asset) market(k, true); else show(true); });

/* ---------- Shuru ki screen: Bull aur Bear ---------- */
const SP = $("sp"), born = performance.now(); let gone = false;
const curtain = (now) => { if (gone) return; gone = true; setTimeout(() => { clearInterval(sayT); SP.classList.add("bye"); setTimeout(() => SP.remove(), calm ? 0 : 650); }, now || calm ? 0 : Math.max(0, 1700 - (performance.now() - born))); };
const SAY = ["Bull taqat laga raha hai", "Bear bhi tayyar hai", "Candles gin raha hoon", "Taza price aa rahi hai"]; let sayN = 0; const sayT = setInterval(() => { $("spT").textContent = SAY[++sayN % SAY.length]; }, 850);
SP.addEventListener("click", () => curtain(true)); setTimeout(curtain, 9000);

/* ---------- Data ---------- */
const clean = (x) => (String(x).match(/(?:#k=|^\s*)([\w-]{16,64})\s*$/) || [])[1] || "";
let key = clean(location.hash), off = false, last = store.get("goldbot-code") || ""; // link wala code pehle chal kar dekho, phir hi save: ghalat link purana sahi code na mitaye
if (key) history.replaceState(null, "", location.pathname); else key = last;
try { localStorage.removeItem("kk-inbox-key"); } catch { /* isi jagah ki purani app ki chabi, ab kaam ki nahi */ }
const ask = (x) => { curtain(); text("codeH", x); $("codeS").hidden = false; $("waitS").hidden = pages.hidden = AST.hidden = $("nav").hidden = $("demo").hidden = $("bell").hidden = true; $("live").className = "live"; text("liveT", "Sab nakli paisa hai"); };
const open = () => { if (!pages.hidden) return; $("codeS").hidden = $("waitS").hidden = true; pages.hidden = $("nav").hidden = $("bell").hidden = false; };
async function api(body, q = "") {
  const r = await fetch(API + q, { method: body ? "POST" : "GET", headers: { "x-goldbot-view": key, ...(body ? { "content-type": "application/json" } : {}) }, body: body && JSON.stringify(body), signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw { status: r.status };
  return r.json();
}
const tidy = (d) => { for (const k in d.coins || {}) { const c = d.coins[k]; if (!c || !c.status || c.status.price == null) delete d.coins[k]; else { c.bars = c.bars || []; c.trades = c.trades || []; c.totals = c.totals || { profit: 0 }; } } return d; };
const offline = () => { off = true; curtain(); $("live").className = "live bad"; text("liveT", real ? "Net nahi, purana data" : "Net nahi"); if (!real && key) { $("codeS").hidden = true; $("waitS").hidden = false; text("waitH", "Data nahi aaya"); text("waitP", "Internet dekho, phir dobara koshish karo."); $("again").hidden = false; } };
const waitOn = () => { $("codeS").hidden = $("bell").hidden = true; $("waitS").hidden = false; text("waitH", "Aa raha hai"); text("waitP", "Bot se taza hisaab aa raha hai."); $("again").hidden = true; };
$("again").addEventListener("click", () => { buzz(10); waitOn(); load().then(live); });
const load = () => busy || (busy = load1().finally(() => { busy = null; }));
async function load1() {
  if (!key) { ask("Apna code daalo"); return false; } let ok = false; const k = key;
  try { const r = await api(); if (!r.d || !r.d.status) throw new Error("khali data"); pub = r.push; r.d.seen = Date.now(); store.set("goldbot-data", JSON.stringify(r.d)); r.d.fresh = true; real = tidy(r.d); if (k !== last) store.set("goldbot-code", last = k); if (quote && (Date.now() - quote.seen > 6e4 || quote.of !== who())) quote = null; off = false; if (sample) sample = { ...sample, bars: real.bars }; open(); show(); curtain(); if (!sample) cheer(); setup(); ok = true; }
  catch (e) { if (e && e.status === 401 && k !== key) return load1(); if (e && e.status === 401 && last && k !== last) { key = last; return load1(); } if (e && e.status === 401) { real = sample = null; last = ""; store.set("goldbot-code", ""); store.set("goldbot-data", ""); ask("Yeh code sahi nahi"); } else { console.warn(e && (e.message || e.status)); offline(); } }
  return ok;
}
const paint = () => { if (at === 0) tickHome(); else { if (data().status.trade) at === 1 ? kamai() : at === 2 && list(); stat(); } dots(); if (!sample && data().status.trade) cheer(); };
// Coins ki price seedha exchange ki khuli line (Bitstamp) se: har sauday ke sath. Line toote to neeche wala har 2 second ka tareeqa chalta rehta hai
let ws = null, wsA = "", wsT = 0, wsAt = 0, wsWait = 3000, drawn = 0, asked = 0, waiting = false;
function stream() {
  const a = cn() && !document.hidden ? asset : ""; if (a === wsA && (!a || ws)) return; if (a && !ws && Date.now() < wsAt) return;
  if (ws) { const w = ws; ws = null; w.onmessage = w.onclose = null; try { w.close(); } catch { /* band */ } } wsA = a; wsT = 0; if (!a || !window.WebSocket) return;
  try {
    const w = ws = new WebSocket("wss://ws.bitstamp.net"); w.onopen = () => w.send(JSON.stringify({ event: "bts:subscribe", data: { channel: "live_trades_" + a + "usd" } }));
    w.onmessage = (e) => { let m; try { m = JSON.parse(e.data); } catch { return; } if (m.event === "bts:request_reconnect") return w.close(); const p = m.event === "trade" && m.data ? +m.data.price : 0; if (!(p > 0) || !quote || w !== ws || Math.abs(p / quote.bid - 1) > .03) return; wsT = Date.now(); wsWait = 3000; quote = { ...quote, bid: p, ask: p + Math.max(0, quote.ask - quote.bid), seen: wsT }; if (wsT - drawn > 200) { drawn = wsT; paint(); } };
    w.onclose = () => { if (ws === w) { ws = null; wsA = ""; wsAt = Date.now() + wsWait; wsWait = Math.min(60000, wsWait * 2); } };
  } catch { ws = null; wsA = ""; wsAt = Date.now() + 60000; }
}
function beat() { if (!real || !key || document.hidden) return; stream(); const gap = Date.now() - wsT < 15000 ? 10000 : at === 0 || data().status.trade ? 2000 : 5000; if (waiting || Date.now() - asked < gap - 100) return; asked = Date.now(); waiting = true; live().finally(() => { waiting = false; }); if (candle && small() && at === 0 && fine && Date.now() - fine.at > 30000) loadFine(); }
async function live() { if (!real || !key || document.hidden) return; const a = cn() ? asset : ""; try { const q = await api(null, "?q=price" + (a && "&a=" + a)); if (a !== (cn() ? asset : "")) return; quote = { ...q, of: who(), seen: Date.now() }; miss = 0; paint(); } catch { if (++miss > 2) { quote = null; show(); } } }
async function refresh() { const g = $("go"); if (g.classList.contains("spin")) return; buzz(10); g.classList.add("spin"); const [ok] = await Promise.all([load(), live(), new Promise((r) => setTimeout(r, 600))]); g.classList.remove("spin"); toast(ok ? "Naya data aa gaya" : "Data nahi aaya, net dekho"); }
$("go").addEventListener("click", refresh);
$("codeF").addEventListener("submit", (e) => { e.preventDefault(); const k = clean($("code").value); if (!k) return ask("Yeh code sahi nahi"); key = k; waitOn(); load().then(live); });

/* ---------- Phone alert aur install ---------- */
const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1), app = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true, can = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
let sw = null, prompt0 = null, note = "", alertOn = false;
const b64 = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)), sub = async () => sw && can ? sw.pushManager.getSubscription() : null;
async function setup() {
  const x = await sub().catch(() => null), on = !!x && Notification.permission === "granted" && store.get("goldbot-alert") === "on", no = can && Notification.permission === "denied", ip = ios && !app, inst = !!prompt0 && !app; alertOn = on;
  $("on").hidden = on || no || !can || !sw; $("inst").hidden = !(on && inst); $("cc").hidden = !ip; $("ask").hidden = on && !inst && !ip; $("test").hidden = !on; $("bell").classList.toggle("on", on);
  text("askH", on && inst ? "GoldBot ko app banao" : "Trade lagte hi alert");
  text("askP", note || (ip ? "iPhone par: Code copy karo, phir Safari ke Share se Add to Home Screen. Wahan se kholo, code paste karo, alert on karo." : no ? "Is site ki notifications band hain. Phone ki settings se Allow karo." : !can ? "Yehi link Chrome mein kholo, yahan alert nahi chalte." : on ? "Home screen par apna icon aa jayega." : "Ek test message foran aayega."));
  text("alP", on ? "On hai. Trade lagte, profit aate aur trade band hote hi is phone par message aayega." : "Abhi on nahi. Upar ghanti dabao.");
}
async function turnOn() {
  const b = $("on"); b.disabled = true; note = "";
  try {
    if (await Notification.requestPermission() !== "granted") note = Notification.permission === "denied" ? "" : "Allow nahi hua. Dobara dabao aur Allow karo.";
    else {
      let x = await sub();
      if (x && pub && x.options.applicationServerKey) { const a = new Uint8Array(x.options.applicationServerKey), p = b64(pub); if (a.length !== p.length || a.some((v, i) => v !== p[i])) { await x.unsubscribe(); x = null; } }
      x = x || await sw.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(pub) }); await api({ do: "on", sub: x.toJSON() }); store.set("goldbot-alert", "on"); toast("Alert on ho gaya");
    }
  } catch (e) { note = e && e.status === 409 ? "10 phone pehle se jude hain." : "Alert on nahi ho saka. Internet dekh kar dobara dabao."; }
  b.disabled = false; await setup(); if (!alertOn && note) toast(note);
}
$("on").addEventListener("click", () => { buzz(10); turnOn(); });
$("bell").addEventListener("click", () => { buzz(8); if (alertOn) toast("Phone alert on hai"); else if (can && sw && Notification.permission !== "denied") turnOn(); else { go(0); setTimeout(() => $("ask").scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "center" }), 60); } });
$("test").addEventListener("click", async () => {
  const b = $("test"); b.disabled = true;
  try { const x = await sub(); if (!x) throw { status: 404 }; const r = await api({ do: "test", sub: x.toJSON() }); toast(r.ok ? "Test bhej diya" : r.later ? "Test thori der mein aayega" : "Yeh phone ab juda hua nahi"); if (r.gone) { store.set("goldbot-alert", "off"); setup(); } }
  catch (e) { if (e && e.status === 404) { store.set("goldbot-alert", "off"); setup(); toast("Alert dobara on karo"); } else toast("Test nahi gaya, net dekho"); }
  b.disabled = false;
});
addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); prompt0 = e; if (real) setup(); });
addEventListener("appinstalled", () => { prompt0 = null; setup(); });
$("inst").addEventListener("click", async () => { const p = prompt0; if (!p) return; prompt0 = null; p.prompt(); await p.userChoice.catch(() => {}); setup(); });
$("cc").addEventListener("click", async () => { try { await navigator.clipboard.writeText(key); toast("Code copy ho gaya"); } catch { toast("Copy nahi hua"); } });
let stale = false; if ("serviceWorker" in navigator && navigator.serviceWorker.controller) navigator.serviceWorker.addEventListener("controllerchange", () => { stale = true; });
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").then(() => navigator.serviceWorker.ready).then((r) => { sw = r; if (real) setup(); }).catch(() => {});

if (key) try { const c = JSON.parse(store.get("goldbot-data")); if (c && c.status && c.log && c.bars && c.bars.length) { real = tidy(c); open(); show(); curtain(); } } catch { real = null; }
if (key && !real) waitOn();
document.fonts.load("600 20px Outfit").then(widths, widths); load().then(live);
addEventListener("hashchange", () => location.reload()); addEventListener("online", () => load().then(live)); setInterval(() => { if (!document.hidden) load(); }, 30000); setInterval(beat, 500); setInterval(() => { if (real && !document.hidden) clock(); }, 1000);
document.addEventListener("visibilitychange", () => { if (document.hidden) { hero(); stream(); } else if (stale && !sample) location.reload(); else { if (sw) sw.update().catch(() => {}); load().then(live); show(); } });
}
