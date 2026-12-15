// Dua engine: cinematic, minimal night -> dawn reel. A faceless figure on a rooftop, a burden (rain cloud) over the head,
// released in sujood, dawn, flowers and birds; last frame cuts back to the night so the reel loops.
// Deterministic: drawFrame(t) depends only on t. Episode = window.EP, timings = window.VO_WORDS.
const cv = document.getElementById('cv');
let ctx = cv.getContext('2d');
const W = 1080, H = 1920, FLOOR = 1430;
const EP = window.EP, VW = window.VO_WORDS, LEAD = EP.lead ?? 0.6;
const wS = i => VW[Math.min(i, VW.length - 1)].start + LEAD, wE = i => VW[Math.min(i, VW.length - 1)].end + LEAD;
const VO_END = wE(VW.length - 1);
const TOTAL = VO_END + (EP.tail ?? 1.6);
window.TOTAL = TOTAL;

// ---------- helpers ----------
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const eio = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
const eout = k => 1 - Math.pow(1 - k, 3);
function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function circle(x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); }
const mix = (c1, c2, k) => { const a = c1.match(/\w\w/g).map(h => parseInt(h, 16)), b = c2.match(/\w\w/g).map(h => parseInt(h, 16)); return 'rgb(' + a.map((v, i) => Math.round(lerp(v, b[i], k))).join(',') + ')'; };

// ---------- groups ----------
const isTag = w => w.startsWith('[') || w.endsWith(']');
let wi = 0;
const GROUPS = EP.groups.map(g => { const n = g.vo.split(/\s+/).filter(w => w && !isTag(w)).length; const r = { ...g, i0: wi, i1: wi + n - 1 }; wi += n; return r; });
if (wi !== VW.length) console.error(`WORD COUNT MISMATCH script ${wi} vs words.js ${VW.length}`);
const T = i => wS(GROUPS[Math.min(i, GROUPS.length - 1)].i0);
GROUPS.forEach((g, i) => { g.a = i === 0 ? 0 : T(i) - .25; });
GROUPS.forEach((g, i) => { g.b = i < GROUPS.length - 1 ? GROUPS[i + 1].a : TOTAL; });
const B = EP.beats; // group indices: kneel, lift, zoom, sujood, release, sit, dawn, bloom

// ---------- poses ----------
const POSE = {
  stand: { foot: [515, 1426], knee: [528, 1292], hip: [540, 1150], neck: [566, 930], head: [612, 884], elbow: [590, 1050], hand: [582, 1145] },
  kneel: { foot: [410, 1426], knee: [565, 1418], hip: [540, 1290], neck: [580, 1085], head: [632, 1040], elbow: [612, 1185], hand: [612, 1282] },
  lift: { foot: [410, 1426], knee: [565, 1418], hip: [535, 1290], neck: [556, 1078], head: [585, 1010], elbow: [600, 1180], hand: [606, 1276] },
  sujood: { foot: [410, 1426], knee: [565, 1418], hip: [500, 1322], neck: [690, 1338], head: [760, 1382], elbow: [740, 1416], hand: [800, 1424] },
  sit: { foot: [410, 1426], knee: [585, 1418], hip: [470, 1352], neck: [490, 1138], head: [508, 1072], elbow: [548, 1262], hand: [610, 1382] },
};
const POSES = EP.poses.map(p => ({ ...p, t: p.g === 0 ? 0 : T(p.g) + (p.dt || 0) }));
function poseAt(t) {
  let cur = POSE[POSES[0].p];
  for (let i = 1; i < POSES.length; i++) {
    const k = eio(seg(t, POSES[i].t - .2, POSES[i].t + (POSES[i].d || 1.3)));
    if (k <= 0) break;
    const a = cur, b = POSE[POSES[i].p]; cur = {}; for (const j in a) cur[j] = [lerp(a[j][0], b[j][0], k), lerp(a[j][1], b[j][1], k)];
  }
  return cur;
}
function limb(pts, w, c) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(...pts[0]); for (const p of pts.slice(1)) ctx.lineTo(...p); ctx.stroke(); }
function figure(P, breath) {
  const sh = [P.neck[0] * .82 + P.hip[0] * .18, P.neck[1] * .82 + P.hip[1] * .18 + breath];
  const L = '#ece5d9', D = '#bdb3a4';
  // back leg / shading pass
  limb([P.hip, P.knee, P.foot], 66, D);
  limb([[P.hip[0] - 4, P.hip[1]], [P.neck[0] - 6, P.neck[1] + breath]], 96, D);
  limb([P.hip, P.knee, P.foot], 58, L);
  limb([P.hip, [P.neck[0], P.neck[1] + breath]], 88, L);
  limb([sh, P.elbow, P.hand], 40, D);
  limb([sh, P.elbow, P.hand], 34, '#e3dbce');
  ctx.fillStyle = L; circle(P.head[0], P.head[1] + breath, 58); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,.08)'; circle(P.head[0] - 10, P.head[1] + breath + 6, 54); ctx.fill(); ctx.fillStyle = L; circle(P.head[0] + 4, P.head[1] + breath - 3, 52); ctx.fill();
}

// ---------- world ----------
const CITY = (() => { const r = rng(17), far = [], near = []; let x = -40; while (x < W + 40) { const w = 120 + r() * 160; far.push({ x, w, h: 300 + r() * 380 }); x += w + 6; }
  x = -60; while (x < W + 60) { const w = 150 + r() * 200; near.push({ x, w, h: 160 + r() * 300 }); x += w + 10; }
  const win = []; for (let i = 0; i < 70; i++) win.push({ x: r() * W, y: 760 + r() * 600, s: 6 + r() * 6, ph: r() * 9, layer: r() < .6 ? 0 : 1 }); return { far, near, win }; })();
const VEINS = (() => { const r = rng(5), v = []; for (let i = 0; i < 26; i++) { const pts = []; let x = r() * W, y = FLOOR + 20 + r() * 480; for (let k = 0; k < 6; k++) { pts.push([x, y]); x += 40 + r() * 90; y += (r() - .5) * 30; } v.push(pts); } return v; })();

function sky(t, d) {
  const g = ctx.createLinearGradient(0, 0, 0, FLOOR);
  g.addColorStop(0, mix('070b1e', '3b3350', d)); g.addColorStop(.45, mix('141b38', '7d5f72', d)); g.addColorStop(1, mix('2a2f4a', 'e7b08a', d));
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, FLOOR);
  // stars + moon fade with dawn
  const r = rng(3); for (let i = 0; i < 120; i++) { const x = r() * W, y = r() * 900, a = (1 - d) * (.3 + .6 * Math.abs(Math.sin(t * (.6 + r()) + i))); ctx.fillStyle = `rgba(255,250,235,${a * .8})`; circle(x, y, .8 + r() * 1.8); ctx.fill(); }
  const mg = ctx.createRadialGradient(860, 190, 10, 860, 190, 260); mg.addColorStop(0, `rgba(230,235,255,${.35 * (1 - d)})`); mg.addColorStop(1, 'rgba(230,235,255,0)'); ctx.fillStyle = mg; ctx.fillRect(0, 0, W, 600);
  ctx.fillStyle = `rgba(232,232,236,${1 - d})`; circle(860, 190, 42); ctx.fill();
  // sunrise glow behind the city
  if (d > 0) { const sg = ctx.createRadialGradient(560, 1330, 10, 560, 1330, lerp(200, 1100, d)); sg.addColorStop(0, `rgba(255,214,160,${.9 * d})`); sg.addColorStop(.4, `rgba(255,170,130,${.45 * d})`); sg.addColorStop(1, 'rgba(255,170,130,0)'); ctx.fillStyle = sg; ctx.fillRect(0, 0, W, FLOOR); }
  // warm haze on the left (lantern side)
  const hz = ctx.createRadialGradient(240, 950, 20, 240, 950, 650); hz.addColorStop(0, `rgba(255,200,140,${.22 * (1 - d * .5)})`); hz.addColorStop(1, 'rgba(255,200,140,0)'); ctx.fillStyle = hz; ctx.fillRect(0, 0, W, FLOOR);
}
function city(t, d) {
  ctx.fillStyle = mix('1c2344', 'a07a7c', d); for (const b of CITY.far) ctx.fillRect(b.x, 1380 - b.h, b.w, b.h + 60);
  ctx.fillStyle = `rgba(${Math.round(lerp(40, 230, d))},${Math.round(lerp(50, 180, d))},${Math.round(lerp(90, 150, d))},.25)`; ctx.fillRect(0, 700, W, 700);
  for (const w of CITY.win) { const a = (1 - d * .7) * (.55 + .45 * Math.sin(t * .7 + w.ph)); ctx.fillStyle = `rgba(255,196,120,${a * (w.layer ? .9 : .6)})`; ctx.fillRect(w.x, w.y, w.s, w.s * 1.2); }
  ctx.fillStyle = mix('121733', '6e5058', d); for (const b of CITY.near) ctx.fillRect(b.x, 1400 - b.h * .45, b.w, b.h);
  // parapet of the rooftop
  ctx.fillStyle = mix('171a2c', '5a4248', d); ctx.fillRect(0, 1360, W, FLOOR - 1360);
}
function lantern(t, d) {
  const sw = Math.sin(t * 1.1) * .04, x0 = 120, y0 = 520;
  ctx.save(); ctx.translate(x0, 0); ctx.rotate(sw); ctx.strokeStyle = 'rgba(120,110,100,.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 300); ctx.lineTo(0, y0 - 40); ctx.stroke();
  const g = ctx.createRadialGradient(0, y0, 5, 0, y0, 190); g.addColorStop(0, `rgba(255,190,110,${.55 * (1 - d * .6)})`); g.addColorStop(1, 'rgba(255,190,110,0)'); ctx.fillStyle = g; ctx.fillRect(-200, y0 - 200, 400, 400);
  ctx.fillStyle = '#2a2018'; ctx.fillRect(-22, y0 - 40, 44, 6); ctx.fillRect(-22, y0 + 36, 44, 6);
  ctx.fillStyle = '#ffcf7a'; ctx.fillRect(-18, y0 - 34, 36, 70); ctx.fillStyle = '#2a2018'; ctx.fillRect(-2, y0 - 34, 4, 70); ctx.restore();
}
function floor(d) {
  const g = ctx.createLinearGradient(0, FLOOR, 0, H); g.addColorStop(0, mix('14151f', '3a2c30', d)); g.addColorStop(1, mix('07080d', '1a1416', d)); ctx.fillStyle = g; ctx.fillRect(0, FLOOR, W, H - FLOOR);
  ctx.strokeStyle = 'rgba(255,255,255,.05)'; ctx.lineWidth = 2; for (const v of VEINS) { ctx.beginPath(); ctx.moveTo(...v[0]); for (const p of v.slice(1)) ctx.lineTo(...p); ctx.stroke(); }
}

// ---------- the burden: a rain cloud over the head ----------
const CL = [[-150, 18, 52], [-95, -18, 72], [-20, -52, 92], [70, -30, 80], [135, 4, 60], [175, 26, 40], [-185, 32, 34], [20, 0, 90], [-70, 15, 70], [100, 18, 66]].map(([x, y, r], i) => ({ x, y, r, ph: i * 1.7 }));
function cloudState(t, P) {
  const rel = seg(t, T(B.release) - .2, T(B.release) + 2.6);
  const grow = lerp(.62, .95, eio(seg(t, T(B.kneel) - .3, T(B.kneel) + 1.5))) + .25 * eio(seg(t, T(B.zoom) - .2, T(B.zoom) + 1.2));
  const cx = lerp(P.head[0] - 25, 560, rel), cy = lerp(P.head[1] - 250, 380, eio(rel));
  return { cx, cy, s: grow * lerp(1, .8, rel), dark: 1 - eio(clamp(rel * 1.4)), alpha: 1 - eio(seg(rel, .55, 1)), rain: clamp(1 - rel * 2.2), rel };
}
function cloud(t, C) {
  if (C.alpha <= 0) return;
  ctx.save(); ctx.globalAlpha = C.alpha; ctx.translate(C.cx, C.cy); ctx.scale(C.s, C.s);
  ctx.beginPath(); ctx.rect(-260, -200, 520, 262); ctx.clip(); // flat bottom
  const top = mix('3b3f5c', 'fffaf2', 1 - C.dark), low = mix('1a1c2c', 'd9d2dc', 1 - C.dark), rim = mix('555a80', 'ffffff', 1 - C.dark);
  const g = ctx.createLinearGradient(0, -150, 0, 60); g.addColorStop(0, top); g.addColorStop(1, low);
  for (const p of CL) { const bob = Math.sin(t * .9 + p.ph) * 4; ctx.fillStyle = rim; circle(p.x, p.y + bob - 5, p.r); ctx.fill(); }
  ctx.fillStyle = g; for (const p of CL) { const bob = Math.sin(t * .9 + p.ph) * 4; circle(p.x, p.y + bob + 2, p.r * .97); ctx.fill(); }
  ctx.fillStyle = low; ctx.fillRect(-190, 30, 380, 32);
  ctx.restore();
}
function rain(t, C, gentle) {
  if (C.rain <= 0 && !gentle) return;
  const r = rng(77), N = Math.round(120 * C.rain), bottom = C.cy + 62 * C.s;
  ctx.lineCap = 'round';
  for (let i = 0; i < N; i++) { const x = C.cx + (r() - .5) * 340 * C.s, sp = 900 + r() * 400, L = FLOOR - bottom, ph = r();
    const y = bottom + ((t * sp + ph * L) % L); ctx.strokeStyle = `rgba(170,190,230,${.35 + .3 * r()})`; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(x - 4, y); ctx.lineTo(x, y + 34); ctx.stroke();
    if (y > FLOOR - 40) { ctx.strokeStyle = 'rgba(170,190,230,.3)'; ctx.beginPath(); ctx.ellipse(x, FLOOR + 6, 14, 4, 0, 0, 7); ctx.stroke(); } }
  // release: a few slow golden drops falling from the lifting cloud (they become the flowers)
  if (gentle > 0) { for (const f of FLOWERS) { const t0 = T(B.release) + f.delay, k = seg(t, t0, t0 + 1.4); if (k <= 0 || k >= 1) continue;
    const y = lerp(C.cy + 40, FLOOR - 4, k * k); ctx.fillStyle = `rgba(255,226,160,${.9 * gentle})`; circle(f.x, y, 6); ctx.fill(); } }
}
const FLOWERS = (() => { const r = rng(9), f = []; for (let i = 0; i < 16; i++) f.push({ x: 150 + r() * 780, delay: r() * 2.2, s: .7 + r() * .6, c: r() < .5 ? '#f6d1d8' : '#fff3e0' }); return f; })();
function flowers(t) {
  for (const f of FLOWERS) { const k = eout(seg(t, T(B.bloom) - .3 + f.delay * .6, T(B.bloom) + .9 + f.delay * .6)); if (k <= 0) continue;
    const x = f.x, h = 46 * f.s * k; ctx.strokeStyle = '#7fae86'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, FLOOR + 4); ctx.quadraticCurveTo(x + 6, FLOOR - h / 2, x, FLOOR - h); ctx.stroke();
    ctx.fillStyle = f.c; for (let p = 0; p < 5; p++) { const a = p / 5 * Math.PI * 2 + t * .2; circle(x + Math.cos(a) * 9 * f.s * k, FLOOR - h + Math.sin(a) * 9 * f.s * k, 7 * f.s * k); ctx.fill(); }
    ctx.fillStyle = '#ffcf6a'; circle(x, FLOOR - h, 5 * f.s * k); ctx.fill(); }
}
function birds(t) {
  const t0 = T(B.dawn) - .4; if (t < t0) return; const r = rng(31);
  for (let i = 0; i < 26; i++) { const st = t0 + r() * 2.2, k = (t - st) * (.16 + r() * .08); if (k <= 0) continue;
    const x = lerp(520 + (r() - .5) * 200, 120 + r() * 900, clamp(k * 2.2)), y = lerp(560 + r() * 80, -60 + r() * 300, clamp(k * 1.6)); const fl = Math.sin(t * 9 + i) * 9, s = 1.5 + r() * 1.1;
    ctx.strokeStyle = 'rgba(55,40,52,.8)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x - 16 * s, y - fl * s); ctx.quadraticCurveTo(x - 6 * s, y - 2, x, y + 3); ctx.quadraticCurveTo(x + 6 * s, y - 2, x + 16 * s, y - fl * s); ctx.stroke(); }
}

// ---------- captions (top, Amiri; one highlighted word in gold) ----------
function wordsLine(text, x, y, px, style, dir, hl, alpha) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.font = `${style} ${px}px Amiri`; ctx.direction = dir; ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 18;
  const ws = text.split(' '), sp = ctx.measureText(' ').width, wid = ws.map(w => ctx.measureText(w.replace(/\*/g, '')).width);
  const total = wid.reduce((a, b) => a + b, 0) + sp * (ws.length - 1);
  let cx = dir === 'rtl' ? x + total / 2 : x - total / 2; ctx.textAlign = dir === 'rtl' ? 'right' : 'left';
  ws.forEach((w, i) => { const on = w.includes('*') || (hl && w === hl); ctx.fillStyle = on ? '#e8b65a' : '#f3eee6'; ctx.fillText(w.replace(/\*/g, ''), cx, y); cx += (dir === 'rtl' ? -1 : 1) * (wid[i] + sp); });
  ctx.restore();
}
function captions(t) {
  const gi = GROUPS.findIndex(g => t >= g.a && t < g.b); if (gi < 0) return; const g = GROUPS[gi];
  const a = (gi === 0 && EP.hook ? 1 : eout(seg(t, g.a, g.a + .45))) * (gi === GROUPS.length - 1 ? 1 : 1 - seg(t, g.b - .3, g.b));
  const lines = g.ar.split('\n'); const lh = 92, y0 = 300 - (lines.length - 1) * lh / 2 + (1 - a) * 10;
  lines.forEach((l, k) => wordsLine(l, 540, y0 + k * lh, 68, '700', 'rtl', g.hl, a));
  const en = g.en.split('\n'); en.forEach((l, k) => wordsLine(l, 540, y0 + (lines.length - 1) * lh + 92 + k * 46, 38, 'italic 400', 'ltr', null, a));
}

// ---------- frame ----------
const BUF = document.createElement('canvas'); BUF.width = W; BUF.height = H;
function camAt(t, C) {
  const zi = eio(seg(t, T(B.zoom) - .35, T(B.zoom) + .9)), zo = eio(seg(t, T(B.zoom + 1) - .5, T(B.zoom + 1) + .4));
  const z = lerp(1, 3.4, zi * (1 - zo)); const base = lerp(1, 1.06, seg(t, 0, TOTAL));
  const hk = EP.hook ? 1 - eio(seg(t, 0, EP.hook.d || 3)) : 0; // hook: start close on the burden, ease out to the wide shot
  const hz = lerp(1, EP.hook ? EP.hook.z || 1.9 : 1, hk);
  // optional slow push-in on the figure across a run of groups (keeps long static stretches moving)
  const pu = EP.push ? eio(seg(t, T(EP.push.from), T(EP.push.to))) * (1 - eio(seg(t, T(EP.push.to) - .2, T(EP.push.to) + 1.2))) : 0;
  const pz = lerp(1, EP.push ? EP.push.z || 1.2 : 1, pu);
  const bx = lerp(lerp(540, C.cx, zi * (1 - zo)), C.cx, hk), by = lerp(lerp(900, C.cy, zi * (1 - zo)), C.cy + 230, hk);
  return { z: z * base * hz * pz, cx: lerp(bx, 575, pu), cy: lerp(by, 1020, pu), inside: zi * (1 - zo) };
}
function scene(t) {
  const d = eio(seg(t, T(B.dawn) - .6, T(B.dawn) + 3.2)); const P = poseAt(t); const breath = Math.sin(t * 1.6) * 3; const C = cloudState(t, P); const cam = camAt(t, C);
  ctx.save(); ctx.translate(540, 900); ctx.scale(cam.z, cam.z); ctx.translate(-cam.cx, -cam.cy);
  sky(t, d); city(t, d); lantern(t, d);
  if (EP.light != null) heavenLight(t, d);
  floor(d);
  // reflection
  ctx.save(); ctx.translate(0, FLOOR * 2); ctx.scale(1, -1); ctx.globalAlpha = .22; figure(P, breath); flowers(t); ctx.restore();
  const fg = ctx.createLinearGradient(0, FLOOR, 0, FLOOR + 420); fg.addColorStop(0, 'rgba(10,10,16,0)'); fg.addColorStop(1, mix('07080d', '1a1416', d)); ctx.fillStyle = fg; ctx.fillRect(0, FLOOR, W, 420);
  figure(P, breath); flowers(t);
  rain(t, C, clamp(1 - C.rain) * (C.rel < 1 ? 1 : 0)); cloud(t, C); birds(t);
  // inside the cloud (zoom beat): swirling dark with one small light (hope)
  if (cam.inside > .4) { const k = seg(cam.inside, .4, 1); ctx.save(); ctx.globalAlpha = k; ctx.translate(C.cx, C.cy);
    const dg = ctx.createRadialGradient(0, 0, 5, 0, 0, 260); dg.addColorStop(0, 'rgba(16,18,30,.2)'); dg.addColorStop(1, 'rgba(16,18,30,.95)'); ctx.fillStyle = dg; ctx.fillRect(-400, -300, 800, 600);
    for (let i = 0; i < 14; i++) { const a = i / 14 * 7 + t * (.15 + (i % 3) * .05), rr = 90 + (i * 37) % 170; ctx.fillStyle = `rgba(${40 + i % 3 * 12},${44 + i % 3 * 12},${70 + i % 3 * 14},.55)`; circle(Math.cos(a) * rr, Math.sin(a) * rr * .6, 60 + (i * 13) % 50); ctx.fill(); }
    const fl = Math.max(0, Math.sin(t * 13) * Math.sin(t * 5.3)); if (fl > .6) { ctx.fillStyle = `rgba(200,210,255,${(fl - .6) * .5})`; ctx.fillRect(-400, -300, 800, 600); }
    const lg = ctx.createRadialGradient(0, 0, 1, 0, 0, 40 + 6 * Math.sin(t * 3)); lg.addColorStop(0, 'rgba(255,248,225,1)'); lg.addColorStop(.3, 'rgba(255,230,170,.7)'); lg.addColorStop(1, 'rgba(255,230,170,0)'); ctx.fillStyle = lg; circle(0, 0, 50); ctx.fill(); ctx.restore(); }
  ctx.restore();
  // cinematic vignette + top shade for the text
  const v = ctx.createRadialGradient(540, 960, 500, 540, 960, 1200); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.45)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  const tg = ctx.createLinearGradient(0, 0, 0, 560); tg.addColorStop(0, 'rgba(5,6,14,.55)'); tg.addColorStop(1, 'rgba(5,6,14,0)'); ctx.fillStyle = tg; ctx.fillRect(0, 0, W, 560);
}
// a soft column of light descending from the sky (e.g. the hadith of the descent), fades as dawn comes
function heavenLight(t, d) {
  const k = eio(seg(t, T(EP.light) - .3, T(EP.light) + 1.8)) * (1 - eio(seg(t, T(B.dawn) - .5, T(B.dawn) + 2.5)));
  if (k <= 0) return;
  const top = -200, bot = FLOOR, reach = lerp(top, bot, eout(seg(t, T(EP.light) - .3, T(EP.light) + 2.2)));
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createLinearGradient(0, top, 0, reach); g.addColorStop(0, `rgba(255,236,190,${.30 * k})`); g.addColorStop(.75, `rgba(255,226,170,${.12 * k})`); g.addColorStop(1, 'rgba(255,226,170,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(470, top); ctx.lineTo(680, top); ctx.lineTo(790, reach); ctx.lineTo(360, reach); ctx.closePath(); ctx.fill();
  const r = rng(909); for (let i = 0; i < 40; i++) { const x = 400 + r() * 360, sp = 40 + r() * 70, y = top + ((r() * 2000 + t * sp) % (FLOOR - top)); if (y > reach) continue;
    ctx.fillStyle = `rgba(255,240,205,${(.35 + .5 * r()) * k})`; circle(x, y, 1.5 + r() * 2.5); ctx.fill(); }
  ctx.restore();
}
const LOOP = .45; // last moments cut back to the opening night so the reel loops
function drawFrame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
  scene(t);
  if (t > TOTAL - LOOP - .25) { const k = eio(seg(t, TOTAL - LOOP - .25, TOTAL - LOOP)); const prev = ctx; ctx = BUF.getContext('2d'); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; scene(.4); ctx = prev; ctx.globalAlpha = k; ctx.drawImage(BUF, 0, 0); ctx.globalAlpha = 1; }
  if (EP.flashes) for (const ft of EP.flashes) { const k = t - ft; if (k > 0 && k < .6) { const fl = k < .08 ? 1 : k < .16 ? .25 : k < .24 ? .7 : Math.max(0, 1 - (k - .24) / .36) * .5; ctx.fillStyle = `rgba(215,225,255,${fl * .55})`; ctx.fillRect(0, 0, W, H); } }
  if (EP.grain) grain(t);
  captions(t);
  if (!EP.hook) { const f = seg(t, 0, .25); if (f < 1) { ctx.fillStyle = `rgba(0,0,0,${1 - f})`; ctx.fillRect(0, 0, W, H); } }
}
// film grain: a few pre-baked noise tiles, picked per frame (deterministic)
let GR = null;
function grain(t) {
  if (!GR) { GR = []; const r = rng(4242); for (let n = 0; n < 6; n++) { const c = document.createElement('canvas'); c.width = 540; c.height = 960; const g = c.getContext('2d'), im = g.createImageData(540, 960);
    for (let i = 0; i < im.data.length; i += 4) { const v = r() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } g.putImageData(im, 0, 0); GR.push(c); } }
  ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = EP.grain; ctx.imageSmoothingEnabled = false;
  ctx.drawImage(GR[Math.floor(t * 30) % GR.length], 0, 0, W, H); ctx.restore();
}
window.drawFrame = drawFrame;
window.TIMELINE = () => ({ total: TOTAL, lead: LEAD, rainEnd: T(B.release) + 1.2, zoom: T(B.zoom), zoomOut: T(B.zoom + 1), release: T(B.release), dawn: T(B.dawn), bloom: T(B.bloom), loop: TOTAL - LOOP, scenes: [], lanterns: [], pops: [] });

// cover: the night moment (figure kneeling under the cloud) with a big line
window.drawCover = function () {
  const C = EP.cover || {}; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; scene(T(B.kneel) + 1.6);
  wordsLine(C.ar || '', 540, 440, 104, '700', 'rtl', C.hl, 1);
  wordsLine(C.en || '', 540, 560, 46, 'italic 400', 'ltr', null, 1);
};
