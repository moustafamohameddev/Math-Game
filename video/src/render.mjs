// node render.mjs --stills t1,t2,... --out dir      -> JPEG stills
// node render.mjs --video out.mp4 [--from s --to s --fps n --scale k]
import { createRequire } from 'module';
const { chromium } = createRequire('/root/')(process.env.PW || 'playwright');
import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, arr) => (v.startsWith('--') && a.push([v.slice(2), arr[i + 1]]), a), []));
const dir = path.dirname(new URL(import.meta.url).pathname);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
page.on('pageerror', e => console.error('PAGEERR', e.message));
await page.goto('file://' + dir + '/index.html');
await page.evaluate(async () => { await Promise.all(['700 64px Amiri', '400 40px Amiri', '800 60px Cairo', '600 40px Cairo', '600 31px CairoL'].map(f => document.fonts.load(f, 'أبجد abc'))); await document.fonts.ready; });
const total = await page.evaluate(() => window.TOTAL);
const scale = +(args.scale || 1);
const grab = t => page.evaluate(([t, s]) => {
  drawFrame(t);
  let c = document.getElementById('cv');
  if (s !== 1) { const o = document.createElement('canvas'); o.width = 1080 * s; o.height = 1920 * s; o.getContext('2d').drawImage(c, 0, 0, o.width, o.height); c = o; }
  return c.toDataURL('image/jpeg', 0.92).split(',')[1];
}, [t, scale]);
if (args.stills) {
  fs.mkdirSync(args.out, { recursive: true });
  for (const [i, t] of args.stills.split(',').map(Number).entries())
    fs.writeFileSync(path.join(args.out, `s${String(i).padStart(3, '0')}.jpg`), Buffer.from(await grab(t), 'base64'));
} else {
  const fps = +(args.fps || 30), from = +(args.from || 0), to = +(args.to || total);
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', args.video], { stdio: ['pipe', 'inherit', 'inherit'] });
  const n = Math.round((to - from) * fps);
  for (let f = 0; f < n; f++) {
    const buf = Buffer.from(await grab(from + f / fps), 'base64');
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (f % 150 === 0) console.log(`frame ${f}/${n}`);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
}
console.log('TOTAL', total);
await browser.close();
