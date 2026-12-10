// Frame renderer: serves the project locally, opens N headless Chromium pages, renders every frame
// (pure function of time) as JPEG. Usage: node render.js [--fps 30] [--workers 4] [--only t1,t2,...]
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = __dirname, OUT = path.join(ROOT, "build", "frames");
const args = process.argv.slice(2), opt = k => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const FPS = +(opt("--fps") || 30), WORKERS = +(opt("--workers") || 4), ONLY = opt("--only");
const MIME = { ".html": "text/html", ".js": "text/javascript", ".woff2": "font/woff2", ".mp3": "audio/mpeg", ".json": "application/json" };
const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(req.url.split("?")[0]));
  if (!p.startsWith(ROOT) || !fs.existsSync(p)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "Content-Type": MIME[path.extname(p)] || "application/octet-stream" }); fs.createReadStream(p).pipe(res);
});
(async () => {
  await new Promise(r => server.listen(0, r));
  const url = `http://127.0.0.1:${server.address().port}/src/index.html?render`;
  const tl = JSON.parse(fs.readFileSync(path.join(ROOT, "src", "timeline.js"), "utf8").replace(/^window\.TL = /, "").replace(/;\s*$/, ""));
  let jobs;
  if (ONLY) { jobs = ONLY.split(",").map((t, i) => ({ t: +t, file: path.join(ROOT, "build", "preview", `t_${(+t).toFixed(2)}.jpg`) })); fs.mkdirSync(path.join(ROOT, "build", "preview"), { recursive: true }); }
  else { const n = Math.ceil(tl.duration * FPS); fs.mkdirSync(OUT, { recursive: true }); jobs = [...Array(n).keys()].map(i => ({ t: i / FPS, file: path.join(OUT, `f_${String(i).padStart(5, "0")}.jpg`) })).filter(j => !fs.existsSync(j.file)); }
  const browser = await chromium.launch({ args: ["--disable-gpu-vsync", "--force-color-profile=srgb"] });
  let next = 0, done = 0; const t0 = Date.now();
  await Promise.all([...Array(Math.min(WORKERS, jobs.length)).keys()].map(async () => {
    const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
    page.on("pageerror", e => { console.error("PAGE ERROR", e.message); process.exit(1); });
    await page.goto(url); await page.evaluate(() => window.READY);
    while (next < jobs.length) {
      const j = jobs[next++];
      await page.evaluate(t => window.renderAt(t), j.t);
      await page.screenshot({ path: j.file, type: "jpeg", quality: 94, clip: { x: 0, y: 0, width: 1080, height: 1920 } });
      if (++done % 100 === 0) console.log(`${done}/${jobs.length}  ${((Date.now() - t0) / done).toFixed(0)} ms/frame`);
    }
  }));
  await browser.close(); server.close(); console.log("done", done, "frames in", ((Date.now() - t0) / 1000).toFixed(0), "s");
})();
