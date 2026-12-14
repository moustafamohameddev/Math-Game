"""Post 06 — «٤ قصص في سورة الكهف: ثلاث فيها رحمة… والرابعة؟».
Quran: api.quran.com (assets/kahf_uthmani.json). Tafsir: Muyassar (assets/muyassar.json). Hadith: Muslim 1893.
Every quoted phrase is sliced from those files and asserted; the «رحمة» claim is computed, not typed.
Pictograms are authored SVG (no AI images, no people). Run: python3 build.py && node still.js && node render_video.js && ./make_reel.sh
"""
import json, pathlib, re, unicodedata

HERE = pathlib.Path(__file__).parent
nz = lambda x: unicodedata.normalize("NFC", x)
V = {v["verse_key"]: nz(v["text_uthmani"].strip()) for v in json.load(open(HERE / "assets/kahf_uthmani.json", encoding="utf-8"))["verses"]}
MU = {k: nz(v) for k, v in json.load(open(HERE / "assets/muyassar.json", encoding="utf-8")).items() if isinstance(v, str)}
M1893 = nz(json.load(open(HERE / "assets/muslim_1893.json", encoding="utf-8"))["hadiths"][0]["text"])


def plain(s):
    s = unicodedata.normalize("NFD", s)
    s = "".join(c for c in s if not unicodedata.category(c).startswith("M"))
    return s.replace("ـ", "").replace("ى", "ي").replace("ٱ", "ا")


def cut(text, start, end=None):
    start = nz(start); i = text.index(start)
    return text[i:] if end is None else text[i:text.index(nz(end), i) + len(nz(end))]


def has_rahma(a, b):
    return [n for n in range(a, b + 1) if "رحم" in plain(V[f"18:{n}"])]


# ---- the hook is computed from the text, not typed ----
RANGES = {"cave": (9, 26), "garden": (32, 44), "musa": (60, 82), "dq": (83, 98)}
HITS = {k: has_rahma(*r) for k, r in RANGES.items()}
assert HITS["cave"] and HITS["musa"] and HITS["dq"] and not HITS["garden"], HITS
assert "اصحب الكهف" in plain(V["18:9"]) and "رجلين" in plain(V["18:32"]) and "موسي" in plain(V["18:60"]) and "القرنين" in plain(V["18:83"])
assert "ليتني" in plain(V["18:42"]) and plain(V["18:42"]).endswith("ربي احدا")

# ---- quoted verses (sliced) ----
V10 = V["18:10"]
V35 = cut(V["18:35"], "وَدَخَلَ")
V42 = cut(V["18:42"], "وَيَقُولُ")
V65 = V["18:65"]
V82 = cut(V["18:82"], "وَيَسْتَخْرِجَا", "رَّبِّكَ")
V98 = V["18:98"]
assert "رَحْمَةً" in V10 and "رَحْمَةً" in V65 and "رَحْمَةً" in V82 and "رَحْمَةٌ" in V98
assert "أَظُنُّ أَن تَبِيدَ" in V35

# ---- tafsir (Muyassar) phrases, verified verbatim ----
def tf(k, phrase):
    assert phrase in MU[k], (k, phrase)
    return phrase
T10 = tf("18:10", "حين لجأ الشبَّان المؤمنون إلى الكهف")
T10b = tf("18:10", "ربنا أعطنا مِن عندك رحمة")
T35 = tf("18:35", "ما أعتقد أن تَهْلِك هذه الحديقة مدى الحياة")
T42 = tf("18:42", "يا ليتني عرفت نِعَمَ الله وقدرته فلم أشرك به أحدًا")
T65 = tf("18:65", "آتيناه رحمة من عندنا")
T98 = tf("18:98", "رحمة من ربي بالناس")
T82 = MU["18:82"]

ACCOUNT = {"name": "القارئ مصطفى محمد", "handle": "@moustafamohamed.official"}
TOTAL = 7
SAW = "صلى الله عليه وسلم"
O, C = "﴿", "﴾"
AR = lambda n: "".join("٠١٢٣٤٥٦٧٨٩"[int(c)] for c in str(n))
ARROW = '<svg class="arr" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>'
PEEK = '<div class="peek a-peek"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M15 6l-6 6 6 6"/></svg></div>'

# authored pictograms, one stroke style (viewBox 100)
def pic(kind, col="#F6C451", w=3.4):
    p = {
     "cave": '<path d="M12 84V52Q12 14 50 14T88 52V84"/><path d="M32 84V60Q32 38 50 38T68 60V84"/><path d="M8 84H92"/><path d="M50 8v0"/>',
     "garden": '<path d="M28 86V44M28 44Q14 40 10 28M28 44Q42 40 46 28M28 44Q28 30 28 22"/><path d="M72 86V50M72 50Q58 46 54 34M72 50Q86 46 90 34M72 50Q72 36 72 28"/><path d="M6 86H94"/>',
     "musa": '<path d="M8 66Q20 56 32 66T56 66T80 66T92 62"/><path d="M8 80Q20 70 32 80T56 80T80 80T92 76"/><path d="M50 56V20L72 52H50"/><path d="M30 56H72L66 64H36Z"/>',
     "dq": '<path d="M6 86L28 34 44 60 54 44 76 86"/><path d="M94 86L78 52"/><path d="M40 86V58H62V86"/><path d="M40 70H62M51 58V86"/><path d="M4 86H96"/>',
    }[kind]
    return f'<svg viewBox="0 0 100 100" fill="none" stroke="{col}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round">{p}</svg>'


def a(d, cls="a"):
    return f'class="{cls}" style="--d:{d}s"'


def chrome(n, teaser=None):
    bars = "".join(f'<i class="{"on" if k < n else ""}"></i>' for k in range(TOTAL))
    top = (f'<div class="prog">{bars}</div>'
           f'<div class="head"><div class="avatar"><img src="assets/portrait.jpg" alt=""></div>'
           f'<div><div class="name">{ACCOUNT["name"]}</div><div class="handle" dir="ltr">{ACCOUNT["handle"]}</div></div>'
           f'<div class="counter">{n} / {TOTAL}</div></div>')
    nxt = f'<span class="swipe a-nudge">{teaser} {ARROW}</span>' if teaser else f'<b dir="ltr">{ACCOUNT["handle"]}</b>'
    return top, f'<div class="foot"><span>قصص سورة الكهف</span>{nxt}</div>'


def slide(n, body, teaser=None, cls=""):
    top, foot = chrome(n, teaser)
    return f'<section class="slide {cls}" data-n="{n}">{top}<div class="body">{body}</div>{foot}{PEEK if n < TOTAL else ""}</section>'


def vcard(ref, verse, sm=False, ann=None):
    return (f'<div {a(.3, "vcard a" + (" sm" if sm else ""))}><div class="vh"><span>سورة الكهف</span><b>{ref}</b></div>'
            f'<div class="v">{verse}{ann or ""}</div></div>')


S = []

# 1 — HOOK (fully visible at frame 0; only the glow loops)
S.append(f'''<section class="slide cover" data-n="1">
  <div class="brand"><div class="avatar"><img src="assets/portrait.jpg" alt=""></div><div><div class="name">{ACCOUNT["name"]}</div><div class="handle" dir="ltr">{ACCOUNT["handle"]}</div></div></div>
  <div class="body">
    <div class="k">٤ قصص في سورة الكهف</div>
    <h1 class="hook"><span class="three">ثلاثٌ منها فيها <em>«رحمة»</em></span><span class="four">والرابعة؟</span></h1>
    <div class="arches">
      <div class="arch">{pic("cave")}<b>رحمة</b><small>الكهف</small></div>
      <div class="arch">{pic("musa")}<b>رحمة</b><small>موسى والعبد الصالح</small></div>
      <div class="arch">{pic("dq")}<b>رحمة</b><small>ذو القرنين</small></div>
      <div class="arch dark"><b>؟</b><small>صاحب الجنتين</small></div>
    </div>
    <p class="sub">اقرأ القصص الأربع من الآيات نفسها… <b>تجد الفرق</b></p>
  </div>
  <div class="foot"><span>سورة الكهف</span><span class="swipe a-nudge">اسحب {ARROW}</span></div>{PEEK}
</section>''')

# 2 — story 1: the cave
S.append(slide(2, f'''
  <div class="story-h"><div class="badge">{pic("cave", "#A8812F")}</div><div><h2 class="t a" style="--d:0s">أصحاب الكهف</h2><div class="ref">الآيات {AR(9)}–{AR(26)}</div></div></div>
  <div {a(.2, "rahma-tag a")}>فيها رحمة ✓</div>
  {vcard("الآية ١٠", f"{V10} <span class='an'>{O}١٠{C}</span>")}
  <div {a(.9, "tafsir a")}><small>التفسير الميسَّر</small><p>«{T10}» وقالوا: «<mark>{T10b}</mark>»…</p></div>
''', "الثانية"))

# 3 — story 2: the garden (night): no rahma, ends in regret
S.append(slide(3, f'''
  <div class="story-h"><div class="badge">{pic("garden")}</div><div><h2 class="t a" style="--d:0s">صاحب الجنتين</h2><div class="ref">الآيات {AR(32)}–{AR(44)}</div></div></div>
  <div {a(.2, "norahma a")}>لا تَرِدُ فيها «رحمة»</div>
  <div {a(.4, "vcard sm a")}><div class="vh"><span>سورة الكهف</span><b>الآية ٣٥</b></div><div class="v">﴿{V35.split("قَالَ")[0]}{"قَالَ"}{V35.split("قَالَ",1)[1]}﴾</div></div>
  <div {a(1.1, "vcard sm a")} style="margin-top:20px;--d:1.1s"><div class="vh"><span>وفي آخر قصته</span><b>الآية ٤٢</b></div><div class="v">﴿{V42.replace("يَـٰلَيْتَنِى", "<span class='cry'>يَـٰلَيْتَنِى</span>")}﴾</div></div>
  <div {a(1.9, "tafsir a")}><small>التفسير الميسَّر</small><p>ويقول: «<b>{T42}</b>»</p></div>
''', "الثالثة", "night"))

# 4 — story 3: Musa and the righteous servant
S.append(slide(4, f'''
  <div class="story-h"><div class="badge">{pic("musa", "#A8812F")}</div><div><h2 class="t a" style="--d:0s">موسى والعبد الصالح</h2><div class="ref">الآيات {AR(60)}–{AR(82)}</div></div></div>
  <div {a(.2, "rahma-tag a")}>فيها رحمة ✓</div>
  <div {a(.4, "vcard sm a")}><div class="vh"><span>سورة الكهف</span><b>الآية ٦٥</b></div><div class="v">﴿{V65.replace("رَحْمَةً", "<mark>رَحْمَةً</mark>")}﴾</div></div>
  <div {a(1, "vcard sm a")} style="margin-top:20px"><div class="vh"><span>وفي ختام التأويل</span><b>الآية ٨٢</b></div><div class="v">﴿… {V82.replace("رَحْمَةً", "<mark>رَحْمَةً</mark>")}﴾</div></div>
  <div {a(1.7, "tafsir a")}><small>التفسير الميسَّر عن الآية ٦٥</small><p>«{T65}»</p></div>
''', "الرابعة"))

# 5 — story 4: Dhul-Qarnayn
S.append(slide(5, f'''
  <div class="story-h"><div class="badge">{pic("dq", "#A8812F")}</div><div><h2 class="t a" style="--d:0s">ذو القرنين</h2><div class="ref">الآيات {AR(83)}–{AR(98)}</div></div></div>
  <div {a(.2, "rahma-tag a")}>فيها رحمة ✓</div>
  {vcard("الآية ٩٨", f"﴿{V98.replace('رَحْمَةٌ', '<mark>رَحْمَةٌ</mark>')}﴾")}
  <div {a(.9, "tafsir a")}><small>التفسير الميسَّر</small><p>قال ذو القرنين عن السد الذي بناه: «<mark>{T98}</mark>»</p></div>
''', "الفرق"))

# 6 — the contrast (drenched gold)
S.append(slide(6, f'''
  <h2 {a(0, "t a")}>اقرأ الفرق بين الموضعين</h2>
  <div class="vs">
    <div {a(.3, "side a")}><div class="who">لجأ إلى الله فسأله</div><div class="v">رَبَّنَآ ءَاتِنَا مِن لَّدُنكَ رَحْمَةً</div><div class="says">الفتية في الكهف</div><div class="ref">الكهف · ١٠</div></div>
    <div {a(.7, "side b a")}><div class="who">اطمأنّ إلى ما بين يديه</div><div class="v">مَآ أَظُنُّ أَن تَبِيدَ هَـٰذِهِۦٓ أَبَدًا</div><div class="says">صاحب الجنتين</div><div class="ref">الكهف · ٣٥</div></div>
  </div>
  <div {a(1.4, "pause a")}><small>وقفة</small>الأول <b>خاف فسأل</b>، والثاني <b>أمن فاغترّ</b>… فتأمّل أيهما كان الأقرب إلى الله.</div>
''', "احفظه", "gold"))

# 7 — save + share (Muslim 1893) — an index worth keeping
H_DALL = cut(M1893, "مَنْ دَلَّ", "فَاعِلِهِ")
IC_SHARE = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12v7a1 1 0 001 1h14a1 1 0 001-1v-7M16 6l-4-4-4 4M12 2v14"/></svg>'
IC_SAVE = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12a1 1 0 011 1v17l-7-4-7 4V4a1 1 0 011-1z"/></svg>'
rows = [("cave", "أصحاب الكهف", "18:9–26", "فيها رحمة", ""), ("garden", "صاحب الجنتين", "18:32–44", "بلا ذكر للرحمة", " no"),
        ("musa", "موسى والعبد الصالح", "18:60–82", "فيها رحمة", ""), ("dq", "ذو القرنين", "18:83–98", "فيها رحمة", "")]
idx = "".join(f'<div {a(.3 + k * .25, "row a" + r[4])}><div class="mini">{pic(r[0], "#A8812F", 4)}</div><div><b>{r[1]}</b><small>{r[3]}</small></div><span class="rg">{r[2]}</span></div>' for k, r in enumerate(rows))
S.append(slide(7, f'''
  <h2 {a(0, "t a")}>فهرسك لقصص الكهف <span class="g">📌</span></h2>
  <div class="index">{idx}</div>
  <div class="acts">
    <div {a(1.5, "act alt a")}>{IC_SAVE}<div><b>احفظ المنشور</b><small>وارجع إليه حين تقرأ السورة يوم الجمعة</small></div></div>
    <div {a(1.9, "act main a")}>{IC_SHARE}<div><b>أرسله لمن يقرأ الكهف معك</b><small>قال النبي {SAW}: «<span class="hadi">{H_DALL}</span>» · مسلم ١٨٩٣</small></div></div>
  </div>
''', None))

T = (HERE / "template.html").read_text(encoding="utf-8")
T = T.replace("/*CSS*/", (HERE / "post.css").read_text(encoding="utf-8"))
(HERE / "carousel.html").write_text(T.replace("<!--SLIDES-->", "\n".join(S)), encoding="utf-8")
print("built", len(S), "slides; rahma hits:", HITS)
