"""Little animated travel scenes: a Deafa coach on the road, or a plane above the clouds.
The one that shows follows the visitor's choice (coach or air), so the page talks about the trip they picked."""

NAVY, CLAY, PAPER, INK = "#1d3557", "#c8693f", "#f4f1ea", "#121417"


def _skyline(dx):
    # low, simple towers that loop behind the coach
    xs = [(10, 34, 70), (50, 22, 46), (78, 30, 96), (116, 18, 58), (140, 40, 120), (186, 24, 64),
          (216, 30, 84), (252, 16, 150), (274, 34, 72), (314, 26, 52), (346, 38, 104), (392, 22, 66),
          (420, 30, 88), (458, 20, 128), (484, 36, 60), (526, 28, 80)]
    out = "".join(f'<rect x="{x + dx}" y="{180 - h}" width="{w}" height="{h}" rx="2"/>' for x, w, h in xs)
    # a thin spire, the city's tallest tower
    out += f'<path d="M{262 + dx} 30 L{266 + dx} 180 H{258 + dx} Z"/>'
    return out


def coach_svg(label):
    dashes = "".join(f'<rect x="{x}" y="212" width="34" height="4" rx="2"/>' for x in range(0, 1120, 70))
    windows = "".join(f'<rect x="{x}" y="112" width="30" height="26" rx="4"/>' for x in range(170, 380, 36))
    return f"""<svg class="veh veh--bus" viewBox="0 0 560 250" role="img" aria-label="{label}">
  <g class="v-sky" fill="#2a3a55" opacity=".55">{_skyline(0)}{_skyline(560)}</g>
  <rect x="0" y="180" width="560" height="70" fill="#1d2024"/>
  <rect x="0" y="196" width="560" height="38" fill="#2a2e34"/>
  <g class="v-dash" fill="{PAPER}" opacity=".5">{dashes}</g>
  <g class="v-bus">
    <ellipse cx="282" cy="200" rx="150" ry="7" fill="#000" opacity=".35"/>
    <path d="M140 98 Q140 88 152 88 H398 Q420 88 426 104 L436 150 Q438 176 420 178 H150 Q140 178 140 168 Z" fill="{PAPER}"/>
    <path d="M140 150 H437 V158 H140 Z" fill="{NAVY}"/>
    <path d="M140 160 H436 V164 H140 Z" fill="{CLAY}"/>
    <g fill="#1b2540">{windows}</g>
    <path d="M396 108 H418 L428 146 H396 Z" fill="#1b2540"/>
    <rect x="150" y="112" width="14" height="40" rx="3" fill="#1b2540"/>
    <rect x="422" y="160" width="12" height="6" rx="2" fill="#ffe3a0" class="v-light"/>
    <text x="250" y="104" font-size="11" font-weight="600" letter-spacing="2" fill="{NAVY}" font-family="Instrument Sans, sans-serif">DEAFA</text>
    <g class="v-wheel" style="transform-origin:196px 178px"><circle cx="196" cy="178" r="17" fill="#15171a"/><circle cx="196" cy="178" r="7" fill="#9aa0a8"/><rect x="194.5" y="163" width="3" height="30" fill="#4a4f57"/></g>
    <g class="v-wheel" style="transform-origin:378px 178px"><circle cx="378" cy="178" r="17" fill="#15171a"/><circle cx="378" cy="178" r="7" fill="#9aa0a8"/><rect x="376.5" y="163" width="3" height="30" fill="#4a4f57"/></g>
  </g>
</svg>"""


def _cloud(x, y, s, o):
    return (f'<g transform="translate({x} {y}) scale({s})" opacity="{o}"><ellipse cx="0" cy="0" rx="46" ry="14"/>'
            f'<ellipse cx="-18" cy="-8" rx="22" ry="14"/><ellipse cx="14" cy="-12" rx="26" ry="18"/></g>')


def plane_svg(label):
    clouds = "".join(_cloud(x, y, s, o) for x, y, s, o in
                     [(60, 200, 1.2, .55), (220, 218, 1.6, .5), (400, 196, 1.1, .55), (520, 222, 1.4, .5),
                      (130, 70, .7, .3), (330, 52, .6, .25), (470, 86, .8, .3)])
    return f"""<svg class="veh veh--air" viewBox="0 0 560 250" role="img" aria-label="{label}">
  <defs><linearGradient id="v-trail" x1="1" x2="0"><stop offset="0" stop-color="{PAPER}" stop-opacity=".55"/><stop offset="1" stop-color="{PAPER}" stop-opacity="0"/></linearGradient></defs>
  <g class="v-cloud" fill="#eef3f8">{clouds}<g transform="translate(560 0)">{clouds}</g></g>
  <g class="v-plane">
    <rect x="40" y="129" width="210" height="4" rx="2" fill="url(#v-trail)"/>
    <path d="M232 130 Q232 116 252 114 H420 Q446 114 462 124 Q470 130 462 136 Q446 146 420 146 H252 Q232 144 232 130 Z" fill="{PAPER}"/>
    <path d="M246 114 L226 72 H246 L284 114 Z" fill="{NAVY}"/>
    <path d="M232 132 H462" stroke="{CLAY}" stroke-width="3"/>
    <path d="M300 140 L262 184 H284 L352 140 Z" fill="#d9d1c2"/>
    <path d="M330 124 L310 96 H322 L360 124 Z" fill="#cfc6b5" opacity=".8"/>
    <path d="M438 120 Q450 121 456 127 H440 Z" fill="#1b2540"/>
    <g fill="#1b2540">{''.join(f'<circle cx="{x}" cy="124" r="2.6"/>' for x in range(268, 430, 12))}</g>
    <rect x="318" y="146" width="30" height="10" rx="5" fill="#9aa0a8"/>
  </g>
</svg>"""


def vignette(t):
    """Shown under the 'This week' heading. Its own switch mirrors the one in the first screen."""
    return f"""<div class="veh-box" data-veh>
  <div class="veh-stage">{coach_svg(t['veh_bus'])}{plane_svg(t['veh_air'])}</div>
  <div class="veh-foot">
    <div class="veh-mode" role="group" aria-label="{t['pick_label']}"><button type="button" data-mode="bus" aria-pressed="true">{t['by_coach']}</button><button type="button" data-mode="air" aria-pressed="false">{t['by_air']}</button></div>
    <p class="veh-cap"><span class="veh-cap-bus">{t['veh_bus_cap']}</span><span class="veh-cap-air">{t['veh_air_cap']}</span></p>
  </div>
</div>"""
