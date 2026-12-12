// Quick preview: final frame (t=6.9s) of every slide -> youtube/yt_preview_XX.png, plus overflow check.
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 2100, height: 1200 } });
  await p.goto('file://' + path.join(__dirname, 'youtube/youtube.html'), { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  const t = +(process.argv[2] || 6900);
  await p.evaluate(t => document.getAnimations().forEach(a => { a.pause(); a.currentTime = t; }), t);
  console.log(await p.$$eval('.slide', ss => ss.map((s, i) => { const b = s.querySelector('.body'); return (i + 1) + ':' + (s.scrollHeight > s.clientHeight + 2 || b.scrollHeight > b.clientHeight + 2 ? ' OVERFLOW ' + (b.scrollHeight - b.clientHeight) : ' ok'); }).join('  ')));
  const s = await p.$$('.slide');
  for (let i = 0; i < s.length; i++) await s[i].screenshot({ path: path.join(__dirname, `youtube/yt_preview_${String(i + 1).padStart(2, '0')}.png`) });
  await b.close();
})();
