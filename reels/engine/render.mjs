// node render.mjs --ep ../episodes/<folder> --stills t1,t2,... --out dir [--scale k]   -> JPEG stills
// node render.mjs --ep ../episodes/<folder> --video out.mp4 [--from s --to s --fps n --scale k]
// node render.mjs --ep ../episodes/<folder> --cover cover.jpg                            -> cover image (EP.cover)
// node render.mjs --ep ../episodes/<folder> --timeline timeline.json                     -> timings for mix.py
import { createRequire } from 'module';
const req = createRequire(import.meta.url);
const { chromium } = req(process.env.PW || (() => { try { return req.resolve('playwright'); } catch { return '/opt/node-tools/node_modules/playwright/index.js'; } })());
import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, arr) => (v.startsWith('--') && a.push([v.slice(2), arr[i + 1]]), a), []));
const dir = path.dirname(new URL(import.meta.url).pathname);
const browser = await chromium.launch({ args: ['--allow-file-access-from-files'] });
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
page.on('pageerror', e => console.error('PAGEERR', e.message));
page.on('console', m => { if (m.type() === 'error') console.error('CONSOLE', m.text()); });
if (!args.ep) { console.error('need --ep ../episodes/<folder>'); process.exit(1); }
await page.goto('file://' + dir + '/index.html?ep=' + encodeURIComponent(args.ep));
await page.evaluate(async () => { await Promise.all(['700 64px Amiri', '400 40px Amiri', 'italic 400 36px Amiri', '800 60px Cairo', '600 40px Cairo', '600 31px CairoL', '800 60px Baloo', '600 40px Baloo', '800 40px Baloo'].map(f => document.fonts.load(f, 'أبجد abc 123'))); await document.fonts.ready; });
await page.evaluate(async () => { if (window.READY) await window.READY; });
const total = await page.evaluate(() => window.TOTAL);
const scale = +(args.scale || 1);
const grab = t => page.evaluate(([t, s]) => {
  drawFrame(t);
  let c = document.getElementById('cv');
  if (s !== 1) { const o = document.createElement('canvas'); o.width = 1080 * s; o.height = 1920 * s; o.getContext('2d').drawImage(c, 0, 0, o.width, o.height); c = o; }
  return c.toDataURL('image/jpeg', 0.92).split(',')[1];
}, [t, scale]);
if (args.cover) { await page.evaluate(() => drawCover()); const d = await page.evaluate(() => document.getElementById('cv').toDataURL('image/jpeg', 0.95).split(',')[1]); fs.writeFileSync(args.cover, Buffer.from(d, 'base64')); }
else if (args.timeline) { fs.writeFileSync(args.timeline, JSON.stringify(await page.evaluate(() => window.TIMELINE()), null, 1)); }
else if (args.stills) {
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
