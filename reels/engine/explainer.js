// Explainer engine: flat infographic style (title on top, illustration in the middle, caption in the lower third).
// Deterministic: drawFrame(t) depends only on t. Episode = window.EP (groups + scenes), timings = window.VO_WORDS.
const cv = document.getElementById('cv');
let ctx = cv.getContext('2d');
const W = 1080, H = 1920;
const EP = window.EP, VW = window.VO_WORDS, LEAD = EP.lead ?? 0.4;
const wS = i => VW[Math.min(i, VW.length - 1)].start + LEAD, wE = i => VW[Math.min(i, VW.length - 1)].end + LEAD;
const VO_END = wE(VW.length - 1);
const TOTAL = VO_END + (EP.tail ?? 3);
window.TOTAL = TOTAL;

// ---------- helpers ----------
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const eio = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
const eout = k => 1 - Math.pow(1 - k, 3);
const eback = k => { k = clamp(k); const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };
const pop = (t, t0, d = .45) => eback(seg(t, t0, t0 + d));
function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function circle(x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); }
function shadow(blur = 24, oy = 10, c = 'rgba(20,25,60,.28)') { ctx.shadowColor = c; ctx.shadowBlur = blur; ctx.shadowOffsetY = oy; }
function noShadow() { ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0; }
function withT(x, y, s, rot, fn) { ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); if (s !== 1) ctx.scale(s, s); fn(); ctx.restore(); }
const NAVY = '#1d2756', GOLD = '#f6b81e', HONEY = '#f2a516', HONEY2 = '#c96f05', CREAM = '#fff6dc';

// ---------- groups (captions) ----------
const isTag = w => w.startsWith('[') || w.endsWith(']');
let wi = 0;
const GROUPS = EP.groups.map(g => { const n = g.vo.split(/\s+/).filter(w => w && !isTag(w)).length; const r = { ...g, i0: wi, i1: wi + n - 1 }; wi += n; return r; });
if (wi !== VW.length) console.error(`WORD COUNT MISMATCH script ${wi} vs words.js ${VW.length}`);
const gS = i => wS(GROUPS[Math.min(i, GROUPS.length - 1)].i0), gE = i => wE(GROUPS[Math.min(i, GROUPS.length - 1)].i1);
GROUPS.forEach((g, i) => { g.a = i === 0 ? 0 : gS(i) - .12; });
GROUPS.forEach((g, i) => { g.b = i < GROUPS.length - 1 ? GROUPS[i + 1].a : TOTAL; });

// ---------- text ----------
function font(w, px, fam = 'Baloo') { ctx.font = `${w} ${px}px ${fam}`; }
function wrap(text, maxW) {
  const words = text.split(' '), lines = []; let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
  if (cur) lines.push(cur); return lines;
}
// outlined text (title / caption style). dir: 'rtl' | 'ltr'
function otext(text, x, y, { px = 60, w = 800, fam = 'Baloo', fill = '#fff', stroke = NAVY, sw = 12, maxW = 940, lh = 1.25, dir = 'rtl', align = 'center', alpha = 1, shadowOn = true } = {}) {
  ctx.save(); ctx.globalAlpha *= alpha; font(w, px, fam); ctx.direction = dir; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  const lines = wrap(text, maxW); const y0 = y - (lines.length - 1) * px * lh / 2;
  lines.forEach((l, k) => {
    const yy = y0 + k * px * lh;
    if (shadowOn) { ctx.fillStyle = 'rgba(15,20,50,.35)'; ctx.lineWidth = sw; ctx.strokeStyle = 'rgba(15,20,50,.35)'; ctx.strokeText(l, x, yy + px * .09); }
    if (sw) { ctx.lineWidth = sw; ctx.strokeStyle = stroke; ctx.strokeText(l, x, yy); }
    ctx.fillStyle = fill; ctx.fillText(l, x, yy);
  });
  ctx.restore(); return lines.length;
}
function ptext(text, x, y, px, color = NAVY, w = 700, dir = 'rtl', align = 'center', fam = 'Baloo') { font(w, px, fam); ctx.direction = dir; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillStyle = color; ctx.fillText(text, x, y); }

// ---------- backgrounds ----------
function bgRays(t, c1, c2, cx = 540, cy = 860) {
  ctx.fillStyle = c1; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(t * .05); ctx.fillStyle = c2;
  for (let i = 0; i < 18; i++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 2400, (i / 18) * Math.PI * 2, (i / 18 + 1 / 36) * Math.PI * 2); ctx.closePath(); ctx.fill(); }
  ctx.restore();
  const g = ctx.createRadialGradient(cx, cy, 100, cx, cy, 1300); g.addColorStop(0, 'rgba(255,255,255,.18)'); g.addColorStop(1, 'rgba(0,0,0,.28)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
function bgCork() {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#9a6a3c'); g.addColorStop(1, '#7a5130'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const r = rng(7); for (let i = 0; i < 1400; i++) { ctx.fillStyle = r() < .5 ? 'rgba(60,35,15,.22)' : 'rgba(255,220,170,.10)'; ctx.fillRect(r() * W, r() * H, 2 + r() * 4, 2 + r() * 3); }
  vignette(.35);
}
function bgNavy(t) {
  ctx.fillStyle = '#1b2350'; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(255,255,255,.05)'; ctx.lineWidth = 2;
  for (let x = 0; x < W; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  for (let y = 0; y < H; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  vignette(.4);
}
function bgKitchen() {
  ctx.fillStyle = '#efe3cf'; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(150,120,90,.25)'; ctx.lineWidth = 3;
  for (let y = 0, row = 0; y < H; y += 70, row++) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    for (let x = (row % 2) * 90; x < W; x += 180) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 70); ctx.stroke(); } }
  vignette(.25);
}
function shelf(y) { shadow(20, 12); ctx.fillStyle = '#8a5a33'; ctx.fillRect(0, y, W, 38); noShadow(); ctx.fillStyle = '#a8703f'; ctx.fillRect(0, y, W, 10); }
function bgTomb(t) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#6b4220'); g.addColorStop(.5, '#b9813f'); g.addColorStop(1, '#5e3a1c'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // stone blocks
  ctx.strokeStyle = 'rgba(60,35,15,.35)'; ctx.lineWidth = 4;
  for (let y = 0, row = 0; y < H; y += 150, row++) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    for (let x = (row % 2) * 130; x < W; x += 260) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 150); ctx.stroke(); } }
  // painted band (abstract geometric motif, original)
  for (const by of [330, 1250]) {
    ctx.fillStyle = 'rgba(40,90,110,.55)'; ctx.fillRect(0, by, W, 64); ctx.fillStyle = 'rgba(200,60,40,.5)'; ctx.fillRect(0, by + 64, W, 14);
    ctx.fillStyle = 'rgba(245,215,150,.7)';
    for (let x = -20; x < W; x += 80) { ctx.beginPath(); ctx.moveTo(x, by + 54); ctx.lineTo(x + 40, by + 10); ctx.lineTo(x + 80, by + 54); ctx.closePath(); ctx.fill(); }
  }
  // torch light flicker
  const f = .85 + .15 * Math.sin(t * 13) * Math.sin(t * 7.3);
  for (const [x, y] of [[90, 720], [990, 720]]) {
    const lg = ctx.createRadialGradient(x, y, 10, x, y, 520 * f); lg.addColorStop(0, 'rgba(255,200,90,.55)'); lg.addColorStop(1, 'rgba(255,160,60,0)'); ctx.fillStyle = lg; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#4a2c14'; ctx.fillRect(x - 12, y, 24, 90);
    ctx.fillStyle = '#ffb030'; ctx.beginPath(); ctx.moveTo(x - 22, y); ctx.quadraticCurveTo(x, y - 90 * f, x + 22, y); ctx.fill();
    ctx.fillStyle = '#fff1a0'; ctx.beginPath(); ctx.moveTo(x - 10, y); ctx.quadraticCurveTo(x, y - 45 * f, x + 10, y); ctx.fill();
  }
  ctx.fillStyle = '#4b2e16'; ctx.fillRect(0, 1180, W, H - 1180); ctx.fillStyle = 'rgba(255,210,140,.12)'; ctx.fillRect(0, 1180, W, 8);
  vignette(.55);
}
function bgMeadow(t, tone = 'day') {
  const sky = tone === 'golden' ? ['#7cc4f2', '#ffe8b0'] : ['#6cc0f5', '#dff3ff'];
  const g = ctx.createLinearGradient(0, 0, 0, 1250); g.addColorStop(0, sky[0]); g.addColorStop(1, sky[1]); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (tone === 'golden') { const s = ctx.createRadialGradient(820, 520, 20, 820, 520, 420); s.addColorStop(0, 'rgba(255,245,200,1)'); s.addColorStop(.25, 'rgba(255,220,130,.6)'); s.addColorStop(1, 'rgba(255,220,130,0)'); ctx.fillStyle = s; ctx.fillRect(0, 0, W, H); }
  cloud(200 + t * 8 % 1300 - 100, 380, 1); cloud(760 - t * 5 % 1300 + 200, 250, .8);
  hill(1150, '#8fd16a', 0); hill(1240, '#6dba4e', 2.2); ctx.fillStyle = '#5aa63e'; ctx.fillRect(0, 1330, W, H - 1330);
}
function cloud(x, y, s) { withT(x, y, s, 0, () => { ctx.fillStyle = '#fff'; for (const [dx, dy, r] of [[-70, 10, 50], [0, -15, 70], [75, 8, 52], [-20, 25, 50], [40, 25, 48]]) { circle(dx, dy, r); ctx.fill(); } }); }
function hill(y, c, ph) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(0, y); for (let x = 0; x <= W; x += 30) ctx.lineTo(x, y + Math.sin(x / 210 + ph) * 40); ctx.lineTo(W, H); ctx.fill(); }
function bgSunset(t) {
  const g = ctx.createLinearGradient(0, 0, 0, 1300); g.addColorStop(0, '#3b2c7a'); g.addColorStop(.55, '#c2589a'); g.addColorStop(1, '#ffb36b'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const s = ctx.createRadialGradient(540, 1180, 30, 540, 1180, 520); s.addColorStop(0, 'rgba(255,230,160,1)'); s.addColorStop(.3, 'rgba(255,190,120,.5)'); s.addColorStop(1, 'rgba(255,190,120,0)'); ctx.fillStyle = s; ctx.fillRect(0, 0, W, H);
  hill(1180, '#5b3b7c', 1); hill(1260, '#40285e', 3); ctx.fillStyle = '#2f1d48'; ctx.fillRect(0, 1330, W, H - 1330);
}
function bgNight(t) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0b1233'); g.addColorStop(1, '#27306a'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const r = rng(3); for (let i = 0; i < 140; i++) { const x = r() * W, y = r() * 1300, a = .4 + .6 * Math.abs(Math.sin(t * (1 + r() * 2) + i)); ctx.fillStyle = `rgba(255,255,230,${a})`; circle(x, y, 1 + r() * 2.4); ctx.fill(); }
  ctx.fillStyle = '#fff3cf'; circle(860, 300, 62); ctx.fill(); ctx.fillStyle = '#121a42'; circle(888, 282, 56); ctx.fill();
  hill(1320, '#161d48', 1); ctx.fillStyle = '#10163a'; ctx.fillRect(0, 1380, W, H);
}
function bgSoft(c1, c2) { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); vignette(.2); }
function vignette(a) { const g = ctx.createRadialGradient(540, 900, 400, 540, 900, 1250); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }

// ---------- illustrations ----------
function honeyJar(x, y, s, { glow = 0, crystal = 0, label = 'عسل', fill = .78, lidOpen = 0 } = {}) {
  withT(x, y, s, 0, () => {
    if (glow) { const g = ctx.createRadialGradient(0, 0, 40, 0, 0, 420); g.addColorStop(0, `rgba(255,200,80,${.55 * glow})`); g.addColorStop(1, 'rgba(255,200,80,0)'); ctx.fillStyle = g; ctx.fillRect(-450, -450, 900, 900); }
    shadow(30, 18);
    rr(-150, -170, 300, 360, 60); ctx.fillStyle = 'rgba(230,245,255,.35)'; ctx.fill(); noShadow();
    // honey
    ctx.save(); rr(-140, -160, 280, 340, 52); ctx.clip();
    const top = 180 - 340 * fill; const hg = ctx.createLinearGradient(0, top, 0, 180); hg.addColorStop(0, '#ffc23a'); hg.addColorStop(1, HONEY2); ctx.fillStyle = hg; ctx.fillRect(-150, top, 300, 400);
    if (crystal) { const r = rng(11); ctx.fillStyle = `rgba(255,240,200,${.55 * crystal})`; for (let i = 0; i < 260; i++) { ctx.fillRect(-140 + r() * 280, top + r() * (180 - top), 3 + r() * 5, 3 + r() * 5); } }
    ctx.fillStyle = 'rgba(255,255,255,.25)'; rr(-118, -140, 34, 290, 17); ctx.fill();
    ctx.restore();
    ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(255,255,255,.7)'; rr(-150, -170, 300, 360, 60); ctx.stroke();
    // lid
    withT(0, -186 - lidOpen * 90, 1, -lidOpen * .35, () => { shadow(10, 6); const lg = ctx.createLinearGradient(0, -34, 0, 34); lg.addColorStop(0, '#e8b84a'); lg.addColorStop(1, '#a87412'); ctx.fillStyle = lg; rr(-128, -34, 256, 68, 16); ctx.fill(); noShadow();
      ctx.strokeStyle = 'rgba(90,55,5,.35)'; ctx.lineWidth = 3; for (let i = -110; i <= 110; i += 22) { ctx.beginPath(); ctx.moveTo(i, -26); ctx.lineTo(i, 26); ctx.stroke(); } });
    // label
    if (label) { shadow(8, 4); ctx.fillStyle = CREAM; rr(-104, -20, 208, 104, 12); ctx.fill(); noShadow(); ctx.strokeStyle = '#8a5a1a'; ctx.lineWidth = 4; rr(-94, -10, 188, 84, 8); ctx.stroke();
      ptext(label, 0, 32, 54, '#6b3d0c', 800); }
  });
}
function amphora(x, y, s, { glow = 0, open = 0 } = {}) {
  withT(x, y, s, 0, () => {
    if (glow) { const g = ctx.createRadialGradient(0, -200, 20, 0, -200, 380); g.addColorStop(0, `rgba(255,205,90,${.75 * glow})`); g.addColorStop(1, 'rgba(255,205,90,0)'); ctx.fillStyle = g; ctx.fillRect(-420, -620, 840, 840); }
    shadow(30, 16, 'rgba(0,0,0,.45)');
    const body = () => { ctx.beginPath(); ctx.moveTo(-60, -230); ctx.bezierCurveTo(-60, -170, -190, -150, -185, -20); ctx.bezierCurveTo(-180, 120, -90, 200, 0, 205); ctx.bezierCurveTo(90, 200, 180, 120, 185, -20); ctx.bezierCurveTo(190, -150, 60, -170, 60, -230); ctx.closePath(); };
    body(); const g = ctx.createLinearGradient(-190, 0, 190, 0); g.addColorStop(0, '#7b3f1e'); g.addColorStop(.45, '#c4733c'); g.addColorStop(1, '#6e3519'); ctx.fillStyle = g; ctx.fill(); noShadow();
    ctx.strokeStyle = 'rgba(40,20,10,.55)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-178, -40); ctx.bezierCurveTo(-60, -10, 60, -10, 178, -40); ctx.stroke();
    ctx.strokeStyle = 'rgba(250,215,150,.65)'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-170, 20); ctx.bezierCurveTo(-60, 50, 60, 50, 170, 20); ctx.stroke();
    ctx.fillStyle = 'rgba(250,215,150,.7)'; for (let i = -3; i <= 3; i++) { circle(i * 45, 85 - Math.abs(i) * 6, 9); ctx.fill(); }
    // handles
    ctx.strokeStyle = '#8a4823'; ctx.lineWidth = 18; ctx.lineCap = 'round';
    for (const sx of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sx * 62, -205); ctx.quadraticCurveTo(sx * 150, -215, sx * 140, -120); ctx.stroke(); }
    // rim + lid
    ctx.fillStyle = '#9a5228'; rr(-78, -250, 156, 34, 10); ctx.fill();
    if (open > 0) { ctx.fillStyle = '#ffc23a'; rr(-58, -248, 116, 16, 8); ctx.fill(); }
    withT(0, -262 - open * 70, 1, open * .5, () => { ctx.fillStyle = '#5b3418'; rr(-70, -18, 140, 30, 12); ctx.fill(); ctx.fillStyle = '#7b4a26'; circle(0, -22, 16); ctx.fill(); });
  });
}
function bee(x, y, s, t, rot = 0) {
  withT(x, y, s, rot, () => {
    const fl = Math.sin(t * 55) * .5;
    ctx.fillStyle = 'rgba(220,240,255,.75)'; ctx.strokeStyle = 'rgba(120,150,190,.8)'; ctx.lineWidth = 3;
    for (const sx of [-1, 1]) { ctx.save(); ctx.translate(-6, -26); ctx.rotate(sx * (.5 + fl * .4) - .2); ctx.beginPath(); ctx.ellipse(sx * 4, -28, 22, 36, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); }
    shadow(8, 4); ctx.fillStyle = '#ffcb2e'; ctx.beginPath(); ctx.ellipse(0, 0, 58, 40, 0, 0, 7); ctx.fill(); noShadow();
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, 58, 40, 0, 0, 7); ctx.clip(); ctx.fillStyle = '#2b2118'; for (const sx of [-22, 2, 26]) ctx.fillRect(sx - 7, -45, 14, 90); ctx.restore();
    ctx.fillStyle = '#2b2118'; ctx.beginPath(); ctx.moveTo(-58, -6); ctx.lineTo(-76, 0); ctx.lineTo(-58, 6); ctx.fill();
    ctx.fillStyle = '#2b2118'; circle(52, -4, 26); ctx.fill();
    ctx.fillStyle = '#fff'; circle(60, -10, 9); ctx.fill(); ctx.fillStyle = '#111'; circle(62, -10, 4.5); ctx.fill();
    ctx.strokeStyle = '#2b2118'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(56, -26); ctx.quadraticCurveTo(62, -48, 76, -52); ctx.stroke(); circle(77, -52, 5); ctx.fillStyle = '#2b2118'; ctx.fill();
  });
}
function flower(x, y, s, c, t = 0) {
  withT(x, y, s, Math.sin(t * 1.5 + x) * .06, () => {
    ctx.strokeStyle = '#3d8a35'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 110); ctx.stroke();
    ctx.fillStyle = c; for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; circle(Math.cos(a) * 30, Math.sin(a) * 30, 24); ctx.fill(); }
    ctx.fillStyle = '#ffd23a'; circle(0, 0, 20); ctx.fill(); ctx.fillStyle = '#e09a10'; circle(0, 0, 9); ctx.fill();
  });
}
function pill(x, y, text, { px = 36, bg = '#fff', fg = NAVY, border = NAVY, a = 1, s = 1, dir = 'rtl' } = {}) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
  font(800, px); ctx.direction = dir; const w = ctx.measureText(text).width + px * 1.3, h = px * 1.6;
  shadow(10, 5); ctx.fillStyle = bg; rr(-w / 2, -h / 2, w, h, h / 2); ctx.fill(); noShadow();
  ctx.lineWidth = 5; ctx.strokeStyle = border; rr(-w / 2, -h / 2, w, h, h / 2); ctx.stroke();
  ptext(text, 0, 2, px, fg, 800, dir); ctx.restore();
}
function arrow(x1, y1, x2, y2, k = 1, c = NAVY) {
  if (k <= 0) return; const x = lerp(x1, x2, k), y = lerp(y1, y2, k);
  ctx.strokeStyle = c; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x, y); ctx.stroke();
  const a = Math.atan2(y2 - y1, x2 - x1); ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * 14, y + Math.sin(a) * 14); ctx.lineTo(x + Math.cos(a + 2.5) * 22, y + Math.sin(a + 2.5) * 22); ctx.lineTo(x + Math.cos(a - 2.5) * 22, y + Math.sin(a - 2.5) * 22); ctx.fill();
}
function badge(x, y, r, text, s = 1) { if (s <= 0) return; withT(x, y, s, 0, () => { shadow(14, 7); ctx.fillStyle = GOLD; circle(0, 0, r); ctx.fill(); noShadow(); ctx.lineWidth = 7; ctx.strokeStyle = NAVY; circle(0, 0, r); ctx.stroke(); ptext(text, 0, 4, r * 1.05, NAVY, 800); }); }
function check(x, y, r, ok, s = 1) { if (s <= 0) return; withT(x, y, s, 0, () => { ctx.fillStyle = ok ? '#2fb565' : '#e5483f'; circle(0, 0, r); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = r * .24; ctx.lineCap = 'round'; ctx.beginPath();
  if (ok) { ctx.moveTo(-r * .45, 0); ctx.lineTo(-r * .1, r * .35); ctx.lineTo(r * .5, -r * .35); } else { ctx.moveTo(-r * .38, -r * .38); ctx.lineTo(r * .38, r * .38); ctx.moveTo(r * .38, -r * .38); ctx.lineTo(-r * .38, r * .38); } ctx.stroke(); }); }
function card(x, y, w, h, s, drawIn, { bg = '#fff', border = NAVY, rot = 0 } = {}) {
  if (s <= 0) return; withT(x, y, s, rot, () => { shadow(22, 10); ctx.fillStyle = bg; rr(-w / 2, -h / 2, w, h, 26); ctx.fill(); noShadow(); ctx.lineWidth = 6; ctx.strokeStyle = border; rr(-w / 2, -h / 2, w, h, 26); ctx.stroke(); drawIn(); });
}
function polaroid(x, y, w, h, rot, s, drawIn) {
  if (s <= 0) return;
  withT(x, y, s, rot, () => {
    shadow(30, 16, 'rgba(0,0,0,.4)'); ctx.fillStyle = '#fbfaf5'; ctx.fillRect(-w / 2 - 26, -h / 2 - 26, w + 52, h + 120); noShadow();
    ctx.save(); ctx.beginPath(); ctx.rect(-w / 2, -h / 2, w, h); ctx.clip(); drawIn(w, h); ctx.restore();
    // pin
    shadow(6, 4); ctx.fillStyle = '#d8312b'; circle(0, -h / 2 - 34, 17); ctx.fill(); noShadow(); ctx.fillStyle = 'rgba(255,255,255,.6)'; circle(-5, -h / 2 - 39, 5); ctx.fill();
  });
}
function fileCard(x, y, w, title, sub, stamp, s = 1) {
  if (s <= 0) return;
  withT(x, y, s, 0, () => {
    shadow(16, 8); ctx.fillStyle = '#f6e7c4'; ctx.beginPath(); ctx.moveTo(-w / 2, -60); ctx.lineTo(w / 2 - 180, -60); ctx.lineTo(w / 2 - 150, -92); ctx.lineTo(w / 2, -92); ctx.lineTo(w / 2, 80); ctx.lineTo(-w / 2, 80); ctx.closePath(); ctx.fill(); noShadow();
    ctx.strokeStyle = 'rgba(140,100,50,.35)'; ctx.lineWidth = 2; for (let yy = 20; yy < 80; yy += 28) { ctx.beginPath(); ctx.moveTo(-w / 2 + 30, yy); ctx.lineTo(w / 2 - 30, yy); ctx.stroke(); }
    ptext(title, w / 2 - 40, -22, 54, NAVY, 800, 'rtl', 'right');
    if (sub) ptext(sub, w / 2 - 40, 38, 32, '#b5432f', 600, 'ltr', 'right', 'CairoL');
    if (stamp) withT(-w / 2 + 120, 0, 1, -.15, () => { ctx.strokeStyle = '#d23a2e'; ctx.lineWidth = 6; rr(-90, -36, 180, 72, 12); ctx.stroke(); ptext(stamp, 0, 2, 38, '#d23a2e', 800); });
  });
}
function bacteria(x, y, s, dry, t) {
  withT(x, y, s, Math.sin(t * 2) * .08 * (1 - dry), () => {
    const sx = 1 - dry * .45, sy = 1 - dry * .2;
    ctx.save(); ctx.scale(sx, sy);
    ctx.fillStyle = dry > .5 ? '#9aa36a' : '#69c96b'; ctx.strokeStyle = '#2f7a3a'; ctx.lineWidth = 6;
    ctx.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2, r = 70 + Math.sin(a * 5 + t * 3) * 6 * (1 - dry) + (dry ? Math.sin(a * 11) * 10 * dry : 0); ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r * 1.35, Math.sin(a) * r); } ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
    // face
    ctx.fillStyle = '#123'; if (dry > .5) { ctx.lineWidth = 5; ctx.strokeStyle = '#123'; for (const ex of [-26, 26]) { ctx.beginPath(); ctx.moveTo(ex - 9, -14); ctx.lineTo(ex + 9, -2); ctx.moveTo(ex + 9, -14); ctx.lineTo(ex - 9, -2); ctx.stroke(); } }
    else { circle(-26, -8, 9); ctx.fill(); circle(26, -8, 9); ctx.fill(); }
    ctx.lineWidth = 5; ctx.strokeStyle = '#123'; ctx.beginPath(); if (dry > .5) { ctx.moveTo(-18, 30); ctx.quadraticCurveTo(0, 18, 18, 30); } else { ctx.moveTo(-18, 20); ctx.quadraticCurveTo(0, 34, 18, 20); } ctx.stroke();
  });
}
function drop(x, y, s, c = '#4fb3f5') { withT(x, y, s, 0, () => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(0, -30); ctx.bezierCurveTo(18, -6, 22, 8, 22, 14); ctx.arc(0, 14, 22, 0, Math.PI); ctx.bezierCurveTo(-22, 8, -18, -6, 0, -30); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.55)'; circle(-7, 10, 6); ctx.fill(); }); }
function orange(x, y, s) { withT(x, y, s, 0, () => { shadow(10, 5); ctx.fillStyle = '#ff9a1f'; circle(0, 0, 60); ctx.fill(); noShadow(); ctx.fillStyle = '#ffbb55'; circle(-18, -18, 18); ctx.fill(); ctx.fillStyle = '#3d9a3a'; ctx.beginPath(); ctx.ellipse(18, -62, 22, 10, -.5, 0, 7); ctx.fill(); }); }
function spoon(x, y, s, fill = 0, rot = 0) {
  withT(x, y, s, rot, () => {
    shadow(14, 8); const g = ctx.createLinearGradient(-120, 0, 120, 0); g.addColorStop(0, '#c9cfd8'); g.addColorStop(.5, '#f4f6f9'); g.addColorStop(1, '#a9b0bb'); ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(-130, 0, 110, 72, 0, 0, 7); ctx.fill(); rr(-30, -18, 330, 36, 18); ctx.fill(); noShadow();
    if (fill > 0) { ctx.save(); ctx.beginPath(); ctx.ellipse(-130, 0, 92, 56, 0, 0, 7); ctx.clip(); ctx.fillStyle = HONEY; ctx.beginPath(); ctx.ellipse(-130, 10, 92 * Math.sqrt(fill), 56 * Math.sqrt(fill), 0, 0, 7); ctx.fill(); ctx.restore(); }
  });
}
function baby(x, y, s) { withT(x, y, s, 0, () => {
  ctx.fillStyle = '#ffd7b5'; circle(0, 0, 110); ctx.fill(); ctx.fillStyle = '#ffd7b5'; circle(-112, 6, 26); ctx.fill(); circle(112, 6, 26); ctx.fill();
  ctx.fillStyle = '#6b4a2e'; ctx.beginPath(); ctx.arc(0, -95, 22, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#2a1e18'; circle(-38, -8, 11); ctx.fill(); circle(38, -8, 11); ctx.fill(); ctx.fillStyle = '#ff9f9f'; circle(-62, 30, 16); ctx.fill(); circle(62, 30, 16); ctx.fill();
  ctx.strokeStyle = '#2a1e18'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 30, 22, .2, Math.PI - .2); ctx.stroke();
  ctx.fillStyle = '#7ec8f5'; rr(-26, 52, 52, 26, 13); ctx.fill(); ctx.fillStyle = '#fff'; circle(0, 65, 9); ctx.fill(); }); }
function noSign(x, y, r, s = 1) { if (s <= 0) return; withT(x, y, s, 0, () => { ctx.strokeStyle = '#e5483f'; ctx.lineWidth = r * .16; circle(0, 0, r); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-r * .7, -r * .7); ctx.lineTo(r * .7, r * .7); ctx.stroke(); }); }
function bookmark(x, y, s) { withT(x, y, s, 0, () => { shadow(20, 10); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(-70, -100); ctx.lineTo(70, -100); ctx.lineTo(70, 100); ctx.lineTo(0, 50); ctx.lineTo(-70, 100); ctx.closePath(); ctx.fill(); noShadow(); ctx.lineWidth = 12; ctx.strokeStyle = NAVY; ctx.lineJoin = 'round'; ctx.stroke(); }); }
// little icons for cards
const ICON = {
  lid(s) { honeyJar(0, 20, .32 * s, { label: '' }); },
  sun(s) { withT(0, 0, s, 0, () => { ctx.fillStyle = '#ffb81e'; circle(0, 0, 34); ctx.fill(); ctx.strokeStyle = '#ffb81e'; ctx.lineWidth = 9; ctx.lineCap = 'round'; for (let i = 0; i < 8; i++) { const a = i / 8 * 7; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 46, Math.sin(a) * 46); ctx.lineTo(Math.cos(a) * 64, Math.sin(a) * 64); ctx.stroke(); } }); },
  spoon(s) { spoon(20, 0, .42 * s, 0, -.5); },
  bowl(s) { withT(0, 10, s, 0, () => { ctx.fillStyle = '#5ab0ef'; ctx.beginPath(); ctx.arc(0, 0, 70, 0, Math.PI); ctx.fill(); ctx.fillStyle = '#9ad3fb'; rr(-70, -8, 140, 12, 6); ctx.fill(); honeyJar(0, -30, .2, { label: '' }); ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 5; for (const dx of [-40, 40]) { ctx.beginPath(); ctx.moveTo(dx, -40); ctx.quadraticCurveTo(dx + 12, -60, dx, -80); ctx.stroke(); } }); },
  micro(s) { withT(0, 0, s, 0, () => { ctx.fillStyle = '#8a93a6'; rr(-80, -52, 160, 104, 14); ctx.fill(); ctx.fillStyle = '#2b3242'; rr(-66, -38, 100, 76, 8); ctx.fill(); ctx.fillStyle = '#d8dde6'; for (let i = 0; i < 3; i++) { circle(58, -24 + i * 24, 7); ctx.fill(); } }); },
  glass(s) { withT(0, 0, s, 0, () => { ctx.fillStyle = 'rgba(160,215,250,.6)'; ctx.beginPath(); ctx.moveTo(-42, -60); ctx.lineTo(42, -60); ctx.lineTo(32, 60); ctx.lineTo(-32, 60); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#5a7da0'; ctx.lineWidth = 5; ctx.stroke(); ctx.fillStyle = HONEY; circle(0, 40, 16); ctx.fill(); }); },
  flame(s) { withT(0, 10, s, 0, () => { ctx.fillStyle = '#ff7a1a'; ctx.beginPath(); ctx.moveTo(0, -70); ctx.bezierCurveTo(50, -20, 46, 40, 0, 50); ctx.bezierCurveTo(-46, 40, -50, -20, 0, -70); ctx.fill(); ctx.fillStyle = '#ffd23a'; ctx.beginPath(); ctx.moveTo(0, -20); ctx.bezierCurveTo(24, 6, 22, 36, 0, 42); ctx.bezierCurveTo(-22, 36, -24, 6, 0, -20); ctx.fill(); }); },
  shield(s) { withT(0, 0, s, 0, () => { ctx.fillStyle = '#2fb565'; ctx.beginPath(); ctx.moveTo(0, -62); ctx.lineTo(54, -40); ctx.lineTo(48, 18); ctx.quadraticCurveTo(30, 52, 0, 64); ctx.quadraticCurveTo(-30, 52, -48, 18); ctx.lineTo(-54, -40); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(-4, 16); ctx.lineTo(24, -14); ctx.stroke(); }); },
  flask(s) { withT(0, 0, s, 0, () => { ctx.fillStyle = '#9fe0c6'; ctx.beginPath(); ctx.moveTo(-14, -62); ctx.lineTo(14, -62); ctx.lineTo(14, -20); ctx.lineTo(52, 50); ctx.quadraticCurveTo(56, 62, 42, 62); ctx.lineTo(-42, 62); ctx.quadraticCurveTo(-56, 62, -52, 50); ctx.lineTo(-14, -20); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#2f7a64'; ctx.lineWidth = 5; ctx.stroke(); ctx.fillStyle = HONEY; ctx.beginPath(); ctx.moveTo(-36, 30); ctx.lineTo(36, 30); ctx.lineTo(48, 54); ctx.lineTo(-48, 54); ctx.closePath(); ctx.fill(); }); },
};
function iconCard(x, y, s, icon, label, ok, w = 300, h = 300) {
  card(x, y, w, h, s, () => { ICON[icon](1); ptext(label, 0, h / 2 - 48, 36, NAVY, 800); if (ok != null) check(w / 2 - 12, -h / 2 + 12, 34, ok, 1); });
}

// ---------- verse / hadith cards ----------
function verseCard(t, g, y = 1360) {
  const G0 = GROUPS[g]; const a = seg(t, G0.a, G0.a + .5); if (a <= 0) return;
  const words = G0.verse.split(' ').filter(w => w !== '۞'); const spoken = G0.i1 - G0.i0 + 1;
  // reveal by spoken word timing (proportional when counts differ)
  let k = 0; for (let i = G0.i0; i <= G0.i1; i++) if (t >= wS(i)) k = i - G0.i0 + 1;
  const shown = Math.round(k * words.length / spoken);
  ctx.save(); ctx.globalAlpha = a; const w = 960, h = 470, x = 540;
  withT(x, y + (1 - eout(a)) * 60, 1, 0, () => {
    shadow(30, 14, 'rgba(0,0,0,.35)'); ctx.fillStyle = '#fff8e3'; rr(-w / 2, -h / 2, w, h, 22); ctx.fill(); noShadow();
    ctx.strokeStyle = '#c9952e'; ctx.lineWidth = 10; rr(-w / 2 + 12, -h / 2 + 12, w - 24, h - 24, 14); ctx.stroke(); ctx.lineWidth = 3; rr(-w / 2 + 28, -h / 2 + 28, w - 56, h - 56, 10); ctx.stroke();
    font(700, 56, 'Amiri'); ctx.direction = 'rtl'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    const full = '﴿' + words.join(' ') + '﴾'; const lines = wrap(full, w - 120);
    let n = 0; const lh = 82, y0 = -h / 2 + 90;
    lines.forEach((l, li) => { const lw = l.split(' '); let xx = w / 2 - 60; ctx.textAlign = 'right';
      lw.forEach(word => { const ww = ctx.measureText(word + ' ').width; const vis = n < shown + (word.startsWith('﴿') ? 1 : 0) || (word.endsWith('﴾') && n <= shown && shown === words.length);
        ctx.fillStyle = vis ? '#3a2a12' : 'rgba(58,42,18,.12)'; ctx.fillText(word, xx, y0 + li * lh); xx -= ww; n++; }); });
    ptext(G0.ref || '', 0, h / 2 - 44, 30, '#8a6a2a', 600);
  });
  ctx.restore();
}
function hadithCard(t, g, y = 860) {
  const G0 = GROUPS[g]; const a = seg(t, G0.a - .2, G0.a + .4); if (a <= 0) return;
  let k = 0; for (let i = G0.i0; i <= G0.i1; i++) if (t >= wS(i)) k = i - G0.i0 + 1;
  const words = G0.hadith.split(' '); const shown = Math.round(k * words.length / (G0.i1 - G0.i0 + 1));
  ctx.save(); ctx.globalAlpha = a; const w = 940, h = 440;
  withT(540, y + (1 - eout(a)) * 50, 1, 0, () => {
    shadow(30, 14, 'rgba(0,0,0,.4)'); ctx.fillStyle = '#fff'; rr(-w / 2, -h / 2, w, h, 36); ctx.fill(); noShadow();
    ctx.fillStyle = GOLD; rr(-w / 2, -h / 2, w, 20, [36, 36, 0, 0]); ctx.fill();
    font(800, 64); ctx.direction = 'rtl'; ctx.textBaseline = 'middle'; const lines = wrap(words.join(' '), w - 120); let n = 0;
    lines.forEach((l, li) => { const lw = l.split(' '); const total = ctx.measureText(l).width; let xx = total / 2; ctx.textAlign = 'right';
      lw.forEach(word => { ctx.fillStyle = n < Math.max(1, shown) || shown >= words.length ? NAVY : 'rgba(29,39,86,.12)'; ctx.fillText(word, xx, -40 + (li - (lines.length - 1) / 2) * 92); xx -= ctx.measureText(word + ' ').width; n++; }); });
    ptext(G0.ref || '', 0, h / 2 - 50, 30, '#6a7090', 600);
  });
  ctx.restore();
}

// ---------- scenes ----------
const SCENES = EP.scenes.map((s, i) => ({ ...s, a: i === 0 ? 0 : GROUPS[s.g].a - .1 }));
SCENES.forEach((s, i) => { s.b = i < SCENES.length - 1 ? SCENES[i + 1].a : TOTAL; });
const TITLE_Y = 200;
function title(sc, lt) {
  if (!sc.title) return; const k = eback(seg(lt, .05, .5));
  withT(540, TITLE_Y, lerp(.6, 1, k), 0, () => { otext(sc.title, 0, 0, { px: 96, fill: '#ffd23f', sw: 16, alpha: clamp(k * 1.5) }); if (sc.sub) otext(sc.sub, 0, 92, { px: 46, fill: '#fff', sw: 10, alpha: clamp(k * 1.5) }); });
}
// camera: gentle push-in per scene
function cam(z, cx = 540, cy = 860) { ctx.translate(cx, cy); ctx.scale(z, z); ctx.translate(-cx, -cy); }

const KINDS = {
  tomb(t, lt, d, sc) {
    ctx.save(); cam(lerp(1.0, 1.12, eio(seg(lt, 0, d)))); bgTomb(t);
    const g1 = gS(1), g2 = gS(2), g3 = gS(3);
    amphora(260, 1130, .78 * eout(seg(t, g1, g1 + .6)), {});
    amphora(820, 1130, .78 * eout(seg(t, g1 + .25, g1 + .85)), {});
    amphora(540, 1150, 1.0, { glow: seg(t, g1 + .4, g1 + 1.4), open: eout(seg(t, g1 + .4, g1 + 1.1)) });
    // dust motes
    const r = rng(5); for (let i = 0; i < 40; i++) { const x = (r() * W + t * 12 * (r() + .3)) % W, y = 400 + ((r() * 800 - t * 20 * r()) % 800 + 800) % 800; ctx.fillStyle = `rgba(255,225,160,${.25 + .35 * r()})`; circle(x, y, 2 + r() * 3); ctx.fill(); }
    ctx.restore();
    pill(540, 560, 'آلاف السنين', { px: 44, s: pop(t, g2), a: seg(t, g2, g2 + .2) });
    if (t > g3) withT(540, 760, pop(t, wS(GROUPS[3].i1) - .1, .5), -.12, () => { ctx.strokeStyle = '#2fb565'; ctx.lineWidth = 12; rr(-250, -70, 500, 140, 20); ctx.stroke(); otext('لم يفسد!', 0, 4, { px: 84, fill: '#2fb565', stroke: '#fff', sw: 10, shadowOn: false }); });
    title(sc, lt);
  },
  why(t, lt, d, sc) {
    bgRays(t, '#ffc93a', '#ffd968');
    honeyJar(540, 860, lerp(.9, 1.05, eio(seg(lt, 0, d))), { glow: .6 });
    // question bubble
    withT(800, 560, pop(t, sc.a + .3), 0, () => { shadow(12, 6); ctx.fillStyle = '#fff'; circle(0, 0, 80); ctx.fill(); noShadow(); ctx.lineWidth = 7; ctx.strokeStyle = NAVY; circle(0, 0, 80); ctx.stroke(); otext('؟', 0, 6, { px: 110, fill: NAVY, sw: 0, shadowOn: false }); });
    const tk = wS(GROUPS[4].i1 - 1); ['١', '٢', '٣'].forEach((n, i) => badge(740 - i * 200, 1240, 70, n, pop(t, tk + i * .18)));
    title(sc, lt);
  },
  secret1(t, lt, d, sc) {
    bgCork(); const g6 = gS(6);
    polaroid(540, 760, 700, 560, -.03, pop(t, sc.a + .1, .55), (w, h) => {
      const k = seg(t, g6 - .2, g6 + .6);
      if (k < 1) { ctx.globalAlpha = 1 - k; ctx.fillStyle = '#ffe9b8'; ctx.fillRect(-w / 2, -h / 2, w, h);
        // honey drop with water level
        withT(-110, 20, 1, 0, () => { ctx.save(); ctx.beginPath(); ctx.moveTo(0, -200); ctx.bezierCurveTo(120, -40, 150, 40, 150, 80); ctx.arc(0, 80, 150, 0, Math.PI); ctx.bezierCurveTo(-150, 40, -120, -40, 0, -200); ctx.closePath(); ctx.fillStyle = HONEY; ctx.fill(); ctx.clip();
          const lv = 230 - 430 * .18 * eout(seg(t, sc.a + .6, sc.a + 1.8)); ctx.fillStyle = '#4fb3f5'; ctx.fillRect(-200, lv, 400, 400); ctx.restore(); });
        withT(160, -40, 1, 0, () => { ptext('18%', 0, 0, 110, '#1b6fb3', 800, 'ltr'); ptext('ماء فقط', 0, 90, 46, NAVY, 800); });
        ctx.globalAlpha = 1; }
      if (k > 0) { ctx.globalAlpha = k; ctx.fillStyle = '#fff3d0'; ctx.fillRect(-w / 2, -h / 2, w, h);
        const dry = eio(seg(t, g6 + .4, gE(6) - .3)); bacteria(0, 0, 1.15, dry, t);
        for (let i = 0; i < 6; i++) { const a = i / 6 * 7 + .3, q = ((t * .9 + i / 6) % 1) * (dry > .02 ? 1 : 0); drop(Math.cos(a) * (120 + q * 170), Math.sin(a) * (95 + q * 140), .8 * (1 - q * .6), '#4fb3f5'); }
        ctx.globalAlpha = 1; }
    });
    fileCard(540, 1205, 700, 'ماء قليل', 'Low moisture', 'سر ١', pop(t, sc.a + .4));
    title(sc, lt);
  },
  secret2(t, lt, d, sc) {
    bgCork();
    polaroid(540, 760, 700, 560, .025, pop(t, sc.a + .1, .55), (w, h) => {
      ctx.fillStyle = '#fff3d0'; ctx.fillRect(-w / 2, -h / 2, w, h);
      const x0 = -300, bw = 600; const cols = ['#e53935', '#f4511e', '#fb8c00', '#fdd835', '#c0ca33', '#7cb342', '#43a047', '#26a69a', '#039be5', '#1e88e5', '#3949ab', '#5e35b1', '#7b1fa2', '#6a1b9a'];
      cols.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(x0 + i * bw / 14, 60, bw / 14 + 1, 70); });
      ctx.lineWidth = 4; ctx.strokeStyle = NAVY; ctx.strokeRect(x0, 60, bw, 70);
      ['0', '7', '14'].forEach((n, i) => ptext(n, x0 + i * bw / 2, 165, 34, NAVY, 800, 'ltr'));
      ptext('pH', x0 - 10, 95, 34, NAVY, 800, 'ltr', 'right');
      // honey 3.2–4.5 range + orange juice ~3.3–4.2
      const px = v => x0 + v / 14 * bw; const k = eout(seg(t, sc.a + .7, sc.a + 1.6));
      ctx.fillStyle = 'rgba(29,39,86,.25)'; ctx.fillRect(px(3.2), 50, (px(4.5) - px(3.2)) * k, 90);
      withT(px(3.85), -60, pop(t, sc.a + .8), 0, () => { drop(0, 0, 2.2, HONEY); });
      withT(px(3.85) + 200, -70, pop(t, wS(GROUPS[7].i1 - 3)), 0, () => { orange(0, 0, 1.05); });
      arrow(px(3.85), 15, px(3.85), 52, k);
    });
    fileCard(540, 1205, 700, 'حمضي', 'pH ≈ 3.2 – 4.5', 'سر ٢', pop(t, sc.a + .4));
    title(sc, lt);
  },
  secret3(t, lt, d, sc) {
    bgCork(); const g9 = gS(9);
    polaroid(540, 760, 700, 560, -.02, pop(t, sc.a + .1, .55), (w, h) => {
      ctx.fillStyle = '#eaf6ff'; ctx.fillRect(-w / 2, -h / 2, w, h);
      // honeycomb pattern
      ctx.strokeStyle = 'rgba(242,165,22,.35)'; ctx.lineWidth = 4;
      for (let r = -4; r <= 4; r++) for (let c = -5; c <= 5; c++) { const x = c * 78 + (r % 2) * 39, y = r * 68; ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + Math.PI / 6; ctx.lineTo(x + Math.cos(a) * 44, y + Math.sin(a) * 44); } ctx.closePath(); ctx.stroke(); }
      bee(-120 + Math.sin(t * 2) * 30, -40 + Math.sin(t * 3) * 12, 1.5, t);
      // enzyme sparkles → H2O2 bubbles
      const b = seg(t, g9, g9 + 1);
      for (let i = 0; i < 9; i++) { const q = ((t * .5 + i / 9) % 1); const x = 80 + Math.sin(i * 2.1) * 120, y = 160 - q * 330; ctx.globalAlpha = (1 - q) * b; ctx.strokeStyle = '#2f8fd8'; ctx.lineWidth = 4; circle(x, y, 18 + i % 3 * 6); ctx.stroke(); ctx.globalAlpha = 1; }
      if (b > 0) pill(150, 150, 'H₂O₂', { px: 40, dir: 'ltr', s: pop(t, g9 + .2), bg: '#e2f2ff' });
      withT(200, -140, pop(t, wS(GROUPS[9].i1) - .2), 0, () => ICON.shield(1.1));
    });
    fileCard(540, 1205, 700, 'إنزيم من النحل', 'Glucose oxidase → H₂O₂', 'سر ٣', pop(t, sc.a + .4));
    title(sc, lt);
  },
  flowers(t, lt, d, sc) {
    bgMeadow(t); const g11 = gS(11);
    const r = rng(21); const cols = ['#ff6b8a', '#ffffff', '#b98bff', '#ff9f43', '#ff5e5e', '#7fd3ff'];
    const n = 42; for (let i = 0; i < n; i++) { const x = 70 + (i % 7) * 157 + (Math.floor(i / 7) % 2) * 70, y = 640 + Math.floor(i / 7) * 120 + r() * 20, c = cols[Math.floor(r() * 6)];
      const ti = lerp(sc.a + .3, g11 + 1.2, i / n); flower(x, y, .75 * eback(seg(t, ti, ti + .4)), c, t); }
    // bee flying a path between flowers
    const p = (t - sc.a) * .35; const bx = 540 + Math.sin(p * 2.1) * 360, by = 860 + Math.sin(p * 3.3) * 220; bee(bx, by, .9, t, Math.cos(p * 2.1) * .3);
    // counter
    const v = Math.round(2000000 * eio(seg(t, g11 - .3, gE(11) + .2)));
    if (t > g11 - .5) card(540, 470, 640, 170, pop(t, g11 - .5), () => { ptext(v.toLocaleString('en-US'), 0, -10, 92, NAVY, 800, 'ltr'); ptext('زهرة', 0, 58, 36, '#b5432f', 800); });
    else pill(540, 470, 'نصف كيلو عسل ≈ ؟', { px: 44, s: pop(t, sc.a + .6) });
    title(sc, lt);
  },
  spoon(t, lt, d, sc) {
    bgRays(t, '#7b5cd6', '#8d70e3');
    bee(380, 640, 1.3, t, -.1);
    spoon(620, 980, 1.6, .25 * eout(seg(t, sc.a + 1, gE(12))), -.08);
    // bee's tiny drop travelling to the spoon
    const k = seg(t, sc.a + .6, sc.a + 1.4); if (k < 1) drop(lerp(420, 420, k), lerp(700, 960, eio(k)), .7, HONEY);
    pill(540, 1220, 'أقل من ملعقة… في عمرها كله', { px: 42, s: pop(t, wS(GROUPS[12].i1 - 3)) });
    title(sc, lt);
  },
  myths(t, lt, d, sc) {
    bgNavy(t); const g14 = gS(14), g15 = gS(15), g16 = gS(16);
    const p1 = seg(t, g15 - .3, g15 + .2), p2 = seg(t, g16 - .3, g16 + .2);
    // phase 1: crystallized jar
    if (p1 < 1) { ctx.save(); ctx.globalAlpha = 1 - p1; honeyJar(540, 820, .95, { crystal: 1, fill: .8 });
      if (t < g14) withT(800, 560, pop(t, sc.a + .3), 0, () => { ctx.fillStyle = '#fff'; circle(0, 0, 70); ctx.fill(); otext('؟', 0, 6, { px: 100, fill: NAVY, sw: 0, shadowOn: false }); });
      else { check(790, 600, 70, true, pop(t, g14)); pill(540, 1180, 'التبلور طبيعي', { px: 48, s: pop(t, g14 + .2), bg: '#e9fbef', border: '#2fb565' }); }
      ctx.restore(); }
    // phase 2: home tests
    if (p1 > 0 && p2 < 1) { ctx.save(); ctx.globalAlpha = p1 * (1 - p2);
      iconCard(330, 820, pop(t, g15 - .2), 'glass', 'اختبار الماء', false); iconCard(750, 820, pop(t, g15), 'flame', 'اختبار النار', false);
      pill(540, 1100, 'ليس دليلًا أكيدًا', { px: 48, s: pop(t, wS(GROUPS[15].i1 - 1)), bg: '#ffecea', border: '#e5483f' }); ctx.restore(); }
    // phase 3: certain
    if (p2 > 0) { ctx.save(); ctx.globalAlpha = p2;
      iconCard(330, 820, pop(t, g16), 'shield', 'مصدر موثوق', true); iconCard(750, 820, pop(t, wS(GROUPS[16].i1 - 1)), 'flask', 'تحليل معمل', true);
      pill(540, 1100, 'هذا هو الأكيد', { px: 48, s: pop(t, g16 + .4), bg: '#e9fbef', border: '#2fb565' }); ctx.restore(); }
    title(sc, lt);
  },
  store(t, lt, d, sc) {
    bgKitchen(); shelf(1130); const G = GROUPS[17], g18 = gS(18);
    const p = seg(t, g18 - .3, g18 + .2);
    if (p < 1) { ctx.save(); ctx.globalAlpha = 1 - p;
      const ts = [G.i0 + 2, G.i0 + 4, G.i1 - 1].map(wS);
      iconCard(220, 760, pop(t, ts[0]), 'lid', 'غطاء محكم', true, 280, 300);
      card(540, 760, 280, 300, pop(t, ts[1]), () => { ICON.sun(1); noSign(0, 0, 80, 1); ptext('بعيد عن الشمس', 0, 102, 32, NAVY, 800); check(128, -138, 34, true, 1); });
      iconCard(860, 760, pop(t, ts[2]), 'spoon', 'ملعقة جافة', true, 280, 300);
      ctx.restore(); }
    if (p > 0) { ctx.save(); ctx.globalAlpha = p;
      honeyJar(540, 560, .45, { crystal: 1, label: '' });
      iconCard(330, 900, pop(t, g18 + .3), 'bowl', 'ماء دافئ', true); iconCard(750, 900, pop(t, wS(GROUPS[18].i1) - .2), 'micro', 'ميكروويف', false);
      ctx.restore(); }
    honeyJar(140, 1010, .34, { label: '' }); honeyJar(950, 1010, .3, { label: '', crystal: .8 });
    title(sc, lt);
  },
  warning(t, lt, d, sc) {
    bgSoft('#ffe9e4', '#ffc9c0');
    card(540, 820, 760, 640, pop(t, sc.a + .2, .55), () => {
      baby(-150, -40, 1.0); honeyJar(170, -20, .5, { label: '' }); noSign(170, -20, 140, pop(t, wS(GROUPS[19].i0 + 3)));
      ptext('أقل من سنة', 0, 220, 64, '#c62828', 800);
    }, { border: '#e5483f' });
    title(sc, lt);
  },
  meadow(t, lt, d, sc) {
    ctx.save(); cam(lerp(1.06, 1.0, eio(seg(lt, 0, d)))); bgMeadow(t, 'golden');
    const r = rng(9); for (let i = 0; i < 24; i++) flower(40 + r() * 1000, 1120 + r() * 300, .6 + r() * .4, ['#ff6b8a', '#fff', '#b98bff', '#ff9f43'][i % 4], t);
    // bees on dotted "paths made easy"
    for (let b = 0; b < 3; b++) { const ph = t * .25 + b / 3; const path = q => [lerp(-80, 1160, q), 760 + b * 120 + Math.sin(q * 9 + b) * 70];
      ctx.setLineDash([4, 18]); ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 6; ctx.beginPath(); for (let q = 0; q <= 1; q += .02) { const [x, y] = path(q); ctx[q ? 'lineTo' : 'moveTo'](x, y); } ctx.stroke(); ctx.setLineDash([]);
      const q = ph % 1; const [x, y] = path(q); bee(x, y, .7, t + b, Math.cos(q * 9 + b) * .25); }
    ctx.restore();
    verseCard(t, 22, 1450);
    title(sc, lt);
  },
  drops(t, lt, d, sc) {
    bgSunset(t); const g24 = gS(24);
    bee(300, 620, 1.0, t, -.05);
    spoon(380, 900, .9, .3, -.05);
    // many small drops stream into the big jar
    const k = seg(t, g24 - .2, gE(24));
    for (let i = 0; i < 14; i++) { const q = ((t * .7 + i / 14) % 1); if (k <= 0) break; const x = lerp(120 + (i * 67) % 860, 760, q), y = lerp(500 + (i * 37) % 300, 900, q * q); drop(x, y, .6 * k, HONEY); }
    honeyJar(760, 980, .85, { glow: k, fill: lerp(.3, .85, eio(k)) });
    pill(760, 1260, 'شفاء', { px: 56, s: pop(t, wS(GROUPS[24].i1) - .3), bg: '#fff6dc', border: '#c9952e' });
    title(sc, lt);
  },
  hadith(t, lt, d, sc) {
    bgNight(t); const g27 = gS(27);
    hadithCard(t, 26, 820);
    if (t > g27 - .2) { ['لا تستصغر', 'داوِم'].forEach((s, i) => pill(540, 1180 + i * 110, s, { px: 52, s: pop(t, g27 + i * 1.1), bg: i ? '#ffd23f' : '#fff' })); }
    title(sc, lt);
  },
  cta(t, lt, d, sc) {
    bgRays(t, '#ffc93a', '#ffd968');
    honeyJar(320, 900, .6, { glow: .4 });
    bookmark(720, 880, pop(t, sc.a + .3, .6) * (1 + .05 * Math.sin(t * 5)));
    otext(EP.cta.ar, 540, 470, { px: 100, fill: '#fff', sw: 16, alpha: seg(t, sc.a + .2, sc.a + .6) });
    otext(EP.cta.en, 540, 580, { px: 46, fill: '#fff', sw: 9, dir: 'ltr', alpha: seg(t, sc.a + .4, sc.a + .8) });
  },
};

// ---------- captions ----------
function captions(t) {
  const gi = GROUPS.findIndex(g => t >= g.a && t < g.b); if (gi < 0) return; const g = GROUPS[gi];
  const a = seg(t, g.a, g.a + .18) * (1 - seg(t, g.b - .1, g.b));
  const yA = g.verse ? 1760 : g.hadith ? 1400 : 1490;
  if (!g.verse && !g.hadith) otext(g.ar, 540, yA, { px: 60, sw: 13, alpha: a, maxW: 920 });
  // english line under the arabic (smaller); for verse/hadith only english (the card holds the arabic)
  const enY = g.verse ? 1770 : g.hadith ? 1180 : yA + (ctx.measureText ? 0 : 0) + 120;
  if (g.verse) { ctx.save(); ctx.globalAlpha = a; font(600, 30); ctx.fillStyle = 'rgba(20,30,60,.55)'; const lines = (font(600, 30), wrap(g.en, 940)); rr(40, 1708 - lines.length * 19, 1000, lines.length * 38 + 28, 18); ctx.fill(); ctx.restore();
    otext(g.en, 540, 1722, { px: 30, w: 600, sw: 0, dir: 'ltr', alpha: a, maxW: 940, shadowOn: false }); return; }
  if (g.hadith) { otext(g.en, 540, 1150, { px: 34, w: 600, sw: 8, dir: 'ltr', alpha: a, maxW: 920 }); return; }
  font(800, 60); ctx.direction = 'rtl'; const n = wrap(g.ar, 920).length;
  otext(g.en, 540, yA + n * 37 + 46, { px: 36, w: 600, sw: 8, dir: 'ltr', alpha: a, maxW: 920, fill: '#fff4c2' });
}

// ---------- frame ----------
const BUF = [0, 1].map(() => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; });
function renderScene(i, t, target) {
  const prev = ctx; ctx = target.getContext('2d'); ctx.save(); ctx.clearRect(0, 0, W, H);
  const sc = SCENES[i]; const fn = KINDS[sc.kind] || (EP.custom && EP.custom[sc.kind]);
  if (!fn) console.error('unknown kind ' + sc.kind); else fn(t, t - sc.a, sc.b - sc.a, sc);
  ctx.restore(); ctx = prev;
}
const X = .4;
function drawFrame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
  let i = SCENES.findIndex(s => t >= s.a && t < s.b); if (i < 0) i = SCENES.length - 1;
  renderScene(i, t, BUF[0]);
  if (i > 0 && t - SCENES[i].a < X) { renderScene(i - 1, t, BUF[1]); const k = eio((t - SCENES[i].a) / X);
    ctx.drawImage(BUF[1], 0, 0); ctx.globalAlpha = k; ctx.drawImage(BUF[0], 0, 0); ctx.globalAlpha = 1; }
  else ctx.drawImage(BUF[0], 0, 0);
  captions(t);
  // fade in/out
  const f = EP.loop ? 1 : Math.min(seg(t, 0, .3), 1 - seg(t, TOTAL - .6, TOTAL)); if (f < 1) { ctx.fillStyle = `rgba(0,0,0,${1 - f})`; ctx.fillRect(0, 0, W, H); }
}
window.drawFrame = drawFrame;
window.TIMELINE = () => ({ total: TOTAL, lead: LEAD, scenes: SCENES.map(s => ({ a: s.a, b: s.b, kind: s.kind, tod: s.kind === 'hadith' ? 'night' : 'day' })), lanterns: [], pops: [] });

// ---------- cover (thumbnail) ----------
// EP.cover = { title, sub, badge, hook } ; drawn at a frozen t for stable animation bits
window.drawCover = function () {
  const C = EP.cover || {}; const t = 2.0;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
  if (EP.drawCover) return EP.drawCover();
  bgRays(t, '#ffc93a', '#ffd968', 540, 1000);
  // ancient amphora behind, jar in front
  amphora(240, 1260, .6, { glow: .5, open: 1 });
  honeyJar(580, 1060, 1.35, { glow: 1, fill: .82 });
  // drip from the lid
  ctx.fillStyle = HONEY; ctx.beginPath(); ctx.moveTo(460, 790); ctx.bezierCurveTo(460, 830, 452, 860, 462, 880); ctx.arc(466, 888, 12, -Math.PI / 2, Math.PI * 1.5); ctx.bezierCurveTo(478, 860, 472, 830, 480, 790); ctx.fill();
  bee(860, 790, 1.15, t, -.15); bee(190, 880, .8, t + .3, .2);
  // badge with years
  withT(870, 1330, 1, .12, () => { shadow(20, 10); ctx.fillStyle = '#e5483f'; circle(0, 0, 135); ctx.fill(); noShadow(); ctx.lineWidth = 9; ctx.strokeStyle = '#fff'; circle(0, 0, 120); ctx.stroke();
    otext(C.badge || '', 0, -12, { px: 64, fill: '#fff', sw: 0, shadowOn: false }); otext(C.badgeSub || '', 0, 50, { px: 44, fill: '#ffe9a8', sw: 0, shadowOn: false }); });
  // title block (kept inside the 3:4 grid-safe area)
  otext(C.title || '', 540, 420, { px: 128, fill: '#fff', sw: 22, maxW: 980, lh: 1.15 });
  pill(540, 640, C.sub || '', { px: 62, bg: NAVY, fg: '#ffd23f', border: '#fff' });
  // bottom hook bar
  ctx.fillStyle = 'rgba(29,39,86,.92)'; rr(70, 1480, 940, 150, 40); ctx.fill();
  otext(C.hook || '', 540, 1556, { px: 58, fill: '#ffd23f', sw: 0, shadowOn: false, maxW: 880 });
};
