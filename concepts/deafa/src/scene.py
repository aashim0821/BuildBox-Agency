"""The coach-window journey: a hand-built SVG panorama, Dubai to Makkah.

Three parallax layers slide past a fixed 1600x1000 window. JS moves each
layer by -p * (length - 1600), so at stop k (p = k/4) a layer shows the
window [k/4 * (length - 1600), + 1600]. Content is placed per stop:

  near  (8000): stops at x = 0, 1600, 3200, 4800, 6400
  mid   (5600): stops at x = 0, 1000, 2000, 3000, 4000
  far   (3200): stops at x = 0,  400,  800, 1200, 1600

Silhouettes only. No Kaaba, no people's faces, nothing sacred drawn in detail.
"""
import random

R = random.Random(7)
H = 660  # horizon of the mid layer


def pts(p):
    return " ".join(f"{x:.0f},{y:.0f}" for x, y in p)


def burj(c):
    steps = [(660, 52), (560, 44), (470, 36), (390, 28), (320, 20), (262, 13), (215, 7), (150, 3), (100, 1.2)]
    left = [(c - w, y) for y, w in steps]
    right = [(c + w, y) for y, w in reversed(steps)]
    return f'<polygon points="{pts(left + right)}"/>'


def tower(x, w, top, cap=None):
    s = f'<rect x="{x}" y="{top}" width="{w}" height="{H - top + 2}"/>'
    if cap == "spire":
        s += f'<polygon points="{pts([(x + w / 2 - 3, top), (x + w / 2, top - 40), (x + w / 2 + 3, top)])}"/>'
    elif cap == "slant":
        s += f'<polygon points="{pts([(x, top), (x + w, top - 26), (x + w, top)])}"/>'
    return s


def dubai():
    out = []
    x = 40
    while x < 1500:
        w = R.randint(38, 74)
        if 1030 < x < 1170:
            x = 1170
            continue
        top = R.randint(330, 560)
        out.append(tower(x, w, top, R.choice([None, None, "spire", "slant"])))
        x += w + R.randint(6, 22)
    out.append(burj(1100))
    return "".join(out)


def dubai_windows():
    out = []
    for _ in range(60):
        x = R.randint(60, 1480)
        y = R.randint(420, 640)
        if 1040 < x < 1160:
            continue
        out.append(f'<rect x="{x}" y="{y}" width="4" height="6"/>')
    return "".join(out)


def mountains(x0, x1, base, lo, hi, n, seed):
    r = random.Random(seed)
    p = [(x0, base)]
    step = (x1 - x0) / n
    for i in range(n + 1):
        y = r.uniform(lo, hi) if 0 < i < n else base - 30
        p.append((x0 + i * step + (r.uniform(-step * .3, step * .3) if 0 < i < n else 0), y))
    p.append((x1, base))
    return f'<polygon points="{pts(p)}"/>'


def dunes(x0, x1, base, amp, seed, n=6):
    r = random.Random(seed)
    d = f"M{x0},{base + 400} L{x0},{base}"
    step = (x1 - x0) / n
    for i in range(n):
        cx = x0 + i * step + step / 2
        d += f" Q{cx:.0f},{base - r.uniform(amp * .5, amp):.0f} {x0 + (i + 1) * step:.0f},{base}"
    d += f" L{x1},{base + 400} Z"
    return f'<path d="{d}"/>'


def border(x):
    # a long low customs canopy with arches, lamp masts and plain flags
    s = f'<rect x="{x}" y="560" width="720" height="100" rx="4"/>'
    s += f'<rect x="{x - 20}" y="540" width="760" height="26" rx="6"/>'
    for i in range(9):
        ax = x + 30 + i * 76
        s += f'<path d="M{ax},660 v-56 a26,26 0 0 1 52,0 v56 z" fill="#f4e2c4" opacity=".55"/>'
    for i, fx in enumerate([x - 90, x + 800]):
        s += f'<rect x="{fx}" y="420" width="5" height="240"/>'
        s += f'<path d="M{fx + 5},424 h70 v42 h-70 z" fill="{"#b04a2a" if i else "#2d5a43"}"/>'
    return s


def mosque(x):
    s = f'<rect x="{x}" y="600" width="180" height="60"/>'
    s += f'<path d="M{x + 40},600 a50,50 0 0 1 100,0 z"/>'
    s += f'<rect x="{x + 210}" y="470" width="18" height="190"/>'
    s += f'<path d="M{x + 206},470 h26 l-13,-40 z"/>'
    s += f'<rect x="{x + 204}" y="520" width="30" height="8"/>'
    return s


def clock_tower(c):
    s = f'<rect x="{c - 280}" y="600" width="560" height="70"/>'
    for dx, top in [(-210, 470), (-130, 420), (130, 420), (210, 470)]:
        s += f'<rect x="{c + dx - 32}" y="{top}" width="64" height="{670 - top}"/>'
    s += f'<rect x="{c - 52}" y="300" width="104" height="370"/>'
    s += f'<rect x="{c - 62}" y="216" width="124" height="92" rx="3"/>'
    s += f'<polygon points="{pts([(c - 44, 216), (c - 12, 150), (c + 12, 150), (c + 44, 216)])}"/>'
    s += f'<rect x="{c - 2.5}" y="96" width="5" height="58"/>'
    return s


def clock_glow(c):
    return (f'<circle cx="{c}" cy="262" r="34" fill="#f6e7b8"/>'
            f'<circle cx="{c}" cy="262" r="34" fill="none" stroke="#9fdcb5" stroke-width="4" opacity=".7"/>'
            f'<polygon points="{pts([(c - 44, 216), (c - 12, 150), (c + 12, 150), (c + 44, 216)])}" fill="#7fd3a0" opacity=".35"/>'
            f'<path d="M{c - 9},84 a12,12 0 1 0 17,-5 a9.5,9.5 0 1 1 -17,5z" fill="#f6e7b8"/>')


def makkah_lights(c):
    r = random.Random(3)
    out = []
    for _ in range(120):
        x = r.randint(c - 640, c + 640)
        y = r.randint(480, 650)
        if abs(x - c) < 70 and y < 600:
            continue
        out.append(f'<rect x="{x}" y="{y}" width="4" height="5"/>')
    return "".join(out)


def sign(x, en, ar, km=None):
    s = f'<g class="sign"><rect x="{x + 70}" y="760" width="8" height="140" fill="#5c5f63"/><rect x="{x + 210}" y="760" width="8" height="140" fill="#5c5f63"/>'
    s += f'<rect x="{x}" y="660" width="290" height="120" rx="8" fill="#1f6b4a" stroke="#f4f1ea" stroke-width="4"/>'
    s += f'<text x="{x + 145}" y="708" text-anchor="middle" font-size="34" fill="#f4f1ea" font-family="Plex Arabic, sans-serif">{ar}</text>'
    s += f'<text x="{x + 145}" y="752" text-anchor="middle" font-size="28" fill="#f4f1ea" font-family="Instrument Sans, sans-serif" font-weight="600">{en}{"  " + km if km else ""}</text></g>'
    return s


def lamp(x):
    return f'<rect x="{x}" y="700" width="6" height="200" fill="#4b4e53"/><rect x="{x}" y="700" width="46" height="6" fill="#4b4e53"/>'


def lamp_glow(x):
    return f'<circle cx="{x + 44}" cy="712" r="7" fill="#ffe3a3"/><circle cx="{x + 44}" cy="712" r="22" fill="#ffe3a3" opacity=".25"/>'


def ghaf(x):
    return (f'<rect x="{x - 4}" y="780" width="8" height="90" fill="#6b4b2f"/>'
            f'<ellipse cx="{x}" cy="770" rx="70" ry="38" fill="#7c8a55"/><ellipse cx="{x - 30}" cy="790" rx="40" ry="22" fill="#6d7b49"/>')


def coach_side(x, y):
    """A clean Deafa coach, side on, driving right. (x, y) is where the rear wheel touches the road."""
    win = "".join(f'<rect x="{wx}" y="22" width="4" height="50" fill="#f7f4ee"/>' for wx in range(62, 320, 52))
    def wheel(cx):
        return (f'<circle cx="{cx}" cy="118" r="27" fill="#2a2c30"/>'
                f'<g class="j-wheel" data-c="{cx} 118"><circle cx="{cx}" cy="118" r="21" fill="#17191c"/>'
                f'<circle cx="{cx}" cy="118" r="10" fill="#b8bdc4"/>'
                f'<rect x="{cx - 1.5}" y="99" width="3" height="38" fill="#6d727a"/><rect x="{cx - 19}" y="116.5" width="38" height="3" fill="#6d727a"/></g>')
    return f'''<g class="jv jv-bus" transform="translate({x - 80} {y - 140})"><g class="jv-bob">
  <ellipse cx="190" cy="140" rx="200" ry="9" fill="#000" opacity=".28"/>
  <path d="M0 22 Q0 0 22 0 H338 Q366 0 376 24 L388 98 Q390 120 368 120 H14 Q0 120 0 106 Z" fill="#f7f4ee"/>
  <path d="M16 18 H334 Q350 18 355 32 L362 74 H16 Z" fill="#1b2540"/>{win}
  <path d="M352 34 L360 74 H344 V34 Z" fill="#2d3d5c"/>
  <rect x="306" y="78" width="30" height="40" rx="3" fill="none" stroke="#d9d1c2" stroke-width="2"/>
  <rect x="0" y="80" width="389" height="5" fill="#c8693f"/>
  <path d="M0 88 H389 L390 104 Q390 120 368 120 H14 Q0 120 0 106 Z" fill="#1d3557"/>
  <text x="150" y="108" font-size="13" font-weight="600" letter-spacing="4" fill="#f4f1ea" font-family="Instrument Sans, sans-serif">DEAFA</text>
  <rect x="378" y="88" width="10" height="9" rx="2" fill="#ffe3a0"/>
  <rect x="0" y="84" width="5" height="16" rx="1" fill="#b4412a"/>
  <path d="M372 26 L392 30 L392 40 L384 40 Z" fill="#17191c"/>
  {wheel(80)}{wheel(304)}
</g></g>'''


def headlight(x, y):
    return (f'<g class="jv jv-bus"><g class="glow" opacity="0"><path d="M{x + 386} {y - 44} L{x + 700} {y - 84} L{x + 700} {y + 4} Z" fill="#ffe7b0" opacity=".35"/>'
            f'<circle cx="{x + 386}" cy="{y - 44}" r="14" fill="#fff1c9" opacity=".9"/></g></g>')


def plane_side(x, y):
    return f'''<g class="jv jv-air" transform="translate({x} {y})"><g class="jv-float">
  <defs><linearGradient id="jtrail" x1="1" x2="0"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
  <rect x="-520" y="54" width="560" height="6" rx="3" fill="url(#jtrail)"/>
  <rect x="-470" y="70" width="520" height="4" rx="2" fill="url(#jtrail)" opacity=".6"/>
  <path d="M0 58 Q0 38 28 36 H260 Q296 36 318 50 Q330 58 318 66 Q296 80 260 80 H28 Q0 78 0 58 Z" fill="#f7f4ee"/>
  <path d="M18 36 L-8 -24 H20 L70 36 Z" fill="#1d3557"/>
  <path d="M0 60 H330" stroke="#c8693f" stroke-width="4"/>
  <path d="M96 72 L44 136 H76 L168 72 Z" fill="#d9d1c2"/>
  <path d="M130 48 L100 8 H118 L174 48 Z" fill="#cfc6b5"/>
  <path d="M286 44 Q304 46 312 54 H290 Z" fill="#1b2540"/>
  <g fill="#1b2540">{"".join(f'<circle cx="{cx}" cy="50" r="3.4"/>' for cx in range(48, 270, 16))}</g>
  <rect x="120" y="80" width="44" height="14" rx="7" fill="#9aa0a8"/>
  <text x="200" y="74" font-size="11" font-weight="600" letter-spacing="3" fill="#1d3557" font-family="Instrument Sans, sans-serif">DEAFA</text>
</g></g>'''


def scene():
    far = [
        # hazy Dubai far skyline, low ridge, far Hejaz range
        '<g fill="#c9b9a6" opacity=".55">' + "".join(tower(30 + i * 52, 40, 540 + (i * 37) % 90) for i in range(14)) + '</g>',
        '<g fill="#d8b98f" opacity=".6">' + mountains(700, 1500, 700, 600, 640, 6, 1) + '</g>',
        '<g fill="#9c8574" opacity=".6">' + mountains(1100, 3200, 700, 430, 560, 16, 2) + '</g>',
    ]
    mid = [
        '<rect x="0" y="652" width="5600" height="348" fill="#e2b77f"/>',
        '<g fill="#8c7c6f">' + dubai() + '</g>',
        '<g fill="#e2b77f">' + dunes(1300, 2900, 662, 90, 5, 6) + '</g>',
        '<g fill="#7d6e64">' + border(2300) + '</g>',
        '<g fill="#8a6c5a">' + mountains(2900, 4500, 700, 470, 590, 14, 8) + '</g>',
        '<g fill="#6e5547">' + mountains(3050, 4450, 700, 500, 610, 9, 9) + '</g>',
        '<g fill="#4f3f37">' + mosque(3640) + '</g>',
        '<g fill="#5b4a44">' + mountains(4050, 5600, 700, 360, 520, 10, 11) + '</g>',
        '<g fill="#3e3a44"><g transform="translate(4800 670) scale(.56) translate(-4800 -670)">' + clock_tower(4800) + '</g>' + "".join(tower(4300 + i * 70, 52, 470 + (i * 53) % 120) for i in range(6)) + "".join(tower(5000 + i * 70, 52, 480 + (i * 41) % 110) for i in range(7)) + '</g>',
    ]
    near = [
        '<g fill="#e7c48f">' + dunes(0, 8000, 870, 70, 21, 22) + '</g>',
        '<rect x="0" y="880" width="8000" height="120" fill="#3b3d41"/>',
        '<line x1="0" y1="940" x2="8000" y2="940" stroke="#f4f1ea" stroke-width="6" stroke-dasharray="70 70"/>',
        '<rect x="0" y="876" width="8000" height="8" fill="#9a9690"/>',
        "".join(lamp(x) for x in range(120, 1700, 420)),
        ghaf(2050), ghaf(2900),
        sign(2350, "Al Ghuwaifat", "الغويفات"),
        "".join(lamp(x) for x in range(3500, 4300, 400)),
        sign(5200, "Qarn al-Manazil", "قرن المنازل"),
        sign(6150, "Makkah", "مكة المكرمة"),
        "".join(lamp(x) for x in range(6500, 8000, 380)),
    ]
    glow_mid = ('<g fill="#ffe3a3" opacity=".9">' + dubai_windows() + '</g>'
                '<g fill="#ffe7ad">' + makkah_lights(4800) + '</g>' + '<g transform="translate(4800 670) scale(.56) translate(-4800 -670)">' + clock_glow(4800) + '</g>')
    glow_near = "".join(lamp_glow(x) for x in list(range(120, 1700, 420)) + list(range(3500, 4300, 400)) + list(range(6500, 8000, 380)))
    stars = "".join(f'<circle cx="{R.randint(0, 1600)}" cy="{R.randint(20, 420)}" r="{R.choice([1, 1.4, 2])}"/>' for _ in range(90))

    return f'''<svg class="world" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
<defs><linearGradient id="skyg" x1="0" y1="0" x2="0" y2="1"><stop id="sk0" offset="0" stop-color="#9fb7c9"/><stop id="sk1" offset=".55" stop-color="#f2c9a0"/><stop id="sk2" offset="1" stop-color="#f7e3c4"/></linearGradient>
<radialGradient id="sung"><stop offset="0" stop-color="#fff4dc"/><stop offset=".45" stop-color="#ffd9a0"/><stop offset="1" stop-color="#ffd9a0" stop-opacity="0"/></radialGradient></defs>
<rect width="1600" height="1000" fill="url(#skyg)"/>
<g id="stars" fill="#fff" opacity="0">{stars}</g>
<g id="sun"><circle cx="0" cy="0" r="170" fill="url(#sung)"/><circle cx="0" cy="0" r="58" fill="#fff1d6"/></g>
<g id="moon" opacity="0"><path d="M1240,150 a46,46 0 1 0 40,70 a38,38 0 1 1 -40,-70z" fill="#f6eccf"/></g>
<g class="L" data-len="3200" data-k=".6">{"".join(far)}</g>
<g class="L" data-len="5600">{"".join(mid)}</g>
<g class="L" data-len="8000">{"".join(near)}</g>
{plane_side(700, 300)}
{coach_side(680, 932)}
<rect id="dim" width="1600" height="1000" fill="#0d1424" opacity="0"/>
{headlight(600, 932)}
<g class="L glow" data-len="5600" opacity="0">{glow_mid}</g>
<g class="L glow" data-len="8000" opacity="0">{glow_near}</g>
</svg>'''


if __name__ == "__main__":
    print(len(scene()))
