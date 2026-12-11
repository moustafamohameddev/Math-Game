"""Post 03 — animated carousel: «شدّة واحدة في الفاتحة».
Quran text is sliced from assets/verses.json (api.quran.com); tafsir quotes are asserted verbatim
against assets/tafsir_*.txt. Animations are plain CSS; render_video.js turns each slide into an MP4.
Run: python3 build.py && node render_video.js && ./make_reel.sh
"""
import json, pathlib, re

HERE = pathlib.Path(__file__).parent
V = json.load(open(HERE / "assets/verses.json", encoding="utf-8"))["verses"]


def src(name, quote):
    t = (HERE / f"assets/{name}").read_text(encoding="utf-8")
    assert quote in t, (name, quote)
    return quote


def tidy(s):
    return s.replace(" ، ", "، ").replace(" ؛ ", "؛ ").replace(" : ", ": ").replace(" ; ", "؛ ").replace("( ", "(").replace(" )", ")")


IYYAKA = V["1:5"].split(" ")[0]                      # إِيَّاكَ  (from the API)
assert "ّ" in IYYAKA
WRONG = IYYAKA.replace("ّ", "")                  # demo of the mistake: shadda removed
V5, V7 = V["1:5"], V["1:7"]
MAGHDUB, DALLIN = V7.split(" ")[5], V7.split(" ")[8]  # ٱلْمَغْضُوبِ / ٱلضَّآلِّينَ
assert "ض" in MAGHDUB and "ض" in DALLIN and sum(v.count("ض") for v in V.values()) == 2

QK = "tafsir_qurtubi_1_5.txt"
Q_ALL = src(QK, "الجمهور من القراء والعلماء على شد الياء من إياك في الموضعين")
Q_BAD = src(QK, "وهذه قراءة مرغوب عنها ، فإن المعنى يصير : شمسك نعبد أو ضوءك ; وإياة الشمس ( بكسر الهمزة ) : ضوءها")
IK = "tafsir_ibnkathir_1_7.txt"
IK_MYTH = src(IK, "وأما حديث : أنا أفصح من نطق بالضاد فلا أصل له")
IK_DZ = src(IK, "والصحيح من مذاهب العلماء أنه يغتفر الإخلال بتحرير ما بين الضاد والظاء لقرب مخرجيهما")
IK_D = src(IK, "الضاد مخرجها من أول حافة اللسان وما يليها من الأضراس")
IK_Z = src(IK, "ومخرج الظاء من طرف اللسان وأطراف الثنايا العليا")
IK_WHO = src(IK, "لمن لا يميز ذلك")
O, C = "﴿", "﴾"

ACCOUNT = {"name": "القارئ مصطفى محمد", "handle": "@moustafamohamed.official"}
TOTAL = 8
SERIES = "صحّح تلاوتك · الفاتحة"
ARROW = '<svg class="arr" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>'
PEEK = '<div class="peek a-peek"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M15 6l-6 6 6 6"/></svg></div>'

SUN = '''<svg class="sun" viewBox="0 0 200 200"><g class="rays" stroke="#E0A82E" stroke-width="10" stroke-linecap="round">''' + "".join(
    f'<line x1="100" y1="14" x2="100" y2="40" transform="rotate({a} 100 100)"/>' for a in range(0, 360, 30)) + \
    '''</g><circle cx="100" cy="100" r="46" fill="#F6C451"/><circle cx="100" cy="100" r="46" fill="none" stroke="#E0A82E" stroke-width="6"/></svg>'''

STAMP = '<div class="stamp a-stamp" style="--d:1.6s">لا أصل له</div>'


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


S = []

# 1 — HOOK (fully visible from frame 0: it is the grid/feed thumbnail; motion loops instead of entering)
S.append(slide(1, f'''
  <div class="tag">🎧 صحّح تلاوتك</div>
  <h1 class="hook"><span class="l1">تقرؤها <b class="num pulse">17</b> مرة كل يوم…</span><span class="l2"><em class="shine">وشدّة واحدة</em></span><span class="l3">تقلب معناها!</span></h1>
  <div class="word-card">
    <span class="wc-ref">سورة الفاتحة · 5</span>
    <span class="q big-word glow">{IYYAKA}</span>
  </div>
  <p class="cover-sub">حرف واحد… يحوّل المعنى إلى <span>«ضوء الشمس»</span></p>
''', "اسحب", "cover"))

# 2 — PROBLEM: 17
S.append(slide(2, f'''
  <h2 {a(0, "t a")}>لماذا 17 مرة؟</h2>
  <div class="sum">
    <div {a(.4, "rk a-pop")}><b>2</b><span>الفجر</span></div><i {a(.6, "a")}>+</i>
    <div {a(.8, "rk a-pop")}><b>4</b><span>الظهر</span></div><i {a(1, "a")}>+</i>
    <div {a(1.2, "rk a-pop")}><b>4</b><span>العصر</span></div><i {a(1.4, "a")}>+</i>
    <div {a(1.6, "rk a-pop")}><b>3</b><span>المغرب</span></div><i {a(1.8, "a")}>+</i>
    <div {a(2, "rk a-pop")}><b>4</b><span>العشاء</span></div>
  </div>
  <div {a(2.6, "eq a-pop")}>= <b>17</b> ركعة… في كل ركعة الفاتحة</div>
  <p {a(3.4, "lead a")}>أكثر سورة تتلوها في حياتك.<br><b>فأي خطأ فيها… يتكرر معك 17 مرة يوميًا على الأقل.</b></p>
''', "الخطأ"))

# 3 — DISCOVERY: shadda
S.append(slide(3, f'''
  <h2 {a(0, "t a")}>الفرق: <span class="g">شدّة على الياء</span></h2>
  <div class="vs2">
    <div {a(.4, "card ok a")}><span class="badge">✓ الصواب</span><span class="q w">{IYYAKA}</span><small>بتشديد الياء</small></div>
    <div {a(1.2, "card bad a")}><span class="badge">✗ خطأ</span><span class="q w strike">{WRONG}</span><small>بلا شدّة</small>{SUN}</div>
  </div>
  <p {a(2.2, "lead c a")}>بلا شدّة تصير كلمة أخرى:<br><b>«إِيَاة الشمس» = ضوؤها</b> ☀️</p>
''', "ماذا قال القرطبي؟"))

# 4 — EVIDENCE
S.append(slide(4, f'''
  <h2 {a(0, "t a")}>الدليل</h2>
  <div {a(.3, "ev a")}><div class="ev-h"><b>سورة الفاتحة · الآية 5</b></div><div class="q ev-v">{O}{V5}{C}</div></div>
  <blockquote {a(1, "quote a")}>
    <p>«{tidy(Q_ALL)}» … وذكر قراءةً شاذّة بتخفيفها ثم قال: <b>«{tidy(Q_BAD)}»</b></p>
    <cite>تفسير القرطبي · عند الفاتحة 5</cite>
  </blockquote>
''', "معلومة مشهورة… لا تصح"))

# 5 — MYTH
S.append(slide(5, f'''
  <h2 {a(0, "t a")}>جملة مشهورة جدًا…</h2>
  <div {a(.4, "myth a")}><span class="q-mark">“</span>أنا أفصح من نطق بالضاد<span class="q-mark">”</span>{STAMP}</div>
  <p {a(.9, "lead c a")}>يتداولها كثيرون على أنها حديث نبوي!</p>
  <blockquote {a(2.4, "quote a")}>
    <p>«{tidy(IK_MYTH)} <b>والله أعلم</b>»</p>
    <cite>تفسير ابن كثير · عند الفاتحة 7</cite>
  </blockquote>
''', "الضاد والظاء"))

# 6 — EXPLANATION: ض / ظ
S.append(slide(6, f'''
  <h2 {a(0, "t a")}>الضاد في الفاتحة: موضعان</h2>
  <div {a(.3, "pair2 a")}><span class="q">{MAGHDUB}</span><span class="q">{DALLIN}</span></div>
  <div class="vs2">
    <div {a(.8, "card mk a")}><b class="letter">ض</b><small>«{tidy(IK_D)}»</small></div>
    <div {a(1.3, "card mk a")}><b class="letter">ظ</b><small>«{tidy(IK_Z)}»</small></div>
  </div>
  <div {a(2.2, "fact a")}><span>⚖️ ومع ذلك قال ابن كثير: «{tidy(IK_DZ)}… {IK_WHO}».<br><b>فلا تيأس… وتعلّم بالتدريج.</b></span></div>
''', "طبّق الآن"))

# 7 — PRACTICAL
S.append(slide(7, f'''
  <h2 {a(0, "t a")}>تمرين 60 ثانية 🎙️</h2>
  <div {a(.4, "use a")}><div class="u-h"><span class="u-i">1</span>شدّد الياء مرتين</div><p>{O}<span class="q">{V5}</span>{C}</p></div>
  <div {a(1, "use a")}><div class="u-h"><span class="u-i">2</span>سجّل صوتك بالفاتحة كاملة</div><p>واسمعه: هل ظهرت الشدّة بوضوح في الموضعين؟</p></div>
  <div {a(1.6, "use a")}><div class="u-h"><span class="u-i">3</span>اقرأها على من يتقن</div><p>أذن واحدة متقنة تختصر عليك سنوات من التكرار الخاطئ.</p></div>
''', "اختبر نفسك"))

# 8 — QUIZ + CTA
S.append(slide(8, f'''
  <h2 {a(0, "t a")}>سؤال سريع 👇</h2>
  <p {a(.3, "big-q a")}>كم مرة ورد حرف <b class="g">الضاد</b><br>في سورة الفاتحة؟</p>
  <div class="opts"><div {a(.8, "opt a-pop")}><i>أ</i>1</div><div {a(1, "opt a-pop")}><i>ب</i>2</div><div {a(1.2, "opt a-pop")}><i>ج</i>3</div></div>
  <div class="acts">
    <div {a(1.8, "act main a")}><span class="a-i">📤</span><div><b>أرسله لكل من يصلّي</b><small>فائدة تتكرر معه 17 مرة كل يوم</small></div></div>
    <div {a(2.2, "act a")}><span class="a-i">🔖</span><div><b>احفظه</b><small>وارجع له قبل تسميع الفاتحة لأولادك</small></div></div>
  </div>
''', None))

T = (HERE / "template_base.html").read_text(encoding="utf-8")
T = re.sub(r"<title>.*?</title>", "<title>صحّح تلاوتك · 03 · الفاتحة</title>", T)
T = T.replace("</style>", (HERE / "anim.css").read_text(encoding="utf-8") + "</style>")
(HERE / "carousel.html").write_text(T.replace("<!--SLIDES-->", "\n".join(S)), encoding="utf-8")
print("built", len(S), "slides")
