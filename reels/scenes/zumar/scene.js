/* سورة الزمر ٥٣ — visual tafsir collage (720×1280, 33.4 s), same style as the Quraysh reel.
 * Verses are revealed word by word in time with the recitation (media/zumar.m4a);
 * all pictures are original vector drawings. */
(function () {
  'use strict';
  const { html, prog, ease, rng, clamp } = R;
  const W = 720, H = 1280, HANDLE = 'mostafamohamed6003', OUT = 'stroke="#2a1c10" stroke-width="2.5" stroke-linejoin="round"';

  const HEAD = {
    hair: (c) => `<path d="M24,36 Q22,10 45,10 Q68,10 66,36 Q58,22 45,24 Q32,22 24,36Z" fill="${c || '#2b1b12'}"/>`,
    ghutra: () => `<path d="M23,36 Q24,8 45,8 Q66,8 67,36 L72,74 Q58,62 61,38 Q45,24 29,38 Q32,62 18,74Z" fill="#fbf7ee" ${OUT}/><path d="M26,24 Q45,15 64,24" stroke="#16110c" stroke-width="4" fill="none"/>`,
    kufi: (c) => `<path d="M26,28 Q28,6 45,6 Q62,6 64,28Z" fill="${c || '#f1ead8'}" ${OUT}/>`,
    turban: () => `<ellipse cx="45" cy="18" rx="25" ry="13" fill="#f4efe2" ${OUT}/><path d="M24,20 Q45,8 66,20 M28,26 Q45,16 62,26" stroke="#b9ac96" stroke-width="2" fill="none"/><path d="M29,44 Q45,74 61,44 Q45,54 29,44Z" fill="#d9d4cc" stroke="#8f8a80"/>`,
  };
  /** A small standing figure, 90×200 box. */
  function human({ skin, cloth, head = 'hair', hc, hijab, sash, sad, dua }) {
    const face = `<circle cx="38" cy="36" r="2.2" fill="#2a1c10"/><circle cx="52" cy="36" r="2.2" fill="#2a1c10"/><path d="${sad ? 'M39,49 Q45,44 51,49' : 'M39,45 Q45,50 51,45'}" stroke="#2a1c10" stroke-width="2" fill="none" stroke-linecap="round"/>${sad ? '<path d="M34,31 l8,2 M56,31 l-8,2" stroke="#2a1c10" stroke-width="2" stroke-linecap="round"/>' : ''}`;
    return `<ellipse cx="45" cy="194" rx="34" ry="5" fill="rgba(60,45,25,.22)"/><ellipse cx="32" cy="190" rx="11" ry="6" fill="#3a2a1e"/><ellipse cx="58" cy="190" rx="11" ry="6" fill="#3a2a1e"/>
      ${dua ? `<path d="M22,78 Q2,66 10,36 M68,78 Q88,66 80,36" stroke="${cloth}" stroke-width="13" stroke-linecap="round" fill="none"/><ellipse cx="10" cy="29" rx="6" ry="9" fill="${skin}"/><ellipse cx="80" cy="29" rx="6" ry="9" fill="${skin}"/>` : `<path d="M20,74 Q8,112 14,142 M70,74 Q82,112 76,142" stroke="${cloth}" stroke-width="13" stroke-linecap="round" fill="none"/><circle cx="14" cy="146" r="6.5" fill="${skin}"/><circle cx="76" cy="146" r="6.5" fill="${skin}"/>`}
      <path d="M22,70 Q45,52 68,70 L77,186 Q45,196 13,186Z" fill="${cloth}" ${OUT}/>${sash ? `<path d="M19,118 Q45,128 71,118 L72,130 Q45,140 18,130Z" fill="${sash}"/>` : ''}
      ${hijab ? `<path d="M20,40 Q20,8 45,8 Q70,8 70,40 Q76,76 62,88 L28,88 Q14,76 20,40Z" fill="${hijab}" ${OUT}/><ellipse cx="45" cy="38" rx="15" ry="17" fill="${skin}"/>` : `<circle cx="45" cy="36" r="20" fill="${skin}" ${OUT}/>${HEAD[head](hc)}`}${face}`;
  }
  const fig = (o, w = 90, h = 200) => `<svg width="${w}" height="${h}" viewBox="0 0 90 200">${human(o)}</svg>`;
  const arrow = `<svg width="70" height="40" viewBox="0 0 70 40"><path d="M66,26 Q36,2 10,22" stroke="#7a5a3a" stroke-width="4" fill="none" stroke-linecap="round" stroke-dasharray="1 9"/><path d="M20,10 L6,24 L24,28" stroke="#7a5a3a" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const INF = { light: `<svg width="250" height="250" viewBox="0 0 250 250"><defs><radialGradient id="lg"><stop offset="0" stop-color="#fffdf2"/><stop offset=".35" stop-color="#ffe9a0" stop-opacity=".95"/><stop offset="1" stop-color="#ffd76a" stop-opacity="0"/></radialGradient></defs>
      ${Array.from({ length: 16 }, (_, i) => `<path d="M125,125 L${(125 + 122 * Math.cos(i * Math.PI / 8 - 0.07)).toFixed(1)},${(125 + 122 * Math.sin(i * Math.PI / 8 - 0.07)).toFixed(1)} L${(125 + 122 * Math.cos(i * Math.PI / 8 + 0.07)).toFixed(1)},${(125 + 122 * Math.sin(i * Math.PI / 8 + 0.07)).toFixed(1)}Z" fill="#f6cf5a" opacity="${i % 2 ? 0.35 : 0.6}"/>`).join('')}
      <circle cx="125" cy="125" r="96" fill="url(#lg)"/><circle cx="125" cy="125" r="34" fill="#fffbe6"/></svg>`, heart: `<svg width="76" height="70" viewBox="0 0 76 70"><path d="M38,24 q-18,-28 -30,-6 q-6,20 30,46 q36,-26 30,-46 q-12,-22 -30,6z" fill="#e2504c" ${OUT}/><path d="M6,40 h18 l6,-12 l8,22 l7,-14 l4,4 h21" stroke="#fff" stroke-width="3.5" fill="none" stroke-linejoin="round" stroke-linecap="round"/></svg>` };
  const rock = (x, y, w, h, c) => `<path d="M${x},${y + h} Q${x - 4},${y + h * 0.3} ${x + w * 0.3},${y} Q${x + w * 0.8},${y - 4} ${x + w},${y + h * 0.5} L${x + w},${y + h}Z" fill="${c}" ${OUT}/>`;
  const page = (clean) => `<svg width="150" height="176" viewBox="0 0 150 176"><path d="M10,8 H120 L142,30 V168 H10Z" fill="${clean ? '#fffdf6' : '#e9dfc8'}" ${OUT}/><path d="M120,8 V30 H142" fill="#d8cdb4" ${OUT}/>
    ${clean ? `<path d="M48,92 l20,22 l38,-46" stroke="#3f9f5f" stroke-width="11" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${[[32, 44], [112, 60], [40, 140], [116, 136]].map(([x, y]) => `<path d="M${x},${y - 11} L${x + 3},${y - 3} L${x + 11},${y} L${x + 3},${y + 3} L${x},${y + 11} L${x - 3},${y + 3} L${x - 11},${y} L${x - 3},${y - 3}Z" fill="#f2c94c"/>`).join('')}`
    : `${[[40, 54, 17], [96, 76, 22], [56, 118, 24], [108, 136, 14], [30, 90, 10]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#1c1a1f"/>`).join('')}<path d="M26,36 q14,-10 28,0 t28,0 t28,0 M26,150 q14,-10 28,0 t28,0" stroke="#3a363d" stroke-width="4" fill="none" stroke-linecap="round"/>`}</svg>`;
  const rose = (c) => `<svg width="54" height="74" viewBox="0 0 54 74"><path d="M27,72 V34" stroke="#4d8a3a" stroke-width="4"/><path d="M27,54 q-16,-2 -18,-14 q16,0 18,14z M27,60 q16,-2 18,-14 q-16,0 -18,14z" fill="#5d9a45"/><circle cx="27" cy="22" r="18" fill="${c}" ${OUT}/><path d="M17,22 q10,-12 20,0 q-10,10 -20,0z" fill="rgba(255,255,255,.35)"/><circle cx="27" cy="22" r="5" fill="rgba(90,10,20,.45)"/></svg>`;

  const ART = {
    sadman: `<svg width="92" height="204" viewBox="0 0 90 200">${human({ skin: '#dba878', cloth: '#6b6f7a', head: 'hair', sad: true })}</svg>`,
    dcloud: `<svg width="170" height="92" viewBox="0 0 170 92"><path d="M30,60 Q6,58 10,40 Q14,24 36,28 Q44,6 70,10 Q90,2 104,20 Q134,12 140,36 Q164,38 160,54 Q156,66 134,62Z" fill="#4a4a55" ${OUT}/><path d="M84,60 l-12,16 h12 l-8,14" stroke="#f2c94c" stroke-width="4" fill="none" stroke-linejoin="round" stroke-linecap="round"/></svg>`,
    stones: `<svg width="250" height="150" viewBox="0 0 250 150"><ellipse cx="125" cy="142" rx="120" ry="7" fill="rgba(60,45,25,.22)"/>${rock(70, 20, 90, 60, '#34323a')}${rock(20, 62, 80, 78, '#27252b')}${rock(96, 58, 78, 82, '#3d3a44')}${rock(166, 76, 70, 64, '#2c2a31')}${rock(60, 104, 60, 36, '#45424c')}</svg>`,
    bheart: `<svg width="76" height="70" viewBox="0 0 76 70"><path d="M38,24 q-18,-28 -30,-6 q-6,20 30,46 q36,-26 30,-46 q-12,-22 -30,6z" fill="#8f8a90" ${OUT}/><path d="M38,22 l-8,12 l12,8 l-8,12 l6,12" stroke="#2a1c10" stroke-width="3.5" fill="none" stroke-linejoin="round"/></svg>`,
    door: `<svg width="170" height="236" viewBox="0 0 170 236"><defs><linearGradient id="dl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffdf0"/><stop offset="1" stop-color="#ffe08a"/></linearGradient></defs><ellipse cx="85" cy="228" rx="82" ry="7" fill="rgba(60,45,25,.2)"/>
      <path d="M18,226 V82 Q18,10 85,10 Q152,10 152,82 V226Z" fill="#9a6a44" ${OUT}/><path d="M32,226 V84 Q32,26 85,26 Q138,26 138,84 V226Z" fill="url(#dl)" ${OUT}/>
      <path d="M32,226 V84 Q32,40 62,30 L62,214Z" fill="#7a4f2e" ${OUT}/><circle cx="54" cy="134" r="4.5" fill="#f2c94c"/><path d="M62,214 L150,236 H32Z" fill="#ffe9a0" opacity=".75"/></svg>`,
    walker: `<svg width="80" height="178" viewBox="0 0 90 200">${human({ skin: '#dba878', cloth: '#6b6f7a', head: 'hair' })}</svg>`,
    mcloud: `<svg width="200" height="88" viewBox="0 0 200 88"><defs><linearGradient id="mc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#b9cfe8"/></linearGradient></defs><path d="M34,70 Q6,68 10,46 Q14,28 40,32 Q50,6 82,12 Q104,0 122,22 Q158,14 164,42 Q194,44 190,62 Q186,74 160,70Z" fill="url(#mc)" stroke="#7f95b3" stroke-width="2.5"/></svg>`,
    rain: `<div style="width:160px;height:120px;overflow:hidden"><svg width="160" height="240" viewBox="0 0 160 240">${Array.from({ length: 22 }, (_, i) => { const x = 8 + (i * 53) % 146, y = (i * 37) % 120; return `<path d="M${x},${y} v10 M${x},${y + 120} v10" stroke="#5a8fd6" stroke-width="3.5" stroke-linecap="round"/>`; }).join('')}</svg></div>`,
    sprout: `<svg width="120" height="110" viewBox="0 0 120 110"><path d="M6,104 Q60,84 114,104Z" fill="#8a5f3c" ${OUT}/><path d="M60,96 V40" stroke="#4d8a3a" stroke-width="6" stroke-linecap="round"/><path d="M60,58 Q28,54 24,26 Q56,26 60,58Z M60,46 Q92,40 98,12 Q64,14 60,46Z" fill="#6cb04e" ${OUT}/></svg>`,
    dirty: page(false), clean: page(true), arrow, light: INF.light, heart: INF.heart,
    duaman: `<svg width="100" height="222" viewBox="0 0 90 200">${human({ skin: '#dba878', cloth: '#f6f1e6', head: 'kufi', dua: true })}</svg>`,
    rose1: rose('#d9435a'), rose2: rose('#e58aa0'), rose3: rose('#c9304a'), rose4: rose('#f0a6b6'),
  };

  // [id, x, y, t0, dur, entrance, idle]
  const ITEMS = [
    ['sadman', 430, 196, 2.04, 0.5, 'pop', 'breathe'], ['dcloud', 262, 158, 2.92, 0.6, 'fade', 'drift'], ['bheart', 548, 250, 4.1, 0.4, 'pop', 'float'], ['stones', 120, 250, 4.6, 0.8, 'wipeD', ''],
    ['door', 44, 486, 8.88, 0.9, 'wipeL', 'glow'], ['walker', 236, 540, 10.4, 0.5, 'pop', 'walk'], ['mcloud', 452, 486, 12.86, 0.6, 'fade', 'drift'], ['rain', 474, 566, 13.3, 0.6, 'fade', 'rain'], ['sprout', 492, 628, 14.3, 0.9, 'wipeU', 'sway'],
    ['dirty', 510, 826, 18.98, 0.5, 'pop', ''], ['arrow', 414, 884, 20.38, 0.4, 'wipeR', ''], ['clean', 236, 826, 21.58, 0.7, 'wipeD', 'shine'],
    ['light', 232, 1040, 27.66, 1.2, 'fade', 'pulse'], ['duaman', 308, 1052, 25.64, 0.5, 'pop', 'breathe'], ['heart', 478, 1120, 28.84, 0.4, 'pop', 'beat'],
    ['rose1', 150, 1190, 29.6, 0.4, 'wipeU', 'sway'], ['rose2', 214, 1204, 29.9, 0.4, 'wipeU', 'sway'], ['rose3', 566, 1196, 30.2, 0.4, 'wipeU', 'sway'], ['rose4', 96, 1206, 30.5, 0.4, 'wipeU', 'sway'],
  ];
  // [text, right edge, y, font px, word start times…, end]
  const VERSES = [
    ['قُلْ يَٰعِبَادِىَ ٱلَّذِينَ أَسْرَفُوا۟ عَلَىٰٓ أَنفُسِهِمْ', 704, 86, 35, [0.14, 0.8, 2.04, 2.92, 4.1, 4.6]],
    ['لَا تَقْنَطُوا۟ مِن رَّحْمَةِ ٱللَّهِ', 704, 416, 38, [8.26, 8.88, 12.86, 13.24, 14.3]],
    ['إِنَّ ٱللَّهَ يَغْفِرُ ٱلذُّنُوبَ جَمِيعًا', 704, 752, 38, [18.3, 18.98, 20.38, 21.58, 22.58]],
    ['إِنَّهُۥ هُوَ ٱلْغَفُورُ ٱلرَّحِيمُ ۝٥٣', 704, 990, 38, [25.64, 27.04, 27.66, 28.84, 30.6]],
  ];

  function setup(stage) {
    const cv = html('canvas', { width: W, height: H }, stage), g = cv.getContext('2d'), r = rng(9);
    Object.assign(cv.style, { position: 'absolute', left: 0, top: 0 });
    const gr = g.createRadialGradient(360, 520, 100, 360, 640, 900); gr.addColorStop(0, '#dcd3c2'); gr.addColorStop(1, '#c9c0ae'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    const im = g.getImageData(0, 0, W, H); for (let i = 0; i < im.data.length; i += 4) { const n = (r() - 0.5) * 16; im.data[i] += n; im.data[i + 1] += n; im.data[i + 2] += n; } g.putImageData(im, 0, 0);
    g.strokeStyle = 'rgba(90,80,60,.35)'; g.lineWidth = 1; for (let i = 0; i < 260; i++) { const x = r() * W, y = r() * H, a = r() * 6.28, l = 2 + r() * 9; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l, y + Math.sin(a + 1) * l, x + Math.cos(a) * l * 2, y + Math.sin(a) * l * 2); g.stroke(); }

    // Everything sits inside the area that stays clear of the platform UI on Reels / Shorts / Facebook
    // (top bar, caption and buttons at the bottom, action column on the right).
    const safe = html('div', {}, stage);
    Object.assign(safe.style, { position: 'absolute', left: 0, top: 0, width: W + 'px', height: H + 'px', transformOrigin: '0 0', transform: 'translate(40px,104px) scale(0.8)' });
    const bas = html('div', { class: 'basmala', text: 'سُورَةُ ٱلزُّمَرِ' }, safe);
    const hd = html('div', { class: 'handle', text: '' }, safe); // no handle: published without a logo
    const els = ITEMS.map(([id, x, y, t0, dur, kind, idle], i) => { const el = html('div', { class: 'el', html: ART[id] }, safe); el.style.left = x + 'px'; el.style.top = y + 'px'; return { el, t0, dur, kind, idle, ph: i * 1.7 }; });
    const vs = VERSES.map(([txt, right, y, px, ts]) => { const el = html('div', { class: 'verse', text: txt }, safe); el.style.right = W - right + 'px'; el.style.top = y + 'px'; el.style.fontSize = px + 'px'; return { el, ts }; });

    return {
      render(t) {
        bas.style.opacity = ease.outQuad(prog(t, 0.2, 1.0)).toFixed(3);
        hd.style.opacity = (0.9 * ease.outQuad(prog(t, 12, 13))).toFixed(3);
        els.forEach((e) => {
          const p = prog(t, e.t0, e.t0 + e.dur), q = ease.outQuad(p), st = e.el.style, pc = (v) => (100 * v).toFixed(1) + '%';
          st.visibility = p <= 0 ? 'hidden' : 'visible';
          let tf = '', op = 1, clip = 'none', fl = 'none';
          if (e.kind === 'wipeR') { clip = `inset(-12px -12px -12px ${pc(1 - q)})`; op = Math.min(1, p * 3); }
          else if (e.kind === 'wipeL') { clip = `inset(-12px ${pc(1 - q)} -12px -12px)`; op = Math.min(1, p * 3); }
          else if (e.kind === 'wipeD') { clip = `inset(-12px -12px ${pc(1 - q)} -12px)`; op = Math.min(1, p * 3); }
          else if (e.kind === 'wipeU') { clip = `inset(${pc(1 - q)} -12px -12px -12px)`; op = Math.min(1, p * 3); }
          else if (e.kind === 'grow') { clip = `circle(${pc(0.05 + 0.8 * q)} at 50% 50%)`; op = Math.min(1, p * 2.5); tf = `scale(${(0.85 + 0.15 * q).toFixed(3)})`; }
          else if (e.kind === 'fade') { op = q; tf = `scale(${(0.8 + 0.2 * q).toFixed(3)})`; }
          else { const k = ease.outBack(Math.min(1, p * 1.3)); op = Math.min(1, p * 2.5); tf = `scale(${(0.35 + 0.65 * k).toFixed(3)})`; if (p < 1) fl = `blur(${(3 * (1 - p)).toFixed(1)}px)`; }
          const u = Math.max(0, t - e.t0), w = Math.min(1, u / 0.6), s1 = Math.sin(u * 2.1 + e.ph), s2 = Math.sin(u * 3.3 + e.ph * 2);
          if (e.idle === 'pulse') tf += ` rotate(${(e.el.firstChild.getAttribute('width') > 200 ? u * 9 : 0).toFixed(1)}deg) scale(${(1 + 0.04 * s1 * w).toFixed(3)})`;
          else if (e.idle === 'float') tf += ` translate(${(3 * s2 * w).toFixed(1)}px,${(5 * s1 * w).toFixed(1)}px) rotate(${(6 * s2 * w).toFixed(1)}deg)`;
          else if (e.idle === 'sway') { st.transformOrigin = '50% 100%'; tf += ` rotate(${(3 * s1 * w).toFixed(2)}deg)`; }
          else if (e.idle === 'beat') { const b = Math.pow(Math.abs(Math.sin(u * 3.6)), 6); tf += ` scale(${(1 + 0.14 * b * w).toFixed(3)})`; }
          else if (e.idle === 'rain') e.el.firstChild.firstChild.style.transform = `translateY(${(-120 + (u * 130) % 120).toFixed(1)}px)`;
          else if (e.idle === 'drift') tf += ` translate(${(7 * s1 * w).toFixed(1)}px,${(2 * s2 * w).toFixed(1)}px)`;
          else if (e.idle === 'walk') tf += ` translate(${(-70 * ease.inOutQuad(Math.min(1, u / 3))).toFixed(1)}px,${(2 * Math.abs(Math.sin(u * 6)) * (u < 3 ? 1 : 0)).toFixed(1)}px)`;
          else if (e.idle === 'glow' || e.idle === 'shine') fl = `drop-shadow(0 0 ${(8 + 6 * s1).toFixed(1)}px rgba(255,214,110,${(0.8 * w).toFixed(2)}))`;
          else if (e.idle === 'breathe') { st.transformOrigin = '50% 100%'; tf += ` scale(${(1 + 0.008 * s1 * w).toFixed(4)},${(1 + 0.016 * s1 * w).toFixed(4)})`; }
          st.clipPath = clip; st.opacity = op.toFixed(3); st.transform = tf || 'none'; st.filter = fl;
        });
        vs.forEach((v) => {
          const ts = v.ts, n = ts.length; let f = 0;
          for (let i = 0; i < n; i++) if (t >= ts[i]) f = (i + ease.outQuad(clamp((t - ts[i]) / Math.min(0.8, (ts[i + 1] || ts[i] + 0.8) - ts[i]), 0, 1))) / n;
          v.el.style.visibility = f <= 0 ? 'hidden' : 'visible'; v.el.style.clipPath = `inset(-30px -30px -30px ${(100 * (1 - f)).toFixed(1)}%)`;
        });
      },
    };
  }

  const sounds = [{ t: 0.2, type: 'pad', dur: 32.6, gain: -22, notes: [146.83, 220, 293.66] },
    ...VERSES.map((v) => ({ t: v[4][0], type: 'swell', dur: 0.8, rise: 0.4, gain: -15, low: 90 })),
    ...ITEMS.map((i) => ({ t: i[3] + 0.05, type: 'pop', gain: -15, freq: 520 + (i[1] % 5) * 60 }))];

  Reel.run({ id: 'zumar', title: 'سورة الزمر', width: W, height: H, duration: 33.38, fps: 30, background: '#d3cab9', loop: false,
    fonts: ['400 34px "Amiri Quran"', '700 28px "Aref Ruqaa"', '600 15px "Saira Condensed"', '700 20px Amiri'],
    original: '../../media/zumar.m4a', preferOriginal: true, setup, sounds });
})();
