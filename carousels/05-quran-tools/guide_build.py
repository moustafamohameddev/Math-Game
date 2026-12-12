"""Builds guide.html -> guide.pdf (A4): «دليل طالب القرآن — 12 أداة مجانية موثّقة».
This is the DM lead magnet for the keyword «دليل». Tool data comes from tools.json (the same file the
carousel uses), so the slides and the guide can never disagree. Every link is clickable in the PDF.
Run: python3 guide_build.py && node guide_render.js
"""
import json, pathlib

HERE = pathlib.Path(__file__).parent
D = json.load(open(HERE / "tools.json", encoding="utf-8"))
TEAMS, EXTRAS = D["teams"], D["extras"]
N = sum(len(t["tools"]) for t in TEAMS)
NAME, HANDLE = "القارئ مصطفى محمد", "@moustafamohamed.official"

# "How to use" tips: practical workflows that only rely on what each tool's own listing says it does
# (see the desc in tools.json and RESEARCH_SOURCES.md). No invented features.
TIPS = {
    "Quran.com": "اجعله مصحف التدبّر: اقرأ الآية ثم افتح تفسيرها أو ترجمتها، واستمع لها بصوت قارئك المفضّل.",
    "مصحف المدينة": "اعتمده مرجعًا لضبط النص: إذا شككت في رسم كلمة أو ضبطها فارجع إليه.",
    "Ayah": "للورد اليومي: شغّل التلاوة وتابع تظليل الآية، واستخدم التكرار للمقطع الذي تريد تثبيته.",
    "Tarteel": "بعد الحفظ سمّع للتطبيق ما حفظت، ودوّن الكلمات التي ينبّهك عليها لتراجعها.",
    "Quran Companion": "للمبتدئ والطفل: احفظ سطرًا سطرًا، وكرّر التلاوة حتى يثبت المقطع قبل الانتقال.",
    "MP3Quran": "اختر قارئًا واحدًا تحفظ على صوته، وحمّل السورة لتسمعها بلا إنترنت.",
    "التفاسير": "قارن بين أكثر من تفسير للآية نفسها لتتضح لك المعاني.",
    "Tanzil": "ابحث بجذر الكلمة لترى كل مواضعها في القرآن وتتدبّرها معًا.",
    "Quranic Corpus": "إذا أشكل عليك إعراب كلمة أو صرفها فابحث عنها لتراه مفصّلًا.",
    "الدرر السنية": "قبل نشر أي حديث: الصق جزءًا منه في البحث، وانظر حكم المحدّثين عليه.",
    "Sunnah.com": "للرجوع إلى نص الحديث في مصدره مع حكمه، وبالإنجليزية إن احتجتها لغير العرب.",
    "المكتبة الشاملة": "حين تريد التوسّع في مسألة: ابحث في كتب التفسير والحديث واللغة دفعة واحدة.",
}
for t in TEAMS:
    for x in t["tools"]:
        assert x["name"] in TIPS, x["name"]

GLOBE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>'


def card(x, k):
    return f'''<div class="tool"><div class="ban" style="--bg:{x["bg"]}"><b>{x["name"]}</b><i>{k:02d}</i></div>
<div class="tb"><div class="tt"><b>{x["name"]}</b><span class="role">{x["role"]}</span><span class="price">{x["price"]}</span></div>
<p>{x["desc"]}</p><div class="tip"><b>طريقة الاستخدام:</b> {TIPS[x["name"]]}</div>
<a class="lnk" href="{x["url"]}" dir="ltr">{GLOBE}{x["url"].replace("https://", "")}</a></div></div>'''


def team_page(i, t):
    cards = "".join(card(x, j + 1) for j, x in enumerate(t["tools"]))
    return f'''<section class="page"><div class="ph"><span class="tp"><i style="background:{t["color"]}"></i>الفريق {i} من {len(TEAMS)}</span><span>{len(t["tools"])} أدوات</span></div>
<h2><u>فريق {t["name"]}</u></h2><h3>{t["hl"]}</h3><p class="lead">{t["sub"]}</p>
<div class="tools">{cards}</div>
<div class="pf"><span>{NAME}</span><span dir="ltr">{HANDLE}</span></div></section>'''


toc = "".join(
    f'<div class="ti"><span class="n">{i:02d}</span><b>{t["name"]}</b><small>{" · ".join(x["name"] for x in t["tools"])}</small></div>'
    for i, t in enumerate(TEAMS, 1))
extras = "".join(
    f'<div class="ex"><b>{x["name"]}</b><p>{x["desc"]}</p><a class="lnk" href="{x["url"]}" dir="ltr">{GLOBE}{x["url"].replace("https://", "")}</a></div>'
    for x in EXTRAS)

HTML = f'''<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="UTF-8"><title>دليل طالب القرآن</title>
<link href="https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700;800;900&display=swap" rel="stylesheet">
<style>
@page{{size:A4;margin:0}}
:root{{--gold:#A8812F;--soft:#F3E7CC;--bg:#FBF6EA;--line:#E9E1CF;--ink:#1B1B1B;--muted:#7A7A7A;--green:#2F7D4F;--ui:'Tajawal',sans-serif}}
*{{box-sizing:border-box;margin:0;padding:0}}
body{{font-family:var(--ui);color:var(--ink);-webkit-print-color-adjust:exact;print-color-adjust:exact}}
a{{color:inherit;text-decoration:none}}
.page{{width:210mm;height:297mm;position:relative;overflow:hidden;background:#FFFEFB;padding:16mm 15mm 14mm;page-break-after:always;display:flex;flex-direction:column}}
.page::before{{content:"";position:absolute;inset:7mm;border:1.4px solid var(--line);border-radius:9mm;pointer-events:none}}
.cover{{background:radial-gradient(circle at 85% 8%,#FFF1D2 0,transparent 45%),radial-gradient(circle at 10% 95%,#F6EEDC 0,transparent 40%),#FFFEFB;justify-content:center;gap:6mm}}
.tag{{align-self:flex-start;background:#F6C451;font:800 12pt var(--ui);padding:2mm 6mm;border-radius:20mm}}
.bigpill{{align-self:flex-start;background:var(--gold);color:#fff;font:900 34pt/1.2 var(--ui);padding:3mm 9mm 4mm;border-radius:8mm}}
.cover h1{{font:900 40pt/1.15 var(--ui)}} .cover h1 span{{color:var(--gold)}}
.cover .sub{{font:500 15pt/1.6 var(--ui);color:#3a3a3a}}
.toc{{background:#fff;border:1.4px solid var(--line);border-radius:7mm;padding:5mm 6mm;display:flex;flex-direction:column;gap:3mm}}
.ti{{display:grid;grid-template-columns:12mm 1fr;align-items:center;column-gap:3mm;background:var(--bg);border-radius:4mm;padding:2.6mm 4mm}}
.ti .n{{grid-row:span 2;font:800 13pt var(--ui);color:var(--gold);background:#fff;border-radius:3mm;text-align:center;padding:1mm}}
.ti b{{font:800 14pt var(--ui)}} .ti small{{font:600 10pt var(--ui);color:var(--muted)}}
.who{{display:flex;align-items:center;gap:4mm;margin-top:2mm}} .who img{{width:16mm;height:16mm;border-radius:50%;object-fit:cover;border:1mm solid var(--soft)}}
.who b{{font:800 14pt var(--ui);display:block}} .who span{{font:500 11pt var(--ui);color:var(--muted)}}
.ph{{display:flex;justify-content:space-between;align-items:center;font:700 10.5pt var(--ui);color:var(--muted)}}
.tp{{display:flex;align-items:center;gap:2mm;color:var(--gold);background:var(--bg);border:1px solid #EDD9AE;border-radius:10mm;padding:1.2mm 4mm;font-weight:800}}
.tp i{{width:2.6mm;height:2.6mm;border-radius:50%}}
h2{{font:900 25pt/1.3 var(--ui);margin-top:4mm}} h2 u{{text-decoration:none;background:linear-gradient(transparent 75%,#F6C451 75%)}}
h3{{font:800 15pt var(--ui);color:var(--gold)}} .lead{{font:500 11.5pt var(--ui);color:var(--muted);margin:1mm 0 5mm}}
.tools{{display:flex;flex-direction:column;gap:5mm;flex:1}}
.tool{{display:flex;background:#fff;border:1.2px solid var(--line);border-radius:6mm;overflow:hidden;flex:1}}
.ban{{width:42mm;flex-shrink:0;position:relative;display:flex;align-items:center;justify-content:center;padding:3mm;background-color:var(--bg);background-image:radial-gradient(rgba(255,255,255,.14) 1.4px,transparent 1.4px);background-size:4mm 4mm}}
.ban{{background-color:var(--bg)}} .ban b{{color:#fff;font:900 15pt/1.15 var(--ui);text-align:center}}
.ban i{{position:absolute;bottom:3mm;right:3mm;font:800 9pt var(--ui);font-style:normal;color:#fff;border:1px solid rgba(255,255,255,.6);border-radius:2mm;padding:0 2mm}}
.tb{{flex:1;padding:4mm 5mm;display:flex;flex-direction:column;gap:2mm}}
.tt{{display:flex;align-items:center;gap:2.5mm;flex-wrap:wrap}} .tt b{{font:900 14pt var(--ui)}}
.role{{font:800 9pt var(--ui);color:var(--gold);background:var(--bg);border-radius:4mm;padding:.6mm 3mm}}
.price{{margin-inline-start:auto;font:800 9pt var(--ui);color:var(--green);background:#EAF5EE;border:1px solid #CFE6D7;border-radius:4mm;padding:.6mm 3mm}}
.tb p{{font:500 11pt/1.55 var(--ui);color:#333}}
.tip{{font:500 10.5pt/1.55 var(--ui);background:var(--bg);border-right:1.2mm solid var(--gold);border-radius:2mm;padding:2mm 3mm}} .tip b{{color:var(--gold)}}
.lnk{{align-self:flex-end;margin-top:auto;display:flex;align-items:center;gap:2mm;font:700 10pt ui-monospace,Menlo,monospace;color:#1F5FA8;border:1px solid var(--line);border-radius:3mm;padding:1mm 3mm;background:#F7FAFF}}
.lnk svg{{width:4mm;height:4mm;color:var(--gold)}}
.pf{{display:flex;justify-content:space-between;font:600 9.5pt var(--ui);color:var(--muted);border-top:1px solid var(--line);padding-top:3mm;margin-top:5mm}}
.box{{background:#fff;border:1.2px solid var(--line);border-radius:6mm;padding:5mm 6mm;margin-top:5mm}}
.box h4{{font:900 14pt var(--ui);color:var(--gold);margin-bottom:2mm}}
.box li{{font:500 11.5pt/1.7 var(--ui);margin-right:5mm}}
.ex{{display:flex;flex-direction:column;gap:1.5mm}} .ex b{{font:900 13pt var(--ui)}} .ex p{{font:500 11pt var(--ui);color:#333}}
.dark{{background:var(--ink);color:#fff;border:none}} .dark h4{{color:#F6C451}} .dark li{{color:#eee}}
</style></head><body>
<section class="page cover">
<span class="tag">دليل طالب القرآن · نسخة مجانية</span>
<div class="bigpill">{N} أداة مجانية</div>
<h1>تخدمك مع <span>القرآن</span></h1>
<p class="sub">مصحف، مسمّع، تفسير، وكاشف للأحاديث — مقسّمة إلى {len(TEAMS)} فرق، ولكل أداة رابط مباشر وطريقة استخدام.<br>اضغط على أي رابط ليفتح مباشرة.</p>
<div class="toc">{toc}</div>
<div class="who"><img src="assets/portrait.jpg"><div><b>{NAME}</b><span dir="ltr">{HANDLE}</span></div></div>
</section>
{"".join(team_page(i, t) for i, t in enumerate(TEAMS, 1))}
<section class="page"><div class="ph"><span class="tp"><i style="background:var(--gold)"></i>ختام الدليل</span><span>إضافات ونصائح</span></div>
<h2><u>قبل أن تبدأ</u></h2><h3>كيف تستفيد من الدليل فعلًا</h3>
<div class="box"><h4>خطة بسيطة من 3 خطوات</h4><ul>
<li><b>اقرأ</b> وردك من مصحف واحد ثابت (Quran.com أو مصحف المدينة).</li>
<li><b>سمّع</b> ما حفظت (Tarteel أو Quran Companion)، واسمع لقارئ واحد تحفظ على صوته (MP3Quran).</li>
<li><b>افهم</b> ما تقرأ بتفسير موثوق (التفاسير)، و<b>تحقّق</b> من أي حديث قبل نشره (الدرر السنية).</li></ul></div>
<div class="box"><h4>أداة إضافية</h4>{extras}</div>
<div class="box"><h4>ملاحظات أمانة</h4><ul>
<li>تحقّقتُ من كل أداة عبر موقعها الرسمي أو صفحتها في المتجر بتاريخ 12 ديسمبر 2026.</li>
<li>الأسعار والمزايا قد تتغيّر؛ ما كُتب «مجاني» قد يحوي مزايا مدفوعة اختيارية.</li>
<li>التطبيقات تعين على الحفظ ولا تغني عن التلقّي من شيخ متقن.</li></ul></div>
<div class="box dark"><h4>شاركه مع من تحب</h4><ul><li>أرسل الدليل لصديق يحفظ القرآن لتعمّ الفائدة.</li>
<li>تابع <span dir="ltr">{HANDLE}</span> لمزيد من الأدلة المجانية.</li></ul></div>
<div class="pf" style="margin-top:auto"><span>{NAME}</span><span dir="ltr">{HANDLE}</span></div></section>
</body></html>'''

(HERE / "guide.html").write_text(HTML, encoding="utf-8")
print("guide.html:", len(TEAMS) + 2, "pages,", N, "tools +", len(EXTRAS), "extras")
