// Engine: deterministic helpers, procedural textures, kinetic Quran typography, finishing.
// Every frame is a pure function of time t, so frames can be rendered in any order.
"use strict";
const W = 1080, H = 1920;

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const easeOut = x => 1 - Math.pow(1 - clamp(x), 3);
const easeInOut = x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const bump = (a, peak, b, x) => x < a || x > b ? 0 : x < peak ? smooth(a, peak, x) : 1 - smooth(peak, b, x);
function hash(i, s = 0) { const x = Math.sin(i * 127.1 + s * 311.7 + 0.123) * 43758.5453; return x - Math.floor(x); }
function rng(seed) {
  return function () {
    seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function mkCanvas(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; }
function mix(c1, c2, t) { return [lerp(c1[0], c2[0], t), lerp(c1[1], c2[1], t), lerp(c1[2], c2[2], t)]; }
function rgba(c, a = 1) { return `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`; }
function envAt(t) { const i = Math.floor(t * TL.fps); return TL.env[Math.max(0, Math.min(TL.env.length - 1, i))] || 0; }

// Soft round sprite for glows / particles (drawn with drawImage: fast).
const SPR = {};
function glow(name, rgb, inner = 0.0) {
  if (SPR[name]) return SPR[name];
  const s = 128, c = mkCanvas(s, s), g = c.getContext("2d");
  const gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  gr.addColorStop(0, rgba(rgb, 1)); gr.addColorStop(Math.max(0.01, inner), rgba(rgb, 0.85));
  gr.addColorStop(0.35, rgba(rgb, 0.35)); gr.addColorStop(1, rgba(rgb, 0));
  g.fillStyle = gr; g.fillRect(0, 0, s, s); return (SPR[name] = c);
}
function sprite(ctx, img, x, y, r, a = 1) { if (a <= 0.003 || r <= 0) return; ctx.globalAlpha = a; ctx.drawImage(img, x - r, y - r, r * 2, r * 2); }

// Value-noise fBm field (Float32Array, 0..1)
function fbmField(w, h, seed, freq, oct = 5) {
  const R = rng(seed), G = 256, grid = new Float32Array(G * G);
  for (let i = 0; i < G * G; i++) grid[i] = R();
  const vn = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const X0 = xi & 255, X1 = (xi + 1) & 255, Y0 = (yi & 255) * G, Y1 = ((yi + 1) & 255) * G;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    return lerp(lerp(grid[Y0 + X0], grid[Y0 + X1], u), lerp(grid[Y1 + X0], grid[Y1 + X1], u), v);
  };
  const out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let f = 0, a = 0.5, fr = freq;
    for (let o = 0; o < oct; o++) { f += a * vn(x * fr + o * 17.3, y * fr + o * 9.1); a *= 0.5; fr *= 2.03; }
    out[y * w + x] = f / 0.97;
  }
  return out;
}
function fieldToCanvas(field, w, h, fn) {
  const c = mkCanvas(w, h), g = c.getContext("2d"), img = g.createImageData(w, h), d = img.data;
  for (let i = 0; i < w * h; i++) { const p = fn(field[i], i % w, (i / w) | 0); d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = p[3]; }
  g.putImageData(img, 0, 0); return c;
}

// ---------------------------------------------------------------- typography
const AR_FONT = "AmiriQuran", EN_FONT = "AmiriLatin", KUFI = "ReemKufi";
const GOLD = [255, 214, 130], IVORY = [255, 249, 236];
const TEXT_Y = 1110;          // centre of the Arabic block (inside every platform's safe zone)
const MAX_W = 920;

const WIN = [];
function phraseWindow(i) {
  if (WIN[i]) return WIN[i];
  const P = TL.phrases, p = P[i];
  // the previous phrase leaves completely before this one arrives (no overlapping text)
  const prevOut = i ? phraseWindow(i - 1).outE : 0;
  const inS = i === 0 ? 0.08 : Math.max(prevOut - 0.04, p.s - 0.5), inE = inS + 0.34;
  const outS = i + 1 < P.length ? Math.max(p.e + 0.02, P[i + 1].s - 0.62) : TL.duration - 0.45;
  return (WIN[i] = { inS, inE, outS, outE: outS + (i + 1 < P.length ? 0.24 : 0.45) });
}

function layoutWords(ctx, words, size) {
  ctx.font = `${size}px ${AR_FONT}`; ctx.direction = "rtl";
  const sp = size * 0.32, lines = [[]]; let lw = 0;
  for (const w of words) {
    const wd = ctx.measureText(w.t).width;
    if (lines[lines.length - 1].length && lw + sp + wd > MAX_W) { lines.push([]); lw = 0; }
    const L = lines[lines.length - 1]; lw += (L.length ? sp : 0) + wd; L.push({ w, wd });
  }
  return lines.map(L => ({ items: L, width: L.reduce((s, it) => s + it.wd, 0) + sp * (L.length - 1), sp }));
}

function wrapEn(ctx, text, maxW) {
  const out = []; let line = "";
  for (const word of text.split(" ")) {
    const test = line ? line + " " + word : word;
    if (ctx.measureText(test).width > maxW && line) { out.push(line); line = word; } else line = test;
  }
  if (line) out.push(line); return out;
}

function drawAyahMark(ctx, x, y, num, a, pop) {
  if (a <= 0) return;
  ctx.save(); ctx.translate(x, y); const s = 1 + 0.35 * pop; ctx.scale(s, s); ctx.globalAlpha = a;
  ctx.strokeStyle = rgba(GOLD, 1); ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.arc(0, 0, 27, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.stroke();
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; ctx.beginPath(); ctx.arc(Math.cos(a) * 33, Math.sin(a) * 33, 2.6, 0, Math.PI * 2); ctx.fillStyle = rgba(GOLD, 1); ctx.fill(); }
  ctx.fillStyle = rgba(GOLD, 1); ctx.font = `700 26px AmiriAr`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.direction = "rtl";
  ctx.fillText(num, 0, 2); ctx.restore();
}

function drawPhrase(ctx, t, i) {
  const p = TL.phrases[i], win = phraseWindow(i);
  if (t < win.inS || t > win.outE) return;
  const aIn = easeOut((t - win.inS) / (win.inE - win.inS)), aOut = 1 - smooth(win.outS, win.outE, t);
  const alpha = Math.min(aIn, aOut);
  const dy = (1 - aIn) * 46 - (1 - aOut) * 40;
  let size = 88, lines = layoutWords(ctx, p.words, size);
  if (lines.length > 2) { size = 76; lines = layoutWords(ctx, p.words, size); }
  const lh = size * 1.78, blockH = lines.length * lh, top = TEXT_Y - blockH / 2 + dy;

  // English translation metrics (for the scrim)
  ctx.font = `italic 35px ${EN_FONT}`; ctx.direction = "ltr";
  const en = wrapEn(ctx, p.en, 820), enTop = top + blockH + 18;

  // readability scrim
  ctx.save(); ctx.globalAlpha = alpha * 0.78;
  const cy = (top + enTop + en.length * 46) / 2, ry = (enTop + en.length * 46 - top) / 2 + 120;
  const sg = ctx.createRadialGradient(W / 2, cy, 0, W / 2, cy, 1);
  sg.addColorStop(0, "rgba(0,0,0,0.85)"); sg.addColorStop(0.55, "rgba(0,0,0,0.5)"); sg.addColorStop(1, "rgba(0,0,0,0)");
  ctx.translate(W / 2, cy); ctx.scale(640, ry); ctx.translate(-W / 2, -cy); ctx.fillStyle = sg;
  ctx.beginPath(); ctx.arc(W / 2, cy, 1, 0, Math.PI * 2); ctx.fill(); ctx.restore();

  // Arabic words, right to left, karaoke-lit in sync with the recitation
  ctx.save(); ctx.font = `${size}px ${AR_FONT}`; ctx.direction = "rtl"; ctx.textAlign = "right"; ctx.textBaseline = "middle";
  let lastX = 0, lastY = 0;
  lines.forEach((L, li) => {
    let x = W / 2 + L.width / 2; const y = top + lh * (li + 0.5);
    for (const it of L.items) {
      const w = it.w;
      const on = smooth(w.s - 0.12, w.s + 0.08, t);              // becomes active
      const settle = smooth(w.e, w.e + 0.5, t);                  // active -> spoken
      const pop = bump(w.s - 0.1, w.s + 0.12, w.s + 0.55, t);
      const col = on < 1 ? mix([235, 230, 220], GOLD, on) : mix(GOLD, IVORY, settle);
      const a = alpha * lerp(0.34, 1, on);
      ctx.save(); const cx = x - it.wd / 2; ctx.translate(cx, y); const sc = 1 + 0.07 * pop; ctx.scale(sc, sc); ctx.translate(-cx, -y);
      if (on > 0.02 && settle < 1) { ctx.shadowColor = `rgba(255,190,80,${0.85 * on * (1 - settle)})`; ctx.shadowBlur = 34; }
      ctx.globalAlpha = a; ctx.fillStyle = rgba(col); ctx.fillText(w.t, x, y);
      ctx.restore();
      lastX = x - it.wd; lastY = y; x -= it.wd + L.sp;
    }
  });
  ctx.restore();
  if (p.ayahEnd) {
    const le = p.words[p.words.length - 1].e;
    drawAyahMark(ctx, lastX - 52, lastY + 4, p.ayahEndAr, alpha * smooth(le - 0.15, le + 0.25, t), bump(le - 0.1, le + 0.15, le + 0.6, t));
  }
  // English
  ctx.save(); ctx.globalAlpha = alpha * 0.9; ctx.font = `italic 35px ${EN_FONT}`; ctx.direction = "ltr"; ctx.textAlign = "center"; ctx.textBaseline = "top";
  ctx.fillStyle = "rgba(236,226,204,1)"; ctx.shadowColor = "rgba(0,0,0,.9)"; ctx.shadowBlur = 12;
  en.forEach((l, k) => ctx.fillText(l, W / 2, enTop + k * 46)); ctx.restore();
}

function currentAyah(t) {
  let a = TL.ayahs[0]; for (const p of TL.phrases) if (t >= p.s - 0.3) a = p.words[0].ayah; return a;
}

function drawChrome(ctx, t) {
  // Title: surah name, present from frame 0 (no fade-in => frame 0 already carries the subject)
  const breathe = 0.5 + 0.5 * Math.sin(t * 1.4);
  ctx.save(); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.direction = "rtl";
  ctx.font = `700 58px ${KUFI}`; ctx.shadowColor = "rgba(0,0,0,.85)"; ctx.shadowBlur = 18;
  const g = ctx.createLinearGradient(W / 2 - 160, 0, W / 2 + 160, 0);
  g.addColorStop(0, "#c9963f"); g.addColorStop(0.5, "#ffe7a8"); g.addColorStop(1, "#c9963f");
  ctx.fillStyle = g; ctx.fillText(TL.title, W / 2, 322);
  ctx.shadowBlur = 0; ctx.strokeStyle = `rgba(230,190,110,${0.55 + 0.2 * breathe})`; ctx.lineWidth = 1.6;
  const shimmer = (t * 0.35) % 1;
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(W / 2 + s * 200, 326); ctx.lineTo(W / 2 + s * 340, 326); ctx.stroke();
    ctx.beginPath(); ctx.arc(W / 2 + s * 352, 326, 6, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(W / 2 + s * 352, 326, 2.2, 0, Math.PI * 2); ctx.fillStyle = "rgba(230,190,110,.9)"; ctx.fill();
    sprite(ctx, glow("g_gold", GOLD), W / 2 + s * (200 + 140 * shimmer), 326, 16, 0.7 * Math.sin(Math.PI * shimmer));
    ctx.globalAlpha = 1;
  }
  if (TL.chip) {
    ctx.save(); ctx.shadowBlur = 0; ctx.font = `700 30px ${KUFI}`; const cw = ctx.measureText(TL.chip).width + 56, cx = W / 2, cy = 254;
    ctx.beginPath(); ctx.roundRect(cx - cw / 2, cy - 25, cw, 50, 25); ctx.fillStyle = "rgba(20,14,6,.55)"; ctx.fill();
    ctx.lineWidth = 1.6; ctx.strokeStyle = `rgba(240,200,120,${0.6 + 0.3 * breathe})`; ctx.stroke();
    ctx.clip(); const sx = cx - cw / 2 + ((t * 0.5) % 1.6) * cw - 0.3 * cw;
    const sg = ctx.createLinearGradient(sx - 60, 0, sx + 60, 0); sg.addColorStop(0, "rgba(255,230,170,0)"); sg.addColorStop(0.5, "rgba(255,230,170,.35)"); sg.addColorStop(1, "rgba(255,230,170,0)");
    ctx.fillStyle = sg; ctx.fillRect(cx - cw / 2, cy - 25, cw, 50);
    ctx.fillStyle = "#ffe2a6"; ctx.fillText(TL.chip, cx, cy + 2); ctx.restore();
  }
  // Ayah progress (retention cue): 5 nodes, current one glows
  const cur = currentAyah(t);
  ctx.font = `700 26px AmiriAr`; ctx.fillStyle = "rgba(240,225,190,.8)"; ctx.shadowColor = "rgba(0,0,0,.9)"; ctx.shadowBlur = 10;
  ctx.fillText(TL.range, W / 2, 384);
  const NA = TL.ayahs.length;
  for (let k = 0; k < NA; k++) {
    const x = W / 2 + ((NA - 1) / 2 - k) * 34, y = 426, n = TL.ayahs[k]; // RTL: first ayah on the right
    const active = n === cur, done = n < cur;
    ctx.shadowBlur = 0; ctx.beginPath(); ctx.arc(x, y, active ? 7 : 5, 0, Math.PI * 2);
    ctx.fillStyle = active ? "#ffd98a" : done ? "rgba(255,230,180,.75)" : "rgba(255,255,255,.25)"; ctx.fill();
    if (active) sprite(ctx, glow("g_gold", GOLD), x, y, 26, 0.6 + 0.3 * breathe);
    ctx.globalAlpha = 1;
  }
  ctx.restore();

  // Call to action — appears during the final ayah, kept out of the platform UI zones
  const ca = smooth(TL.ctaStart, TL.ctaStart + 1, t) * (1 - smooth(TL.duration - 0.5, TL.duration, t));
  if (ca > 0) {
    ctx.save(); ctx.globalAlpha = ca * 0.92; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.direction = "rtl";
    ctx.font = `700 36px ${KUFI}`; ctx.fillStyle = "#f6e3b4"; ctx.shadowColor = "rgba(0,0,0,.95)"; ctx.shadowBlur = 16;
    ctx.fillText(TL.cta, W / 2, 1440 + (1 - ca) * 20); ctx.restore();
  }
}

// ---------------------------------------------------------------- finishing
let VIGNETTE = null;
function finish(ctx, t) {
  if (!VIGNETTE) {
    VIGNETTE = mkCanvas(W, H); const g = VIGNETTE.getContext("2d");
    const gr = g.createRadialGradient(W / 2, H * 0.48, H * 0.22, W / 2, H * 0.5, H * 0.72);
    gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(0,0,0,0.78)");
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    const top = g.createLinearGradient(0, 0, 0, 460); top.addColorStop(0, "rgba(0,0,0,.6)"); top.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = top; g.fillRect(0, 0, W, 460);
    const bot = g.createLinearGradient(0, H - 560, 0, H); bot.addColorStop(0, "rgba(0,0,0,0)"); bot.addColorStop(1, "rgba(0,0,0,.65)");
    g.fillStyle = bot; g.fillRect(0, H - 560, W, 560);
  }
  ctx.save(); ctx.globalAlpha = 1; ctx.drawImage(VIGNETTE, 0, 0);
  // gentle teal/orange grade
  ctx.globalCompositeOperation = "soft-light"; ctx.globalAlpha = 0.22;
  const gr = ctx.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "#1f5a73"); gr.addColorStop(0.55, "#000000"); gr.addColorStop(1, "#b0662a");
  ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H); ctx.restore();
}
