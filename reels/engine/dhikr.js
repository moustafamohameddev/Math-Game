// Dhikr-along engine: one continuous still-life shot. A cracked clay lamp heals with gold on every repetition
// (kintsugi), its flame grows, the night turns to dawn, a counter runs 0 -> N at the top. Ends on a source text card.
// Deterministic: drawFrame(t) depends only on t. Episode = window.EP: { dhikr:{ar,tr,en}, reps:[{s,e}...] (seconds,
// voice track time), lead, outro:{ar,src,en,srcEn}, end:{ar,en}, hint:{ar,en}, cover:{ar,en} }.
const cv = document.getElementById('cv');
let ctx = cv.getContext('2d');
const W = 1080, H = 1920;
const EP = window.EP, LEAD = EP.lead ?? 0.4;
const REPS = EP.reps.map(r => ({ s: r.s + LEAD, e: r.e + LEAD }));
const N = REPS.length;
const LAST = REPS[N - 1].e;
const OUT0 = LAST + 0.9, OUT1 = OUT0 + (EP.outroDur ?? 6.5), TOTAL = OUT1 + (EP.endDur ?? 4.5);
window.TOTAL = TOTAL;

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const eio = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
const eout = k => 1 - Math.pow(1 - k, 3);
const eback = k => { const c = 1.7; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const hex = h => h.match(/\w\w/g).map(x => parseInt(x, 16));
const mix = (a, b, k) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], k))).join(',')})`; };
const mixA = (a, b, k, al) => { const A = hex(a), B = hex(b); return `rgba(${A.map((v, i) => Math.round(lerp(v, B[i], k))).join(',')},${al})`; };

// count = completed repetitions; each completes at the end of its phrase
function countAt(t) { let c = 0; for (const r of REPS) if (t >= r.e) c++; return c; }
// smooth progress 0..1 (eases into each new count)
function progAt(t) { let p = 0; for (const r of REPS) p += eout(seg(t, r.e - .05, r.e + .9)); return p / N; }

// ---------- lamp geometry ----------
const LX = 540, LY = 1290; // lamp centre
function bodyPath() {
  ctx.beginPath();
  ctx.moveTo(LX - 300, LY - 70);
  ctx.bezierCurveTo(LX - 330, LY + 60, LX - 230, LY + 150, LX - 60, LY + 160);
  ctx.bezierCurveTo(LX + 90, LY + 168, LX + 210, LY + 120, LX + 270, LY + 40);
  ctx.bezierCurveTo(LX + 320, LY + 10, LX + 380, LY - 40, LX + 400, LY - 92); // spout underside
  ctx.lineTo(LX + 345, LY - 112);                                              // spout tip
  ctx.bezierCurveTo(LX + 300, LY - 80, LX + 250, LY - 82, LX + 200, LY - 96);   // spout top back to rim
  ctx.lineTo(LX - 250, LY - 104);
  ctx.bezierCurveTo(LX - 285, LY - 100, LX - 300, LY - 88, LX - 300, LY - 70);
  ctx.closePath();
}
const WICK = [LX + 372, LY - 108];
// cracks: seeded random walks inside the body, ordered from the spout (flame) outward so the gold spreads from the light
const CRACKS = (() => {
  const r = rng(3301), out = [];
  const inBody = (x, y) => { bodyPath(); return ctx.isPointInPath(x, y); };
  let guard = 0;
  while (out.length < 33 && guard++ < 5000) {
    const x0 = LX - 280 + r() * 600, y0 = LY - 90 + r() * 240; if (!inBody(x0, y0)) continue;
    const pts = [[x0, y0]]; let a = r() * Math.PI * 2, len = 0;
    for (let k = 0; k < 9; k++) { a += (r() - .5) * .9; const L = 14 + r() * 12; const p = pts[pts.length - 1]; const q = [p[0] + Math.cos(a) * L, p[1] + Math.sin(a) * L * .8];
      if (!inBody(q[0], q[1])) break; pts.push(q); len += L; }
    if (pts.length < 3) continue;
    // a small branch
    const bi = 1 + Math.floor(r() * (pts.length - 2)), b0 = pts[bi], ba = a + (r() < .5 ? 1 : -1) * (0.9 + r() * .6);
    const br = [b0, [b0[0] + Math.cos(ba) * 18, b0[1] + Math.sin(ba) * 14], [b0[0] + Math.cos(ba + .4) * 34, b0[1] + Math.sin(ba + .4) * 26]]; if (!inBody(br[1][0], br[1][1])) br.length = 0;
    out.push({ pts, br, len, d: Math.hypot(x0 - WICK[0], y0 - WICK[1]) });
  }
  out.sort((a, b) => a.d - b.d);
  return out;
})();
function polyPart(pts, k) { // draw first k (0..1) of a polyline
  let tot = 0; const L = []; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(l); tot += l; }
  let left = tot * k; ctx.beginPath(); ctx.moveTo(...pts[0]);
  for (let i = 1; i < pts.length && left > 0; i++) { const f = Math.min(1, left / L[i - 1]); ctx.lineTo(lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)); left -= L[i - 1]; }
  ctx.stroke();
}

// ---------- scene ----------
function sky(p, t) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, mix('080b12', '1b2140', p));
  g.addColorStop(.45, mix('0c1119', '3a3a63', eio(p)));
  g.addColorStop(.70, mix('10141c', 'b8735a', Math.pow(p, 1.6)));
  g.addColorStop(1, mix('0a0c10', '2a1d1c', p));
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // stars fade out as dawn comes
  const r = rng(11), sa = 1 - eio(seg(p, .45, .9));
  if (sa > 0) for (let i = 0; i < 70; i++) { const x = r() * W, y = r() * 900, tw = .5 + .5 * Math.sin(t * (1 + r() * 2) + i); ctx.fillStyle = `rgba(230,235,255,${sa * (.15 + .45 * r()) * tw})`; ctx.fillRect(x, y, 2, 2); }
  // distant horizon haze
  const hz = ctx.createRadialGradient(540, 1180, 50, 540, 1180, 900); hz.addColorStop(0, `rgba(255,170,120,${.28 * Math.pow(p, 1.5)})`); hz.addColorStop(1, 'rgba(255,170,120,0)');
  ctx.fillStyle = hz; ctx.fillRect(0, 0, W, H);
}
function slab(p, fl) {
  const top = LY + 150;
  const g = ctx.createLinearGradient(0, top, 0, H); g.addColorStop(0, mix('2a2b2f', '4a3f3b', p)); g.addColorStop(.08, mix('17181b', '2a2322', p)); g.addColorStop(1, '#070708');
  ctx.fillStyle = g; ctx.fillRect(0, top, W, H - top);
  // rough edge + texture
  const r = rng(77); ctx.strokeStyle = 'rgba(255,255,255,.05)'; ctx.lineWidth = 2;
  for (let i = 0; i < 40; i++) { const x = r() * W, y = top + 20 + r() * 300; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 40 + r() * 120, y + (r() - .5) * 8); ctx.stroke(); }
  // warm light pool from the flame
  const lp = ctx.createRadialGradient(WICK[0] - 60, top + 10, 10, WICK[0] - 60, top + 10, 520 * (.5 + .5 * fl));
  lp.addColorStop(0, `rgba(255,190,110,${.32 * fl})`); lp.addColorStop(1, 'rgba(255,190,110,0)');
  ctx.fillStyle = lp; ctx.fillRect(0, top - 40, W, 500);
  // contact shadow
  const sh = ctx.createRadialGradient(LX - 20, top + 6, 10, LX - 20, top + 6, 360); sh.addColorStop(0, 'rgba(0,0,0,.6)'); sh.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save(); ctx.scale(1, .18); ctx.fillStyle = sh; ctx.fillRect(0, (top - 60) / .18, W, 140 / .18); ctx.restore();
}
function lamp(t, p, fl) {
  const c = countAt(t);
  // handle (behind body)
  ctx.save(); ctx.lineCap = 'round';
  ctx.strokeStyle = mix('5d666e', '1b3a6b', p); ctx.lineWidth = 34; ctx.beginPath(); ctx.ellipse(LX - 318, LY - 10, 62, 74, 0, Math.PI * .45, Math.PI * 1.62); ctx.stroke();
  ctx.strokeStyle = mix('86909a', '2d5a99', p); ctx.lineWidth = 22; ctx.beginPath(); ctx.ellipse(LX - 318, LY - 14, 60, 72, 0, Math.PI * .5, Math.PI * 1.55); ctx.stroke();
  ctx.restore();
  // body
  ctx.save(); bodyPath();
  const g = ctx.createLinearGradient(LX - 300, LY - 110, LX + 200, LY + 170);
  g.addColorStop(0, mix('a8b2ba', '4f86c9', p)); g.addColorStop(.5, mix('7c868f', '24508f', p)); g.addColorStop(1, mix('3f474e', '0f2348', p));
  ctx.fillStyle = g; ctx.fill(); ctx.clip();
  // glaze sheen grows with healing
  const sh = ctx.createRadialGradient(LX - 150, LY - 40, 10, LX - 150, LY - 40, 260); sh.addColorStop(0, `rgba(255,255,255,${.10 + .22 * p})`); sh.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sh; ctx.fillRect(LX - 420, LY - 200, 900, 400);
  // flame light on the body
  const fg = ctx.createRadialGradient(WICK[0], WICK[1], 10, WICK[0], WICK[1], 520); fg.addColorStop(0, `rgba(255,190,110,${.26 * fl})`); fg.addColorStop(1, 'rgba(255,190,110,0)');
  ctx.fillStyle = fg; ctx.fillRect(LX - 420, LY - 200, 900, 400);
  // underside shade
  const us = ctx.createLinearGradient(0, LY + 40, 0, LY + 170); us.addColorStop(0, 'rgba(0,0,0,0)'); us.addColorStop(1, 'rgba(0,0,0,.45)'); ctx.fillStyle = us; ctx.fillRect(LX - 420, LY, 900, 200);
  // cracks: dark until healed, then gold drawn along the crack
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  CRACKS.forEach((cr, i) => {
    const heal = i < N ? eio(seg(t, REPS[i].e - .1, REPS[i].e + .7)) : 0;
    ctx.strokeStyle = 'rgba(30,34,40,.62)'; ctx.lineWidth = 2.2; polyPart(cr.pts, 1); if (cr.br.length) polyPart(cr.br, 1);
    if (heal > 0) {
      ctx.save(); ctx.shadowColor = 'rgba(255,200,110,.9)'; ctx.shadowBlur = 14 * (1 - heal) + 6;
      ctx.strokeStyle = mix('fff0c0', 'e9b45a', heal); ctx.lineWidth = 4; polyPart(cr.pts, heal); if (cr.br.length) polyPart(cr.br, seg(heal, .5, 1));
      ctx.restore();
    }
  });
  ctx.restore();
  // rim (opening) with a gold lip once healed past half
  ctx.save(); ctx.beginPath(); ctx.ellipse(LX - 30, LY - 100, 220, 26, 0, 0, Math.PI * 2);
  ctx.fillStyle = mix('2b3036', '0b1630', p); ctx.fill();
  ctx.lineWidth = 9; ctx.strokeStyle = mix('9aa4ad', 'e6b25a', eio(seg(p, .4, 1))); ctx.stroke(); ctx.restore();
  // wick
  ctx.save(); ctx.strokeStyle = '#2a1d14'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(WICK[0] - 18, WICK[1] + 10); ctx.lineTo(WICK[0], WICK[1] - 8); ctx.stroke(); ctx.restore();
  // sparkles from the newest crack
  if (c > 0 && c <= N) { const cr = CRACKS[c - 1], k = seg(t, REPS[c - 1].e, REPS[c - 1].e + 1.1); if (k < 1) { const r = rng(c * 13);
    for (let i = 0; i < 10; i++) { const q = cr.pts[Math.floor(r() * cr.pts.length)], a = r() * 6.28, d = eout(k) * (20 + r() * 50);
      ctx.fillStyle = `rgba(255,225,150,${(1 - k) * .9})`; ctx.beginPath(); ctx.arc(q[0] + Math.cos(a) * d, q[1] + Math.sin(a) * d - k * 30, 2.5, 0, 6.28); ctx.fill(); } } }
}
function flame(t, fl, pulse, sc = 1) {
  if (fl <= 0) return;
  const [x, y] = WICK, s = sc * (0.45 + 0.75 * fl) * (1 + .12 * pulse), fk = 1 + .05 * Math.sin(t * 17) + .04 * Math.sin(t * 7.3);
  // halo
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const R = sc * (140 + 360 * fl) * (1 + .1 * pulse), hg = ctx.createRadialGradient(x, y - 60 * s, 5, x, y - 60 * s, R);
  hg.addColorStop(0, `rgba(255,190,100,${.45 * fl + .15 * pulse})`); hg.addColorStop(.35, `rgba(255,150,70,${.16 * fl})`); hg.addColorStop(1, 'rgba(255,150,70,0)');
  ctx.fillStyle = hg; ctx.fillRect(x - R, y - 60 * s - R, R * 2, R * 2); ctx.restore();
  // body of the flame
  ctx.save(); ctx.translate(x, y - 6); ctx.scale(s, s * fk); const sway = Math.sin(t * 2.3) * 4;
  const shape = (w, h) => { ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(w, -h * .25, w * .7, -h * .7, sway, -h); ctx.bezierCurveTo(-w * .7, -h * .7, -w, -h * .25, 0, 0); ctx.closePath(); };
  let g = ctx.createLinearGradient(0, 0, 0, -150); g.addColorStop(0, 'rgba(255,140,40,.95)'); g.addColorStop(.5, 'rgba(255,190,90,.9)'); g.addColorStop(1, 'rgba(255,230,170,0)');
  shape(34, 150); ctx.fillStyle = g; ctx.fill();
  g = ctx.createLinearGradient(0, 0, 0, -100); g.addColorStop(0, 'rgba(255,255,240,1)'); g.addColorStop(1, 'rgba(255,240,200,0)');
  shape(16, 96); ctx.fillStyle = g; ctx.fill();
  ctx.fillStyle = 'rgba(70,110,220,.55)'; ctx.beginPath(); ctx.ellipse(0, -8, 9, 12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// ---------- UI ----------
function text(s, x, y, font, color, align = 'center', dir = 'rtl', alpha = 1, shadow = true) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.font = font; ctx.direction = dir; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillStyle = color;
  if (shadow) { ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 16; } ctx.fillText(s, x, y); ctx.restore();
}
function ui(t, p, a) {
  if (a <= 0) return;
  const c = countAt(t);
  // progress bar with 4 nodes
  const x0 = 180, x1 = 900, y = 268;
  ctx.save(); ctx.globalAlpha = a;
  ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
  ctx.strokeStyle = '#e2b25a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(lerp(x0, x1, p), y); ctx.stroke();
  for (let i = 0; i < 4; i++) { const nx = lerp(x0, x1, i / 3), on = p >= i / 3 - 1e-3; ctx.beginPath(); ctx.arc(nx, y, on ? 10 : 8, 0, 6.28);
    ctx.fillStyle = on ? '#e2b25a' : 'rgba(10,12,18,.9)'; ctx.fill(); ctx.strokeStyle = on ? '#ffe2a0' : 'rgba(255,255,255,.4)'; ctx.lineWidth = 2.5; ctx.stroke(); }
  ctx.restore();
  const D = EP.dhikr;
  text(D.ar, 540, 352, '700 70px Amiri', '#f6f1e7', 'center', 'rtl', a);
  text(D.tr, 540, 425, 'italic 400 38px Amiri', 'rgba(246,241,231,.92)', 'center', 'ltr', a);
  text(D.en, 540, 470, 'italic 400 30px Amiri', 'rgba(246,241,231,.66)', 'center', 'ltr', a);
  // counter with a pop on each new count
  const lastE = c > 0 ? REPS[c - 1].e : -9, pop = 1 + .22 * (1 - eout(seg(t, lastE, lastE + .45)));
  ctx.save(); ctx.globalAlpha = a; ctx.translate(540, 585); ctx.scale(pop, pop);
  ctx.font = '800 128px CairoL'; ctx.textBaseline = 'middle'; ctx.direction = 'ltr'; const num = String(c), wN = ctx.measureText(num).width;
  ctx.font = '600 44px CairoL'; const wS = ctx.measureText('/' + N).width; const tot = wN + 10 + wS;
  ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 18; ctx.textAlign = 'left';
  ctx.font = '800 128px CairoL'; ctx.fillStyle = c >= N ? '#f0c46a' : '#ffffff'; ctx.fillText(num, -tot / 2, 0);
  ctx.font = '600 44px CairoL'; ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fillText('/' + N, -tot / 2 + wN + 10, 22);
  ctx.restore();
  // "say it with me" hint for the first seconds
  if (EP.hint) { const h = a * eout(seg(t, .2, .8)) * (1 - seg(t, REPS[1].e - .4, REPS[1].e + .2)); if (h > 0) {
    ctx.save(); ctx.globalAlpha = h; ctx.fillStyle = 'rgba(10,12,18,.55)'; ctx.strokeStyle = 'rgba(226,178,90,.6)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(300, 680, 480, 96, 48); ctx.fill(); ctx.stroke(); ctx.restore();
    text(EP.hint.ar, 540, 712, '700 40px Amiri', '#f0c46a', 'center', 'rtl', h, false); text(EP.hint.en, 540, 754, 'italic 400 26px Amiri', 'rgba(246,241,231,.85)', 'center', 'ltr', h, false); } }
}
function wrap(s, font, maxW) { ctx.font = font; const ws = s.split(' '), lines = []; let cur = ''; for (const w of ws) { const tr = cur ? cur + ' ' + w : w; if (ctx.measureText(tr).width > maxW && cur) { lines.push(cur); cur = w; } else cur = tr; } if (cur) lines.push(cur); return lines; }
function outro(t) {
  const a = eout(seg(t, OUT0, OUT0 + 1)) * (1 - seg(t, OUT1 - .5, OUT1));
  if (a > 0) { const O = EP.outro; const L = wrap(O.ar, '700 54px Amiri', 860); let y = 330 - (L.length - 1) * 40;
    L.forEach(l => { text(l, 540, y, '700 54px Amiri', '#f6f1e7', 'center', 'rtl', a); y += 80; });
    text(O.src, 540, y + 4, '400 34px Amiri', '#e2b25a', 'center', 'rtl', a); y += 70;
    wrap(O.en, 'italic 400 30px Amiri', 820).forEach(l => { text(l, 540, y, 'italic 400 30px Amiri', 'rgba(246,241,231,.8)', 'center', 'ltr', a); y += 42; });
    text(O.srcEn, 540, y + 6, '400 24px Amiri', 'rgba(226,178,90,.85)', 'center', 'ltr', a); }
  const b = eout(seg(t, OUT1, OUT1 + 1));
  if (b > 0) { const E = EP.end; text(E.ar, 540, 400, '700 76px Amiri', '#f0c46a', 'center', 'rtl', b); text(E.ar2, 540, 500, '700 50px Amiri', '#f6f1e7', 'center', 'rtl', b);
    text(E.en, 540, 572, 'italic 400 32px Amiri', 'rgba(246,241,231,.85)', 'center', 'ltr', b); }
}

// ---------- Blender background mode (EP.bg = folder with s00..s33.jpg + wick.json) ----------
let BG = null, BGW = null;
if (EP.bg) {
  BG = []; const base = EPDIR + '/' + EP.bg + '/';
  window.READY = Promise.all([...Array(N + 1).keys()].map(i => new Promise(res => { const im = new Image(); im.onload = res; im.onerror = res; im.src = base + 's' + String(i).padStart(2, '0') + '.jpg'; BG[i] = im; })));
  BGW = EP.wick;
}
function sceneBG(t) {
  const p = progAt(t), c = countAt(t);
  const fl = c === 0 ? eout(seg(t, REPS[0].e - .2, REPS[0].e + .6)) * .3 : lerp(.3, 1, p);
  const lastE = c > 0 ? REPS[c - 1].e : -9, pulse = c > 0 ? 1 - eout(seg(t, lastE, lastE + .8)) : 0;
  const z = lerp(1.0, 1.08, eio(seg(t, 0, TOTAL))), cx = 540, cy = 1240;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(z, z); ctx.translate(-cx, -cy);
  const prev = Math.max(0, c - 1), k = c > 0 ? eout(seg(t, lastE, lastE + .8)) : 1;
  ctx.globalAlpha = 1; ctx.drawImage(BG[c > 0 ? prev : 0], 0, 0, W, H);
  if (c > 0 && k < 1) { ctx.globalAlpha = k; ctx.drawImage(BG[c], 0, 0, W, H); ctx.globalAlpha = 1; }
  else if (c > 0) ctx.drawImage(BG[c], 0, 0, W, H);
  // soften the horizon line with a thin band of haze
  { const hy = EP.horizon ?? 770, pp = eio(p), hr = lerp(22, 215, pp) | 0, hgc = lerp(26, 150, pp) | 0, hb = lerp(48, 105, pp) | 0;
    const hg = ctx.createLinearGradient(0, hy - 90, 0, hy + 90); hg.addColorStop(0, `rgba(${hr},${hgc},${hb},0)`); hg.addColorStop(.5, `rgba(${hr},${hgc},${hb},.55)`); hg.addColorStop(1, `rgba(${hr},${hgc},${hb},0)`);
    ctx.fillStyle = hg; ctx.fillRect(-100, hy - 90, W + 200, 180); }
  // gold bloom + rising sparks where the newest crack healed (healing travels spout -> handle)
  if (c > 0 && c <= N) { const q = seg(t, lastE, lastE + 1.3); if (q < 1) {
    const hx = lerp(330, 860, (c - 1) / (N - 1)), hy = 1265;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(hx, hy, 4, hx, hy, 200); g.addColorStop(0, `rgba(255,200,110,${.42 * (1 - q)})`); g.addColorStop(1, 'rgba(255,200,110,0)');
    ctx.fillStyle = g; ctx.fillRect(hx - 200, hy - 200, 400, 400);
    const r = rng(c * 31); for (let i = 0; i < 16; i++) { const a = r() * 6.28, d = eout(q) * (30 + r() * 90), x = hx + Math.cos(a) * d * 1.4, y = hy + Math.sin(a) * d * .5 - q * (60 + r() * 80);
      ctx.fillStyle = `rgba(255,226,150,${(1 - q) * .95})`; ctx.beginPath(); ctx.arc(x, y, 1.6 + r() * 2.4, 0, 6.28); ctx.fill(); }
    ctx.restore(); } }
  if (BGW) { WICK[0] = BGW[0]; WICK[1] = BGW[1]; }
  flame(t, fl, pulse, EP.flameScale ?? .5);
  ctx.restore();
  const v = ctx.createRadialGradient(540, 1150, 450, 540, 1150, 1300); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.45)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  const tg = ctx.createLinearGradient(0, 0, 0, 820); tg.addColorStop(0, 'rgba(4,6,12,.5)'); tg.addColorStop(1, 'rgba(4,6,12,0)'); ctx.fillStyle = tg; ctx.fillRect(0, 0, W, 820);
}
function scene(t) {
  if (BG) return sceneBG(t);
  const p = progAt(t), c = countAt(t);
  const fl = c === 0 ? eout(seg(t, REPS[0].e - .2, REPS[0].e + .6)) * .3 : lerp(.3, 1, p);
  const lastE = c > 0 ? REPS[c - 1].e : -9, pulse = c > 0 ? 1 - eout(seg(t, lastE, lastE + .8)) : 0;
  const z = lerp(1.0, 1.07, eio(seg(t, 0, TOTAL)));
  ctx.save(); ctx.translate(540, 1150); ctx.scale(z, z); ctx.translate(-540, -1150);
  sky(p, t); slab(p, fl); lamp(t, p, fl); flame(t, fl, pulse);
  ctx.restore();
  // vignette + top shade for text
  const v = ctx.createRadialGradient(540, 1100, 400, 540, 1100, 1250); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.5)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  const tg = ctx.createLinearGradient(0, 0, 0, 800); tg.addColorStop(0, 'rgba(4,6,12,.55)'); tg.addColorStop(1, 'rgba(4,6,12,0)'); ctx.fillStyle = tg; ctx.fillRect(0, 0, W, 800);
}
// film grain
let GR = null;
function grain(t) {
  if (!GR) { GR = []; const r = rng(4242); for (let n = 0; n < 6; n++) { const c = document.createElement('canvas'); c.width = 540; c.height = 960; const g = c.getContext('2d'), im = g.createImageData(540, 960);
    for (let i = 0; i < im.data.length; i += 4) { const v = r() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } g.putImageData(im, 0, 0); GR.push(c); } }
  ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = .06; ctx.drawImage(GR[Math.floor(t * 30) % GR.length], 0, 0, W, H); ctx.restore();
}
function drawFrame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
  scene(t);
  ui(t, progAt(t), 1 - seg(t, LAST + .3, OUT0));
  outro(t);
  grain(t);
}
window.drawFrame = drawFrame;
window.TIMELINE = () => ({ total: TOTAL, lead: LEAD, reps: REPS, last: LAST, outro: OUT0, end: OUT1 });
window.drawCover = function () {
  const t = REPS[Math.min(13, N - 1)].e + .9; ctx.setTransform(1, 0, 0, 1, 0, 0); scene(t);
  const C = EP.cover; text(C.ar, 540, 420, '700 104px Amiri', '#f6f1e7', 'center', 'rtl', 1); text(C.ar2, 540, 545, '700 66px Amiri', '#f0c46a', 'center', 'rtl', 1);
  text(C.en, 540, 640, 'italic 400 40px Amiri', 'rgba(246,241,231,.9)', 'center', 'ltr', 1); grain(0);
};
