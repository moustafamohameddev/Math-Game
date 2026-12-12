// guide.html -> guide.pdf (A4) + guide_page_XX.png previews
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 1.5 });
  await p.goto('file://' + path.join(__dirname, 'guide.html'), { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  console.log(await p.$$eval('.page', ps => ps.map((s, i) => (i + 1) + (s.scrollHeight > s.clientHeight + 2 ? ' OVERFLOW ' + (s.scrollHeight - s.clientHeight) : ' ok')).join(' | ')));
  await p.pdf({ path: path.join(__dirname, 'guide.pdf'), format: 'A4', printBackground: true, preferCSSPageSize: true });
  const ps = await p.$$('.page');
  for (let i = 0; i < ps.length; i++) await ps[i].screenshot({ path: path.join(__dirname, `guide_page_${i + 1}.png`) });
  await b.close();
})();
