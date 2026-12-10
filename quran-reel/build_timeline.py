#!/usr/bin/env python3
"""Build the reel timeline: exact Uthmani text (Fussilat 41:39-43) aligned to the
recitation's word timings, phrase grouping, translation per phrase, and an audio
energy envelope that drives the visuals. Output: src/timeline.js"""
import json, re, subprocess, sys, difflib
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parent
AUDIO = ROOT / "assets" / "recitation.mp3"
FPS = 30

src = json.loads((ROOT / "data" / "fussilat_39_43.json").read_text(encoding="utf-8"))
times = json.loads((ROOT / "data" / "words_asr.json").read_text())

# Recognised words (ElevenLabs Scribe) – only used to verify the alignment.
ASR = ("ومن آياته أنك ترى الأرض خاشعة فإذا أنزلنا عليها الماء اهتزت وربت إن الذي أحياها لمحيي الموتى إنه على كل شيء قدير "
       "إن الذين يلحدون في آياتنا لا يخفون علينا أفمن يلقى في النار خير أم من يأتي آمنا يوم القيامة اعملوا ما شئتم إنه بما تعملون بصير "
       "إن الذين كفروا بالذكر لما جاءهم وإنه لكتاب عزيز لا يأتيه الباطل من بين يديه ولا من خلفه تنزيل من حكيم حميد "
       "ما يقال لك إلا ما قد قيل للرسل من قبلك إن ربك لذو مغفرة وذو عقاب أليم").split()

words = []  # (ayah, text)
for v in src["verses"]:
    for w in v["text"].split():
        words.append((v["id"], w))

assert len(words) == len(times) == len(ASR) == 87, (len(words), len(times), len(ASR))

def skeleton(s):
    s = re.sub(r"[ؐ-ًؚ-ٰٟۖ-ۭـࣰ-ࣲ]", "", s)
    s = s.replace("ٱ", "ا").replace("آ", "ا").replace("أ", "ا").replace("إ", "ا").replace("ء", "ا").replace("ى", "ي")
    return s.replace(".", "")

bad = []
for i, ((a, w), asr) in enumerate(zip(words, ASR)):
    r = difflib.SequenceMatcher(None, skeleton(w), skeleton(asr)).ratio()
    if r < 0.6:
        bad.append((i, w, asr, round(r, 2)))
if bad:
    print("ALIGNMENT MISMATCH:", bad); sys.exit(1)
print("alignment OK: 87/87 Uthmani words match the recitation")

# Phrases: (first word index, last word index, English – Saheeh International, scene)
P = [
    (0, 1,   "And of His signs", "earth"),
    (2, 5,   "is that you see the earth stilled,", "earth"),
    (6, 9,   "but when We send down upon it rain,", "earth"),
    (10, 11, "it quivers and grows.", "earth"),
    (12, 16, "Indeed, He who has given it life is the Giver of Life to the dead.", "earth"),
    (17, 21, "Indeed, He is over all things competent.", "earth"),
    (22, 26, "Indeed, those who inject deviation into Our verses", "cosmos"),
    (27, 29, "are not concealed from Us.", "cosmos"),
    (30, 34, "So, is he who is cast into the Fire better", "cosmos"),
    (35, 40, "or he who comes secure on the Day of Resurrection?", "cosmos"),
    (41, 43, "Do whatever you will;", "cosmos"),
    (44, 47, "indeed, He is Seeing of what you do.", "cosmos"),
    (48, 53, "Indeed, those who disbelieve in the message after it has come to them...", "book"),
    (54, 56, "And indeed, it is a mighty Book.", "book"),
    (57, 62, "Falsehood cannot approach it from before it", "book"),
    (63, 65, "or from behind it;", "book"),
    (66, 69, "[it is] a revelation from a [Lord who is] Wise and Praiseworthy.", "book"),
    (70, 72, "Nothing is said to you, [O Muhammad],", "path"),
    (73, 79, "except what was already said to the messengers before you.", "path"),
    (80, 83, "Indeed, your Lord is a possessor of forgiveness", "path"),
    (84, 86, "and a possessor of painful penalty.", "path"),
]
assert P[0][0] == 0 and P[-1][1] == 86 and all(P[i][1] + 1 == P[i + 1][0] for i in range(len(P) - 1))

# Tanzil encodes open tanween as U+0657/U+065E/U+0656; the display font expects the standard
# Unicode open-tanween marks U+08F0/U+08F1/U+08F2 (same marks, standard code points).
OPEN_TANWEEN = str.maketrans({"\u0657": "\u08F0", "\u065E": "\u08F1", "\u0656": "\u08F2"})
AR_DIGITS = str.maketrans("0123456789", "٠١٢٣٤٥٦٧٨٩")
phrases = []
for a, b, en, scene in P:
    ws = [{"t": words[i][1].translate(OPEN_TANWEEN), "s": times[i][0], "e": times[i][1], "ayah": words[i][0]} for i in range(a, b + 1)]
    ayah_end = None
    if b == 86 or words[b + 1][0] != words[b][0]:
        ayah_end = words[b][0]
    phrases.append({"words": ws, "en": en, "scene": scene, "s": ws[0]["s"], "e": ws[-1]["e"],
                    "ayahEnd": ayah_end, "ayahEndAr": str(ayah_end).translate(AR_DIGITS) if ayah_end else None})
for p in phrases:
    for w in p["words"]:
        assert w["ayah"] == p["words"][0]["ayah"], "a phrase must not cross an ayah"

# Audio energy envelope (RMS per frame, smoothed, 0..1)
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(AUDIO), "-ac", "1", "-ar", "16000", "-f", "f32le", "-"],
                     capture_output=True, check=True).stdout
x = np.frombuffer(raw, dtype=np.float32)
duration = len(x) / 16000
hop = 16000 // FPS
n = int(np.ceil(duration * FPS))
rms = np.array([np.sqrt(np.mean(x[i * hop:(i + 1) * hop] ** 2) + 1e-12) for i in range(n)])
db = 20 * np.log10(rms + 1e-9)
lo, hi = np.percentile(db, 10), np.percentile(db, 99)
env = np.clip((db - lo) / (hi - lo), 0, 1)
k = np.exp(-np.linspace(-2, 2, 7) ** 2); k /= k.sum()
env = np.convolve(env, k, mode="same")

tl = {"fps": FPS, "duration": round(duration, 3), "surah": "فُصِّلَت", "surahNo": 41,
      "ayahs": "٣٩ – ٤٣", "phrases": phrases, "env": [round(float(v), 3) for v in env]}
(ROOT / "src" / "timeline.js").write_text("window.TL = " + json.dumps(tl, ensure_ascii=False) + ";\n", encoding="utf-8")

# Subtitles (Arabic + English) for platforms that accept SRT
def ts(t):
    h, m = divmod(t, 3600); m, s = divmod(m, 60)
    return f"{int(h):02}:{int(m):02}:{int(s):02},{int(round((s % 1) * 1000)) % 1000:03}"
srt = []
for i, p in enumerate(phrases):
    end = phrases[i + 1]["s"] - 0.05 if i + 1 < len(phrases) else duration
    txt = " ".join(w["t"] for w in p["words"]) + (f" ﴿{p['ayahEndAr']}﴾" if p["ayahEnd"] else "")
    srt.append(f"{i + 1}\n{ts(p['s'])} --> {ts(end)}\n{txt}\n{p['en']}\n")
(ROOT / "build").mkdir(exist_ok=True)
(ROOT / "build" / "captions_ar_en.srt").write_text("\n".join(srt), encoding="utf-8")
from fontTools.ttLib import TTFont
cmap = TTFont(str(ROOT / "fonts" / "AmiriQuran.woff2")).getBestCmap()
missing = {c for p in phrases for w in p["words"] for c in w["t"] if ord(c) not in cmap}
assert not missing, f"display font lacks glyphs: {[hex(ord(c)) for c in missing]}"
print("font coverage OK: every character of the text has a glyph")
print(f"timeline: {len(phrases)} phrases, {duration:.2f}s, {n} frames")
