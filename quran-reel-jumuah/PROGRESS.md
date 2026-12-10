# PROGRESS – quran-reel-jumuah   (updated 2026-12-10)
Phase: DONE (v1 delivered: 81.5 s, 1080x1920@30, -14.7 LUFS, peak -1.5 dBFS)
Current version: v1 → output/Jumuah_9-11_vertical.mp4 (gitignored; sent to the user directly)
Done:
- Audio probed (81.5 s, 44.1 kHz stereo, no clipping); transcribed with word timings (ElevenLabs Scribe).
- Verses identified: Al-Jumu'ah 62:9–11; reciter repeats «فَٱسۡعَوۡاْ إِلَىٰ ذِكۡرِ ٱللَّهِ».
- build_timeline.py: 62 spoken tokens aligned to 57 Uthmani words (verified), font coverage verified, SRT written.
- plan/storyboard.md (Cinematic style; one camera move per shot) → src/scenes.js, scenes A–E.
- Contact-sheet passes over the full duration (preview.sh); fixed: horizon/mosque behind text, minbar overlapping text,
  palm shapes, over-bright suns behind the final verses. Transitions checked at every boundary.
- Full render + master.py (−14 LUFS, cover at 14.6 s) + output/PUBLISH_KIT.md.
Next step: user feedback → `./preview.sh FROM TO` on the changed range, then render.js (skips existing frames: delete changed ones) + master.py
Key decisions & preferences:
- NO star shapes anywhere (user request). No music/SFX under the Quran.
- Text never cut or hidden; safe zones: top 220 px, bottom 420 px, right 140 px.
Key files: build_timeline.py, src/scenes.js, src/engine.js, render.js, master.py, preview.sh
