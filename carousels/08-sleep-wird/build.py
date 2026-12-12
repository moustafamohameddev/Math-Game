"""Post 08 — «ورد النوم: 3 أوراد قبل النوم… ثابتة في صحيح البخاري».
Quran text: api.quran.com (assets/quran.json). Hadith text: Sahih al-Bukhari 5010, 5009, 5017
(assets/bukhari_*.json from fawazahmed0/hadith-api). Every quoted phrase is sliced from those files and asserted.
Scenes: AI-generated, no people, labelled «تصوير تعبيري».
Run: python3 build.py && node still.js && node render_video.js && ./make_reel.sh
"""
import json, pathlib, re, unicodedata

HERE = pathlib.Path(__file__).parent
nz = lambda x: unicodedata.normalize("NFC", x)
Q = {k: nz(v.strip()) for k, v in json.load(open(HERE / "assets/quran.json", encoding="utf-8")).items()}
B = {n: nz(json.load(open(HERE / f"assets/bukhari_{n}.json", encoding="utf-8"))["hadiths"][0]["text"]) for n in (5009, 5010, 5017)}


def cut(text, start, end):
    start, end = nz(start), nz(end)
    i = text.index(start)
    return text[i:text.index(end, i) + len(end)]


H_KURSI = cut(B[5010], "إِذَا أَوَيْتَ", "حَتَّى تُصْبِحَ")
H_SADAQ = cut(B[5010], "صَدَقَكَ", "ذَاكَ شَيْطَانٌ")
H_BAQ = cut(B[5009], "مَنْ قَرَأَ", "كَفَتَاهُ")
H_MUAW = cut(B[5017], "كَانَ إِذَا أَوَى", "ثَلاَثَ مَرَّاتٍ")
for s in ("جَمَعَ كَفَّيْهِ", "نَفَثَ فِيهِمَا", "يَمْسَحُ بِهِمَا", "يَبْدَأُ بِهِمَا عَلَى رَأْسِهِ وَوَجْهِهِ"):
    assert nz(s) in H_MUAW, s
M1893 = nz(json.load(open(HERE / "assets/muslim_1893.json", encoding="utf-8"))["hadiths"][0]["text"])
H_DALL = cut(M1893, "مَنْ دَلَّ", "فَاعِلِهِ")
assert "آيَةَ الْكُرْسِيِّ" in H_KURSI and H_BAQ.endswith(nz("كَفَتَاهُ"))

ACCOUNT = {"name": "القارئ مصطفى محمد", "handle": "@moustafamohamed.official"}
SERIES = "ورد النوم"
TOTAL = 7
SAW = "صلى الله عليه وسلم"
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


def scene(img, cls, d=None):
    st = f' style="--d:{d}s"' if d is not None else ""
    return f'<div class="scene {cls}"{st}><img src="assets/{img}" alt=""><span class="ai">تصوير تعبيري</span></div>'


def ayah(k):
    n = k.split(":")[1]
    ar = "".join("٠١٢٣٤٥٦٧٨٩"[int(c)] for c in n)
    return f'{Q[k]} <span class="an">﴿{ar}﴾</span>'


S = []

# 1 — COVER (visible at frame 0). Hook = words from Bukhari 5010, sliced + asserted.
H_HOOK = cut(B[5010], "لَنْ يَزَالَ", "حَافِظٌ")
assert H_HOOK in H_KURSI
S.append(slide(1, f'''
  <div class="stars"></div>
  <div class="cv-stage">{scene("scene_town.png", "cover-scene")}</div>
  <div class="cv-kick">🌙 قبل أن تُطفئ النور</div>
  <h1 class="cv-hook hadi">«{H_HOOK}»</h1>
  <p class="cv-sub">حتى تُصبح… <b>3 أوراد قبل النوم</b> من صحيح البخاري</p>
  <div class="cv-chips"><i>آية الكرسي</i><i>خواتيم البقرة</i><i>المعوذات</i></div>
''', "الورد الأول", "cover dark"))

# 2 — Ayat al-Kursi text
S.append(slide(2, f'''
  <div class="w-top"><span {a(0, "w-pill a")}>الورد 1 من 3 · آية الكرسي</span><span {a(.1, "w-ref a")}>البقرة 255</span></div>
  <div {a(.3, "qbox a")}><p class="q">{ayah("2:255")}</p></div>
  <p {a(1.2, "hint a")}>اقرأها وأنت على فراشك… والدليل في الشريحة التالية 👈</p>
''', "ما الدليل؟"))

# 3 — Ayat al-Kursi proof (story of Abu Hurayra)
S.append(slide(3, f'''
  <div class="w-top"><span {a(0, "w-pill a")}>دليل آية الكرسي</span></div>
  {scene("scene_lantern.png", "w-scene a", .1)}
  <p {a(.4, "story a")}>وكّل النبي {SAW} أبا هريرة بحفظ زكاة رمضان، فجاءه آتٍ يأخذ من الطعام ثلاث ليالٍ، وفي الثالثة قال له:</p>
  <p {a(.8, "had a")}>«{H_KURSI}»</p>
  <div {a(1.5, "sadaq a")}>فقال النبي {SAW}: <b class="hadi">«{H_SADAQ}»</b></div>
  <div {a(2, "src a")}>صحيح البخاري (5010)</div>
''', "الورد الثاني", "proof"))

# 4 — last two ayat of al-Baqarah
S.append(slide(4, f'''
  <div class="w-top"><span {a(0, "w-pill a")}>الورد 2 من 3 · خواتيم البقرة</span><span {a(.1, "w-ref a")}>البقرة 285–286</span></div>
  {scene("scene_lake.png", "thin a", .15)}
  <div {a(.4, "qbox small a")}><p class="q">{ayah("2:285")} {ayah("2:286")}</p></div>
  <div {a(1.3, "hbox a")}><b>قال النبي {SAW}:</b> <span class="hadi">«{H_BAQ}»</span><small>صحيح البخاري (5009)</small></div>
''', "الورد الثالث"))

# 5 — al-Mu'awwidhat, the Prophet's way (Aisha)
STEPS = [("🤲", "يجمع كفّيه", "جَمَعَ كَفَّيْهِ"), ("💨", "ينفث فيهما", "ثُمَّ نَفَثَ فِيهِمَا"),
         ("📖", "يقرأ الإخلاص والفلق والناس", "فَقَرَأَ فِيهِمَا"), ("✋", "يمسح بهما ما استطاع من جسده، يبدأ برأسه ووجهه", "ثُمَّ يَمْسَحُ بِهِمَا")]
for _, _, frag in STEPS:
    assert nz(frag) in H_MUAW, frag
steps = "".join(f'<div {a(.7 + k * .45, "st a")}><span class="sn">{k + 1}</span><span class="se">{e}</span><p>{t}</p></div>' for k, (e, t, _) in enumerate(STEPS))
S.append(slide(5, f'''
  <div class="w-top"><span {a(0, "w-pill a")}>الورد 3 من 3 · المعوذات</span></div>
  {scene("scene_crescent.png", "w-scene short a", .1)}
  <p {a(.4, "story a")}>تحكي عائشة رضي الله عنها: كان النبي {SAW} إذا أوى إلى فراشه كل ليلة…</p>
  <div class="steps">{steps}</div>
  <div {a(2.6, "x3 a-stamp")}>× 3 مرات</div>
  <div {a(2.9, "src a")}>صحيح البخاري (5017)</div>
''', "ورد الليلة كامل", "muaw"))

# 6 — checklist
items = [("آية الكرسي", "البخاري 5010"), ("آخر آيتين من سورة البقرة", "البخاري 5009"), ("الإخلاص والفلق والناس في الكفّين، ثم المسح… 3 مرات", "البخاري 5017")]
checks = "".join(f'<div {a(.5 + k * .6, "ck a")}><span class="box"><i {a(.9 + k * .6, "tick a-pop")}>✓</i></span><p>{t}<small>{s}</small></p></div>' for k, (t, s) in enumerate(items))
S.append(slide(6, f'''
  <h2 {a(0, "ck-h a")}>ورد الليلة 🌙<br><span>قبل أن تنام</span></h2>
  <div class="cks">{checks}</div>
  <p {a(2.6, "ck-note a")}>📸 لم تحفظها بعد؟ التقط صورة للشريحة واقرأ منها</p>
''', "من أين أبدأ؟"))

# 7 — closing (no lead magnet; practical advice)
S.append(slide(TOTAL, f'''
  <div {a(0, "save-chip a")}>🔖 احفظ المنشور لترجع إليه</div>
  <h2 {a(.2, "end-h a")}>أتشقّ عليك الثلاثة؟<br><span>ابدأ بواحد الليلة</span></h2>
  <div {a(.7, "tips a")}>
    <p><b>1</b>لا تحفظ آخر آيتين من البقرة؟ اقرأهما من المصحف وأنت على فراشك، وستحفظهما مع التكرار.</p>
    <p><b>2</b>اقرأ المعوذات في كفّيك، ثم امسح بهما جسدك كما كان يفعل النبي {SAW}.</p>
  </div>
  <p {a(2.2, "end-q a")}>أيّها تقرأ قبل نومك؟</p>
  <div {a(2.6, "share a")}><p>📤 شاركه مع من تحب، فقد قال النبي {SAW}:</p><b class="hadi">«{H_DALL}»</b><small>صحيح مسلم (1893)</small></div>
''', None))

T = (HERE / "template_base.html").read_text(encoding="utf-8")
T = re.sub(r"<title>.*?</title>", "<title>ورد النوم · 08</title>", T)
T = T.replace("</style>", (HERE / "anim.css").read_text(encoding="utf-8") + (HERE / "post.css").read_text(encoding="utf-8") + "</style>")
(HERE / "carousel.html").write_text(T.replace("<!--SLIDES-->", "\n".join(S)), encoding="utf-8")
# YouTube 16:9 version: same slides, horizontal layout from yt.css
TY = T.replace("</style>", (HERE / "yt.css").read_text(encoding="utf-8") + "</style>").replace("ورد النوم · 08", "ورد النوم · YouTube")
(HERE / "youtube/youtube.html").write_text(TY.replace("<!--SLIDES-->", "\n".join(S)).replace('src="assets/', 'src="../assets/')
    .replace("@moustafamohamed.official", "@Moustafa_Mohamed")
    .replace("🔖 احفظ المنشور لترجع إليه", "🔔 اشترك في القناة")
    .replace("التقط صورة للشريحة واقرأ منها", "التقط صورة للشاشة واقرأ منها")
    .replace("والدليل في الشريحة التالية", "والدليل في الصورة التالية"), encoding="utf-8")
print("built", len(S), "slides")
