// Deterministic frame renderer: drawFrame(t) depends only on t (seconds, global timeline).
const cv = document.getElementById('cv');
let ctx = cv.getContext('2d');
const W = 1080, H = 1920;
const LEAD = 0.5;                 // VO starts at LEAD seconds
const VW = window.VO_WORDS;       // [{text,start,end}] (tags already filtered)
const wS = i => VW[i].start + LEAD, wE = i => VW[i].end + LEAD;
const VO_END = VW[VW.length - 1].end + LEAD;
const TOTAL = VO_END + 2.4;
window.TOTAL = TOTAL;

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
const LANT_X = [800, 670, 540, 410];
function lanternLevel(i, t) { const L = window.LANTERN_T[i]; return t < L ? 0 : clamp(eout(seg(t, L, L + .5)) * (t < L + .5 ? .7 + .3 * Math.sin((t - L) * 60) : 1)); }
function drawExterior(t, o) {
  const P = TOD[o.tod];
  drawSky(o.tod, t, o.sunY, o.sunX);
  // hills
  ctx.fillStyle = P.hill; ctx.beginPath(); ctx.moveTo(-300, 1100); ctx.quadraticCurveTo(300, 860, 1400, 1020); ctx.lineTo(1400, 1500); ctx.lineTo(-300, 1500); ctx.fill();
  drawMosque(70, 1080, mix(P.hill, '#ffffff', .25), 1);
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
  ctx.fillText('ورشة النجّار', 600, 568);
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
  for (let i = 0; i < 4; i++) {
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
    ctx.fillStyle = mix('#cbb79a', '#4a2f22', Math.max(lv, .25)); ctx.font = '800 38px Cairo'; ctx.textAlign = 'center'; ctx.direction = 'rtl'; ctx.fillText('١٢٣٤'[i], x, 1032);
    ctx.globalAlpha = 1;
  }
  // characters
  if (o.chars) o.chars.forEach(drawChar);
  // tint
  ctx.fillStyle = P.tint[0]; ctx.globalAlpha = P.tint[1]; ctx.fillRect(-400, -400, W + 800, H + 800); ctx.globalAlpha = 1;
  // lantern glow
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 4; i++) {
    const lv = lanternLevel(i, t); if (lv <= 0) continue;
    const x = LANT_X[i], pulse = 1 + .04 * Math.sin(t * 5 + i), pop = 1 + .5 * Math.max(0, 1 - (t - window.LANTERN_T[i]) / .6);
    const g = ctx.createRadialGradient(x, 900, 5, x, 900, 190 * pulse * pop);
    g.addColorStop(0, `rgba(255,214,120,${.75 * lv})`); g.addColorStop(.4, `rgba(255,170,60,${.25 * lv})`); g.addColorStop(1, 'rgba(255,150,40,0)');
    ctx.fillStyle = g; circle(x, 900, 200 * pulse * pop); ctx.fill();
  }
  ctx.globalCompositeOperation = 'source-over';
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

// ---------- script / timeline ----------
// display words map to VO word indices (i); gold = keyword.
const G = (en, ws, verse) => ({ en, verse, words: ws.map(w => typeof w === 'string' ? { d: w } : w) });
const W_ = (d, i, gold) => ({ d, i, gold });
const ORN_O = { d: '﴿', dim: true }, ORN_C = n => ({ d: '﴾' + n, dim: true });
const GROUPS = [
  [0, 4, G('Whoever wants a tranquil heart…', [W_('مَنْ', 0), W_('أَرَادَ', 1), W_('طُمَأْنِينَةَ', 2, 1), W_('القَلْبِ', 3, 1)])],
  [4, 7, G('…let him hold firmly to four causes.', [W_('فَلْيَلْزَمْ', 4), W_('أَرْبَعَةَ', 5, 1), W_('أَسْبَابٍ', 6)])],
  [7, 10, G('The first: the remembrance of Allah.', [W_('أَوَّلُهَا:', 7, 1), W_('ذِكْرُ', 8), W_('اللَّهِ', 9)])],
  [10, 12, G('Allah the Exalted says:', [W_('قَالَ', 10), W_('تَعَالَى:', 11, 1)])],
  [12, 17, G('"Unquestionably, by the remembrance of Allah hearts are assured." — Ar-Ra\'d 13:28', [ORN_O, W_('أَلَا', 12), W_('بِذِكْرِ', 13, 1), W_('اللَّهِ', 14, 1), W_('تَطْمَئِنُّ', 15, 1), W_('الْقُلُوبُ', 16), ORN_C('٢٨')], true)],
  [17, 19, G('The second: prayer.', [W_('الثَّانِي:', 17, 1), W_('الصَّلَاةُ', 18)])],
  [19, 21, G('Allah the Exalted says:', [W_('قَالَ', 19), W_('تَعَالَى:', 20, 1)])],
  [21, 24, G('"And seek help through patience and prayer." — Al-Baqarah 2:45', [ORN_O, W_('وَاسْتَعِينُوا', 21), W_('بِالصَّبْرِ', 22, 1), W_('وَالصَّلَاةِ', 23, 1), ORN_C('٤٥')], true)],
  [24, 28, G('The third: reliance upon Allah.', [W_('الثَّالِثُ:', 24, 1), W_('التَّوَكُّلُ', 25), W_('عَلَى', 26), W_('اللَّهِ', 27)])],
  [28, 30, G('Allah the Exalted says:', [W_('قَالَ', 28), W_('تَعَالَى:', 29, 1)])],
  [30, 36, G('"And whoever relies upon Allah — then He is sufficient for him." — At-Talaq 65:3', [ORN_O, W_('وَمَن', 30), W_('يَتَوَكَّلْ', 31, 1), W_('عَلَى', 32), W_('اللَّهِ', 33), W_('فَهُوَ', 34), W_('حَسْبُهُ', 35, 1), ORN_C('٣')], true)],
  [36, 38, G('The fourth: gratitude.', [W_('الرَّابِعُ:', 36, 1), W_('الشُّكْرُ', 37)])],
  [38, 40, G('Allah the Exalted says:', [W_('قَالَ', 38), W_('تَعَالَى:', 39, 1)])],
  [40, 43, G('"If you are grateful, I will surely increase you." — Ibrahim 14:7', [ORN_O, W_('لَئِن', 40), W_('شَكَرْتُمْ', 41, 1), W_('لَأَزِيدَنَّكُمْ', 42, 1), ORN_C('٧')], true)],
  [43, 49, G('So hold to them, and rejoice in a tranquil heart and abundant good.', [W_('فَالْزَمْهَا…', 43), W_('وَأَبْشِرْ', 44), W_('بِقَلْبٍ', 45), W_('مُطْمَئِنٍّ', 46, 1), W_('وَخَيْرٍ', 47, 1), W_('كَثِيرٍ', 48, 1)])],
].map(([a, b, g], k, arr) => Object.assign(g, { start: wS(a) - .15, end: k < arr.length - 1 ? wS(arr[k + 1][0]) - .15 : TOTAL - .6 }));

// scene boundaries (by first word index)
const SB = i => wS(i) - .2;
const SCENES = [
  { a: 0, b: SB(7), kind: 'extA' },
  { a: SB(7), b: SB(10), kind: 'lant', tod: 'predawn', li: 0 },
  { a: SB(10), b: SB(17), kind: 'dhikr' },
  { a: SB(17), b: SB(19), kind: 'lant', tod: 'dawn', li: 1 },
  { a: SB(19), b: SB(24), kind: 'salah' },
  { a: SB(24), b: SB(28), kind: 'lant', tod: 'morning', li: 2 },
  { a: SB(28), b: SB(36), kind: 'work' },
  { a: SB(36), b: SB(38), kind: 'lant', tod: 'afternoon', li: 3 },
  { a: SB(38), b: SB(43), kind: 'dua' },
  { a: SB(43), b: TOTAL + 1, kind: 'final' },
];
window.LANTERN_T = [wS(8), wS(18), wS(25), wS(37)];

function cam(x, y, z) { ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-x, -y); }

function renderScene(sc, t) {
  const lt = t - sc.a, d = sc.b - sc.a;
  ctx.save();
  if (sc.kind === 'extA') {
    const z = lerp(1.0, 1.08, eio(seg(t, 0, sc.b)));
    cam(540, 1000, z);
    drawExterior(t, {
      tod: 'night', numbersOn: seg(t, wS(5), wS(5) + .6), chars: [{
        x: 150, y: 1456, t, legs: 'sit', lean: .12, tilt: .28, armF: [2.2, -2.5], armB: [.3, 1.2],
        face: { eyes: 'open', mouth: 'worried', brow: 'worried' }
      }]
    });
  } else if (sc.kind === 'lant') {
    const x = LANT_X[sc.li], k = eio(seg(lt, 0, d * .8));
    cam(lerp(540, x, k), lerp(1000, 920, k), lerp(1.0, 1.45, k));
    const sunY = { predawn: 0, dawn: 760, morning: 300, afternoon: 420 }[sc.tod];
    drawExterior(t, {
      tod: sc.tod, sunY, sunX: 160, chars: [{
        x: 200, y: 1456, t, legs: 'stand', lean: .04, tilt: -.12, armF: [2.3, 2.5], armB: [-.1, -.05],
        face: { eyes: 'open', mouth: 'smile' }
      }]
    });
  } else if (sc.kind === 'dhikr') {
    cam(540, lerp(1060, 1120, eio(seg(lt, 0, d))), lerp(1.02, 1.14, eio(seg(lt, 0, d))));
    drawRoom(t, {
      tod: 'dawn', tint: ['#ffb070', .06], chars: [{
        x: 520, y: 1520, t, legs: 'cross', tilt: .05, armF: [.55, 1.45], armB: [.3, 1.2], prop: h => beads(h, t),
        face: { eyes: 'closed', mouth: 'calm' }
      }]
    });
    floatingWords(t, sc.a + .3, ['الله', 'سبحان الله', 'الحمد لله', 'لا إله إلا الله', 'الله أكبر', 'أستغفر الله', 'سبحان الله'], 540, 1100);
  } else if (sc.kind === 'salah') {
    cam(540, 1080, lerp(1.0, 1.08, eio(seg(lt, 0, d))));
    const rk = eio(seg(t, wS(22) - .2, wS(22) + .4)) * (1 - eio(seg(t, wE(23) + .1, wE(23) + .7)));
    const qiy = [.35, -2.0], ruk = [.05, -.05];
    drawRoom(t, {
      tod: 'morning', rug: true, chars: [{
        x: 470, y: 1500, t, legs: 'stand', lean: rk * 1.4, tilt: .08 * (1 - rk),
        armF: [lerp(qiy[0], ruk[0], rk), lerp(qiy[1], ruk[1], rk)], armB: [lerp(.25, -.05, rk), lerp(-2.1, -.1, rk)],
        face: { eyes: 'closed', mouth: 'calm' }
      }]
    });
  } else if (sc.kind === 'work') {
    cam(560, 1050, lerp(1.0, 1.07, eio(seg(lt, 0, d))));
    const stopT = wS(34) - .2, sawing = t < stopT;
    const ph = Math.sin(t * 9);
    const look = eio(seg(t, stopT, stopT + .5));
    drawWorkshop(t, {
      birds: stopT - .2, dust: sawing, chars: [{
        x: 340, y: 1470, t, legs: 'stand', lean: lerp(.18, 0, look), tilt: lerp(.15, -.25, look),
        armF: sawing ? [1.25 + ph * .25, 1.75 + ph * .1] : [lerp(1.25, .2, look), lerp(1.75, .1, look)],
        armB: [lerp(1.4, -.1, look), lerp(1.9, -.05, look)],
        prop: sawing || look < .5 ? sawProp : null,
        face: { eyes: look > .3 ? 'happy' : 'open', mouth: look > .3 ? 'big' : 'calm' }
      }]
    });
  } else if (sc.kind === 'dua') {
    cam(540, lerp(1150, 1200, eio(seg(lt, 0, d))), lerp(1.0, 1.12, eio(seg(lt, 0, d))));
    drawRooftop(t, {
      chars: [{
        x: 500, y: 1600, t, legs: 'cross', tilt: -.12, armF: [1.05, 2.75], armB: [.85, 2.7],
        face: { eyes: 'closed', mouth: 'smile' }
      }]
    });
    for (let i = 0; i < 16; i++) { const k = ((lt * .35 + i / 16) % 1); sparkle(560 + Math.sin(i * 3.3) * 220, 1300 - k * 600, .5 + (i % 3) * .3, Math.sin(k * Math.PI) * .9); }
  } else if (sc.kind === 'final') {
    const k = eio(seg(lt, 0, 3));
    cam(lerp(560, 540, k), lerp(980, 1010, k), lerp(1.12, 1.0, k));
    const wk = seg(t, sc.a + .2, sc.a + 2.6), arrive = eout(wk);
    const walking = wk > 0 && wk < 1;
    const wave = t > sc.a + 2.2;
    drawExterior(t, {
      tod: 'golden', sunY: 300, sunX: 200, chars: [
        { x: lerp(-160, 330, arrive), y: 1560, s: .92, t, legs: 'dress', walk: walking ? t * 9 : 0, style: { dress: '#4a3f72', hijab: '#2f2a4a', apron: null, beard: false, blinkOff: 1.1 }, armF: [.2, .1], armB: [-.1, -.05], face: { eyes: 'open', mouth: 'smile' } },
        { x: lerp(-330, 180, arrive), y: 1580, s: .62, t, legs: 'stand', walk: walking ? t * 11 : 0, style: { shirt: '#ee8a3a', pants: '#3a4f7a', apron: null, beard: false, hair: '#3a2a22', blinkOff: 2 }, armF: wave ? [2.5, 2.9 + Math.sin(t * 8) * .3] : [.2, .1], face: { eyes: 'open', mouth: 'big' } },
        { x: 760, y: 1470, t, legs: 'stand', flip: true, tilt: .05, armF: wave ? [2.45, 2.85 + Math.sin(t * 7) * .3] : [.15, .05], face: { eyes: wave ? 'happy' : 'open', mouth: 'big' } },
      ]
    });
  }
  ctx.restore();
}

function drawFrame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, W, H);
  const i = SCENES.findIndex(s => t >= s.a && t < s.b);
  const sc = SCENES[Math.max(0, i)];
  renderScene(sc, t);
  // crossfade from previous scene
  const X = .35;
  if (i > 0 && t - sc.a < X) {
    const k = (t - sc.a) / X;
    ctx.save(); ctx.globalAlpha = 1 - eio(k);
    // draw previous scene on offscreen
    off.ctx.setTransform(1, 0, 0, 1, 0, 0); off.ctx.clearRect(0, 0, W, H);
    const saved = ctxSwap(off.ctx); renderScene(SCENES[i - 1], t); ctxSwap(saved);
    ctx.drawImage(off.cv, 0, 0); ctx.restore();
  }
  // vignette
  const v = ctx.createRadialGradient(540, 960, 600, 540, 960, 1250);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.28)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  // captions
  GROUPS.forEach(g => {
    const a = Math.min(seg(t, g.start - .05, g.start + .25), 1 - seg(t, g.end - .2, g.end + .05));
    drawCaption(t, g, a);
  });
  // end title
  const et = seg(t, VO_END - .6, VO_END + .2);
  if (et > 0) {
    ctx.save(); ctx.globalAlpha = et; const s = .9 + .1 * eback(et);
    ctx.translate(540, 1690); ctx.scale(s, s);
    ctx.font = '800 58px Cairo'; ctx.direction = 'rtl'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const w = ctx.measureText('أربعة أسباب لطمأنينة القلب').width + 80;
    rr(-w / 2, -55, w, 110, 26); ctx.fillStyle = 'rgba(40,30,24,.82)'; ctx.fill(); ctx.strokeStyle = '#f5c451'; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.fillText('أربعة أسباب لطمأنينة القلب', 0, 4);
    ctx.restore();
  }
  // fade in/out
  const fo = Math.max(1 - seg(t, 0, .4), seg(t, TOTAL - .5, TOTAL));
  if (fo > 0) { ctx.fillStyle = `rgba(0,0,0,${fo})`; ctx.fillRect(0, 0, W, H); }
}
const off = (() => { const c = document.createElement('canvas'); c.width = W; c.height = H; return { cv: c, ctx: c.getContext('2d') }; })();
let mainCtx = ctx;
function ctxSwap(c) { const prev = ctx; ctx = c; return prev; }
