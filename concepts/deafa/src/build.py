"""Build the BUILDBOX concept for Deafa into ../site.

    python3 concepts/deafa/src/build.py

Pages: site/index.html (EN), site/ar/index.html (AR, RTL),
site/packages/{bronze-bus,silver-bus,air}.html (EN).
"""
import calendar
import datetime as dt
import html
import pathlib
from urllib.parse import quote

from data import AR, EN, PACKAGES, FROM_BUS, FROM_AIR, TIER_ORDER, ROOMS, TEL, TEL_SHOWN, TODAY, WA, aed, departures
from scene import scene
import x3d
import vehicles

SITE = pathlib.Path(__file__).resolve().parent.parent / "site"
AR_DAYS = ["الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت", "الأحد"]
AR_MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"]


def wa(text):
    return f"https://wa.me/{WA}?text={quote(text)}"


def dfmt(d, t, style="short"):
    if t["lang"] == "ar":
        if style == "short":
            return f"{AR_DAYS[d.weekday()]} {d.day} {AR_MONTHS[d.month - 1]}"
        return f"{AR_DAYS[d.weekday()]} {d.day} {AR_MONTHS[d.month - 1]} {d.year}"
    return d.strftime("%a %-d %b") if style == "short" else d.strftime("%A %-d %B %Y")


ICONS = """<svg width="0" height="0" style="position:absolute" aria-hidden="true">
<symbol id="i-wa" viewBox="0 0 24 24"><path fill="currentColor" d="M12.04 2a9.9 9.9 0 0 0-8.5 15l-1.4 5 5.2-1.4A9.9 9.9 0 1 0 12.04 2Zm0 18.1a8.2 8.2 0 0 1-4.2-1.15l-.3-.18-3.1.82.83-3-.2-.31a8.2 8.2 0 1 1 6.97 3.82Zm4.5-6.14c-.25-.12-1.46-.72-1.69-.8-.23-.08-.39-.12-.55.12-.16.25-.63.8-.78.96-.14.16-.29.18-.53.06a6.7 6.7 0 0 1-3.34-2.92c-.25-.43.25-.4.72-1.34.08-.16.04-.3-.02-.42l-.75-1.82c-.2-.48-.4-.41-.55-.42h-.47a.9.9 0 0 0-.65.3 2.73 2.73 0 0 0-.85 2.03 4.74 4.74 0 0 0 1 2.52 10.86 10.86 0 0 0 4.16 3.67c1.55.67 2.16.73 2.93.61.47-.07 1.46-.6 1.67-1.17.2-.58.2-1.07.14-1.17-.06-.1-.22-.16-.47-.28Z"/></symbol>
<symbol id="i-call" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="M5 3h3l2 5-2.5 1.5a11 11 0 0 0 7 7L16 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2Z"/></symbol>
<symbol id="i-arrow" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="M5 12h14m-6-6 6 6-6 6"/></symbol>
<symbol id="i-bus" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><rect x="4" y="3.5" width="16" height="14" rx="3"/><path d="M4 11h16M8 21v-3.5M16 21v-3.5"/></g><circle cx="8" cy="14.5" r="1" fill="currentColor"/><circle cx="16" cy="14.5" r="1" fill="currentColor"/></symbol>
<symbol id="i-plane" viewBox="0 0 24 24"><path fill="currentColor" d="M21 15.5v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V8.5l-8 5v2l8-2.5V18l-2 1.5V21l3.5-1 3.5 1v-1.5L13 18v-5z" transform="rotate(90 12 12)"/></symbol>
<symbol id="i-globe" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="1.6" d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 0c2.5 2.6 3.7 5.6 3.7 9s-1.2 6.4-3.7 9m0-18C9.5 5.6 8.3 8.6 8.3 12s1.2 6.4 3.7 9M3.5 9h17M3.5 15h17"/></symbol>
<symbol id="i-star" viewBox="0 0 24 24"><path fill="currentColor" d="M12 2c.6 4.6 2.3 7.4 7.5 8-5.2.6-6.9 3.4-7.5 8-.6-4.6-2.3-7.4-7.5-8 5.2-.6 6.9-3.4 7.5-8Z"/></symbol>
</svg>"""


def btn_wa(t, text, msg, cls="btn btn--wa", extra=""):
    return f'<a class="{cls}" href="{wa(msg)}" {extra}><svg aria-hidden="true"><use href="#i-wa"/></svg><span>{text}</span></a>'


def btn_call(t, text, cls="btn btn--ghost"):
    return f'<a class="{cls}" href="tel:{TEL}"><svg aria-hidden="true"><use href="#i-call"/></svg><span>{text}</span></a>'


import hashlib
# cache-busting stamp: changes whenever the scripts change, so browsers never mix old and new files
VER = hashlib.md5(b"".join((SITE / "assets" / f).read_bytes() for f in ("app.js", "world3d.js"))).hexdigest()[:8]


def css(root):
    """The stylesheet, inlined: one request fewer before first paint."""
    import re
    c = (SITE / "assets" / "styles.css").read_text()
    c = re.sub(r"/\*.*?\*/", "", c, flags=re.S)
    c = re.sub(r"\s+", " ", c)
    c = re.sub(r"\s*([{};,>])\s*", r"\1", c).replace(";}", "}")
    return c.replace("../fonts/", f"{root}fonts/")


def head(t, root, title=None, desc=None, extra_preload=""):
    ar_font = "".join(f'<link rel="preload" href="{root}fonts/{f}.woff2" as="font" type="font/woff2" crossorigin>'
                      for f in ("amiri-arabic-400-normal", "ibm-plex-sans-arabic-arabic-400-normal", "ibm-plex-sans-arabic-arabic-600-normal")) if t["lang"] == "ar" else ""
    return f"""<!doctype html>
<html lang="{t['lang']}" dir="{t['dir']}" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{title or t['title']}</title>
<meta name="description" content="{html.escape(desc or t['desc'])}">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#f4f1ea">
<link rel="preload" href="{root}fonts/instrument-serif-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="{root}fonts/instrument-sans-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
{ar_font}{extra_preload}
<style>{css(root)}</style>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%2317191c'/%3E%3Ctext x='16' y='23' font-size='20' text-anchor='middle' fill='%23f4f1ea' font-family='Georgia'%3ED%3C/text%3E%3C/svg%3E">
<script>document.documentElement.classList.remove('no-js');document.documentElement.classList.add('js')</script>
</head>
<body>
{ICONS}
<a class="skip" href="#main">{t['skip']}</a>
<div class="concept" role="note">{t['ribbon']}</div>
<div class="i18n-note" role="status" dir="{t['dir']}">{t['i18n_note']}</div>"""


def header(t, root, home):
    h = "" if home else root
    langs = [("en", "English", "EN", f"{root}"), ("ar", "العربية", "AR", f"{root}ar/"),
             ("ur", "اردو", "UR", None), ("ml", "മലയാളം", "ML", None), ("ta", "தமிழ்", "TA", None)]
    items = ""
    for code, name, short, href in langs:
        cur = 'aria-current="true"' if code == t["lang"] else ""
        rtl = ' dir="rtl"' if code in ("ar", "ur") else ""
        if href:
            items += f'<li><a lang="{code}"{rtl} href="{href}" {cur}>{name} <span>{short}</span></a></li>'
        else:
            items += f'<li><button type="button" lang="{code}"{rtl} data-stub="{code}">{name} <span>{short} · hero only</span></button></li>'
    cur_name = "English" if t["lang"] == "en" else "العربية"
    return f"""<header class="hdr">
  <div class="wrap">
    <a class="logo" href="{root if not home else './'}" aria-label="Deafa International, home"><img src="{root}img/logo-navy-640.webp" width="640" height="129" alt="Deafa International"></a>
    <nav class="nav" aria-label="Main">
      <a href="{h}#packages">{t['nav_pk']}</a><a href="{h}#dates">{t['nav_dt']}</a><a href="{h}#included">{t['nav_inc']}</a><a href="{h}#how">{t['nav_how']}</a><a href="{h}#faq">{t['nav_faq']}</a>
    </nav>
    <div class="hdr-actions">
      <div class="lang"><button type="button" aria-haspopup="true" aria-expanded="false"><svg aria-hidden="true"><use href="#i-globe"/></svg><span class="sr-only">{t['lang_label']}: </span><span>{cur_name}</span></button><ul>{items}</ul></div>
      {btn_wa(t, t['wa'], 'Assalamu alaikum. I would like help choosing an Umrah package.', 'btn btn--wa btn--sm hdr-wa')}
    </div>
  </div>
</header>"""


# ---------------------------------------------------------------- home sections
def hero(t, root):
    nxt = departures(1)[0][0]
    back = nxt + dt.timedelta(days=10)
    nxt_air = next(d for d, m in departures(4) if m == "air")
    stops = "".join(
        f'<li class="stop" data-i="{i}"><span class="stop-n">0{i + 1}</span><p class="stop-t">{a}</p><h2 class="stop-h">{b}</h2><p>{c}</p></li>'
        for i, (a, b, c) in enumerate(t["stops"]))
    rail = "".join(f'<li><button type="button" data-go="{i}" aria-label="{s[1]}"><i></i><span>{s[1]}</span></button></li>' for i, s in enumerate(t["stops"]))
    msg = f"Assalamu alaikum. I would like to reserve seats on the Umrah coach leaving {nxt.strftime('%A %-d %B')}."
    return f"""<section class="journey" aria-labelledby="h-journey">
  <div class="stage">
    <div class="window">
      {scene()}
      <div class="grain" aria-hidden="true"></div>
      <div class="hero-copy hero-copy--journey">
        <p class="eyebrow"><span class="nl-bus">{t['j_k']}</span><span class="nl-air">{t['j_k_air']}</span></p>
        <h2 class="h1 h1--journey" id="h-journey"><span class="nl-bus">{t['j_h']}</span><span class="nl-air">{t['j_h_air']}</span></h2>
        <p class="lede"><span class="nl-bus">{t['j_lede']}</span><span class="nl-air">{t['j_lede_air']}</span></p>
      </div>
      <ol class="stops" aria-label="{t['times_note']}">{stops}</ol>
      <div class="arrive" aria-hidden="true">
        <p class="talbiyah" lang="ar" dir="rtl">{t['talbiyah']}</p>
        <p class="arrive-h">{t['arrive_title']}</p>
        <p class="arrive-b"><span class="nl-bus">{t['arrive_body']} <b class="num" data-next-short>{dfmt(nxt, t)}</b> · {t['from_']} <b class="num">AED {aed(FROM_BUS)}</b></span><span class="nl-air">{t['arrive_body_air']} <b class="num">{dfmt(nxt_air, t)}</b> · {t['from_']} <b class="num">AED {aed(FROM_AIR)}</b></span></p>
        {btn_wa(t, t['reserve'], msg, extra='data-wa-next tabindex="-1"')}
      </div>
      <div class="ride" aria-hidden="true"><span>{t['ride']}</span><i></i></div>
    </div>
    <nav class="rail" aria-label="{t['times_note']}"><ol>{rail}</ol><span class="rail-note">{t['times_note']}</span></nav>
  </div>
  <a class="skip-journey" href="#this-week">{t['skip_journey']} ↓</a>
</section>"""


def hero3d(t, root):
    """First screen: live 3D Makkah at dusk behind the headline, the next departure, the tier picker and both buttons."""
    nxt = departures(1)[0][0]
    nxt_air = next(d for d, m in departures(4) if m == "air")
    msg = f"Assalamu alaikum. I would like to reserve seats on the Umrah coach leaving {nxt.strftime('%A %-d %B')}."
    poster = f"{root}img/hero-dusk"
    return f"""<section class="hero3d" aria-labelledby="h-hero" style="--poster:url('{poster}{'-ar' if t['lang'] == 'ar' else ''}.webp');--poster-m:url('{poster}-m.webp')">
  <div class="hero3d-poster" aria-hidden="true"></div>
  {x3d.hero_stage(t['lang'])}
  <div class="hero3d-copy">
    <a class="nextline" href="#dates"><span class="live" aria-hidden="true"></span><span class="nl-bus">{t['next_coach']} <b class="num" data-next-short>{dfmt(nxt, t)}</b></span><span class="nl-air">{t['next_flight']} <b class="num">{dfmt(nxt_air, t)}</b></span><span>{t['from_']} <b class="num" data-hero-from>AED 899</b></span></a>
    <h1 class="h1" id="h-hero">{t['h1']}</h1>
    <p class="lede">{t['lede']}</p>
    {picker(t)}
    <div class="ctas" data-dock-anchor>{btn_wa(t, t['wa'], msg, extra='data-wa-next')}{btn_call(t, t['call_long'], 'btn btn--ghost btn--glass')}</div>
  </div>
</section>"""


def picker(t):
    """Coach or air, and the four tiers, right in the first screen. Prices are the lowest sharing price, without meals."""
    tiers = "".join(
        f'<button type="button" data-pick="{x["id"]}" data-bus="{x["bus"]}" data-air="{x["air"]}" data-bus-f="{x["bus_f"]}" data-air-f="{x["air_f"]}" aria-pressed="false">'
        f'<span>{t["tier_names"][x["id"]]}</span><small><span class="num">{x3d.tier_range(x)}</span><span class="sep"> · </span><b class="num" data-pick-price>AED {aed(x["bus"])}</b></small></button>'
        for x in x3d.TIERS)
    return f"""<div class="pick" role="group" aria-label="{t['pick_label']}">
          <div class="pick-row"><div class="pick-mode"><button type="button" data-mode="bus" aria-pressed="true">{t['by_coach']}</button><button type="button" data-mode="air" aria-pressed="false">{t['by_air']}</button></div><button type="button" class="pick-meals" data-meals aria-pressed="false"><i aria-hidden="true"></i>{t['pick_meals']}</button></div>
          <div class="pick-tiers">{tiers}</div>
        </div>"""


def board(t):
    rows = ""
    for d, mode in departures(8):
        bus = mode == "bus"
        price = aed(FROM_BUS) if bus else aed(FROM_AIR)
        msg = f"Assalamu alaikum. I would like to reserve the Umrah {'coach' if bus else 'flight'} on {d.strftime('%A %-d %B %Y')}. Which rooms are left?"
        rows += f"""<li class="row reveal" data-row-mode="{mode}"><span class="r-date num">{dfmt(d, t)}{f'<small>{t["back"]} {dfmt(d + dt.timedelta(days=10), t)}</small>' if bus else ''}</span><span class="r-mode {mode}"><svg aria-hidden="true"><use href="#i-{'bus' if bus else 'plane'}"/></svg>{t['mode_bus'] if bus else t['mode_air']}</span><span class="r-from">{t['from_bus'] if bus else t['from_air']}</span><span class="r-price"><small>{t['b_price']}</small> <b class="num">AED {price}</b></span><a class="r-go" href="{wa(msg)}" aria-label="{t['hold']}: {dfmt(d, t, 'long')}"><span>{t['hold']}</span><svg aria-hidden="true"><use href="#i-arrow"/></svg></a></li>"""
    return f"""<section class="dark" id="this-week" aria-labelledby="h-s1">
  <div class="wrap">
    <div class="split">
      <div class="sec-head reveal"><p class="eyebrow"><span class="idx">(01)</span> {t['s1_k']}</p><h2 class="h2" id="h-s1">{t['s1_h']}</h2><p class="lede">{t['s1_lede']}</p>{vehicles.vignette(t)}</div>
      <div class="board"><div class="board-h" aria-hidden="true"><span>{t['b_date']}</span><span>{t['b_mode']}</span><span>{t['b_from']}</span><span>{t['b_price']}</span><span></span></div><ol>{rows}</ol></div>
    </div>
  </div>
</section>"""


def deck(t, root):
    b, s = PACKAGES["bronze"], PACKAGES["silver"]
    def card(key, tier, best, price, sub, img, alt, walk, feats, href, rec=False):
        li = "".join(f"<li>{f}</li>" for f in feats)
        return f"""<li class="card{' card--rec' if rec else ''}" data-k="{key}">
  <a class="card-in" href="{href}">
    <span class="card-img"><img src="{root}img/{img}.webp" alt="{alt}" loading="lazy" decoding="async"></span>
    <span class="card-b">
      <span class="card-top"><span class="card-tier">{tier}</span>{'<span class="rec">' + best + '</span>' if rec else ''}</span>
      {'' if rec else f'<span class="card-best">{best}</span>'}
      <span class="card-walk"><b class="num">{walk}</b> {t['walk']}</span>
      <ul class="card-f">{li}</ul>
      <span class="card-p"><small>{t['from_']}</small> <b class="num">AED {price}</b> <small>{sub}</small></span>
      <span class="card-go">{t['see_pkg']} <svg aria-hidden="true"><use href="#i-arrow"/></svg></span>
    </span>
  </a>
</li>"""
    pk = f"{root}packages/" if t["lang"] == "en" else "../packages/"
    cards = (card("bronze", t["tier_bronze"], t["best_bronze"], aed(b["bus"]["nofood"][0]), t["without_meals"], "hotel-burj-al-deafah", b["img_alt"], "650–750 m", [t["coach_wed"], t["nights"], t["visa"], t["ziyarat"]], pk + "bronze-bus.html")
             + card("silver", t["tier_silver"], t["best_silver"], aed(s["bus"]["food"][0]), t["with_meals"], "hotel-waha-al-deafah", s["img_alt"], "~500 m", [t["coach_wed"], t["meals3"], t["nights"], t["visa"]], pk + "silver-bus.html", rec=True)
             + card("air", t["tier_air"], t["best_air"], aed(b["air"]["nofood"][0]), t["without_meals"], "group-airport-garlands-640", "A Deafa group at the airport with garlands", "500–750 m", [t["flight_thu"], t["nights"], t["visa"], t["ziyarat"]], pk + "air.html"))
    yes = f'<span class="yes">{t["included"]}</span>'
    table = f"""<details class="cmp-d reveal"><summary>{t['compare']}</summary>
<div class="cmp-scroll" tabindex="0" role="region" aria-label="{t['compare']}"><table class="cmp">
<thead><tr><td></td><th scope="col">{t['tier_bronze']}<span class="num">AED {aed(b['bus']['nofood'][0])}</span></th><th scope="col" class="col-rec">{t['tier_silver']}<span class="num">AED {aed(s['bus']['food'][0])}</span></th><th scope="col">{t['tier_air']}<span class="num">AED {aed(b['air']['nofood'][0])}</span></th></tr></thead>
<tbody>
<tr><th scope="row">{t['c_walk']}</th><td>650–750 m</td><td class="col-rec">~500 m</td><td>500–750 m</td></tr>
<tr><th scope="row">{t['c_nights']}</th><td>{t['nights']}</td><td class="col-rec">{t['nights']}</td><td>{t['nights']}</td></tr>
<tr><th scope="row">{t['c_meals']}</th><td>{t['optional_meals']}</td><td class="col-rec">{t['meals3']}</td><td>{t['optional_meals']}</td></tr>
<tr><th scope="row">{t['c_visa']}</th><td>{yes}</td><td class="col-rec">{yes}</td><td>{yes}</td></tr>
<tr><th scope="row">{t['c_travel']}</th><td>{t['coach_wed']}</td><td class="col-rec">{t['coach_wed']}</td><td>{t['flight_thu']}</td></tr>
<tr><th scope="row">{t['c_zi']}</th><td>{yes}</td><td class="col-rec">{yes}</td><td>{yes}</td></tr>
<tr><th scope="row">{t['c_madinah']}</th><td>{t['on_booking']}</td><td class="col-rec">{t['on_booking']}</td><td>{t['on_booking']}</td></tr>
</tbody></table></div></details>"""
    return f"""<section id="packages" class="pk" aria-labelledby="h-pk">
  <div class="wrap">
    <div class="sec-head reveal"><p class="eyebrow"><span class="idx">(02)</span> {t['s2_k']}</p><h2 class="h2" id="h-pk">{t['s2_h']}</h2><p class="lede">{t['s2_lede']}</p></div>
  </div>
  <div class="deck-wrap"><ol class="deck">{cards}</ol></div>
  <div class="wrap">{table}<p class="data-note">{t['data_note']}</p></div>
</section>"""


def cal(t):
    months = [(2026, 12), (2027, 1), (2027, 2)]
    out = ""
    names = calendar.day_name if t["lang"] == "en" else AR_DAYS
    for y, m in months:
        rows = ""
        for week in calendar.Calendar(0).monthdatescalendar(y, m):
            cells = ""
            for d in week:
                if d.month != m:
                    cells += "<td></td>"; continue
                wd = d.weekday()
                if d >= TODAY and wd in (2, 3):
                    kind = "bus" if wd == 2 else "air"
                    lab = dfmt(d, t, "long")
                    what = t["mode_bus"] if kind == "bus" else t["mode_air"]
                    cells += f'<td><button type="button" class="{kind}" aria-pressed="false" data-label="{lab}" data-en="{d.strftime("%A %-d %B %Y")}" aria-label="{lab}, {what}">{d.day}</button></td>'
                else:
                    cls = ' class="past"' if d < TODAY and wd in (2, 3) else ""
                    cells += f"<td><span{cls}>{d.day}</span></td>"
            rows += f"<tr>{cells}</tr>"
        head_ = "".join(f'<th scope="col"><abbr title="{n}">{n[:2] if t["lang"] == "en" else n[:3]}</abbr></th>' for n in names)
        mname = dt.date(y, m, 1).strftime("%B %Y") if t["lang"] == "en" else f"{AR_MONTHS[m - 1]} {y}"
        out += f'<div class="month"><h3>{mname}</h3><table><caption class="sr-only">{mname}</caption><thead><tr>{head_}</tr></thead><tbody>{rows}</tbody></table></div>'
    return f"""<section id="dates" aria-labelledby="h-dt">
  <div class="wrap">
    <div class="sec-head reveal"><p class="eyebrow"><span class="idx">(03)</span> {t['s3_k']}</p><h2 class="h2" id="h-dt">{t['s3_h']}</h2></div>
    <div class="legend"><span><i></i>{t['leg_bus']}</span><span><i class="air"></i>{t['leg_air']}</span></div>
    <div class="cal-wrap reveal">{out}</div>
    <div class="picked reveal" aria-live="polite"><div><span class="small">{t['selected']}</span><strong>{t['choose']}</strong><span class="small" data-picked-meta>{t['picked_hint']}</span></div>
    {btn_wa(t, t['hold_date'], 'Assalamu alaikum. Which Umrah dates have seats left?')}</div>
  </div>
</section>"""


def included(t):
    tbc = lambda s: s.replace("TBC", '<span class="tbc">TBC</span>').replace("يُؤكد لاحقاً", '<span class="tbc">يُؤكد لاحقاً</span>')
    inc = "".join(f"<li>{a}{'<small>' + tbc(b) + '</small>' if b else ''}</li>" for a, b in t["inc"])
    exc = "".join(f"<li>{a}{'<small>' + tbc(b) + '</small>' if b else ''}</li>" for a, b in t["exc"])
    return f"""<section id="included" aria-labelledby="h-inc" class="tight">
  <div class="wrap">
    <div class="sec-head reveal"><p class="eyebrow"><span class="idx">(04)</span> {t['s4_k']}</p><h2 class="h2" id="h-inc">{t['s4_h']}</h2><p class="lede">{t['s4_lede']}</p></div>
    <div class="inc"><div class="inc-col reveal"><h3>{t['inc_h']}</h3><ul>{inc}</ul></div><div class="inc-col no reveal"><h3>{t['exc_h']}</h3><ul>{exc}</ul></div></div>
  </div>
</section>"""


def trust(t, root):
    stats = "".join(f'<div><b class="num">{a}</b><span>{b}</span></div>' for a, b in [t["stat1"], t["stat2"], t["stat3"], t["stat4"]])
    revs = "".join(f'<figure class="review reveal" data-tag="{t["rev_tag"]}"><blockquote>“{q}”</blockquote><figcaption><span class="stars" aria-label="5/5">★★★★★</span><br>{w}</figcaption></figure>' for q, w in t["rev"])
    return f"""<section class="trust" id="trust" aria-labelledby="h-tr">
  <div class="wrap">
    <div class="sec-head reveal"><p class="eyebrow"><span class="idx">(05)</span> {t['s5_k']}</p><h2 class="h2" id="h-tr">{t['s5_h']}</h2><p class="lede">{t['s5_lede']}</p></div>
    <div class="mosaic">
      <figure class="m1 reveal"><img src="{root}img/group-airport-garlands.webp" srcset="{root}img/group-airport-garlands-640.webp 640w, {root}img/group-airport-garlands.webp 1200w" sizes="(min-width: 980px) 58vw, 100vw" width="1200" height="540" alt="A Deafa group of six, garlanded, at the airport before departure" loading="lazy" decoding="async"><figcaption>{t['cap1']}</figcaption></figure>
      <figure class="m2 reveal"><img src="{root}img/group-hotel-ihram.webp" width="645" height="860" alt="Three pilgrims in ihram resting in a Deafa hotel lobby" loading="lazy" decoding="async"><figcaption>{t['cap2']}</figcaption></figure>
      <figure class="m3 reveal"><img src="{root}img/group-room-makkah.webp" width="646" height="860" alt="A family of three in their Makkah hotel room" loading="lazy" decoding="async"><figcaption>{t['cap3']}</figcaption></figure>
      <figure class="m4 reveal"><img src="{root}img/group-airport-1.webp" srcset="{root}img/group-airport-1-640.webp 640w, {root}img/group-airport-1.webp 1200w" sizes="(min-width: 980px) 58vw, 100vw" width="1200" height="540" alt="A Deafa group with Umrah bags and lanyards" loading="lazy" decoding="async"><figcaption>{t['cap4']}</figcaption></figure>
    </div>
    <div class="stats reveal">{stats}</div>
    <div class="licence reveal"><div class="seal" aria-hidden="true"><svg><use href="#i-star"/></svg></div><div><b>{t['lic_h']}</b> <span class="tbc tbc--light">{t['placeholder']}</span><p>{t['lic_b']}</p></div><a class="btn btn--line btn--sm" href="#">{t['lic_btn']}</a></div>
    <div class="reviews">{revs}</div>
  </div>
</section>"""


def how(t):
    docs = "".join(f'<li{" class=warn" if i == 3 else ""}><b>{a}</b><span>{b}</span></li>' for i, (a, b) in enumerate(t["docs"]))
    steps = ""
    for i, (a, b) in enumerate(t["steps"]):
        steps += f'<li class="reveal"><div><h3>{a}</h3><p>{b}</p>{"<ul class=docs>" + docs + "</ul>" if i == 1 else ""}</div></li>'
    return f"""<section id="how" aria-labelledby="h-how">
  <div class="wrap how-grid">
    <div class="sec-head reveal"><p class="eyebrow"><span class="idx">(06)</span> {t['s6_k']}</p><h2 class="h2" id="h-how">{t['s6_h']}</h2><p class="lede">{t['s6_lede']}</p></div>
    <div class="steps"><span class="route" aria-hidden="true"></span><ol>{steps}</ol></div>
  </div>
</section>"""


def faq(t):
    tbc = lambda s: s.replace(" TBC", ' <span class="tbc">TBC</span>').replace(" يُؤكد لاحقاً", ' <span class="tbc">يُؤكد لاحقاً</span>')
    items = "".join(f'<details><summary><span class="q-n num">0{i + 1}</span><span class="q">{q}</span></summary><div class="a">{tbc(a)}</div></details>' for i, (q, a) in enumerate(t["faq"]))
    return f"""<section id="faq" aria-labelledby="h-faq" class="tight">
  <div class="wrap faq-grid">
    <div class="sec-head reveal"><p class="eyebrow"><span class="idx">(07)</span> {t['s7_k']}</p><h2 class="h2" id="h-faq">{t['s7_h']}</h2><p class="small">{t['s7_note']}</p></div>
    <div class="faq reveal">{items}</div>
  </div>
</section>"""


def closing(t):
    words = "".join(f'<span>{w}</span>' for w in t["close_words"])
    mq = "".join(f'<span>{w}</span><svg aria-hidden="true"><use href="#i-star"/></svg>' for w in t["marquee"]) * 2
    return f"""<section class="close" aria-labelledby="h-close">
  <div class="marquee" aria-hidden="true"><div>{mq}</div></div>
  <div class="wrap">
    <p class="eyebrow center">{t['close_k']}</p>
    <h2 class="h2 close-h" id="h-close">{t['close_h1']} <span class="rot" aria-hidden="true">{words}</span><span class="sr-only">{t['close_words'][0]}</span></h2>
    <p class="lede center">{t['close_lede']}</p>
    <div class="ctas center">{btn_wa(t, t['wa'], 'Assalamu alaikum. Please help me choose an Umrah package.')}{btn_call(t, t['call_long'])}</div>
  </div>
</section>"""


def footer(t, root):
    pk = f"{root}packages/" if t["lang"] == "en" else "../packages/"
    return f"""<footer class="ftr">
  <div class="wrap">
    <div class="f-brand"><img src="{root}img/logo-white-640.webp" width="640" height="129" alt="Deafa International" loading="lazy"><p>{t['f_addr']}</p></div>
    <div><h2 class="ft-h">{t['f_pk']}</h2><ul><li><a href="{pk}bronze-bus.html">{t['tier_bronze']}</a></li><li><a href="{pk}silver-bus.html">{t['tier_silver']}</a></li><li><a href="{pk}air.html">{t['tier_air']}</a></li></ul></div>
    <div><h2 class="ft-h">{t['f_talk']}</h2><ul><li><a href="tel:{TEL}" dir="ltr">{TEL_SHOWN}</a> {t['ph_suffix']}</li><li><a href="https://wa.me/{WA}">WhatsApp</a> {t['ph_suffix']}</li></ul></div>
    <p class="f-word" aria-hidden="true">Deafa</p>
    <p class="label">{t['f_label']}</p>
  </div>
</footer>"""


def dock(t):
    return f"""<div class="dock" aria-label="{t['wa']}">{btn_wa(t, t['wa'], 'Assalamu alaikum. I would like to book Umrah.', extra='data-wa-next')}{btn_call(t, t['call'], 'btn btn--ghost btn--solid')}</div>"""


def home(t):
    root = "" if t["lang"] == "en" else "../"
    return "\n".join([
        head(t, root), header(t, root, True) if t["lang"] == "ar" else __import__("pages").header("", "index.html"), '<main id="main">',
        hero3d(t, root), hero(t, root), board(t), deck(t, root),
        x3d.room(t['lang'], root=root), x3d.route(t['lang']), cal(t), included(t), trust(t, root), how(t), faq(t), closing(t),
        "</main>", footer(t, root) if t["lang"] == "ar" else __import__("pages").footer(""), dock(t), f'<script src="{root}assets/app.js?v={VER}" defer></script>\n</body>\n</html>'])


# ---------------------------------------------------------------- package pages
def pkg_page(kind):
    t = EN
    root = "../"
    is_air = kind == "air"
    name = {"budget": "Budget Umrah by coach", "bronze": "Bronze Umrah by coach", "silver": "Silver Umrah by coach", "gold": "Gold Umrah by coach", "air": "Umrah by air"}[kind]
    eyebrow = {"budget": "Budget · By coach · Every Wednesday · Lowest price", "gold": "Gold · By coach · Every Wednesday · Closest hotel", "bronze": "Bronze · By coach · Every Wednesday", "silver": "Silver · By coach · Every Wednesday · Most chosen", "air": "By air · Every Thursday · Any of the four hotel tiers"}[kind]
    lede = {"budget": "The lowest price Deafa offers: a hotel about 1.5 km from the Haram with a free shuttle, the same visa, guide and ziyarat, and meals if you want them.",
            "gold": "The shortest walk: Elaf Al Diamond is about 300 m from Masjid al-Haram, with Deafa's fullest menu. For parents who find walking hard, and anyone who wants every prayer in the Haram.",
            "bronze": "The everyday choice for families on a budget: Deafa's own hotels a short walk from the Haram, visa, meals from Deafa's Indian kitchen and a guide with you the whole way.",
            "silver": "Closer to the Haram, more on the plate. Silver puts you about 500 m from Masjid al-Haram with a fuller menu: the package most Deafa families choose.",
            "air": "Fly from the UAE instead of the 2,000 km road. Same hotels, same buffet, same ziyarat, and two days saved. Best for elderly parents and short leave."}[kind]
    mode = "air" if is_air else "bus"
    tiers = TIER_ORDER if is_air else [kind]
    first = PACKAGES[tiers[0]][mode]
    from_price = min(PACKAGES[x][mode]["nofood"][0] for x in tiers)
    days = "9 days · 8 hotel nights" if is_air else "11 days · 8 hotel nights"
    departs = "Thursday · flight times on booking" if is_air else "Wednesday · Sharjah 8:00, Dubai 9:00"
    walk = {"air": "300 m to 1.5 km, by tier", "budget": "About 1.5 km, free shuttle", "bronze": "About 650 to 750 m", "silver": "About 500 m", "gold": "About 300 m"}[kind]
    hero_img = {"budget": ("group-hotel-ihram", 645, 860, "Pilgrims in ihram in a Deafa hotel lobby"), "gold": ("group-room-makkah", 1024, 768, "A Deafa group in their hotel room in Makkah"), "bronze": ("hotel-burj-al-deafah", 1024, 679, "The entrance of Burj Al Deafah, Makkah"),
                "silver": ("group-hotel-ihram", 645, 860, "Pilgrims in ihram in a Deafa hotel lobby"),
                "air": ("group-airport-garlands", 1200, 540, "A Deafa group at the airport before departure")}[kind]

    # price table
    rows = ""
    for x in tiers:
        for meals, lab in (("food", "With 3 meals"), ("nofood", "Without meals")):
            v = PACKAGES[x][mode][meals]
            pre = f"{x.title()} · " if is_air else ""
            rows += f'<tr><th scope="row">{pre}{lab}</th>' + "".join(f'<td>{"<b>" if i == 0 else ""}{aed(n)}{"</b>" if i == 0 else ""}</td>' for i, n in enumerate(v)) + "</tr>"

    if is_air:
        itin = [("Day 1 · Thu", "Fly from the UAE. Transfer to your Makkah hotel, check in, and perform Umrah with your guide."),
                ("Days 2 to 6", "Prayers at the Haram. Guided ziyarat to Jabal al-Nour, Arafat and Mina."),
                ("Day 7", "Transfer to Madinah. Check in near Masjid an-Nabawi."),
                ("Day 8", "Guided ziyarat to Quba, Uhud and Qiblatain. We help you apply for a Rawdah slot on Nusuk."),
                ("Day 9", "Transfer to the airport and fly home.")]
    else:
        itin = [("Day 1 · Wed", "Board in Sharjah at 8:00 or Dubai at 9:00. Cross into Saudi Arabia at Al Ghuwaifat. Rest and prayer stops on the way."),
                ("Day 2 · Thu", "Enter ihram at the Meeqat (Qarn al-Manazil). Arrive in Makkah, check in, and perform Umrah together with your guide."),
                ("Days 3 to 7", "Five more days in Makkah for prayers at the Haram. Guided ziyarat to Jabal al-Nour, Arafat and Mina."),
                ("Day 8 · Wed", "Coach to Madinah. Check in near Masjid an-Nabawi."),
                ("Day 9 · Thu", "Guided ziyarat to Quba, Uhud and Qiblatain. We help you apply for a Rawdah slot on Nusuk."),
                ("Days 10 to 11", "Leave Madinah on Friday, home to the UAE on Saturday.")]
    itin_html = "".join(f"<li><b>{a}</b><p>{b}</p></li>" for a, b in itin)

    hotels = ""
    for x in tiers:
        for h in PACKAGES[x]["hotels"]:
            img = f'<img src="{root}img/{h["img"]}.webp" alt="{h["alt"]}" loading="lazy" decoding="async">' if h["img"] else '<span class="noimg">Photo to come from Deafa\'s Makkah team</span>'
            tag = f'<span class="h-tier">{x.title()}</span>' if is_air else ""
            hotels += f'<article class="hotel"><div class="hotel-img">{img}</div><div class="b">{tag}<span class="dist num">{f"{h['dist']:,} m" if h["dist"] else "Shuttle"}</span><h3 class="h3">{h["name"]}</h3><p class="small">Makkah · {"★" * h["stars"] if h["stars"] else "Stars TBC"} · {"run by Deafa" if x in ("bronze", "silver") else "partner hotel"}{" · " + h["note"] if h.get("note") else ""}</p></div></article>'

    menu = PACKAGES[tiers[-1] if not is_air else "bronze"]["menu"]
    menu_title = f"The {kind.title()} menu" if not is_air else "The menu (Bronze shown; each tier has its own)"
    menu_tbc = ' <span class="tbc">Draft, Deafa to confirm</span>' if PACKAGES[tiers[-1] if not is_air else "bronze"].get("menu_tbc") else ""
    menu_html = "".join(f"<div><h3>{m}</h3><p>{x}</p></div>" for m, x in zip(["Breakfast", "Lunch", "Dinner"], menu))

    inc = (["Return flights, UAE to Saudi Arabia", "Umrah visa", "6 nights Makkah, 2 nights Madinah", "Airport and city transfers", "3 Indian buffet meals a day<small>On the \"with meals\" price</small>", "Guided ziyarat in both cities", "Ihram for men"]
           if is_air else ["Umrah visa", "Return coach from Sharjah and Dubai", "6 nights Makkah, 2 nights Madinah"] + (["Free shuttle to the Haram"] if kind == "budget" else []) + [ "3 Indian buffet meals a day<small>On the \"with meals\" price</small>", "Guided ziyarat in both cities"])
    exc = ["Meningitis ACYW vaccine", "Room upgrades and extra nights", "Personal spending"] + ([] if is_air else ['Food on the road<span class="tbc">TBC</span>'])
    reqs = '<li><b>UAE residence visa</b><span>Valid for at least 3 months</span></li>' if is_air else ""

    # builder
    deps = [d for d, m in departures(16) if m == mode][:8]
    opts = "".join(f'<option value="{d.strftime("%a %-d %b %Y")}">{d.strftime("%a %-d %b %Y")}</option>' for d in deps)
    tier_seg = ""
    if is_air:
        tier_seg = '<fieldset class="field"><legend>Hotel tier</legend><div class="seg" style="--n:4">' + "".join(
            f'<label><input type="radio" name="tier" value="{x}"{" checked" if x == "bronze" else ""}><span>{x.title()}<small>{ {"budget": "1.5 km", "bronze": "650–750 m", "silver": "~500 m", "gold": "~300 m"}[x] }</small></span></label>' for i, x in enumerate(tiers)) + "</div></fieldset>"
    prices_json = "{" + ",".join(f'"{x}":{{"food":{PACKAGES[x][mode]["food"]},"nofood":{PACKAGES[x][mode]["nofood"]}}}' for x in tiers) + "}"
    room_seg = "".join(f'<label><input type="radio" name="room" value="{r}"{" checked" if i == 0 else ""}><span>{r.title()}<small data-room="{r}">AED {aed(first["food"][i])}</small></span></label>' for i, r in enumerate(ROOMS))
    others = [("budget-bus.html", "Budget by coach"), ("bronze-bus.html", "Bronze by coach"), ("silver-bus.html", "Silver by coach"), ("gold-bus.html", "Gold by coach"), ("air.html", "Umrah by air"), ("family.html", "Family Umrah")]
    other_links = " · ".join(f'<a href="{h}">{n}</a>' for h, n in others if not h.startswith(kind))

    body = f"""<main id="main" class="wrap pkg">
  <nav class="crumbs" aria-label="Breadcrumb"><a href="../">Home</a> / <a href="./">Packages</a> / <span aria-current="page">{name}</span></nav>
  <div class="pkg-layout">
    <div>
      <header class="pkg-hero">
        <p class="eyebrow">{eyebrow}</p>
        <h1 class="h1 h1--pkg">{name}.</h1>
        <p class="lede">{lede}</p>
        <dl class="keyfacts">
          <div><dt>From, per person</dt><dd class="num">AED {aed(from_price)} sharing</dd></div>
          <div><dt>Walk to the Haram</dt><dd>{walk}</dd></div>
          <div><dt>Trip length</dt><dd>{days}</dd></div>
          <div><dt>Departs</dt><dd>{departs}</dd></div>
        </dl>
        <div class="ctas"><a class="btn" href="#book">Plan your booking</a><a class="btn btn--ghost" href="#itin">See the days</a></div>
        <figure class="pkg-photo" data-dock-anchor><img src="{root}img/{hero_img[0]}.webp" width="{hero_img[1]}" height="{hero_img[2]}" alt="{hero_img[3]}" fetchpriority="high" decoding="async"><figcaption>Photo: Deafa, from deafagroup.com</figcaption></figure>
      </header>
      <div class="pkg-body">
        <section aria-labelledby="h-price"><p class="eyebrow"><span class="idx">(01)</span> Prices</p><h2 class="h2" id="h-price">Price per person, by room.</h2>
          <div class="cmp-scroll" tabindex="0" role="region" aria-labelledby="h-price"><table class="cmp cmp--price"><thead><tr><td></td><th scope="col">Sharing</th><th scope="col">Quad</th><th scope="col">Triple</th><th scope="col">Double</th><th scope="col">Infant</th></tr></thead><tbody class="num">{rows}</tbody></table></div>
          <p class="data-note">AED per person, as listed on deafagroup.com on 18 Dec 2026. Sharing rooms are four pilgrims of the same gender; families book quad, triple or double. Prices for some nationalities can differ; we confirm yours before you pay.</p></section>
        {x3d.room("en", tier="bronze" if is_air else kind, mode=mode, start="sharing", sid="room-view", root=root)}
        <section id="itin" aria-labelledby="h-itin"><p class="eyebrow"><span class="idx">(02)</span> Day by day</p><h2 class="h2" id="h-itin">What your {days.split(' ·')[0]} look like.</h2><p class="small">Draft built from Deafa's published schedule. <span class="tbc">Confirm with Deafa ops</span></p><ol class="itin">{itin_html}</ol></section>
        {x3d.route("en", sid="route-view")}
        <section aria-labelledby="h-hotels"><p class="eyebrow"><span class="idx">(03)</span> Where you stay</p><h2 class="h2" id="h-hotels">Deafa's own hotels in Makkah.</h2><div class="hotels">{hotels}</div>
          <p class="data-note">{"Distances from Deafa's hotel pages. Their package listing says &ldquo;about 900 m&rdquo; for Bronze; this concept uses the hotel pages' 650–750 m until Deafa confirms one number. " if kind in ("bronze", "air") else ""}Your Madinah hotel is named when your booking is confirmed.</p></section>
        {x3d.drone("en", start="bronze" if is_air else kind, air=is_air, sid="walk-view")}
        <section aria-labelledby="h-menu"><p class="eyebrow"><span class="idx">(04)</span> Meals</p><h2 class="h2" id="h-menu">{menu_title}.{menu_tbc}</h2><div class="menu">{menu_html}</div></section>
        <section aria-labelledby="h-inc2"><p class="eyebrow"><span class="idx">(05)</span> Included</p><h2 class="h2" id="h-inc2">In the price, and not.</h2>
          <div class="inc"><div class="inc-col"><h3>Included</h3><ul>{''.join(f'<li>{x}</li>' for x in inc)}</ul></div><div class="inc-col no"><h3>Not included</h3><ul>{''.join(f'<li>{x}</li>' for x in exc)}</ul></div></div></section>
        <section aria-labelledby="h-docs"><p class="eyebrow"><span class="idx">(06)</span> Documents</p><h2 class="h2" id="h-docs">Have these ready.</h2>
          <ul class="docs"><li><b>Passport</b><span>Valid for at least 6 months from travel</span></li><li><b>Photo</b><span>Recent, on a plain white background</span></li><li><b>Emirates ID</b><span>Both sides, clearly readable</span></li>{reqs}<li class="warn"><b>Meningitis ACYW vaccine</b><span>At least 10 days before you arrive in Saudi Arabia</span></li></ul></section>
      </div>
    </div>
    <aside class="builder" id="book" aria-labelledby="h-book">
      <h2 id="h-book">Plan your booking</h2>
      <p class="small">Nothing is charged here. We reply on WhatsApp to confirm.</p>
      <form data-pkg="{name}" data-prices='{prices_json}'>
        <label class="field"><span>Departure</span><select name="date">{opts}</select></label>
        {tier_seg}
        <fieldset class="field"><legend>Meals</legend><div class="seg"><label><input type="radio" name="meals" value="food" checked><span>With 3 meals</span></label><label><input type="radio" name="meals" value="nofood"><span>Without meals</span></label></div></fieldset>
        <fieldset class="field"><legend>Room</legend><div class="seg" style="--n:4">{room_seg}</div></fieldset>
        <div class="field"><span id="l-pil">Pilgrims (adults)</span><div class="stepper" role="group" aria-labelledby="l-pil"><button type="button" data-step="-1" aria-label="One fewer pilgrim">−</button><output aria-live="polite">2</output><button type="button" data-step="1" aria-label="One more pilgrim">+</button></div></div>
        <div class="total"><span class="small">Estimate · <span data-per></span> each</span><span class="amt num" data-total></span></div>
        <a class="btn btn--wa" data-wa-book href="{wa('Assalamu alaikum. I would like to book ' + name + '.')}"><svg aria-hidden="true"><use href="#i-wa"/></svg><span>Send to Deafa on WhatsApp</span></a>
        {btn_call(t, 'Or call the Dubai office')}
        <p class="small">Infants from AED 599. Tell us their age in the chat.</p>
      </form>
    </aside>
  </div>
  <p class="other">Also see: {other_links}</p>
</main>"""
    return "\n".join([head(t, root, title=f"{name}, from AED {aed(from_price)} | BUILDBOX concept for Deafa",
                           desc=f"BUILDBOX concept for Deafa. Not a live site. {name} from the UAE."),
                      __import__("pages").header(root, f"packages/{PACKAGES[kind]['slug'] if kind in PACKAGES else 'air'}.html"), body, __import__("pages").footer(root), dock(t),
                      f'<script src="{root}assets/app.js?v={VER}" defer></script>\n</body>\n</html>'])


if __name__ == "__main__":
    (SITE / "ar").mkdir(parents=True, exist_ok=True)
    (SITE / "packages").mkdir(parents=True, exist_ok=True)
    (SITE / "index.html").write_text(home(EN))
    (SITE / "ar" / "index.html").write_text(home(AR))
    for k, slug in [("budget", "budget-bus"), ("bronze", "bronze-bus"), ("silver", "silver-bus"), ("gold", "gold-bus"), ("air", "air")]:
        (SITE / "packages" / f"{slug}.html").write_text(pkg_page(k))
    import pages
    pages.write_all()
    print("built", [str(p.relative_to(SITE)) for p in SITE.rglob("*.html")])
