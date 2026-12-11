"""Post 04 — animated lead-magnet carousel: «اكتب رمضان» → free PDF plan.
Numbers come from assets/quran_data.json (api.quran.com). Previews of the PDF are the real plan_page_X.png.
Run: python3 plan_build.py && node plan_render.js && python3 build.py && node render_video.js && ./make_reel.sh
"""
import json, pathlib, re

HERE = pathlib.Path(__file__).parent
D = json.load(open(HERE / "assets/quran_data.json", encoding="utf-8"))
HZ = D["hizbs"]
assert len(HZ) == 60 and HZ[-1]["page_end"] == 604
PAGES = HZ[-1]["page_end"]
KEY = "رمضان"

ACCOUNT = {"name": "القارئ مصطفى محمد", "handle": "@moustafamohamed.official"}
TOTAL = 6
SERIES = "هدية مجانية · خطة رمضان"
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


KEYBOX = f'<div class="keybox"><span>اكتب في التعليقات</span><b>«{KEY}»</b><small>وتصلك الخطة PDF في الرسائل 📩</small></div>'
S = []

# 1 — HOOK (visible from frame 0)
S.append(slide(1, f'''
  <div class="tag">🌙 هدية مجانية</div>
  <div class="eqn">
    <div class="e-box"><b>60</b><span>حزبًا في القرآن</span></div><i>÷</i>
    <div class="e-box"><b>60</b><span>يومًا قبل رمضان</span></div><i>=</i>
    <div class="e-box hot pulse"><b>1</b><span>حزب يوميًا</span></div>
  </div>
  <h1 class="hook"><span class="l2"><em class="shine">ختمة كاملة</em></span><span class="l3">قبل أن يدخل رمضان!</span></h1>
  <div class="mock m1"><img src="plan_page_1.png" alt=""><img src="plan_page_3.png" alt=""></div>
  <div class="cta-pill bob">💬 اكتب «{KEY}» وأرسلها لك مجانًا</div>
''', "اسحب", "cover"))

# 2 — THE MATH
S.append(slide(2, f'''
  <h2 {a(0, "t a c")}>الحساب بسيط جدًا</h2>
  <div class="math">
    <div {a(.3, "m-row a")}><b>{PAGES}</b><span>صفحة في المصحف</span></div>
    <div {a(.8, "m-row a")}><b>60</b><span>حزبًا = نحو 10 صفحات للحزب</span></div>
    <div {a(1.3, "m-row a")}><b>2</b><span>شهران: رجب وشعبان ≈ 60 يومًا</span></div>
  </div>
  <div {a(2, "eq a-pop")}>حزب واحد يوميًا = <b>ختمة</b> قبل رمضان</div>
  <p {a(2.6, "lead c a")}>لا تحتاج ساعات… تحتاج <b>خطة واضحة</b> فقط.</p>
''', "كيف أقرأ 10 صفحات؟"))

# 3 — SPLIT ON PRAYERS
pr = ["الفجر", "الظهر", "العصر", "المغرب", "العشاء"]
cells = "".join(f'<div {a(.4 + i * .3, "pr a-pop")}><b>2</b><span>صفحتان</span><small>بعد {p}</small></div>' for i, p in enumerate(pr))
S.append(slide(3, f'''
  <h2 {a(0, "t a c")}>السر: قسّمها على الصلوات</h2>
  <div class="prs">{cells}</div>
  <div {a(2.2, "eq a-pop")}>5 صلوات × 2 = <b>10 صفحات</b> = حزب ✓</div>
  <p {a(2.8, "lead c a")}>دقائق بعد كل صلاة… وتدخل رمضان وقد ختمت.</p>
''', "ماذا في الخطة؟"))

# 4 — INSIDE THE PDF
S.append(slide(4, f'''
  <h2 {a(0, "t a c")}>ماذا ستجد في الخطة؟</h2>
  <div class="spread">
    <img {a(.3, "pg p1 a")} src="plan_page_2.png" alt="">
    <img {a(.6, "pg p2 a")} src="plan_page_3.png" alt="">
    <img {a(.9, "pg p3 a")} src="plan_page_5.png" alt="">
  </div>
  <ul class="feat">
    <li {a(1.4)}>📅 جدول 60 يومًا: <b>من أين تبدأ وأين تقف</b> كل يوم (السورة والآية والصفحات)</li>
    <li {a(1.8)}>🎯 3 مسارات: ختمة · ختمتان · نصف ختمة</li>
    <li {a(2.2)}>✅ لوحة متابعة 60 دائرة + صفحة نيّتك لرمضان</li>
  </ul>
''', "احصل عليها"))

# 5 — HOW TO GET IT
S.append(slide(5, f'''
  <h2 {a(0, "t a c")}>كيف تحصل عليها مجانًا؟</h2>
  <div class="steps">
    <div {a(.3, "st a")}><span class="u-i">1</span><div><b>تابع الحساب</b><small>حتى تصلك الرسالة مباشرة</small></div></div>
    <div {a(.8, "st a")}><span class="u-i">2</span><div><b>اكتب «{KEY}» في التعليقات</b><small>كلمة واحدة فقط</small></div></div>
    <div {a(1.3, "st a")}><span class="u-i">3</span><div><b>افتح الرسائل 📩</b><small>ستجد رابط الخطة PDF جاهزة للطباعة</small></div></div>
  </div>
  <div {a(2, "a-pop")}>{KEYBOX}</div>
''', "قبل أن تذهب"))

# 6 — CTA
S.append(slide(6, f'''
  <div class="cta-head"><img class="avatar-lg" src="assets/portrait.jpg" alt="">
    <div><b>{ACCOUNT["name"]}</b><span dir="ltr">{ACCOUNT["handle"]}</span><em>ختمة قبل رمضان… نبدأها معًا</em></div></div>
  <div {a(.3, "a-pop")}>{KEYBOX}</div>
  <div class="acts">
    <div {a(1, "act main a")}><span class="a-i">📤</span><div><b>أرسل المنشور لرفيق الختمة</b><small>ابدآ معًا وتابعا بعضكما كل يوم</small></div></div>
    <div {a(1.4, "act a")}><span class="a-i">🔖</span><div><b>احفظه</b><small>لتجده عندما تبدأ</small></div></div>
  </div>
''', None))

T = (HERE / "template_base.html").read_text(encoding="utf-8")
T = re.sub(r"<title>.*?</title>", "<title>هدية · 04 · خطة رمضان</title>", T)
T = T.replace("</style>", (HERE / "anim.css").read_text(encoding="utf-8") + (HERE / "post.css").read_text(encoding="utf-8") + "</style>")
(HERE / "carousel.html").write_text(T.replace("<!--SLIDES-->", "\n".join(S)), encoding="utf-8")
print("built", len(S), "slides")
