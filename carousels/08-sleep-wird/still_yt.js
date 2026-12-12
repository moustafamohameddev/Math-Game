// YouTube images: final frame (t=6.9s) of every slide at 2x -> youtube/yt_slide_XX.png (2160x2160), plus overflow check.
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1200, height: 1200 }, deviceScaleFactor: 2 });
  await p.goto('file://' + path.join(__dirname, 'youtube/youtube.html'), { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.evaluate(() => document.getAnimations().forEach(a => { a.pause(); a.currentTime = 6900; }));
  console.log(await p.$$eval('.slide', ss => ss.map((s, i) => { const b = s.querySelector('.body'); return (i + 1) + ':' + (s.scrollHeight > s.clientHeight + 2 || b.scrollHeight > b.clientHeight + 2 ? ' OVERFLOW' : ' ok'); }).join('  ')));
  const s = await p.$$('.slide');
  for (let i = 0; i < s.length; i++) await s[i].screenshot({ path: path.join(__dirname, `youtube/yt_slide_${String(i + 1).padStart(2, '0')}.png`) });
  await b.close();
})();
