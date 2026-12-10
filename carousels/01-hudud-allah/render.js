// Renders carousel.html -> slide_XX.png (1080x1350) and reports overflow.
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const dir = __dirname;
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 1400 }, deviceScaleFactor: 1 });
  await p.goto('file://' + path.join(dir, 'carousel.html'), { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  const fonts = await p.evaluate(() => ['Amiri Quran', 'IBM Plex Sans Arabic'].map(f => f + ':' + document.fonts.check(`40px "${f}"`)));
  console.log('fonts', fonts.join(' '));
  const issues = await p.$$eval('.slide', ss => ss.map((s, i) => {
    const r = s.getBoundingClientRect(); const out = [];
    s.querySelectorAll('.body *').forEach(e => { const q = e.getBoundingClientRect(); if (q.width && (q.bottom > r.bottom - 150 && !e.closest('.cover-bottom') && !e.closest('.geo') || q.left < r.left + 80 && !e.closest('.geo') || q.right > r.right - 80 && !e.closest('.geo'))) out.push(e.className || e.tagName); });
    const body = s.querySelector('.body'); if (body.scrollHeight > body.clientHeight + 2) out.push('BODY-OVERFLOW ' + (body.scrollHeight - body.clientHeight));
    return (i + 1) + ': ' + (out.length ? [...new Set(out)].join(', ') : 'ok');
  }));
  console.log(issues.join('\n'));
  const s = await p.$$('.slide');
  for (let i = 0; i < s.length; i++) await s[i].screenshot({ path: path.join(dir, `slide_${String(i + 1).padStart(2, '0')}.png`) });
  await b.close();
})();
