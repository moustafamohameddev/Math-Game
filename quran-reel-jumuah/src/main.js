// Entry point: render mode (driven by the renderer) and preview mode (plays with the audio in a browser).
"use strict";
const canvas = document.getElementById("c"), CTX = canvas.getContext("2d");
function renderAt(t) {
  const ctx = CTX; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H);
  drawScenes(ctx, t);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over"; ctx.shadowBlur = 0;
  finish(ctx, t);
  for (let i = 0; i < TL.phrases.length; i++) drawPhrase(ctx, t, i);
  drawChrome(ctx, t);
}
window.READY = (async () => {
  await Promise.all(['40px AmiriQuran', '700 40px ReemKufi', '40px AmiriLatin', 'italic 40px AmiriLatin', '700 40px AmiriAr']
    .map(f => document.fonts.load(f, "وَمِنۡ ءَايَٰتِهِۦٓ abc ٣٩")));
  await document.fonts.ready;
  initScenes(); renderAt(0.0); return true;
})();
window.renderAt = renderAt;
if (!/render/.test(location.search)) {
  document.body.classList.add("preview");
  const audio = document.getElementById("audio"), btn = document.getElementById("play");
  btn.onclick = () => { btn.style.display = "none"; audio.currentTime = 0; audio.play(); (function loop() { renderAt(audio.currentTime); if (!audio.ended) requestAnimationFrame(loop); else btn.style.display = "block"; })(); };
} else document.body.classList.add("render");
