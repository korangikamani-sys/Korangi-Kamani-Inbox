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
const NS = "http://www.w3.org/2000/svg", sv = (t, a, x) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (x != null) e.textContent = x; return e; };
const kv = (rows) => { const d = el("dl", "kv"); for (const [k, v, c, sm] of rows.filter(Boolean)) { const dd = el("dd", c || "", v); if (sm) dd.append(el("small", "", sm)); d.append(el("div", "", el("dt", "", k), dd)); } return d; };
const move = (id, v, base, label) => { const e = $(id), c = tone(v); e.replaceChildren(el("b", c || "nil", el("i", "tri"), "$" + num(v) + " (" + num(100 * Math.abs(v) / base) + "%)"), el("span", "m", "  " + label)); };
const side = (t) => t.side === "BUY" ? "Buy" : "Sell";

/* ---------- Trades ---------- */
let view = "vT", days = 1e9, span = 60, candle = false;
function drawTop() {
  const d = data(), s = d.status, t = s.trade, p = pnl(t), eq = s.balance + p, day = s.today + (t ? p - t.profit : 0);
  $("bal").textContent = usd(eq); move("day", day, eq - day, "Aaj"); move("tot", +d.totals.profit + p, s.start, "Shuru se");
  const wait = !sample && !real.fresh, dead = !sample && !wait && (Date.parse(d.now) - Date.parse(d.status_at) + Date.now() - d.seen) / 1000 > 1200, open = quote ? quote.open : s.open;
  $("live").className = "live " + (dead ? "bad" : open && !wait ? "on" : ""); $("liveT").textContent = wait ? "Aa raha hai" : dead ? "Bot khamosh" : open ? "Live" : "Market band";
  const all = book(1e9), B = all.reduce((q, x) => q + x.got, 0); $("lA").textContent = usd(all.reduce((q, x) => q + x.risk, 0), 0); $("lB").textContent = sg(B, 0); $("lB").style.color = B > 0 ? "var(--up)" : B < 0 ? "var(--dn)" : "#fff";
  drawPos(t, p); if (view === "vT") candle ? tickCandle() : drawLine(); if (view === "vK") drawKamai();
}
function drawPos(t, p) {
  const s = data().status, now = pxNow(t), box = $("pos");
  if (t) return box.replaceChildren(el("div", "hh", el("h2", "", side(t) + " khuli hai"), el("b", tone(p), sg(p))), kv([
    ["Amount", usd(t.lots * OZ * t.entry, 0)], ["Lagaye", usd(t.risk, 0)], ["Abhi ka profit", sg(p), tone(p), num(100 * Math.abs(p) / t.risk, 0) + "% lagaye par"], ["Trade lagi", usd(t.entry), "", kday(srv(t.time)) + ", " + ktime(srv(t.time))], ["Gold abhi", usd(now)], ["Stop loss", usd(t.stop), "", t.side === "BUY" === (t.stop > t.entry) && t.stop !== t.entry ? "Profit bacha hua hai" : ""]]));
  const at = s.cur ? utc(s.cur[0]) * 1000 + 144e5 : 0, left = (at - Date.now()) / 1000, open = quote ? quote.open : s.open;
  box.replaceChildren(...[el("h2", "", s.halted ? "Bot ruka hua hai" : open ? "Agli trade ka intezar" : "Market band hai"),
    s.halted && el("p", "say", "12% giravat ke baad nayi trades band hain."),
    s.top != null && kv([["Sell lagegi", usd(s.bottom), "", now > s.bottom ? "$" + num(now - s.bottom) + " aur gire to" : "Hadd paar, candle band hone ka intezar"], ["Buy lagegi", usd(s.top), "", now < s.top ? "$" + num(s.top - now) + " aur barhe to" : "Hadd paar, candle band hone ka intezar"], open && left > 0 && ["Agla faisla", ktime(at), "", ago(left) + " mein"]])].filter(Boolean));
}
function drawTrades() {
  const d = data(), t = d.status.trade, p = pnl(t), rows = [...(t ? [{ ...t, open: true }] : []), ...d.trades], keep = new Set([...document.querySelectorAll("#tb .tr[open]")].map((x) => x.dataset.k));
  $("cnt").textContent = rows.length ? rows.length + " li, " + d.trades.length + " band" : "";
  if (!rows.length) { const b = el("button", "btn q", "Namoona dekho"); b.addEventListener("click", showSample); return $("tb").replaceChildren(el("div", "none m", "Abhi koi trade nahi lagi. Lagte hi yahan amount, lagaye aur profit aa jayega.", el("br"), b)); }
  $("tb").replaceChildren(...rows.map((x) => {
    const at = srv(x.entry_time || x.time), pr = x.open ? p : +x.profit, r = el("details", "tr"), amt = x.lots * OZ * x.entry;
    r.append(el("summary", "", el("b", "", side(x) + " gold"), el("b", tone(pr), sg(pr)), el("small", "", usd(amt, 0) + " ki trade, " + usd(x.risk, 0) + " lagaye"), el("small", "", x.open ? "Khuli hai" : kday(srv(x.exit_time)))),
      kv([["Amount", usd(amt, 0)], ["Lagaye", usd(x.risk, 0)], ["Trade lagi", usd(x.entry) + ", " + kday(at)], x.open ? ["Gold abhi", usd(pxNow(t))] : ["Trade band", usd(x.exit) + ", " + kday(srv(x.exit_time))], ["Lot", String(+x.lots)]]), el("p", "say", [x.reason && x.reason + ".", x.result].filter(Boolean).join(" ")));
    r.dataset.k = String(at); r.open = keep.has(r.dataset.k); return r;
  }));
}

/* ---------- Gold ki line ---------- */
let pts = [], scrub = null;
function drawLine() {
  const d = data(), s = d.status, t = s.trade, v = quote ? quote.bid : s.price, W = $("plot").clientWidth, H = $("plot").clientHeight, g = $("ln"); if (!W || v == null) return;
  const b = d.bars.filter((x) => !s.cur || x[0] < s.cur[0]).slice(-span).map((x) => [utc(+x[0]) * 1000 + 144e5, +x[4]]); b.push([Date.now(), v]);
  const lv = t ? [["Trade lagi", t.entry, "#9b9b98"], ["Stop loss", t.stop, "var(--dn)"]] : [["Buy", s.top, "#9b9b98"], ["Sell", s.bottom, "#9b9b98"]].filter((x) => x[1] != null);
  const all = b.map((x) => x[1]).concat(lv.map((x) => x[1])), lo = Math.min(...all), hi = Math.max(...all), X = (i) => (W - 26) * i / (b.length - 1), Y = (q) => 34 + (H - 58) * (hi - q) / ((hi - lo) || 1), dif = v - b[0][1], c = t ? tone(pnl(t)) || "up" : dif >= 0 ? "up" : "dn";
  pts = b.map((x, i) => [X(i), Y(x[1]), x[0], x[1]]); g.setAttribute("viewBox", `0 0 ${W} ${H}`);
  const out = []; const tags = []; for (const [n, q, col] of lv) out.push(sv("line", { x1: 0, x2: W, y1: Y(q), y2: Y(q), stroke: col, "stroke-width": 1, "stroke-dasharray": "1 5", "stroke-linecap": "round" })), tags.push(sv("text", { x: W - 12, y: Y(q) + (Y(q) > H / 2 ? 17 : -8), "text-anchor": "end" }, n + " " + num(q)));
  const e = pts[pts.length - 1]; out.push(sv("path", { d: "M" + pts.map((q) => q[0].toFixed(1) + " " + q[1].toFixed(1)).join("L"), fill: "none", stroke: `var(--${c})`, "stroke-width": 2, "stroke-linejoin": "round", "stroke-linecap": "round" }), sv("circle", { cx: e[0], cy: e[1], r: 9, fill: `var(--${c})`, opacity: .22 }), sv("circle", { cx: e[0], cy: e[1], r: 4, fill: `var(--${c})` }));
  out.push(...tags);
  if (scrub != null) { const q = pts.reduce((a, x) => Math.abs(x[0] - scrub) < Math.abs(a[0] - scrub) ? x : a); out.push(sv("line", { x1: q[0], x2: q[0], y1: 22, y2: H, stroke: "#6f6f6c", "stroke-width": 1 }), sv("circle", { cx: q[0], cy: q[1], r: 5, fill: "#fff" })); $("cap").replaceChildren(el("b", "", usd(q[3])), el("span", "m", "  " + kfull(q[2]))); }
  else $("cap").replaceChildren(el("b", "", "Gold " + usd(v)), el("span", "m", "  " + (dif < 0 ? "-" : "+") + num(dif)));
  g.replaceChildren(...out);
}
{ const f = (e) => { scrub = e.clientX - $("plot").getBoundingClientRect().left; drawLine(); }, end = () => { if (scrub != null) { scrub = null; drawLine(); } };
  $("ln").addEventListener("pointerdown", f); $("ln").addEventListener("pointermove", (e) => { if (e.pointerType === "mouse" || scrub != null) f(e); }); for (const k of ["pointerup", "pointercancel", "pointerleave"]) $("ln").addEventListener(k, end); }
for (const b of document.querySelectorAll("#per button[data-n]")) b.addEventListener("click", () => { span = +b.dataset.n; for (const x of document.querySelectorAll("#per button[data-n]")) x.setAttribute("aria-pressed", String(x === b)); candle ? zoom() : drawLine(); });
$("cd").addEventListener("click", () => { candle = !candle; $("cd").setAttribute("aria-pressed", String(candle)); $("ln").style.display = candle ? "none" : ""; $("cap").hidden = candle; $("ch").hidden = !candle; candle ? drawChart() : drawLine(); });

/* ---------- Candles ---------- */
let chart = null, candles = null, marks = null, lines = [], fed = "";
const zoom = () => { const n = data().bars.length; chart.timeScale().setVisibleLogicalRange({ from: n - Math.min(span, 90), to: n + 3 }); };
function tickCandle() { const s = data().status, v = quote ? quote.bid : s.price; if (candles && s.cur) { const [t, o, h, l] = s.cur; candles.update({ time: utc(t) + 18000, open: o, high: Math.max(h, v), low: Math.min(l, v), close: v }); } }
function drawChart() {
  if (!window.LightweightCharts) return;
  const L = LightweightCharts, d = data(), s = d.status, t = s.trade, fresh = !chart;
  if (fresh) {
    chart = L.createChart($("ch"), { autoSize: true, layout: { background: { color: "#000" }, textColor: "#9b9b98", fontFamily: "Archivo, sans-serif", fontSize: 12 }, grid: { vertLines: { visible: false }, horzLines: { color: "#161615" } }, rightPriceScale: { borderVisible: false }, timeScale: { borderVisible: false, timeVisible: true, secondsVisible: false }, crosshair: { mode: 0 }, handleScroll: { vertTouchDrag: false }, localization: { priceFormatter: (p) => num(p) } });
    candles = chart.addSeries(L.CandlestickSeries, { upColor: "#1fd286", downColor: "#ff5266", wickUpColor: "#1fd286", wickDownColor: "#ff5266", borderVisible: false, priceLineColor: "#fff", autoscaleInfoProvider: (f) => { const r = f(); if (r && r.priceRange) for (const x of lines) { r.priceRange.minValue = Math.min(r.priceRange.minValue, x.v); r.priceRange.maxValue = Math.max(r.priceRange.maxValue, x.v); } return r; } });
    marks = L.createSeriesMarkers(candles, []);
  }
  const k = d.bars[d.bars.length - 1][0] + ":" + (s.cur && s.cur[0]);
  for (const x of lines) candles.removePriceLine(x.l);
  lines = (t ? [[t.entry, "Trade lagi", "#6f6f6c"], [t.stop, "Stop", "#ff5266"]] : [[s.top, "Buy", "#6f6f6c"], [s.bottom, "Sell", "#6f6f6c"]]).filter((x) => x[0] != null).map(([v, title, color]) => ({ v, l: candles.createPriceLine({ price: v, title, color, lineWidth: 1, lineStyle: 1, axisLabelVisible: true }) }));
  if (fed !== k) { fed = k; candles.setData(d.bars.filter((b) => !s.cur || b[0] < s.cur[0]).map(([a, o, h, l, c]) => ({ time: utc(+a) + 18000, open: +o, high: +h, low: +l, close: +c }))); zoom(); }
  const bar = (iso) => { const x = Date.parse(iso + "Z") / 1000; return utc(x - x % 14400) + 18000; }, first = utc(+d.bars[0][0]) + 18000;
  marks.setMarkers([...(t ? [t] : []), ...d.trades].flatMap((x) => { const b = x.side === "BUY"; return [{ time: bar(x.entry_time || x.time), position: b ? "belowBar" : "aboveBar", shape: b ? "arrowUp" : "arrowDown", color: "#fff", text: side(x) }, x.exit_time && { time: bar(x.exit_time), position: b ? "aboveBar" : "belowBar", shape: "circle", color: x.profit > 0 ? "#1fd286" : "#ff5266", text: sg(x.profit, 0) }]; }).filter((x) => x && x.time >= first).sort((a, b) => a.time - b.time));
  tickCandle();
}

/* ---------- Kamai: har tukra ek trade, lambai = kitne lagaye ---------- */
let pick = null;
function book(n) {
  const d = data(), t = d.status.trade, today = kday(Date.now());
  return [...(t ? [{ side: t.side, risk: +t.risk, got: pnl(t), at: Date.now(), open: true, id: "o" }] : []), ...d.trades.map((x) => ({ side: x.side, risk: +x.risk, got: +x.profit, at: srv(x.exit_time), id: x.entry_time }))].filter((x) => x.open || (n === 0 ? kday(x.at) === today : x.at >= Date.now() - n * 864e5));
}
function arc(a, b, R, q) { const P = (g, w) => (150 + w * Math.sin(g)).toFixed(2) + " " + (150 - w * Math.cos(g)).toFixed(2), big = b - a > Math.PI ? 1 : 0; return `M${P(a, R)}A${R} ${R} 0 ${big} 1 ${P(b, R)}L${P(b, q)}A${q} ${q} 0 ${big} 0 ${P(a, q)}Z`; }
function drawKamai() {
  const b = book(days), S = (f, k) => b.filter(f).reduce((q, x) => q + x[k], 0), L = S(() => 1, "risk"), G = S((x) => x.got > 0, "got"), N = S((x) => x.got <= 0, "got"), T = G + N, wn = b.filter((x) => x.got > 0).length, svg = $("rs"), defs = sv("defs", {});
  // Ek hi roshni upar daayen se, taake chhalla dhaat jaisa lage
  for (const [id, c] of [["gu", ["#063f27", "#12b070", "#7df2bd", "#c9fbe2"]], ["gd", ["#4a0a15", "#d92f45", "#f9606f", "#ffc4ca"]], ["g0", ["#0e0e0d", "#1b1b19", "#2a2a27", "#3a3a36"]]]) { const g = sv("linearGradient", { id, gradientUnits: "userSpaceOnUse", x1: 40, y1: 270, x2: 262, y2: 30 }); c.forEach((x, i) => g.append(sv("stop", { offset: [0, .5, .86, 1][i], "stop-color": x }))); defs.append(g); }
  const seg = b.length ? b.slice().reverse() : Array.from({ length: 12 }, () => ({ risk: 1, none: true })), sum = seg.reduce((q, x) => q + x.risk, 0), gap = seg.length > 1 ? .035 : .0001; let a = 0; const cur = b.find((x) => x.id === pick), out = [defs];
  for (const x of seg) { const w = 2 * Math.PI * x.risk / sum, u = arc(a + gap / 2, a + w - gap / 2, 146, 108), e = sv("path", { d: u, fill: `url(#${x.none ? "g0" : x.got > 0 ? "gu" : "gd"})`, opacity: cur && cur !== x ? .3 : 1 }), rim = sv("path", { d: arc(a + gap / 2, a + w - gap / 2, 146, 144.6), fill: "#fff", opacity: x.none ? .08 : cur && cur !== x ? .12 : .55, "pointer-events": "none" }); if (!x.none) e.addEventListener("click", () => { pick = pick === x.id ? null : x.id; drawKamai(); }); out.push(e, rim); a += w; }
  svg.replaceChildren(...out); svg.setAttribute("aria-label", `${b.length} trades, lagaye ${usd(L, 0)}, banaye ${sg(T, 0)}`);
  $("mid").replaceChildren(...(cur ? [el("span", "", side(cur) + (cur.open ? ", khuli hai" : ", " + kday(cur.at))), el("b", tone(cur.got), sg(cur.got, 0)), el("span", "", usd(cur.risk, 0) + " lagaye")] : [el("span", "", T < 0 ? "Nuqsan" : "Banaye"), el("b", tone(T), sg(T, 0)), el("span", "", usd(L, 0) + " lagaye")]));
  $("ks").replaceChildren(...kv([["Lagaye", usd(L, 0), "", b.length + (b.length === 1 ? " trade" : " trades")], ["Profit wali trades", sg(G, 0), tone(G), wn + (wn === 1 ? " trade" : " trades")], ["Nuqsan wali trades", sg(N, 0), tone(N), b.length - wn + (b.length - wn === 1 ? " trade" : " trades")], [T < 0 ? "Kul nuqsan" : "Kul banaye", sg(T, 0), tone(T), L ? "Har $100 par " + (T < 0 ? "-" : "") + "$" + num(100 * T / L, 0) : ""]]).children);
  $("kn").textContent = (b.length ? "" : data().trades.length ? "Is muddat mein koi trade nahi. " : "Pehli trade ke baad chhalla bharna shuru hoga: har tukra ek trade. ") + "Lagaye matlab woh raqam jo stop loss lagne par jati." + (b.some((x) => x.open) ? " Khuli trade bhi shamil hai." : "");
  $("pw").hidden = !b.length; $("pairs").replaceChildren(...b.map((x) => { const e = el("div", "row", el("span", "", usd(x.risk, 0) + " lagaye"), el("b", tone(x.got), sg(x.got, 0)), el("p", "", side(x) + (x.open ? ", khuli hai" : ", " + kday(x.at) + " ko band hui"))); return e; }));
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
        $("btP").textContent = `Bot ${pc(b.ret)}, sirf gold rakhna ${pc(b.hold)}. ${b.start_day.slice(0, 4)} se ${b.end_day.slice(0, 4)}: ${b.trades} trades, ${Math.round(b.win)}% jeeti, sab se bari giravat ${num(b.dd, 1)}%. 1R = ek trade ka risk. Purana natija aage ki guarantee nahi.`;
    $("bt").replaceChildren(...n.map(([yy, r]) => { const l = el("div", "l"), g = el("div", "r"), i = el("i"); i.style.width = 100 * Math.abs(r) / mx + "%"; (r < 0 ? l : g).append(i); return el("div", "yr", el("span", "m", String(yy)), l, g, el("b", r < 0 ? "dn" : "up", (r > 0 ? "+" : "") + r + "R")); }));
  }
}
function tick() { if (real) $("seen").textContent = `Bot ne aakhri dafa ${ago(Math.max(0, (Date.parse(real.now) - Date.parse(real.status_at) + Date.now() - real.seen) / 1000))} pehle market dekhi. Har 30 second mein dekhta hai, PC band ho tab bhi.`; }
function draw() { $("codeS").hidden = true; $("nav").hidden = false; $("demo").hidden = !sample; for (const v of ["vT", "vK", "vD"]) $(v).hidden = v !== view; drawTop(); drawTrades(); if (view === "vT" && candle) drawChart(); drawDetails(); tick(); }

/* Namoona: saaf likha hota hai ke asli nahi, aur kahin save nahi hota */
function showSample() {
  const s = real.status, v = quote ? quote.ask : s.price, B = real.bars, at = (i) => new Date(+B[B.length - i][0] * 1000).toISOString().slice(0, 19);
  const mk = (side, lots, i, j, dist, r) => { const e = +B[B.length - i][1], dir = side === "BUY" ? 1 : -1, risk = lots * OZ * dist; return { side, lots, entry: e, exit: e + dir * dist * r, risk, profit: risk * r, entry_time: at(i), exit_time: at(j), reason: "4-ghante ki candle hadd ke bahar band hui", result: r > 0 ? "Trend chala aur trailing stop ne munafa bachaya." : "Breakout jhoota nikla. Nuqsan plan ke andar raha." }; };
  const trades = [mk("BUY", 0.07, 16, 12, 70, -1), mk("SELL", 0.07, 44, 24, 71, 2.1), mk("SELL", 0.06, 70, 62, 82, -0.4), mk("SELL", 0.07, 112, 96, 69, 1.3), mk("BUY", 0.06, 150, 146, 81, -1)], profit = trades.reduce((a, x) => a + x.profit, 0), entry = +(v + 26.4).toFixed(2);
  const t = { side: "SELL", lots: 0.07, entry, stop: +(entry + 70.2).toFixed(2), risk: 491.4, time: at(7), profit: 26.4 * 7, reason: "4-ghante ki candle hadd ke bahar band hui" };
  sample = { ...real, status: { ...s, trade: t, balance: s.start + profit, today: 62, halted: false }, trades, totals: { n: trades.length, win: trades.filter((x) => x.profit > 0).length, profit, risk: trades.reduce((a, x) => a + x.risk, 0) } };
  draw(); scrollTo(0, 0);
}
$("demoX").addEventListener("click", () => { sample = null; pick = null; draw(); scrollTo(0, 0); });

/* ---------- Data ---------- */
const clean = (x) => (String(x).match(/(?:#k=|^\s*)([\w-]{16,64})\s*$/) || [])[1] || "";
let key = clean(location.hash);
if (key) { store.set("goldbot-code", key); history.replaceState(null, "", location.pathname); } else key = store.get("goldbot-code") || "";
const ask = (x) => { $("codeH").textContent = x; $("codeS").hidden = false; $("vT").hidden = $("vK").hidden = $("vD").hidden = $("nav").hidden = $("demo").hidden = true; $("live").className = "live"; $("liveT").textContent = ""; };
async function api(body, q = "") {
  const r = await fetch(API + q, { method: body ? "POST" : "GET", headers: { "x-goldbot-view": key, ...(body ? { "content-type": "application/json" } : {}) }, body: body && JSON.stringify(body), signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw { status: r.status };
  return r.json();
}
const offline = () => { $("live").className = "live bad"; $("liveT").textContent = real ? "Net nahi, purana data" : "Net nahi"; };
async function load() {
  if (busy) return; if (!key) return ask("Apna code daalo"); busy = true;
  try { const r = await api(); pub = r.push; r.d.seen = Date.now(); store.set("goldbot-data", JSON.stringify(r.d)); r.d.fresh = true; real = r.d; draw(); setup(); }
  catch (e) { if (e && e.status === 401) { real = null; ask("Yeh code sahi nahi"); } else { console.error(e); offline(); } }
  busy = false;
}
async function live() {
  if (!real || !key || document.visibilityState !== "visible") return;
  try { quote = await api(null, "?q=price"); drawTop(); const t = data().status.trade; if (t) drawTrades(); } catch { /* agli dafa */ }
}
$("codeF").addEventListener("submit", (e) => { e.preventDefault(); const k = clean($("code").value); if (!k) return ask("Yeh code sahi nahi"); key = k; store.set("goldbot-code", k); load(); });
const go = (v) => { view = v; pick = null; for (const b of document.querySelectorAll("nav button")) b.dataset.v === v ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"); draw(); scrollTo(0, 0); };
for (const b of document.querySelectorAll("nav button")) b.addEventListener("click", () => go(b.dataset.v));
$("lb").addEventListener("click", () => go("vK"));
for (const b of document.querySelectorAll("#seg button")) b.addEventListener("click", () => { days = +b.dataset.d; pick = null; for (const x of document.querySelectorAll("#seg button")) x.setAttribute("aria-pressed", String(x === b)); drawKamai(); });
addEventListener("resize", () => { if (real && view === "vT" && !candle) drawLine(); });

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
