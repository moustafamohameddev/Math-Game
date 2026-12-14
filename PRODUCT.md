# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack
Carousel slides are static HTML/CSS (Arabic, RTL) built by a Python script per post under `carousels/NN-name/`, then rendered with Playwright (Chromium) and ffmpeg to MP4 slides, PNG stills, a reel, a PDF and a contact sheet. The "web" platform value is used because the source of every slide is HTML.

## Users
Arabic-speaking Muslims who follow a Quran reciter on Instagram (and a YouTube channel). They meet each post as a swipeable carousel in a feed, on a phone, usually in short idle moments, often at night. They already pray and read Quran; the aim is to teach them something true and checkable about the Quran or the Prophet's authentic Sunnah, in a form they save and return to.

## Product Purpose
A Quran reciter's educational content brand. Each carousel teaches one verifiable thing, with the Quran text and every hadith or tafsir quote taken from a named source and checked by code. Success for the current brief: the viewer saves the post and comes back to it.

## Positioning
The account belongs to a real reciter, not a faceless content farm: his portrait, name and handle sit on every slide, and nothing is published that cannot be traced to a source (api.quran.com, Muyassar tafsir, hadith-api editions, named takhrij).

## Operating Context
- Instagram carousel at 1080x1350, RTL Arabic, delivered as MP4 slides plus PNG stills; a square 1:1 set is made for YouTube community posts.
- Text is in Modern Standard Arabic (fusha), not dialect, for slide copy and captions.
- Every post ships with: slides, reel, contact sheet, PDF, caption, hashtags (at most 5), sources file, design notes.

## Capabilities and Constraints
- No fabricated religious or Quranic information. If a claim cannot be proven from a named source, it is not used.
- No fake references or untested links.
- AI-generated scenes must never show people (no prophets, no companions) and carry the label «تصوير تعبيري».
- The reciter's real face is never regenerated, swapped or altered; the portrait is used as supplied.
- No lead-magnet mechanics ("comment a word to receive a file by DM") for now: the owner asked for ordinary posts with nothing sent to followers.
- Hashtags: at most 5. Do not promise guaranteed numbers or results.
- Upload to Google Drive or any outside service only when the owner explicitly asks for that file.
- Do not delete or overwrite existing files without permission.

## Brand Commitments
- Display name: القارئ مصطفى محمد. Instagram: @moustafamohamed.official. YouTube: @Moustafa_Mohamed.
- Existing identity across posts 01-08: paper #FFFEFB, gold #A8812F with highlight #F6C451, red #B4473F, ink #1B1B1B; Tajawal for interface text, Amiri Quran for Quran text, Amiri for hadith text.
- The owner liked the typographic style of post 03 («إياك»: clean, light, big word-card hook) and disliked post 08's first version.

## Evidence on Hand
- Surah al-Kahf, Uthmani text (api.quran.com): `carousels/06-kahf-stories/assets/kahf_uthmani.json`; Muyassar tafsir for key verses: `assets/muyassar.json`.
- Portrait: `carousels/08-sleep-wird/assets/portrait.jpg`.
- Hadith JSON editions under `carousels/08-sleep-wird/assets/` (Bukhari, Muslim 1893).
- No testimonials, metrics or follower numbers are on hand; none may be invented.

## Product Principles
1. Source first: a claim ships only if code can point to its text.
2. One idea per post, with a hook that is true and checkable.
3. The reciter's voice is calm and exact; the design may be bold, the claims may not.
4. Built to be saved and revisited, not only liked.
5. Fusha copy, readable at phone size at a glance.

## Accessibility & Inclusion
Arabic RTL throughout; large Quran type; sufficient contrast on every slide; no meaning carried by color alone.
