#!/usr/bin/env python3
"""Timeline for Al-Jumu'ah 62:9-11: exact Uthmani text aligned to the recitation's word timings.
The reciter repeats «فَٱسۡعَوۡاْ إِلَىٰ ذِكۡرِ ٱللَّهِ», and «يَٰٓأَيُّهَا» is one Uthmani word that the
transcript splits into two, so the alignment is spelled out explicitly and then verified."""
import json, re, subprocess, sys, difflib
from pathlib import Path
import numpy as np
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parent
FPS = 30
src = json.loads((ROOT / "data" / "jumuah_9_11.json").read_text(encoding="utf-8"))
asr = json.loads((ROOT / "data" / "words_asr.json").read_text(encoding="utf-8"))["words"]
U = {v["id"]: v["text"].split() for v in src["verses"]}
assert [len(U[a]) for a in (9, 10, 11)] == [21, 15, 21]

# spoken token -> (ayah, Uthmani word index). ASR 0+1 = يَٰٓأَيُّهَا ; ASR 14-17 = the repeated phrase.
spoken = [[(9, 0), [0, 1]]]
spoken += [[(9, i), [i + 1]] for i in range(1, 13)]           # ASR 2..13
spoken += [[(9, i), [i + 5]] for i in range(9, 13)]           # ASR 14..17 (repeat)
spoken += [[(9, i), [i + 5]] for i in range(13, 21)]          # ASR 18..25
spoken += [[(10, i), [26 + i]] for i in range(15)]            # ASR 26..40
spoken += [[(11, i), [41 + i]] for i in range(21)]            # ASR 41..61
assert sum(len(a) for _, a in spoken) == 62 and sorted(i for _, a in spoken for i in a) == list(range(62))

def skel(s):
    s = re.sub(r"[ؐ-ًؚ-ٰٟۖ-ۭـࣰ-ࣲ]", "", s)
    for a, b in (("ٱ", "ا"), ("آ", "ا"), ("أ", "ا"), ("إ", "ا"), ("ء", "ا"), ("ى", "ي"), ("ٰ", "")):
        s = s.replace(a, b)
    return s.replace(".", "").replace("،", "")
bad = []
for (ay, wi), idx in spoken:
    heard = "".join(asr[i]["t"] for i in idx)
    r = difflib.SequenceMatcher(None, skel(U[ay][wi]), skel(heard)).ratio()
    if r < 0.55: bad.append((U[ay][wi], heard, round(r, 2)))
if bad: print("ALIGNMENT MISMATCH", bad); sys.exit(1)
print(f"alignment OK: {len(spoken)} spoken words -> Uthmani text (57 words, 1 repeated phrase)")
# every Uthmani word is recited at least once
assert {(a, i) for a in U for i in range(len(U[a]))} == {k for k, _ in spoken}

OPEN_TANWEEN = str.maketrans({"ٗ": "ࣰ", "ٞ": "ࣱ", "ٖ": "ࣲ"})
AR = str.maketrans("0123456789", "٠١٢٣٤٥٦٧٨٩")
toks = [{"t": U[a][i].translate(OPEN_TANWEEN), "s": asr[idx[0]]["s"], "e": asr[idx[-1]]["e"], "ayah": a, "wi": i} for (a, i), idx in spoken]

# phrases over spoken-token indices: (first, last, English – Saheeh International)
P = [(0, 2, "O you who have believed,"), (3, 5, "when [the adhan] is called for the prayer"),
     (6, 8, "on the day of Jumu'ah [Friday],"), (9, 12, "then proceed to the remembrance of Allah"),
     (13, 16, "then proceed to the remembrance of Allah"), (17, 18, "and leave trade."),
     (19, 21, "That is better for you,"), (22, 24, "if you only knew."),
     (25, 27, "And when the prayer has been concluded,"), (28, 30, "disperse within the land"),
     (31, 34, "and seek from the bounty of Allah,"), (35, 37, "and remember Allah often"),
     (38, 39, "that you may succeed."), (40, 44, "But when they saw a transaction or a diversion,"),
     (45, 46, "[O Muhammad], they rushed to it"), (47, 48, "and left you standing."),
     (49, 53, "Say, “What is with Allah is better"), (54, 57, "than diversion and than a transaction,"),
     (58, 60, "and Allah is the best of providers.”")]
assert P[0][0] == 0 and P[-1][1] == len(toks) - 1 and all(P[k][1] + 1 == P[k + 1][0] for k in range(len(P) - 1))
phrases = []
for a, b, en in P:
    ws = toks[a:b + 1]
    assert len({w["ayah"] for w in ws}) == 1
    last = ws[-1]
    end = last["wi"] == len(U[last["ayah"]]) - 1 and (b == len(toks) - 1 or toks[b + 1]["ayah"] != last["ayah"])
    phrases.append({"words": ws, "en": en, "s": ws[0]["s"], "e": last["e"],
                    "ayahEnd": last["ayah"] if end else None, "ayahEndAr": str(last["ayah"]).translate(AR) if end else None})

cmap = TTFont(str(ROOT / "fonts" / "AmiriQuran.woff2")).getBestCmap()
miss = {c for w in toks for c in w["t"] if ord(c) not in cmap}
assert not miss, [hex(ord(c)) for c in miss]
print("font coverage OK")

audio = ROOT / "assets" / "recitation.mp3"
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(audio), "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True, check=True).stdout
x = np.frombuffer(raw, dtype=np.float32); dur = len(x) / 16000; hop = 16000 // FPS; n = int(np.ceil(dur * FPS))
db = 20 * np.log10(np.array([np.sqrt(np.mean(x[i * hop:(i + 1) * hop] ** 2) + 1e-12) for i in range(n)]) + 1e-9)
env = np.clip((db - np.percentile(db, 10)) / (np.percentile(db, 99) - np.percentile(db, 10)), 0, 1)
k = np.exp(-np.linspace(-2, 2, 7) ** 2); env = np.convolve(env, k / k.sum(), mode="same")

tl = {"fps": FPS, "duration": round(dur, 3), "phrases": phrases, "env": [round(float(v), 3) for v in env],
      "title": "سورة الجُمُعة", "range": "الآيات ٩ – ١١", "ayahs": [9, 10, 11], "chip": "تذكير الجمعة",
      "cta": "أرسلها لمن تحب… تذكيرًا بالجمعة", "ctaStart": 70.6}
(ROOT / "src" / "timeline.js").write_text("window.TL = " + json.dumps(tl, ensure_ascii=False) + ";\n", encoding="utf-8")

def ts(t):
    m, s = divmod(t, 60); return f"00:{int(m):02}:{int(s):02},{int(round((s % 1) * 1000)) % 1000:03}"
srt = []
for i, p in enumerate(phrases):
    end = phrases[i + 1]["s"] - 0.05 if i + 1 < len(phrases) else dur
    srt.append(f"{i + 1}\n{ts(p['s'])} --> {ts(end)}\n" + " ".join(w["t"] for w in p["words"]) + (f" ﴿{p['ayahEndAr']}﴾" if p["ayahEnd"] else "") + f"\n{p['en']}\n")
(ROOT / "output").mkdir(exist_ok=True)
(ROOT / "output" / "captions_ar_en.srt").write_text("\n".join(srt), encoding="utf-8")
print(f"timeline: {len(phrases)} phrases, {dur:.2f}s, {n} frames")
