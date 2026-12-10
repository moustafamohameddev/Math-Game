// Al-Jumu'ah 62:9-11 — five cinematic scenes, one camera move each (see plan/storyboard.md).
// A  the call (Push In)      B  inside the mosque (Dolly Push)      C  spread in the land (Pull Out)
// D  the distraction (Slow Push In)      E  the best of providers (Crane Up) -> loops back to A
// No star shapes anywhere. Every frame is a pure function of t.
"use strict";
const T = {};
const BA = 24.6, BB = 33.2, BC = 52.2, BD = 65.2;
const GROUND = 1480, MS = 0.7, DOOR = { x: 540, y: 1440 };

function initScenes() {
  const cw = 420, ch = 260, cf = fbmField(cw, ch, 31, 1 / 70, 6);
  const cloud = (col, k) => fieldToCanvas(cf, cw, ch, (v, x, y) => { const a = smooth(0.45, 0.8, v) * smooth(0, 0.25, y / ch) * smooth(0, 0.25, 1 - y / ch); return [col[0] * (0.75 + 0.4 * v), col[1] * (0.75 + 0.4 * v), col[2] * (0.75 + 0.4 * v), a * 255 * k]; });
  T.cloudWarm = cloud([255, 190, 150], 0.9); T.cloudDusk = cloud([120, 90, 130], 1); T.cloudNight = cloud([40, 46, 80], 1);
  // background city skylines (precomputed silhouettes)
  T.skyline = [0, 1].map(layer => {
    const c = mkCanvas(1600, 700), g = c.getContext("2d"), R = rng(70 + layer);
    g.fillStyle = "#fff"; let x = 0;
    while (x < 1600) {
      const w = 50 + R() * 110, h = (layer ? 120 : 200) + R() * (layer ? 170 : 260);
      g.fillRect(x, 700 - h, w - 4, h);
      if (R() < 0.3) { g.beginPath(); g.ellipse(x + w / 2 - 2, 700 - h, w * 0.32, w * 0.36, 0, Math.PI, 0); g.fill(); }
      if (R() < 0.12) { const mx = x + w * 0.7; g.fillRect(mx, 700 - h - 160, 12, 160); g.beginPath(); g.moveTo(mx - 3, 700 - h - 160); g.lineTo(mx + 6, 700 - h - 200); g.lineTo(mx + 15, 700 - h - 160); g.fill(); }
      x += w;
    }
    return c;
  });
  T.off = mkCanvas(W, H);
}

// ------------------------------------------------------------------ helpers
function skyGrad(ctx, stops, y1 = H) { const g = ctx.createLinearGradient(0, 0, 0, y1); stops.forEach(([o, c]) => g.addColorStop(o, rgba(c))); ctx.fillStyle = g; ctx.fillRect(-200, -200, W + 400, y1 + 200); }
function clouds(ctx, img, t, speed, y, h, a, comp = "source-over") {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.globalCompositeOperation = comp; const w = 2000;
  for (let k = -1; k < 3; k++) { const tile = Math.floor((t * speed) / w) + k, px = -((t * speed) % w) + k * w;
    if (tile % 2 === 0) ctx.drawImage(img, px, y, w, h); else { ctx.save(); ctx.translate(px + w, y); ctx.scale(-1, 1); ctx.drawImage(img, 0, 0, w, h); ctx.restore(); } }
  ctx.restore();
}
function tint(img, col, a, x, y, w, h, ctx) { ctx.save(); ctx.globalAlpha = a; const o = T.tint || (T.tint = mkCanvas(1600, 700)), g = o.getContext("2d"); g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, 1600, 700); g.drawImage(img, 0, 0); g.globalCompositeOperation = "source-in"; g.fillStyle = rgba(col); g.fillRect(0, 0, 1600, 700); ctx.drawImage(o, x, y, w, h); ctx.restore(); }
function quadPt(p0, c, p1, u) { return [(1 - u) ** 2 * p0[0] + 2 * (1 - u) * u * c[0] + u * u * p1[0], (1 - u) ** 2 * p0[1] + 2 * (1 - u) * u * c[1] + u * u * p1[1]]; }
function bird(ctx, x, y, s, ph) { const f = Math.sin(ph) * 0.6; ctx.beginPath(); ctx.moveTo(x - 14 * s, y - 6 * s * f); ctx.quadraticCurveTo(x - 6 * s, y - 2 * s, x, y + 2 * s); ctx.quadraticCurveTo(x + 6 * s, y - 2 * s, x + 14 * s, y - 6 * s * f); ctx.stroke(); }
function birds(ctx, t, a, col = "rgba(30,20,30,.75)") {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.lineCap = "round";
  for (let i = 0; i < 14; i++) { const sp = 40 + 30 * hash(i, 301), x = ((hash(i, 302) * (W + 400) + t * sp) % (W + 400)) - 200, y = 520 + hash(i, 303) * 380 + Math.sin(t * 0.7 + i) * 18; bird(ctx, x, y, 0.8 + 0.6 * hash(i, 304), t * (7 + 3 * hash(i, 305)) + i); }
  ctx.restore();
}

// A mosque: square hall, central dome on a drum, two minarets with balconies and crescent finials (no stars)
function mosquePath(ctx, s) {
  ctx.beginPath();
  ctx.rect(-260 * s, -240 * s, 520 * s, 240 * s);                          // hall
  ctx.rect(-150 * s, -300 * s, 300 * s, 60 * s);                           // drum
  ctx.moveTo(-170 * s, -300 * s); ctx.bezierCurveTo(-180 * s, -470 * s, -40 * s, -540 * s, 0, -600 * s);
  ctx.bezierCurveTo(40 * s, -540 * s, 180 * s, -470 * s, 170 * s, -300 * s); ctx.closePath();
  ctx.rect(-4 * s, -660 * s, 8 * s, 64 * s);
  for (const sx of [-1, 1]) {                                              // minarets
    const x = sx * 330 * s;
    ctx.rect(x - 20 * s, -720 * s, 40 * s, 720 * s); ctx.rect(x - 32 * s, -560 * s, 64 * s, 16 * s); ctx.rect(x - 30 * s, -730 * s, 60 * s, 14 * s);
    ctx.moveTo(x - 22 * s, -730 * s); ctx.quadraticCurveTo(x, -800 * s, x, -840 * s); ctx.quadraticCurveTo(x, -800 * s, x + 22 * s, -730 * s); ctx.closePath();
  }
}
function crescent(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.arc(x + r * 0.45, y - r * 0.12, r * 0.82, 0, Math.PI * 2, true); ctx.fill("evenodd"); }
function drawMosque(ctx, x, y, s, body, rim, windowGlow, doorGlow) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = rgba(body); mosquePath(ctx, s); ctx.fill("nonzero");
  ctx.strokeStyle = rgba(rim, 0.55); ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = rgba(rim, 0.9); crescent(ctx, 0, -690 * s, 16 * s); for (const sx of [-1, 1]) crescent(ctx, sx * 330 * s, -866 * s, 13 * s);
  // arched windows + the door
  const arch = (cx, by, w, h) => { ctx.beginPath(); ctx.moveTo(cx - w, by); ctx.lineTo(cx - w, by - h); ctx.quadraticCurveTo(cx - w, by - h - w * 1.1, cx, by - h - w * 1.5); ctx.quadraticCurveTo(cx + w, by - h - w * 1.1, cx + w, by - h); ctx.lineTo(cx + w, by); ctx.closePath(); };
  ctx.fillStyle = `rgba(255,196,110,${0.25 + 0.75 * windowGlow})`;
  for (let k = -2; k <= 2; k++) if (k) { arch(k * 95 * s, -90 * s, 22 * s, 60 * s); ctx.fill(); }
  ctx.fillStyle = `rgba(255,214,150,${0.35 + 0.65 * doorGlow})`; arch(0, 0, 46 * s, 70 * s); ctx.fill();
  if (doorGlow > 0) { ctx.globalCompositeOperation = "lighter"; sprite(ctx, glow("g_door", [255, 200, 120]), 0, -60 * s, 220 * s, doorGlow * 0.8); }
  ctx.restore();
}
function minaretTop(x, y, s) { return [x + 330 * s, y - 760 * s]; }

// ------------------------------------------------------------------ A. the call (0 – 24.6) — Push In toward the door
function sceneA(ctx, t) {
  const z = 1 + 0.16 * easeInOut(t / BA);
  ctx.save(); ctx.translate(DOOR.x, DOOR.y - 120); ctx.scale(z, z); ctx.translate(-DOOR.x, -(DOOR.y - 120));
  const day = smooth(4, 16, t);
  skyGrad(ctx, [[0, mix([34, 40, 84], [70, 110, 170], day)], [0.45, mix([150, 96, 120], [230, 170, 150], day)], [0.72, mix([255, 160, 100], [255, 205, 150], day)]], GROUND);
  const sunY = lerp(1060, 760, easeOut(t / 20));
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  sprite(ctx, glow("g_sunA", [255, 190, 120]), 250, sunY, 900, 0.6); sprite(ctx, glow("g_sunAc", [255, 245, 220], 0.2), 250, sunY, 110, 0.95);
  ctx.restore();
  clouds(ctx, T.cloudWarm, t, 18, 160, 900, 0.55);
  birds(ctx, t, 1);
  tint(T.skyline[0], mix([120, 80, 110], [150, 120, 140], day), 0.55, -260 - t * 3, GROUND - 560, 1600, 600, ctx);
  tint(T.skyline[1], mix([70, 44, 66], [96, 70, 90], day), 0.95, -180 - t * 6, GROUND - 420, 1500, 440, ctx);
  // the call: rings of light from the minaret
  const mx = minaretTop(DOOR.x, GROUND - 40, MS);
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  for (let k = 0; k < 40; k++) {
    const t0 = k < 6 ? -2 + k * 1.6 : 7.0 + (k - 6) * 0.9; if (t0 > BA) break;
    const u = (t - t0) / 3.4; if (u < 0 || u > 1) continue;
    const strong = t0 >= 7.0 ? 1 : 0.35, r = 30 + u * 1000;
    ctx.strokeStyle = `rgba(255,236,190,${(1 - u) * 0.5 * strong})`; ctx.lineWidth = 3 + 10 * (1 - u); ctx.beginPath(); ctx.arc(mx[0], mx[1], r, 0, Math.PI * 2); ctx.stroke();
  }
  sprite(ctx, glow("g_gold", GOLD), mx[0], mx[1], 60 + 60 * bump(7.7, 8.2, 10, t), 0.9);
  ctx.restore();
  drawMosque(ctx, DOOR.x, GROUND - 40, MS, mix([60, 36, 52], [84, 56, 70], day), [255, 214, 150], smooth(8.5, 10, t), smooth(12.8, 14, t));
  // ground
  const gg = ctx.createLinearGradient(0, GROUND - 40, 0, H + 200); gg.addColorStop(0, rgba(mix([70, 42, 50], [110, 78, 74], day))); gg.addColorStop(1, "#140c10");
  ctx.fillStyle = gg; ctx.fillRect(-200, GROUND - 42, W + 400, H);
  // «فَٱسۡعَوۡاْ»: lights flow along the streets to the door (doubled on the repetition)
  const flow = smooth(12.9, 14.2, t), flow2 = smooth(17.9, 19, t);
  if (flow > 0) {
    ctx.save(); ctx.globalCompositeOperation = "lighter"; const gp = glow("g_walk", [255, 220, 150]);
    const paths = [[[-160, 1960], [120, 1560]], [[160, 2000], [300, 1600]], [[520, 2100], [520, 1700]], [[900, 2000], [780, 1600]], [[1240, 1960], [960, 1560]], [[1260, 1500], [900, 1430]], [[-180, 1500], [180, 1430]]];
    paths.forEach(([p0, c], pi) => {
      const n = Math.floor(16 + 22 * flow2);
      for (let i = 0; i < n; i++) {
        const u = ((t - 12.9) * (0.16 + 0.05 * hash(i, 311 + pi)) + i / n) % 1, p = quadPt(p0, c, [DOOR.x, GROUND - 52], u);
        sprite(ctx, gp, p[0] + Math.sin(t * 3 + i) * 3, p[1], (3 + 7 * (1 - u)) * (1 + 0.3 * hash(i, pi)), flow * Math.min(1, u * 5) * (1 - smooth(0.85, 1, u)) * 0.9);
      }
    });
    ctx.restore();
  }
  // foreground market: lanterns go out and shutters come down on «وَذَرُواْ ٱلۡبَيۡعَ»
  for (let j = 0; j < 4; j++) {
    const x0 = -40 + j * 290, w = 250, top = 1590 + (j % 2) * 30, off = smooth(21.8 + j * 0.55, 22.3 + j * 0.55, t);
    ctx.fillStyle = "#1d1216"; ctx.fillRect(x0, top, w, H - top);
    ctx.fillStyle = j % 2 ? "#6b2430" : "#24504a";
    ctx.beginPath(); ctx.moveTo(x0 - 16, top + 10); ctx.lineTo(x0 + w + 16, top + 10); ctx.lineTo(x0 + w, top - 50); ctx.lineTo(x0, top - 50); ctx.fill();
    for (let k = 0; k < 6; k++) { ctx.fillStyle = "rgba(255,240,220,.18)"; ctx.fillRect(x0 + k * w / 6, top - 50, w / 12, 60); }
    ctx.fillStyle = "#3a2520"; ctx.fillRect(x0 + 14, top + 40, w - 28, (H - top - 40) * off);  // shutter
    for (let k = 0; k < 6 * off; k++) { ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.fillRect(x0 + 14, top + 40 + k * 40, w - 28, 3); }
    const la = (1 - off) * (0.85 + 0.15 * Math.sin(t * 8 + j * 2));
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    for (const lx of [x0 + 50, x0 + w - 50]) { sprite(ctx, glow("g_lantern", [255, 170, 80], 0.1), lx, top + 18, 80, la * 0.8); sprite(ctx, glow("g_lanc", [255, 240, 210], 0.3), lx, top + 18, 12, la); }
    ctx.restore();
  }
  ctx.restore();
}

// ------------------------------------------------------------------ B. inside the mosque (24.6 – 33.2) — Dolly Push
function archOutline(ctx, w, h) { ctx.moveTo(-w, 0); ctx.lineTo(-w, -h); ctx.quadraticCurveTo(-w, -h - w * 0.75, 0, -h - w * 1.05); ctx.quadraticCurveTo(w, -h - w * 0.75, w, -h); ctx.lineTo(w, 0); }
function sceneB(ctx, t) {
  const lt = t - BA, VX = W / 2, VY = 1000;
  skyGrad(ctx, [[0, [14, 22, 30]], [0.55, [26, 34, 40]], [1, [10, 12, 14]]]);
  // mihrab at the end, glowing on «تَعۡلَمُونَ»
  const mih = 0.35 + 0.65 * smooth(30.8, 32.6, t);
  ctx.save(); ctx.globalCompositeOperation = "lighter"; sprite(ctx, glow("g_mih", [255, 200, 120], 0.05), VX, VY - 40, 380, 0.55 * mih); ctx.restore();
  ctx.save(); ctx.translate(VX, VY + 20); ctx.beginPath(); archOutline(ctx, 46, 70); ctx.fillStyle = `rgba(255,214,150,${0.4 * mih})`; ctx.fill(); ctx.strokeStyle = rgba(GOLD, 0.9); ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
  // arches receding (continuous dolly)
  const speed = 0.42, N = 9;
  for (let k = N - 1; k >= 0; k--) {
    const z = k + 1 - ((lt * speed) % 1), s = 1 / (0.35 + z * 0.55); if (s > 3.2) continue;
    const fade = smooth(0, 0.6, z) * (1 - smooth(N - 2, N - 0.5, z));
    ctx.save(); ctx.translate(VX, VY + 560 * s * 0.55);
    // columns + arch fill (dark) with gold rim
    ctx.beginPath(); ctx.rect(-640 * s, -1400 * s, 1280 * s, 1400 * s); archOutline(ctx, 330 * s, 520 * s); ctx.fillStyle = `rgba(30,40,46,${0.96 * fade})`; ctx.fill("evenodd");
    ctx.beginPath(); archOutline(ctx, 330 * s, 520 * s); ctx.strokeStyle = `rgba(255,214,150,${0.75 * fade})`; ctx.lineWidth = Math.max(1, 3 * s); ctx.stroke();
    ctx.beginPath(); archOutline(ctx, 300 * s, 500 * s); ctx.strokeStyle = `rgba(255,214,150,${0.25 * fade})`; ctx.lineWidth = Math.max(1, 1.6 * s); ctx.stroke();
    // a chandelier hanging in every bay
    ctx.globalCompositeOperation = "lighter"; const cy = -1180 * s * 0.55 - 200 * s;
    ctx.strokeStyle = `rgba(255,214,150,${0.35 * fade})`; ctx.lineWidth = Math.max(1, s); ctx.beginPath(); ctx.moveTo(0, -1400 * s); ctx.lineTo(0, cy); ctx.stroke();
    sprite(ctx, glow("g_chand", [255, 200, 120], 0.1), 0, cy, 120 * s, 0.6 * fade * (0.9 + 0.1 * Math.sin(t * 3 + k)));
    for (let q = 0; q < 8; q++) { const a = q / 8 * Math.PI * 2 + t * 0.3; sprite(ctx, glow("g_lanc", [255, 240, 210], 0.3), Math.cos(a) * 46 * s, cy + Math.sin(a) * 12 * s, 7 * s, fade); }
    ctx.restore();
  }
  // carpet rows (saff lines) on the floor
  ctx.save(); const fy = VY + 60;
  const fg = ctx.createLinearGradient(0, fy, 0, H); fg.addColorStop(0, "#3c1418"); fg.addColorStop(1, "#5a1c22"); ctx.fillStyle = fg; ctx.globalAlpha = 0.85; ctx.fillRect(0, fy, W, H - fy);
  ctx.globalAlpha = 1; ctx.strokeStyle = "rgba(255,214,150,.35)"; ctx.lineWidth = 2;
  for (let k = 0; k < 18; k++) { const z = k + 1 - ((lt * speed * 1.6) % 1), y = fy + 900 / (z * 0.8 + 0.2) - 60; if (y > fy && y < H) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); } }
  ctx.restore();
  // light from the windows on «خَيۡرٞ لَّكُمۡ»
  const ray = 0.25 + 0.75 * smooth(25.8, 27.2, t);
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  for (let k = 0; k < 4; k++) {
    const x = 80 + k * 70 + Math.sin(t * 0.3 + k) * 10, g = ctx.createLinearGradient(x, 200, x + 700, 1500);
    g.addColorStop(0, `rgba(255,230,180,${0.16 * ray})`); g.addColorStop(1, "rgba(255,230,180,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, 180); ctx.lineTo(x + 70, 180); ctx.lineTo(x + 900, 1700); ctx.lineTo(x + 620, 1700); ctx.fill();
  }
  const gd = glow("g_dust", [255, 230, 190]);
  for (let i = 0; i < 90; i++) { const x = (hash(i, 401) * W + Math.sin(t * 0.4 + i) * 30), y = (hash(i, 402) * H + t * 12) % H; sprite(ctx, gd, x, y, 3 + 4 * hash(i, 403), ray * 0.5 * (0.5 + 0.5 * Math.sin(t + i))); }
  ctx.restore();
}

// ------------------------------------------------------------------ C. spread in the land (33.2 – 52.2) — Pull Out
const HOR = 1330;
function wheat(ctx, t, grow, sun) {
  for (let i = 0; i < 420; i++) {
    const a = Math.pow(hash(i, 501), 1.3), y = HOR + 40 + (H - HOR) * a * a, s = lerp(0.25, 1.6, a), x = hash(i, 502) * (W + 160) - 80;
    const g = easeOut((grow - (1 - a) * 0.35 - hash(i, 503) * 0.3) / 0.6); if (g <= 0) continue;
    const h = (110 + 90 * hash(i, 504)) * s * g, bend = Math.sin(t * 1.4 + x * 0.008 + i) * 14 * s + 10 * s;
    ctx.strokeStyle = rgba(mix([120, 96, 40], [230, 190, 90], sun * a), 0.95); ctx.lineWidth = 2 * s;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + bend * 0.3, y - h * 0.6, x + bend, y - h); ctx.stroke();
    ctx.fillStyle = rgba(mix([170, 130, 50], [255, 215, 120], sun), 1);
    ctx.save(); ctx.translate(x + bend, y - h); ctx.rotate(bend / (h + 1)); ctx.beginPath(); ctx.ellipse(0, -12 * s, 5 * s, 16 * s, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
}
function sceneC(ctx, t) {
  const z = lerp(1.3, 1.0, easeInOut((t - BB) / 7.5));
  ctx.save(); ctx.translate(W / 2, HOR - 60); ctx.scale(z, z); ctx.translate(-W / 2, -(HOR - 60));
  const sun = smooth(47.8, 50.5, t);
  skyGrad(ctx, [[0, mix([70, 120, 180], [90, 140, 200], sun)], [0.5, [200, 190, 180]], [0.62, mix([250, 200, 150], [255, 214, 150], sun)]], HOR);
  clouds(ctx, T.cloudWarm, t, 14, 200, 800, 0.4);
  birds(ctx, t + 40, 0.7);
  tint(T.skyline[0], [150, 130, 150], 0.35, -300, HOR - 320, 1600, 340, ctx);
  drawMosque(ctx, W / 2, HOR + 4, 0.24, [96, 74, 92], [255, 220, 160], smooth(33.4, 34.6, t), smooth(33.4, 35.5, t) * (1 - 0.6 * smooth(40, 44, t)));
  // land
  const lg = ctx.createLinearGradient(0, HOR, 0, H); lg.addColorStop(0, "#8a7a5a"); lg.addColorStop(0.4, "#5d6a3a"); lg.addColorStop(1, "#2a3018");
  ctx.fillStyle = lg; ctx.fillRect(-200, HOR, W + 400, H);
  // «فَٱنتَشِرُواْ فِي ٱلۡأَرۡضِ»: lights pour out of the mosque and spread across the land
  const spread = smooth(36.1, 37.2, t) * (1 - 0.5 * smooth(44, 47, t));
  if (spread > 0) {
    ctx.save(); ctx.globalCompositeOperation = "lighter"; const gp = glow("g_walk", [255, 220, 150]);
    for (let r = 0; r < 26; r++) {
      const ex = -300 + r * (W + 600) / 25, ey = H + 80, c = [W / 2 + (ex - W / 2) * 0.25, HOR + 140];
      for (let i = 0; i < 10; i++) {
        const u = ((t - 36.1) * (0.14 + 0.06 * hash(r, 521)) + i / 10 + hash(r, 522)) % 1, p = quadPt([W / 2, HOR - 6], c, [ex, ey], u);
        sprite(ctx, gp, p[0], p[1], 2 + 12 * u * u, spread * Math.min(1, u * 8) * 0.85);
      }
    }
    ctx.restore();
  }
  // wheat grows on «وَٱبۡتَغُواْ مِن فَضۡلِ ٱللَّهِ», bounty falls as light
  wheat(ctx, t, smooth(39.3, 43.8, t), sun);
  const bounty = smooth(42.2, 43.6, t) * (1 - 0.4 * smooth(45, 47, t));
  if (bounty > 0) { ctx.save(); ctx.globalCompositeOperation = "lighter"; const gb = glow("g_bounty", [255, 214, 130]); for (let i = 0; i < 160; i++) { const y = ((hash(i, 531) * H + (t - 42) * (90 + 120 * hash(i, 532))) % H), x = hash(i, 533) * W + Math.sin(t + i) * 18; sprite(ctx, gb, x, y, 4 + 7 * hash(i, 534), bounty * 0.7); } ctx.restore(); }
  // «لَّعَلَّكُمۡ تُفۡلِحُونَ»: the sun of success rises with rays
  if (sun > 0) {
    ctx.save(); ctx.globalCompositeOperation = "lighter"; const sy = lerp(HOR + 60, HOR - 70, sun);
    sprite(ctx, glow("g_sunA", [255, 190, 120]), W / 2, sy, 900, 0.45 * sun); sprite(ctx, glow("g_sunAc", [255, 245, 220], 0.2), W / 2, sy, 100, 0.7 * sun);
    for (let k = 0; k < 18; k++) { const an = -Math.PI / 2 + (k - 8.5) * 0.16 + Math.sin(t * 0.3 + k) * 0.02, g = ctx.createRadialGradient(W / 2, sy, 30, W / 2, sy, 1700); g.addColorStop(0, `rgba(255,225,170,${0.12 * sun})`); g.addColorStop(1, "rgba(255,225,170,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(W / 2, sy); ctx.arc(W / 2, sy, 1700, an - 0.04, an + 0.04); ctx.fill(); }
    ctx.restore();
  }
  ctx.restore();
  // «وَٱذۡكُرُواْ ٱللَّهَ كَثِيرٗا»: a misbaha of 33 beads lights bead by bead (screen space, above the text)
  const ma = smooth(45.0, 45.6, t) * (1 - smooth(49.6, 51.2, t));
  if (ma > 0) {
    ctx.save(); const cx = W / 2, cy = 700, R = 250, rot = (t - 45) * 0.12;
    ctx.globalAlpha = ma; ctx.strokeStyle = "rgba(255,230,180,.35)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
    ctx.globalCompositeOperation = "lighter";
    for (let k = 0; k < 33; k++) {
      const a = rot + Math.PI / 2 - k / 33 * Math.PI * 2 + 0.09, x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R;
      const on = smooth(45.3 + k * 0.08, 45.45 + k * 0.08, t), pop = bump(45.3 + k * 0.08, 45.45 + k * 0.08, 45.9 + k * 0.08, t);
      ctx.globalAlpha = ma; ctx.fillStyle = on > 0.5 ? "rgba(255,220,150,1)" : "rgba(200,170,130,.55)"; ctx.beginPath(); ctx.arc(x, y, 11 + 4 * pop, 0, Math.PI * 2); ctx.fill();
      sprite(ctx, glow("g_bead", [255, 200, 120]), x, y, 34 + 20 * pop, ma * on * 0.8);
    }
    // tassel
    ctx.globalAlpha = ma; ctx.strokeStyle = "rgba(255,214,150,.8)"; ctx.lineWidth = 2;
    const bx = cx + Math.cos(rot + Math.PI / 2) * R, by = cy + Math.sin(rot + Math.PI / 2) * R;
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx, by + 50); ctx.stroke(); sprite(ctx, glow("g_gold", GOLD), bx, by + 54, 24, ma);
    ctx.restore();
  }
}

// ------------------------------------------------------------------ D. the distraction (52.2 – 65.2) — Slow Push In on the minbar
function minbar(ctx, s, a) {
  ctx.save(); ctx.scale(s, s); ctx.globalAlpha = a;
  ctx.fillStyle = "#2a1a14"; ctx.strokeStyle = rgba(GOLD, 0.85); ctx.lineWidth = 2.4;
  // staircase rising to the left, canopy at the top
  ctx.beginPath(); ctx.moveTo(220, 0); ctx.lineTo(220, -40);
  for (let k = 0; k < 7; k++) { ctx.lineTo(220 - (k + 1) * 50, -40 - k * 46); ctx.lineTo(220 - (k + 1) * 50, -86 - k * 46); }
  ctx.lineTo(-180, -360); ctx.lineTo(-180, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(220, -120); ctx.lineTo(-150, -470); ctx.stroke();                 // rail
  ctx.beginPath(); ctx.rect(-200, -560, 90, 200); ctx.fill(); ctx.stroke();                   // seat posts
  ctx.beginPath(); ctx.moveTo(-210, -560); ctx.quadraticCurveTo(-155, -660, -155, -700); ctx.quadraticCurveTo(-155, -660, -100, -560); ctx.closePath(); ctx.fill(); ctx.stroke(); // canopy
  ctx.beginPath(); ctx.moveTo(200, -40); ctx.lineTo(200, -160); ctx.quadraticCurveTo(200, -230, 150, -250); ctx.quadraticCurveTo(100, -230, 100, -160); ctx.lineTo(100, -40); ctx.stroke(); // gate arch
  ctx.restore();
}
function bokeh(ctx, t, a, shrink = 0) {
  if (a <= 0) return; ctx.save(); ctx.globalCompositeOperation = "lighter";
  const cols = [[255, 60, 160], [60, 200, 255], [255, 210, 60], [140, 90, 255]];
  for (let i = 0; i < 70; i++) {
    const side = i % 2 ? 1 : -1, x = W / 2 + side * (300 + hash(i, 601) * 340), y = 300 + hash(i, 602) * 1300;
    const blink = 0.45 + 0.55 * Math.abs(Math.sin(t * (2 + 4 * hash(i, 603)) + i)), c = cols[i % 4];
    sprite(ctx, glow("g_bk" + (i % 4), c), x, y, (30 + 50 * hash(i, 604)) * (1 - 0.9 * shrink), a * blink * 0.55);
  }
  ctx.restore();
}
function sceneD(ctx, t) {
  const z = 1 + 0.12 * easeInOut((t - BC) / (BD - BC));
  ctx.save(); ctx.translate(W / 2, 1500); ctx.scale(z, z); ctx.translate(-W / 2, -1500);
  skyGrad(ctx, [[0, [8, 8, 22]], [0.6, [22, 16, 36]], [1, [6, 6, 10]]]);
  clouds(ctx, T.cloudNight, t, 10, 120, 900, 0.6);
  const flash = smooth(52.3, 53.6, t), left = smooth(60.4, 62.2, t);
  bokeh(ctx, t, flash * (1 - 0.65 * left));
  // «ٱنفَضُّوٓاْ إِلَيۡهَا»: lights rush away from the centre toward the glitter
  const rush = smooth(56.2, 56.8, t) * (1 - smooth(59.6, 60.8, t));
  if (rush > 0) {
    ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.lineCap = "round";
    for (let i = 0; i < 140; i++) {
      const side = i % 2 ? 1 : -1, per = 1.1 + hash(i, 611), u = ((t + hash(i, 612) * per) % per) / per;
      const y = 900 + (hash(i, 613) - 0.5) * 900, x0 = W / 2 + side * u * 700, x1 = x0 - side * 70 * u;
      ctx.strokeStyle = `rgba(255,225,170,${rush * (1 - u) * 0.8})`; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x1, y); ctx.lineTo(x0, y); ctx.stroke();
    }
    ctx.restore();
  }
  // floor
  ctx.fillStyle = "#0d0a10"; ctx.fillRect(-200, 1740, W + 400, H);
  // «وَتَرَكُوكَ قَآئِمٗا»: the minbar left standing in a column of light
  const mA = 0.35 + 0.65 * left;
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  const cg = ctx.createLinearGradient(W / 2 - 260, 0, W / 2 + 260, 0); cg.addColorStop(0, "rgba(255,220,160,0)"); cg.addColorStop(0.5, `rgba(255,230,180,${0.32 * mA})`); cg.addColorStop(1, "rgba(255,220,160,0)");
  ctx.fillStyle = cg; ctx.fillRect(W / 2 - 260, 0, 520, 1750);
  sprite(ctx, glow("g_mih", [255, 200, 120], 0.05), W / 2, 1740, 420, 0.5 * mA);
  ctx.restore();
  ctx.save(); ctx.translate(W / 2 + 10, 1745); minbar(ctx, 0.66, 1); ctx.restore();
  // dust in the beam
  ctx.save(); ctx.globalCompositeOperation = "lighter"; const gd = glow("g_dust", [255, 230, 190]);
  for (let i = 0; i < 60; i++) { const x = W / 2 + (hash(i, 621) - 0.5) * 420, y = (hash(i, 622) * 1740 + t * 15) % 1740; sprite(ctx, gd, x, y, 3 + 4 * hash(i, 623), mA * 0.6); }
  ctx.restore();
  ctx.restore();
}

// ------------------------------------------------------------------ E. the best of providers (65.2 – end) — Crane Up
function palm(ctx, x, y, h, lean, t, col) {
  ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineCap = "round";
  const tx = x + lean, ty = y - h;
  ctx.lineWidth = h * 0.045; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + lean * 0.15, y - h * 0.55, tx, ty); ctx.stroke();
  for (let k = 0; k < 11; k++) {
    const a = Math.PI + k / 10 * Math.PI + Math.sin(t * 0.8 + k * 1.3 + x) * 0.04, L = h * (0.5 + 0.12 * Math.sin(k * 2.1));
    const side = Math.cos(a), droop = L * (0.35 + 0.25 * Math.abs(side));
    const ex = tx + side * L, ey = ty + Math.sin(a) * L * 0.45 + droop, cx = tx + side * L * 0.55, cy = ty + Math.sin(a) * L * 0.5 - L * 0.12, w = L * 0.09;
    ctx.beginPath(); ctx.moveTo(tx, ty); ctx.quadraticCurveTo(cx, cy - w, ex, ey); ctx.quadraticCurveTo(cx, cy + w, tx, ty + 4); ctx.fill();
  }
  ctx.beginPath(); ctx.arc(tx, ty + h * 0.03, h * 0.04, 0, Math.PI * 2); ctx.fill();
}
function sceneE(ctx, t) {
  const crane = easeInOut((t - BD) / (TL.duration - BD));
  ctx.save(); ctx.translate(0, 160 * crane);
  const dawn = smooth(73.5, 79, t), heaven = smooth(65.3, 67.2, t);
  skyGrad(ctx, [[0, mix([10, 10, 26], [60, 90, 150], dawn)], [0.5, mix([30, 24, 48], [170, 110, 120], dawn)], [0.75, mix([20, 16, 24], [230, 150, 110], dawn)]], 1600);
  clouds(ctx, T.cloudNight, t, 10, 0, 900, 0.6 * (1 - dawn));
  clouds(ctx, T.cloudWarm, t, 12, 60, 900, 0.5 * dawn);
  // «قُلۡ مَا عِندَ ٱللَّهِ خَيۡرٞ»: a great light from above; the glitter shrinks and fades
  const shrink = smooth(70.9, 74.6, t);
  bokeh(ctx, t, (1 - heaven * 0.3) * (1 - smooth(73.5, 75.2, t)) * 0.8, shrink);
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  for (let q = 0; q < 7; q++) { const sp = 1 - q * 0.12, hg = ctx.createLinearGradient(0, -200, 0, 1400); hg.addColorStop(0, `rgba(255,240,205,${0.11 * heaven})`); hg.addColorStop(1, "rgba(255,240,205,0)");
    ctx.fillStyle = hg; ctx.beginPath(); ctx.moveTo(W / 2 - 160 * sp, -200); ctx.lineTo(W / 2 + 160 * sp, -200); ctx.lineTo(W / 2 + 760 * sp, 1500); ctx.lineTo(W / 2 - 760 * sp, 1500); ctx.fill(); }
  sprite(ctx, glow("g_core", [255, 236, 200], 0.1), W / 2, -60, 520 + 60 * envAt(t), heaven);
  ctx.restore();
  // horizon sun on «خَيۡرُ ٱلرَّـٰزِقِينَ»
  if (dawn > 0) { ctx.save(); ctx.globalCompositeOperation = "lighter"; sprite(ctx, glow("g_sunA", [255, 190, 120]), W / 2, 1660 - 80 * dawn, 620, 0.22 * dawn); sprite(ctx, glow("g_sunAc", [255, 245, 220], 0.2), W / 2, 1640 - 100 * dawn, 110, 0.8 * dawn); ctx.restore(); }
  // palm grove rises into view
  const grove = smooth(74.8, 77.5, t);
  const pc = rgba(mix([10, 8, 12], [40, 26, 26], dawn));
  for (let i = 0; i < 6; i++) { const x = 60 + i * 190 + 50 * hash(i, 701), hh = (250 + 130 * hash(i, 702)) * (0.75 + 0.25 * grove), y = 1740 + 30 * hash(i, 703) + (1 - grove) * 420; palm(ctx, x, y, hh, (hash(i, 704) - 0.5) * 90, t, pc); }
  ctx.fillStyle = pc; ctx.beginPath(); ctx.moveTo(-100, H); for (let x = -100; x <= W + 100; x += 40) ctx.lineTo(x, 1735 + 18 * Math.sin(x * 0.006)); ctx.lineTo(W + 100, H); ctx.fill();
  // golden provision falling like rain
  const rain = smooth(75.4, 77, t);
  if (rain > 0) { ctx.save(); ctx.globalCompositeOperation = "lighter"; const gb = glow("g_bounty", [255, 214, 130]); for (let i = 0; i < 260; i++) { const sp = 120 + 160 * hash(i, 711), y = ((hash(i, 712) * (H + 200) + (t - 75) * sp) % (H + 200)) - 200 - 160 * crane, x = hash(i, 713) * W; sprite(ctx, gb, x, y, 3 + 7 * hash(i, 714), rain * 0.8 * (0.4 + 0.6 * Math.sin(t * 2.5 + i) ** 2)); } ctx.restore(); }
  ctx.restore();
  // last 0.6 s dissolve back to the opening frame -> seamless loop
  const loop = smooth(TL.duration - 0.6, TL.duration, t);
  if (loop > 0) { const o = T.off.getContext("2d"); o.setTransform(1, 0, 0, 1, 0, 0); o.globalAlpha = 1; o.globalCompositeOperation = "source-over"; o.clearRect(0, 0, W, H); sceneA(o, 0); ctx.save(); ctx.globalAlpha = loop; ctx.drawImage(T.off, 0, 0); ctx.restore(); }
}

// ------------------------------------------------------------------ compositor
// [start, end, scene, transition focus x, y, zoom-through strength]
const SCENES = [[0, BA, sceneA, DOOR.x, DOOR.y - 60, 1.6], [BA, BB, sceneB, W / 2, 1000, 0.2], [BB, BC, sceneC, W / 2, HOR, 0.2], [BC, BD, sceneD, W / 2, 1100, 0.2], [BD, 1e9, sceneE, W / 2, 900, 0]];
function drawScenes(ctx, t) {
  const TR = 0.55;
  let idx = SCENES.findIndex(s => t >= s[0] && t < s[1]); if (idx < 0) idx = SCENES.length - 1;
  let A = SCENES[idx], Bs = null;
  if (SCENES[idx + 1] && t > SCENES[idx + 1][0] - TR) Bs = SCENES[idx + 1];
  else if (idx > 0 && t < A[0] + TR) { Bs = A; A = SCENES[idx - 1]; }
  if (!Bs) { A[2](ctx, t); return; }
  const bnd = Bs[0], k = smooth(bnd - TR, bnd + TR, t);
  // zoom through the outgoing scene's focus point (the mosque door for A->B)
  ctx.save(); const zA = 1 + A[5] * k * k; ctx.translate(A[3], A[4]); ctx.scale(zA, zA); ctx.translate(-A[3], -A[4]); A[2](ctx, t); ctx.restore();
  const o = T.off.getContext("2d"); o.setTransform(1, 0, 0, 1, 0, 0); o.globalAlpha = 1; o.globalCompositeOperation = "source-over"; o.clearRect(0, 0, W, H);
  o.save(); const zB = 1.1 - 0.1 * k; o.translate(W / 2, H * 0.5); o.scale(zB, zB); o.translate(-W / 2, -H * 0.5); Bs[2](o, t); o.restore();
  ctx.save(); ctx.globalAlpha = k; ctx.drawImage(T.off, 0, 0); ctx.restore();
  ctx.save(); ctx.globalCompositeOperation = "lighter"; sprite(ctx, glow("g_leak", [255, 214, 160]), A[3], A[4], 1400, 0.4 * bump(bnd - TR, bnd, bnd + TR, t)); ctx.restore();
}
