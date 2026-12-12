// Renders every .slide of carousel.html to slide_XX.mp4 (1080x1350, 30fps, H.264) + slide_XX.png (last frame).
// Time is driven frame-by-frame through the Web Animations API, so the output is smooth and deterministic.
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path');
const DUR = +(process.env.DUR || 7), FPS = 30;
const only = process.argv[2] ? +process.argv[2] : null;

function ffmpeg(out) {
  const p = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-vf', 'scale=1920:1080:flags=lanczos', '-c:v', 'libx264', '-preset', 'slow', '-crf', '15', '-tune', 'stillimage', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out]);
  p.stderr.on('data', d => process.stderr.write(d));
  return p;
}

(async () => {
  const dir = __dirname;
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 2100, height: 1200 }, deviceScaleFactor: 2 });
  await p.goto('file://' + path.join(dir, 'youtube/youtube.html'), { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  const n = await p.$$eval('.slide', s => s.length);
  for (let i = 0; i < n; i++) {
    if (only && only !== i + 1) continue;
    const el = (await p.$$('.slide'))[i];
    await el.scrollIntoViewIfNeeded();
    const name = `youtube/yt_slide_${String(i + 1).padStart(2, '0')}`;
    const ff = ffmpeg(path.join(dir, name + '.mp4'));
    for (let f = 0; f < DUR * FPS; f++) {
      await p.evaluate(([k, t]) => {
        const s = document.querySelectorAll('.slide')[k];
        for (const an of s.getAnimations({ subtree: true })) { an.pause(); an.currentTime = t; }
      }, [i, (f / FPS) * 1000]);
      const buf = await el.screenshot({ type: 'jpeg', quality: 95 });
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      if (f === DUR * FPS - 1) await el.screenshot({ path: path.join(dir, name + '.png') });
    }
    ff.stdin.end();
    await new Promise(r => ff.on('close', r));
    console.log('done', name);
  }
  await b.close();
})();
