"""Post 07 — «حكاية من السيرة ١: يا غلام، إني أعلّمك كلمات» (وصية النبي صلى الله عليه وسلم لابن عباس).
Hadith text: Jami' al-Tirmidhi 2516 (assets/tirmidhi_2516_ar.json, from fawazahmed0/hadith-api). Every phrase on a
slide is sliced from that text and asserted, never typed by hand. Scenes are AI-generated, show no people, and
carry «تصوير تعبيري».
Run: python3 build.py && node still.js && node render_video.js && ./make_reel.sh
"""
import json, pathlib, re, unicodedata

nz = lambda x: unicodedata.normalize("NFC", x)

HERE = pathlib.Path(__file__).parent
RAW = nz(json.load(open(HERE / "assets/tirmidhi_2516_ar.json", encoding="utf-8"))["hadiths"][0]["text"])
assert nz("هَذَا حَدِيثٌ حَسَنٌ صَحِيحٌ") in RAW
_E = nz("الصُّحُفُ")
MATN = RAW[RAW.index(nz("يَا غُلاَمُ")):RAW.index(_E) + len(_E)]


def cut(start, end):
    """Slice a phrase out of the hadith text (start..end inclusive)."""
    start, end = nz(start), nz(end)
    i = MATN.index(start)
    j = MATN.index(end, i) + len(end)
    return MATN[i:j]


OPEN = cut("يَا غُلاَمُ", "كَلِمَاتٍ")
W = [
    cut("احْفَظِ اللَّهَ يَحْفَظْكَ", "يَحْفَظْكَ"),
    cut("احْفَظِ اللَّهَ تَجِدْهُ", "تُجَاهَكَ"),
    cut("إِذَا سَأَلْتَ", "فَاسْتَعِنْ بِاللَّهِ"),
    cut("وَاعْلَمْ أَنَّ الأُمَّةَ", "قَدْ كَتَبَهُ اللَّهُ عَلَيْكَ"),
    cut("رُفِعَتِ الأَقْلاَمُ", "الصُّحُفُ"),
]
assert W[0] == nz("احْفَظِ اللَّهَ يَحْفَظْكَ") and W[4] == nz("رُفِعَتِ الأَقْلاَمُ وَجَفَّتِ الصُّحُفُ")
CONTEXT = "كُنْتُ خَلْفَ رَسُولِ اللَّهِ"
assert nz(CONTEXT) in RAW

ACCOUNT = {"name": "القارئ مصطفى محمد", "handle": "@moustafamohamed.official"}
SERIES = "حكاية من السيرة"
KEY = "حكاية"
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


def scene(img, cls="scene", d=None):
    st = f' style="--d:{d}s"' if d is not None else ""
    return f'<div class="{cls}"{st}><img src="assets/{img}" alt=""><span class="ai">تصوير تعبيري</span></div>'


S = []

# 1 — COVER (fully visible at frame 0: no entrance animations)
S.append(slide(1, f'''
  {scene("scene_road.png", "scene cover-scene")}
  <div class="cv-tag pulse">{SERIES} · الحلقة ١</div>
  <h1 class="cv-h hadith">«{OPEN}»</h1>
  <p class="cv-sub">وصيّة النبي {SAW} لابن عباس وهو غلام…<br><b>5 كلمات</b> علّمها لطفلك الليلة</p>
''', "الوصية الأولى", "cover"))

WAS = [
    ("scene_lantern.png", "احفظ أوامر الله بالامتثال، ونواهيه بالاجتناب، وقِف عند حدوده… يحفظك الله في دينك ودنياك؛ فالجزاء من جنس العمل.", "ابن رجب، جامع العلوم والحكم (بتصرّف)",
     "صلِّ صلاتك، وقل الصدق، وابتعد عمّا نهى الله عنه… والله يحفظك."),
    ("scene_door.png", "«تُجاهك» يعني: أمامك. من حفظ الله وجد الله معه: يحفظه ويؤيّده ويوفّقه في كل أحواله.", "ابن رجب، جامع العلوم والحكم (بتصرّف)",
     "لما تكون مع ربنا وأنت مرتاح… هتلاقيه معاك لما تحتاجه."),
    ("scene_crescent.png", "اطلب حاجتك من الله أولًا، واستعن به في كل أمرك.", None,
     "قبل المذاكرة أو الامتحان قل: «يا ربّ أعنّي»."),
    ("scene_palm.png", "لن يصل إليك نفع ولا ضرّ… إلا بما كتبه الله لك أو عليك.", None,
     "لا تخف من أحد، ولا تقلق من كلام الناس… وتوكّل على الله."),
    ("scene_qalam.png", "كل شيء مكتوب عند الله… فاطمئن، واعمل ما عليك.", None,
     "اجتهد وذاكر واعمل… واترك النتيجة على الله."),
]

for i, (img, meaning, src, kid) in enumerate(WAS):
    n = i + 2
    long = len(W[i]) > 60
    srcline = f'<small>— {src}</small>' if src else ""
    teaser = "الوصية التالية" if i < 4 else "سؤال لطفلك"
    extra = ""
    if i == 4:
        extra = f'<div {a(1.9, "src-box a")}>رواه الترمذي (2516) وقال: «حديث حسن صحيح»، وصحّحه الألباني</div>'
    S.append(slide(n, f'''
  <div class="w-top"><span {a(0, "w-pill a")}>الوصية {i + 1} من 5</span></div>
  {scene(img, "scene w-scene a", .1)}
  <p {a(.45, "hadith w-h a" + (" long" if long else ""))}>«{W[i]}»</p>
  <div {a(.9, "mean a")}><b>المعنى</b><p>{meaning}{srcline}</p></div>
  <div {a(1.4, "kid a")}><b>علّمها لطفلك</b><p>{kid}</p></div>
  {extra}
''', teaser, "w" + (" w5" if i == 4 else "")))

# 7 — CTA
S.append(slide(TOTAL, f'''
  <div {a(0, "save-chip a")}>🔖 احفظها… واقرأها لطفلك قبل النوم</div>
  <h2 {a(.2, "end-h a")}>سؤال لطفلك الليلة 🌙<br><span>أيّ وصية حفظتها؟</span></h2>
  <div {a(.6, "recap a")}>{"".join(f'<i>{k + 1}</i>' for k in range(5))}</div>
  <div {a(.9, "cbox a-pop")}>
    <p>اكتب <b class="kw">{KEY}</b> وأرسل لك <br>ورقة نشاط للأطفال بالوصايا الخمس 🎁</p>
    <div class="cfield"><span class="typed">{KEY}</span><span class="cbtn">نشر</span></div>
  </div>
  <p {a(2.6, "end-sub a")}>📤 أرسلها لأم أو أب يعلّم أولاده</p>
''', None))

T = (HERE / "template_base.html").read_text(encoding="utf-8")
T = re.sub(r"<title>.*?</title>", "<title>حكاية من السيرة · 01</title>", T)
T = T.replace("family=Amiri+Quran&", "family=Amiri+Quran&family=Amiri:wght@400;700&")
T = T.replace("</style>", (HERE / "anim.css").read_text(encoding="utf-8") + (HERE / "post.css").read_text(encoding="utf-8") + "</style>")
(HERE / "carousel.html").write_text(T.replace("<!--SLIDES-->", "\n".join(S)), encoding="utf-8")
print("built", len(S), "slides")
