"use strict";
{
// Zuban aur rang: dono phone mein yaad rehte hain
let en = false, theme = "raat"; const L = (r, e) => en ? e : r;
const TR = [[/^(\w+) ki demo trading shuru, (\S+) nakli balance ke sath/, "$1 demo trading started with a $2 demo balance"], [/^Bot shuru hua, (\S+) nakli balance ke sath/, "Bot started with a $1 demo balance"], [/Signal ka intezar\./, "Waiting for a signal."], [/4-ghante ki candle ([\d,.]+) ke upar band ho to Buy, ([\d,.]+) ke neeche band ho to Sell/, "Buy if a 4-hour candle closes above $1, Sell if it closes below $2"], [/Buy ([\d,.]+) ke upar, Sell ([\d,.]+) ke neeche/, "Buy above $1, Sell below $2"], [/4-ghante ki candle ([\d,.]+) ke upar band hui \(30 candles ka breakout\) aur bara trend bhi upar hai/, "A 4-hour candle closed above $1 (30-candle breakout) and the main trend is up too"], [/4-ghante ki candle ([\d,.]+) ke neeche band hui \(30 candles ka breakout\) aur bara trend bhi neeche hai/, "A 4-hour candle closed below $1 (30-candle breakout) and the main trend is down too"], [/4-ghante ki candle hadd ke bahar band hui/, "A 4-hour candle closed outside the range"], [/Nayi 4-ghante ki candle shuru/, "New 4-hour candle"], [/trade khuli hai/i, "trade is open"], [/trade lagi: (.+?), lagaya (\S+), stop/, "trade opened: $1, risked $2, stop"], [/Khuli (BUY|SELL) trade profit mein/, "Open $1 trade in profit"], [/trade profit mein/, "trade in profit"], [/trade band ho gayi\. Agli 4-ghante ki candle ka intezar/i, "Trade closed. Waiting for the next 4-hour candle"], [/trade band: /i, "trade closed: "], [/12% giravat, (?:bot ne )?nayi trades rok di/, "12% drop, new trades stopped"], [/Gold ki taza khabrein parhi/, "Read the latest gold news"], [/US news calendar check kiya/, "Checked the US news calendar"], [/Market khul gayi/, "Market opened"], [/Market band (?:ho gayi|hai)/, "Market closed"], [/Phone alert bheja: /, "Phone alert sent: "], [/Phone alert nahi ja saka: /, "Phone alert failed: "], [/App notification bheji \((\d+) phone\)/, "App notification sent ($1 phone)"], [/App notification nahi gayi, dobara bhej raha hai/, "App notification failed, sending again"], [/Demo trade lagi: /, "Demo trade opened: "], [/Bot (\d+) minute band raha\. Is candle par nayi trade nahi lega/, "Bot was off for $1 minutes. No new trade on this candle"], [/Bot kuch der band raha, is liye is candle ka signal chhor diya\. Agli candle ka intezar/, "The bot was off for a while, so it skipped this candle. Waiting for the next one"], [/Trend chala aur trailing stop ne munafa bachaya\./, "The trend ran and the trailing stop kept the profit."], [/Taqreeban barabar\. Trend ne zor nahi pakra\./, "About break-even. The trend never got going."], [/Breakout jhoota nikla\. Nuqsan plan ke andar raha\./, "False breakout. The loss stayed within plan."], [/Nuqsan plan se zyada: price (?:gap|tezi se nikal gayi)\./, "Loss bigger than planned: the price jumped."], [/Stop loss\/trailing stop laga/, "Stop loss or trailing stop hit"], [/Ulta signal aa gaya/, "Opposite signal came"], [/Signal hai lekin news calendar nahi mila, is liye trade nahi le raha/, "Signal, but no news calendar, so no trade"], [/Signal hai lekin bari news qareeb hai \((.+?)\), intezar/, "Signal, but big news is close ($1), waiting"], [/Sirf (\d+) candles hain, data ka intezar/, "Only $1 candles so far, waiting for data"], [/Candles ka hisaab theek nahi, trade nahi le raha/, "Candle maths looks wrong, not trading"], [/Nayi candle ka data abhi nahi mila, intezar/, "New candle data not here yet, waiting"], [/Taza price nahi mil rahi/, "No fresh price"], [/price nahi mili/i, "no price"], [/Price gold-api se le raha hai/, "Using the gold-api price"], [/gold-api bhi purani/, "gold-api is old too"], [/purani ya ajeeb price/, "old or odd price"], [/price (?:\d+ minute )?purani/, "old price"]];
const tr = (s) => en && s ? TR.reduce((a, [r, e]) => a.replace(r, e), String(s)) : s;
const COL = () => document.documentElement.classList.contains("din") ? { bg: "#fbfcf7", tx: "#565b4d", gr: "#e6e9db", up: "#5fa300", dn: "#d81f38", ln: "#8b9080", ink: "#10140a" } : { bg: "#1a1c16", tx: "#a9aca1", gr: "#282b23", up: "#c1ff3d", dn: "#ff4257", ln: "#8b8e82", ink: "#fff" };
const $ = (i) => document.getElementById(i), API = "https://wgtdygjohhjhijaxidzq.supabase.co/functions/v1/goldbot-view", OZ = 100;
const el = (t, c, ...kids) => { const e = document.createElement(t); if (c) e.className = c; e.append(...kids.filter((k) => k != null)); return e; };
const num = (v, d = 2) => Math.abs(+v).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
const usd = (v, d = 2) => (v < 0 ? "-$" : "$") + num(v, d), sg = (v, d = 2) => (+(+v).toFixed(d) > 0 ? "+" : "") + usd(+(+v).toFixed(d), d);
const big = (v, plus) => { const a = Math.abs(v), g = plus && +(+v).toFixed(0) > 0 ? "+" : v < 0 ? "-" : ""; return a >= 1e6 ? g + "$" + num(a / 1e6) + "M" : a >= 1e5 ? g + "$" + num(a / 1e3, 0) + "K" : plus ? sg(v, 0) : usd(v, 0); };
const tone = (v) => { const x = +(+v).toFixed(2); return x > 0 ? "up" : x < 0 ? "dn" : ""; };
const M = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], D = { Sun: "Itwar", Mon: "Peer", Tue: "Mangal", Wed: "Budh", Thu: "Jumerat", Fri: "Juma", Sat: "Hafta" };
const dn = (k) => en ? k : D[k];
const mem = {}, store = { get: (k) => { if (k in mem) return mem[k]; try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { mem[k] = v; try { localStorage.setItem(k, v); } catch { /* band hai */ } } };

// Broaker ka waqt (Eastern Europe) se asli waqt, phir Karachi
const EET = new Intl.DateTimeFormat("en-US", { timeZone: "Europe/Athens", hour: "numeric", hourCycle: "h23" }), KHI = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Karachi", weekday: "short", day: "numeric", month: "numeric", hour: "numeric", minute: "2-digit" });
const utc = (s) => { if (cn()) return s; const u = s - 7200; return +EET.format(u * 1000) === new Date(s * 1000).getUTCHours() ? u : s - 10800; };
const srv = (iso) => cn() ? Date.parse(iso) : utc(Date.parse(iso + "Z") / 1000) * 1000; // coins ka waqt pehle se asli hota hai
const kp = (ms) => Object.fromEntries(KHI.formatToParts(ms).map((x) => [x.type, x.value]));
const kday = (ms) => { const p = kp(ms); return p.day + " " + M[p.month - 1]; }, ktime = (ms) => { const p = kp(ms); return p.hour + ":" + p.minute + " " + p.dayPeriod; };
const kfull = (ms) => dn(kp(ms).weekday) + " " + kday(ms) + ", " + ktime(ms), dstr = (s) => { const [, m, d] = s.slice(0, 10).split("-"); return +d + " " + M[m - 1]; };
const ago = (s) => s < 90 ? Math.round(s) + L(" second", " seconds") : s < 5400 ? Math.round(s / 60) + L(" minute", " minutes") : s < 172800 ? Math.round(s / 3600) + L(" ghante", " hours") : Math.round(s / 86400) + L(" din", " days");
const dur = (ms) => { const m = Math.max(0, Math.round(ms / 6e4)), d = Math.floor(m / 1440), h = Math.floor(m / 60) % 24; return d ? d + "d " + h + "h" : h ? h + "h " + m % 60 + "m" : m + " min"; };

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
const WHYS = () => en ? { price: ["No price right now", "The price source is not answering. The bot checks again by itself."], waqfa: ["Market break", "The gold market stops for an hour every night. The bot carries on by itself when it opens."], band: ["Market closed", "The gold market is open Monday to Friday. The bot carries on by itself when it opens."] } : { price: ["Price nahi mil rahi", "Price dene wali jagah jawab nahi de rahi. Bot khud baar baar dekhta rehta hai."], waqfa: ["Market ka waqfa hai", "Gold ki market roz raat ek ghante ke liye rukti hai. Khulte hi bot khud chal parega."], band: ["Market band hai", "Gold ki market Peer se Juma khulti hai. Khulte hi bot khud chal parega."] };
let R = {};
const ARROW = "M6 18L18 6M9 6h9v9", dirIcon = (t) => { const s = sv("svg", { viewBox: "0 0 24 24", "aria-hidden": "true" }); s.append(sv("path", { d: ARROW })); return el("span", "dir " + (t.side === "BUY" ? "b" : "s"), s); };
const pill = (v) => el("span", "pill " + tone(v), sg(v, 0));
function home() {
  const d = data(), s = d.status, t = s.trade;
  put("pos", [t && [t.time, t.stop], s.top, s.bottom, s.halted, why(), s.cur && s.cur[0]], (box) => {
    R = { lp: R.lp, ln: R.ln, ob: R.ob, ov: R.ov };
    if (t) {
      R.pnl = el("div", "pnl"); R.pct = el("span", "pill"); R.now = el("b"); const cell = (k, v) => el("div", "", el("span", "", k), typeof v === "string" ? el("b", "", v) : v), wd = cell(L("Trade kab lagi", "Trade opened"), kfull(srv(t.time))); wd.className = "w";
      return box.replaceChildren(el("div", "hh", el("h2", "", side(t) + " " + nm() + L(" khuli hai", " is open")), R.pct), R.pnl, el("div", "duo", cell("Amount", usd(t.lots * oz() * t.entry, 0)), cell(L("Lagaye", "Risked"), usd(t.risk, 0)), cell(L("Trade lagi", "Entry price"), usd(t.entry)), cell(Nm() + L(" abhi", " now"), R.now), cell("Stop loss", usd(t.stop)), cell(L("Kitni der se", "Open for"), R.for = el("b")), wd));
    }
    if (s.halted || !isOpen() || !s.cur) return box.replaceChildren(el("h2", "", s.halted ? L("Bot ruka hua hai", "The bot has stopped") : WHYS()[why() || "band"][0]), el("p", "say", s.halted ? L("Demo balance 12% gir gaya tha, is liye nayi trades band hain.", "The demo balance fell 12%, so new trades are off.") : WHYS()[why() || "band"][1]));
    R.end = utc(s.cur[0]) * 1000 + 144e5; R.cd = el("div"); R.arc = sv("circle", { cx: 33, cy: 33, r: 28, stroke: "var(--pf)", "stroke-linecap": "round", pathLength: 1, "stroke-dasharray": "1 1" }); const g = sv("svg", { viewBox: "0 0 66 66", "aria-hidden": "true" }); g.append(sv("circle", { cx: 33, cy: 33, r: 28, stroke: "var(--pan2)" }), R.arc);
    R.sd = el("span"); R.bd = el("span"); R.sb = el("div", "", el("span", "", L("Sell lagegi", "Will Sell at")), el("b", "", s.bottom == null ? "--" : usd(s.bottom)), R.sd); R.bb = el("div", "", el("span", "", L("Buy lagegi", "Will Buy at")), el("b", "", s.top == null ? "--" : usd(s.top)), R.bd);
    box.replaceChildren(el("div", "hh", R.hd = el("h2", "", L("Agla faisla", "Next decision")), el("span", "m", kfull(R.end))), el("div", "cdn", R.cd, g), el("div", "duo", R.sb, R.bb));
  });
  list(); tickHome(); clock();
}
// Bot ki soch: sirf asli hisaab se (trend ki line, stop, signal, ATR, news). Andaza andaza hi hai, us ka record sath likha hota hai
function think() {
  const d = data(), s = d.status, t = s.trade, px = pxNow(null), hide = px == null || s.ema == null || s.top == null || s.bottom == null || s.halted || !isOpen(); $("thk").hidden = hide; if (hide) return;
  const up = px > s.ema, gap = "$" + num(px - s.ema, 0), line = usd(s.ema, 0), a = s.atr || 0, rows = [], say = (h, x) => rows.push([h, x]);
  const call = !cn() && !sample && real.calls.find((x) => x.ok == null && x.call), dirUp = call ? call.call > 0 : up, done = cn() ? [] : real.calls.filter((x) => x.ok != null).slice(0, 60), hit = done.filter((x) => x.ok).length;
  if (t) {
    const buy = t.side === "BUY", good = buy === up, at0 = (buy ? 1 : -1) * (t.stop - t.entry) * t.lots * oz(), far = "$" + num(pxNow(t) - t.stop, 0), way = buy ? L("upar", "up") : L("neeche", "down");
    say(L("Trade band kyun nahi ki", "Why the trade is still open"), good ? L(`Bara trend abhi bhi ${way} hai: price trend ki line ${line} se ${gap} ${way} hai. Bot ko lagta hai ye move abhi baaki hai, is liye trade ko chalne de raha hai.`, `The main trend is still ${way}: price is ${gap} ${buy ? "above" : "below"} the trend line at ${line}. The bot expects the move to go on, so it lets the trade run.`) : L(`Price trend ki line ${line} ke doosri taraf aa gayi hai, yani trade kamzor hai. Lekin stop ya ulta signal abhi nahi aaya, is liye bot intezar kar raha hai.`, `Price has crossed the trend line at ${line}, so the trade looks weak. The stop or an opposite signal has not come yet, so the bot is waiting.`));
    say(L("Kab band karega", "When it will close"), L(`Price ${usd(t.stop)} par aaye (abhi ${far} door), ya 4 ghante ki candle ${usd(buy ? s.bottom : s.top)} ke ${buy ? "neeche" : "upar"} band ho. Stop par natija taqreeban ${sg(at0, 0)} hoga.`, `If price reaches ${usd(t.stop)} (${far} away now), or a 4-hour candle closes ${buy ? "below" : "above"} ${usd(buy ? s.bottom : s.top)}. At the stop the result is about ${sg(at0, 0)}.`));
  } else say(L("Abhi trade kyun nahi", "Why there is no trade"), L(`Price ${usd(s.bottom)} aur ${usd(s.top)} ke beech hai. Bot tab tak rukta hai jab tak 4 ghante ki candle in se bahar band na ho.`, `Price is between ${usd(s.bottom)} and ${usd(s.top)}. The bot waits until a 4-hour candle closes outside these levels.`));
  say(L("Andaza: ", "Prediction: ") + (dirUp ? L("upar", "up") : L("neeche", "down")), (call ? L("Agle din ke liye. ", "For the next day. ") : L(`Trend ke hisaab se, price trend ki line ${line} ke ${up ? "upar" : "neeche"} hai. `, `From the trend: price is ${up ? "above" : "below"} the trend line at ${line}. `)) + (done.length ? L(`Pichhle ${done.length} andazon mein se ${hit} sahi nikle, pakki baat nahi.`, `${hit} of the last ${done.length} predictions were right, so it is not certain.`) : L("Is ka record abhi nahi bana, pakki baat nahi.", "No track record yet, so it is not certain.")));
  if (a) say(L("Kitna hil sakti hai", "How far it can move"), L(`4 ghante mein aam taur par $${num(a, 0)} tak: yani ${usd(px - a, 0)} se ${usd(px + a, 0)} ke beech.`, `Usually up to $${num(a, 0)} in 4 hours: between ${usd(px - a, 0)} and ${usd(px + a, 0)}.`));
  const n = (real.status.news || []).find((x) => Date.parse(x[0]) > clk() - 18e5); if (n) say(L("Aane wali news", "News ahead"), n[1] + ", " + kfull(Date.parse(n[0])) + L(". Us waqt price achanak kisi bhi taraf ja sakti hai.", ". Price can jump either way around that time."));
  const p = $("thP"); text(p, dirUp ? L("Upar", "Up") : L("Neeche", "Down")); p.className = "pill " + (dirUp ? "up" : "dn");
  const B = $("thB"); while (B.childElementCount > rows.length) B.lastChild.remove(); rows.forEach(([a, b], i) => { let e = B.children[i]; if (!e) B.append(e = el("div", "", el("b"), el("p"))); text(e.firstChild, a); text(e.lastChild, b); });
}
// Live update: trade ke dauran kya hota gaya. 5 minute ki asli prices se banta hai, har line ka waqt sath
const past = {}; let pastBusy = false;
async function loadPast() {
  const a = mk(), p = past[a]; if (sample || pastBusy || (p && Date.now() - p.at < 60000)) return; pastBusy = true;
  try { const r = await api(null, "?q=bars&a=" + a + "&s=300"); if (!Array.isArray(r.b)) throw new Error("candles"); past[a] = { at: Date.now(), b: r.b }; } catch { past[a] = { at: Date.now() - 30000, b: p ? p.b : [] }; } finally { pastBusy = false; }
  if (a === mk()) feed();
}
function feed() {
  const d = data(), s = d.status, t = s.trade; loadPast(); const got = past[mk()], b = got ? got.b.filter((x) => (x[0] + 300) * 1000 <= clk()) : [], hide = sample || !b.length || pxNow(null) == null; $("lv").hidden = hide; if (hide) return;
  const N = Nm(), rows = [], put1 = (at, c, x) => rows.push([at, c, x]), atEnd = (x) => (x[0] + 300) * 1000, u = (v) => usd(v), old = b[Math.max(0, b.length - 6)], chg = pxNow(null) - old[4], now = $("lvN"), P = $("lvP");
  const moved = Math.abs(chg) < (s.atr || 0) * .08 ? L("Pichhle 30 minute mein price taqreeban wahin hai.", "Price has barely moved in 30 minutes.") : L(`Pichhle 30 minute mein ${nm()} ${usd(Math.abs(chg))} ${chg > 0 ? "upar" : "neeche"} gaya.`, `${N} went ${chg > 0 ? "up" : "down"} ${usd(Math.abs(chg))} in the last 30 minutes.`);
  if (t) {
    const dir = t.side === "BUY" ? 1 : -1, T0 = srv(t.time), sp = dir < 0 ? pxNow({ side: "SELL" }) - pxNow(null) : 0, f = (p) => dir * (p + sp - t.entry) * t.lots * oz(), step = Math.max(t.risk * .055, 5), g = (v) => sg(v, 0);
    let said = null, peak = 0, peakAt = 0, px0 = t.entry, gave = false, last = T0; if (b[0][0] * 1000 <= T0) said = 0;
    if (clk() - T0 < 1728e5) put1(T0, "", L(`${side(t)} trade lagi, ${u(t.entry)} par.`, `${side(t)} trade opened at ${u(t.entry)}.`));
    for (const x of b) {
      const at = atEnd(x), p = f(x[4]), top = f(dir > 0 ? x[2] : x[3]); if (at <= T0) continue; if (said == null) { said = p; px0 = x[4]; last = at; }
      if (top >= peak + step) gave = false; if (top > peak) { peak = top; peakAt = at; }
      let c = null, m; if (!gave && peak >= t.risk * .15 && p <= peak * .5) { gave = true; c = "dn"; m = L(`Profit ${g(peak)} tak gaya tha, ab ${g(p)}. Band nahi kiya kyunke stop ${u(t.stop)} abhi door hai.`, `Profit had reached ${g(peak)}, now ${g(p)}. Not closed because the stop at ${u(t.stop)} is still far.`); }
      else if (Math.abs(p - said) >= step) { const up = p > said; c = up ? "up" : "dn"; m = L(`${g(said)} se ${g(p)}. ${N} ${u(px0)} se ${u(x[4])} par, trade ${up ? "ke haq mein" : "ke khilaf"}.`, `${g(said)} to ${g(p)}. ${N} from ${u(px0)} to ${u(x[4])}, ${up ? "in favour of" : "against"} the trade.`); }
      else if (at - last > 72e5) { c = ""; m = L(`2 ghante se khaas nahi hila, ${g(p)}.`, `Little change in 2 hours, ${g(p)}.`); }
      if (c != null) { put1(at, c, m); said = p; px0 = x[4]; last = at; }
    }
    const p = pnl(t); if (p > peak) { peak = p; peakAt = clk(); }
    text(now, L(`Abhi ${g(p)}. `, `Now ${g(p)}. `) + (peak - p >= step && peakAt ? L(`Sab se zyada ${g(peak)} tha, ${ktime(peakAt)} par. `, `The best was ${g(peak)}, at ${ktime(peakAt)}. `) : "") + moved + (Math.abs(chg) >= (s.atr || 0) * .08 ? (chg > 0) === (dir > 0) ? L(" Ye trade ke haq mein hai.", " That helps the trade.") : L(" Ye trade ke khilaf hai.", " That is against the trade.") : "")); text(P, g(p)); P.className = "pill " + tone(p);
  } else {
    let px0 = b[0][4]; const h = (s.atr || 0) * .5; for (const x of b) if (h && Math.abs(x[4] - px0) >= h) { const up = x[4] > px0; put1(atEnd(x), "", L(`${N} ${u(px0)} se ${u(x[4])} par ${up ? "charh" : "gir"} gaya.`, `${N} ${up ? "rose" : "fell"} from ${u(px0)} to ${u(x[4])}.`)); px0 = x[4]; }
    const px = pxNow(null), nb = s.top - px < px - s.bottom; text(now, moved + (s.top && s.bottom ? L(` ${nb ? "Buy" : "Sell"} ka level ${u(nb ? s.top : s.bottom)} hai, abhi ${u(Math.abs((nb ? s.top : s.bottom) - px))} door.`, ` The ${nb ? "Buy" : "Sell"} level is ${u(nb ? s.top : s.bottom)}, ${u(Math.abs((nb ? s.top : s.bottom) - px))} away.`) : "")); text(P, ""); P.className = "pill"; P.hidden = true;
  } if (t) P.hidden = false;
  for (const x of (d.trades || []).slice(0, 3)) { if (!x.exit_time) continue; const at = srv(x.exit_time); if (clk() - at < 864e5) put1(at, tone(x.profit), L(`Trade band hui, ${sg(x.profit, 0)}. `, `Trade closed, ${sg(x.profit, 0)}. `) + (tr(x.result) || "")); }
  rows.sort((a, c) => c[0] - a[0]); const show = rows.slice(0, 7), B = $("lvB"); while (B.childElementCount > show.length) B.lastChild.remove(); show.forEach(([at, c, x], i) => { let e = B.children[i]; if (!e) B.append(e = el("div", "", el("small"), el("p"))); e.className = c; text(e.firstChild, (kday(at) === kday(clk()) ? "" : kday(at) + ", ") + ktime(at)); text(e.lastChild, x); });
}
function stat() { // upar wali line: har safhe par
  if (off || !real) return; const d = data(), px = pxNow(null);
  const wait = !sample && (!real.fresh || Date.now() - real.seen > 9e4), dead = !sample && !wait && (Date.parse(d.now) - Date.parse(d.status_at) + Date.now() - d.seen) / 1000 > 1200, o = isOpen();
  $("live").className = "live " + (dead ? "bad" : o && !wait ? "on" : ""); text("liveT", wait ? L("Aa raha hai", "Loading") : dead ? L("Bot khamosh hai", "Bot is silent") : o ? "Live, " + nm() + " " + usd(px) : why() === "price" ? L("Price nahi mil rahi", "No price") : L("Market band", "Market closed"));
}
// Teeno account ek nazar mein: kul nafa ya nuqsan, phir har market ki khuli trade
function three() {
  const box = $("tri"), C = real && real.coins || {}, L3 = [["xau", "Gold", real], ["btc", "Bitcoin", C.btc], ["eth", "Ethereum", C.eth]].filter((x) => x[2] && x[2].status); box.hidden = !!sample || L3.length < 2; if (box.hidden) return;
  const V = L3.map(([k, n, d]) => { const s = d.status, t = s.trade, mine = k === asset, p = mine && t ? pnl(t) : t ? t.profit : 0; return { k, n, t, now: p, v: s.balance - s.start + p }; }), sum = V.reduce((a, x) => a + x.v, 0);
  put("tri", [V.map((x) => [x.k, x.t && x.t.side]), asset], (b) => {
    R3 = { tot: el("div", "tt"), r: {} }; b.replaceChildren(el("div", "hh", el("h2", "", L("Teeno account, kul", "All three accounts")), R3.tot));
    for (const x of V) { const v = el("strong"), i = sv("svg", { viewBox: "0 0 24 24", "aria-hidden": "true" }); i.append(sv("path", { d: "M9 5l7 7-7 7" })); const e = el("button", "r", el("span", "", el("b", "", x.n), el("small", "", x.t ? side(x.t) + L(" trade khuli hai", " trade is open") : L("Signal ka intezar", "Waiting for a signal"))), v, i); if (x.k === asset) e.setAttribute("aria-current", "true"); e.addEventListener("click", () => { buzz(8); market(x.k); dots(); $("pos").scrollIntoView({ block: "start", behavior: calm ? "auto" : "smooth" }); }); R3.r[x.k] = v; b.append(e); }
  });
  text(R3.tot, sg(sum)); R3.tot.className = "tt " + tone(sum); for (const x of V) { text(R3.r[x.k], sg(x.v)); R3.r[x.k].className = tone(x.v); }
}
let R3 = null;
function tickHome() {
  const d = data(), s = d.status, t = s.trade, p = pnl(t), eq = s.balance + p, day = s.today + (t ? p - t.profit : 0), px = pxNow(null); if (px == null) return;
  roll($("bal"), usd(eq)); text("day", sg(day)); const T = +d.totals.profit + p; text("tot", sg(T) + (T ? " (" + (T < 0 ? "-" : "") + num(100 * T / s.start, 1) + "%)" : ""));
  text("tola", cn() ? num(eq / px, 3) + " " + Nm() + L(" ke barabar", " worth") : tola(eq, px) + L(" tola sone ke barabar", " tola of gold")); text("balH", cn() ? "Demo balance, " + Nm() : "Demo balance, Gold"); const h = $("hero").classList; h.toggle("up", !!t && p > 0); h.toggle("dn", !!t && p < 0); boss(!!t && p < 0);
  const all = book(1e9), Lg = all.reduce((q, x) => q + x.risk, 0), B = all.reduce((q, x) => q + x.got, 0);
  roll($("lA"), big(Lg)); roll($("lB"), big(B, 1)); $("lZ").className = tone(B); text("lAn", all.length ? all.length + (all.length === 1 ? " trade" : " trades") : L("abhi koi trade nahi", "no trades yet")); text("lBn", all.length ? per100(Lg, B) : L("trade ke baad", "after a trade"));
  if (t && R.pnl) { roll(R.pnl, sg(p)); R.pnl.className = "pnl " + tone(p); { const q = Math.round(100 * p / t.risk); text(R.pct, (q > 0 ? "+" : "") + (q || 0) + "%"); } R.pct.className = "pill " + tone(p); text(R.now, usd(pxNow(t))); text(R.for, dur(clk() - srv(t.time))); }
  if (R.sd) { const a = px - s.bottom, b = s.top - px; text(R.sd, a > 0 ? "$" + num(a) + L(" door", " away") : L(ktime(R.end).replace(":00", "") + " ka intezar", "waiting for " + ktime(R.end).replace(":00", ""))); text(R.bd, b > 0 ? "$" + num(b) + L(" door", " away") : L(ktime(R.end).replace(":00", "") + " ka intezar", "waiting for " + ktime(R.end).replace(":00", ""))); R.sb.className = a <= b ? "hot" : ""; R.bb.className = b < a ? "hot" : ""; }
  $("day").className = tone(day); $("tot").className = tone(T); three(); stat(); think(); feed();
  if (at === 0) candle ? tickCandle() : line();
}
function clock() { if (R.end) { const l = Math.max(0, Math.round((R.end - clk()) / 1000)), z = (n) => String(n).padStart(2, "0"); roll(R.cd, z(Math.floor(l / 3600)) + ":" + z(Math.floor(l / 60) % 60) + ":" + z(l % 60), true); R.arc.setAttribute("stroke-dashoffset", Math.min(1, l / 14400)); text(R.hd, l ? L("Agla faisla", "Next decision") : L("Faisla ho raha hai", "Deciding now")); if (l === 0 && !R.asked) { R.asked = 1; setTimeout(load, 6000); } } if (at === 3) seen(); }
const per100 = (l, b) => l ? L("har $100 par ", "per $100: ") + sg(100 * b / l, 0) : "";

/* ---------- Gold ka chart ---------- */
let span = 60, candle = false, G = null, pts = [], scrub = null;
function line() {
  const d = data(), s = d.status, t = s.trade, v = pxNow(null), W = $("plot").clientWidth, H = 226, g = $("ln"); g.setAttribute("aria-label", Nm() + " ki price"); if (!W || v == null) return;
  const src = d.bars.filter((x) => !s.cur || x[0] < s.cur[0]).slice(-(cn() ? Math.round(span * 7 / 5) : span)), step = Math.ceil(src.length / 64), b = src.filter((_, i) => (src.length - 1 - i) % step === 0).map((x) => [utc(+x[0]) * 1000 + 144e5, +x[4]]); b.push([Date.now(), v]); if (b.length < 2) return caption(usd(v), Nm() + L(", chart jama ho raha hai", ", chart is filling up"));
  const lv = t ? [[L("Trade lagi", "Entry"), t.entry], ["Stop loss", t.stop]] : [["Buy", s.top], ["Sell", s.bottom]], vals = b.map((x) => x[1]).concat(lv.map((x) => x[1]).filter((x) => x != null)), lo = Math.min(...vals), hi = Math.max(...vals), X = (i) => (W - 30) * i / (b.length - 1), Y = (q) => 24 + (H - 50) * (hi - q) / ((hi - lo) || 1);
  if (!G) {
    const lg = sv("linearGradient", { id: "lf", x1: 0, x2: 0, y1: 0, y2: 1 }); lg.append(sv("stop", { offset: 0, style: "stop-color:var(--pf)", "stop-opacity": .28 }), sv("stop", { offset: 1, style: "stop-color:var(--pf)", "stop-opacity": 0 })); const df = sv("defs", {}); df.append(lg);
    G = { f: sv("path", { fill: "url(#lf)" }), l: [0, 1].map(() => [sv("line", { x1: 0, stroke: "var(--low)", "stroke-dasharray": "2 6", "stroke-linecap": "round" }), sv("text", {})]), p: sv("path", { fill: "none", stroke: "var(--pf)", "stroke-width": 2.6, "stroke-linejoin": "round", "stroke-linecap": "round", pathLength: 1 }), dots: sv("g", { fill: "var(--pan)", stroke: "var(--pf)", "stroke-width": 2 }), h: sv("circle", { r: 9, fill: "var(--pf)", class: "pls" }), e: sv("circle", { r: 5, fill: "var(--pf)" }), sl: sv("line", { y1: 0, y2: H, stroke: "var(--ink)", "stroke-width": 1, opacity: 0 }), sd: sv("circle", { r: 6, fill: "var(--ink)", opacity: 0 }) };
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
  caption(q ? usd(q[3]) : usd(v), q ? kfull(q[2]) : Nm() + ", " + (dif < 0 ? "-" : "+") + "$" + num(dif) + L(" is arse mein", " over this period"));
}
const caption = (a, b) => { const c = $("cap"); if (!c.firstChild) c.append("", el("small")); if (c.firstChild.nodeType !== 3) c.prepend(""); c.firstChild.data = a; text(c.querySelector("small"), b); };
let chart = null, candles = null, marks = null, lines = [], fed = "", lib = null;
// Chhoti candles (1 minute se 1 ghanta) server se aati hain, aakhri candle live price ke sath hilti hai. 4 ghante wali bot ki apni candles hain
const TF = { 60: ["1 minute ki", "1 minute"], 300: ["5 minute ki", "5 minute"], 3600: ["1 ghante ki", "1 hour"], 14400: ["4 ghante ki", "4 hour"] }, mk = () => who(), tfOf = () => { const v = +store.get("goldbot-tf-" + mk()); return TF[v] ? v : cn() ? 60 : 14400; };
let tf = 14400, fine = null, fineBusy = "";
const small = () => tf !== 14400 && !sample, fkey = () => mk() + ":" + tf;
async function loadFine() {
  if (!small() || !candle || at !== 0 || document.hidden) return; const k = fkey(); if (fineBusy === k) return; fineBusy = k;
  try { const r = await api(null, "?q=bars&a=" + mk() + "&s=" + tf); if (!Array.isArray(r.b)) throw new Error("candles"); if (k === fkey() && small()) { fine = { k, b: r.b, at: Date.now() }; fed = ""; await drawChart(); } } catch { /* agli dafa */ } finally { if (fineBusy === k) fineBusy = ""; }
}
function setTf(v) { tf = v; for (const b of $("tf").children) b.setAttribute("aria-pressed", String(+b.dataset.s === tf)); }
const script = (src) => new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });
let base = null; const zoom = () => { const sm = small(), n = sm ? (fine && fine.k === fkey() ? fine.b.length : 0) : data().bars.length, w = Math.min(n, sm ? 60 : cn() ? Math.round(span * 7 / 5) : span); base = [n - Math.max(w, 12), n + 3]; $("zr").hidden = true; chart.priceScale("right").applyOptions({ autoScale: true }); chart.timeScale().setVisibleLogicalRange({ from: base[0], to: base[1] }); };
const zoomBy = (k) => { if (!chart) return; const t = chart.timeScale(), r = t.getVisibleLogicalRange(); if (!r) return; const n = small() ? (fine ? fine.b.length : 60) : data().bars.length, w = Math.max(10, Math.min(n + 4, (r.to - r.from) * k)); t.setVisibleLogicalRange({ from: Math.max(-.5, r.to - w), to: r.to }); };
$("zi").addEventListener("click", () => { buzz(6); zoomBy(.65); }); $("zo").addEventListener("click", () => { buzz(6); zoomBy(1.55); }); $("zr").addEventListener("click", () => { buzz(6); zoom(); });
function tickCandle() {
  const s = data().status, v = pxNow(null); if (v == null) return;
  if (small()) {
    const ok = fine && fine.k === fkey(); caption(usd(v), Nm() + ", " + L(...TF[tf]) + " candles" + (ok ? (fine.b.length < 5 ? L(", abhi jama ho rahi hain", ", still filling up") : "") : L(" aa rahi hain", " loading"))); if (!ok || !candles || !isOpen() || fed !== "f" + fkey()) return;
    const t = Math.floor(clk() / 1000 / tf) * tf, l = fine.b[fine.b.length - 1]; let x = l;
    if (!l || t > l[0]) fine.b.push(x = [t, v, v, v, v]); else { l[2] = Math.max(l[2], v); l[3] = Math.min(l[3], v); l[4] = v; }
    return candles.update({ time: x[0] + 18000, open: x[1], high: x[2], low: x[3], close: x[4] });
  } if (candles && s.cur && fed.startsWith(who())) { const [t, o, h, l] = s.cur; candles.update({ time: utc(t) + 18000, open: o, high: Math.max(h, v), low: Math.min(l, v), close: v }); } caption(usd(v), Nm() + L(", har candle 4 ghante", ", 4-hour candles"));
}
async function drawChart() {
  if (!window.LightweightCharts) await (lib = lib || script("chart.js").catch((e) => { lib = null; throw e; }));
  const K = LightweightCharts, C = COL(), d = data(), s = d.status, t = s.trade;
  if (!chart) {
    chart = K.createChart($("ch"), { autoSize: true, layout: { background: { color: "transparent" }, textColor: C.tx, fontFamily: "Outfit, sans-serif", fontSize: 12 }, grid: { vertLines: { visible: false }, horzLines: { color: C.gr } }, rightPriceScale: { borderVisible: false }, timeScale: { borderVisible: false, timeVisible: true, secondsVisible: false, minBarSpacing: 1.2, maxBarSpacing: 60, fixLeftEdge: true, rightOffset: 3 }, handleScale: { axisPressedMouseMove: { time: true, price: false }, axisDoubleClickReset: true, pinch: true, mouseWheel: true }, crosshair: { mode: 0 }, handleScroll: { vertTouchDrag: false }, localization: { priceFormatter: (p) => num(p) } });
    candles = chart.addSeries(K.CandlestickSeries, { upColor: C.up, downColor: C.dn, wickUpColor: C.up, wickDownColor: C.dn, borderVisible: false, priceLineColor: C.ink });
    marks = K.createSeriesMarkers(candles, []); chart.timeScale().subscribeVisibleLogicalRangeChange((r) => { if (!r || !base) return; const moved = Math.abs(r.to - r.from - base[1] + base[0]) > 3 || Math.abs(r.to - base[1]) > 4; if ($("zr").hidden === moved) $("zr").hidden = !moved; });
  }
  const sm = small(), have = sm && fine && fine.k === fkey(); if (sm && (!have || Date.now() - fine.at > 25000)) loadFine();
  const k = sm ? (have ? "f" + fkey() : "-") : who() + (d.bars.length ? d.bars[d.bars.length - 1][0] : "") + ":" + (s.cur && s.cur[0]);
  for (const x of lines) candles.removePriceLine(x);
  lines = (t ? [[t.entry, L("Trade lagi", "Entry")], [t.stop, "Stop"]] : [[s.top, "Buy"], [s.bottom, "Sell"]]).filter((x) => x[0] != null).map(([price, title]) => candles.createPriceLine({ price, title, color: C.ln, lineWidth: 1, lineStyle: 1, axisLabelVisible: true }));
  if (fed !== k) { const near = chart.at === fkey() && !$("zr").hidden && chart.timeScale().getVisibleLogicalRange(); fed = k; candles.setData(sm ? (have ? fine.b.map(([a, o, h, l, c]) => ({ time: a + 18000, open: o, high: h, low: l, close: c })) : []) : d.bars.filter((b) => !s.cur || b[0] < s.cur[0]).map(([a, o, h, l, c]) => ({ time: utc(+a) + 18000, open: +o, high: +h, low: +l, close: +c }))); if (near) chart.timeScale().setVisibleLogicalRange(near); else if (!sm || have) { zoom(); chart.at = fkey(); } }
  const bar = (iso) => { if (sm) { const x = srv(iso) / 1000; return x - x % tf + 18000; } const x = Date.parse(cn() ? iso : iso + "Z") / 1000; return utc(x - x % 14400) + 18000; }, first = sm ? (have && fine.b.length ? fine.b[0][0] + 18000 : Infinity) : utc(+d.bars[0][0]) + 18000;
  marks.setMarkers([...(t ? [t] : []), ...d.trades].flatMap((x) => { const b = x.side === "BUY"; return [{ time: bar(x.entry_time || x.time), position: b ? "belowBar" : "aboveBar", shape: b ? "arrowUp" : "arrowDown", color: C.ink, text: side(x) }, x.exit_time && { time: bar(x.exit_time), position: b ? "aboveBar" : "belowBar", shape: "circle", color: x.profit > 0 ? C.up : C.dn, text: sg(x.profit, 0) }]; }).filter((x) => x && x.time >= first).sort((a, b) => a.time - b.time));
  tickCandle();
}
{ const f = (e) => { scrub = e.clientX - $("plot").getBoundingClientRect().left; line(); }, end = () => { if (scrub != null) { scrub = null; line(); } };
  $("ln").addEventListener("pointerdown", (e) => { buzz(6); f(e); }); $("ln").addEventListener("pointermove", (e) => { if (scrub != null) f(e); }); for (const k of ["pointerup", "pointercancel", "pointerleave"]) $("ln").addEventListener(k, end); }

/* ---------- Kamai: har tukra ek trade, lambai = kitne lagaye ---------- */
const hue = (v) => tone(v) === "up" ? "var(--pf)" : tone(v) ? "var(--red)" : "var(--none)";
let days = 1e9, pick = null, grow = 0, sweep = 0;
function book(n) {
  const d = data(), t = d.status.trade, today = kday(clk());
  return [...(t ? [{ side: t.side, risk: +t.risk, got: pnl(t), at: clk(), open: true, id: "o" }] : []), ...d.trades.map((x) => ({ side: x.side, risk: +x.risk, got: +x.profit, at: srv(x.exit_time), id: x.entry_time }))].filter((x) => x.open || (n === 0 ? kday(x.at) === today : x.at >= clk() - n * 864e5));
}
function arc(a, b, R, q) { const P = (g, w) => (150 + w * Math.sin(g)).toFixed(2) + " " + (150 - w * Math.cos(g)).toFixed(2), big = b - a > Math.PI ? 1 : 0; return `M${P(a, R)}A${R} ${R} 0 ${big} 1 ${P(b, R)}L${P(b, q)}A${q} ${q} 0 ${big} 0 ${P(a, q)}Z`; }
function ring(b) {
  const seg = b.length ? b.slice().reverse() : [{ risk: 1, none: true }], sum = seg.reduce((q, x) => q + x.risk, 0), gap = seg.length > 1 ? .05 : 0; let a = 0;
  $("rs").replaceChildren(...seg.map((x) => { const w = 2 * Math.PI * x.risk / sum * grow, on = pick === x.id, e = sv("path", { d: arc(a + gap / 2, Math.max(a + gap / 2 + .001, a + w - gap / 2 - (gap ? 0 : .0002)), on ? 149 : 142, 92), fill: x.none ? "var(--pan2)" : hue(x.got), opacity: pick && !on ? .35 : 1, "data-id": x.id || "", "stroke-linejoin": "round", "stroke-width": x.none ? 0 : 5, stroke: x.none ? "none" : hue(x.got) }); a += w; return e; }));
}
function kamai(enter) {
  const b = book(days), S = (f, k) => b.filter(f).reduce((q, x) => q + x[k], 0), Lg = S(() => 1, "risk"), T = S(() => 1, "got"), W = b.filter((x) => tone(x.got) === "up").length, N = b.filter((x) => tone(x.got) === "dn").length, cur = b.find((x) => x.id === pick);
  if (enter && !calm) { cancelAnimationFrame(sweep); const t0 = performance.now(), f = (t) => { const k = Math.min(1, (t - t0) / 750); grow = 1 - Math.pow(1 - k, 3); ring(book(days)); if (k < 1) sweep = requestAnimationFrame(f); }; grow = 0; sweep = requestAnimationFrame(f); sigs.rs = ""; }
  else if (grow === 0) grow = 1;
  if (!enter || calm) put("rs", [days, pick, b.map((x) => [x.id, tone(x.got)]), data() === sample], () => ring(b));
  $("rs").setAttribute("aria-label", `${b.length} trades, ${en ? "risked" : "lagaye"} ${usd(Lg, 0)}, ${en ? "made" : "banaye"} ${sg(T, 0)}`);
  text("m1", cur ? side(cur) + (cur.open ? L(", khuli hai", ", open") : ", " + kday(cur.at)) : L("Banaye", "Made")); roll($("m2"), big(cur ? cur.got : T, 1)); $("m2").className = tone(cur ? cur.got : T); text("m3", (cur ? usd(cur.risk, 0) : usd(Lg, 0)) + L(" lagaye", " risked"));
  put("leg", [W, N, b.length], (e) => { const i = (c, x) => { const k = el("i"); k.style.background = c; return el("span", "", k, x); }; e.replaceChildren(...(b.length ? [i("var(--pf)", W + L(" profit mein", " in profit")), i("var(--red)", N + L(" nuqsan mein", " in loss")), b.length - W - N ? i("var(--none)", b.length - W - N + L(" barabar", " even")) : ""] : [i("var(--track)", L("Har trade ka ek tukra banega", "Each trade gets a slice"))])); });
  roll($("kA"), big(Lg)); text("kAn", b.length + (b.length === 1 ? " trade" : " trades")); roll($("kB"), big(T, 1)); $("kZ").className = tone(T); text("kBn", Lg ? per100(Lg, T) : L("trade ke baad", "after a trade"));
  text("kn", (b.length ? "" : data().trades.length ? L("Is muddat mein koi trade nahi. ", "No trades in this period. ") : "") + L("Lagaye matlab woh raqam jo stop loss lagne par jati.", "Risked means the amount lost if the stop loss is hit.") + (b.some((x) => x.open) ? L(" Khuli trade bhi shamil hai.", " Includes the open trade.") : "") + (days === 0 && b.length ? L(" Yahan poori trade ka profit hai, sirf aaj ka hissa nahi.", " This is the profit of the whole trade, not only today\u2019s part.") : ""));
  $("pw").hidden = !b.length; const mx = Math.max(1, ...b.map((x) => Math.max(x.risk, Math.abs(x.got)))), wd = (v) => (58 * Math.abs(v) / mx).toFixed(1) + "%";
  put("pairs", [days, Math.round(mx / 60), b.map((x) => [x.id, tone(x.got), x.open ? 0 : x.got])], (e) => e.replaceChildren(...b.map((x) => { const a = el("i"), c = el("i"), v = el("span", tone(x.got), sg(x.got, 0)); a.style.cssText = "background:var(--track);width:" + wd(x.risk); c.style.cssText = `background:${hue(x.got)};width:` + wd(x.got); if (x.open) { R.ob = c; R.ov = v; } return el("div", "pr", el("div", "hh", el("b", "", side(x) + " " + nm()), el("span", "m", x.open ? L("Khuli hai", "Open") : kfull(x.at))), el("div", "br", a, usd(x.risk, 0) + L(" lagaye", " risked")), el("div", "br", c, v)); })));
  if (b[0] && b[0].open && R.ov && R.ov.isConnected) { text(R.ov, sg(b[0].got, 0)); R.ob.style.width = wd(b[0].got); }
}
$("rs").addEventListener("click", (e) => { const id = e.target.dataset && e.target.dataset.id; if (!id) return; buzz(8); pick = pick === id ? null : id; kamai(); });

/* ---------- Trades ---------- */
let filt = "a";
function list() {
  const d = data(), t = d.status.trade, all = [...(t ? [{ ...t, open: true }] : []), ...d.trades], rows = all.filter((x) => filt === "a" || (filt === "o" ? x.open : !x.open && tone(x.profit) === (filt === "w" ? "up" : "dn")));
  put("tb", [filt, rows.map((x) => [x.entry_time || x.time, x.profit && !x.open ? x.profit : 0, x.stop]), all.length, data() === sample], (box) => {
    const keep = new Set([...box.querySelectorAll(".tr[open]")].map((x) => x.dataset.k)); R.lp = R.ln = null;
    if (!rows.length) { const b = el("button", "btn", L("Namoona dekho", "See a sample")); b.addEventListener("click", showSample); return box.replaceChildren(el("div", "none", el("b", "", all.length ? L("Yahan kuch nahi", "Nothing here") : L("Abhi koi trade nahi lagi", "No trades yet")), all.length ? L("Upar se doosra khana chuno.", "Pick another tab above.") : L("Trade lagte hi yahan amount, lagaye aur profit aa jayega.", "Amount, risk and profit show up here once a trade opens."), all.length ? null : el("br"), all.length ? null : b)); }
    box.replaceChildren(...rows.map((x) => {
      const w = srv(x.entry_time || x.time), r = el("details", "tr"), amt = x.lots * oz() * x.entry, pr = x.open ? pnl(t) : +x.profit, pl = pill(pr), xt = x.open ? 0 : srv(x.exit_time); if (x.open) R.lp = pl;
      const k = kv([["Amount", usd(amt, 0)], [L("Lagaye", "Risked"), usd(x.risk, 0)], [x.open ? L("Abhi ka profit", "Profit now") : tone(pr) === "up" ? "Profit" : tone(pr) ? L("Nuqsan", "Loss") : L("Barabar", "Even"), sg(pr)], [L("Kab lagi", "Opened"), kfull(w)], ...(x.open ? [] : [[L("Kab band hui", "Closed"), kfull(xt)]]), [L("Kitni der", "Lasted"), dur((x.open ? clk() : xt) - w)], [L("Kis price par lagi", "Entry price"), usd(x.entry)], [x.open ? "Stop loss" : L("Kis price par band hui", "Exit price"), usd(x.open ? x.stop : x.exit)], [cn() ? L("Kitna", "Size") : "Lot", +x.lots + (cn() ? " " + COIN[asset][1] : "")]]); if (x.open) R.ln = k.querySelectorAll("dd")[2];
      r.append(el("summary", "", dirIcon(x), el("div", "", el("b", "", side(x) + " " + usd(amt, 0)), el("small", "", kfull(w)), el("small", "", x.open ? L("Khuli hai, ", "Open, ") + usd(x.risk, 0) + L(" lagaye", " risked") : L("Band ", "Closed ") + kfull(xt))), pl), k, el("p", "say", [x.reason && tr(x.reason) + ".", tr(x.result)].filter(Boolean).join(" ")));
      r.dataset.k = String(w); r.open = keep.has(r.dataset.k); return r;
    }));
  });
  if (t && R.lp) { const p = pnl(t); text(R.lp, sg(p, 0)); R.lp.className = "pill " + tone(p); text(R.ln, sg(p)); }
  text("tn", all.length ? L("Trade par tap karo to poori detail khulegi. Amount trade ki poori qeemat hai, lagaye woh raqam jo stop loss lagne par jayegi.", "Tap a trade for full details. Amount is the full value of the trade; risked is what is lost if the stop loss is hit.") : "");
}

/* ---------- Bot ---------- */
const row = (a, b, c, txt) => el("div", "row", el("span", "", a), el("b", c || "", b || ""), txt ? el("p", "", txt) : null);
const fill = (id, rows, none) => put(id, rows.length ? rows.map((r) => r.textContent) : none, (e) => e.replaceChildren(...(rows.length ? rows : [el("p", "m", none)])));
const seen = () => { if (real) text("seen", L("Aakhri dafa ", "Last checked the market ") + `${ago(Math.max(0, (Date.parse(real.now) - Date.parse(data().status_at) + Date.now() - real.seen) / 1000))}` + L(" pehle market dekhi. PC band ho tab bhi chalta hai.", " ago. Runs even when your PC is off.")); };
function bot() {
  const d = real, s = d.status, k = d.calls.filter((x) => x.ok !== null).slice(0, 60).reverse(), y = k.filter((x) => x.ok).length;
  const mine = (x) => { const c = Object.values(COIN).find((c) => x.text.startsWith(c[0])); return cn() ? c === COIN[asset] : !c; }; fill("log", d.log.filter(mine).slice(0, 10).map((x) => row(tr(x.text), "", "", kfull(Date.parse(x.at)))), L("Abhi kuch nahi.", "Nothing yet."));
  fill("notes", d.notes.slice(0, 5).map((n) => row(dstr(n.day), { theek: L("Theek", "Good"), dhyan: L("Dhyan do", "Watch"), masla: L("Masla", "Problem") }[n.level], n.level === "masla" ? "dn" : n.level === "theek" ? "up" : "", (en && n.en) || n.text)), L("Roz ka pehla note jald aayega.", "The first daily note is coming soon."));
  text("ap", k.length ? Math.round(100 * y / k.length) + L("% sahi", "% right") : "--"); text("at", L(k.length + " din mein " + y + " sahi. 50% ka matlab sikka uchhalna hai, is liye bot is par trade nahi karta.", y + " right in " + k.length + " days. 50% is a coin toss, so the bot does not trade on this."));
  put("strip", k.map((x) => [x.day, x.ok]), (e) => { e.setAttribute("aria-label", $("at").textContent); e.replaceChildren(...k.map((x) => el("i", x.ok ? "y" : ""))); });
  fill("news", (s.news || []).map((n) => row(n[1], "", "", kfull(Date.parse(n[0])) + L(". 30 minute pehle aur baad nayi trade nahi.", ". No new trades 30 minutes before and after."))), L("Agle 3 din koi bari US news nahi.", "No big US news in the next 3 days."));
  text("hdH", L(cn() ? "Coins ki khabrein" : "Gold ki khabrein", cn() ? "Coin news" : "Gold news")); fill("heads", (data().status.heads || []).map((h) => { const a = el("a", "", h[0]); if (/^https:\/\//.test(h[1])) { a.href = h[1]; a.target = "_blank"; a.rel = "noreferrer"; } return el("div", "row", a); }), L("Khabrein abhi nahi mili.", "No headlines yet."));
  fill("errs", d.errors.map((e) => row(tr(e.text), "", "", kfull(Date.parse(e.at)))), L("Koi ghalti nahi.", "No errors.")); seen();
  $("ap").closest(".pan").hidden = cn(); const b = data().backtest; text("btH", L("Purane data par, ", "On past data, ") + Nm()); if (!b || !b.years) { $("btS").hidden = !cn(); text("btP", L("Abhi natija tayyar nahi.", "Results not ready yet.")); $("bt").replaceChildren(); delete sigs.bt; }
  if (b && b.years) put("bt", [en, b], (e) => { const pc = (v) => (v > 0 ? "+" : "") + Math.round(v) + "%", n = b.years.map((v) => [v.y, parseFloat(v.r)]), mx = Math.max(...n.map((v) => Math.abs(v[1]))); text("btP", en ? `Bot ${pc(b.ret)}, just holding ${nm()} ${pc(b.hold)}. ${b.start_day.slice(0, 4)} to ${b.end_day.slice(0, 4)}: ${b.trades} trades, ${Math.round(b.win)}% won, biggest drop ${num(Math.abs(b.dd), 1)}%. ${b.stop ? `The real bot stops new trades after a 12% drop. With that rule it would have stopped on ${dstr(b.stop.day)} ${b.stop.day.slice(0, 4)} at ${pc(b.stop.ret)}. ` : Math.abs(b.dd) > 12 ? "The real bot stops new trades after a 12% drop, so it could not have earned this in full. " : ""}1R = the risk of one trade. Past results do not guarantee the future.` : `Bot ${pc(b.ret)}, sirf ${nm()} rakhna ${pc(b.hold)}. ${b.start_day.slice(0, 4)} se ${b.end_day.slice(0, 4)}: ${b.trades} trades, ${Math.round(b.win)}% jeeti, sab se bari giravat ${num(Math.abs(b.dd), 1)}%. ${b.stop ? `Asli bot 12% giravat par nayi trades rok deta hai. Us rule ke sath woh ${dstr(b.stop.day)} ${b.stop.day.slice(0, 4)} ko ${pc(b.stop.ret)} par ruk jata. ` : Math.abs(b.dd) > 12 ? "Asli bot 12% giravat par nayi trades rok deta hai, is liye yeh natija usay poora nahi mil sakta tha. " : ""}1R = ek trade ka risk. Purana natija aage ki guarantee nahi.`);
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
  if (was && l && was !== id && +l.profit > 0) return joy(Nm() + L(" trade band, profit hua", " trade closed in profit"), +l.profit, usd(l.risk, 0) + L(" lagaye the. Demo paisa hai.", " risked. Demo money."));
  if (!t) return; const p = pnl(t), x = p / t.risk, n = x >= 1 ? Math.floor(x) : x >= .5 ? .5 : 0, o = JSON.parse(store.get("goldbot-step" + z) || "[]"), top = o[0] === t.time ? o[1] : 0;
  if (n > top) { store.set("goldbot-step" + z, JSON.stringify([t.time, n])); joy(L("Profit mein hai", "In profit"), p, Nm() + " " + side(t) + L(" abhi khuli hai, kam zyada ho sakta hai.", " is still open, this can change.")); } else if (o[0] !== t.time) store.set("goldbot-step" + z, JSON.stringify([t.time, 0]));
}

/* ---------- Safhe ---------- */
const pages = $("pages"), NB = [...document.querySelectorAll("nav button[data-v]")];
const AST = $("ast"), dots = () => { AST.hidden = !real || !real.coins || !!sample || pages.hidden; if (AST.hidden) return; for (const b of AST.children) { const k = b.dataset.a, c = k === "xau" ? real : real.coins[k]; b.hidden = !c; if (!c) continue; b.setAttribute("aria-pressed", String(k === (cn() ? asset : "xau"))); const t = c.status.trade, p = t ? (k === asset && !sample ? pnl(t) : t.profit) : 0; b.lastChild.className = t ? tone(p) || "z" : ""; b.setAttribute("aria-label", b.textContent + (t ? L(", trade khuli hai", ", trade open") : "")); } };
let home0 = ""; function market(k, soft) { if (k === asset) return; asset = k; if (!soft) store.set("goldbot-asset", k); quote = null; scrub = null; pick = null; fed = ""; fine = null; R = {}; for (const x in sigs) delete sigs[x]; wsT = asked = wsAt = 0; still = null; tfFor = asset; setTf(tfOf()); stream(); G && ($("ln").replaceChildren(), G = null); $("cap").replaceChildren(); home(); kamai(); bot(); show(true); live(); }
for (const b of AST.children) b.addEventListener("click", () => { buzz(8); market(b.dataset.a); });
let tfFor = "";
function show(enter) { if (!real) return; if (tfFor !== who()) { tfFor = who(); setTf(tfOf()); } stat(); dots(); if (at === 0) { home(); if (candle) paintChart(); } else if (at === 1) kamai(enter); else if (at === 2) list(); else bot(); hero(); }
let markT = 0; function mark(i, slow) { if (i === at) return; at = i; pick = null; for (const b of NB) +b.dataset.v === i ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"); clearTimeout(markT); if (slow) markT = setTimeout(() => show(true), 140); else show(true); }
let aim = null; pages.addEventListener("touchstart", () => { aim = null; }, { passive: true });
pages.addEventListener("scroll", () => { if (aim != null) { if (Math.abs(pages.scrollLeft - aim * pages.clientWidth) > 2) return; aim = null; } mark(Math.max(0, Math.min(3, Math.round(pages.scrollLeft / pages.clientWidth))), true); }, { passive: true });
const go = (i) => { buzz(8); const same = i === at; if (same) return pages.children[i].scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" }); pages.children[i].scrollTop = 0; aim = i; pages.scrollTo({ left: i * pages.clientWidth, behavior: calm || Math.abs(i - at) > 1 ? "auto" : "smooth" }); mark(i); };
for (const b of NB) b.addEventListener("click", () => go(+b.dataset.v));
$("lb").addEventListener("click", () => go(1));
let wide = innerWidth; addEventListener("resize", () => { if (innerWidth !== wide) { wide = innerWidth; pages.scrollLeft = at * pages.clientWidth; } if (real && at === 0 && !candle) line(); });
$("vT").addEventListener("scroll", () => hero(), { passive: true });
const tabs = (id, f) => { for (const b of $(id).children) b.addEventListener("click", () => { buzz(6); for (const x of $(id).children) x.setAttribute("aria-pressed", String(x === b)); f(b.dataset); }); };
tabs("per", (x) => { span = +x.n; line(); }); tabs("seg", (x) => { days = +x.d; pick = null; kamai(true); }); tabs("flt", (x) => { filt = x.f; list(); }); tabs("sec", (x) => { for (const i of ["b1", "b2", "b3"]) $(i).hidden = i !== x.s; $("vD").scrollTop = 0; });
const mode = (on) => { candle = on; $("cd").setAttribute("aria-pressed", String(on)); $("cd").classList.toggle("on", on); $("ln").style.display = on ? "none" : ""; $("ch").hidden = !on; $("per").hidden = on; $("tf").hidden = !on; $("zm").hidden = !on; $("plot").classList.toggle("tall", on); };
const paintChart = async () => { if (!candle) return line(); try { await drawChart(); } catch { mode(false); line(); toast(L("Candles nahi khul sakin, net dekho", "Candles did not load, check your internet")); } };
$("cd").addEventListener("click", () => { buzz(8); mode(!candle); store.set("goldbot-cd", candle ? "1" : "0"); paintChart(); });
for (const b of $("tf").children) b.addEventListener("click", () => { buzz(6); setTf(+b.dataset.s); store.set("goldbot-tf-" + mk(), String(tf)); fed = ""; paintChart(); });
mode(store.get("goldbot-cd") !== "0");
// Neeche kheench kar taza karo
{ let y0 = null, x0 = 0, pull = 0, way = 0; const P = $("ptr"), at0 = (v) => { P.style.transform = `translateY(${v - 34}px) rotate(${v * 3.4}deg)`; P.style.opacity = Math.min(1, v / 40); }, down = () => { P.className = "back"; P.style.transform = "translateY(-40px)"; P.style.opacity = 0; };
  for (const pg of document.querySelectorAll(".page")) {
    pg.addEventListener("touchstart", (e) => { if (e.touches.length > 1 || P.classList.contains("spin")) { if (y0 != null && !P.classList.contains("spin")) down(); y0 = null; return; } y0 = pg.scrollTop <= 0 && !e.target.closest("canvas") ? e.touches[0].clientY : null; x0 = e.touches[0].clientX; pull = way = 0; }, { passive: true });
    pg.addEventListener("touchmove", (e) => { if (y0 == null) return; const dy = e.touches[0].clientY - y0, dx = Math.abs(e.touches[0].clientX - x0); if (!way) { if (Math.max(Math.abs(dy), dx) < 9) return; if (dy < dx * 1.4) { y0 = null; return; } way = 1; } pull = Math.max(0, 92 * (1 - Math.exp(-(dy - 9) / 130))); P.className = ""; at0(pull); if (pull > 56 && way === 1) { way = 2; buzz(8); } }, { passive: true });
    const e = () => { if (y0 == null) return; y0 = null; if (pull <= 56) return down(); P.className = "back spin"; P.style.transform = "translateY(26px)"; refresh().finally(down); pull = 0; }; pg.addEventListener("touchend", e); pg.addEventListener("touchcancel", () => { if (y0 != null) { y0 = null; down(); } });
  } }
// Safha khud zoom na ho: do unglion se sirf chart zoom hota hai
for (const k of ["gesturestart", "gesturechange"]) document.addEventListener(k, (e) => e.preventDefault(), { passive: false }); document.addEventListener("dblclick", (e) => e.preventDefault(), { passive: false }); document.addEventListener("touchmove", (e) => { if (e.touches.length > 1 && e.cancelable && !e.target.closest("#ch")) e.preventDefault(); }, { passive: false });

/* ---------- Settings: rang aur zuban ---------- */
const dark = matchMedia("(prefers-color-scheme:dark)");
function wear() { const din = theme === "din" || (theme === "auto" && !dark.matches); document.documentElement.classList.toggle("din", din); document.querySelector("meta[name=theme-color]").content = din ? "#eef1e4" : "#050604"; for (const b of $("thm").children) b.setAttribute("aria-pressed", String(b.dataset.m === theme)); if (chart) { const C = COL(); chart.applyOptions({ layout: { textColor: C.tx }, grid: { horzLines: { color: C.gr } } }); candles.applyOptions({ upColor: C.up, downColor: C.dn, wickUpColor: C.up, wickDownColor: C.dn, priceLineColor: C.ink }); if (real && candle && at === 0) drawChart().catch(() => {}); } }
function words() { document.documentElement.lang = en ? "en" : "ur-Latn"; for (const e of document.querySelectorAll("[data-e]")) { if (e._r == null) e._r = e.textContent; e.textContent = L(e._r, e.dataset.e); } $("bell").setAttribute("aria-label", L("Phone alert", "Phone alerts")); $("go").setAttribute("aria-label", L("Naya data lao", "Refresh")); $("cd").setAttribute("aria-label", L("Candles dikhao", "Show candles")); for (const b of $("lng").children) b.setAttribute("aria-pressed", String((b.dataset.l === "en") === en)); }
function speak(x) { en = x; words(); if (!real || pages.hidden) return; for (const k in sigs) delete sigs[k]; R = {}; home(); kamai(); list(); bot(); show(); setup(); }
$("gear").addEventListener("click", () => { buzz(8); $("set").hidden = false; }); $("set").addEventListener("click", (e) => { if (e.target === $("set") || e.target === $("setX")) $("set").hidden = true; }); addEventListener("keydown", (e) => { if (e.key === "Escape") $("set").hidden = true; });
for (const b of $("thm").children) b.addEventListener("click", () => { buzz(6); theme = b.dataset.m; store.set("goldbot-theme", theme); wear(); }); for (const b of $("lng").children) b.addEventListener("click", () => { buzz(6); store.set("goldbot-lang", b.dataset.l); speak(b.dataset.l === "en"); });
dark.addEventListener("change", wear); theme = store.get("goldbot-theme") || "raat"; en = store.get("goldbot-lang") === "en"; wear(); words();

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
  $("demo").hidden = false; dots(); const p = pnl(t); pick = null; go(0); if (at === 0) show(); $("vT").scrollTop = 0; joy(L("Profit mein hai", "In profit"), p, L("Yeh sirf namoona hai, asli trade nahi.", "This is only a sample, not a real trade."));
}
$("demoX").addEventListener("click", () => { sample = null; pick = null; $("demo").hidden = true; const k = home0; home0 = ""; if (k && k !== asset) market(k, true); else show(true); });

/* ---------- Data ---------- */
const clean = (x) => (String(x).match(/(?:#k=|^\s*)([\w-]{16,64})\s*$/) || [])[1] || "";
let key = clean(location.hash), off = false, last = store.get("goldbot-code") || ""; // link wala code pehle chal kar dekho, phir hi save: ghalat link purana sahi code na mitaye
if (key) history.replaceState(null, "", location.pathname); else key = last;
try { localStorage.removeItem("kk-inbox-key"); } catch { /* isi jagah ki purani app ki chabi, ab kaam ki nahi */ }
const ask = (x) => { delete $("codeH").dataset.e; text("codeH", x); $("codeS").hidden = false; $("waitS").hidden = pages.hidden = AST.hidden = $("nav").hidden = $("demo").hidden = $("bell").hidden = true; $("live").className = "live"; text("liveT", L("Sab nakli paisa hai", "Demo money only")); };
const open = () => { if (!pages.hidden) return; $("codeS").hidden = $("waitS").hidden = true; pages.hidden = $("nav").hidden = $("bell").hidden = false; };
async function api(body, q = "") {
  const r = await fetch(API + q, { method: body ? "POST" : "GET", headers: { "x-goldbot-view": key, ...(body ? { "content-type": "application/json" } : {}) }, body: body && JSON.stringify(body), signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw { status: r.status };
  return r.json();
}
const tidy = (d) => { for (const k in d.coins || {}) { const c = d.coins[k]; if (!c || !c.status || c.status.price == null) delete d.coins[k]; else { c.bars = c.bars || []; c.trades = c.trades || []; c.totals = c.totals || { profit: 0 }; } } return d; };
const offline = () => { off = true; $("live").className = "live bad"; text("liveT", real ? L("Net nahi, purana data", "Offline, old data") : L("Net nahi", "Offline")); if (!real && key) { $("codeS").hidden = true; $("waitS").hidden = false; text("waitH", L("Data nahi aaya", "No data")); text("waitP", L("Internet dekho, phir dobara koshish karo.", "Check your internet, then try again.")); $("again").hidden = false; } };
const waitOn = () => { $("codeS").hidden = $("bell").hidden = true; $("waitS").hidden = false; text("waitH", L("Aa raha hai", "Loading")); text("waitP", L("Bot se taza hisaab aa raha hai.", "Getting the latest from the bot.")); $("again").hidden = true; };
$("again").addEventListener("click", () => { buzz(10); waitOn(); load().then(live); });
const load = () => busy || (busy = load1().finally(() => { busy = null; }));
async function load1() {
  if (!key) { ask(L("Apna code daalo", "Enter your code")); return false; } let ok = false; const k = key;
  try { const r = await api(); if (!r.d || !r.d.status) throw new Error("khali data"); pub = r.push; r.d.seen = Date.now(); store.set("goldbot-data", JSON.stringify(r.d)); r.d.fresh = true; real = tidy(r.d); if (k !== last) store.set("goldbot-code", last = k); if (quote && (Date.now() - quote.seen > 6e4 || quote.of !== who())) quote = null; off = false; if (sample) sample = { ...sample, bars: real.bars }; open(); show(); if (!sample) cheer(); setup(); ok = true; }
  catch (e) { if (e && e.status === 401 && k !== key) return load1(); if (e && e.status === 401 && last && k !== last) { key = last; return load1(); } if (e && e.status === 401) { real = sample = null; last = ""; store.set("goldbot-code", ""); store.set("goldbot-data", ""); ask(L("Yeh code sahi nahi", "That code is not right")); } else { console.warn(e && (e.message || e.status)); offline(); } }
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
async function refresh() { const g = $("go"); if (g.classList.contains("spin")) return; buzz(10); g.classList.add("spin"); const [ok] = await Promise.all([load(), live(), new Promise((r) => setTimeout(r, 600))]); g.classList.remove("spin"); toast(ok ? L("Naya data aa gaya", "Updated") : L("Data nahi aaya, net dekho", "No data, check your internet")); }
$("go").addEventListener("click", refresh);
$("codeF").addEventListener("submit", (e) => { e.preventDefault(); const k = clean($("code").value); if (!k) return ask(L("Yeh code sahi nahi", "That code is not right")); key = k; waitOn(); load().then(live); });

/* ---------- Phone alert aur install ---------- */
const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1), app = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true, can = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
let sw = null, prompt0 = null, note = "", alertOn = false;
const b64 = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)), sub = async () => sw && can ? sw.pushManager.getSubscription() : null;
async function setup() {
  const x = await sub().catch(() => null), on = !!x && Notification.permission === "granted" && store.get("goldbot-alert") === "on", no = can && Notification.permission === "denied", ip = ios && !app, inst = !!prompt0 && !app; alertOn = on;
  $("on").hidden = on || no || !can || !sw; $("inst").hidden = !(on && inst); $("cc").hidden = !ip; $("ask").hidden = on && !inst && !ip; $("test").hidden = !on; $("bell").classList.toggle("on", on);
  text("askH", on && inst ? L("GoldBot ko app banao", "Install GoldBot") : L("Trade lagte hi alert", "Alert on every trade"));
  text("askP", note || (ip ? L("iPhone par: Code copy karo, phir Safari ke Share se Add to Home Screen. Wahan se kholo, code paste karo, alert on karo.", "On iPhone: copy the code, then Share, Add to Home Screen in Safari. Open it there, paste the code, turn alerts on.") : no ? L("Is site ki notifications band hain. Phone ki settings se Allow karo.", "Notifications are blocked for this site. Allow them in your phone settings.") : !can ? L("Yehi link Chrome mein kholo, yahan alert nahi chalte.", "Open this link in Chrome, alerts do not work here.") : on ? L("Home screen par apna icon aa jayega.", "You get an icon on your home screen.") : L("Ek test message foran aayega.", "You get a test message right away.")));
  text("alP", on ? L("On hai. Trade lagte, profit aate aur trade band hote hi is phone par message aayega.", "On. This phone gets a message when a trade opens, reaches profit or closes.") : L("Abhi on nahi. Upar ghanti dabao.", "Off. Tap the bell above."));
}
async function turnOn() {
  const b = $("on"); b.disabled = true; note = "";
  try {
    if (await Notification.requestPermission() !== "granted") note = Notification.permission === "denied" ? "" : L("Allow nahi hua. Dobara dabao aur Allow karo.", "Not allowed. Tap again and choose Allow.");
    else {
      let x = await sub();
      if (x && pub && x.options.applicationServerKey) { const a = new Uint8Array(x.options.applicationServerKey), p = b64(pub); if (a.length !== p.length || a.some((v, i) => v !== p[i])) { await x.unsubscribe(); x = null; } }
      x = x || await sw.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(pub) }); await api({ do: "on", sub: x.toJSON() }); store.set("goldbot-alert", "on"); toast(L("Alert on ho gaya", "Alerts are on"));
    }
  } catch (e) { note = e && e.status === 409 ? L("10 phone pehle se jude hain.", "10 phones are already connected.") : L("Alert on nahi ho saka. Internet dekh kar dobara dabao.", "Could not turn alerts on. Check your internet and tap again."); }
  b.disabled = false; await setup(); if (!alertOn && note) toast(note);
}
$("on").addEventListener("click", () => { buzz(10); turnOn(); });
$("bell").addEventListener("click", () => { buzz(8); if (alertOn) toast(L("Phone alert on hai", "Alerts are on")); else if (can && sw && Notification.permission !== "denied") turnOn(); else { go(0); setTimeout(() => $("ask").scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "center" }), 60); } });
$("test").addEventListener("click", async () => {
  const b = $("test"); b.disabled = true;
  try { const x = await sub(); if (!x) throw { status: 404 }; const r = await api({ do: "test", sub: x.toJSON() }); toast(r.ok ? L("Test bhej diya", "Test sent") : r.later ? L("Test thori der mein aayega", "Test coming shortly") : L("Yeh phone ab juda hua nahi", "This phone is not connected any more")); if (r.gone) { store.set("goldbot-alert", "off"); setup(); } }
  catch (e) { if (e && e.status === 404) { store.set("goldbot-alert", "off"); setup(); toast(L("Alert dobara on karo", "Turn alerts on again")); } else toast(L("Test nahi gaya, net dekho", "Test failed, check your internet")); }
  b.disabled = false;
});
addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); prompt0 = e; if (real) setup(); });
addEventListener("appinstalled", () => { prompt0 = null; setup(); });
$("inst").addEventListener("click", async () => { const p = prompt0; if (!p) return; prompt0 = null; p.prompt(); await p.userChoice.catch(() => {}); setup(); });
$("cc").addEventListener("click", async () => { try { await navigator.clipboard.writeText(key); toast(L("Code copy ho gaya", "Code copied")); } catch { toast(L("Copy nahi hua", "Copy failed")); } });
let stale = false; if ("serviceWorker" in navigator && navigator.serviceWorker.controller) navigator.serviceWorker.addEventListener("controllerchange", () => { stale = true; });
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").then(() => navigator.serviceWorker.ready).then((r) => { sw = r; if (real) setup(); }).catch(() => {});

if (key) try { const c = JSON.parse(store.get("goldbot-data")); if (c && c.status && c.log && c.bars && c.bars.length) { real = tidy(c); open(); show(); } } catch { real = null; }
if (key && !real) waitOn();
document.fonts.load("600 20px Outfit").then(widths, widths); load().then(live);
addEventListener("hashchange", () => location.reload()); addEventListener("online", () => load().then(live)); setInterval(() => { if (!document.hidden) load(); }, 30000); setInterval(beat, 500); setInterval(() => { if (real && !document.hidden) clock(); }, 1000);
document.addEventListener("visibilitychange", () => { if (document.hidden) { hero(); stream(); } else if (stale && !sample) location.reload(); else { if (sw) sw.update().catch(() => {}); load().then(live); show(); } });
}
