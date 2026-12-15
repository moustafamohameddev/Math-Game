// Explainer episodes: the script lives in episode.js (groups[].vo).
//   node make_vo.mjs ../episodes/<ep> prompt        -> prints the ElevenLabs prompt (one line per group)
//   node make_vo.mjs ../episodes/<ep> placeholder   -> writes words.js with estimated timings (preview without voice)
//   node make_vo.mjs ../episodes/<ep> check         -> compares words.js (real VO) with the script, group by group
import fs from 'fs';
import path from 'path';
const [epDir, mode] = process.argv.slice(2);
const window = {};
new Function('window', fs.readFileSync(path.join(epDir, 'episode.js'), 'utf8'))(window);
const G = window.EP.groups;
const isTag = w => w.startsWith('[') || w.endsWith(']');
const toks = vo => vo.split(/\s+/).filter(w => w && !isTag(w));

if (mode === 'prompt') { console.log(G.map(g => g.vo).join('\n')); }
else if (mode === 'placeholder') {
  // ~ narrator pace: duration from letter count (diacritics ignored) + pauses on punctuation and [pause]
  let t = 0; const out = [];
  for (const g of G) {
    const slow = /\[slowly\]/.test(g.vo) ? 1.3 : 1;
    for (const raw of g.vo.split(/\s+/).filter(Boolean)) {
      if (raw === '[pause]') { t += 0.45; continue; }
      if (isTag(raw)) continue;
      const letters = raw.replace(/[ً-ٰٟ…؟!،:.«»]/g, '').length;
      const d = (0.13 + 0.058 * letters) * slow;
      out.push({ text: raw, start: +t.toFixed(3), end: +(t + d).toFixed(3) }); t += d + 0.04;
      if (/[.!؟]$/.test(raw)) t += 0.42; else if (/…$/.test(raw)) t += 0.32; else if (/[،:]$/.test(raw)) t += 0.18;
    }
    t += 0.12;
  }
  fs.writeFileSync(path.join(epDir, 'words.js'), '// PLACEHOLDER timings (no voice yet)\nwindow.VO_WORDS=' + JSON.stringify(out) + ';\n');
  console.log('placeholder words', out.length, 'duration', t.toFixed(1));
} else if (mode === 'check') {
  new Function('window', fs.readFileSync(path.join(epDir, 'words.js'), 'utf8'))(window);
  const VW = window.VO_WORDS; let i = 0, ok = true;
  G.forEach((g, gi) => { const tk = toks(g.vo); const got = VW.slice(i, i + tk.length).map(w => w.text);
    const bad = tk.some((w, k) => (got[k] || '').replace(/[^ء-ي]/g, '').slice(0, 3) !== w.replace(/[^ء-ي]/g, '').slice(0, 3));
    if (bad) { ok = false; console.log(`group ${gi} MISMATCH\n  script: ${tk.join(' ')}\n  voice : ${got.join(' ')}`); }
    i += tk.length; });
  console.log(ok && i === VW.length ? `OK ${i} words` : `words in script ${i}, in voice ${VW.length}`);
}
