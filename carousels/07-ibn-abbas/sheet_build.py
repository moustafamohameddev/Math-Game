"""Builds sheet.html -> sheet.pdf (A4, 2 pages): kids' activity sheet for the keyword «حكاية».
The hadith phrases come from build.py (sliced from Tirmidhi 2516), so the sheet and slides always match.
Run: python3 sheet_build.py && node sheet_render.js
"""
import pathlib, random, importlib.util

HERE = pathlib.Path(__file__).parent
spec = importlib.util.spec_from_file_location("b", HERE / "build.py")
b = importlib.util.module_from_spec(spec); spec.loader.exec_module(b)
W, OPEN, RAW, nz = b.W, b.OPEN, b.RAW, b.nz
FULL = RAW[RAW.index(nz("كُنْتُ خَلْفَ")):RAW.index(nz("الصُّحُفُ")) + len(nz("الصُّحُفُ"))].replace("‏", "").replace("\"", "").strip()

SHORT = ["احفظ الله يحفظك", "احفظ الله تجده تجاهك", "إذا سألت فاسأل الله", "رُفعت الأقلام وجفّت الصحف"]
MEAN = ["أطيع الله… فيحفظني", "الله معي يحفظني ويوفّقني", "أطلب حاجتي من الله أولًا", "كل شيء مكتوب عند الله"]
order = [2, 0, 3, 1]  # fixed shuffle for the matching game
match = "".join(f'<div class="m"><span class="mr">{SHORT[i]}</span><i></i><i></i><span class="ml">{MEAN[order[i]]}</span></div>' for i in range(4))
ans = " · ".join(f"({i + 1}) مع ({order.index(i) + 1})" for i in range(4))

days = "".join(f"<th>{d}</th>" for d in ["السبت", "الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة"])
tasks = ["صلّيت صلاتي", "قلت الصدق", "دعوت الله وطلبت منه", "قلت «يا رب أعنّي» قبل المذاكرة", "حفظت الوصايا"]
rows = "".join(f"<tr><td>{t}</td>{'<td><span class=st>☆</span></td>' * 7}</tr>" for t in tasks)

HTML = f'''<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="UTF-8"><title>ورقة نشاط · يا غلام إني أعلّمك كلمات</title>
<link href="https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Tajawal:wght@500;700;800;900&display=swap" rel="stylesheet">
<style>
@page{{size:A4;margin:0}}
*{{box-sizing:border-box;margin:0;padding:0}}
body{{font-family:Tajawal,sans-serif;color:#1B1B1B;-webkit-print-color-adjust:exact;print-color-adjust:exact}}
.page{{width:210mm;height:297mm;position:relative;overflow:hidden;background:#FFFEFB;padding:15mm 14mm 13mm;page-break-after:always;display:flex;flex-direction:column;gap:3.5mm}}
.page::before{{content:"";position:absolute;inset:6mm;border:2.5px dashed #E8C77A;border-radius:9mm;pointer-events:none}}
.top{{display:flex;justify-content:space-between;align-items:center;font:700 10pt Tajawal}} .top b{{background:#F6C451;padding:1.5mm 5mm;border-radius:10mm}} .top span{{color:#7a7a7a}}
h1{{font:900 24pt/1.25 Tajawal;text-align:center}} h1 span{{color:#A8812F}}
.name{{font:700 13pt Tajawal;border-bottom:2px dotted #bbb;padding-bottom:2mm}}
.had{{background:#FBF6EA;border:1.5px solid #EDD9AE;border-radius:6mm;padding:4mm 6mm;font:700 12.5pt/1.85 Amiri,serif;text-align:center}}
.had small{{display:block;font:700 9.5pt Tajawal;color:#7a7a7a}}
h2{{font:900 15pt Tajawal;color:#A8812F;display:flex;align-items:center;gap:2mm}} h2 i{{font-style:normal;background:#A8812F;color:#fff;border-radius:50%;width:8mm;height:8mm;display:grid;place-items:center;font-size:11pt}}
.cards{{display:grid;grid-template-columns:repeat(5,1fr);gap:3mm}}
.card{{border:2px solid #E9E1CF;border-radius:5mm;padding:3mm;text-align:center;display:flex;flex-direction:column;gap:2mm;align-items:center}}
.card b{{font:900 18pt Tajawal;color:#A8812F}} .card p{{font:700 12pt/1.5 Amiri,serif}} .card .st{{font-size:20pt;color:#E8C77A}}
.m{{display:flex;align-items:center;gap:3mm;margin:1.6mm 0}} .m i{{flex:1}} .m span{{border:2px solid #E9E1CF;border-radius:4mm;padding:2.5mm 4mm;font:700 12pt Tajawal;background:#fff;min-width:62mm;text-align:center}}
.mr::after,.ml::before{{content:"●";color:#A8812F;margin:0 2mm}}
.fill{{font:700 13pt/1.85 Amiri,serif}} .fill u{{display:inline-block;min-width:32mm;border-bottom:2px dotted #888;text-decoration:none}}
.draw{{flex:1;border:2px dashed #E9E1CF;border-radius:6mm;display:flex;align-items:flex-start;justify-content:center;padding-top:3mm;font:700 11pt Tajawal;color:#999}}
table{{width:100%;border-collapse:collapse;font:700 10.5pt Tajawal}} th,td{{border:1.5px solid #E9E1CF;padding:2mm;text-align:center}} th{{background:#FBF6EA;color:#A8812F}} td:first-child{{text-align:right}} .st{{font-size:15pt;color:#E8C77A}}
.foot{{margin-top:auto;display:flex;justify-content:space-between;font:600 9pt Tajawal;color:#999}}
</style></head><body>
<section class="page">
<div class="top"><b>حكاية من السيرة · ١</b><span>ورقة نشاط للأطفال</span></div>
<h1>«{OPEN}»<br><span>5 وصايا من النبي صلى الله عليه وسلم</span></h1>
<div class="name">اسمي: ........................................ &nbsp;&nbsp; عمري: ..........</div>
<div class="had">{FULL}<small>رواه الترمذي (2516) وقال: حديث حسن صحيح</small></div>
<h2><i>١</i> احفظ الوصايا الخمس — لوّن النجمة كلما حفظت واحدة</h2>
<div class="cards">{"".join(f'<div class="card"><b>{k + 1}</b><p>{w}</p><span class="st">☆</span></div>' for k, w in enumerate([W[0], W[1], b.cut("إِذَا سَأَلْتَ", "فَاسْأَلِ اللَّهَ"), b.cut("وَإِذَا اسْتَعَنْتَ", "فَاسْتَعِنْ بِاللَّهِ"), W[4]]))}</div>
<h2><i>٢</i> وصّل كل وصية بمعناها</h2>
<div>{match}</div>
<h2><i>٣</i> أكمل الوصية</h2>
<div class="fill">١) احْفَظِ اللَّهَ <u></u><br>٢) إِذَا سَأَلْتَ فَاسْأَلِ <u></u><br>٣) وَإِذَا اسْتَعَنْتَ فَاسْتَعِنْ <u></u></div>
<div class="foot"><span>القارئ مصطفى محمد</span><span dir="ltr">@moustafamohamed.official</span></div>
</section>
<section class="page">
<div class="top"><b>حكاية من السيرة · ١</b><span>ورقة نشاط للأطفال</span></div>
<h2><i>٤</i> ارسم شيئًا يذكّرك بالوصية التي أحببتها أكثر</h2>
<div class="draw">ارسم هنا ✏️</div>
<h2><i>٥</i> أسبوع الوصايا — لوّن نجمة كل يوم تطبّق فيه</h2>
<table><tr><th>المهمة</th>{days}</tr>{rows}</table>
<h2><i>٦</i> سؤال للنقاش مع ماما أو بابا</h2>
<div class="fill" style="font-family:Tajawal;font-size:12.5pt;line-height:2.2">لماذا قال النبي صلى الله عليه وسلم: «إذا سألت فاسأل الله»؟ متى آخر مرة دعوت الله وطلبت منه شيئًا؟<br>........................................................................................................<br>........................................................................................................</div>
<div class="foot"><span>إجابة التوصيل: {ans}</span><span dir="ltr">@moustafamohamed.official</span></div>
</section></body></html>'''
(HERE / "sheet.html").write_text(HTML, encoding="utf-8")
print("sheet.html ok; match answers:", ans)
