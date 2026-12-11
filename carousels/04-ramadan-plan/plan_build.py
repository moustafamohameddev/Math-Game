"""Builds plan.html -> plan.pdf (A4): «خطة الاستعداد لرمضان — ختمة كاملة قبل رمضان».
All hizb boundaries / pages / chapter names come from assets/quran_data.json (api.quran.com).
Run: python3 plan_build.py && node plan_render.js
"""
import json, pathlib

HERE = pathlib.Path(__file__).parent
D = json.load(open(HERE / "assets/quran_data.json", encoding="utf-8"))
CH = {int(k): v[0] for k, v in D["chapters"].items()}
HZ = D["hizbs"]
assert len(HZ) == 60 and sum(h["verses"] for h in HZ) == 6236
V185 = D["verses"]["2:185"]
w = V185.split(" ")
RAMADAN = " ".join(w[:6])  # شَهْرُ رَمَضَانَ ٱلَّذِىٓ أُنزِلَ فِيهِ ٱلْقُرْءَانُ
assert "رَمَضَانَ" in RAMADAN and w[5].startswith("ٱلْقُرْ")
NAME, HANDLE = "القارئ مصطفى محمد", "@moustafamohamed.official"


def ref(key):
    s, a = map(int, key.split(":"))
    return f"{CH[s]} <small>{a}</small>"


def rows(a, b):
    out = []
    for h in HZ[a:b]:
        pages = h["page_end"] - h["page_start"] + 1
        out.append(f'<tr><td class="d">{h["hizb"]}</td><td>الحزب {h["hizb"]} <small>· ج{h["juz"]}</small></td>'
                   f'<td>{ref(h["start"])}</td><td>{ref(h["end"])}</td><td class="pg">{h["page_start"]}–{h["page_end"]}</td>'
                   f'<td class="ck"><i></i></td><td class="ck"><i></i></td></tr>')
    return "".join(out)


def table(a, b, title):
    return f'''<section class="page"><div class="ph"><b>{title}</b><span>المسار الذهبي · حزب واحد يوميًا</span></div>
<table><thead><tr><th>اليوم</th><th>الورد</th><th>من</th><th>إلى</th><th>الصفحات</th><th>قرأت</th><th>راجعت</th></tr></thead>
<tbody>{rows(a, b)}</tbody></table>
<div class="pf"><span>{NAME}</span><span dir="ltr">{HANDLE}</span></div></section>'''


dots = "".join(f'<span><b>{i}</b></span>' for i in range(1, 61))

HTML = f'''<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="UTF-8"><title>خطة الاستعداد لرمضان</title>
<link href="https://fonts.googleapis.com/css2?family=Amiri+Quran&family=Tajawal:wght@400;500;700;800;900&display=swap" rel="stylesheet">
<style>
@page{{size:A4;margin:0}}
:root{{--gold:#A8812F;--soft:#F3E7CC;--bg:#FBF6EA;--line:#E9E1CF;--ink:#1B1B1B;--muted:#7A7A7A;--red:#B4473F;--green:#2F7D4F;--ui:'Tajawal',sans-serif;--q:'Amiri Quran',serif}}
*{{box-sizing:border-box;margin:0;padding:0}}
body{{font-family:var(--ui);color:var(--ink);-webkit-print-color-adjust:exact;print-color-adjust:exact}}
.page{{width:210mm;height:297mm;position:relative;overflow:hidden;background:#FFFEFB;padding:16mm 15mm 14mm;page-break-after:always;display:flex;flex-direction:column}}
.page::before{{content:"";position:absolute;inset:7mm;border:1.4px solid var(--line);border-radius:9mm;pointer-events:none}}
.q{{font-family:var(--q)}}
/* cover */
.cover{{background:radial-gradient(circle at 85% 8%,#FFF1D2 0,transparent 45%),radial-gradient(circle at 10% 95%,#F6EEDC 0,transparent 40%),#FFFEFB;align-items:center;text-align:center;justify-content:center;gap:7mm}}
.pill{{background:var(--ink);color:#fff;font:800 13pt var(--ui);padding:2.2mm 7mm;border-radius:20mm}}
.cover h1{{font:900 40pt/1.15 var(--ui)}} .cover h1 span{{color:var(--gold)}}
.cover .sub{{font:700 17pt/1.5 var(--ui);color:#3a3a3a}}
.verse{{background:var(--ink);color:#fff;border-radius:7mm;padding:3mm 10mm 5mm;font:28pt/1.9 var(--q)}} .verse small{{display:block;font:700 10pt var(--ui);color:#E8C77A}}
.big60{{display:flex;gap:6mm;align-items:stretch}}
.big60 div{{background:var(--bg);border:1.4px solid #EDD9AE;border-radius:6mm;padding:4mm 7mm;min-width:46mm}}
.big60 b{{display:block;font:900 34pt/1 var(--ui);color:var(--gold)}} .big60 span{{font:700 12pt var(--ui)}}
.big60 i{{align-self:center;font:900 22pt var(--ui);color:var(--muted);font-style:normal}}
.by{{display:flex;align-items:center;gap:4mm;margin-top:4mm}} .by img{{width:22mm;height:22mm;border-radius:50%;object-fit:cover;box-shadow:0 0 0 1.6mm var(--soft)}}
.by div{{text-align:right}} .by b{{font:800 15pt var(--ui);display:block}} .by span{{font:500 11pt var(--ui);color:var(--muted)}}
/* content pages */
h2{{font:900 24pt var(--ui);color:var(--gold);margin:4mm 0 5mm}}
.tracks{{display:flex;flex-direction:column;gap:4mm}}
.tr{{border-radius:6mm;padding:4.5mm 6mm;border:1.4px solid var(--line);background:#fff;display:flex;gap:5mm;align-items:center}}
.tr.main{{background:var(--ink);color:#fff;border-color:var(--ink)}}
.tr .n{{font:900 24pt var(--ui);color:var(--gold);min-width:30mm;text-align:center;line-height:1.1}} .tr .n small{{display:block;font:700 10pt var(--ui);color:inherit;opacity:.8}}
.tr.main .n{{color:#E8C77A}}
.tr b{{font:800 15pt var(--ui);display:block}} .tr p{{font:500 11.5pt/1.6 var(--ui);color:#444}} .tr.main p{{color:#ddd}}
.split{{display:grid;grid-template-columns:repeat(5,1fr);gap:3mm;margin-top:3mm}}
.split div{{background:var(--bg);border:1.4px solid #EDD9AE;border-radius:5mm;text-align:center;padding:3mm 1mm}} .split b{{display:block;font:900 15pt var(--ui);color:var(--gold)}} .split span{{font:700 11pt var(--ui)}}
.note{{margin-top:5mm;background:var(--bg);border-right:2mm solid var(--gold);border-radius:3mm;padding:3.5mm 5mm;font:500 11.5pt/1.7 var(--ui)}}
.note b{{color:var(--gold)}}
/* table */
.ph{{display:flex;justify-content:space-between;align-items:baseline;margin:2mm 0 3mm}} .ph b{{font:900 18pt var(--ui);color:var(--gold)}} .ph span{{font:700 10pt var(--ui);color:var(--muted)}}
table{{width:100%;border-collapse:separate;border-spacing:0 .9mm;font:500 10.5pt var(--ui)}}
th{{font:800 10pt var(--ui);color:#fff;background:var(--gold);padding:2mm 1mm}} th:first-child{{border-radius:0 3mm 3mm 0}} th:last-child{{border-radius:3mm 0 0 3mm}}
td{{background:var(--bg);padding:.55mm 2mm;text-align:center;line-height:1.2;height:7.1mm}} td small{{color:var(--muted);font-size:8.5pt}}
td.d{{font:900 11.5pt var(--ui);color:var(--gold);border-radius:0 3mm 3mm 0;width:12mm}} td.pg{{direction:ltr;font-weight:700;white-space:nowrap}}
td:last-child{{border-radius:3mm 0 0 3mm}}
.ck{{width:14mm}} .ck i{{display:inline-block;width:4.2mm;height:4.2mm;border:1.4px solid var(--gold);border-radius:1.5mm;background:#fff;vertical-align:middle}}
.pf{{margin-top:auto;display:flex;justify-content:space-between;font:600 9.5pt var(--ui);color:var(--muted);border-top:1px solid var(--line);padding-top:2mm}}
/* tracker */
.dots{{display:grid;grid-template-columns:repeat(10,1fr);gap:2.6mm}}
.dots span{{aspect-ratio:1;border:1.6px solid #EDD9AE;border-radius:50%;display:grid;place-items:center;background:#fff}} .dots b{{font:800 10.5pt var(--ui);color:var(--gold)}}
.lines{{margin-top:3mm}} .lines i{{display:block;height:9.5mm;border-bottom:1.2px dashed #D9CDB0}}
.box{{border:1.4px solid var(--line);border-radius:6mm;padding:4mm 6mm;margin-top:5mm;background:#fff}} .box b{{font:800 13pt var(--ui);color:var(--gold)}}
.tips li{{font:500 12pt/1.8 var(--ui);margin-bottom:2mm;list-style:none;padding-right:8mm;position:relative}}
.tips li::before{{content:"✦";position:absolute;right:0;color:var(--gold)}}
.end{{margin-top:auto;background:var(--ink);color:#fff;border-radius:7mm;padding:6mm;text-align:center}} .end b{{font:900 17pt var(--ui);color:#E8C77A;display:block}} .end span{{font:500 12pt/1.7 var(--ui)}}
</style></head><body>

<section class="page cover">
  <span class="pill">🌙 هدية مجانية · قابلة للطباعة</span>
  <h1>خطة الاستعداد لرمضان<br><span>ختمة كاملة قبل رمضان</span></h1>
  <div class="big60"><div><b>60</b><span>حزبًا في القرآن</span></div><i>÷</i><div><b>60</b><span>يومًا تقريبًا: رجب وشعبان</span></div><i>=</i><div><b>1</b><span>حزب واحد يوميًا</span></div></div>
  <div class="verse"><small>البقرة · 185</small>﴿{RAMADAN}﴾</div>
  <p class="sub">جدول يومي بمواضع كل حزب (من – إلى – الصفحات)<br>+ متابعة 60 يومًا + خطة تقسيم سهلة على الصلوات</p>
  <div class="by"><img src="assets/portrait.jpg"><div><b>{NAME}</b><span dir="ltr">{HANDLE}</span></div></div>
</section>

<section class="page">
  <h2>اختر مسارك</h2>
  <div class="tracks">
    <div class="tr main"><div class="n">حزب<small>يوميًا</small></div><div><b>المسار الذهبي: ختمة كاملة في 60 يومًا</b><p>نحو 10 صفحات يوميًا. تدخل رمضان وقد أتممت ختمة كاملة، فتبدأ ختمة رمضان بقلب حاضر.</p></div></div>
    <div class="tr"><div class="n">جزء<small>يوميًا</small></div><div><b>المسار المضاعف: ختمتان</b><p>حزبان يوميًا (نحو 20 صفحة). اقرأ كل يوم سطرين من الجدول.</p></div></div>
    <div class="tr"><div class="n">½ حزب<small>يوميًا</small></div><div><b>المسار الهادئ: نصف ختمة</b><p>نحو 5 صفحات يوميًا. تصل إلى منتصف المصحف، وتُكمل النصف الثاني في رمضان.</p></div></div>
  </div>
  <h2 style="margin-top:8mm">قسّم الحزب على الصلوات</h2>
  <div class="split"><div><b>2</b><span>صفحتان<br>بعد الفجر</span></div><div><b>2</b><span>صفحتان<br>بعد الظهر</span></div><div><b>2</b><span>صفحتان<br>بعد العصر</span></div><div><b>2</b><span>صفحتان<br>بعد المغرب</span></div><div><b>2</b><span>صفحتان<br>بعد العشاء</span></div></div>
  <div class="note"><b>10 صفحات = حزب كامل تقريبًا.</b> الأحزاب تختلف قليلًا في عدد الصفحات؛ لذلك وضعنا لكل يوم موضع البداية والنهاية والصفحات بالضبط (حسب مصحف المدينة 604 صفحة).</div>
  <div class="note"><b>فاتك يوم؟</b> لا تتوقف. اقرأ حزب اليوم أولًا، ثم وزّع الفائت على الأيام التالية. الاستمرار أهم من الكمال.</div>
  <div class="note"><b>عمود «راجعت»:</b> للحفّاظ: علّم عليه إذا راجعت نفس الحزب حفظًا، فتجمع بين الختمة والمراجعة.</div>
  <div class="pf"><span>{NAME}</span><span dir="ltr">{HANDLE}</span></div>
</section>

{table(0, 30, "الأيام 1 – 30")}
{table(30, 60, "الأيام 31 – 60")}

<section class="page">
  <h2>لوحة المتابعة · 60 يومًا</h2>
  <p style="font:500 12pt var(--ui);color:#444;margin-bottom:4mm">لوّن الدائرة كل يوم تُتم فيه وردك. لا تكسر السلسلة!</p>
  <div class="dots">{dots}</div>
  <div class="box"><b>نيّتي لرمضان هذا العام:</b><div class="lines"><i></i><i></i><i></i></div></div>
  <div class="box"><b>آيات وقفت عندها وأريد تدبّرها:</b><div class="lines"><i></i><i></i><i></i><i></i></div></div>
  <div class="pf"><span>{NAME}</span><span dir="ltr">{HANDLE}</span></div>
</section>

<section class="page">
  <h2>نصائح لتثبت على الخطة</h2>
  <ul class="tips">
    <li><b>اربط الورد بالصلاة:</b> صفحتان بعد كل صلاة أسهل من 10 صفحات دفعة واحدة.</li>
    <li><b>ضع المصحف في مكان تراه:</b> بجوار سجادة الصلاة أو على المكتب.</li>
    <li><b>اقرأ بصوت مسموع وبتجويد:</b> ولا تستعجل؛ الهدف أن تصل إلى رمضان وقد اعتاد لسانك وقلبك.</li>
    <li><b>اختر رفيقًا:</b> أرسل له الخطة وتابعا معًا كل يوم.</li>
    <li><b>صحّح تلاوتك على متقن:</b> ولو مرة في الأسبوع.</li>
    <li><b>اكتب آية يوميًا</b> في صفحة «آيات وقفت عندها» وارجع لها في رمضان.</li>
  </ul>
  <div class="end"><b>شاركها مع من تحب… واجعلها صدقة علم</b><span>تابع الحساب لتصلك فوائد التلاوة والتدبّر<br><span dir="ltr">{HANDLE}</span></span></div>
  <div class="pf"><span>المصدر: بيانات الأحزاب والصفحات من api.quran.com · مصحف المدينة</span><span dir="ltr">{HANDLE}</span></div>
</section>
</body></html>'''
(HERE / "plan.html").write_text(HTML, encoding="utf-8")
print("plan.html ok")
