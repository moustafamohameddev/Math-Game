"""Original vector illustrations for the Rajab carousel (hand-built SVG, no stock or AI imagery).
Palette = the light-gold identity: gold #A8812F, soft #F3E7CC, bg #FBF6EA, red #B4473F, ink #1B1B1B."""
import math

GOLD, SOFT, BG, LINE, RED, INK, MUTED = "#A8812F", "#F3E7CC", "#FBF6EA", "#E9E1CF", "#B4473F", "#1B1B1B", "#7A7A7A"
FONT = "font-family=\"Tajawal\""


def _pt(cx, cy, r, deg):
    a = math.radians(deg)
    return cx + r * math.cos(a), cy + r * math.sin(a)


def _sector(cx, cy, r1, r2, a1, a2):
    (x1, y1), (x2, y2) = _pt(cx, cy, r2, a1), _pt(cx, cy, r2, a2)
    (x3, y3), (x4, y4) = _pt(cx, cy, r1, a2), _pt(cx, cy, r1, a1)
    return (f"M{x1:.1f},{y1:.1f} A{r2},{r2} 0 0 1 {x2:.1f},{y2:.1f} "
            f"L{x3:.1f},{y3:.1f} A{r1},{r1} 0 0 0 {x4:.1f},{y4:.1f} Z")


def _arc(cx, cy, r, a1, a2):
    (x1, y1), (x2, y2) = _pt(cx, cy, r, a1), _pt(cx, cy, r, a2)
    large = 1 if (a2 - a1) % 360 > 180 else 0
    return f"M{x1:.1f},{y1:.1f} A{r},{r} 0 {large} 1 {x2:.1f},{y2:.1f}"


MONTHS = ["المحرم", "صفر", "ربيع|الأول", "ربيع|الآخر", "جمادى|الأولى", "جمادى|الآخرة",
          "رجب", "شعبان", "رمضان", "شوال", "ذو|القعدة", "ذو الحجة|"]
SACRED = {0, 10, 11}
RAJAB = 6


def ring(size=760):
    """The Hijri year as a ring: 3 consecutive sacred months on top, Rajab alone at the bottom."""
    cx, cy, r1, r2 = 380, 392, 150, 272
    out = [f'<svg class="ring" viewBox="0 0 760 790" width="{size}" xmlns="http://www.w3.org/2000/svg">']
    for i, m in enumerate(MONTHS):
        mid = -90 + i * 30
        fill, tc, fw = (BG, MUTED, 500)
        if i in SACRED:
            fill, tc, fw = GOLD, "#fff", 800
        if i == RAJAB:
            fill, tc, fw = RED, "#fff", 900
        out.append(f'<path d="{_sector(cx, cy, r1, r2, mid - 15, mid + 15)}" fill="{fill}" stroke="#fff" stroke-width="6"/>')
        x, y = _pt(cx, cy, (r1 + r2) / 2, mid)
        lines = [s for s in m.split("|") if s]
        fs = 34 if i == RAJAB else (25 if len(lines) == 1 else 23)
        y0 = y - (len(lines) - 1) * fs * 0.55
        for k, ln in enumerate(lines):
            out.append(f'<text x="{x:.1f}" y="{y0 + k * fs * 1.1:.1f}" {FONT} font-size="{fs}" font-weight="{fw}" fill="{tc}" '
                       f'text-anchor="middle" dominant-baseline="central">{ln}</text>')
    # outer brackets
    out.append(f'<path d="{_arc(cx, cy, 300, 195 + 4, 285 - 4)}" fill="none" stroke="{GOLD}" stroke-width="10" stroke-linecap="round"/>')
    out.append(f'<path d="{_arc(cx, cy, 300, 75 + 4, 105 - 4)}" fill="none" stroke="{RED}" stroke-width="10" stroke-linecap="round"/>')
    out.append(f'<text x="{cx - 190}" y="96" {FONT} font-size="36" font-weight="900" fill="{GOLD}" text-anchor="middle">ثلاثة سَرْد</text>')
    out.append(f'<text x="{cx}" y="{cy + 352}" {FONT} font-size="36" font-weight="900" fill="{RED}" text-anchor="middle">وواحد فَرْد</text>')
    # centre
    out.append(f'<circle cx="{cx}" cy="{cy}" r="{r1 - 14}" fill="#fff" stroke="{LINE}" stroke-width="4"/>')
    out.append(f'<text x="{cx}" y="{cy - 30}" {FONT} font-size="92" font-weight="900" fill="{INK}" text-anchor="middle" dominant-baseline="central">12</text>')
    out.append(f'<text x="{cx}" y="{cy + 40}" {FONT} font-size="30" font-weight="800" fill="{GOLD}" text-anchor="middle" dominant-baseline="central">شهرًا · 4 حُرُم</text>')
    out.append("</svg>")
    return "".join(out)


def _star(x, y, r, fill):
    pts = []
    for k in range(10):
        rr = r if k % 2 == 0 else r * 0.42
        px, py = _pt(x, y, rr, -90 + k * 36)
        pts.append(f"{px:.1f},{py:.1f}")
    return f'<polygon points="{" ".join(pts)}" fill="{fill}"/>'


def _lantern(x, y, s, body=GOLD, glow="#FFE7A8"):
    """Hanging lantern; (x,y) = hook point."""
    return (f'<g transform="translate({x},{y}) scale({s})">'
            f'<line x1="0" y1="0" x2="0" y2="60" stroke="{body}" stroke-width="3"/>'
            f'<circle cx="0" cy="66" r="7" fill="none" stroke="{body}" stroke-width="3"/>'
            f'<path d="M-22,96 L0,72 L22,96 Z" fill="{body}"/>'
            f'<rect x="-30" y="96" width="60" height="10" rx="4" fill="{body}"/>'
            f'<path d="M-26,106 L26,106 L34,170 L-34,170 Z" fill="{glow}" stroke="{body}" stroke-width="5" stroke-linejoin="round"/>'
            f'<path d="M0,106 L0,170 M-13,106 L-17,170 M13,106 L17,170" stroke="{body}" stroke-width="3" opacity=".55"/>'
            f'<ellipse cx="0" cy="140" rx="9" ry="14" fill="#fff" opacity=".9"/>'
            f'<rect x="-38" y="170" width="76" height="12" rx="5" fill="{body}"/>'
            f'<path d="M-24,182 L24,182 L0,206 Z" fill="{body}"/>'
            f'</g>')


def scene():
    """Cover scene: crescent, stars, hanging lanterns and a mosque skyline (original line/flat art)."""
    o = ['<svg class="scene" viewBox="0 0 888 400" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg">',
         '<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1F2433"/>'
         '<stop offset="1" stop-color="#3A3A4E"/></linearGradient>'
         '<radialGradient id="halo" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFE7A8" stop-opacity=".55"/>'
         '<stop offset="1" stop-color="#FFE7A8" stop-opacity="0"/></radialGradient>'
         '<clipPath id="card"><rect width="888" height="400" rx="34"/></clipPath>'
         '<mask id="moon"><rect width="888" height="400" fill="#fff"/><circle cx="672" cy="112" r="74" fill="#000"/></mask></defs>',
         '<g clip-path="url(#card)">',
         '<rect width="888" height="400" fill="url(#sky)"/>',
         '<circle cx="640" cy="130" r="180" fill="url(#halo)"/>',
         f'<circle cx="640" cy="130" r="86" fill="#F6D98E" mask="url(#moon)"/>']
    for x, y, r in [(470, 60, 10), (540, 200, 7), (780, 250, 9), (820, 70, 6), (420, 150, 6), (300, 40, 8), (250, 130, 5), (110, 60, 7), (360, 230, 5)]:
        o.append(_star(x, y, r, "#F6D98E"))
    # skyline
    sk = "#14161F"
    o.append(f'<path d="M0,400 L0,330 L70,330 L70,300 Q110,250 150,300 L150,330 L200,330 L200,400 Z" fill="{sk}"/>')
    o.append(f'<rect x="215" y="210" width="26" height="190" fill="{sk}"/><path d="M210,212 L228,168 L246,212 Z" fill="{sk}"/>'
             f'<rect x="209" y="250" width="38" height="8" fill="{sk}"/>')
    o.append(f'<path d="M250,400 L250,300 L300,300 Q300,200 400,190 Q500,200 500,300 L550,300 L550,400 Z" fill="{sk}"/>')
    o.append(f'<path d="M396,190 L400,160 L404,190 Z" fill="{sk}"/><circle cx="400" cy="156" r="6" fill="#F6D98E"/>')
    o.append(f'<rect x="560" y="220" width="26" height="180" fill="{sk}"/><path d="M555,222 L573,178 L591,222 Z" fill="{sk}"/>'
             f'<rect x="554" y="262" width="38" height="8" fill="{sk}"/>')
    o.append(f'<path d="M600,400 L600,340 L660,340 Q700,295 740,340 L888,340 L888,400 Z" fill="{sk}"/>')
    for x in (330, 370, 430, 470):
        o.append(f'<path d="M{x - 10},330 L{x - 10},310 Q{x},295 {x + 10},310 L{x + 10},330 Z" fill="#F6D98E" opacity=".85"/>')
    o.append(_lantern(70, 0, 0.9) + _lantern(150, 0, 0.62) + _lantern(820, 0, 0.7))
    o.append('</g></svg>')
    return "".join(o)


def scale():
    """Balance: in the sacred months the sin weighs more AND the reward weighs more."""
    return f'''<svg class="scale" viewBox="0 0 640 300" xmlns="http://www.w3.org/2000/svg">
<rect x="306" y="60" width="28" height="200" rx="10" fill="{GOLD}"/>
<rect x="240" y="252" width="160" height="22" rx="11" fill="{GOLD}"/>
<circle cx="320" cy="52" r="22" fill="{GOLD}"/>
<rect x="90" y="62" width="460" height="14" rx="7" fill="{GOLD}"/>
<path d="M120,76 L60,190 M120,76 L180,190" stroke="{GOLD}" stroke-width="4"/>
<path d="M520,76 L460,190 M520,76 L580,190" stroke="{GOLD}" stroke-width="4"/>
<path d="M40,190 L200,190 Q190,250 120,250 Q50,250 40,190 Z" fill="#FDF2F0" stroke="{RED}" stroke-width="5"/>
<path d="M440,190 L600,190 Q590,250 520,250 Q450,250 440,190 Z" fill="#EEF7F0" stroke="#2F7D4F" stroke-width="5"/>
<text x="120" y="292" {FONT} font-size="30" font-weight="900" fill="{RED}" text-anchor="middle">الذنب أعظم</text>
<text x="520" y="292" {FONT} font-size="30" font-weight="900" fill="#2F7D4F" text-anchor="middle">الأجر أعظم</text>
</svg>'''


def kaaba(w=150):
    return f'''<svg class="kaaba" width="{w}" viewBox="0 0 160 150" xmlns="http://www.w3.org/2000/svg">
<path d="M20,40 L80,18 L140,40 L140,120 L80,142 L20,120 Z" fill="{INK}"/>
<path d="M80,62 L80,142" stroke="#3a3a3a" stroke-width="2"/>
<path d="M20,40 L80,62 L140,40" fill="none" stroke="#3a3a3a" stroke-width="2"/>
<path d="M20,58 L80,80 L140,58 L140,70 L80,92 L20,70 Z" fill="{GOLD}"/>
<rect x="92" y="98" width="20" height="30" rx="3" fill="{GOLD}" transform="skewY(-20)"/>
</svg>'''


def lantern_icon(w=120):
    return f'<svg class="lantern" width="{w}" viewBox="-50 -4 100 214" xmlns="http://www.w3.org/2000/svg">{_lantern(0, 0, 1)}</svg>'


def route():
    """Rajab card art: a long dotted road from the far end of Arabia to the Kaaba."""
    return f'''<svg class="route" viewBox="0 0 330 170" xmlns="http://www.w3.org/2000/svg">
<path d="M20,150 C90,150 70,60 160,80 S250,40 268,60" fill="none" stroke="{RED}" stroke-width="5" stroke-dasharray="4 12" stroke-linecap="round"/>
<circle cx="20" cy="150" r="10" fill="{RED}"/>
<g transform="translate(240,10) scale(.5)"><path d="M20,40 L80,18 L140,40 L140,120 L80,142 L20,120 Z" fill="{INK}"/>
<path d="M20,58 L80,80 L140,58 L140,70 L80,92 L20,70 Z" fill="{GOLD}"/></g>
{_star(120, 40, 9, GOLD)}{_star(60, 70, 6, GOLD)}
</svg>'''


def crescent_badge(w=150):
    """Gold crescent + star medallion."""
    return (f'<svg class="badge" width="{w}" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">'
            f'<defs><mask id="cb"><rect width="200" height="200" fill="#fff"/><circle cx="122" cy="82" r="58" fill="#000"/></mask></defs>'
            f'<circle cx="100" cy="100" r="96" fill="{BG}" stroke="{GOLD}" stroke-width="6"/>'
            f'<circle cx="100" cy="100" r="80" fill="none" stroke="{SOFT}" stroke-width="4" stroke-dasharray="2 10" stroke-linecap="round"/>'
            f'<circle cx="94" cy="104" r="62" fill="{GOLD}" mask="url(#cb)"/>'
            f'{_star(138, 112, 20, GOLD)}</svg>')
