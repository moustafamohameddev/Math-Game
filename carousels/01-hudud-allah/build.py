"""Builds carousel.html for post 01 from verified verse text (assets/verses.json).
Quran text is never typed by hand: every verse fragment is sliced from the API text.
Run: python3 build.py && node render.js
"""
import json, pathlib

HERE = pathlib.Path(__file__).parent
V = json.load(open(HERE / "assets/verses.json", encoding="utf-8"))["verses"]


import re
_STRIP = re.compile(r"[\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u06DF\u06E0]")
def bare(w):
    return _STRIP.sub("", w).replace("ٱ", "ا")


def frag(key, start, end):
    """Exact Uthmani fragment of verse `key`, from the word sequence matching `start`
    to the word sequence matching `end` (matched without diacritics)."""
    words = V[key].split(" ")
    b = [bare(w) for w in words]
    sw, ew = bare(start).split(" "), bare(end).split(" ")
    i = next(k for k in range(len(b)) if b[k:k + len(sw)] == sw)
    j = next(k for k in range(i, len(b)) if b[k:k + len(ew)] == ew) + len(ew)
    return " ".join(words[i:j])


def hl(text, word, cls="hl"):
    assert word in text, (text, word)
    return text.replace(word, f'<mark class="{cls}">{word}</mark>', 1)


# ---- verified fragments ----------------------------------------------------
TILKA = frag("2:187", "تِلْكَ", "ٱللَّهِ")                       # تِلْكَ حُدُودُ ٱللَّهِ
QARABU = frag("2:187", "فَلَا تَقْرَبُوهَا", "فَلَا تَقْرَبُوهَا")
ATADU = frag("2:229", "فَلَا تَعْتَدُوهَا", "فَلَا تَعْتَدُوهَا")
V187 = frag("2:187", "وَلَا تُبَـٰشِرُوهُنَّ", "فَلَا تَقْرَبُوهَا")
V229 = frag("2:229", "تِلْكَ حُدُودُ ٱللَّهِ فَلَا", "ٱلظَّـٰلِمُونَ")
L187 = frag("2:187", "تِلْكَ", "فَلَا تَقْرَبُوهَا")
L229 = frag("2:229", "تِلْكَ حُدُودُ ٱللَّهِ فَلَا", "فَلَا تَعْتَدُوهَا")
O, C = "﴿", "﴾"  # ornate brackets ﴿ ﴾

ACCOUNT = {"name": "القارئ مصطفى محمد", "handle": "@moustafamohamed.official"}
TOTAL = 9

STAR = '<svg class="star" viewBox="0 0 100 100"><g fill="none" stroke="currentColor" stroke-width="5"><rect x="20" y="20" width="60" height="60"/><rect x="20" y="20" width="60" height="60" transform="rotate(45 50 50)"/><circle cx="50" cy="50" r="12"/></g></svg>'
ARROW = '<svg class="arr" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>'


def chrome(n, teaser=None):
    bars = "".join(f'<i class="{"on" if k < n else ""}"></i>' for k in range(TOTAL))
    top = (f'<div class="prog">{bars}</div>'
           f'<div class="head"><div class="avatar"><img src="assets/portrait.jpg" alt=""></div>'
           f'<div><div class="name">{ACCOUNT["name"]}</div><div class="handle" dir="ltr">{ACCOUNT["handle"]}</div></div>'
           f'<div class="counter">{n} / {TOTAL}</div></div>')
    nxt = f'<span class="swipe">{teaser} {ARROW}</span>' if teaser else f'<b dir="ltr">{ACCOUNT["handle"]}</b>'
    foot = f'<div class="foot"><span>متشابهات بتدبّر · الحلقة 1</span>{nxt}</div>'
    return top, foot


PEEK = '<div class="peek"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M15 6l-6 6 6 6"/></svg></div>'


def slide(n, body, teaser=None, cls=""):
    top, foot = chrome(n, teaser)
    peek = PEEK if n < TOTAL else ""
    return f'<section class="slide {cls}" data-n="{n}">{top}<div class="body">{body}</div>{foot}{peek}</section>'


S = []

# 1 — HOOK --------------------------------------------------------------------
S.append(slide(1, f'''
  <div class="tag">🔑 متشابهات بتدبّر · الحلقة 1</div>
  <h1 class="hook">نفس الجملة…<br>و<em>كلمة مختلفة</em>. لماذا؟</h1>
  <div class="cover-card">
    <div class="cq-ref">سورة البقرة</div>
    <div class="cover-verse q">{O}{TILKA}…{C}</div>
    <div class="pair">
      <div class="chip nahy"><span class="ref">الآية 187</span><span class="q">{QARABU}</span></div>
      <div class="vs">أم</div>
      <div class="chip amr"><span class="ref">الآية 229</span><span class="q">{ATADU}</span></div>
    </div>
  </div>
  <p class="cover-sub">الجواب يثبّت حفظك… ويعطيك <span>قاعدة عملية</span> لحياتك</p>
  <div class="save-hint">🔖 احفظ المنشور قبل ما يضيع منك</div>
''', "اسحب", "cover"))

# 2 — PROBLEM -----------------------------------------------------------------
S.append(slide(2, f'''
  <h2 class="t">موضعان متشابهان<br>في سورة واحدة</h2>
  <div class="rows">
    <div class="row nahy"><span class="ref">البقرة · 187</span><span class="q">{hl(L187, QARABU)}</span></div>
    <div class="row amr"><span class="ref">البقرة · 229</span><span class="q">{hl(L229, ATADU)}</span></div>
  </div>
  <p class="lead">قد يخلط الحافظ بينهما في التسميع،<br>وقد يمرّ القارئ عليهما دون أن يسأل:</p>
  <p class="big-q">لماذا «تقربوها» هنا…<br>و«تعتدوها» هناك؟</p>
''', "المفتاح في السياق"))

# 3 — DISCOVERY ---------------------------------------------------------------
S.append(slide(3, f'''
  <h2 class="t">المفتاح:<br><span class="g">انظر إلى ما قبل الجملة</span></h2>
  <div class="cols">
    <div class="col nahy">
      <div class="col-h">قبل <span class="q">{QARABU}</span></div>
      <div class="col-ctx">أحكام الصيام والاعتكاف</div>
      <ul><li>الأكل والشرب والجماع في نهار الصيام</li><li>مباشرة النساء أثناء الاعتكاف</li></ul>
      <div class="col-tag">محرّمات يُنهى عنها</div>
    </div>
    <div class="col amr">
      <div class="col-h">قبل <span class="q">{ATADU}</span></div>
      <div class="col-ctx">أحكام الطلاق والخُلع</div>
      <ul><li>الطلاق مرتان</li><li>إمساك بمعروف أو تسريح بإحسان</li><li>ما يجوز أخذه في الخُلع</li></ul>
      <div class="col-tag">أحكام يُلتزم بها</div>
    </div>
  </div>
''', "الدليل من المصحف"))

# 4 — EVIDENCE ----------------------------------------------------------------
S.append(slide(4, f'''
  <h2 class="t">الدليل من المصحف</h2>
  <div class="ev nahy"><div class="ev-h"><b>سورة البقرة · الآية 187</b><span>الجزء 2 · ص 29</span></div>
    <div class="q ev-v">{O}{hl(V187, QARABU)}{C}</div></div>
  <div class="ev amr"><div class="ev-h"><b>سورة البقرة · الآية 229</b><span>الجزء 2 · ص 36</span></div>
    <div class="q ev-v">{O}{hl(V229, ATADU)}{C}</div></div>
  <div class="fact">{STAR}<span>«<span class="q">{QARABU}</span>» و«<span class="q">{ATADU}</span>»<br>لم تَرِد أيٌّ منهما في القرآن كله إلا مرة واحدة.</span></div>
''', "ماذا قال المفسرون؟"))

# 5 — EXPLANATION -------------------------------------------------------------
S.append(slide(5, f'''
  <h2 class="t">ماذا قال المفسرون؟</h2>
  <blockquote class="quote">
    <p>«{O}<span class="q">{QARABU}</span>{C} أبلغ من قوله: "فلا تفعلوها" لأن القربان، يشمل النهي عن فعل المحرم بنفسه، <b>والنهي عن وسائله الموصلة إليه</b>… وأما الأوامر فيقول الله فيها: {O}<span class="q">{L229}</span>{C} فينهى عن <b>مجاوزتها</b>».</p>
    <cite>تفسير السعدي · عند البقرة 187</cite>
  </blockquote>
  <blockquote class="quote small">
    <p>«فقسم الحدود قسمين، منها <b>حدود الأمر بالامتثال</b>، و<b>حدود النهي بالاجتناب</b>».</p>
    <cite>تفسير القرطبي · عند البقرة 229</cite>
  </blockquote>
  <p class="honesty">للأمانة العلمية: فسّر ابن كثير «فلا تقربوها» بقوله: «لا تجاوزوها، وتعتدوها»، ولم يفرّق بين اللفظين.</p>
''', "كيف تستفيد عمليًا؟"))

# 6 — PRACTICAL ---------------------------------------------------------------
S.append(slide(6, f'''
  <h2 class="t">كيف تستفيد من هذا عمليًا؟</h2>
  <div class="use">
    <div class="u-h"><span class="u-i">1</span>في الحفظ</div>
    <p>قبل أن تقرأ {O}<span class="q">{TILKA}</span>{C} اسأل نفسك: هل كان الكلام عن <b>محرّمات</b> أم عن <b>أحكام</b>؟</p>
    <div class="map"><span class="m nahy">محرّمات ← <span class="q">{QARABU}</span></span><span class="m amr">أحكام ← <span class="q">{ATADU}</span></span></div>
  </div>
  <div class="use">
    <div class="u-h"><span class="u-i">2</span>في حياتك</div>
    <p>ما حرّمه الله: لا تكتفِ بترك الفعل، بل <b>ابتعد عن طرقه وأسبابه</b>.<br>وما شرعه من أحكام: <b>قف عند حدّه</b> ولا تتجاوزه.</p>
  </div>
  <div class="use">
    <div class="u-h"><span class="u-i">3</span>تمرين 30 ثانية</div>
    <p>افتح المصحف الآن على الآيتين 187 و229، وضع إصبعك على الكلمتين وانطقهما بصوتك.</p>
  </div>
''', "اختبر نفسك"))

# 7 — INTERACTION -------------------------------------------------------------
S.append(slide(7, f'''
  <h2 class="t">اختبر نفسك</h2>
  <p class="lead">جملة {O}<span class="q">{TILKA}</span>{C} — بالواو وبدونها —<br>وردت في القرآن الكريم <b>6 مرات</b>.</p>
  <p class="big-q">كم مرة منها في سورة البقرة؟</p>
  <div class="opts"><div class="opt"><i>أ</i>2</div><div class="opt"><i>ب</i>3</div><div class="opt"><i>ج</i>4</div></div>
  <div class="bonus"><b>تحدٍّ أكبر:</b> اذكر المواضع الباقية خارج سورة البقرة.</div>
  <p class="cta-line">اكتب إجابتك في التعليقات دون أن تفتح المصحف</p>
''', "الخلاصة"))

# 8 — TAKEAWAY ----------------------------------------------------------------
S.append(slide(8, f'''
  <div class="tk-box">
  <p class="tk-k">🔑 الخلاصة في جملتين</p>
  <p class="tk">ما نهاك الله عنه…<br><span class="g">لا تقترب منه.</span></p>
  <p class="tk">وما حدّه لك…<br><span class="g">لا تتجاوزه.</span></p>
  </div>
  <div class="tk-refs">
    <div class="chip nahy"><span class="ref">البقرة 187</span><span class="q">{QARABU}</span></div>
    <div class="chip amr"><span class="ref">البقرة 229</span><span class="q">{ATADU}</span></div>
  </div>
  <div class="save-hint">📸 خذ لقطة شاشة لهذه الشريحة</div>
''', "قبل أن تذهب", "takeaway"))

# 9 — CTA ---------------------------------------------------------------------
S.append(slide(9, f'''
  <h2 class="t">قبل أن تذهب… 👇</h2>
  <p class="lead" style="margin-bottom:34px">هذه <b>الحلقة الأولى</b> من سلسلة «متشابهات بتدبّر».</p>
  <div class="acts">
    <div class="act main"><span class="a-i">🔖</span><div><b>احفظ المنشور</b><small>لتراجع الموضعين قبل تسميع سورة البقرة</small></div></div>
    <div class="act"><span class="a-i">📤</span><div><b>أرسله لمن يراجع معك</b><small>الدالّ على الخير كفاعله</small></div></div>
    <div class="act"><span class="a-i">💬</span><div><b>جاوب في التعليقات</b><small>كم مرة في سورة البقرة: 2 أم 3 أم 4؟</small></div></div>
  </div>
  <div class="follow">تابع الحساب لتصلك الحلقة القادمة</div>
''', None))

HTML = (HERE / "template.html").read_text(encoding="utf-8").replace("<!--SLIDES-->", "\n".join(S))
(HERE / "carousel.html").write_text(HTML, encoding="utf-8")
print("built", len(S), "slides")
