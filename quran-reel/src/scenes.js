// Four cinematic scenes, each following the meaning of the verses it carries.
// earth  (41:39)    dead, cracked earth -> storm -> rain -> it quivers -> life & sunrise
// cosmos (41:40)    nothing hidden: light sweeps the void; the Fire vs. coming in safety; the vast sky
// book   (41:41-42) the mighty Book: an open book of light under a mihrab arch draws itself, falsehood is repelled, revelation descends
// path   (41:43)    one message carried by every messenger: a trail of lights across the desert; mercy, then warning
"use strict";
const T = {};       // textures
const B1 = 31.70, B2 = 64.22, B3 = 90.40;   // scene boundaries (silent gaps between ayahs)
const HORIZON = 1180;

function initScenes() {
  // clouds
  const cw = 420, ch = 260, cf = fbmField(cw, ch, 11, 1 / 70, 6), cf2 = fbmField(cw, ch, 23, 1 / 55, 6);
  const cloud = (f, col, k) => fieldToCanvas(f, cw, ch, (v, x, y) => { const a = smooth(0.42, 0.78, v) * smooth(0, 0.25, y / ch) * smooth(0, 0.25, 1 - y / ch); return [col[0] * (0.7 + 0.5 * v), col[1] * (0.7 + 0.5 * v), col[2] * (0.7 + 0.5 * v), a * 255 * k]; });
  T.cloudDark = cloud(cf, [52, 62, 86], 1); T.cloudDark2 = cloud(cf2, [36, 44, 64], 1);
  T.cloudLit = cloud(cf, [190, 210, 255], 1); T.cloudWarm = cloud(cf2, [255, 168, 120], 0.8);
  T.cloudRed = cloud(cf, [120, 28, 30], 1);
  // nebula
  const nf = fbmField(300, 520, 7, 1 / 60, 6), nf2 = fbmField(300, 520, 9, 1 / 45, 6);
  T.nebA = fieldToCanvas(nf, 300, 520, v => { const a = smooth(0.45, 0.85, v); return [120, 60, 190, a * 200]; });
  T.nebB = fieldToCanvas(nf2, 300, 520, v => { const a = smooth(0.5, 0.88, v); return [40, 150, 180, a * 170]; });
  // cracked dry earth (Voronoi)
  const ew = 1080, eh = 700, R = rng(5), pts = [];
  for (let i = 0; i < 300; i++) pts.push([R() * ew, R() * eh]);
  const ef = fbmField(ew, eh, 3, 1 / 55, 5);
  const earth = (dry) => fieldToCanvas(ef, ew, eh, (v, x, y) => {
    let d1 = 1e9, d2 = 1e9;
    for (const p of pts) { let dx = Math.abs(x - p[0]); dx = Math.min(dx, ew - dx); const d = dx * dx + (y - p[1]) ** 2; if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; }
    const edge = Math.sqrt(d2) - Math.sqrt(d1), crack = 1 - smooth(0.6, 3.6, edge), lip = 1 - smooth(3.6, 8, edge);
    const base = dry ? [118 + 40 * v, 86 + 28 * v, 58 + 18 * v] : [40 + 30 * v, 72 + 40 * v, 30 + 16 * v];
    const k = 1 - 0.85 * crack + 0.12 * lip * (1 - crack);
    return [base[0] * k, base[1] * k, base[2] * k, 255];
  });
  T.earthDry = earth(true); T.earthGreen = earth(false);
  // grass blades sorted far -> near
  T.blades = [];
  for (let i = 0; i < 1700; i++) {
    const a = Math.pow(hash(i, 1), 1.6);                 // depth fraction (0 horizon .. 1 near)
    T.blades.push({ a, x: hash(i, 2) * (W + 200) - 100, h: (40 + hash(i, 3) * 90), hue: hash(i, 4), ph: hash(i, 5) * 6.28, flower: hash(i, 6) < 0.1, fc: hash(i, 7) });
  }
  T.blades.sort((p, q) => p.a - q.a);
  // galaxy
  T.gal = [];
  for (let i = 0; i < 2600; i++) {
    const arm = i % 2, r = Math.pow(hash(i, 11), 0.65) * 560, sp = (hash(i, 12) - 0.5) * (0.5 + r / 500);
    T.gal.push({ r, ang: r * 0.0105 + arm * Math.PI + sp, s: 0.8 + hash(i, 13) * 1.8, c: hash(i, 14) });
  }
  // stars
  T.stars = [];
  for (let i = 0; i < 1100; i++) T.stars.push({ x: hash(i, 21) * W, y: hash(i, 22) * H, s: Math.pow(hash(i, 23), 3) * 2.6 + 0.4, ph: hash(i, 24) * 6.28, c: hash(i, 25) });
  T.off = mkCanvas(W, H);
}

// ---------------------------------------------------------------- shared pieces
function sky(ctx, top, hor, y0 = HORIZON) {
  const g = ctx.createLinearGradient(0, 0, 0, y0); g.addColorStop(0, rgba(top)); g.addColorStop(1, rgba(hor));
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, y0 + 2);
}
function clouds(ctx, img, t, speed, y, h, a, comp = "source-over", scale = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.globalCompositeOperation = comp;
  const w = 2000 * scale, x = -((t * speed) % w);
  // tiles alternate mirrored so the seams match exactly
  for (let k = -1; k < 3; k++) {
    const tile = Math.floor((t * speed) / w) + k, px = x + k * w;
    if (tile % 2 === 0) ctx.drawImage(img, px, y, w, h);
    else { ctx.save(); ctx.translate(px + w, y); ctx.scale(-1, 1); ctx.drawImage(img, 0, 0, w, h); ctx.restore(); }
  }
  ctx.restore();
}
function boltPath(seed, x0, y0, y1) {
  const R = rng(seed), pts = [[x0, y0]]; let x = x0;
  for (let y = y0; y < y1; y += 22 + R() * 26) { x += (R() - 0.5) * 70; pts.push([x, y]); }
  return pts;
}
function drawBolt(ctx, pts, a, col = [205, 220, 255]) {
  if (a <= 0) return; ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.lineJoin = "round";
  for (const [lw, al] of [[34, 0.06], [14, 0.18], [4, 0.9]]) {
    ctx.strokeStyle = rgba(col, al * a); ctx.lineWidth = lw; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
  }
  ctx.restore();
}
function flashEnv(t, t0, d) { if (t < t0 || t > t0 + d) return 0; const u = (t - t0) / d; return Math.exp(-u * 4) * (0.65 + 0.35 * Math.sin(u * 40)); }

function starField(ctx, t, a, zoom = 1, rot = 0, cx = W / 2, cy = H / 2) {
  if (a <= 0) return; ctx.save(); ctx.globalCompositeOperation = "lighter";
  const cr = Math.cos(rot), sr = Math.sin(rot), sp = glow("g_star", [200, 220, 255]);
  for (const s of T.stars) {
    let x = (s.x - cx) * zoom, y = (s.y - cy) * zoom; const X = cx + x * cr - y * sr, Y = cy + x * sr + y * cr;
    if (X < -10 || X > W + 10 || Y < -10 || Y > H + 10) continue;
    const tw = 0.55 + 0.45 * Math.sin(t * (1.5 + s.c * 2) + s.ph);
    ctx.globalAlpha = a * tw * 0.9; ctx.fillStyle = s.c > 0.8 ? "#ffe2b8" : s.c > 0.5 ? "#dfe8ff" : "#ffffff";
    ctx.fillRect(X, Y, s.s, s.s);
    if (s.s > 2.2) sprite(ctx, sp, X, Y, s.s * 5, a * tw * 0.5);
  }
  ctx.restore();
}

// ---------------------------------------------------------------- 1. EARTH  (0 – 31.7)
function sceneEarth(ctx, t) {
  const dawn = smooth(17.5, 29, t), rain = t < 10.6 ? 0.35 : lerp(0.35, 1, smooth(10.6, 11.6, t)) * (1 - smooth(16.6, 19.5, t));
  const wet = smooth(11, 15, t) * (1 - 0.7 * smooth(20, 28, t)), green = smooth(16.3, 25, t);
  const flashes = [[0.0, 0.5, 300, 1], [0.62, 0.38, 790, 2], [3.1, 0.3, 160, 3], [9.0, 0.45, 680, 4], [12.4, 0.35, 260, 5], [15.02, 0.5, 540, 6]];
  let fl = 0; for (const f of flashes) fl = Math.max(fl, flashEnv(t, f[0], f[1]));
  fl *= 1 - dawn;
  // camera: slow push-in + quake on "ٱهۡتَزَّتۡ"
  const q = t > 15.0 ? Math.exp(-(t - 15.0) * 2.2) * smooth(15.0, 15.12, t) : 0;
  const z = 1.0 + 0.06 * smooth(0, 15, t) + 0.05 * smooth(17, 31.7, t);
  const camY = -70 * smooth(0, 14, t) + 150 * easeInOut((t - 19) / 9);   // look down at the dead earth, then tilt up to the sunrise
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2 + Math.sin(t * 71) * 16 * q, -H / 2 + camY + Math.cos(t * 63) * 12 * q);

  const swell = 26 * smooth(16.2, 19, t);
  const hy = HORIZON - swell;
  sky(ctx, mix(mix([16, 24, 44], [30, 52, 98], dawn), [120, 140, 190], fl * 0.5), mix(mix([40, 46, 62], [255, 172, 108], dawn), [190, 200, 240], fl * 0.4), hy + 4);
  // sun
  const sunY = lerp(hy + 60, hy - 300, easeInOut((t - 19) / 11)), sunA = smooth(18.5, 22, t);
  if (sunA > 0) {
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    sprite(ctx, glow("g_sun", [255, 196, 120]), 700, sunY, 900, 0.55 * sunA);
    sprite(ctx, glow("g_sunc", [255, 240, 200], 0.18), 700, sunY, 150, sunA);
    // god rays
    const life = bump(21.5, 23.3, 31.6, t) * 0.7 + 0.3 * smooth(22, 26, t);
    for (let k = 0; k < 16; k++) {
      const an = -Math.PI / 2 + (k - 7.5) * 0.17 + Math.sin(t * 0.2 + k) * 0.03;
      const len = 1900, wd = 0.05 + 0.03 * hash(k, 31);
      const g = ctx.createRadialGradient(700, sunY, 40, 700, sunY, len);
      g.addColorStop(0, `rgba(255,220,160,${0.22 * life * sunA})`); g.addColorStop(1, "rgba(255,220,160,0)");
      ctx.fillStyle = g; ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 0.7 + k * 1.7);
      ctx.beginPath(); ctx.moveTo(700, sunY); ctx.arc(700, sunY, len, an - wd, an + wd); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
  // clouds: storm -> clearing, lit by lightning, warm at dawn
  const ca = 1 - 0.75 * smooth(18, 27, t);
  clouds(ctx, T.cloudDark2, t, 22, -120, 1300, ca);
  clouds(ctx, T.cloudDark, t, 40, 60, 1150, ca * 0.95);
  clouds(ctx, T.cloudLit, t, 40, 60, 1150, fl * 0.9, "lighter");
  clouds(ctx, T.cloudWarm, t, 30, 120, 1000, dawn * 0.55, "lighter");
  for (const f of flashes) { const e = flashEnv(t, f[0], f[1]); if (e > 0.05) drawBolt(ctx, boltPath(f[3] * 99, f[2], -40, hy - 120 - 200 * hash(f[3], 1)), e * (1 - dawn)); }

  // ground with strip perspective
  const gh = H - hy + 60, ew = T.earthDry.width, eh = T.earthDry.height, S = 260;
  for (let k = 0; k < S; k++) {
    const a0 = k / S, a1 = (k + 1) / S, y0 = hy + gh * a0 * a0, y1 = hy + gh * a1 * a1 + 1;
    const sw = ew * lerp(1, 0.42, a0), sx = (ew - sw) / 2, sy = eh * Math.sqrt(a0), sh = Math.max(1, eh * (Math.sqrt(a1) - Math.sqrt(a0)));
    ctx.drawImage(T.earthDry, sx, sy, sw, sh, -60, y0, W + 120, y1 - y0);
  }
  // life spreads outward from the centre of the field as a visible wave
  const waveR = Math.max(0, (t - 16.3) * 260);
  if (waveR > 0) {
    ctx.save(); ctx.beginPath(); ctx.ellipse(W / 2, hy + 330, waveR * 1.3, waveR * 0.55, 0, 0, Math.PI * 2); ctx.clip();
    for (let k = 0; k < S; k++) {
      const a0 = k / S, a1 = (k + 1) / S, y0 = hy + gh * a0 * a0, y1 = hy + gh * a1 * a1 + 1;
      const sw = ew * lerp(1, 0.42, a0), sx = (ew - sw) / 2, sy = eh * Math.sqrt(a0), sh = Math.max(1, eh * (Math.sqrt(a1) - Math.sqrt(a0)));
      ctx.drawImage(T.earthGreen, sx, sy, sw, sh, -60, y0, W + 120, y1 - y0);
    }
    ctx.restore();
    // glowing wave front
    ctx.save(); ctx.beginPath(); ctx.rect(-100, hy, W + 200, gh + 100); ctx.clip();
    ctx.globalCompositeOperation = "lighter"; const fa = 0.55 * (1 - smooth(20, 24, t));
    ctx.strokeStyle = `rgba(170,255,150,${fa})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(W / 2, hy + 330, waveR * 1.3, waveR * 0.55, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = `rgba(170,255,150,${fa * 0.3})`; ctx.lineWidth = 30; ctx.stroke(); ctx.restore();
  }
  // wetness + depth haze + lightning light on ground
  ctx.fillStyle = `rgba(8,12,26,${0.38 * (1 - dawn) + 0.3 * wet})`; ctx.fillRect(-60, hy, W + 120, gh);
  const haze = ctx.createLinearGradient(0, hy, 0, hy + 260);
  haze.addColorStop(0, rgba(mix([40, 46, 62], [255, 190, 130], dawn), 0.95)); haze.addColorStop(1, rgba(mix([40, 46, 62], [255, 190, 130], dawn), 0));
  ctx.fillStyle = haze; ctx.fillRect(-60, hy - 2, W + 120, 262);
  if (fl > 0) { ctx.fillStyle = `rgba(170,190,255,${0.22 * fl})`; ctx.fillRect(-60, hy, W + 120, gh); }

  // grass & flowers
  const sunLight = smooth(19, 27, t);
  for (let i = 0; i < T.blades.length; i++) {
    const b = T.blades[i], by = hy + gh * b.a * b.a, ed = Math.hypot((b.x - W / 2) / 1.3, (by - hy - 330) / 0.55);
    const t0 = 16.3 + ed / 260 + b.hue * 0.8;   // a blade sprouts when the wave reaches it
    const g = easeOut((t - t0) / 2.6); if (g <= 0) continue;
    const y = hy + gh * b.a * b.a, s = lerp(0.18, 1.5, b.a), h = b.h * s * g, w = 2.4 * s;
    const bend = Math.sin(t * 1.6 + b.x * 0.006 + b.ph) * h * 0.16 + h * 0.08;
    const col = mix(mix([22, 60, 26], [60, 130, 40], b.hue), [170, 200, 90], sunLight * 0.35 * b.hue);
    ctx.fillStyle = rgba(mix(col, [10, 20, 14], (1 - b.a) * 0.45));
    ctx.beginPath(); ctx.moveTo(b.x - w, y); ctx.quadraticCurveTo(b.x + bend * 0.4, y - h * 0.55, b.x + bend, y - h);
    ctx.quadraticCurveTo(b.x + bend * 0.4 + w * 0.3, y - h * 0.55, b.x + w, y); ctx.fill();
    if (b.flower && t > t0 + 2.2) {
      const fa = smooth(t0 + 2.2, t0 + 3.4, t), r = (3 + 4 * b.fc) * s * fa;
      ctx.fillStyle = b.fc > 0.66 ? "#fff3d6" : b.fc > 0.33 ? "#ffd36e" : "#f7b6c2";
      ctx.beginPath(); ctx.arc(b.x + bend, y - h, r, 0, Math.PI * 2); ctx.fill();
    }
  }
  // rain + splashes
  if (rain > 0.01) {
    ctx.save(); ctx.strokeStyle = `rgba(200,215,240,${0.32 * rain + 0.25 * fl})`; ctx.lineWidth = 1.6; ctx.beginPath();
    const N = Math.floor(950 * rain);
    for (let i = 0; i < N; i++) {
      const sp = 2300 + hash(i, 41) * 900, len = 34 + hash(i, 42) * 46, span = H + 300;
      const y = ((hash(i, 43) * span + t * sp) % span) - 150, x = hash(i, 44) * (W + 400) - 200 + y * 0.16;
      ctx.moveTo(x, y); ctx.lineTo(x + len * 0.16, y + len);
    }
    ctx.stroke();
    ctx.strokeStyle = `rgba(210,225,250,${0.5 * rain})`; ctx.lineWidth = 1.4;
    for (let j = 0; j < 90 * rain; j++) {
      const per = 0.45, ph = hash(j, 51) * per, c = Math.floor((t + ph) / per), u = ((t + ph) % per) / per;
      const a = 0.15 + 0.85 * hash(j * 31 + c, 52), y = hy + gh * a * a, x = hash(j * 17 + c, 53) * W, r = (6 + 22 * u) * lerp(0.3, 1.4, a);
      ctx.globalAlpha = 1 - u; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.28, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }
  // shock ripple on the quake
  if (q > 0.02) {
    ctx.save(); ctx.strokeStyle = `rgba(255,235,190,${0.5 * q})`; ctx.lineWidth = 3;
    for (let k = 0; k < 3; k++) { const r = (t - 15.0) * 900 - k * 120; if (r > 0) { ctx.beginPath(); ctx.ellipse(W / 2, hy + 300, r, r * 0.22, 0, 0, Math.PI * 2); ctx.stroke(); } }
    ctx.restore();
  }
  // life motes rising after "أَحۡيَاهَا"
  const ma = smooth(20.4, 23, t);
  if (ma > 0) {
    ctx.save(); ctx.globalCompositeOperation = "lighter"; const gm = glow("g_mote", [255, 226, 150]);
    for (let i = 0; i < 160; i++) {
      const sp = 40 + hash(i, 61) * 70, y = H - ((hash(i, 62) * H + (t - 20) * sp) % (H * 0.9)), x = hash(i, 63) * W + Math.sin(t * 0.8 + i) * 30;
      sprite(ctx, gm, x, y, 6 + 10 * hash(i, 64), ma * (0.3 + 0.5 * Math.sin(t * 2 + i) ** 2));
    }
    ctx.restore();
  }
  ctx.restore();
  // lightning screen flash
  if (fl > 0) { ctx.fillStyle = `rgba(200,215,255,${0.18 * fl})`; ctx.fillRect(0, 0, W, H); }
}

// ---------------------------------------------------------------- 2. COSMOS (31.7 – 64.2)
function sceneCosmos(ctx, t) {
  const lt = t - B1, z = 1 + 0.07 * smooth(B1, B2, t);
  const g = ctx.createRadialGradient(W / 2, 900, 0, W / 2, 900, 1300);
  g.addColorStop(0, "#0f1436"); g.addColorStop(1, "#020208"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // nebula
  ctx.save(); ctx.translate(W / 2, 900); ctx.rotate(lt * 0.01); ctx.scale(z, z); ctx.globalCompositeOperation = "lighter";
  ctx.globalAlpha = 0.55; ctx.drawImage(T.nebA, -900, -1500, 1800, 3100);
  ctx.globalAlpha = 0.45; ctx.rotate(-lt * 0.02); ctx.drawImage(T.nebB, -800, -1400, 1700, 2900); ctx.restore();
  starField(ctx, t, 1, z, lt * 0.004, W / 2, 900);
  // flight through the stars ("يُلۡحِدُونَ فِيٓ ءَايَٰتِنَا"): streaks rush past the camera
  const warp = smooth(B1 - 0.2, 33, t) * (1 - smooth(37.5, 39.5, t));
  if (warp > 0) {
    ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.lineCap = "round";
    for (let i = 0; i < 420; i++) {
      const ang = hash(i, 201) * Math.PI * 2, per = 1.6 + hash(i, 202) * 1.4, ph = ((t + hash(i, 203) * per) % per) / per;
      const r1 = 30 + Math.pow(ph, 2.4) * 1500, r0 = r1 * (1 - 0.22 * warp);
      const cx = W / 2, cy = 900, a = Math.min(1, ph * 2) * warp * 0.8;
      ctx.strokeStyle = hash(i, 204) > 0.7 ? `rgba(255,225,180,${a})` : `rgba(190,210,255,${a})`; ctx.lineWidth = 1 + 2.5 * ph;
      ctx.beginPath(); ctx.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0); ctx.lineTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1); ctx.stroke();
    }
    ctx.restore();
  }
  // "لَا يَخۡفَوۡنَ عَلَيۡنَآ": a wave of light reveals everything
  const rv = t - 38.45;
  if (rv > 0 && rv < 3) {
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    for (let k = 0; k < 2; k++) {
      const r = (rv - k * 0.35) * 950; if (r <= 0) continue; const a = (1 - rv / 3) * 0.5;
      const rg = ctx.createRadialGradient(W / 2, 900, Math.max(0, r - 80), W / 2, 900, r + 40);
      rg.addColorStop(0, "rgba(180,200,255,0)"); rg.addColorStop(0.7, `rgba(200,215,255,${a})`); rg.addColorStop(1, "rgba(200,215,255,0)");
      ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
    }
    ctx.restore();
  }
  // the Fire (below)
  const fire = smooth(42.6, 44.6, t) * (1 - smooth(47.2, 50.5, t));
  if (fire > 0) {
    ctx.save();
    const fg = ctx.createLinearGradient(0, H, 0, H - 1100);
    fg.addColorStop(0, `rgba(255,90,20,${0.75 * fire})`); fg.addColorStop(0.35, `rgba(170,30,10,${0.45 * fire})`); fg.addColorStop(1, "rgba(80,0,0,0)");
    ctx.fillStyle = fg; ctx.fillRect(0, H - 1100, W, 1100);
    ctx.globalCompositeOperation = "lighter"; const ge = glow("g_ember", [255, 120, 40]);
    const gf = glow("g_flame", [255, 110, 30], 0.05), gfy = glow("g_flamey", [255, 190, 80], 0.1);
    for (let i = 0; i < 46; i++) {                       // flame tongues licking upward
      const per = 0.9 + hash(i, 211) * 0.8, u = ((t + hash(i, 212) * per) % per) / per, x = (i / 45) * (W + 120) - 60 + Math.sin(t * 3 + i) * 20;
      const y = H + 60 - u * (520 + 380 * hash(i, 213)) * fire, r = (150 - 110 * u) * (0.7 + 0.5 * hash(i, 214));
      sprite(ctx, gf, x, y, r, fire * (1 - u) * 0.75); sprite(ctx, gfy, x, y + 20, r * 0.45, fire * (1 - u) * 0.6);
    }
    for (let i = 0; i < 380; i++) {
      const sp = 160 + hash(i, 71) * 320, span = 1300, y = H + 40 - ((hash(i, 72) * span + t * sp) % span);
      const x = hash(i, 73) * W + Math.sin(t * 2 + i * 0.7) * 40 * (1 - (H - y) / span);
      const life = 1 - (H - y) / span;
      sprite(ctx, ge, x, y, 5 + 9 * hash(i, 74), fire * life * 0.9);
    }
    ctx.restore();
  }
  // safety: calm light from above, aurora ribbons
  const safe = smooth(47.3, 50.5, t) * (1 - 0.6 * smooth(55.5, 59, t));
  if (safe > 0) {
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    const bg = ctx.createLinearGradient(0, 0, 0, 1400); bg.addColorStop(0, `rgba(255,236,190,${0.42 * safe})`); bg.addColorStop(1, "rgba(255,236,190,0)");
    ctx.fillStyle = bg; ctx.beginPath(); ctx.moveTo(W / 2 - 140, 0); ctx.lineTo(W / 2 + 140, 0); ctx.lineTo(W / 2 + 520, 1400); ctx.lineTo(W / 2 - 520, 1400); ctx.fill();
    for (let r = 0; r < 3; r++) {
      ctx.lineWidth = 60 - r * 14; ctx.strokeStyle = r === 1 ? `rgba(90,230,190,${0.12 * safe})` : `rgba(120,170,255,${0.1 * safe})`;
      ctx.beginPath();
      for (let x = -40; x <= W + 40; x += 20) { const y = 560 + r * 90 + Math.sin(x * 0.006 + t * 0.6 + r * 2) * 70 + Math.sin(x * 0.013 - t * 0.4) * 30; x === -40 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
      ctx.stroke();
    }
    const gm = glow("g_calm", [230, 240, 255]);
    for (let i = 0; i < 120; i++) { const y = ((hash(i, 81) * H + t * (20 + 30 * hash(i, 82))) % H), x = hash(i, 83) * W; sprite(ctx, gm, x, y, 5 + 6 * hash(i, 84), safe * 0.6 * (0.5 + 0.5 * Math.sin(t * 1.5 + i))); }
    ctx.restore();
  }
  // the vast galaxy: "ٱعۡمَلُواْ مَا شِئۡتُمۡ ... بَصِيرٌ"
  const ga = smooth(54.4, 58, t);
  if (ga > 0) {
    ctx.save(); ctx.translate(W / 2, 860); const gz = 0.8 + 0.35 * smooth(54.4, 64.2, t); ctx.scale(gz, gz * 0.62); ctx.rotate(-0.35);
    ctx.globalCompositeOperation = "lighter"; const rot = t * 0.09;
    const gs = glow("g_gal", [210, 220, 255]), gw = glow("g_galw", [255, 210, 150]);
    for (const p of T.gal) {
      const a = p.ang + rot * (1.2 - p.r / 900), x = Math.cos(a) * p.r, y = Math.sin(a) * p.r;
      sprite(ctx, p.c > 0.7 ? gw : gs, x, y, p.s * (2.2 + 2 * (1 - p.r / 560)), ga * (0.25 + 0.55 * (1 - p.r / 600)));
    }
    const pulse = bump(62.1, 62.6, 64.2, t);
    sprite(ctx, glow("g_core", [255, 236, 200], 0.1), 0, 0, 260 + 140 * pulse, ga * (0.85 + 0.15 * pulse));
    ctx.restore();
  }
}

// ---------------------------------------------------------------- 3. THE BOOK (64.2 – 90.4)
const RC = { x: W / 2, y: 720 }, RS = 0.8;
function circlePoly(r, n = 96) { const p = []; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2 - Math.PI / 2; p.push([Math.cos(a) * r, Math.sin(a) * r]); } return p; }
function polyLen(p) { let l = 0; for (let i = 1; i < p.length; i++) l += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return l; }
function quad(p0, c, p1, n = 24) { const o = []; for (let i = 0; i <= n; i++) { const u = i / n; o.push([(1 - u) ** 2 * p0[0] + 2 * (1 - u) * u * c[0] + u * u * p1[0], (1 - u) ** 2 * p0[1] + 2 * (1 - u) * u * c[1] + u * u * p1[1]]); } return o; }
// pointed (mihrab) arch, drawn from the bottom-left up to the apex and down to the bottom-right
function archPoly(w, base, spring, apex) {
  return [[-w, base], [-w, spring], ...quad([-w, spring], [-w, apex + (spring - apex) * 0.25], [0, apex]).slice(1),
          ...quad([0, apex], [w, apex + (spring - apex) * 0.25], [w, spring]).slice(1), [w, base]];
}
// one page of an open book (side = -1 left, +1 right)
function pagePoly(side) {
  return [[0, 70], ...quad([0, 70], [side * 150, 20], [side * 300, 50]).slice(1), [side * 300, -170],
          ...quad([side * 300, -170], [side * 150, -200], [0, -140]).slice(1), [0, 70]];
}
function pageLines(side) {
  const L = [];
  for (let k = 0; k < 6; k++) { const y = -120 + k * 30; L.push(quad([side * 30, y + 6], [side * 150, y - 22], [side * 265, y + 4], 16)); }
  return L;
}
let ROS = null;
function rosette() {   // the Book: circles of light, a mihrab arch and an open book (no star shapes)
  if (ROS) return ROS;
  const L = [];
  L.push({ p: circlePoly(470, 128), t0: 64.4, d: 2.2 });
  L.push({ p: circlePoly(430, 128), t0: 64.9, d: 2.2 });
  L.push({ p: archPoly(300, 330, -40, -400), t0: 65.8, d: 2.8 });
  L.push({ p: archPoly(255, 330, -30, -340), t0: 66.6, d: 2.6 });
  L.push({ p: pagePoly(1), t0: 68.0, d: 1.8 });
  L.push({ p: pagePoly(-1), t0: 68.0, d: 1.8 });
  pageLines(1).concat(pageLines(-1)).forEach((p, i) => L.push({ p, t0: 69.3 + (i % 6) * 0.22, d: 0.8, thin: true }));
  L.push({ p: [[-330, 330], [330, 330]], t0: 70.2, d: 1.0 });
  for (const l of L) { l.len = polyLen(l.p); l.spin = 0; }
  return (ROS = L);
}
function sceneBook(ctx, t) {
  const lt = t - B2;
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#03140f"); g.addColorStop(0.5, "#061a1c"); g.addColorStop(1, "#020807");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  sprite(ctx, glow("g_teal", [30, 120, 110]), RC.x, RC.y, 1000, 0.45);
  ctx.restore();
  starField(ctx, t, 0.35, 1.1, 0, W / 2, H / 2);
  const z = 1 + 0.06 * smooth(B2, B3, t);
  ctx.save(); ctx.translate(RC.x, RC.y); ctx.scale(z * RS, z * RS);
  // falsehood: dark smoke from before (below) and from behind (above), dissolving on the shield
  const shieldR = 470, smokeDark = (() => { if (SPR.g_smoke) return SPR.g_smoke; const c = mkCanvas(128, 128), q = c.getContext("2d"); const gr = q.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(14,8,22,0.9)"); gr.addColorStop(1, "rgba(14,8,22,0)"); q.fillStyle = gr; q.fillRect(0, 0, 128, 128); return (SPR.g_smoke = c); })();
  const sparks = [];
  const waves = [{ from: 1, t0: 76.6, t1: 81.8 }, { from: -1, t0: 81.6, t1: 84.2 }];
  for (const wv of waves) {
    for (let i = 0; i < 70; i++) {
      const born = wv.t0 + hash(i, 91 + wv.from) * (wv.t1 - wv.t0 - 1.1); if (t < born) continue;
      const sx = (hash(i, 92) - 0.5) * 1300, sy = wv.from * (1250 + hash(i, 93) * 300), d = Math.hypot(sx, sy), sp = 700 + 300 * hash(i, 94);
      const trav = (t - born) * sp, rem = d - trav;
      if (rem > shieldR) { const k = rem / d; sprite(ctx, smokeDark, sx * k, sy * k, 70 + 50 * hash(i, 95), 0.85); }
      else { const since = (trav - (d - shieldR)) / sp; if (since < 0.5) sparks.push([sx * shieldR / d, sy * shieldR / d, since]); }
    }
  }
  ctx.globalAlpha = 1;
  // rosette lines
  const L = rosette(), glowA = smooth(71.3, 73, t), aziz = bump(74.4, 74.8, 77, t);
  ctx.lineJoin = "round";
  for (const l of L) {
    const pr = easeInOut((t - l.t0) / l.d); if (pr <= 0) continue;
    ctx.save(); ctx.rotate(lt * l.spin); ctx.setLineDash([l.len * pr, l.len + 10]);
    ctx.beginPath(); l.p.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
    ctx.globalCompositeOperation = "lighter";
    ctx.strokeStyle = `rgba(255,190,90,${0.10 + 0.1 * glowA + 0.15 * aziz})`; ctx.lineWidth = 14; ctx.stroke();
    ctx.strokeStyle = `rgba(255,222,150,${l.thin ? 0.55 : 0.85})`; ctx.lineWidth = l.thin ? 1.6 : 2.6; ctx.stroke();
    // pen tip while drawing
    if (pr < 1) { const idx = Math.min(l.p.length - 1, Math.floor(pr * (l.p.length - 1))); sprite(ctx, glow("g_gold", GOLD), l.p[idx][0], l.p[idx][1], 26, 0.9); }
    ctx.restore();
  }
  ctx.globalCompositeOperation = "lighter";
  for (let k = 0; k < 3; k++) {
    const f0 = 71.4 + k * 1.05, u = easeInOut((t - f0) / 1.15);
    if (u <= 0 || u >= 1) continue;
    const c = Math.cos(u * Math.PI), lift = Math.sin(u * Math.PI) * 60;
    const pg = pagePoly(1).map(([x, y]) => [x * c, y - lift * (Math.abs(x) / 300)]);
    ctx.beginPath(); pg.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
    ctx.fillStyle = `rgba(255,228,160,${0.22 + 0.3 * Math.sin(u * Math.PI)})`; ctx.fill();
    ctx.strokeStyle = "rgba(255,200,110,0.35)"; ctx.lineWidth = 16; ctx.stroke();
    ctx.strokeStyle = "rgba(255,240,195,1)"; ctx.lineWidth = 3; ctx.stroke();
    for (const ln of pageLines(1)) { ctx.beginPath(); ln.forEach(([x, y], i) => i ? ctx.lineTo(x * c, y - lift * (Math.abs(x) / 300)) : ctx.moveTo(x * c, y - lift * (Math.abs(x) / 300))); ctx.strokeStyle = "rgba(255,235,185,.7)"; ctx.lineWidth = 1.6; ctx.stroke(); }
    sprite(ctx, glow("g_gold", GOLD), 300 * c, -170 - lift, 30, 0.9);
  }
  // core light (the mighty Book) and shockwave on "عَزِيزٞ"
  const core = smooth(70.8, 73.2, t);
  sprite(ctx, glow("g_core2", [255, 225, 160], 0.08), 0, -60, 150 + 90 * aziz + 20 * envAt(t), core);
  sprite(ctx, glow("g_core3", [255, 190, 110]), 0, -60, 560 + 120 * aziz, 0.35 * core);
  const sw = t - 74.5; if (sw > 0 && sw < 1.6) { ctx.strokeStyle = `rgba(255,230,170,${0.7 * (1 - sw / 1.6)})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, 120 + sw * 650, 0, Math.PI * 2); ctx.stroke(); }
  // shield shimmer while falsehood approaches
  const sh = smooth(76.6, 77.4, t) * (1 - smooth(84.2, 85.5, t));
  if (sh > 0) { ctx.strokeStyle = `rgba(255,215,140,${0.35 * sh})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, shieldR, 0, Math.PI * 2); ctx.stroke(); }
  const gsp = glow("g_spark", [255, 220, 150]);
  for (const s of sparks) { sprite(ctx, gsp, s[0], s[1], 30 * (1 - s[2] * 2), 1 - s[2] * 2); for (let k = 0; k < 4; k++) { const a = k * 1.7 + s[0]; sprite(ctx, gsp, s[0] + Math.cos(a) * s[2] * 160, s[1] + Math.sin(a) * s[2] * 160, 6, 1 - s[2] * 2); } }
  ctx.restore();
  // "تَنزِيلٞ": a column of light descends; golden light falls like rain
  const tz = easeOut((t - 83.9) / 1.9), tza = smooth(83.8, 84.4, t);
  if (tza > 0) {
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    const bot = lerp(0, RC.y, tz), wd = 70 + 140 * tz;
    const cg = ctx.createLinearGradient(RC.x - wd, 0, RC.x + wd, 0);
    cg.addColorStop(0, "rgba(255,220,150,0)"); cg.addColorStop(0.5, `rgba(255,240,200,${0.55 * tza})`); cg.addColorStop(1, "rgba(255,220,150,0)");
    ctx.fillStyle = cg; ctx.fillRect(RC.x - wd, 0, wd * 2, bot);
    sprite(ctx, glow("g_gold", GOLD), RC.x, bot, 120, tza);
    const gp = glow("g_fall", [255, 225, 160]);
    for (let i = 0; i < 220; i++) { const sp = 120 + 200 * hash(i, 101), y = ((hash(i, 102) * H + (t - 83.9) * sp) % (H + 100)) - 50, x = hash(i, 103) * W; sprite(ctx, gp, x, y, 4 + 7 * hash(i, 104), tza * 0.75 * (0.4 + 0.6 * Math.sin(t * 3 + i) ** 2)); }
    ctx.restore();
  }
}

// ---------------------------------------------------------------- 4. THE PATH (90.4 – end)
function duneY(layer, x) { return [1150, 1235, 1380, 1620][layer] + Math.sin(x * 0.0042 + layer * 1.9) * (40 + layer * 25) + Math.sin(x * 0.011 + layer) * (14 + layer * 8); }
function trail(u) { return [W / 2 + 40 + Math.sin(u * 5.5) * 170 * u, 1165 + Math.pow(u, 2.1) * 820]; }
function scenePath(ctx, t) {
  const mercy = smooth(98.0, 101.5, t) * (1 - smooth(103.3, 105.4, t)), warn = smooth(103.3, 106.0, t);
  const z = 1 + 0.16 * easeInOut((t - B3) / (TL.duration - B3));
  ctx.save(); ctx.translate(W / 2, 1160); ctx.scale(z, z); ctx.translate(-W / 2, -1160);   // dolly toward the horizon
  let top = [10, 15, 38], hor = [70, 48, 82];
  top = mix(mix(top, [36, 70, 120], mercy), [8, 6, 12], warn); hor = mix(mix(hor, [255, 178, 104], mercy), [92, 18, 20], warn);
  sky(ctx, top, hor, 1300);
  starField(ctx, t, (1 - mercy * 0.8) * (1 - warn * 0.5), 1, 0, W / 2, H / 2);
  ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.35 * (1 - mercy) * (1 - warn);
  ctx.translate(W / 2, 600); ctx.rotate(-0.6); ctx.drawImage(T.nebA, -1100, -260, 2200, 520); ctx.restore();
  // mercy dawn glow
  if (mercy > 0) { ctx.save(); ctx.globalCompositeOperation = "lighter"; sprite(ctx, glow("g_sun", [255, 196, 120]), W / 2, 1160, 1000, 0.6 * mercy); sprite(ctx, glow("g_sunc", [255, 240, 200], 0.18), W / 2, 1180, 120, mercy * 0.9); ctx.restore(); }
  // warning storm: dark-red clouds roll in, distant lightning on the horizon
  clouds(ctx, T.cloudRed, t, 60, lerp(-1300, -80, warn), 1250, warn * 0.95);
  clouds(ctx, T.cloudDark2, t, 35, lerp(-1300, -200, warn), 1350, warn * 0.8);
  const wf = [[105.5, 0.45, 280, 7], [107.3, 0.5, 820, 8], [108.75, 0.6, 520, 9]];
  let fl = 0; for (const f of wf) { const e = flashEnv(t, f[0], f[1]); fl = Math.max(fl, e); if (e > 0.05) drawBolt(ctx, boltPath(f[3] * 77, f[2], -40, 1120), e, [255, 190, 170]); }
  if (fl > 0) clouds(ctx, T.cloudLit, t, 60, lerp(-1300, -80, warn), 1250, fl * 0.6 * warn, "lighter");
  // dunes
  for (let l = 0; l < 4; l++) {
    const base = mix([[54, 40, 58], [62, 44, 52], [46, 32, 36], [26, 18, 22]][l], mix(hor, [0, 0, 0], 0.45 + l * 0.12), 0.35);
    ctx.fillStyle = rgba(mix(base, [20, 6, 8], warn * 0.5)); ctx.beginPath(); ctx.moveTo(-50, H);
    for (let x = -50; x <= W + 50; x += 18) ctx.lineTo(x, duneY(l, x)); ctx.lineTo(W + 50, H); ctx.fill();
    if (mercy > 0) { ctx.strokeStyle = `rgba(255,200,140,${0.35 * mercy / (l + 1)})`; ctx.lineWidth = 2; ctx.beginPath(); for (let x = -50; x <= W + 50; x += 18) x === -50 ? ctx.moveTo(x, duneY(l, x)) : ctx.lineTo(x, duneY(l, x)); ctx.stroke(); }
  }
  // the trail and its lanterns: lit one after another from the horizon toward the viewer
  ctx.save(); ctx.strokeStyle = "rgba(230,200,150,0.16)"; ctx.lineWidth = 3; ctx.setLineDash([2, 14]); ctx.beginPath();
  for (let u = 0; u <= 1.001; u += 0.01) { const p = trail(u); u === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1]); } ctx.stroke(); ctx.restore();
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  const NL = 19, lw = glow("g_lan", [255, 190, 100], 0.1), lc = glow("g_lanc", [255, 240, 210], 0.3);
  for (let j = 0; j < NL; j++) {
    const u = j / (NL - 1), p = trail(u), s = lerp(0.25, 1.6, Math.pow(u, 1.4));
    const tOn = 92.3 + j * (5.6 / NL), on = smooth(tOn, tOn + 0.35, t);
    const flick = 0.85 + 0.15 * Math.sin(t * 9 + j * 3) * Math.sin(t * 5.3 + j);
    const a = on * flick * (1 - 0.45 * warn) + 0.12;
    sprite(ctx, lw, p[0], p[1] - 14 * s, 70 * s * (1 + 0.6 * bump(tOn, tOn + 0.2, tOn + 0.9, t)), a * 0.8);
    sprite(ctx, lc, p[0], p[1] - 14 * s, 9 * s, a);
  }
  // the message travels: a bright light runs down the trail, lighting each lantern
  const mu = (t - 92.3) / 5.6;
  if (mu > 0 && mu < 1.15) {
    const gm = glow("g_lanc", [255, 240, 210], 0.3);
    for (let k = 0; k < 14; k++) { const u = clamp(mu - k * 0.012), p = trail(u), s = lerp(0.25, 1.6, Math.pow(u, 1.4)); sprite(ctx, glow("g_lan", [255, 190, 100], 0.1), p[0], p[1] - 14 * s, 40 * s * (1 - k / 14), (1 - k / 14) * (1 - smooth(1, 1.15, mu))); }
    const p = trail(clamp(mu)), s = lerp(0.25, 1.6, Math.pow(clamp(mu), 1.4)); sprite(ctx, gm, p[0], p[1] - 14 * s, 26 * s, 1 - smooth(1, 1.15, mu));
  }
  // mercy: warm motes rise
  if (mercy > 0) { const gm = glow("g_mote", [255, 226, 150]); for (let i = 0; i < 150; i++) { const y = H - ((hash(i, 111) * H + (t - 98) * (50 + 60 * hash(i, 112))) % H), x = hash(i, 113) * W + Math.sin(t + i) * 25; sprite(ctx, gm, x, y, 5 + 9 * hash(i, 114), mercy * 0.6); } }
  ctx.restore();
  ctx.restore();
  if (fl > 0) { ctx.fillStyle = `rgba(255,200,190,${0.16 * fl})`; ctx.fillRect(0, 0, W, H); }
  // the last frames fall back into the storm that opened the video -> seamless loop
  const loop = smooth(TL.duration - 0.55, TL.duration, t);
  if (loop > 0) {
    const o = T.off.getContext("2d"); o.setTransform(1, 0, 0, 1, 0, 0); o.globalAlpha = 1; o.globalCompositeOperation = "source-over";
    o.clearRect(0, 0, W, H); sceneEarth(o, 0.0); ctx.save(); ctx.globalAlpha = loop; ctx.drawImage(T.off, 0, 0); ctx.restore();
  }
}

// ---------------------------------------------------------------- compositor
const SCENES = [[0, B1, sceneEarth], [B1, B2, sceneCosmos], [B2, B3, sceneBook], [B3, 1e9, scenePath]];
function drawScenes(ctx, t) {
  const TR = 0.55; // half-length of each transition
  let idx = SCENES.findIndex(s => t >= s[0] && t < s[1]); if (idx < 0) idx = 0;
  const next = SCENES[idx + 1], prev = SCENES[idx - 1];
  let A = SCENES[idx][2], Bf = null, k = 0, bnd = 0;
  if (next && t > next[0] - TR) { Bf = next[2]; k = smooth(next[0] - TR, next[0] + TR, t); bnd = next[0]; }
  else if (prev && t < SCENES[idx][0] + TR) { Bf = A; A = prev[2]; k = smooth(SCENES[idx][0] - TR, SCENES[idx][0] + TR, t); bnd = SCENES[idx][0]; }
  if (!Bf) { A(ctx, t); return; }
  // push-through: the outgoing scene zooms toward the viewer as the next dissolves in, with a light burst
  ctx.save(); const zA = 1 + 0.18 * k; ctx.translate(W / 2, H * 0.45); ctx.scale(zA, zA); ctx.translate(-W / 2, -H * 0.45); A(ctx, t); ctx.restore();
  const o = T.off.getContext("2d"); o.setTransform(1, 0, 0, 1, 0, 0); o.globalAlpha = 1; o.globalCompositeOperation = "source-over"; o.clearRect(0, 0, W, H);
  o.save(); const zB = 1.12 - 0.12 * k; o.translate(W / 2, H * 0.45); o.scale(zB, zB); o.translate(-W / 2, -H * 0.45); Bf(o, t); o.restore();
  ctx.save(); ctx.globalAlpha = k; ctx.drawImage(T.off, 0, 0); ctx.restore();
  const burst = bump(bnd - TR, bnd, bnd + TR, t);
  ctx.save(); ctx.globalCompositeOperation = "lighter"; sprite(ctx, glow("g_leak", [255, 210, 150]), W / 2, H * 0.45, 1400, 0.45 * burst); ctx.restore();
}
