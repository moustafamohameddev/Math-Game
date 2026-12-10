"""Builds carousel.html for post 02 (شهر رجب) from verified verse text (assets/verses.json).
Quran text is never typed by hand: every verse fragment is sliced from the API text.
Quotes from tafsir are copied verbatim from assets/tafsir_*.txt (api.quran.com).
Run: python3 build.py && node render.js && python3 make_sheet.py
"""
import json, pathlib, re, unicodedata
import art

HERE = pathlib.Path(__file__).parent
V = json.load(open(HERE / "assets/verses.json", encoding="utf-8"))["verses"]
_STRIP = re.compile(r"[ً-ٰٟۖ-ۭـ۟۠]")


def bare(w):
    return _STRIP.sub("", unicodedata.normalize("NFD", w)).replace("ٱ", "ا")


def frag(key, start, end):
    words = V[key].split(" ")
    b = [bare(w) for w in words]
    sw, ew = bare(start).split(" "), bare(end).split(" ")
    i = next(k for k in range(len(b)) if b[k:k + len(sw)] == sw)
    j = next(k for k in range(i, len(b)) if b[k:k + len(ew)] == ew) + len(ew)
    return " ".join(words[i:j])


def hl(text, word, cls="hl"):
    assert word in text, (text, word)
    return text.replace(word, f'<mark class="{cls}">{word}</mark>', 1)


def src(name, quote):
    """Assert a tafsir quote exists verbatim in the saved source text."""
    t = (HERE / f"assets/{name}").read_text(encoding="utf-8")
    if quote in t:
        return quote
    # same letters, diacritics in any order -> return the source's own spelling
    pat = "".join(re.escape(ch) + r"[\u064B-\u065F]*" for ch in re.sub(r"[\u064B-\u0652]", "", quote))
    m = re.search(pat, t)
    assert m, (name, quote)
    return m.group(0)


# ---- verified fragments (9:36) ----------------------------------------------
ARBAA = frag("9:36", "مِنْهَآ", "حُرُمٌ")                      # مِنْهَآ أَرْبَعَةٌ حُرُمٌ
LA_TAZLIMU = frag("9:36", "فَلَا تَظْلِمُوا۟", "أَنفُسَكُمْ")   # فَلَا تَظْلِمُوا۟ فِيهِنَّ أَنفُسَكُمْ
V36 = frag("9:36", "إِنَّ", "أَنفُسَكُمْ")
O, C = "﴿", "﴾"

IK = "tafsir_ibnkathir_9_36.txt"
HADITH = src(IK, "منها أربعة [ حرم ، ثلاثة ] متواليات : ذو القعدة ، وذو الحجة ، والمحرم ، ورجب مضر الذي بين جمادى وشعبان")
SARD = src(IK, "ثلاثة سرد وواحد فرد")
WHY = src(IK, "وحرم رجب في وسط الحول ، لأجل زيارة البيت والاعتمار به ، لمن يقدم إليه من أقصى جزيرة العرب")
IBN_ABBAS = src(IK, "وجعل الذنب فيهن أعظم ، والعمل الصالح والأجر أعظم")
QATADA = src(IK, "إن الظلم في الأشهر الحرم أعظم خطيئة ووزرا ، من الظلم فيما سواها ، وإن كان الظلم على كل حال عظيما")
src(IK, "ثم اختص من ذلك أربعة أشهر فجعلهن حراما ، وعظم حرماتهن")
IK_OWN = src(IK, "أي : في هذه الأشهر المحرمة ؛ لأنه آكد وأبلغ في الإثم من غيرها")
ALL_MONTHS = src(IK, "قال : في الشهور كلها")
MUYASSAR = src("tafsir_muyassar_9_36.txt", "لا أنَّ الظلم في غيرها جائز")
for q in ["يقعدون فيه عن القتال", "يوقعون فيه الحج", "ليرجعوا فيه إلى نائي أقصى بلادهم آمنين"]:
    src(IK, q)
src("tafsir_qurtubi_9_36.txt", "وقيل له رجب مضر لأن ربيعة بن نزار كانوا يحرمون شهر رمضان ويسمونه رجبا")


def tidy(s):
    """Typographic cleanup of the API's spaced punctuation (words unchanged)."""
    return (s.replace(" ، ", "، ").replace(" ؛ ", "؛ ").replace(" : ", ": ")
            .replace("[ ", "").replace(" ]", ""))


ACCOUNT = {"name": "القارئ مصطفى محمد", "handle": "@moustafamohamed.official"}
TOTAL = 9
SERIES = "وقفات قرآنية · شهر رجب"

STAR = '<svg class="star" viewBox="0 0 100 100"><g fill="none" stroke="currentColor" stroke-width="5"><rect x="20" y="20" width="60" height="60"/><rect x="20" y="20" width="60" height="60" transform="rotate(45 50 50)"/><circle cx="50" cy="50" r="12"/></g></svg>'
ARROW = '<svg class="arr" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>'
PEEK = '<div class="peek"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M15 6l-6 6 6 6"/></svg></div>'


def chrome(n, teaser=None):
    bars = "".join(f'<i class="{"on" if k < n else ""}"></i>' for k in range(TOTAL))
    top = (f'<div class="prog">{bars}</div>'
           f'<div class="head"><div class="avatar"><img src="assets/portrait.jpg" alt=""></div>'
           f'<div><div class="name">{ACCOUNT["name"]}</div><div class="handle" dir="ltr">{ACCOUNT["handle"]}</div></div>'
           f'<div class="counter">{n} / {TOTAL}</div></div>')
    nxt = f'<span class="swipe">{teaser} {ARROW}</span>' if teaser else f'<b dir="ltr">{ACCOUNT["handle"]}</b>'
    return top, f'<div class="foot"><span>{SERIES}</span>{nxt}</div>'


def slide(n, body, teaser=None, cls=""):
    top, foot = chrome(n, teaser)
    return f'<section class="slide {cls}" data-n="{n}">{top}<div class="body">{body}</div>{foot}{PEEK if n < TOTAL else ""}</section>'


S = []

# 1 — HOOK --------------------------------------------------------------------
S.append(slide(1, f'''
  <div class="tag">🌙 شهر رجب</div>
  <h1 class="hook">3 أشهر حُرُم متتالية…<br>و<em>رجب وحده</em>! لماذا؟</h1>
  <div class="scene-card">
    {art.scene()}
    <div class="scene-verse"><span class="cq-ref">سورة التوبة · 36</span><span class="q">{O}{ARBAA}{C}</span></div>
  </div>
  <p class="cover-sub">الجواب عند ابن كثير… ومعه <span>ما المطلوب منك فيه</span></p>
  <div class="save-hint">🔖 احفظ المنشور قبل ما يضيع منك</div>
''', "اسحب", "cover"))

# 2 — DISCOVERY (the ring) ----------------------------------------------------
S.append(slide(2, f'''
  <h2 class="t c">انظر إلى العام الهجري<br><span class="g">كدائرة واحدة</span></h2>
  <div class="ring-wrap">{art.ring(640)}</div>
  <p class="lead c">ذو القعدة · ذو الحجة · المحرم <b class="g">متتالية</b><br>و<b class="r">رجب</b> وحده… بين جمادى الآخرة وشعبان</p>
''', "الدليل"))

# 3 — EVIDENCE ----------------------------------------------------------------
S.append(slide(3, f'''
  <h2 class="t">الدليل من القرآن والسنة</h2>
  <div class="ev"><div class="ev-h"><b>سورة التوبة · الآية 36</b><span>الجزء 10 · ص 192</span></div>
    <div class="q ev-v">{O}{hl(V36, ARBAA)}{C}</div></div>
  <blockquote class="quote">
    <p>قال النبي صلى الله عليه وسلم في حجة الوداع: «السنة اثنا عشر شهرا، <b>{tidy(HADITH)}</b>».</p>
    <cite>رواه البخاري ومسلم من حديث أبي بكرة · باللفظ الذي ساقه ابن كثير</cite>
  </blockquote>
  <div class="fact">{STAR}<span>القرآن ذكر «أربعة حُرُم» دون أسمائها، والسنة بيّنتها.<br>ولم يُذكر في القرآن باسمه من الشهور إلا <b>رمضان</b>.</span></div>
''', "لماذا وحده؟"))

# 4 — WHY ALONE ---------------------------------------------------------------
S.append(slide(4, f'''
  <h2 class="t">لماذا جاء رجب وحده؟</h2>
  <p class="lead sm">يقول ابن كثير: «{SARD}؛ لأجل أداء مناسك الحج والعمرة»</p>
  <div class="trio">
    <div class="tm"><b>ذو القعدة</b><span>يقعدون فيه عن القتال قبل الحج</span></div>
    <div class="tm k">{art.kaaba(84)}<b>ذو الحجة</b><span>يؤدّون فيه الحج ومناسكه</span></div>
    <div class="tm"><b>المحرم</b><span>ليرجعوا إلى أقصى بلادهم آمنين</span></div>
  </div>
  <div class="rajab-card">
    <div class="rc-t"><span class="rc-tag">رجب</span>
      <p>«{tidy(WHY)}، فيزوره ثم يعود إلى وطنه فيه آمنا»</p>
      <cite>تفسير ابن كثير · عند التوبة 36</cite></div>
    {art.route()}
  </div>
''', "ما المطلوب منك؟"))

# 5 — EXPLANATION -------------------------------------------------------------
S.append(slide(5, f'''
  <h2 class="t">والمطلوب منك في الآية نفسها:<br><span class="q qt">{O}{LA_TAZLIMU}{C}</span></h2>
  <div class="scale-wrap">{art.scale()}</div>
  <blockquote class="quote">
    <p>«…<b>{tidy(IBN_ABBAS)}</b>»</p>
    <cite>ابن عباس رضي الله عنهما · نقله ابن كثير</cite>
  </blockquote>
  <blockquote class="quote small">
    <p>«{tidy(QATADA)}»</p>
    <cite>قتادة · تفسير ابن كثير</cite>
  </blockquote>
  <p class="honesty">للأمانة: رُوي عن ابن عباس أيضًا: «فيهنّ» أي في الشهور كلها. والظلم محرّم دائمًا: «{MUYASSAR}» (الميسر).</p>
''', "كيف تطبّقها؟"))

# 6 — PRACTICAL ---------------------------------------------------------------
S.append(slide(6, f'''
  <div class="t-row"><h2 class="t">3 خطوات عملية<br><span class="g">في رجب</span></h2>{art.lantern_icon(110)}</div>
  <div class="use">
    <div class="u-h"><span class="u-i">1</span>احرس نفسك من الذنب</div>
    <p>الوزر فيه أعظم: راقب <b>لسانك ونظرك</b> وحقوق الناس… فهذا أول ما يدخل في «ظلم النفس».</p>
  </div>
  <div class="use">
    <div class="u-h"><span class="u-i">2</span>زِد من الطاعات التي تعرفها</div>
    <p>الأجر فيه أعظم: وِرد قرآن ثابت، ذكر، صدقة، صلة رحم… <b>اختر عملًا واحدًا وداوِم عليه</b>.</p>
  </div>
  <div class="use">
    <div class="u-h"><span class="u-i">3</span>تمرين اليوم</div>
    <p>اقرأ الآية 36 من سورة التوبة بتدبّر، وردّد: {O}<span class="q">{LA_TAZLIMU}</span>{C}</p>
  </div>
''', "اختبر نفسك"))

# 7 — INTERACTION -------------------------------------------------------------
S.append(slide(7, f'''
  <div class="t-row"><h2 class="t">اختبر نفسك</h2>{art.crescent_badge(150)}</div>
  <p class="big-q">أيّ هذه الشهور<br><span class="r">ليس</span> من الأشهر الحُرُم؟</p>
  <div class="opts"><div class="opt"><i>أ</i>ذو القعدة</div><div class="opt"><i>ب</i>رمضان</div><div class="opt"><i>ج</i>المحرم</div></div>
  <div class="bonus"><b>سؤال أذكى:</b> لماذا قال النبي صلى الله عليه وسلم «رجبُ <b>مُضَر</b>» ولم يقل «رجب» فقط؟</div>
  <p class="cta-line">اكتب إجابتك في التعليقات 👇</p>
''', "الخلاصة"))

# 8 — TAKEAWAY ----------------------------------------------------------------
S.append(slide(8, f'''
  <div class="tk-box">
  <p class="tk-k">🌙 الخلاصة</p>
  <p class="tk">رجب شهرٌ حرام…<br><span class="g">الذنب فيه أعظم،</span><br><span class="g">والأجر فيه أعظم.</span></p>
  </div>
  <div class="tk-verse"><span class="ref">التوبة · 36</span><span class="q">{O}{LA_TAZLIMU}{C}</span></div>
  <div class="save-hint">📸 خذ لقطة شاشة لهذه الشريحة</div>
''', "قبل أن تذهب", "takeaway"))

# 9 — CTA ---------------------------------------------------------------------
S.append(slide(9, f'''
  <div class="cta-head"><img class="avatar-lg" src="assets/portrait.jpg" alt="">
    <div><b>{ACCOUNT["name"]}</b><span dir="ltr">{ACCOUNT["handle"]}</span><em>وقفات قرآنية… تثبّت حفظك وتُحيي قلبك</em></div></div>
  <div class="acts">
    <div class="act main"><span class="a-i">🔖</span><div><b>احفظ المنشور</b><small>لتتذكر الأشهر الحرم وترتيبها وسرّ رجب</small></div></div>
    <div class="act"><span class="a-i">📤</span><div><b>أرسله لمن تحب</b><small>ليستقبل رجب معك بنيّة واضحة</small></div></div>
    <div class="act"><span class="a-i">💬</span><div><b>جاوب في التعليقات</b><small>أيّ الشهور ليس من الحُرُم؟ ولماذا «رجب مُضَر»؟</small></div></div>
  </div>
  <div class="follow">تابع الحساب لتصلك الوقفة القادمة</div>
''', None))

HTML = (HERE / "template.html").read_text(encoding="utf-8").replace("<!--SLIDES-->", "\n".join(S))
HTML = HTML.replace("متشابهات بتدبّر · 01 · تلك حدود الله", "وقفات قرآنية · 02 · شهر رجب")
(HERE / "carousel.html").write_text(HTML, encoding="utf-8")
print("built", len(S), "slides")
