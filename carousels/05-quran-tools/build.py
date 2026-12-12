"""Post 05 — «دليل طالب القرآن: 12 أداة مجانية». Animated directory carousel + lead magnet («دليل»).
Data: tools.json (each tool verified, see RESEARCH_SOURCES.md). Brand names are set as text, no third-party logos.
Run: python3 build.py && node render_video.js && ./make_reel.sh && python3 guide_build.py && node guide_render.js
"""
import json, pathlib, re

HERE = pathlib.Path(__file__).parent
D = json.load(open(HERE / "tools.json", encoding="utf-8"))
TEAMS = D["teams"]
N = sum(len(t["tools"]) for t in TEAMS)
KEY = "دليل"
ACCOUNT = {"name": "القارئ مصطفى محمد", "handle": "@moustafamohamed.official"}
TOTAL = len(TEAMS) + 2
SERIES = "دليل طالب القرآن"
ARROW = '<svg class="arr" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>'
LINK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/></svg>'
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


def initials(t):
    w = re.sub(r"[^A-Za-z؀-ۿ ]", " ", t["name"]).split()
    return (w[0][0] + (w[1][0] if len(w) > 1 else (w[0][1] if len(w[0]) > 1 else ""))).upper()


def card(i, t, d):
    return f'''<div {a(d, "tool a")}>
  <div class="t-ban" style="--bg:{t["bg"]}"><span class="t-big">{t["name"]}</span><span class="t-num">{i:02d}</span></div>
  <div class="t-body">
    <div class="t-top"><span class="t-ini" style="--bg:{t["bg"]}">{initials(t)}</span>
      <div><b>{t["name"]}</b><span class="t-role">{t["role"]}</span></div><span class="t-price">{t["price"]}</span></div>
    <p>{t["desc"]}</p>
    <div class="t-link">{LINK}<span dir="ltr">{t["link"]}</span></div>
  </div></div>'''


S = []

# 1 — COVER (visible from frame 0)
rows = "".join(f'<div class="ct"><span class="ct-n">{k + 1:02d}</span><b>{t["name"]}</b><small>{len(t["tools"])} أدوات</small></div>' for k, t in enumerate(TEAMS))
chips = "".join(f'<span class="chip-s"><i style="background:{t["bg"]}"></i>{t["name"]}</span>' for tm in TEAMS for t in tm["tools"])
S.append(slide(1, f'''
  <div class="tag">دليل طالب القرآن • أدوات مجانية موثّقة</div>
  <div class="cv-title"><span class="cv-pill pulse">{N} أداة مجانية</span></div>
  <h1 class="cv-h">تخدمك مع <span>القرآن</span></h1>
  <p class="cv-sub">حوّل جوالك إلى <b>حلقة تحفيظ كاملة</b>:<br>مصحف، مسمّع، تفسير، وكاشف للأحاديث.</p>
  <div class="cv-box">
    <div class="cvb-h"><b>{len(TEAMS)} فرق جاهزة للاستخدام</b><span>{N} أداة + إضافات في الدليل</span></div>
    <div class="cts">{rows}</div>
    <div class="chips">{chips}</div>
  </div>
''', "اسحب لاستكشاف الأدوات", "cover"))

# 2..5 — TEAMS
k = 1
for ti, tm in enumerate(TEAMS):
    pct = int((ti + 1) / len(TEAMS) * 100)
    cards = "".join(card(j + 1, t, .4 + j * .35) for j, t in enumerate(tm["tools"]))
    S.append(slide(ti + 2, f'''
  <div class="tm-top"><span {a(0, "tm-pill a")}><i style="background:{tm["color"]}"></i>الفريق {ti + 1} من {len(TEAMS)} • {len(tm["tools"])} أدوات</span>
    <span {a(.1, "ok-badge a")}>روابط موثّقة<b>{len(tm["tools"])}/{len(tm["tools"])}</b></span></div>
  <h2 {a(.15, "tm-h a")}><u>فريق {tm["name"]}</u> <span>{tm["hl"]}</span></h2>
  <p {a(.25, "tm-sub a")}>{tm["sub"]}</p>
  <div class="tools">{cards}</div>
  <div class="pbar"><span>الفريق {ti + 1} من {len(TEAMS)}</span><div class="pb"><i style="--p:{pct}%"></i></div><b>{pct}%</b></div>
''', "الفريق التالي" if ti < len(TEAMS) - 1 else "الخطوة الأخيرة"))

# 6 — CTA (lead magnet)
S.append(slide(TOTAL, f'''
  <div {a(0, "save-chip a")}>🔖 احفظ المنشور للرجوع إليه</div>
  <h2 {a(.2, "end-h a")}>تريد الروابط كلها<br><span>في ملف واحد؟</span></h2>
  <p {a(.4, "end-sub a")}>ملف PDF بالأدوات كلها <b>بروابط مباشرة</b><br>+ طريقة استخدام كل أداة</p>
  <div {a(.7, "cbox a-pop")}>
    <p>علّق بكلمة <b class="kw">{KEY}</b> وأرسله لك فورًا في الخاص</p>
    <div class="cfield"><span class="typed">{KEY}</span><span class="cbtn">نشر</span></div>
  </div>
  <div class="end-grid">
    <div {a(1.3, "eg a")}><b>ستصلك في الخاص</b><span>✓ {N} أداة بروابط مباشرة</span><span>✓ كيف تستخدم كل أداة</span><span>✓ أدوات إضافية مختارة</span></div>
    <div {a(1.6, "eg a")}><b>{len(TEAMS)} فرق داخل الدليل</b><div class="eg-chips">{"".join(f"<i>{t['name']}</i>" for t in TEAMS)}</div></div>
  </div>
''', None))

T = (HERE / "template_base.html").read_text(encoding="utf-8")
T = re.sub(r"<title>.*?</title>", "<title>دليل طالب القرآن · 05</title>", T)
T = T.replace("</style>", (HERE / "anim.css").read_text(encoding="utf-8") + (HERE / "post.css").read_text(encoding="utf-8") + "</style>")
(HERE / "carousel.html").write_text(T.replace("<!--SLIDES-->", "\n".join(S)), encoding="utf-8")
print("built", len(S), "slides,", N, "tools")
