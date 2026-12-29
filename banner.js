// Rangeen notification: phone khud tasveer banata hai, raqam bari likh kar. Service worker aur test dono yehi istemal karte hain.
const KINDS = {
  open: { bg: "#ffc23d", ink: "#1d1400", dim: "#6b4d00", art: "#e09f12", up: null, tag: "Demo trade lagi" },
  profit: { bg: "#00a86b", ink: "#ffffff", dim: "#d3ffec", art: "#008a57", up: true, tag: "Profit mein hai" },
  win: { bg: "#00a86b", ink: "#ffffff", dim: "#d3ffec", art: "#008a57", up: true, tag: "Profit hua" },
  loss: { bg: "#d9263f", ink: "#ffffff", dim: "#ffe0e4", art: "#b4152c", up: false, tag: "Nuqsan hua" },
  halt: { bg: "#d9263f", ink: "#ffffff", dim: "#ffe0e4", art: "#b4152c", up: false, tag: "Dhyan do" },
  report: { bg: "#2f4bff", ink: "#ffffff", dim: "#dfe4ff", art: "#1f36d6", up: null, tag: "Roz ki report" },
  on: { bg: "#2f4bff", ink: "#ffffff", dim: "#dfe4ff", art: "#1f36d6", up: null, tag: "GoldBot" },
};
async function goldbotFont() {
  try { const f = new FontFace("Archivo", "url(archivo.woff2)", { weight: "100 900", stretch: "62% 125%" }); await f.load(); self.fonts.add(f); } catch { /* system font chalega */ }
}
const toUrl = async (c) => { const b = new Uint8Array(await (await c.convertToBlob({ type: "image/png" })).arrayBuffer()); let s = ""; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return "data:image/png;base64," + btoa(s); };
function goldbotBanner(d) {
  const k = KINDS[d.kind] || KINDS.report, W = 1024, H = 512, c = new OffscreenCanvas(W, H), x = c.getContext("2d");
  x.fillStyle = k.bg; x.fillRect(0, 0, W, H);
  // Peeche candles: profit mein upar, nuqsan mein neeche
  const step = k.up === false ? 34 : k.up ? -34 : 0;
  for (let i = 0; i < 6; i++) { const y = 290 + step * 1.3 * (i - 3) + (i % 2 ? 34 : -26), h = 96 + (i * 37) % 70, X = 470 + i * 94; x.fillStyle = k.art; x.beginPath(); x.roundRect(X, y - h / 2, 58, h, 10); x.fill(); x.fillRect(X + 25, y - h / 2 - 40, 8, h + 80); }
  x.textBaseline = "alphabetic"; x.fillStyle = k.dim; x.font = "650 50px Archivo, sans-serif"; x.fillText(k.tag, 56, 108);
  let size = 190; const big = String(d.big || "GoldBot"); x.fillStyle = k.ink;
  do { x.font = `800 ${size}px Archivo, sans-serif`; size -= 6; } while (x.measureText(big).width > W - 112 && size > 60);
  x.fillText(big, 50, 300);
  let s2 = 54; const small = String(d.small || ""); do { x.font = `600 ${s2}px Archivo, sans-serif`; s2 -= 3; } while (x.measureText(small).width > W - 112 && s2 > 26);
  x.fillText(small, 56, 420); return c;
}
function goldbotIcon(kind) {
  const k = KINDS[kind] || KINDS.report, c = new OffscreenCanvas(192, 192), x = c.getContext("2d");
  x.fillStyle = k.bg; x.beginPath(); x.arc(96, 96, 96, 0, 7); x.fill(); x.strokeStyle = k.ink; x.lineWidth = 20; x.lineCap = x.lineJoin = "round"; x.beginPath();
  if (k.up === null) { for (const [X, a, b] of [[60, 70, 130], [96, 48, 118], [132, 80, 146]]) { x.moveTo(X, a); x.lineTo(X, b); } }
  else { const f = k.up ? 1 : -1; x.moveTo(96, 96 + 46 * f); x.lineTo(96, 96 - 46 * f); x.moveTo(56, 96 - 6 * f); x.lineTo(96, 96 - 46 * f); x.lineTo(136, 96 - 6 * f); }
  x.stroke(); return c;
}
