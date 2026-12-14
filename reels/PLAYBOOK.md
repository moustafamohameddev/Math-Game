# Daily Islamic reel — production playbook

The goal: one new **35–50 s vertical reel (1080×1920, 30 fps)** every day, in the same flat-cartoon style as
`episodes/2026-12-14-tumaanina` (recurring hero: the carpenter with a white shirt, brown apron and dark beard).
Arabic voice, bilingual on-screen text (Arabic + English under it), no music.

Everything is code: `engine/` draws every frame on a canvas (deterministic `drawFrame(t)`), Playwright
captures the frames, ffmpeg encodes. The episode folder holds only the script, timings and voice.

---

## 0. Setup (fresh container)
```bash
cd reels/engine && npm i            # fonts (Amiri, Cairo) from npm
# Playwright + Chromium are pre-installed (render.mjs finds /opt/node-tools/... automatically)
```

## 1. Pick today's topic
- Read `TOPICS.md`. **Never repeat** a topic or a main verse from the "Done" table.
- Pick from the backlog or invent a new one (Islamic only: Quran, manners, worship, character, hope, du'a,
  stories of the Prophets told briefly, good deeds, family, gratitude, patience…). Vary the format day to day:
  - **Numbered list** (“3 أعمال…”, “4 أسباب…”) — uses the shop lanterns as counters (`items`: 2–5).
  - **Single verse reflection** — one verse, a short explanation, a mini story in 2–3 scenes.
  - **Mini story** — the hero meets a neighbour / poor man / child / elder; a lesson; the verse at the peak.
  - **Question hook** — opens with a question (“هل تعلم ما أثقل شيء في الميزان؟”) then the answer.
- Hook in the first 3 s. End with an uplifting line.

## 2. Sources — accuracy is non-negotiable
- **Quran:** fetch every verse from `https://api.quran.com/api/v4/verses/by_key/<s>:<a>?fields=text_uthmani&translations=20`
  (translation 20 = Saheeh International). Copy the Arabic exactly (you may show only the part that is read,
  in imla'i spelling with full tashkeel), and use the Saheeh International English. Cite `Surah s:a`.
- **Hadith:** only very well-known authentic hadith from Bukhari / Muslim whose wording you are certain of,
  short, with the source (e.g. “رواه مسلم”). If there is any doubt about the exact wording → use a Quran verse instead.
  Never invent or paraphrase a hadith as if it were a quote. No weak/fabricated narrations.
- No fatwas, no controversial fiqh, no sectarian content, no politics.

## 3. Voice-over script (ElevenLabs)
- Model **`eleven_v4`**, voice **`TL2AdQgi37ZHBi9kafrE`** (“Mohammed – Deep Arabic Narrator”) — approved by the user.
- **One take only** (`generations_count: 1`) — each take costs ≈ 650–700 credits. Never re-run to "retry".
- Full tashkeel on every word. 80–110 spoken words. Style that the user approved:
  ```
  [warmly] [deep voice] <hook>… [pause] <line>.
  [softly] <point>…
  قَالَ تَعَالَى: [pause] [slowly] [softly] <verse>.
  [warmly] <closing>… [pause] <uplifting last line>.
  ```
  Tags only `[warmly] [softly] [slowly] [pause] [deep voice]`. Ellipses `…` for breaths.
- Use `mcp__ElevenLabs__creative_generate_speech`, then poll `creative_get_flow_run_status`.
  The result has a `words` array with timings → save it as JSON and run:
  ```bash
  python3 engine/words_from_eleven.py /tmp/words.json episodes/<date-slug>/words.js   # prints index → word
  curl -s -o episodes/<date-slug>/vo.mp3 "<media url>"
  ```
  Check the printed words against your script (count and order). Indices printed here are what `episode.js` uses.

## 4. Write `episodes/<YYYY-MM-DD-slug>/episode.js`
Copy `episodes/2026-12-14-tumaanina/episode.js` and change it. Fields:
- `groups`: on-screen captions. `{ at: <first word index>, en: '<English>', ar: '<display words>', verse: true? }`
  - `ar` tokens are separated by spaces and must match the spoken words one-to-one, in order
    (`*word` = gold keyword; tokens starting with `﴿`/`﴾` are ornaments, e.g. `﴿ … ﴾٢٨`).
  - Each group ends where the next starts. Keep groups short (≤ 6 words). The engine logs
    `CAPTION MISMATCH` (render prints `CONSOLE …`) if a group's word count doesn't match — fix it.
  - English line for **every** group (foreigners must understand). Verses: Saheeh International + reference.
- `scenes`: `{ at: <word index where the scene starts>, kind, ...options }` (first scene `at: 0`).
  Kinds: `shop` (exterior; `tod`, `focus: lanternIndex`, `numbersAt`), `room` (`tod`, `rug`, `floatWords`),
  `workshop` (`stopAt`), `rooftop`, `garden` (`tod`, `fruit`), `mosque`, `home` (family table).
  `tod`: night · predawn · dawn · morning · afternoon · sunset · golden.
  `cast`: actors `{ who, pose, x, y, flip, enter:[fromX, t0, t1], kAt: wordIndex, prop }`
  - `who`: hero · wife · son · boy2 · elder · poor · neighbor
  - `pose`: stand · worried · think · point · wave · tasbih · reading · dua · salah · give · water · sit · happy · sad
  - `prop`: beads · saw · book · bag · bread · can
  - `kAt`/`k` drive animated poses (point/give/salah): 0 → 1.
- `items` + `lanternWords` when the episode is a numbered list (lantern i lights on that word).
- `sign`, `endTitle`, `endTitleEn`, `cta` (Arabic + English share line).
- New visual ideas are welcome: add `custom: { myKind(t, lt, d, sc) { cam(...); ... } }` in the episode using the
  engine helpers (`drawSky`, `drawChar`, `actor`, `drawRoom`, `sparkle`, `floatingWords`, …). Keep a new scene
  per idea; change the location/time of day so the reel stays visually varied (≈ one cut every 2–5 s).

## 5. Preview loop (mandatory)
```bash
cd reels/engine
node render.mjs --ep ../episodes/<ep> --stills 1,3,5,...  --out /tmp/st --scale 0.4   # ~18 timestamps
ffmpeg -v error -y -i /tmp/st/s%03d.jpg -vf tile=6x3 -frames:v 1 /tmp/st/sheet.jpg     # then view the sheet
```
Check: captions readable and not cut, Arabic shaping/RTL correct, no hand/prop covering a face, characters
inside the frame, transitions on the right words. Fix → re-render the sheet → repeat.

## 6. Final render + mix
```bash
node render.mjs --ep ../episodes/<ep> --timeline out/timeline.json
node render.mjs --ep ../episodes/<ep> --video out/silent.mp4            # ~4–6 min
python3 mix.py out/timeline.json ../episodes/<ep>/vo.mp3 out/mix.wav    # VO + whooshes + ambience, −14 LUFS
ffmpeg -y -i out/silent.mp4 -i out/mix.wav -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart ../episodes/<ep>/video.mp4
```
Then a final contact sheet from the MP4 (`-vf fps=1/2.5,scale=270:-1,tile=9x2`) and look at it.

## 7. Deliver
- `episodes/<ep>/caption.md`: post title (Arabic | English), description (Arabic + English), hashtags, sources.
- Append a row to `TOPICS.md` (date, topic, verse/hadith refs, folder).
- Commit (`reels/episodes/<ep>/` + `TOPICS.md`) and push.
- Send `video.mp4` to the user (SendUserFile, status proactive) with the title, and a push notification.
- Tell the user, in Egyptian Arabic, in a short message: the topic, the title and caption, the Shatla schedule (§8),
  and a reminder to listen to the recitation of the verse before 8 PM (the narrator is AI) — they can cancel in Shatla.

## 8. Publish via Shatla (Instagram trial reel, 8 PM Cairo)
Account: **@moustafamohamed.official**, Shatla id `cmxl7t0z60xzz10o8gckwsiqe` (check with `mcp__Shatla__list_accounts`
that it is still there with `capabilities.publishing: true`). If the Shatla tools are missing or fail, do not retry
other ways: finish §7 and tell the user that publishing was skipped and why.
1. `stat -c %s episodes/<ep>/video.mp4` → exact size.
2. `mcp__Shatla__create_media_upload` `{kind: VIDEO, mimeType: video/mp4, sizeBytes}` → PUT the bytes within 5 min:
   ```bash
   curl -sS -o /dev/null -w "%{http_code}\n" -X PUT -H "Content-Type: video/mp4" --data-binary @video.mp4 '<upload.url>'
   ```
   (must print 200), then `mcp__Shatla__confirm_media_upload` `{assetId, width: 1080, height: 1920, durationMs}`.
3. `mcp__Shatla__create_scheduled_post`:
   - `type: REEL`, `accountIds: ["cmxl7t0z60xzz10o8gckwsiqe"]`, `media: [{assetId}]`
   - `caption`: the whole `caption.md` without the leading `# ` (≤ 2200 chars)
   - `scheduledAt`: **today 20:00 Africa/Cairo in UTC** (Cairo is UTC+2 in winter → `18:00:00Z`; UTC+3 during
     Egyptian summer time → `17:00:00Z`; compute with
     `D=$(TZ=Africa/Cairo date +%F); date -u -d "$D 20:00 $(TZ=Africa/Cairo date +%z)" +%FT%TZ`),
     `timeZone: "Africa/Cairo"`
   - `instagram: { trial: { graduation: "manual" } }` — **always a trial reel**, the user shares it with
     followers by hand. Never a normal reel, never `publish_post_now`.
4. Save the post id in `caption.md` (`Shatla post: <id> · scheduled 20:00 Cairo`) and include it in the message.
