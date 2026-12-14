// Deterministic frame renderer: drawFrame(t) depends only on t (seconds, global timeline).
const cv = document.getElementById('cv');
let ctx = cv.getContext('2d');
const W = 1080, H = 1920;
const EP = window.EP;              // episode definition (episode.js)
const LEAD = EP.lead ?? 0.5;      // VO starts at LEAD seconds
const VW = window.VO_WORDS;       // [{text,start,end}] (audio tags already filtered)
const wS = i => VW[i].start + LEAD, wE = i => VW[i].end + LEAD;
const VO_END = VW[VW.length - 1].end + LEAD;
const TOTAL = VO_END + (EP.tail ?? 3.4);
window.TOTAL = TOTAL;
let CAM = { x: 540, y: 960, z: 1 };

// ---------- helpers ----------
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const eio = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
const eout = k => 1 - Math.pow(1 - k, 3);
const eback = k => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };
function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function hex2rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
function mix(c1, c2, k) { const a = hex2rgb(c1), b = hex2rgb(c2); return `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], k))).join(',')})`; }
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function circle(x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); }
const OUT = '#2a2624';
const MOON = (() => { const c = document.createElement('canvas'); c.width = c.height = 140; const m = c.getContext('2d');
  m.fillStyle = '#fff4d6'; m.beginPath(); m.arc(70, 70, 58, 0, 7); m.fill(); m.globalCompositeOperation = 'destination-out';
  m.beginPath(); m.arc(96, 54, 54, 0, 7); m.fill(); return c; })();

// ---------- time of day palettes ----------
const TOD = {
  night:    { sky: ['#0c1636', '#27336b'], tint: ['#1a2350', .42], wall: '#e7d6b8', ground: '#7d7a80', hill: '#1d2a4a', moon: true },
  predawn:  { sky: ['#2e2f6b', '#c88aa8'], tint: ['#3a2f6a', .26], wall: '#ead8bc', ground: '#8c8689', hill: '#3a3a6a', moon: true },
  dawn:     { sky: ['#5d8fd0', '#f8c79c'], tint: ['#e08a60', .10], wall: '#eedcc0', ground: '#97918d', hill: '#6f8a72' },
  morning:  { sky: ['#5fb3ec', '#d9f0fb'], tint: ['#ffffff', 0], wall: '#efe0c6', ground: '#9e9893', hill: '#5fa04f' },
  afternoon:{ sky: ['#79b5e6', '#fde2ae'], tint: ['#ffb060', .06], wall: '#f0dfc2', ground: '#a29a92', hill: '#6c9e4a' },
  sunset:   { sky: ['#3e3482', '#f59a66'], tint: ['#a0507a', .16], wall: '#eed3b4', ground: '#93878a', hill: '#5a4a7a' },
  golden:   { sky: ['#78bff0', '#fff1c9'], tint: ['#ffc070', .07], wall: '#f2e1c3', ground: '#a59d94', hill: '#78ad55' },
};

// ---------- sky ----------
function drawSky(tod, t, sunY = 360, sunX = 820) {
  const P = TOD[tod];
  const g = ctx.createLinearGradient(0, 0, 0, 1300);
  g.addColorStop(0, P.sky[0]); g.addColorStop(1, P.sky[1]);
  ctx.fillStyle = g; ctx.fillRect(-400, -400, W + 800, H + 800);
  if (P.moon) {
    const r = rng(7);
    for (let i = 0; i < 90; i++) {
      const x = r() * W * 1.3 - 100, y = r() * 1000 - 100, tw = .5 + .5 * Math.sin(t * 2 + i);
      ctx.fillStyle = `rgba(255,255,240,${(tod === 'night' ? .85 : .4) * tw})`;
      circle(x, y, 1.5 + r() * 2.2); ctx.fill();
    }
    // crescent
    ctx.save(); ctx.translate(860, 300);
    const glow = ctx.createRadialGradient(0, 0, 10, 0, 0, 160);
    glow.addColorStop(0, 'rgba(255,240,200,.35)'); glow.addColorStop(1, 'rgba(255,240,200,0)');
    ctx.fillStyle = glow; circle(0, 0, 160); ctx.fill();
    ctx.drawImage(MOON, -70, -70);
    ctx.restore();
  } else {
    const glow = ctx.createRadialGradient(sunX, sunY, 20, sunX, sunY, 260);
    glow.addColorStop(0, 'rgba(255,250,220,.9)'); glow.addColorStop(.3, 'rgba(255,245,200,.35)'); glow.addColorStop(1, 'rgba(255,240,200,0)');
    ctx.fillStyle = glow; circle(sunX, sunY, 260); ctx.fill();
    ctx.fillStyle = '#fff8dc'; circle(sunX, sunY, 70); ctx.fill();
    // clouds
    const r = rng(3);
    for (let i = 0; i < 5; i++) {
      const x = ((r() * 1500 + t * (10 + i * 4)) % 1600) - 300, y = 120 + r() * 520, s = .7 + r() * .7;
      ctx.fillStyle = 'rgba(255,255,255,.85)';
      ctx.beginPath(); ctx.ellipse(x, y, 90 * s, 28 * s, 0, 0, 7); ctx.ellipse(x - 50 * s, y + 6, 55 * s, 22 * s, 0, 0, 7);
      ctx.ellipse(x + 30 * s, y - 18 * s, 55 * s, 30 * s, 0, 0, 7); ctx.fill();
    }
  }
}
function drawMosque(x, y, col, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col;
  ctx.fillRect(-120, -120, 240, 120);
  ctx.beginPath(); ctx.arc(0, -120, 95, Math.PI, 0); ctx.fill();
  ctx.fillRect(-4, -250, 8, 40); circle(0, -255, 10); ctx.fill();
  ctx.fillRect(140, -380, 44, 380);
  ctx.fillRect(130, -300, 64, 16);
  ctx.beginPath(); ctx.moveTo(140, -380); ctx.lineTo(162, -450); ctx.lineTo(184, -380); ctx.fill();
  ctx.restore();
}

// ---------- character ----------
const STYLE_MAN = { shirt: '#f7f4ee', pants: '#3a3440', apron: '#9a6b47', beard: true, hair: '#2a2426' };
function limb(sh, a1, a2, col, w = 40, l1 = 135, l2 = 125) {
  const el = { x: sh.x + Math.sin(a1) * l1, y: sh.y + Math.cos(a1) * l1 };
  const hd = { x: el.x + Math.sin(a2) * l2, y: el.y + Math.cos(a2) * l2 };
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(sh.x, sh.y); ctx.lineTo(el.x, el.y); ctx.lineTo(hd.x, hd.y);
  ctx.strokeStyle = OUT; ctx.lineWidth = w + 11; ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke();
  return { el, hd };
}
function hand(p, r = 21) { ctx.fillStyle = '#fbf6f0'; circle(p.x, p.y, r); ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 5; ctx.stroke(); }
function leg(a, b, c, col, w = 50) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y);
  ctx.strokeStyle = OUT; ctx.lineWidth = w + 10; ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke();
  ctx.fillStyle = '#1e1b1f'; ctx.beginPath(); ctx.ellipse(c.x + 16, c.y + 6, 36, 17, 0, 0, 7); ctx.fill();
}
function drawHead(c, tilt, st, face, t) {
  ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(tilt);
  const R = st.headR || 92;
  if (st.hijab) {
    ctx.fillStyle = st.hijab; ctx.beginPath(); ctx.ellipse(-6, 10, R + 26, R + 30, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = OUT; ctx.lineWidth = 6; ctx.stroke();
  } else {
    ctx.fillStyle = '#fbf6f0'; circle(-R * .66, 10, 17); ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 5; ctx.stroke();
  }
  ctx.fillStyle = '#fbf6f0'; circle(0, 0, R); ctx.fill();
  ctx.save(); circle(0, 0, R); ctx.clip();
  if (!st.hijab && st.hair) {
    ctx.fillStyle = st.hair; ctx.beginPath();
    ctx.moveTo(-R - 10, 30); ctx.lineTo(-R * .62, 30); ctx.quadraticCurveTo(-R * .5, -R * .45, -R * .1, -R * .6);
    ctx.quadraticCurveTo(R * .4, -R * .72, R + 10, -R * .5); ctx.lineTo(R + 10, -R - 20); ctx.lineTo(-R - 10, -R - 20); ctx.fill();
  }
  if (st.beard) {
    ctx.fillStyle = st.hair; ctx.beginPath();
    ctx.moveTo(-R * .62, 18); ctx.quadraticCurveTo(-R * .35, R * .7, R * .15, R * .52);
    ctx.quadraticCurveTo(R * .6, R * .32, R + 10, R * .3); ctx.lineTo(R + 10, R + 10); ctx.lineTo(-R * .62, R + 10); ctx.fill();
  }
  ctx.restore();
  ctx.strokeStyle = OUT; ctx.lineWidth = 6; circle(0, 0, R); ctx.stroke();
  // blush
  ctx.fillStyle = 'rgba(242,150,150,.55)';
  ctx.beginPath(); ctx.ellipse(R * .05, R * .26, 17, 11, 0, 0, 7); ctx.ellipse(R * .86, R * .2, 12, 10, 0, 0, 7); ctx.fill();
  // eyes
  const blink = ((t + (st.blinkOff || 0)) % 3.4) < .12;
  const eyes = blink && face.eyes === 'open' ? 'closed' : face.eyes;
  const ex = [R * .26, R * .7], ey = -R * .1;
  ctx.strokeStyle = OUT; ctx.fillStyle = OUT; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (const x of ex) {
    if (eyes === 'open') { circle(x, ey, 8.5); ctx.fill(); ctx.fillStyle = '#fff'; circle(x + 3, ey - 3, 2.5); ctx.fill(); ctx.fillStyle = OUT; }
    else if (eyes === 'closed') { ctx.beginPath(); ctx.arc(x, ey - 4, 11, .3, Math.PI - .3); ctx.stroke(); }
    else if (eyes === 'happy') { ctx.beginPath(); ctx.arc(x, ey + 6, 11, Math.PI + .3, -.3); ctx.stroke(); }
    else if (eyes === 'up') { circle(x + 2, ey - 6, 8.5); ctx.fill(); }
  }
  if (face.brow === 'worried') {
    ctx.beginPath(); ctx.moveTo(ex[0] - 14, ey - 24); ctx.lineTo(ex[0] + 10, ey - 32);
    ctx.moveTo(ex[1] - 10, ey - 32); ctx.lineTo(ex[1] + 14, ey - 24); ctx.stroke();
  }
  // mouth
  const mx = R * .5, my = R * .43;
  if (face.mouth === 'smile' || face.mouth === 'big') {
    const w = face.mouth === 'big' ? 30 : 24, h = face.mouth === 'big' ? 22 : 14;
    ctx.beginPath(); ctx.moveTo(mx - w, my - 4); ctx.quadraticCurveTo(mx, my + h * 2, mx + w, my - 6); ctx.closePath();
    ctx.fillStyle = st.beard ? '#fff' : '#7a2a2a'; ctx.fill(); ctx.lineWidth = 4.5; ctx.strokeStyle = OUT; ctx.stroke();
  } else if (face.mouth === 'worried') {
    ctx.beginPath(); ctx.moveTo(mx - 18, my + 6); ctx.quadraticCurveTo(mx - 8, my - 4, mx, my + 4); ctx.quadraticCurveTo(mx + 8, my + 12, mx + 18, my + 2);
    ctx.lineWidth = 5; ctx.strokeStyle = st.beard ? '#fff' : OUT; ctx.stroke();
  } else { // calm
    ctx.beginPath(); ctx.arc(mx, my - 8, 14, .4, Math.PI - .4); ctx.lineWidth = 5; ctx.strokeStyle = st.beard ? '#fff' : OUT; ctx.stroke();
  }
  ctx.restore();
}
// p: {x,y,s,flip,t,legs:'stand'|'sit'|'cross'|'dress', walk, lean, tilt, armF:[a1,a2], armB:[a1,a2], face:{eyes,mouth,brow}, style, prop}
function drawChar(p) {
  const st = Object.assign({}, STYLE_MAN, p.style || {});
  ctx.save(); ctx.translate(p.x, p.y); ctx.scale((p.flip ? -1 : 1) * (p.s || 1), p.s || 1);
  ctx.fillStyle = 'rgba(0,0,0,.16)'; ctx.beginPath(); ctx.ellipse(10, 4, p.legs === 'cross' ? 150 : 100, 16, 0, 0, 7); ctx.fill();
  const hipY = { stand: -330, sit: -215, cross: -78, dress: -330 }[p.legs];
  const lean = p.lean || 0, br = Math.sin(p.t * 2.3) * 3;
  const hip = { x: 0, y: hipY };
  const rot = v => ({ x: hip.x + v.x * Math.cos(lean) - v.y * Math.sin(lean), y: hip.y + v.x * Math.sin(lean) + v.y * Math.cos(lean) });
  const shF = rot({ x: 22, y: -232 + br }), shB = rot({ x: -18, y: -232 + br });
  const headC = rot({ x: 14, y: -338 + br });
  const armCol = st.dress || st.shirt;
  // back arm
  const aB = p.armB || [-.08, -.04];
  const b = limb(shB, aB[0], aB[1], mix(armCol.startsWith('#') ? armCol : '#ffffff', '#000000', .08));
  hand(b.hd);
  // legs
  const wk = p.walk || 0, sw = Math.sin(wk) * 34, lift = Math.max(0, Math.cos(wk)) * 10;
  if (p.legs === 'stand') {
    leg({ x: -16, y: hipY }, { x: -14 - sw * .5, y: hipY / 2 }, { x: -20 - sw, y: -16 - lift * (sw < 0 ? 1 : 0) }, mix(st.pants, '#000000', .12));
    leg({ x: 18, y: hipY }, { x: 20 + sw * .5, y: hipY / 2 }, { x: 22 + sw, y: -16 - lift * (sw > 0 ? 1 : 0) }, st.pants);
  } else if (p.legs === 'sit') {
    leg({ x: -10, y: hipY }, { x: 112, y: hipY + 6 }, { x: 108, y: -16 }, mix(st.pants, '#000000', .12));
    leg({ x: 10, y: hipY + 6 }, { x: 132, y: hipY + 14 }, { x: 136, y: -16 }, st.pants);
  } else if (p.legs === 'cross') {
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-95, -38); ctx.quadraticCurveTo(20, -78, 140, -38);
    ctx.strokeStyle = OUT; ctx.lineWidth = 86; ctx.stroke(); ctx.strokeStyle = st.pants; ctx.lineWidth = 74; ctx.stroke();
    ctx.fillStyle = '#1e1b1f'; ctx.beginPath(); ctx.ellipse(40, -18, 34, 15, 0, 0, 7); ctx.fill();
  } else if (p.legs === 'dress') {
    ctx.beginPath(); ctx.moveTo(-70, hipY - 30); ctx.lineTo(70, hipY - 30); ctx.lineTo(105, -8); ctx.quadraticCurveTo(0, 6, -95, -8); ctx.closePath();
    ctx.fillStyle = st.dress; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 6; ctx.stroke();
    ctx.fillStyle = '#1e1b1f'; ctx.beginPath(); ctx.ellipse(-30 - sw * .4, -4, 30, 13, 0, 0, 7); ctx.ellipse(45 + sw * .4, -4, 30, 13, 0, 0, 7); ctx.fill();
  }
  // torso
  ctx.save(); ctx.translate(hip.x, hip.y); ctx.rotate(lean);
  const tw = st.torsoW || 146;
  rr(-tw / 2, -252 + br, tw, 272 - br, 44); ctx.fillStyle = st.dress || st.shirt; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 6; ctx.stroke();
  if (st.apron) {
    ctx.save(); rr(-tw / 2, -252 + br, tw, 272 - br, 44); ctx.clip();
    ctx.fillStyle = st.apron; ctx.beginPath(); ctx.moveTo(-40, -150); ctx.lineTo(70, -150); ctx.lineTo(80, 30); ctx.lineTo(-40, 30); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 4; rr(-5, -80, 50, 40, 6); ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = mix(st.apron, '#000000', .2); ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-30, -150); ctx.lineTo(-10, -245 + br); ctx.moveTo(60, -150); ctx.lineTo(50, -245 + br); ctx.stroke();
  }
  ctx.restore();
  drawHead(headC, (p.tilt || 0) + lean, st, p.face || { eyes: 'open', mouth: 'smile' }, p.t);
  // front arm
  const aF = p.armF || [.12, .04];
  const f = limb(shF, aF[0], aF[1], armCol);
  if (p.prop) p.prop(f.hd, f.el);
  hand(f.hd);
  ctx.restore();
}

// ---------- props ----------
function beads(h, t) {
  for (let i = 0; i < 14; i++) {
    const a = i / 14 * Math.PI * 2 + t * .9;
    const x = h.x + 8 + Math.cos(a) * 26, y = h.y + 30 + Math.sin(a) * 34;
    ctx.fillStyle = i === 0 ? '#c8962e' : '#5a3a28'; circle(x, y, 6.5); ctx.fill();
  }
}
function sawProp(h) {
  ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(.18);
  ctx.fillStyle = '#c9ccd2'; ctx.strokeStyle = OUT; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(10, -14); ctx.lineTo(200, -4); ctx.lineTo(200, 14); ctx.lineTo(10, 26); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#a5502c'; rr(-34, -24, 50, 54, 14); ctx.fill(); ctx.stroke();
  ctx.restore();
}

// ---------- exterior ----------
const NI = EP.items || 4;
const LANT_X = Array.from({ length: NI }, (_, i) => 600 + (NI - 1) * 130 / 2 - i * 130);   // index 0 = rightmost (RTL)
function lanternLevel(i, t) { const L = window.LANTERN_T[i]; if (L == null) return 0; return t < L ? 0 : clamp(eout(seg(t, L, L + .5)) * (t < L + .5 ? .7 + .3 * Math.sin((t - L) * 60) : 1)); }
function drawExterior(t, o) {
  const P = TOD[o.tod];
  ctx.save(); bgCam(.3); drawSky(o.tod, t, o.sunY, o.sunX); if (!P.moon) godRays(t, o.sunX ?? 820, o.sunY ?? 360);
  ctx.restore(); ctx.save(); bgCam(.6);
  ctx.fillStyle = P.hill; ctx.beginPath(); ctx.moveTo(-300, 1100); ctx.quadraticCurveTo(300, 860, 1400, 1020); ctx.lineTo(1400, 1500); ctx.lineTo(-300, 1500); ctx.fill();
  drawMosque(70, 1080, mix(P.hill, '#ffffff', .25), 1); ctx.restore();
  // building
  ctx.fillStyle = P.wall; ctx.fillRect(180, 440, 1000, 1010);
  ctx.strokeStyle = 'rgba(120,90,60,.16)'; ctx.lineWidth = 3;
  for (let y = 470, row = 0; y < 1450; y += 58, row++) {
    ctx.beginPath(); ctx.moveTo(180, y); ctx.lineTo(1180, y); ctx.stroke();
    for (let x = 180 + (row % 2) * 60; x < 1180; x += 120) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 58); ctx.stroke(); }
  }
  ctx.fillStyle = mix(P.wall, '#6b4a33', .45); ctx.fillRect(170, 430, 1010, 34);
  // sign
  rr(320, 500, 560, 130, 18); ctx.fillStyle = '#4a2f22'; ctx.fill(); ctx.strokeStyle = '#2b1a12'; ctx.lineWidth = 8; ctx.stroke();
  ctx.fillStyle = '#f5e4c2'; ctx.font = '800 70px Cairo'; ctx.direction = 'rtl'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(EP.sign || 'ورشة النجّار', 600, 568);
  // awning
  for (let i = 0; i < 12; i++) {
    const x = 290 + i * 52; ctx.fillStyle = i % 2 ? '#f5ecd8' : '#2f7d6d';
    ctx.beginPath(); ctx.moveTo(x + 8, 660); ctx.lineTo(x + 52 + 8, 660); ctx.lineTo(x + 52, 740); ctx.arc(x + 26, 740, 26, 0, Math.PI); ctx.fill();
  }
  ctx.fillStyle = '#245f53'; ctx.fillRect(292, 650, 640, 16);
  // window
  rr(310, 770, 580, 410, 10); ctx.fillStyle = mix('#3a2a22', '#000000', o.tod === 'night' ? .3 : 0); ctx.fill(); ctx.strokeStyle = '#5b3a29'; ctx.lineWidth = 16; ctx.stroke();
  // shelf items
  ctx.fillStyle = '#6b4a33'; ctx.fillRect(320, 1120, 560, 14);
  ctx.fillStyle = '#8a5f3f';
  ctx.fillRect(360, 1080, 70, 40); ctx.fillRect(470, 1060, 26, 60); ctx.fillRect(520, 1090, 90, 30); ctx.fillRect(650, 1070, 60, 50); ctx.fillRect(760, 1085, 80, 35);
  // counter
  ctx.fillStyle = '#5b3a29'; ctx.fillRect(290, 1180, 620, 30);
  // door
  rr(935, 880, 140, 570, [70, 70, 0, 0]); ctx.fillStyle = '#7a4a2e'; ctx.fill(); ctx.strokeStyle = '#4a2c1b'; ctx.lineWidth = 10; ctx.stroke();
  ctx.fillStyle = '#cfe3ee'; ctx.beginPath(); ctx.ellipse(1005, 990, 40, 55, 0, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#d9a640'; circle(955, 1200, 9); ctx.fill();
  // step + ground
  ctx.fillStyle = mix(P.wall, '#555555', .35); ctx.fillRect(160, 1440, 1100, 26);
  ctx.fillStyle = P.ground; ctx.fillRect(-400, 1466, W + 800, 900);
  ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = 3;
  for (let y = 1540; y < 2000; y += 90) { ctx.beginPath(); ctx.moveTo(-400, y); ctx.lineTo(1480, y); ctx.stroke(); }
  // plant pot
  ctx.fillStyle = '#b65a3c'; ctx.beginPath(); ctx.moveTo(870, 1380); ctx.lineTo(920, 1380); ctx.lineTo(912, 1450); ctx.lineTo(878, 1450); ctx.fill();
  ctx.fillStyle = '#3f8f4a'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.ellipse(880 + i * 8, 1360 - (i % 2) * 16, 12, 26, -.6 + i * .3, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#e8577a'; circle(890, 1330, 9); ctx.fill(); circle(905, 1346, 7); ctx.fill();
  // bench
  ctx.fillStyle = '#6b4a33'; ctx.fillRect(40, 1240, 290, 26); ctx.fillRect(60, 1266, 18, 190); ctx.fillRect(292, 1266, 18, 190);
  // lantern strings + bodies (unlit look)
  for (let i = 0; i < NI; i++) {
    const x = LANT_X[i], lv = lanternLevel(i, t), sway = Math.sin(t * 1.4 + i) * 2;
    ctx.strokeStyle = '#b08a4a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, 778); ctx.lineTo(x + sway, 830); ctx.stroke();
    ctx.save(); ctx.translate(x + sway, 900);
    ctx.fillStyle = '#b08a4a'; ctx.beginPath(); ctx.moveTo(-24, -70); ctx.lineTo(24, -70); ctx.lineTo(34, -55); ctx.lineTo(-34, -55); ctx.fill();
    rr(-30, -55, 60, 105, 8); ctx.fillStyle = mix('#4d4640', '#ffe08a', lv); ctx.fill(); ctx.strokeStyle = '#8a6a36'; ctx.lineWidth = 5; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -55); ctx.lineTo(0, 50); ctx.moveTo(-30, -5); ctx.lineTo(30, -5); ctx.stroke();
    ctx.fillStyle = '#b08a4a'; ctx.fillRect(-34, 50, 68, 10);
    ctx.restore();
    // number
    const nk = o.numbersOn != null ? o.numbersOn : 1;
    ctx.globalAlpha = nk; ctx.fillStyle = mix('#5a4a3e', '#fff1c8', Math.max(lv, .25)); circle(x, 1030, 28); ctx.fill();
    ctx.fillStyle = mix('#cbb79a', '#4a2f22', Math.max(lv, .25)); ctx.font = '800 38px Cairo'; ctx.textAlign = 'center'; ctx.direction = 'rtl'; ctx.fillText('١٢٣٤٥٦'[i], x, 1032);
    ctx.globalAlpha = 1;
  }
  // characters
  if (o.chars) o.chars.forEach(drawChar);
  // tint
  ctx.fillStyle = P.tint[0]; ctx.globalAlpha = P.tint[1]; ctx.fillRect(-400, -400, W + 800, H + 800); ctx.globalAlpha = 1;
  // lantern glow
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < NI; i++) {
    const lv = lanternLevel(i, t); if (lv <= 0) continue;
    const x = LANT_X[i], pulse = 1 + .04 * Math.sin(t * 5 + i), pop = 1 + .5 * Math.max(0, 1 - (t - window.LANTERN_T[i]) / .6);
    const g = ctx.createRadialGradient(x, 900, 5, x, 900, 190 * pulse * pop);
    g.addColorStop(0, `rgba(255,214,120,${.75 * lv})`); g.addColorStop(.4, `rgba(255,170,60,${.25 * lv})`); g.addColorStop(1, 'rgba(255,150,40,0)');
    ctx.fillStyle = g; circle(x, 900, 200 * pulse * pop); ctx.fill();
  }
  ctx.globalCompositeOperation = 'source-over';
  for (let i = 0; i < NI; i++) sparks(t, window.LANTERN_T[i], LANT_X[i], 900, i);
  if (P.moon) fireflies(t);
}

// ---------- interior ----------
function drawArchWindow(t, tod, cx, top, w, h) {
  const arch = () => { ctx.beginPath(); ctx.moveTo(cx - w / 2, top + h); ctx.lineTo(cx - w / 2, top + w / 2); ctx.arc(cx, top + w / 2, w / 2, Math.PI, 0); ctx.lineTo(cx + w / 2, top + h); ctx.closePath(); };
  ctx.save(); arch(); ctx.clip(); ctx.translate(cx - 540, top - 200); drawSky(tod, t, 420, 640); ctx.restore();
  arch(); ctx.strokeStyle = '#6b4a33'; ctx.lineWidth = 18; ctx.stroke();
  ctx.strokeStyle = '#6b4a33'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(cx, top); ctx.lineTo(cx, top + h); ctx.moveTo(cx - w / 2, top + h * .55); ctx.lineTo(cx + w / 2, top + h * .55); ctx.stroke();
  ctx.fillStyle = '#7a5538'; rr(cx - w / 2 - 30, top + h, w + 60, 24, 6); ctx.fill();
}
function drawRoom(t, o) {
  const wall = o.wall || '#efe0c4';
  ctx.fillStyle = wall; ctx.fillRect(-400, -400, W + 800, 1780);
  ctx.fillStyle = mix(wall, '#8a6a4a', .18); const r = rng(11);
  for (let i = 0; i < 40; i++) { ctx.globalAlpha = .25; ctx.beginPath(); ctx.ellipse(r() * 1200 - 60, r() * 1300, 30 + r() * 50, 12 + r() * 20, 0, 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1;
  drawArchWindow(t, o.tod, 540, 470, 380, 520);
  // light shaft
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createLinearGradient(540, 700, 540, 1700); g.addColorStop(0, 'rgba(255,230,180,.20)'); g.addColorStop(1, 'rgba(255,230,180,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(350, 990); ctx.lineTo(730, 990); ctx.lineTo(980, 1700); ctx.lineTo(260, 1700); ctx.fill(); ctx.restore();
  // hanging lamp
  ctx.strokeStyle = '#8a6a36'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(200, 0); ctx.lineTo(200, 380); ctx.stroke();
  ctx.fillStyle = '#c99a3e'; ctx.beginPath(); ctx.moveTo(165, 380); ctx.lineTo(235, 380); ctx.lineTo(220, 450); ctx.lineTo(180, 450); ctx.fill();
  // shelf with books
  ctx.fillStyle = '#7a5538'; ctx.fillRect(800, 760, 220, 16);
  ['#2f7d6d', '#a5502c', '#c8962e', '#3a4a7a'].forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(815 + i * 34, 680 - (i % 2) * 14, 28, 80 + (i % 2) * 14); });
  // floor
  ctx.fillStyle = '#c49c70'; ctx.fillRect(-400, 1380, W + 800, 700);
  ctx.fillStyle = '#9a7650'; ctx.fillRect(-400, 1370, W + 800, 14);
  ctx.strokeStyle = 'rgba(80,50,30,.18)'; ctx.lineWidth = 3;
  for (let y = 1440; y < 2000; y += 70) { ctx.beginPath(); ctx.moveTo(-400, y); ctx.lineTo(1500, y); ctx.stroke(); }
  if (o.rug) {
    ctx.save(); ctx.translate(540, 1500);
    ctx.fillStyle = '#b5443b'; rr(-330, -50, 660, 110, 10); ctx.fill();
    ctx.strokeStyle = '#e7b54a'; ctx.lineWidth = 8; rr(-310, -38, 620, 86, 8); ctx.stroke();
    ctx.fillStyle = '#2f6d5d'; ctx.beginPath(); ctx.moveTo(250, -30); ctx.quadraticCurveTo(300, 5, 250, 40); ctx.lineTo(220, 40); ctx.lineTo(220, -30); ctx.fill();
    ctx.restore();
  }
  if (o.chars) o.chars.forEach(drawChar);
  motes(t, 540, 1000);
  if (o.tint) { ctx.fillStyle = o.tint[0]; ctx.globalAlpha = o.tint[1]; ctx.fillRect(-400, -400, W + 800, H + 800); ctx.globalAlpha = 1; }
}

// ---------- workshop ----------
function drawWorkshop(t, o) {
  ctx.fillStyle = '#dcbd93'; ctx.fillRect(-400, -400, W + 800, 1780);
  ctx.strokeStyle = 'rgba(110,75,45,.25)'; ctx.lineWidth = 4;
  for (let x = -400; x < 1500; x += 110) { ctx.beginPath(); ctx.moveTo(x, -400); ctx.lineTo(x, 1380); ctx.stroke(); }
  // window
  ctx.save(); rr(560, 470, 400, 360, 8); ctx.clip(); ctx.translate(560 - 300, 470 - 150); drawSky('morning', t, 300, 700);
  // birds
  if (o.birds) for (let i = 0; i < 5; i++) {
    const k = seg(t, o.birds + i * .25, o.birds + 3.2 + i * .25);
    if (k <= 0 || k >= 1) continue;
    const bx = lerp(980, 0, k) + (i % 2) * 40, by = 300 - i * 22 + Math.sin(k * 6 + i) * 10, f = Math.sin(t * 14 + i) * 12;
    ctx.strokeStyle = '#2a2a3a'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(bx - 22, by - f); ctx.quadraticCurveTo(bx - 10, by - 8, bx, by); ctx.quadraticCurveTo(bx + 10, by - 8, bx + 22, by - f); ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = '#6b4a33'; ctx.lineWidth = 16; rr(560, 470, 400, 360, 8); ctx.stroke();
  ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(760, 470); ctx.lineTo(760, 830); ctx.moveTo(560, 650); ctx.lineTo(960, 650); ctx.stroke();
  // pegboard tools
  ctx.fillStyle = '#b89366'; rr(90, 520, 360, 300, 10); ctx.fill();
  ctx.fillStyle = '#5a4a3e'; ctx.fillRect(140, 560, 14, 110); ctx.fillStyle = '#8a8f99'; ctx.fillRect(118, 560, 58, 30);
  ctx.fillStyle = '#a5502c'; ctx.fillRect(230, 600, 22, 90); ctx.fillStyle = '#c9ccd2'; ctx.fillRect(236, 560, 10, 44);
  ctx.strokeStyle = '#8a8f99'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(360, 640, 50, 0, Math.PI * 2); ctx.stroke();
  // floor
  ctx.fillStyle = '#a98564'; ctx.fillRect(-400, 1380, W + 800, 700);
  ctx.fillStyle = '#7a5a3e'; ctx.fillRect(-400, 1372, W + 800, 12);
  if (o.chars) o.chars.forEach(drawChar);
  // workbench (in front of character's hands)
  ctx.fillStyle = '#8a5f3f'; ctx.fillRect(440, 1180, 560, 40); ctx.fillStyle = '#6b4a33'; ctx.fillRect(470, 1220, 30, 250); ctx.fillRect(950, 1220, 30, 250);
  ctx.fillStyle = '#e2b77a'; ctx.fillRect(470, 1150, 480, 32); ctx.strokeStyle = 'rgba(120,80,40,.4)'; ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(480, 1158 + i * 7); ctx.quadraticCurveTo(700, 1150 + i * 9, 940, 1160 + i * 6); ctx.stroke(); }
  // sawdust
  if (o.dust) { const r = rng(5); for (let i = 0; i < 40; i++) { const k = ((t * .8 + r()) % 1); ctx.fillStyle = `rgba(240,210,150,${1 - k})`; circle(640 + r() * 60 - 30 + k * 20, 1185 + k * 250, 3 + r() * 3); ctx.fill(); } }
  ctx.fillStyle = '#e2c08a'; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.ellipse(560 + i * 45, 1470 + (i % 3) * 18, 16, 6, i, 0, 7); ctx.fill(); }
}

// ---------- rooftop ----------
function drawRooftop(t, o) {
  drawSky('sunset', t, 1040, 800);
  const r = rng(21);
  ctx.fillStyle = '#3b2f5e';
  const bl = [];
  for (let x = -60; x < 1150;) { const w = 80 + r() * 110, h = 120 + r() * 260; bl.push([x, w, h]); ctx.fillRect(x, 1300 - h, w, h + 10); x += w + 6; }
  drawMosque(190, 1300, '#3b2f5e', 1.05);
  ctx.fillStyle = '#ffd27a';
  bl.forEach(([x, w, h]) => { for (let yy = 1300 - h + 24; yy < 1280; yy += 40) for (let xx = x + 14; xx < x + w - 14; xx += 30) if (r() < .35) ctx.fillRect(xx, yy, 12, 16); });
  ctx.fillStyle = '#d9b48f'; ctx.fillRect(-400, 1300, W + 800, 70); ctx.fillStyle = '#c49a74'; ctx.fillRect(-400, 1290, W + 800, 14);
  ctx.fillStyle = '#c9a98a'; ctx.fillRect(-400, 1370, W + 800, 700);
  if (o.chars) o.chars.forEach(drawChar);
  ctx.fillStyle = '#a0507a'; ctx.globalAlpha = .12; ctx.fillRect(-400, -400, W + 800, H + 800); ctx.globalAlpha = 1;
}

// ---------- floating fx ----------
function sparkle(x, y, s, a) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = a; ctx.fillStyle = '#ffe9a8';
  ctx.beginPath(); for (let i = 0; i < 8; i++) { const rr_ = i % 2 ? 5 : 18, an = i * Math.PI / 4; ctx.lineTo(Math.cos(an) * rr_, Math.sin(an) * rr_); } ctx.fill(); ctx.restore();
}
function floatingWords(t, t0, list, cx, cy) {
  list.forEach((w, i) => {
    const st = t0 + i * .7, k = seg(t, st, st + 3.2); if (k <= 0 || k >= 1) return;
    const x = cx + Math.sin(i * 2.1) * 230, y = cy - k * 330;
    ctx.globalAlpha = Math.sin(k * Math.PI); ctx.font = '700 60px Amiri'; ctx.direction = 'rtl'; ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(255,200,80,.9)'; ctx.shadowBlur = 18; ctx.fillStyle = '#f7d27a'; ctx.fillText(w, x, y);
    ctx.shadowBlur = 0; ctx.globalAlpha = 1;
  });
}

// ---------- captions ----------
function layoutWords(words, font, maxW) {
  ctx.font = font; ctx.direction = 'rtl';
  const sp = ctx.measureText(' ').width * 1.1;
  const lines = [[]]; let lw = 0;
  words.forEach(w => {
    const wd = ctx.measureText(w.d).width;
    if (lw + wd > maxW && lines[lines.length - 1].length) { lines.push([]); lw = 0; }
    lines[lines.length - 1].push(Object.assign({ w: wd }, w)); lw += wd + sp;
  });
  return { lines, sp };
}
function drawCaption(t, g, alpha) {
  if (alpha <= 0) return;
  const pop = eback(clamp(alpha));
  ctx.save(); ctx.globalAlpha = clamp(alpha);
  ctx.translate(540, 300); ctx.scale(.94 + .06 * pop, .94 + .06 * pop); ctx.translate(-540, -300);
  // English line
  ctx.font = '600 31px CairoL'; ctx.direction = 'ltr'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const enLines = wrapLatin(g.en, 860);
  const enH = enLines.length * 40 + 22, enW = Math.max(...enLines.map(l => ctx.measureText(l).width)) + 50;
  rr(540 - enW / 2, 250 - enH / 2, enW, enH, 16); ctx.fillStyle = 'rgba(28,22,20,.78)'; ctx.fill();
  ctx.fillStyle = '#fff'; enLines.forEach((l, i) => ctx.fillText(l, 540, 250 - (enLines.length - 1) * 20 + i * 40));
  // Arabic
  const verse = g.verse;
  const font = verse ? '700 64px Amiri' : '800 60px Cairo';
  const { lines, sp } = layoutWords(g.words, font, 880);
  const lh = verse ? 112 : 92, top = 250 + enH / 2 + 22, boxH = lines.length * lh + 30;
  const widths = lines.map(L => L.reduce((s, w) => s + w.w, 0) + sp * (L.length - 1));
  const boxW = Math.max(...widths) + 70;
  rr(540 - boxW / 2, top, boxW, boxH, 22); ctx.fillStyle = verse ? 'rgba(30,26,40,.62)' : 'rgba(40,32,28,.55)'; ctx.fill();
  ctx.strokeStyle = verse ? 'rgba(245,196,81,.55)' : 'rgba(255,255,255,.22)'; ctx.lineWidth = 3; ctx.stroke();
  ctx.font = font; ctx.direction = 'rtl'; ctx.textAlign = 'right';
  lines.forEach((L, li) => {
    let x = 540 + widths[li] / 2; const y = top + 15 + lh / 2 + li * lh + (verse ? 6 : 2);
    L.forEach(w => {
      const k = w.i == null ? seg(t, g.start - .1, g.start + .2) : seg(t, wS(w.i) - .06, wS(w.i) + .18);
      ctx.globalAlpha = clamp(alpha) * (.32 + .68 * k);
      ctx.fillStyle = w.gold ? '#f5c451' : (w.dim ? '#d9cbb0' : '#fff');
      if (w.gold && k > .5) { ctx.shadowColor = 'rgba(245,196,81,.6)'; ctx.shadowBlur = 14 * k; }
      ctx.fillText(w.d, x, y - 6 * (1 - eout(k)));
      ctx.shadowBlur = 0; x -= w.w + sp;
    });
  });
  ctx.restore();
}
function wrapLatin(s, maxW) {
  const out = []; let cur = '';
  s.split(' ').forEach(w => { const tr = cur ? cur + ' ' + w : w; if (ctx.measureText(tr).width > maxW && cur) { out.push(cur); cur = w; } else cur = tr; });
  out.push(cur); return out;
}

// ====================== camera / fx ======================
function cam(x, y, z) { CAM = { x, y, z }; ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-x, -y); }
// parallax: re-apply the current camera at strength f (0 = static, 1 = full)
function bgCam(f) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const z = 1 + (CAM.z - 1) * f;
  ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-(540 + (CAM.x - 540) * f), -(960 + (CAM.y - 960) * f));
}
function godRays(t, x, y) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(t * .03); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * Math.PI * 2, al = .045 + .03 * Math.sin(t * .8 + i * 1.7);
    ctx.fillStyle = `rgba(255,240,200,${al})`;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 1300, a, a + .12); ctx.fill();
  }
  ctx.restore();
}
function fireflies(t) {
  const r = rng(99); ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 14; i++) {
    const bx = r() * 1080, by = 1000 + r() * 500, ph = r() * 9;
    const x = bx + Math.sin(t * .6 + ph) * 40, y = by + Math.cos(t * .5 + ph) * 30, a = .5 + .5 * Math.sin(t * 3 + ph);
    const g = ctx.createRadialGradient(x, y, 0, x, y, 16); g.addColorStop(0, `rgba(255,236,150,${a})`); g.addColorStop(1, 'rgba(255,236,150,0)');
    ctx.fillStyle = g; circle(x, y, 16); ctx.fill();
  }
  ctx.restore();
}
function sparks(t, t0, x, y, seed) {
  if (t0 == null) return; const k = t - t0; if (k < 0 || k > 1.1) return;
  const r = rng(seed * 31 + 5); ctx.save(); ctx.globalCompositeOperation = 'lighter';
  // light ring
  ctx.strokeStyle = `rgba(255,220,140,${.6 * (1 - k / 1.1)})`; ctx.lineWidth = 6 * (1 - k / 1.1);
  circle(x, y, 40 + k * 260); ctx.stroke();
  for (let i = 0; i < 22; i++) {
    const a = r() * Math.PI * 2, v = 180 + r() * 320, px = x + Math.cos(a) * v * k, py = y + Math.sin(a) * v * k + 240 * k * k;
    ctx.fillStyle = `rgba(255,${200 + r() * 50 | 0},120,${1 - k / 1.1})`; circle(px, py, 3 + r() * 4); ctx.fill();
  }
  ctx.restore();
}
function motes(t, cx, cy) {
  const r = rng(77); ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 26; i++) {
    const ph = r() * 10, x = cx - 260 + r() * 520 + Math.sin(t * .4 + ph) * 30, y = cy + r() * 600 - ((t * 12 + ph * 40) % 120);
    ctx.fillStyle = `rgba(255,240,210,${.25 + .25 * Math.sin(t + ph)})`; circle(x, y, 2 + r() * 2.5); ctx.fill();
  }
  ctx.restore();
}
const GRAIN = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); const d = g.createImageData(256, 256); const r = rng(1234);
  for (let i = 0; i < d.data.length; i += 4) { const v = r() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); return c; })();
function grain(t) {
  const f = Math.floor(t * 30), r = rng(f + 1);
  ctx.save(); ctx.globalAlpha = .045; ctx.globalCompositeOperation = 'overlay';
  ctx.fillStyle = ctx.createPattern(GRAIN, 'repeat'); ctx.translate(-r() * 256, -r() * 256); ctx.fillRect(0, 0, W + 256, H + 256); ctx.restore();
}

// ====================== more environments ======================
function drawGarden(t, o) {
  const tod = o.tod || 'morning', P = TOD[tod];
  ctx.save(); bgCam(.3); drawSky(tod, t, o.sunY ?? 380, o.sunX ?? 260); if (!P.moon) godRays(t, o.sunX ?? 260, o.sunY ?? 380); ctx.restore();
  ctx.save(); bgCam(.6);
  ctx.fillStyle = mix(P.hill, '#ffffff', .2); ctx.beginPath(); ctx.moveTo(-300, 1050); ctx.quadraticCurveTo(500, 820, 1400, 1000); ctx.lineTo(1400, 1400); ctx.lineTo(-300, 1400); ctx.fill();
  drawMosque(880, 1040, mix(P.hill, '#ffffff', .4), .8); ctx.restore();
  ctx.fillStyle = P.hill; ctx.fillRect(-400, 1150, W + 800, 900);
  ctx.fillStyle = mix(P.hill, '#000000', .12); ctx.fillRect(-400, 1380, W + 800, 700);
  // path
  ctx.fillStyle = '#d8c3a0'; ctx.beginPath(); ctx.moveTo(380, 1150); ctx.lineTo(700, 1150); ctx.lineTo(1000, 2000); ctx.lineTo(80, 2000); ctx.fill();
  // trees
  const tree = (x, y, s) => {
    ctx.fillStyle = '#7a5236'; ctx.fillRect(x - 14 * s, y - 220 * s, 28 * s, 220 * s);
    ctx.fillStyle = '#4f9a4a'; circle(x, y - 270 * s, 110 * s); ctx.fill(); circle(x - 80 * s, y - 220 * s, 75 * s); ctx.fill(); circle(x + 80 * s, y - 215 * s, 80 * s); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.12)'; circle(x - 30 * s, y - 300 * s, 50 * s); ctx.fill();
    if (o.fruit) { ctx.fillStyle = '#e8573f'; const r = rng(x | 0); for (let i = 0; i < 7; i++) { circle(x + (r() - .5) * 180 * s, y - 220 * s - r() * 120 * s, 10 * s); ctx.fill(); } }
  };
  tree(130, 1300, 1.1); tree(950, 1260, .9);
  // flowers
  const r = rng(8); for (let i = 0; i < 26; i++) { const x = r() * 1080, y = 1420 + r() * 420; if (x > 250 && x < 860 && y < 1700) continue;
    ctx.fillStyle = ['#e8577a', '#f5c451', '#ffffff', '#b07ad8'][i % 4]; const sw = Math.sin(t * 2 + i) * 3; circle(x + sw, y, 9); ctx.fill(); ctx.fillStyle = '#3f7f3a'; ctx.fillRect(x - 2, y + 8, 4, 22); }
  if (o.chars) o.chars.forEach(drawChar);
  if (P.tint[1]) { ctx.fillStyle = P.tint[0]; ctx.globalAlpha = P.tint[1]; ctx.fillRect(-400, -400, W + 800, H + 800); ctx.globalAlpha = 1; }
  if (P.moon) fireflies(t);
}
function drawMosqueInterior(t, o) {
  ctx.fillStyle = '#f1e6d0'; ctx.fillRect(-400, -400, W + 800, 1800);
  // arches
  for (let i = 0; i < 4; i++) {
    const x = 70 + i * 270;
    ctx.fillStyle = '#e6d6b8'; ctx.beginPath(); ctx.moveTo(x, 1380); ctx.lineTo(x, 620); ctx.arc(x + 110, 620, 110, Math.PI, 0); ctx.lineTo(x + 220, 1380); ctx.fill();
    ctx.strokeStyle = '#c9a66e'; ctx.lineWidth = 10; ctx.stroke();
  }
  // mihrab
  ctx.fillStyle = '#2f6d5d'; ctx.beginPath(); ctx.moveTo(430, 1380); ctx.lineTo(430, 820); ctx.arc(540, 820, 110, Math.PI, 0); ctx.lineTo(650, 1380); ctx.fill();
  ctx.strokeStyle = '#e7b54a'; ctx.lineWidth = 12; ctx.stroke();
  ctx.fillStyle = '#e7b54a'; ctx.font = '700 44px Amiri'; ctx.direction = 'rtl'; ctx.textAlign = 'center'; ctx.fillText('اللَّه', 540, 880);
  // lamps
  for (let i = 0; i < 3; i++) { const x = 270 + i * 270, sw = Math.sin(t * 1.2 + i) * 2;
    ctx.strokeStyle = '#8a6a36'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + sw, 470); ctx.stroke();
    ctx.fillStyle = '#e7b54a'; ctx.beginPath(); ctx.moveTo(x - 40 + sw, 470); ctx.lineTo(x + 40 + sw, 470); ctx.lineTo(x + 20 + sw, 540); ctx.lineTo(x - 20 + sw, 540); ctx.fill();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, 520, 5, x, 520, 160); g.addColorStop(0, 'rgba(255,214,120,.5)'); g.addColorStop(1, 'rgba(255,214,120,0)'); ctx.fillStyle = g; circle(x, 520, 160); ctx.fill(); ctx.restore(); }
  // carpet rows
  ctx.fillStyle = '#9e3b34'; ctx.fillRect(-400, 1380, W + 800, 700);
  ctx.strokeStyle = 'rgba(240,200,110,.45)'; ctx.lineWidth = 6; for (let y = 1430; y < 2000; y += 130) { ctx.beginPath(); ctx.moveTo(-400, y); ctx.lineTo(1500, y); ctx.stroke(); }
  if (o.chars) o.chars.forEach(drawChar);
  motes(t, 540, 900);
}
function drawHome(t, o) {
  drawRoom(t, Object.assign({ wall: '#f3e4cc' }, o, { chars: null, rug: false }));
  // table + food
  if (o.table !== false) {
    ctx.fillStyle = '#8a5f3f'; rr(250, 1330, 580, 40, 10); ctx.fill(); ctx.fillStyle = '#6b4a33'; ctx.fillRect(290, 1370, 26, 160); ctx.fillRect(764, 1370, 26, 160);
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(420, 1318, 70, 18, 0, 0, 7); ctx.ellipse(640, 1318, 70, 18, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#d99a4a'; ctx.beginPath(); ctx.ellipse(420, 1305, 46, 16, 0, Math.PI, 0); ctx.ellipse(640, 1305, 46, 16, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#d24b3a'; circle(530, 1300, 16); ctx.fill(); ctx.fillStyle = '#f5c451'; circle(555, 1306, 12); ctx.fill();
  }
  if (o.chars) o.chars.forEach(drawChar);
}

// ====================== extra props ======================
function bookProp(h) { // open Quran in hands
  ctx.save(); ctx.translate(h.x + 10, h.y - 20);
  ctx.fillStyle = '#2f6d5d'; ctx.beginPath(); ctx.moveTo(-70, 0); ctx.lineTo(0, 14); ctx.lineTo(70, 0); ctx.lineTo(70, 50); ctx.lineTo(0, 64); ctx.lineTo(-70, 50); ctx.fill();
  ctx.fillStyle = '#fbf3df'; ctx.beginPath(); ctx.moveTo(-62, -6); ctx.lineTo(0, 8); ctx.lineTo(62, -6); ctx.lineTo(62, 42); ctx.lineTo(0, 56); ctx.lineTo(-62, 42); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 3; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-52, 6 + i * 9); ctx.lineTo(-10, 14 + i * 9); ctx.moveTo(10, 14 + i * 9); ctx.lineTo(52, 6 + i * 9); ctx.stroke(); }
  ctx.restore();
}
function bagProp(h) { ctx.save(); ctx.translate(h.x + 20, h.y + 10); ctx.fillStyle = '#c99a3e'; ctx.beginPath(); ctx.ellipse(0, 20, 34, 30, 0, 0, 7); ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 4; ctx.stroke(); ctx.fillStyle = '#8a6a36'; ctx.fillRect(-12, -14, 24, 12); ctx.restore(); }
function breadProp(h) { ctx.save(); ctx.translate(h.x + 26, h.y); ctx.fillStyle = '#d99a4a'; ctx.beginPath(); ctx.ellipse(0, 0, 44, 20, -.2, 0, 7); ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 4; ctx.stroke(); ctx.restore(); }
function canProp(h, el, t) {
  ctx.save(); ctx.translate(h.x + 30, h.y); ctx.fillStyle = '#4f8fbf'; rr(-30, -20, 70, 56, 10); ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 4; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(40, -5); ctx.lineTo(95, 30); ctx.lineWidth = 10; ctx.strokeStyle = '#4f8fbf'; ctx.stroke();
  ctx.fillStyle = 'rgba(120,190,255,.9)'; for (let i = 0; i < 6; i++) { const k = ((t * 1.5 + i / 6) % 1); circle(100 + k * 20, 40 + k * 200, 5); ctx.fill(); }
  ctx.restore();
}
const PROPS = { beads: (h, el, t) => beads(h, t), saw: sawProp, book: bookProp, bag: bagProp, bread: breadProp, can: canProp };

// ====================== poses ======================
// each returns partial char spec; scene supplies x, y, flip
const POSES = {
  stand: () => ({ legs: 'stand', armF: [.12, .04], armB: [-.08, -.04], face: { eyes: 'open', mouth: 'smile' } }),
  worried: t => ({ legs: 'sit', lean: .12 + .03 * Math.sin(t * 1.3), tilt: .28, armF: [2.2, -2.5], armB: [.3, 1.2], face: { eyes: 'open', mouth: 'worried', brow: 'worried' } }),
  think: t => ({ legs: 'stand', tilt: -.15, armF: [1.6, -2.4], armB: [-.08, -.04], face: { eyes: 'up', mouth: 'calm' } }),
  point: (t, k) => ({ legs: 'stand', lean: .04, tilt: lerp(.05, -.12, k), armF: [lerp(.12, 2.3, k), lerp(.04, 2.5, k)], face: { eyes: k > .8 ? 'happy' : 'open', mouth: k > .5 ? 'big' : 'smile' } }),
  wave: t => ({ legs: 'stand', tilt: .05, armF: [2.45, 2.85 + Math.sin(t * 7) * .3], face: { eyes: 'happy', mouth: 'big' } }),
  tasbih: () => ({ legs: 'cross', tilt: .05, armF: [.55, 1.45], armB: [.3, 1.2], prop: 'beads', face: { eyes: 'closed', mouth: 'calm' } }),
  reading: () => ({ legs: 'cross', tilt: .18, armF: [.7, 1.75], armB: [.5, 1.6], prop: 'book', face: { eyes: 'closed', mouth: 'calm' } }),
  dua: () => ({ legs: 'cross', tilt: -.12, armF: [1.05, 2.75], armB: [.85, 2.7], face: { eyes: 'closed', mouth: 'smile' } }),
  salah: (t, rk) => ({ legs: 'stand', lean: rk * 1.4, tilt: .08 * (1 - rk), armF: [lerp(.35, .05, rk), lerp(-2.0, -.05, rk)], armB: [lerp(.25, -.05, rk), lerp(-2.1, -.1, rk)], face: { eyes: 'closed', mouth: 'calm' } }),
  give: (t, k) => ({ legs: 'stand', lean: .06 * k, armF: [lerp(.12, .85, k), lerp(.04, 1.25, k)], face: { eyes: k > .6 ? 'happy' : 'open', mouth: 'big' } }),
  water: t => ({ legs: 'stand', lean: .05, armF: [1.2, 1.5], prop: 'can', face: { eyes: 'happy', mouth: 'smile' } }),
  sit: () => ({ legs: 'cross', armF: [.5, 1.3], armB: [.3, 1.2], face: { eyes: 'open', mouth: 'smile' } }),
  happy: t => ({ legs: 'stand', tilt: .04 * Math.sin(t * 3), armF: [.6, .3], armB: [-.5, -.3], face: { eyes: 'happy', mouth: 'big' } }),
  sad: t => ({ legs: 'stand', tilt: .3, lean: .05, armF: [.05, 0], armB: [-.03, 0], face: { eyes: 'open', mouth: 'worried', brow: 'worried' } }),
};
const CAST = {
  hero: {},
  wife: { s: .92, style: { dress: '#4a3f72', hijab: '#2f2a4a', apron: null, beard: false, blinkOff: 1.1 }, legs: 'dress' },
  son: { s: .62, style: { shirt: '#ee8a3a', pants: '#3a4f7a', apron: null, beard: false, hair: '#3a2a22', blinkOff: 2 } },
  boy2: { s: .58, style: { shirt: '#4f8fbf', pants: '#3a3440', apron: null, beard: false, hair: '#2a2426', blinkOff: 2.6 } },
  elder: { s: .98, style: { shirt: '#d9d2c3', apron: null, hair: '#bdb6aa', beard: true, blinkOff: .7 } },
  poor: { s: .95, style: { shirt: '#8a8f7a', pants: '#4a4a4a', apron: null, beard: true, hair: '#3a3430', blinkOff: 1.7 } },
  neighbor: { s: 1, style: { shirt: '#5a7f6a', pants: '#3a3440', apron: null, beard: true, hair: '#2a2426', blinkOff: 1.3 } },
};
// actor spec in an episode: {who:'hero', pose:'wave', x, y, flip, enter:[fromX, t0, t1], k: (t)=>0..1}
function actor(t, a, sc) {
  const base = CAST[a.who || 'hero'] || {};
  const k = typeof a.k === 'function' ? a.k(t) : (a.kAt != null ? eout(seg(t, wS(a.kAt) - .6, wS(a.kAt) - .05)) : 1);
  const pose = (POSES[a.pose || 'stand'] || POSES.stand)(t, k);
  let x = a.x ?? 540, walk = 0;
  if (a.enter) { const [fx, w0, w1] = a.enter; const t0 = sc.a + (w0 ?? .2), t1 = sc.a + (w1 ?? 2.4); const e = eout(seg(t, t0, t1)); x = lerp(fx, x, e); if (t > t0 && t < t1) walk = t * 9; }
  const spec = Object.assign({ t, y: a.y ?? 1470, s: base.s || 1, flip: a.flip, style: base.style }, pose, { x, walk });
  if (base.legs === 'dress' && spec.legs === 'stand') spec.legs = 'dress';
  if (a.face) spec.face = a.face;
  if (spec.prop && typeof spec.prop === 'string') { const pr = PROPS[spec.prop]; spec.prop = (h, el) => pr(h, el, t); }
  if (a.prop) { const pr = PROPS[a.prop]; spec.prop = (h, el) => pr(h, el, t); }
  return spec;
}

// ====================== scene kinds ======================
const SCENE_KINDS = {
  // shop exterior; sc.focus = lantern index to push into; sc.tod; sc.cast = actors
  shop(t, lt, d, sc) {
    if (sc.focus != null) { const x = LANT_X[sc.focus], k = eio(seg(lt, 0, d * .8)); cam(lerp(540, x, k), lerp(1000, 920, k), lerp(1.0, 1.45, k)); }
    else { const k = eio(seg(lt, 0, d)); cam(lerp(560, 540, k), lerp(1000, 990, k), lerp(sc.z0 ?? 1.0, sc.z1 ?? 1.08, k)); }
    const sunY = sc.sunY ?? { night: 0, predawn: 0, dawn: 760, morning: 300, afternoon: 420, sunset: 900, golden: 300 }[sc.tod];
    drawExterior(t, { tod: sc.tod, sunY, sunX: sc.sunX ?? 160, numbersOn: sc.numbersAt != null ? seg(t, wS(sc.numbersAt), wS(sc.numbersAt) + .6) : 1, chars: (sc.cast || []).map(a => actor(t, a, sc)) });
  },
  room(t, lt, d, sc) {
    const k = eio(seg(lt, 0, d)); cam(540, lerp(1060, 1110, k), lerp(1.02, 1.12, k));
    drawRoom(t, { tod: sc.tod || 'morning', rug: sc.rug, tint: sc.tint, chars: (sc.cast || []).map(a => actor(t, a, sc)) });
    if (sc.floatWords) floatingWords(t, sc.a + .3, sc.floatWords, 540, 1100);
  },
  workshop(t, lt, d, sc) {
    cam(560, 1050, lerp(1.0, 1.07, eio(seg(lt, 0, d))));
    const stopT = sc.stopAt != null ? wS(sc.stopAt) - .2 : sc.a + d * .55, sawing = t < stopT, ph = Math.sin(t * 9), look = eio(seg(t, stopT, stopT + .5));
    drawWorkshop(t, { birds: sc.birds === false ? null : stopT - .2, dust: sawing, chars: [{
      x: 340, y: 1470, t, legs: 'stand', lean: lerp(.18, 0, look), tilt: lerp(.15, -.25, look),
      armF: sawing ? [1.25 + ph * .25, 1.75 + ph * .1] : [lerp(1.25, .2, look), lerp(1.75, .1, look)], armB: [lerp(1.4, -.1, look), lerp(1.9, -.05, look)],
      prop: sawing || look < .5 ? sawProp : null, face: { eyes: look > .3 ? 'happy' : 'open', mouth: look > .3 ? 'big' : 'calm' } }] });
  },
  rooftop(t, lt, d, sc) {
    const k = eio(seg(lt, 0, d)); cam(540, lerp(1150, 1200, k), lerp(1.0, 1.12, k));
    drawRooftop(t, { chars: (sc.cast || [{ pose: 'dua', x: 500, y: 1600 }]).map(a => actor(t, a, sc)) });
    if (sc.sparkles !== false) for (let i = 0; i < 16; i++) { const q = ((lt * .35 + i / 16) % 1); sparkle(560 + Math.sin(i * 3.3) * 220, 1300 - q * 600, .5 + (i % 3) * .3, Math.sin(q * Math.PI) * .9); }
  },
  garden(t, lt, d, sc) {
    const k = eio(seg(lt, 0, d)); cam(540, lerp(1150, 1180, k), lerp(1.0, 1.1, k));
    drawGarden(t, { tod: sc.tod, fruit: sc.fruit, sunX: sc.sunX, sunY: sc.sunY, chars: (sc.cast || []).map(a => actor(t, a, sc)) });
  },
  mosque(t, lt, d, sc) {
    const k = eio(seg(lt, 0, d)); cam(540, lerp(1100, 1150, k), lerp(1.0, 1.1, k));
    drawMosqueInterior(t, { chars: (sc.cast || []).map(a => actor(t, a, sc)) });
  },
  home(t, lt, d, sc) {
    const k = eio(seg(lt, 0, d)); cam(540, lerp(1080, 1120, k), lerp(1.0, 1.08, k));
    drawHome(t, { tod: sc.tod || 'afternoon', table: sc.table, chars: (sc.cast || []).map(a => actor(t, a, sc)) });
  },
};

// ====================== captions from episode ======================
// group: {at: firstWordIndex, en, ar: 'tokens separated by spaces', verse}
// ar tokens: '*word' = gold keyword, tokens starting with ﴿ or ﴾ are ornaments (not spoken)
const GROUPS = EP.groups.map((g, k, arr) => {
  let wi = g.at;
  const words = g.ar.trim().split(/\s+/).map(tok => {
    if (/^[﴿﴾]/.test(tok)) return { d: tok, dim: true };
    const gold = tok.startsWith('*'); return { d: gold ? tok.slice(1) : tok, i: wi++, gold };
  });
  const next = k < arr.length - 1 ? arr[k + 1].at : VW.length;
  if (wi !== next) console.error(`CAPTION MISMATCH group ${k} (at ${g.at}): uses ${wi - g.at} words but next group starts at ${next}`);
  return { en: g.en, verse: g.verse, words, start: wS(g.at) - .15, end: k < arr.length - 1 ? wS(next) - .15 : VO_END + .4 };
});
const SCENES = EP.scenes.map((s, k, arr) => Object.assign({}, s, {
  a: k === 0 ? 0 : wS(s.at) - .2, b: k < arr.length - 1 ? wS(arr[k + 1].at) - .2 : TOTAL + 1,
}));
window.LANTERN_T = (EP.lanternWords || []).map(i => wS(i));
// timeline export for the audio mixer
window.TIMELINE = () => ({ total: TOTAL, lead: LEAD, scenes: SCENES.map(s => ({ a: s.a, b: Math.min(s.b, TOTAL), kind: s.kind, tod: s.tod || null })), lanterns: window.LANTERN_T });

function renderScene(sc, t) {
  ctx.save();
  const fn = (EP.custom && EP.custom[sc.kind]) || SCENE_KINDS[sc.kind];
  if (!fn) console.error('unknown scene kind ' + sc.kind); else fn(t, t - sc.a, sc.b - sc.a, sc);
  ctx.restore();
}
const OFF = [0, 1].map(() => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; });
function renderTo(c, sc, t) { const prev = ctx; ctx = c.getContext('2d'); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H); renderScene(sc, t); ctx = prev; }

function drawFrame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, W, H);
  const i = Math.max(0, SCENES.findIndex(s => t >= s.a && t < s.b));
  const sc = SCENES[i], X = .45;
  if (i > 0 && t - sc.a < X) {
    // glow-zoom transition: outgoing pushes in and fades, incoming settles from 1.06, warm flash at the middle
    const k = eio((t - sc.a) / X);
    renderTo(OFF[0], SCENES[i - 1], t); renderTo(OFF[1], sc, t);
    ctx.save(); ctx.translate(540, 960); ctx.scale(1 + .06 * k, 1 + .06 * k); ctx.translate(-540, -960); ctx.drawImage(OFF[0], 0, 0); ctx.restore();
    ctx.save(); ctx.globalAlpha = k; const s = 1.06 - .06 * k; ctx.translate(540, 960); ctx.scale(s, s); ctx.translate(-540, -960); ctx.drawImage(OFF[1], 0, 0); ctx.restore();
    ctx.fillStyle = `rgba(255,236,200,${.22 * Math.sin(k * Math.PI)})`; ctx.fillRect(0, 0, W, H);
  } else {
    renderScene(sc, t);
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  // vignette + grain
  const v = ctx.createRadialGradient(540, 960, 600, 540, 960, 1250);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.28)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  grain(t);
  // captions
  GROUPS.forEach(g => drawCaption(t, g, Math.min(seg(t, g.start - .05, g.start + .25), 1 - seg(t, g.end - .2, g.end + .05))));
  // end card
  const et = seg(t, VO_END - .4, VO_END + .4);
  if (et > 0) {
    ctx.save(); ctx.globalAlpha = et; const s = .9 + .1 * eback(et);
    ctx.translate(540, 1560); ctx.scale(s, s);
    ctx.font = '800 58px Cairo'; ctx.direction = 'rtl'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const title = EP.endTitle || '', w = ctx.measureText(title).width + 80;
    rr(-w / 2, -55, w, 110, 26); ctx.fillStyle = 'rgba(40,30,24,.85)'; ctx.fill(); ctx.strokeStyle = '#f5c451'; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.fillText(title, 0, 4);
    if (EP.endTitleEn) { ctx.font = '600 32px CairoL'; ctx.direction = 'ltr'; ctx.fillStyle = '#f5e4c2'; ctx.fillText(EP.endTitleEn, 0, 92); }
    ctx.restore();
  }
  const ct = seg(t, VO_END + .9, VO_END + 1.5);
  if (ct > 0 && EP.cta) {
    ctx.save(); ctx.globalAlpha = ct; ctx.translate(540, 1780 + 20 * (1 - eout(ct)));
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '800 40px Cairo'; ctx.direction = 'rtl'; const w1 = ctx.measureText(EP.cta[0]).width;
    ctx.font = '600 28px CairoL'; const w2 = ctx.measureText(EP.cta[1]).width; const w = Math.max(w1, w2) + 130;
    rr(-w / 2, -50, w, 104, 24); ctx.fillStyle = 'rgba(255,248,235,.92)'; ctx.fill();
    // heart
    ctx.fillStyle = '#e0546e'; ctx.save(); ctx.translate(-w / 2 + 42, -4); const hb = 1 + .08 * Math.sin(t * 6); ctx.scale(hb, hb);
    ctx.beginPath(); ctx.moveTo(0, 10); ctx.bezierCurveTo(-26, -8, -12, -26, 0, -12); ctx.bezierCurveTo(12, -26, 26, -8, 0, 10); ctx.fill(); ctx.restore();
    ctx.fillStyle = '#3a2a22'; ctx.font = '800 40px Cairo'; ctx.direction = 'rtl'; ctx.fillText(EP.cta[0], 22, -14);
    ctx.font = '600 28px CairoL'; ctx.direction = 'ltr'; ctx.fillStyle = '#6b4a33'; ctx.fillText(EP.cta[1], 22, 28);
    ctx.restore();
  }
  const fo = Math.max(1 - seg(t, 0, .4), seg(t, TOTAL - .5, TOTAL));
  if (fo > 0) { ctx.fillStyle = `rgba(0,0,0,${fo})`; ctx.fillRect(0, 0, W, H); }
}
