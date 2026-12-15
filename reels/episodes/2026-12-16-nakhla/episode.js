// Episode: نخلة في الجنة (short loop reel, ~35 s). Hook in the first second, a counter that grows, ending loops into the start.
window.ENGINE = 'explainer.js';
const AR = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
window.EP = {
  lead: 0.15, tail: 0.9, loop: true,
  groups: [
    /* 0 */ { vo: '[deep voice] ثَلَاثُ ثَوَانٍ فَقَطْ…', ar: 'ثلاث ثوانٍ فقط…', en: 'Just three seconds…' },
    /* 1 */ { vo: 'وَتُغْرَسُ لَكَ نَخْلَةٌ فِي الجَنَّةِ!', ar: 'وتُغرس لك نخلة في الجنة!', en: '…and a palm tree is planted for you in Paradise!' },
    /* 2 */ { vo: 'قَالَ رَسُولُ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ:', ar: 'قال رسول الله ﷺ:', en: 'The Messenger of Allah ﷺ said:' },
    /* 3 */ { vo: 'مَنْ قَالَ: سُبْحَانَ اللَّهِ العَظِيمِ وَبِحَمْدِهِ… غُرِسَتْ لَهُ نَخْلَةٌ فِي الجَنَّةِ.',
             hadith: '«مَنْ قَالَ: سُبْحَانَ اللَّهِ العَظِيمِ وَبِحَمْدِهِ، غُرِسَتْ لَهُ نَخْلَةٌ فِي الجَنَّةِ»', ref: 'رواه الترمذي (٣٤٦٤) وصححه الألباني',
             en: '"Whoever says: SubhanAllahil-Adheem wa bihamdihi, a palm tree is planted for him in Paradise." — at-Tirmidhi' },
    /* 4 */ { vo: '[intrigued] فِي دَقِيقَةٍ وَاحِدَةٍ؟ [pause] حَوَالَيْ عِشْرِينَ نَخْلَةً.', ar: 'في دقيقة واحدة؟ حوالي ٢٠ نخلة.', en: 'In one minute? About 20 palm trees.' },
    /* 5 */ { vo: 'فِي الطَّرِيقِ… فِي المَطْبَخِ… قَبْلَ النَّوْمِ.', ar: 'في الطريق… في المطبخ… قبل النوم.', en: 'On the road… in the kitchen… before sleep.' },
    /* 6 */ { vo: 'عَشْرُ دَقَائِقَ فِي اليَوْمِ… مِئَتَا نَخْلَةٍ.', ar: 'عشر دقائق في اليوم… ٢٠٠ نخلة.', en: 'Ten minutes a day: 200 palm trees.' },
    /* 7 */ { vo: 'وَفِي شَهْرٍ وَاحِدٍ… [pause] سِتَّةُ آلَافِ نَخْلَةٍ!', ar: 'وفي شهر واحد… ٦٠٠٠ نخلة!', en: 'In one month: 6,000 palm trees!' },
    /* 8 */ { vo: '[warmly] بُسْتَانٌ كَامِلٌ… لَمْ يُكَلِّفْكَ إِلَّا لِسَانَكَ.', ar: 'بستان كامل… لم يكلّفك إلا لسانك.', en: 'A whole orchard — it cost you nothing but your tongue.' },
    /* 9 */ { vo: 'أَرْسِلْهُ لِمَنْ تُحِبُّ… [pause] وَابْدَأِ الآنَ:', ar: 'أرسله لمن تحب… وابدأ الآن:', en: 'Send it to someone you love… and start now:' },
    /* 10 */ { vo: '[softly] سُبْحَانَ اللَّهِ العَظِيمِ وَبِحَمْدِهِ.', ar: '', en: 'SubhanAllahil-Adheem wa bihamdihi' },
  ],
  scenes: [
    { g: 0, kind: 'hook', title: '٣ ثوانٍ = نخلة في الجنة' },
    { g: 2, kind: 'hadith2', title: 'حديث صحيح' },
    { g: 4, kind: 'counter', title: 'دقيقة واحدة', to: 20, from: 1 },
    { g: 5, kind: 'anytime', title: 'في أي وقت' },
    { g: 6, kind: 'counter', title: '١٠ دقائق يوميًا', to: 200, from: 20, dense: 1 },
    { g: 7, kind: 'counter', title: 'في شهر واحد', to: 6000, from: 200, dense: 2 },
    { g: 8, kind: 'orchard', title: 'بستان كامل' },
    { g: 9, kind: 'send', title: '' },
  ],
  cover: { title: '٣ ثوانٍ فقط', sub: '= نخلة في الجنة', hook: 'كم نخلة زرعت اليوم؟' },
};

// ---------- episode-specific drawing (uses the engine helpers at call time) ----------
function palm(x, y, s, grow = 1, t = 0, seed = 1) {
  if (grow <= 0 || s <= 0) return; const k = eback(clamp(grow)); const sway = Math.sin(t * 1.3 + seed) * .05;
  withT(x, y, s * k, 0, () => {
    // trunk: stacked rings leaning slightly
    const lean = ((seed * 37) % 7 - 3) * 6, h = 300;
    ctx.lineCap = 'round';
    for (let i = 0; i < 9; i++) { const a = i / 9, b = (i + 1) / 9; const x1 = lean * a * a, x2 = lean * b * b;
      ctx.strokeStyle = i % 2 ? '#9a6434' : '#b37a43'; ctx.lineWidth = lerp(46, 30, a); ctx.beginPath(); ctx.moveTo(x1, -h * a); ctx.lineTo(x2, -h * b); ctx.stroke(); }
    withT(lean, -h, 1, sway, () => {
      // dates
      ctx.fillStyle = '#c4581f'; for (const [dx, dy] of [[-22, 22], [0, 30], [22, 22], [-10, 42], [12, 44]]) { circle(dx, dy, 13); ctx.fill(); }
      // fronds
      for (let i = 0; i < 7; i++) { const a = -Math.PI + i / 6 * Math.PI + (i === 0 ? .25 : i === 6 ? -.25 : 0);
        const L = 190 - Math.abs(i - 3) * 12, ex = Math.cos(a) * L, ey = Math.sin(a) * L * .55 + (Math.abs(Math.cos(a)) * 70);
        ctx.fillStyle = i % 2 ? '#2f9a4a' : '#3cb55a'; ctx.beginPath(); ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(ex * .5 - Math.sin(a) * 40, ey * .5 - 60, ex, ey); ctx.quadraticCurveTo(ex * .5 + Math.sin(a) * 30, ey * .5 - 10, 0, 0); ctx.fill(); }
      ctx.fillStyle = '#2a8a40'; circle(0, 0, 22); ctx.fill();
    });
  });
}
function sprout(x, y, s) { withT(x, y, s, 0, () => { ctx.fillStyle = '#7a4f2a'; ctx.beginPath(); ctx.ellipse(0, 0, 80, 22, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#3cb55a'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -60); ctx.stroke(); ctx.fillStyle = '#3cb55a'; ctx.beginPath(); ctx.ellipse(-24, -62, 26, 12, -.5, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(24, -70, 26, 12, .5, 0, 7); ctx.fill(); }); }
function bgParadise(t, tone = 'day') {
  const g = ctx.createLinearGradient(0, 0, 0, 1300); g.addColorStop(0, tone === 'gold' ? '#f7b25a' : '#4fc3e8'); g.addColorStop(1, tone === 'gold' ? '#ffe9b8' : '#e8fbff'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const s = ctx.createRadialGradient(540, 700, 20, 540, 700, 620); s.addColorStop(0, 'rgba(255,250,215,.95)'); s.addColorStop(1, 'rgba(255,250,215,0)'); ctx.fillStyle = s; ctx.fillRect(0, 0, W, H);
  // rays
  ctx.save(); ctx.translate(540, 700); ctx.rotate(t * .05); ctx.fillStyle = 'rgba(255,255,255,.14)'; for (let i = 0; i < 16; i++) { ctx.rotate(Math.PI / 8); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(1500, -90); ctx.lineTo(1500, 90); ctx.fill(); } ctx.restore();
  cloud(180 + (t * 10) % 1300 - 100, 420, .8); cloud(900 - (t * 6) % 1300 + 200, 330, .6);
  hill(1200, '#8fd16a', 0); hill(1290, '#6dba4e', 2.2); ctx.fillStyle = '#5aa63e'; ctx.fillRect(0, 1360, W, H - 1360);
}
function counterBox(x, y, n, s = 1, label = 'نخلة') {
  if (s <= 0) return; withT(x, y, s, 0, () => { shadow(24, 12); ctx.fillStyle = NAVY; rr(-250, -95, 500, 190, 40); ctx.fill(); noShadow(); ctx.lineWidth = 8; ctx.strokeStyle = '#ffd23f'; rr(-250, -95, 500, 190, 40); ctx.stroke();
    ptext(AR(n), 60, 0, 120, '#ffd23f', 800, 'ltr'); ptext(label, -140, 8, 58, '#fff', 800); });
}
function icoRoad(s) { withT(0, 0, s, 0, () => { ctx.fillStyle = '#e5483f'; rr(-70, -20, 140, 50, 16); ctx.fill(); ctx.fillStyle = '#ff7a6f'; rr(-44, -48, 88, 34, 12); ctx.fill(); ctx.fillStyle = '#bfe8ff'; rr(-34, -42, 30, 22, 5); ctx.fill(); rr(4, -42, 30, 22, 5); ctx.fill(); ctx.fillStyle = '#222'; circle(-40, 32, 17); ctx.fill(); circle(40, 32, 17); ctx.fill(); }); }
function icoPot(s) { withT(0, 0, s, 0, () => { ctx.fillStyle = '#5a7da0'; rr(-64, -30, 128, 80, 18); ctx.fill(); ctx.fillStyle = '#7fa3c6'; rr(-74, -40, 148, 18, 9); ctx.fill(); ctx.fillStyle = '#5a7da0'; rr(-90, -16, 26, 14, 6); ctx.fill(); rr(64, -16, 26, 14, 6); ctx.fill(); ctx.strokeStyle = 'rgba(160,170,190,.9)'; ctx.lineWidth = 6; ctx.lineCap = 'round'; for (const dx of [-26, 0, 26]) { ctx.beginPath(); ctx.moveTo(dx, -52); ctx.quadraticCurveTo(dx + 12, -70, dx, -88); ctx.stroke(); } }); }
function icoMoon(s) { withT(0, 0, s, 0, () => { ctx.fillStyle = '#ffd23f'; circle(0, 0, 54); ctx.fill(); ctx.fillStyle = '#fff'; circle(24, -16, 48); ctx.fill(); ctx.fillStyle = '#ffd23f'; for (const [x, y] of [[50, 40], [-50, -50]]) { circle(x, y, 7); ctx.fill(); } }); }
function plane(x, y, s, rot) { withT(x, y, s, rot, () => { shadow(18, 8); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(-90, -10); ctx.lineTo(100, -70); ctx.lineTo(10, 70); ctx.lineTo(-10, 20); ctx.closePath(); ctx.fill(); noShadow(); ctx.strokeStyle = NAVY; ctx.lineWidth = 8; ctx.lineJoin = 'round'; ctx.stroke(); ctx.beginPath(); ctx.moveTo(-10, 20); ctx.lineTo(100, -70); ctx.stroke(); }); }
function heart(x, y, s, c = '#e5483f') { withT(x, y, s, 0, () => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(0, 30); ctx.bezierCurveTo(-60, -10, -40, -60, 0, -30); ctx.bezierCurveTo(40, -60, 60, -10, 0, 30); ctx.fill(); }); }

// palm field positions (back rows small, front rows big), deterministic
function field(n, seed = 7) { const r = rng(seed), out = [];
  for (let i = 0; i < n; i++) { const row = r(); const y = lerp(1150, 1420, row); out.push({ x: 60 + r() * 960, y, s: lerp(.28, .62, row), seed: i + 1 }); }
  return out.sort((a, b) => a.y - b.y); }
let _F; const FL = () => (_F = _F || field(46));

window.EP.custom = {
  hook(t, lt, d, sc) {
    ctx.save(); cam(lerp(1.0, 1.08, eio(seg(lt, 0, d)))); bgParadise(t);
    const g1 = gS(1);
    // 3-2-1 ring on the first words, then the palm bursts out of the ground
    const cs = clamp(1 - seg(t, g1 - .1, g1 + .2));
    if (cs > 0) { const n = 3 - Math.min(2, Math.floor(seg(t, 0, Math.max(.6, g1 - .1)) * 3));
      withT(540, 860, cs, 0, () => { ctx.lineWidth = 22; ctx.strokeStyle = 'rgba(29,39,86,.25)'; circle(0, 0, 150); ctx.stroke(); ctx.strokeStyle = '#ffd23f'; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 0, 150, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * seg(t, 0, g1)); ctx.stroke(); otext(AR(n), 0, 6, { px: 170, fill: '#fff', sw: 18 }); }); }
    sprout(540, 1320, clamp(1 - seg(t, g1, g1 + .4)) * (t > .2 ? 1 : 0));
    palm(540, 1330, 1.55, seg(t, g1 + .1, g1 + .8), t, 3);
    // sparkles
    if (t > g1) { const r = rng(9); for (let i = 0; i < 26; i++) { const a = r() * 7, rad = 120 + ((t - g1) * 260 * (.5 + r())) % 520; ctx.fillStyle = `rgba(255,236,150,${.9 - rad / 600})`; circle(540 + Math.cos(a) * rad, 900 + Math.sin(a) * rad * .8, 4 + r() * 5); ctx.fill(); } }
    ctx.restore(); title(sc, lt);
  },
  hadith2(t, lt, d, sc) {
    bgNight(t); palm(150, 1420, .7, 1, t, 2); palm(930, 1440, .62, 1, t, 5);
    hadithCard(t, 3, 820); title(sc, lt);
  },
  counter(t, lt, d, sc) {
    ctx.save(); cam(lerp(1.06, .98, eio(seg(lt, 0, d)))); bgParadise(t, sc.dense === 2 ? 'gold' : 'day');
    const k = eio(seg(lt, .3, d - .4)); const n = Math.round(lerp(sc.from, sc.to, k));
    const show = Math.round(lerp(sc.dense ? 14 : 1, sc.dense === 2 ? 46 : sc.dense ? 30 : 12, k));
    // far rows (tiny palms) for the big numbers
    if (sc.dense) { const r = rng(11); for (let i = 0; i < (sc.dense === 2 ? 70 : 30) * k; i++) palm(r() * W, 1135 + r() * 30, .14 + r() * .06, 1, t, i); }
    FL().slice(0, show).forEach((p, i) => palm(p.x, p.y, p.s * (sc.dense ? 1 : 1.45), seg(lt, .3 + i * (d - .8) / Math.max(1, show), .3 + i * (d - .8) / Math.max(1, show) + .35) || (i < (sc.dense ? 14 : 1) ? 1 : 0), t, p.seed));
    ctx.restore();
    counterBox(540, 620, n, pop(t, sc.a + .15));
    title(sc, lt);
  },
  anytime(t, lt, d, sc) {
    bgParadise(t); const G = GROUPS[5]; const ws = [G.i0, G.i0 + 2, G.i0 + 4];
    [[icoRoad, 'في الطريق'], [icoPot, 'في المطبخ'], [icoMoon, 'قبل النوم']].forEach(([ico, lab], i) => {
      const s = pop(t, wS(ws[i]) - .05); card(540 + (1 - i) * 330, 860, 290, 330, s, () => { ico(1.1); ptext(lab, 0, 118, 40, NAVY, 800); ptext('', 0, 0, 10); }, { rot: (i - 1) * .05 });
      if (s > 0) palm(540 + (1 - i) * 330, 1330, .55, seg(t, wS(ws[i]) + .2, wS(ws[i]) + .7), t, i + 4);
    });
    title(sc, lt);
  },
  orchard(t, lt, d, sc) {
    ctx.save(); cam(lerp(1.0, 1.1, eio(seg(lt, 0, d))), 540, 1100); bgParadise(t, 'gold');
    const r = rng(21); for (let i = 0; i < 60; i++) palm(r() * W, 1130 + r() * 40, .16 + r() * .06, 1, t, i);
    FL().forEach(p => palm(p.x, p.y, p.s, 1, t, p.seed));
    // river
    ctx.fillStyle = 'rgba(110,200,255,.85)'; ctx.beginPath(); ctx.moveTo(380, 1360); ctx.bezierCurveTo(520, 1500, 300, 1650, 520, H); ctx.lineTo(760, H); ctx.bezierCurveTo(560, 1650, 760, 1500, 560, 1360); ctx.fill();
    ctx.restore();
    const g8 = GROUPS[8]; if (t > wS(g8.i0 + 2)) pill(540, 640, 'لم يكلّفك إلا لسانك', { px: 52, s: pop(t, wS(g8.i0 + 2)), bg: '#fff6dc', border: '#c9952e' });
    title(sc, lt);
  },
  send(t, lt, d, sc) {
    bgParadise(t); const g10 = gS(10);
    const out = seg(t, g10 - .3, g10 + .1);
    if (out < 1) { ctx.save(); ctx.globalAlpha = 1 - out;
      plane(540 + seg(lt, .2, 1.6) * 120, 760 - seg(lt, .2, 1.6) * 80, pop(t, sc.a + .2, .6), -.2);
      for (let i = 0; i < 5; i++) { const q = ((lt * .5 + i / 5) % 1); heart(300 + i * 120, 1050 - q * 300, .7 + .3 * Math.sin(i), `rgba(229,72,63,${1 - q})`); }
      otext('أرسله لمن تحب', 540, 470, { px: 88, fill: '#fff', sw: 15, alpha: seg(t, sc.a + .1, sc.a + .5) });
      ctx.restore(); }
    // closing dhikr glows big, then a fresh palm sprouts (loops into the hook)
    if (t > g10 - .3) { const a = seg(t, g10 - .3, g10 + .2);
      const r = rng(4); for (let i = 0; i < 30; i++) { const ang = r() * 7, rad = 200 + r() * 360; ctx.fillStyle = `rgba(255,240,170,${a * (.4 + .5 * Math.abs(Math.sin(t * 3 + i)))})`; circle(540 + Math.cos(ang) * rad, 820 + Math.sin(ang) * rad * .7, 4 + r() * 5); ctx.fill(); }
      withT(540, 800, lerp(.85, 1, eout(a)), 0, () => { otext('سُبْحَانَ اللَّهِ العَظِيمِ', 0, -70, { px: 104, fill: '#fff', sw: 18, alpha: a }); otext('وَبِحَمْدِهِ', 0, 70, { px: 104, fill: '#ffd23f', sw: 18, alpha: a }); });
      sprout(540, 1330, pop(t, gE(10) - .3)); }
  },
};

window.EP.drawCover = function () {
  const C = EP.cover, t = 2;
  bgParadise(t, 'gold');
  const r = rng(21); for (let i = 0; i < 40; i++) palm(r() * W, 1130 + r() * 40, .16 + r() * .06, 1, t, i);
  palm(540, 1420, 1.75, 1, 0, 3); palm(190, 1380, .8, 1, 0, 6); palm(900, 1400, .9, 1, 0, 8);
  otext(C.title, 540, 400, { px: 140, fill: '#fff', sw: 22, maxW: 980 });
  pill(540, 600, C.sub, { px: 66, bg: NAVY, fg: '#ffd23f', border: '#fff' });
  ctx.fillStyle = 'rgba(29,39,86,.92)'; rr(70, 1500, 940, 150, 40); ctx.fill();
  otext(C.hook, 540, 1576, { px: 62, fill: '#ffd23f', sw: 0, shadowOn: false, maxW: 880 });
};
