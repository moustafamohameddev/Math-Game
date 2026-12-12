"""Post 08 (Instagram) — «ورد النوم: 3 أوراد قبل النوم من صحيح البخاري».
Style: the light typographic style of post 03 («إياك»): no pictures, a big black word-card hook,
gold headings, black evidence cards. Animations are CSS; render_video.js turns each slide into an MP4.
Quran text: api.quran.com (assets/quran.json). Hadith text: Bukhari 5010, 5009, 5017 and Muslim 1893
(assets/*.json from fawazahmed0/hadith-api). Every quoted phrase is sliced from those files and asserted.
The YouTube square images have their own build: youtube/build_youtube.py.
Run: python3 build.py && node still.js && node render_video.js && ./make_reel.sh
"""
import json, pathlib, re, unicodedata

HERE = pathlib.Path(__file__).parent
nz = lambda x: unicodedata.normalize("NFC", x)
Q = {k: nz(v.strip()) for k, v in json.load(open(HERE / "assets/quran.json", encoding="utf-8")).items()}
B = {n: nz(json.load(open(HERE / f"assets/bukhari_{n}.json", encoding="utf-8"))["hadiths"][0]["text"]) for n in (5009, 5010, 5017)}
M1893 = nz(json.load(open(HERE / "assets/muslim_1893.json", encoding="utf-8"))["hadiths"][0]["text"])


def cut(text, start, end):
    start, end = nz(start), nz(end)
    i = text.index(start)
    return text[i:text.index(end, i) + len(end)]


H_KURSI = cut(B[5010], "إِذَا أَوَيْتَ", "حَتَّى تُصْبِحَ")
H_HOOK = cut(H_KURSI, "لَنْ يَزَالَ", "حَافِظٌ")
H_SADAQ = cut(B[5010], "صَدَقَكَ", "ذَاكَ شَيْطَانٌ")
H_BAQ = cut(B[5009], "مَنْ قَرَأَ", "كَفَتَاهُ")
H_MUAW = cut(B[5017], "كَانَ إِذَا أَوَى", "ثَلاَثَ مَرَّاتٍ")
H_DALL = cut(M1893, "مَنْ دَلَّ", "فَاعِلِهِ")
for s in ("جَمَعَ كَفَّيْهِ", "نَفَثَ فِيهِمَا", "فَقَرَأَ فِيهِمَا", "يَمْسَحُ بِهِمَا", "يَبْدَأُ بِهِمَا عَلَى رَأْسِهِ وَوَجْهِهِ", "ثَلاَثَ مَرَّاتٍ"):
    assert nz(s) in H_MUAW, s
assert "آيَةَ الْكُرْسِيِّ" in H_KURSI
KURSI_OPEN = " ".join(Q["2:255"].split(" ")[:7])  # ٱللَّهُ لَآ إِلَـٰهَ إِلَّا هُوَ ٱلْحَىُّ ٱلْقَيُّومُ
assert KURSI_OPEN.endswith(nz("ٱلْقَيُّومُ")), KURSI_OPEN

ACCOUNT = {"name": "القارئ مصطفى محمد", "handle": "@moustafamohamed.official"}
TOTAL = 7
SERIES = "ورد النوم"
SAW = "صلى الله عليه وسلم"
O, C = "﴿", "﴾"
ARROW = '<svg class="arr" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>'
PEEK = '<div class="peek a-peek"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M15 6l-6 6 6 6"/></svg></div>'


def a(d, cls="a"):
    return f'class="{cls}" style="--d:{d}s"'


def chrome(n, teaser=None):
    bars = "".join(f'<i class="{"on" if k < n else ""}"></i>' for k in range(TOTAL))
    top = (f'<div class="prog">{bars}</div>'
           f'<div class="head"><div class="avatar"><img src="assets/portrait.jpg" alt=""></div>'
           f'<div><div class="name">{ACCOUNT["name"]}</div><div class="handle" dir="ltr">{ACCOUNT["handle"]}</div></div>'
           f'<div class="counter">{n} / {TOTAL}</div></div>')
    nxt = f'<span class="swipe a-nudge">{teaser} {ARROW}</span>' if teaser else f'<b dir="ltr">{ACCOUNT["handle"]}</b>'
    return top, f'<div class="foot"><span>{SERIES}</span>{nxt}</div>'


def slide(n, body, teaser=None, cls=""):
    top, foot = chrome(n, teaser)
    return f'<section class="slide {cls}" data-n="{n}">{top}<div class="body">{body}</div>{foot}{PEEK if n < TOTAL else ""}</section>'


def ayah(k):
    n = "".join("٠١٢٣٤٥٦٧٨٩"[int(c)] for c in k.split(":")[1])
    return f'{Q[k]} <span class="an">{O}{n}{C}</span>'


S = []

# 1 — HOOK (fully visible from frame 0: it is the feed thumbnail; motion only loops)
S.append(slide(1, f'''
  <div class="tag">🌙 قبل أن تنام</div>
  <h1 class="hook"><span class="l1">آية تقرؤها قبل النوم…</span><span class="l2"><em>فلا يزال معك</em></span><span class="l3">حافظٌ من الله<br>حتى تصبح!</span></h1>
  <div class="word-card">
    <span class="wc-ref">آية الكرسي · البقرة 255</span>
    <span class="q kw-ayah glow">{KURSI_OPEN}</span>
  </div>
  <p class="cover-sub">و<b>3 أوراد</b> قبل النوم… كلها في <span>صحيح البخاري</span></p>
''', "اسحب", "cover"))

# 2 — WIRD 1: full Ayat al-Kursi
S.append(slide(2, f'''
  <h2 {a(0, "t a")}><span class="num-b">1</span> آية الكرسي</h2>
  <div {a(.3, "ev kursi a")}><div class="ev-h"><b>سورة البقرة · الآية 255</b><span>اقرأها وأنت على فراشك</span></div>
    <div class="q ev-v">{Q["2:255"]} <span class="an">{O}٢٥٥{C}</span></div></div>
''', "ما الدليل؟"))

# 3 — PROOF (Bukhari 5010)
S.append(slide(3, f'''
  <h2 {a(0, "t a")}>ما الدليل؟</h2>
  <p {a(.3, "lead sm a")}>وكّل النبي {SAW} أبا هريرة بحفظ زكاة رمضان، فجاءه آتٍ يأخذ من الطعام ثلاث ليالٍ، وفي الثالثة قال له:</p>
  <blockquote {a(.9, "quote a")}>
    <p class="hadi">«{H_KURSI}»</p>
  </blockquote>
  <div {a(1.8, "fact a")}><span>فقال النبي {SAW}:<br><b class="hadi big">«{H_SADAQ}»</b></span></div>
  <div {a(2.4, "cite-chip a")}>صحيح البخاري · 5010</div>
''', "الورد الثاني"))

# 4 — WIRD 2: last two ayat of al-Baqarah (Bukhari 5009)
S.append(slide(4, f'''
  <h2 {a(0, "t a")}><span class="num-b">2</span> آخر آيتين من البقرة</h2>
  <div {a(.3, "ev baq a")}><div class="ev-h"><b>سورة البقرة · 285–286</b></div>
    <div class="q ev-v">{ayah("2:285")} {ayah("2:286")}</div></div>
  <blockquote {a(1.2, "quote a")}>
    <p>قال النبي {SAW}: <b class="hadi big">«{H_BAQ}»</b></p>
    <cite>صحيح البخاري · 5009</cite>
  </blockquote>
''', "الورد الثالث"))

# 5 — WIRD 3: al-Mu'awwidhat, the Prophet's way (Bukhari 5017)
STEPS = [("اجمع كفّيك", "جَمَعَ كَفَّيْهِ"), ("انفث فيهما", "نَفَثَ فِيهِمَا"),
         ("اقرأ فيهما: الإخلاص والفلق والناس", "فَقَرَأَ فِيهِمَا"), ("امسح بهما ما استطعت من جسدك، وابدأ برأسك ووجهك", "يَمْسَحُ بِهِمَا")]
for _, frag in STEPS:
    assert nz(frag) in H_MUAW, frag
steps = "".join(f'<div {a(.7 + k * .45, "step a")}><span class="u-i">{k + 1}</span><p>{t}</p></div>' for k, (t, _) in enumerate(STEPS))
S.append(slide(5, f'''
  <h2 {a(0, "t a")}><span class="num-b">3</span> المعوذات بالطريقة النبوية</h2>
  <p {a(.3, "lead sm a")}>تقول عائشة رضي الله عنها: كان النبي {SAW} إذا أوى إلى فراشه كل ليلة:</p>
  <div class="steps">{steps}</div>
  <div class="x3-row"><div {a(2.6, "x3 a-stamp")}>× 3 مرات</div><div {a(2.9, "cite-chip a")}>صحيح البخاري · 5017</div></div>
''', "الخلاصة"))

# 6 — SUMMARY
S.append(slide(6, f'''
  <h2 {a(0, "t a")}>وردك الليلة</h2>
  <div class="sum">
    <div {a(.4, "rk a-pop")}><b>1</b><span>آية الكرسي</span></div><i {a(.7, "a")}>+</i>
    <div {a(1, "rk a-pop")}><b>2</b><span>خواتيم البقرة</span></div><i {a(1.3, "a")}>+</i>
    <div {a(1.6, "rk a-pop")}><b>3</b><span>المعوذات ×3</span></div>
  </div>
  <div {a(2.2, "eq a-pop")}>= ورد كامل قبل النوم 🌙</div>
  <p {a(3, "lead c a")}>أتشقّ عليك الثلاثة؟ <b>ابدأ بواحد الليلة،</b><br>ثم زد عليه. ومن لا يحفظ آيتي البقرة<br>فليقرأهما من المصحف حتى يحفظهما.</p>
''', "سؤال"))

# 7 — QUIZ + SHARE (Muslim 1893)
S.append(slide(7, f'''
  <h2 {a(0, "t a")}>سؤال سريع 👇</h2>
  <p {a(.3, "big-q a")}>كم مرة كان النبي {SAW}<br>يمسح بكفّيه بعد قراءة <b class="g">المعوذات</b>؟</p>
  <div class="opts"><div {a(.8, "opt a-pop")}><i>أ</i>1</div><div {a(1, "opt a-pop")}><i>ب</i>2</div><div {a(1.2, "opt a-pop")}><i>ج</i>3</div></div>
  <div class="acts">
    <div {a(1.8, "act main a")}><span class="a-i">📤</span><div><b>أرسله لمن تحب</b><small>قال النبي {SAW}: «<span class="hadi">{H_DALL}</span>» · مسلم 1893</small></div></div>
    <div {a(2.2, "act a")}><span class="a-i">🔖</span><div><b>احفظه</b><small>وارجع إليه قبل نومك حتى تحفظ الورد</small></div></div>
  </div>
''', None))

T = (HERE / "template_base.html").read_text(encoding="utf-8")
T = re.sub(r"<title>.*?</title>", "<title>ورد النوم · 08</title>", T)
T = T.replace("family=Amiri+Quran&", "family=Amiri:wght@400;700&family=Amiri+Quran&")
T = T.replace("</style>", (HERE / "anim.css").read_text(encoding="utf-8") + (HERE / "post.css").read_text(encoding="utf-8") + "</style>")
(HERE / "carousel.html").write_text(T.replace("<!--SLIDES-->", "\n".join(S)), encoding="utf-8")
print("built", len(S), "slides")
