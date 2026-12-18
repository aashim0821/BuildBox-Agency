"""Every other page of the BUILDBOX concept for Deafa (English).

Called from build.py. Each page has one live, hands-on piece, so the inside pages get
the same care as the home page: 3D where space and movement matter (rites, vehicles,
rooms, distance), and light SVG/CSS motion elsewhere (moon nights, plates, maps, cards).
Facts come from deafagroup.com as read on 18 Dec 2026; anything unconfirmed is marked TBC.
"""
import datetime as dt
import html
import json

import build as B
import x3d
import vehicles
from data import EN, PACKAGES, TIER_ORDER, FROM_BUS, FROM_AIR, TEL, TEL_SHOWN, WA, aed, departures

T = EN
TIER_NAME = {"budget": "Budget", "bronze": "Bronze", "silver": "Silver", "gold": "Gold"}
TIER_WALK = {"budget": "About 1.5 km, shuttle", "bronze": "650–750 m", "silver": "About 500 m", "gold": "About 300 m"}
TIER_BEST = {"budget": "The lowest price, with a free shuttle to the Haram",
             "bronze": "Deafa's own hotels within a 10-minute walk",
             "silver": "Closer, with a fuller menu: the one most families pick",
             "gold": "The shortest walk, about 300 m from the Haram"}

# ------------------------------------------------------------------ site map
NAV = [
    ("Packages", "packages/", [
        ("All packages and prices", "packages/", f"Compare every tier, coach or flight"),
        ("Budget by coach", "packages/budget-bus.html", f"From AED {aed(PACKAGES['budget']['bus']['nofood'][0])}"),
        ("Bronze by coach", "packages/bronze-bus.html", f"From AED {aed(PACKAGES['bronze']['bus']['nofood'][0])}"),
        ("Silver by coach", "packages/silver-bus.html", f"From AED {aed(PACKAGES['silver']['bus']['nofood'][0])}"),
        ("Gold by coach", "packages/gold-bus.html", f"From AED {aed(PACKAGES['gold']['bus']['nofood'][0])}"),
        ("Umrah by air", "packages/air.html", f"From AED {aed(FROM_AIR)}"),
        ("Family Umrah", "packages/family.html", "5, 8 or 10 days, private transfers"),
        ("Ramadan Umrah", "packages/ramadan.html", "Register interest for 2027"),
        ("Price calculator", "packages/#calculator", "Your room, your group, your total"),
    ]),
    ("Departures", "departures.html", None),
    ("Hotels", "hotels.html", None),
    ("Services", "visa.html", [
        ("Umrah and Saudi visas", "visa.html", "From AED 499, in 24 to 48 hours"),
        ("Transport and ziyarat", "transport.html", "Cars, GMCs and 12-seaters in Saudi"),
        ("Catering", "catering.html", "Indian buffet, three times a day"),
    ]),
    ("Guides", "guides/", [
        ("All guides", "guides/", "Plain answers before you go"),
        ("How to perform Umrah", "guides/how-to-perform-umrah.html", "Tawaf and Sa'i in 3D, step by step"),
        ("Dubai to Makkah by road", "guides/dubai-to-makkah-by-road.html", "26 hours, hour by hour"),
        ("Coach or flight?", "guides/bus-vs-flight.html", "Watch them race"),
        ("Documents you need", "guides/documents-required.html", "Passport, photo, Emirates ID, vaccine"),
        ("Packing checklist", "guides/packing-checklist.html", "Tick it off as you pack"),
    ]),
    ("About", "about.html", [
        ("About Deafa", "about.html", "20+ years, own hotels in Makkah"),
        ("Questions and answers", "faq.html", "Booking, visa, travel, money"),
        ("Contact and offices", "contact.html", "Dubai, RAK, Makkah, Madinah"),
        ("Bank details", "contact.html#bank", "How to pay safely"),
    ]),
]
LEGAL = [("privacy", "Privacy"), ("terms", "Terms and conditions"), ("refunds", "Cancellations and refunds"), ("disclaimer", "Disclaimer")]


def header(root, here=""):
    def active(href):
        return ' aria-current="page"' if here and href.split("#")[0] == here else ""
    desk, mob = "", ""
    for i, (name, href, kids) in enumerate(NAV):
        if not kids:
            desk += f'<a class="nav-a" href="{root}{href}"{active(href)}>{name}</a>'
            mob += f'<li><a href="{root}{href}"{active(href)}>{name}</a></li>'
            continue
        cur = any(here and k[1].split("#")[0] == here for k in kids)
        items = "".join(f'<li><a href="{root}{h}"{active(h)}><b>{n}</b><small>{d}</small></a></li>' for n, h, d in kids)
        wide = " dd-panel--wide" if len(kids) > 6 else ""
        desk += f'<div class="dd{" is-here" if cur else ""}"><button type="button" class="nav-a" aria-expanded="false" aria-controls="dd-{i}">{name}<svg aria-hidden="true" viewBox="0 0 12 12"><path d="m3 4.5 3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></button><div class="dd-panel{wide}" id="dd-{i}"><ul>{items}</ul></div></div>'
        mob += f'<li><details{" open" if cur else ""}><summary>{name}</summary><ul>' + "".join(f'<li><a href="{root}{h}"{active(h)}>{n}<small>{d}</small></a></li>' for n, h, d in kids) + "</ul></details></li>"
    langs = f'<li><a lang="en" href="{root}" aria-current="true">English <span>EN</span></a></li><li><a lang="ar" dir="rtl" href="{root}ar/">العربية <span>AR · home</span></a></li>'
    for code, nm in (("ur", "اردو"), ("ml", "മലയാളം"), ("ta", "தமிழ்")):
        langs += f'<li><button type="button" lang="{code}" disabled>{nm} <span>{code.upper()} · planned</span></button></li>'
    wa_btn = B.btn_wa(T, T['wa'], 'Assalamu alaikum. I would like help choosing an Umrah package.', 'btn btn--wa btn--sm hdr-wa')
    return f"""<header class="hdr hdr--site">
  <div class="wrap">
    <a class="logo" href="{root or './'}" aria-label="Deafa International, home"><img src="{root}img/logo-navy-640.webp" width="640" height="129" alt="Deafa International"></a>
    <nav class="nav nav--site" aria-label="Main">{desk}</nav>
    <div class="hdr-actions">
      <div class="lang"><button type="button" aria-haspopup="true" aria-expanded="false"><svg aria-hidden="true"><use href="#i-globe"/></svg><span class="sr-only">{T['lang_label']}: </span><span>EN</span></button><ul>{langs}</ul></div>
      {wa_btn}
      <button type="button" class="burger" aria-expanded="false" aria-controls="mnav"><span class="sr-only">Menu</span><i></i><i></i></button>
    </div>
  </div>
  <div class="mnav" id="mnav" hidden><div class="wrap"><ul>{mob}</ul>
    <div class="mnav-cta">{B.btn_wa(T, T['wa'], 'Assalamu alaikum. I would like help choosing an Umrah package.')}{B.btn_call(T, T['call_long'])}</div></div></div>
</header>"""


def footer(root):
    cols = ""
    for name, href, kids in NAV:
        if kids:
            cols += f'<div><h2 class="ft-h">{name}</h2><ul>' + "".join(f'<li><a href="{root}{h}">{n}</a></li>' for n, h, _ in kids) + "</ul></div>"
    cols = cols.replace('<h2 class="ft-h">About</h2><ul>', f'<h2 class="ft-h">Deafa</h2><ul><li><a href="{root}departures.html">Departure dates</a></li><li><a href="{root}hotels.html">Our hotels</a></li>')
    legal = " · ".join(f'<a href="{root}legal/{k}.html">{n}</a>' for k, n in LEGAL)
    return f"""<footer class="ftr ftr--site">
  <div class="wrap">
    <div class="f-brand"><img src="{root}img/logo-white-640.webp" width="640" height="129" alt="Deafa International" loading="lazy"><p>{T['f_addr']}</p>
      <p><a href="tel:{TEL}" dir="ltr">{TEL_SHOWN}</a> {T['ph_suffix']}<br><a href="https://wa.me/{WA}">WhatsApp</a> {T['ph_suffix']}</p></div>
    <div class="f-cols">{cols}</div>
    <p class="f-legal">{legal}</p>
    <p class="f-word" aria-hidden="true">Deafa</p>
    <p class="label">{T['f_label']}</p>
  </div>
</footer>"""


def page(path, title, desc, body, here=None):
    depth = path.count("/")
    root = "../" * depth
    import re
    h1 = re.search(r'<h1.*?</h1>', body, re.S)
    ital = f'<link rel="preload" href="{root}fonts/instrument-serif-latin-400-italic.woff2" as="font" type="font/woff2" crossorigin>' if h1 and "<em>" in h1.group(0) else ""
    return "\n".join([B.head(T, root, title=f"{title} | BUILDBOX concept for Deafa", desc=f"BUILDBOX concept for Deafa. Not a live site. {desc}", extra_preload=ital),
                      header(root, here or path), body, footer(root), B.dock(T),
                      f'<script src="{root}assets/app.js?v={B.VER}" defer></script>\n</body>\n</html>'])


def crumbs(root, trail):
    parts = [f'<a href="{root or "./"}">Home</a>'] + [f'<a href="{root}{h}">{n}</a>' for n, h in trail[:-1]] + [f'<span aria-current="page">{trail[-1][0]}</span>']
    return f'<nav class="crumbs" aria-label="Breadcrumb">{" / ".join(parts)}</nav>'


def phero(root, trail, eyebrow, h1, lede, side="", facts=None, ctas=""):
    fx = ""
    if facts:
        fx = '<dl class="keyfacts">' + "".join(f'<div><dt>{a}</dt><dd class="num">{b}</dd></div>' for a, b in facts) + "</dl>"
    return f"""<div class="wrap">{crumbs(root, trail)}</div>
<header class="phero">
  <div class="wrap phero-in{' phero-in--side' if side else ''}">
    <div class="phero-copy">
      <p class="eyebrow">{eyebrow}</p>
      <h1 class="h1 h1--page">{h1}</h1>
      <p class="lede">{lede}</p>
      {fx}
      {f'<div class="ctas">{ctas}</div>' if ctas else ''}
    </div>
    {f'<div class="phero-side">{side}</div>' if side else ''}
  </div>
</header>"""


def sec(sid, idx, eyebrow, h2, lede="", body="", cls=""):
    return f"""<section id="{sid}" class="psec {cls}" aria-labelledby="h-{sid}">
  <div class="wrap">
    <div class="sec-head reveal"><p class="eyebrow"><span class="idx">({idx:02d})</span> {eyebrow}</p><h2 class="h2" id="h-{sid}">{h2}</h2>{f'<p class="lede">{lede}</p>' if lede else ''}</div>
    {body}
  </div>
</section>"""


def wa(msg):
    return B.wa(msg)


def wa_btn(text, msg, cls="btn btn--wa"):
    return B.btn_wa(T, text, msg, cls)


def call_btn(text="Call the Dubai office", cls="btn btn--ghost"):
    return B.btn_call(T, text, cls)


def tbc(s="TBC"):
    return f'<span class="tbc">{s}</span>'


def ph(label, ratio="4/3", cls=""):
    """A clearly marked image placeholder."""
    return f'<div class="ph {cls}" style="aspect-ratio:{ratio}" role="img" aria-label="Placeholder: {html.escape(label)}"><span>Photo placeholder</span><b>{label}</b></div>'


def closing(root, h="Not sure yet? Ask a person.", lede="Tell us your dates and who is travelling. A Deafa adviser replies on WhatsApp, usually within the hour, in English, Arabic, Urdu or Malayalam.", msg="Assalamu alaikum. Please help me choose an Umrah package."):
    return f"""<section class="pclose"><div class="wrap"><h2 class="h2">{h}</h2><p class="lede">{lede}</p><div class="ctas">{wa_btn(T['wa'], msg)}{call_btn()}</div><p class="small">Reply time and languages {tbc()}</p></div></section>"""


def j(obj):
    return json.dumps(obj, ensure_ascii=False).replace("</", "<\\/")


# ================================================================== PACKAGES HUB
def packages_hub():
    root = "../"
    rows = ""
    for t in TIER_ORDER:
        p = PACKAGES[t]
        rows += f"""<tr><th scope="row"><a href="{t}-bus.html">{TIER_NAME[t]}</a><small>{TIER_WALK[t]}</small></th>
<td class="num">AED {aed(p['bus']['nofood'][0])}</td><td class="num">AED {aed(p['bus']['food'][0])}</td><td class="num">AED {aed(p['air']['nofood'][0])}</td><td class="num">AED {aed(p['air']['food'][0])}</td></tr>"""
    table = f"""<div class="cmp-scroll reveal" tabindex="0" role="region" aria-label="Every tier, sharing room price"><table class="cmp cmp--hub">
<thead><tr><td></td><th scope="col">Coach<span>no meals</span></th><th scope="col">Coach<span>3 meals</span></th><th scope="col">Flight<span>no meals</span></th><th scope="col">Flight<span>3 meals</span></th></tr></thead>
<tbody>{rows}</tbody></table></div>
<p class="data-note">AED per person in a sharing room (four of the same gender), from deafagroup.com on 18 Dec 2026. Quad, triple and double rooms cost more; the calculator below shows every one.</p>"""
    cards = ""
    imgs = {"budget": None, "bronze": "hotel-burj-al-deafah-640", "silver": "hotel-waha-al-deafah", "gold": None}
    for i, t in enumerate(TIER_ORDER):
        p = PACKAGES[t]
        img = f'<img src="{root}img/{imgs[t]}.webp" alt="" loading="lazy" decoding="async">' if imgs[t] else ph(f"{p['hotels'][0]['name']}, Makkah", "4/3")
        cards += f"""<li class="tcard reveal" style="--i:{i}" data-tier="{t}"><a href="{t}-bus.html">
  <span class="tcard-img">{img}<span class="tcard-walk"><svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="13" cy="4" r="2" fill="currentColor"/><path d="M10 21l2-6 3 3v3m-5-9 2-4 4 3 3 1M9 12l-2 3" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>{TIER_WALK[t]}</span></span>
  <span class="tcard-b"><span class="card-tier">{TIER_NAME[t]}</span><span class="small">{TIER_BEST[t]}</span>
  <span class="tcard-p"><small>Coach from</small> <b class="num">AED {aed(p['bus']['nofood'][0])}</b></span>
  <span class="tcard-p"><small>Flight from</small> <b class="num">AED {aed(p['air']['nofood'][0])}</b></span>
  <span class="card-go">See {TIER_NAME[t]} <svg aria-hidden="true"><use href="#i-arrow"/></svg></span></span></a></li>"""
    specials = f"""<div class="specials reveal">
  <a class="special" href="family.html"><span class="eyebrow">Family Umrah</span><b>Your own rooms, your own car.</b><span>5, 8 or 10 days by air, private transfers, from AED 2,999 per person.</span><span class="card-go">Plan a family trip <svg aria-hidden="true"><use href="#i-arrow"/></svg></span></a>
  <a class="special special--night" href="ramadan.html"><span class="eyebrow">Ramadan 2027</span><b>The last ten nights, in Makkah.</b><span>Four groups, suhoor and iftar included. Dates and prices open soon: register now.</span><span class="card-go">Register interest <svg aria-hidden="true"><use href="#i-arrow"/></svg></span></a>
</div>"""
    prices = {t: {m: PACKAGES[t][m] for m in ("bus", "air")} for t in TIER_ORDER}
    tier_seg = "".join(f'<label><input type="radio" name="tier" value="{t}"{" checked" if t == "silver" else ""}><span>{TIER_NAME[t]}<small>{TIER_WALK[t].replace("About ", "~")}</small></span></label>' for t in TIER_ORDER)
    room_seg = "".join(f'<label><input type="radio" name="room" value="{r}"{" checked" if r == "quad" else ""}><span>{r.title()}<small data-room="{r}"></small></span></label>' for r in ("sharing", "quad", "triple", "double"))
    calc = f"""<form class="calc reveal" data-calc='{j(prices)}'>
  <div class="calc-in">
    <fieldset class="field"><legend>How you travel</legend><div class="seg"><label><input type="radio" name="mode" value="bus" checked><span>Coach<small>Wednesdays</small></span></label><label><input type="radio" name="mode" value="air"><span>Flight<small>Thursdays</small></span></label></div></fieldset>
    <fieldset class="field"><legend>Hotel tier</legend><div class="seg" style="--n:4">{tier_seg}</div></fieldset>
    <fieldset class="field"><legend>Meals</legend><div class="seg"><label><input type="radio" name="meals" value="food" checked><span>3 meals a day</span></label><label><input type="radio" name="meals" value="nofood"><span>No meals</span></label></div></fieldset>
    <fieldset class="field"><legend>Room</legend><div class="seg" style="--n:4">{room_seg}</div></fieldset>
    <div class="calc-ppl">
      <div class="field"><span id="l-ad">Adults</span><div class="stepper" role="group" aria-labelledby="l-ad"><button type="button" data-n="ad" data-d="-1" aria-label="One fewer adult">−</button><output data-o="ad">2</output><button type="button" data-n="ad" data-d="1" aria-label="One more adult">+</button></div></div>
      <div class="field"><span id="l-in">Infants under 2</span><div class="stepper" role="group" aria-labelledby="l-in"><button type="button" data-n="in" data-d="-1" aria-label="One fewer infant">−</button><output data-o="in">0</output><button type="button" data-n="in" data-d="1" aria-label="One more infant">+</button></div></div>
    </div>
  </div>
  <div class="calc-out">
    <div class="calc-room" aria-hidden="true" data-beds></div>
    <p class="small" data-calc-line>…</p>
    <p class="calc-total"><span class="small">Estimated total</span><b class="num" data-calc-total>…</b></p>
    <p class="small" data-calc-per>…</p>
    <a class="btn btn--wa" data-calc-wa href="{wa('Assalamu alaikum.')}"><svg aria-hidden="true"><use href="#i-wa"/></svg><span>Send this to Deafa</span></a>
    <p class="small">An estimate from published prices. Deafa confirms the final price before you pay. Child fares for ages 2 to 12 {tbc()}</p>
  </div>
</form>"""
    body = (phero(root, [("Packages", "packages/")], "Umrah packages from the UAE", "Every package, side by side.",
                  "Four hotel tiers, by coach every Wednesday or by air every Thursday, with or without three meals a day. Pick what matters most: price, the walk, or the time on the road.",
                  side=f'<figure class="phero-photo phero-photo--chips"><img src="{root}img/group-airport-1.webp" alt="A Deafa group at the airport" fetchpriority="high"><span class="chip c1"><svg aria-hidden="true"><use href="#i-bus"/></svg>Coach from <b class="num">AED {aed(FROM_BUS)}</b></span><span class="chip c2"><svg aria-hidden="true"><use href="#i-plane"/></svg>Flight from <b class="num">AED {aed(FROM_AIR)}</b></span><span class="chip c3">Walk <b class="num">300 m to 1.5 km</b></span><figcaption>Photo: Deafa</figcaption></figure>',
                  facts=[("Coach from", f"AED {aed(FROM_BUS)}"), ("Flight from", f"AED {aed(FROM_AIR)}"), ("Hotel nights", "8 (6 Makkah, 2 Madinah)"), ("Visa", "Included")],
                  ctas='<a class="btn" href="#calculator">Work out my price</a><a class="btn btn--ghost" href="#walk">See the walk</a>')
            + f'<section class="psec psec--flush" aria-label="The four tiers"><div class="wrap"><ol class="tcards">{cards}</ol>{specials}</div></section>'
            + x3d.drone("en", start="silver", sid="walk")
            + sec("table", 1, "Every price at once", "The whole price list, on one screen.", body=table)
            + sec("calculator", 2, "Price calculator", "Your room, your group, <em>your total.</em>", "Change anything and the beds, the price and the WhatsApp message update together.", calc)
            + x3d.route("en", sid="coach-or-flight")
            + closing(root))
    return page("packages/index.html", "Umrah packages and prices", "Every Deafa Umrah package compared.", f'<main id="main">{body}</main>', here="packages/")


# ================================================================== FAMILY
FAMILY = [
    ("5 days", "3 nights Makkah, 2 nights Madinah", 2999, ["Return flights", "Umrah visa", "Family rooms", "Private airport transfers", "Guided Umrah support"]),
    ("8 days", "4 nights Makkah, 3 nights Madinah", 3999, ["Everything in 5 days", "Family suites", "Private vehicle", "Ziyarat in both cities", "Breakfast daily"]),
    ("10 days", "5 nights Makkah, 4 nights Madinah", 5499, ["Everything in 8 days", "Premium suites", "Private vehicle throughout", "Full ziyarat", "Half-board", "A family guide"]),
]


def family():
    root = "../"
    plans = ""
    for i, (d, n, p, f) in enumerate(FAMILY):
        plans += f"""<li class="plan reveal{' plan--rec' if i == 1 else ''}" style="--i:{i}"><button type="button" data-plan="{i}" data-price="{p}" aria-pressed="{str(i == 1).lower()}">
<span class="plan-d">{d}</span><span class="small">{n}</span><span class="plan-p"><small>per person from</small> <b class="num">AED {aed(p)}</b></span>
<ul>{''.join(f'<li>{x}</li>' for x in f)}</ul>{'<span class="rec">Most families</span>' if i == 1 else ''}</button></li>"""
    fam = f"""<div class="famcfg reveal" data-family>
  <div class="fam-stage" aria-hidden="true"><div class="fam-people" data-fam-people></div><div class="fam-car" data-fam-car></div></div>
  <div class="fam-ctl">
    <div class="field"><span id="l-fa">Adults and children over 12</span><div class="stepper" role="group" aria-labelledby="l-fa"><button type="button" data-f="ad" data-d="-1" aria-label="Fewer">−</button><output data-fo="ad">2</output><button type="button" data-f="ad" data-d="1" aria-label="More">+</button></div></div>
    <div class="field"><span id="l-fc">Children 2 to 12</span><div class="stepper" role="group" aria-labelledby="l-fc"><button type="button" data-f="ch" data-d="-1" aria-label="Fewer">−</button><output data-fo="ch">2</output><button type="button" data-f="ch" data-d="1" aria-label="More">+</button></div></div>
    <div class="field"><span id="l-fi">Infants under 2</span><div class="stepper" role="group" aria-labelledby="l-fi"><button type="button" data-f="in" data-d="-1" aria-label="Fewer">−</button><output data-fo="in">0</output><button type="button" data-f="in" data-d="1" aria-label="More">+</button></div></div>
    <dl class="x3d-hud"><div><dt>Rooms you'd need</dt><dd data-fam-rooms>…</dd></div><div><dt>Vehicle</dt><dd data-fam-veh>…</dd></div><div class="wide"><dt>Adults' share, before child discounts</dt><dd class="num big" data-fam-total>…</dd></div></dl>
    <p class="small" data-fam-note></p>
    <a class="btn btn--wa" data-fam-wa href="{wa('Assalamu alaikum.')}"><svg aria-hidden="true"><use href="#i-wa"/></svg><span>Ask for a family quote</span></a>
  </div>
</div>"""
    rules = """<ul class="docs docs--3">
<li><b>Under 2</b><span>Fly free on a parent's lap. A small visa and hotel fee applies.</span></li>
<li><b>Ages 2 to 12</b><span>Discounted fares. Deafa quotes the exact amount with your dates.</span></li>
<li><b>Groups of 10 or more</b><span>A group discount, and a tailored quote usually within a day.</span></li></ul>"""
    side = f'<figure class="phero-photo"><img src="{root}img/group-room-makkah.webp" alt="A Deafa group in their hotel room in Makkah" fetchpriority="high"><figcaption>Photo: Deafa, from deafagroup.com</figcaption></figure>'
    body = (phero(root, [("Packages", "packages/"), ("Family Umrah", "packages/family.html")], "Family Umrah · by air", "Umrah with the whole family, at your own pace.",
                  "Private rooms, a car that waits for you, and a guide who knows that children need breaks. Choose 5, 8 or 10 days.",
                  side=side, facts=[("From, per person", "AED 2,999"), ("Under 2", "Free on the flight"), ("Groups of 10+", "Discount")],
                  ctas='<a class="btn" href="#size">Size up your family</a>')
            + sec("plans", 1, "Three lengths", "Pick how long you can stay.", body=f'<ol class="plans">{plans}</ol><p class="data-note">Prices per person from deafagroup.com, 18 Dec 2026. Hotels named on booking.</p>')
            + sec("size", 2, "Who's coming?", "Tap in your family. <em>Watch them line up.</em>", "We work out rooms and the right vehicle as you go. Children get discounted fares that Deafa confirms with your dates.", fam)
            + x3d.room("en", tier="silver", mode="air", start="triple", sid="family-room", root=root)
            + sec("kids", 3, "Children and groups", "The rules, simply.", body=rules + '<p class="small" style="margin-top:18px">Prefer the coach? Families can join the Wednesday coach with a private room. <a href="silver-bus.html">See Silver by coach</a>.</p>')
            + closing(root, h="Every family is different. Tell us yours.", msg="Assalamu alaikum. I would like a quote for Family Umrah."))
    return page("packages/family.html", "Family Umrah from the UAE", "Family Umrah packages: 5, 8 or 10 days.", f'<main id="main">{body}</main>')


# ================================================================== RAMADAN
RAMADAN_GROUPS = [
    ("middle", "Middle ten days", 11, 20, "Days 11 to 20. Quieter than the last ten, still Ramadan in the Haram."),
    ("last10", "The last ten nights", 21, 30, "Itikaf, the odd nights, and the search for Laylat al-Qadr."),
    ("eid-mak", "Eid in Makkah", 25, 31, "The last nights and Eid prayer at Masjid al-Haram."),
    ("eid-mad", "Eid in Madinah", 25, 31, "The last nights, then Eid at Masjid an-Nabawi."),
]


def ramadan():
    root = "../"
    # 30 nights of moon, drawn as SVG phases; night 31 = Eid
    moons = ""
    import math
    for n in range(1, 31):
        ph = n / 29.5
        k = math.cos(2 * math.pi * ph)  # 1 new, -1 full
        outer = 1 if ph < .5 else 0
        term = 0 if (ph < .25 or .5 <= ph < .75) else 1
        rx = max(.01, abs(k) * 9)
        d = f"M10 1 A9 9 0 0 {outer} 10 19 A{rx:.2f} 9 0 0 {term} 10 1Z"
        odd = " odd" if n >= 21 and n % 2 == 1 else ""
        moons += f'<li class="mn{odd}" data-n="{n}"><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" class="mn-bg"/><path d="{d}" class="mn-lit"/></svg><span class="num">{n}</span></li>'
    moons += '<li class="mn mn--eid" data-n="31"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M13 3a7.5 7.5 0 1 0 4 12.5A6 6 0 1 1 13 3z" class="mn-lit"/></svg><span>Eid</span></li>'
    groups = "".join(f'<button type="button" data-rg="{k}" data-a="{a}" data-b="{b}" aria-pressed="{str(i == 1).lower()}"><b>{n}</b><small>{d}</small></button>' for i, (k, n, a, b, d) in enumerate(RAMADAN_GROUPS))
    nights = f"""<div class="rmd reveal" data-ramadan>
  <div class="rmd-sky" aria-hidden="true"><span class="lantern"></span><span class="lantern l2"></span></div>
  <ol class="moons" aria-label="The nights of Ramadan">{moons}</ol>
  <div class="rmd-groups" role="group" aria-label="Ramadan groups">{groups}</div>
  <p class="rmd-say" data-rmd-say aria-live="polite"></p>
  <form class="rmd-form" data-rmd-form>
    <fieldset class="field"><legend>Travel</legend><div class="seg"><label><input type="radio" name="mode" value="coach" checked><span>Coach</span></label><label><input type="radio" name="mode" value="air"><span>Flight</span></label></div></fieldset>
    <fieldset class="field"><legend>Meals</legend><div class="seg"><label><input type="radio" name="meals" value="with suhoor and iftar" checked><span>Suhoor and iftar</span></label><label><input type="radio" name="meals" value="without meals"><span>No meals</span></label></div></fieldset>
    <div class="field"><span id="l-rp">People</span><div class="stepper" role="group" aria-labelledby="l-rp"><button type="button" data-rd="-1" aria-label="Fewer">−</button><output data-ro>2</output><button type="button" data-rd="1" aria-label="More">+</button></div></div>
    <a class="btn btn--wa" data-rmd-wa href="{wa('Assalamu alaikum.')}"><svg aria-hidden="true"><use href="#i-wa"/></svg><span>Register interest on WhatsApp</span></a>
  </form>
</div>"""
    body = (phero(root, [("Packages", "packages/"), ("Ramadan Umrah", "packages/ramadan.html")], "Ramadan Umrah 2027", "Ramadan in Makkah. <em>Choose your nights.</em>",
                  "Four groups, by coach or by air, with suhoor and iftar from Deafa's kitchen if you want them. Dates and prices are not published yet, and these groups fill first, so register your interest now.",
                  side='<div class="nightcard" aria-hidden="true"><svg viewBox="0 0 400 420"><defs><radialGradient id="ng" cx="50%" cy="20%"><stop offset="0" stop-color="#2d3a6b"/><stop offset="1" stop-color="#0f1424"/></radialGradient></defs><rect width="400" height="420" rx="26" fill="url(#ng)"/>' + "".join(f'<circle class="tw" style="--i:{i}" cx="{(i * 73) % 380 + 10}" cy="{(i * 41) % 220 + 14}" r="{1 + i % 3 * .6}" fill="#fff"/>' for i in range(34)) + '<path class="cres" d="M268 60a62 62 0 1 0 36 112 52 52 0 1 1-36-112z" fill="#f3dfae"/><path d="M0 330 Q60 300 100 320 L100 250 Q120 220 140 250 L140 310 Q200 280 260 310 L260 230 L270 180 L280 230 L280 312 Q340 290 400 320 V420 H0Z" fill="#0a0e1a"/><g class="lant"><line x1="90" y1="0" x2="90" y2="120" stroke="#c9a35a"/><rect x="76" y="120" width="28" height="44" rx="10" fill="#ffcf7a"/></g><g class="lant l2"><line x1="330" y1="0" x2="330" y2="200" stroke="#c9a35a"/><rect x="320" y="200" width="20" height="32" rx="8" fill="#ffcf7a"/></g></svg></div>',
                  facts=[("Groups", "4"), ("Meals", "Suhoor and iftar"), ("Prices", "Higher than the rest of the year"), ("Dates", 'Announced soon <span class="tbc">TBC</span>')],
                  ctas='<a class="btn" href="#nights">Pick your nights</a>')
            + f'<div class="rmd-band">{sec("nights", 1, "Thirty nights", "Tap a group to see <em>which nights you get.</em>", "The odd nights of the last ten are marked; many seek Laylat al-Qadr in them. The moon phases are drawn for illustration.", nights, cls="psec--night")}</div>'
            + sec("know", 2, "Good to know", "Before you register.", body="""<ul class="docs">
<li><b>Prices</b><span>Higher than the rest of the year, and published nearer the time.</span></li>
<li><b>Crowds</b><span>The last ten nights are the busiest days of the year in the Haram. Plan for long walks and full prayer halls.</span></li>
<li><b>Meals</b><span>"With food" means suhoor before Fajr and iftar at Maghrib, not three daytime meals.</span></li>
<li><b>Itikaf</b><span>Ask your guide about itikaf arrangements before you book.</span> </li></ul>""")
            + closing(root, h="Ramadan fills first. Be on the list.", msg="Assalamu alaikum. Please add me to the Ramadan Umrah 2027 list."))
    return page("packages/ramadan.html", "Ramadan Umrah 2027", "Register interest for Ramadan Umrah.", f'<main id="main">{body}</main>')


# ================================================================== DEPARTURES
def departures_page():
    root = ""
    deps = departures(30)
    nxt_bus = next(d for d, m in deps if m == "bus")
    nxt_air = next(d for d, m in deps if m == "air")
    months = {}
    for d, m in deps:
        months.setdefault((d.year, d.month), []).append((d, m))
    lst = ""
    for (y, mo), items in months.items():
        rows = ""
        for d, m in items:
            bus = m == "bus"
            back = d + dt.timedelta(days=10 if bus else 8)
            price = aed(FROM_BUS if bus else FROM_AIR)
            msg = f"Assalamu alaikum. I would like to hold a seat on the {'coach' if bus else 'flight'} leaving {d.strftime('%A %-d %B %Y')}."
            rows += f"""<li class="dl-row" data-row-mode="{m}"><span class="dl-day"><b class="num">{d.day}</b><small>{d.strftime('%a')}</small></span>
<span class="dl-what"><span class="r-mode {m}"><svg aria-hidden="true"><use href="#i-{'bus' if bus else 'plane'}"/></svg>{'Coach' if bus else 'Flight'}</span><small>{'Sharjah 8:00 · Dubai 9:00' if bus else 'Flight times on booking'} · home {back.strftime('%a %-d %b')}</small></span>
<span class="dl-seats" data-seats aria-label="Seats: ask"><i></i><i></i><i></i><i></i><i></i><small>Seats {tbc('live')}</small></span>
<span class="r-price"><small>from</small> <b class="num">AED {price}</b></span>
<a class="r-go" href="{wa(msg)}" aria-label="Hold a seat, {d.strftime('%A %-d %B')}"><span>Hold a seat</span><svg aria-hidden="true"><use href="#i-arrow"/></svg></a></li>"""
        lst += f'<div class="dl-month reveal"><h3 class="dl-m">{dt.date(y, mo, 1).strftime("%B %Y")}</h3><ol class="dl">{rows}</ol></div>'
    count = f"""<div class="countdown" data-countdown data-bus="{nxt_bus.isoformat()}T08:00:00+04:00" data-air="{nxt_air.isoformat()}T10:00:00+04:00">
  <p class="small"><span class="nl-bus">Next coach leaves Sharjah</span><span class="nl-air">Next flight leaves the UAE</span></p>
  <div class="cd num" aria-live="off"><span><b data-cd="d">0</b><small>days</small></span><span><b data-cd="h">0</b><small>hours</small></span><span><b data-cd="m">0</b><small>minutes</small></span><span><b data-cd="s">0</b><small>seconds</small></span></div>
  <p class="small"><span class="nl-bus">{nxt_bus.strftime('%A %-d %B')}, 8:00 · Sharjah</span><span class="nl-air">{nxt_air.strftime('%A %-d %B')} · times on booking {tbc()}</span></p>
</div>"""
    toggle = '<div class="seg2 dl-toggle" role="group" aria-label="Show"><button type="button" data-mode="bus" aria-pressed="true"><svg aria-hidden="true" width="18" height="18"><use href="#i-bus"/></svg> Coach</button><button type="button" data-mode="air" aria-pressed="false"><svg aria-hidden="true" width="18" height="18"><use href="#i-plane"/></svg> Flight</button></div>'
    body = (phero(root, [("Departures", "departures.html")], "Departure dates", "A coach every Wednesday. <em>A flight every Thursday.</em>",
                  "Pick a date, hold a seat on WhatsApp, and pay the deposit when Deafa confirms. Coaches leave Sharjah at 8:00 and Dubai at 9:00.",
                  side=count + toggle)
            + f'<section class="psec psec--flush" aria-label="Coach or plane"><div class="wrap">{vehicles.vignette(T)}</div></section>'
            + sec("list", 1, "The next three months", "Every departure, with the day you come home.", "Seat counts are a placeholder until Deafa's booking system can feed them.", lst + '<p class="data-note">Weekly pattern from deafagroup.com. Ramadan, Eid and Hajj season change the schedule; Deafa confirms every date.</p>')
            + B.cal(T)
            + closing(root, msg="Assalamu alaikum. Which departures still have seats?"))
    return page("departures.html", "Umrah departure dates from the UAE", "Every coach and flight date.", f'<main id="main" class="page-dep">{body}</main>')


# ================================================================== HOTELS
OWN_HOTELS = [
    ("Anwar Al Deafah", "Makkah", 3, 200, None, None),
    ("Nada Al Deafah", "Makkah", 3, 200, None, None),
    ("Waha Al Deafah", "Makkah", 3, 500, "silver", "hotel-waha-al-deafah"),
    ("Basma Al Diyafah", "Makkah", 3, 500, None, None),
    ("Waref Al Deafah", "Makkah", 2, 650, "bronze", "hotel-waref-lobby"),
    ("Burj Al Deafah", "Makkah", 2, 750, "bronze", "hotel-burj-al-deafah-640"),
    ("Riyadh Al Diyafah", "Makkah", 2, 750, None, None),
    ("Taiba Al Diyafah", "Madinah", 3, 1200, None, None),
    ("Abraj Al Deafa", "Madinah", 1, None, None, None),
]
PARTNER_HOTELS = [("Elaf Al Diamond", "Makkah", 3, 300, "gold"), ("Johra Mayassar", "Makkah", 0, 1500, "budget"), ("Rawafed Al Asimah", "Makkah", 0, None, "budget"), ("Jood Al Marjan", "Madinah", 0, None, "budget")]


def hotels_page():
    root = ""
    import math
    # radial map: the Haram in the middle, rings every 250 m, each hotel at its distance
    pins, cards = "", ""
    allh = [(n, c, s, d, t, img, True) for n, c, s, d, t, img in OWN_HOTELS] + [(n, c, s, d, t, None, False) for n, c, s, d, t in PARTNER_HOTELS]
    mk = [h for h in allh if h[1] == "Makkah" and h[3]]
    for i, (n, c, s, d, t, img, own) in enumerate(mk):
        a = -math.pi / 2 + i * (2 * math.pi / len(mk)) + .3
        r = 40 + d / 1500 * 250
        x, y = 300 + math.cos(a) * r, 300 + math.sin(a) * r
        lx = 14 if math.cos(a) >= 0 else -14
        pins += f'<g class="hp hp--{t or "own"}" data-h="{i}" style="--d:{d}" tabindex="0" role="button" aria-label="{n}, {d} m"><line x1="300" y1="300" x2="{x:.1f}" y2="{y:.1f}"/><circle cx="{x:.1f}" cy="{y:.1f}" r="8"/><text x="{x + lx:.1f}" y="{y + 4:.1f}" text-anchor="{"start" if lx > 0 else "end"}">{n}</text></g>'
    rings = "".join(f'<circle cx="300" cy="300" r="{40 + m / 1500 * 250:.1f}" class="ring"/><text x="{300 + 40 + m / 1500 * 250 + 4:.1f}" y="296" class="ring-t">{f"{m} m" if m < 1000 else f"{m / 1000:g} km"}</text>' for m in (250, 500, 750, 1000, 1500))
    dmap = f"""<div class="dmap reveal" data-dmap>
  <svg viewBox="0 0 600 600" role="group" aria-label="Deafa's Makkah hotels by distance from the Haram">
    {rings}
    <g class="walker"><circle r="5" cx="300" cy="300"/></g>
    <rect x="286" y="286" width="28" height="28" rx="3" class="kaaba-dot" transform="rotate(25 300 300)"/>
    <text x="300" y="336" text-anchor="middle" class="ring-t ring-t--h">Masjid al-Haram</text>
    {pins}
  </svg>
  <div class="dmap-side"><p class="eyebrow">Tap a hotel</p><p class="dmap-name" data-dmap-name>Anwar Al Deafah</p><p class="small" data-dmap-meta>…</p>
    <dl class="x3d-hud"><div><dt>To the Haram</dt><dd class="num big" data-dmap-dist>…</dd></div><div><dt>Walking</dt><dd data-dmap-walk>…</dd></div><div class="wide"><dt>Ten walks a day (five prayers, there and back)</dt><dd data-dmap-day>…</dd></div></dl>
    <p class="small">Distances are Deafa's own figures. Not a map: angles are spread for reading.</p></div>
</div>"""
    data = [dict(n=n, c=c, s=s, d=d, t=t or "", own=own) for n, c, s, d, t, img, own in mk]
    dmap = dmap.replace('<div class="dmap reveal" data-dmap>', f'<div class="dmap reveal" data-dmap=\'{j(data)}\'>')
    for n, c, s, d, t, img, own in allh:
        im = f'<img src="{root}img/{img}.webp" alt="{n}" loading="lazy" decoding="async">' if img else ph(n, "4/3")
        tag = f'<span class="h-tier h-tier--{t}">{TIER_NAME[t]}</span>' if t else ""
        dist = f"{d:,} m" if d else ("Shuttle" if c == "Makkah" or n.startswith("Abraj") else "TBC")
        cards += f"""<article class="hotel hcard reveal" data-city="{c.lower()}" data-own="{'own' if own else 'partner'}"><div class="hotel-img">{im}</div><div class="b">{tag}<span class="dist num">{dist}</span><h3 class="h3">{n}</h3><p class="small">{c} · {'★' * s if s else 'Stars TBC'} · {'run by Deafa' if own else 'partner hotel'}</p></div></article>"""
    filt = '<div class="seg2 seg2--3 hfilter" role="group" aria-label="Show hotels in"><button type="button" data-hf="all" aria-pressed="true">All</button><button type="button" data-hf="makkah" aria-pressed="false">Makkah</button><button type="button" data-hf="madinah" aria-pressed="false">Madinah</button></div>'
    body = (phero(root, [("Hotels", "hotels.html")], "Hotels", "Nine hotels Deafa runs itself.",
                  "Most Umrah companies rent rooms. Deafa started in hospitality and runs its own hotels in Makkah and Madinah, so the room you are shown is the room you get, and someone from Deafa is downstairs.",
                  side=f'<figure class="phero-photo"><img src="{root}img/hotel-waref-lobby.webp" alt="The lobby of Waref Al Deafah, Makkah" fetchpriority="high"><figcaption>Waref Al Deafah. Photo: Deafa</figcaption></figure>',
                  facts=[("Deafa-run hotels", "9"), ("Closest", "About 200 m"), ("Cities", "Makkah, Madinah")])
            + sec("distance", 1, "How far, really", "Every hotel, <em>measured from the Haram.</em>", "Five prayers a day can mean ten walks. Tap a hotel to see what that adds up to.", dmap)
            + x3d.drone("en", start="bronze", sid="fly")
            + sec("all", 2, "All hotels", "Where you could stay.", "Your hotel is assigned by tier and availability, and confirmed before you leave.", filt + f'<div class="hotels hotels--grid">{cards}</div><p class="data-note">Photos are Deafa\'s own where they publish one; grey boxes are placeholders for Deafa\'s Makkah team to fill.</p>')
            + x3d.room("en", tier="bronze", start="quad", sid="rooms", root=root)
            + closing(root, h="Want a particular hotel?", lede="Ask before you book. Deafa tells you what is free on your dates.", msg="Assalamu alaikum. Which Deafa hotel is free on my dates?"))
    return page("hotels.html", "Deafa hotels in Makkah and Madinah", "Deafa's own hotels by distance from the Haram.", f'<main id="main">{body}</main>')


# ================================================================== VISA
def visa():
    root = ""
    vis = [("10 days", 499, "Umrah e-visa"), ("15 days", 509, "Umrah e-visa"), ("21 days", 519, "Umrah e-visa"), ("1 year", 599, "Saudi tourist visa")]
    vbtn = "".join(f'<button type="button" data-v="{i}" data-days="{[10, 15, 21, 365][i]}" aria-pressed="{str(i == 0).lower()}"><b>{a}</b><small class="num">AED {p}</small></button>' for i, (a, p, d) in enumerate(vis))
    picker = f"""<div class="vpick reveal" data-vpick='{j([dict(n=a, p=p, d=d) for a, p, d in vis])}'>
  <div class="vpick-q"><label class="field"><span>How many days will you stay in Saudi Arabia?</span><input type="range" min="3" max="90" value="12" data-vdays aria-describedby="vdays-out"></label><p class="vdays num" id="vdays-out"><b data-vdays-out>12</b> days</p>
  <div class="seg2 seg2--4" role="group" aria-label="Visa">{vbtn}</div></div>
  <div class="vpick-a"><div class="vcard" data-vcard><span class="vcard-k">Kingdom of Saudi Arabia</span><b data-vname>Umrah e-visa · 10 days</b><span class="num vcard-p" data-vprice>AED 499</span><span class="small" data-vwhy>…</span><span class="vcard-chip" aria-hidden="true"></span></div>
  <a class="btn btn--wa" data-vwa href="{wa('Assalamu alaikum.')}"><svg aria-hidden="true"><use href="#i-wa"/></svg><span>Apply on WhatsApp</span></a></div>
</div>"""
    docs = flipdocs(include_res=True)
    steps = """<ol class="vsteps reveal">
<li><b>Send documents</b><span>On WhatsApp, as clear photos.</span></li>
<li><b>We apply</b><span>Deafa files your visa and books your first transport leg, which the rules require.</span></li>
<li><b>Visa issued</b><span>Usually 24 to 48 hours.</span></li>
<li><b>Arrive</b><span>Fingerprints and photo are taken at the border or airport.</span></li></ol>"""
    fines = [("Leaving the first booked transport route", "SAR 250"), ("Changing transport without Naqaaba approval", "SAR 200 + fees"), ("Overstaying the visa", "SAR 1,000"), ("Staying somewhere not registered on Nusuk", "SAR 10,000")]
    ftab = '<div class="fines reveal">' + "".join(f'<div class="fine"><span>{a}</span><b class="num">{b}</b></div>' for a, b in fines) + "</div>"
    rules = """<ul class="docs">
<li><b>Return transport confirmed</b><span>You need proof of how you are leaving.</span></li>
<li><b>Arrive on your stated date</b><span>Entering on a different date can void the visa.</span></li>
<li><b>Book the first leg with the visa</b><span>Transport from the border or airport to your hotel.</span></li>
<li><b>Carry your Nusuk confirmation</b><span>On your phone and printed.</span></li></ul>"""
    body = (phero(root, [("Services", "visa.html"), ("Umrah and Saudi visas", "visa.html")], "Visa services", "Your Umrah visa, <em>in 24 to 48 hours.</em>",
                  "Send your documents on WhatsApp. Deafa applies, books the first transport leg the rules require, and tells you when it is issued. No mahram details are needed.",
                  side='<div class="pport" aria-hidden="true"><div class="pport-book"><div class="pport-cover"><i></i><b>PASSPORT</b></div><div class="pport-page"><span class="pport-k">Umrah e-visa</span><span class="pport-l"></span><span class="pport-l s"></span><span class="pport-l"></span><span class="pport-stamp">APPROVED<small>24–48 h</small></span></div></div></div>',
                  facts=[("Umrah e-visa", "From AED 499"), ("Tourist visa, 1 year", "AED 599"), ("Usually issued", "24 to 48 hours")],
                  ctas='<a class="btn" href="#pick">Which visa do I need?</a>')
            + sec("pick", 1, "Which visa", "Slide to your stay. <em>We pick the visa.</em>", body=picker + '<p class="data-note">Prices from deafagroup.com, 18 Dec 2026. Visa rules change; Deafa confirms what applies to your nationality when you apply.</p>')
            + sec("docs", 2, "Documents", "Four things. <em>Tap each card.</em>", "Flip a card to see what a good one looks like, and tick it when it's ready.", docs)
            + sec("steps", 3, "How it works", "From WhatsApp to the border.", body=steps)
            + sec("rules", 4, "Rules and fines", "Keep these and there is nothing to pay.", "Saudi rules for Umrah visas, as Deafa lists them. Fines are per person.", rules + ftab)
            + closing(root, h="Ready to apply?", msg="Assalamu alaikum. I would like to apply for an Umrah visa."))
    return page("visa.html", "Umrah and Saudi visas from the UAE", "Umrah visa from AED 499, issued in 24 to 48 hours.", f'<main id="main">{body}</main>')


def flipdocs(include_res=False):
    cards = [
        ("passport", "Passport", "Valid for at least 6 months from the day you travel.", '<span class="fd-pp"><i></i><b>PASSPORT</b><em></em></span>', "Check the expiry date, not the issue date. Six months from travel, not from booking."),
        ("photo", "Photo", "Recent, on a plain white background.", '<span class="fd-photo"><i></i></span>', "Face the camera, no glasses, no shadows, white wall behind. A phone photo is fine."),
        ("eid", "Emirates ID", "Both sides, clearly readable.", '<span class="fd-id"><i></i><b></b><em></em></span>', "Photograph the front and the back, flat, with no glare over the numbers."),
        ("vax", "Meningitis ACYW", "Vaccine at least 10 days before you arrive.", '<span class="fd-vax"><i></i></span>', "Book it at any UAE clinic. Keep the certificate with your passport."),
    ]
    if include_res:
        cards.insert(3, ("res", "UAE residence visa", "Valid for at least 3 months.", '<span class="fd-id fd-id--res"><i></i><b></b><em></em></span>', "Look at the date in your passport or on the ICP app."))
    out = ""
    for i, (k, a, b, art, tip) in enumerate(cards):
        warn = " fdoc--warn" if k == "vax" else ""
        out += f"""<li class="fdoc{warn} reveal" style="--i:{i}"><div class="fdoc-in"><button type="button" class="fdoc-face" aria-label="Flip: {a}">{art}<b>{a}</b><span>{b}</span><small>Tap to flip</small></button>
<div class="fdoc-back"><p>{tip}</p><label class="fdoc-tick"><input type="checkbox" data-doc="{k}"> I have this ready</label></div></div></li>"""
    return f'<div class="fdocs-wrap"><ol class="fdocs">{out}</ol><p class="fdocs-done" data-docs-done aria-live="polite"><b class="num" data-docs-n>0</b> of {len(cards)} ready</p></div>'


# ================================================================== TRANSPORT
def transport():
    root = ""
    rate_rows = "".join(f'<tr><th scope="row">{n}</th>' + "".join(f'<td class="num">{v:,}</td>' for v in r) + "</tr>" for _, n, r in x3d.TRANSFERS)
    table = f"""<div class="cmp-scroll reveal" tabindex="0" role="region" aria-label="Transport rates"><table class="cmp cmp--price"><thead><tr><td></td><th scope="col">Sedan<span>3–4</span></th><th scope="col">7-seater</th><th scope="col">GMC VIP<span>5–7</span></th><th scope="col">12-seater</th></tr></thead><tbody>{rate_rows}</tbody></table></div>
<p class="data-note">SAR per vehicle, not per person, from deafagroup.com on 18 Dec 2026. Not valid in Ramadan, Hajj or Eid, when prices rise.</p>"""
    extras = [("Nusuk-registered vehicle", 49), ("Stop at Wadi al-Jinn", 129), ("Route via Badr", 179), ("Waiting, after 2 hours", "79 an hour"), ("Pick-up from the Hajj Terminal", 119)]
    ex = '<ul class="extras reveal">' + "".join(f'<li><span>{a}</span><b class="num">SAR {b}</b></li>' for a, b in extras) + "</ul>"
    zi = [("Makkah", ["Jabal al-Nour and the Cave of Hira", "Jabal Thawr", "Arafat and Jabal al-Rahmah", "Muzdalifah and Mina", "Masjid al-Jinn"]),
          ("Madinah", ["Masjid Quba", "Uhud and the martyrs' graves", "Masjid al-Qiblatain", "The Seven Mosques", "Date farms"]),
          ("3-in-1 Makkah tour", ["The Kiswah factory", "The Two Holy Mosques museum", "Hudaibiya"])]
    zcards = "".join(f'<div class="zcard reveal" style="--i:{i}"><h3>{c}</h3><ol>{"".join(f"<li>{p}</li>" for p in ps)}</ol></div>' for i, (c, ps) in enumerate(zi))
    rmap = route_map()
    body = (phero(root, [("Services", "visa.html"), ("Transport and ziyarat", "transport.html")], "Transport in Saudi Arabia", "A car that waits for you.",
                  "Airport pick-ups, Makkah to Madinah, ziyarat and Taif, in a sedan, a 7-seater, a GMC or a 12-seater. You pay per vehicle, so a full car costs less each.",
                  side=rmap, facts=[("Jeddah Airport to Makkah", "From SAR 259"), ("Makkah to Madinah", "From SAR 379")])
            + sec("pick", 1, "Choose a vehicle", "Pick a car. <em>Watch your group get in.</em>", "Choose the trip and your group size. The roof lifts so you can see who sits where, and the price splits between you.", x3d.fleet())
            + sec("rates", 2, "All rates", "Every trip, every vehicle.", body=table)
            + sec("extras", 3, "Extras", "Small add-ons.", body=ex)
            + sec("ziyarat", 4, "Ziyarat", "The places your guide takes you.", "Ziyarat in Makkah and Madinah is included in every package. Private tours are priced above.", f'<div class="zcards">{zcards}</div>')
            + closing(root, h="Need a car on a date?", msg="Assalamu alaikum. I need transport in Saudi Arabia."))
    return page("transport.html", "Transport and ziyarat in Saudi Arabia", "Cars, GMCs and 12-seaters in Makkah and Madinah.", f'<main id="main">{body}</main>')


def route_map():
    """A small SVG map: Jeddah, Makkah, Madinah, Taif, with animated routes."""
    P = {"jed": (90, 250, "Jeddah"), "mak": (170, 270, "Makkah"), "taif": (250, 300, "Taif"), "mad": (190, 60, "Madinah")}
    paths = [("jed", "mak", "M90 250 Q130 255 170 270"), ("mak", "mad", "M170 270 Q150 160 190 60"), ("jed", "mad", "M90 250 Q110 140 190 60"), ("mak", "taif", "M170 270 Q210 280 250 300")]
    ps = "".join(f'<path d="{d}" class="rm-p" style="--i:{i}"/><path d="{d}" class="rm-run" style="--i:{i}"/>' for i, (_, _, d) in enumerate(paths))
    dots = "".join(f'<g class="rm-c{" rm-c--holy" if k in ("mak", "mad") else ""}"><circle cx="{x}" cy="{y}" r="{7 if k in ("mak", "mad") else 5}"/><text x="{x + 12}" y="{y + 5}">{n}</text></g>' for k, (x, y, n) in P.items())
    return f'<figure class="rmap" aria-hidden="true"><svg viewBox="0 0 320 340"><path d="M40 10 L120 0 L320 60 L320 340 L60 340 L30 200 Z" class="rm-land"/><path d="M0 0 L40 10 L30 200 L60 340 L0 340Z" class="rm-sea"/>{ps}{dots}</svg><figcaption class="small">Not to scale.</figcaption></figure>'


# ================================================================== CATERING
def catering():
    root = ""
    meals = ["breakfast", "lunch", "dinner"]
    data = {t: dict(zip(meals, PACKAGES[t]["menu"])) for t in TIER_ORDER}
    tb = "".join(f'<button type="button" data-ct="{t}" aria-pressed="{str(t == "silver").lower()}">{TIER_NAME[t]}{"<small>TBC</small>" if PACKAGES[t].get("menu_tbc") else ""}</button>' for t in TIER_ORDER)
    mb = "".join(f'<button type="button" data-cm="{m}" aria-pressed="{str(m == "lunch").lower()}">{m.title()}<small>{["Before Fajr to 9:00", "After Dhuhr", "After Isha"][i]}</small></button>' for i, m in enumerate(meals))
    plate = f"""<div class="thali reveal" data-thali='{j(data)}'>
  <div class="thali-stage" aria-hidden="true">
    <div class="plate"><i class="steam"></i><i class="steam s2"></i><i class="steam s3"></i><div class="bowls" data-bowls></div></div>
  </div>
  <div class="thali-ctl">
    <p class="x3d-lab">Tier</p><div class="seg2 seg2--4" role="group" aria-label="Tier">{tb}</div>
    <p class="x3d-lab">Meal</p><div class="seg2 seg2--3" role="group" aria-label="Meal">{mb}</div>
    <ul class="thali-list" data-thali-list aria-live="polite"></ul>
    <p class="small" data-thali-note></p>
  </div>
</div>"""
    facts = """<ul class="docs">
<li><b>Cooked by Deafa's own Indian cooks</b><span>In Nusuk-approved kitchens in Makkah and Madinah.</span></li>
<li><b>Buffet, three times a day</b><span>Breakfast, lunch and dinner, on the "with meals" price.</span></li>
<li><b>Veg and non-veg</b><span>Every meal has both.</span></li>
<li><b>Not on the road</b><span>No meals during transfers or at the border; bring snacks for the coach.</span></li></ul>"""
    body = (phero(root, [("Services", "visa.html"), ("Catering", "catering.html")], "Catering", "Food that tastes like home, <em>three times a day.</em>",
                  "Deafa's own Indian cooks prepare a halal buffet in Makkah and Madinah. Each tier has its own menu; choose with or without meals when you book.",
                  side='<div class="thali-stage thali-stage--hero" aria-hidden="true"><div class="plate"><i class="steam"></i><i class="steam s2"></i><div class="bowls">' + "".join(f'<i class="bowl" style="--i:{i};--x:{x};--y:{y};--f:{c}"></i>' for i, (x, y, c) in enumerate([(0, -24, "#a9471f"), (-24, -6, "#e0a83a"), (24, -6, "#6e8a3a"), (-15, 20, "#f6f1e3"), (15, 20, "#e9c79a"), (0, 0, "#f3d9a4")])) + '</div></div></div>',
                  facts=[("Meals a day", "3"), ("Kitchens", "Nusuk-approved"), ("Adds", "About AED 100 a person")])
            + sec("menu", 1, "The menus", "Pick a tier and a meal. <em>Watch the plate fill.</em>", body=plate + '<p class="data-note">Bronze and Silver menus from deafagroup.com, 18 Dec 2026. Budget and Gold menus are drafts until Deafa confirms them.</p>')
            + sec("how", 2, "How it works", "The kitchen, plainly.", body=facts)
            + closing(root, h="Special diet?", lede="Diabetic, soft food for elderly parents, no chilli for children: ask, and Deafa tells you what the kitchen can do.", msg="Assalamu alaikum. I have a question about meals."))
    return page("catering.html", "Catering on Deafa Umrah packages", "Indian buffet meals three times a day.", f'<main id="main">{body}</main>')


# ================================================================== GUIDES
GUIDES = [
    ("how-to-perform-umrah", "How to perform Umrah", "Ihram, Tawaf, Sa'i and the haircut, with Tawaf and Sa'i you can walk in 3D.", "8 min"),
    ("dubai-to-makkah-by-road", "Dubai to Makkah by road", "What 2,000 km and 26 hours on the coach are really like.", "6 min"),
    ("bus-vs-flight", "Coach or flight?", "Price, time and comfort, and a race you can watch.", "4 min"),
    ("documents-required", "Documents you need", "Passport, photo, Emirates ID and the vaccine, checked off one by one.", "3 min"),
    ("packing-checklist", "Packing checklist", "Everything for the bag, ticked off as you pack.", "5 min"),
]


def guides_index():
    root = "../"
    art = {"how-to-perform-umrah": '<svg viewBox="0 0 120 80"><ellipse cx="60" cy="44" rx="46" ry="22" class="ga-ring"/><rect x="48" y="22" width="24" height="26" class="ga-k"/><rect x="48" y="28" width="24" height="3" class="ga-b"/><circle r="4" class="ga-dot"><animateMotion dur="5s" repeatCount="indefinite" path="M60 66 A46 22 0 1 1 60.1 66"/></circle></svg>',
           "dubai-to-makkah-by-road": '<svg viewBox="0 0 120 80"><path d="M10 60 C40 20 80 70 110 25" class="ga-road"/><circle r="4" class="ga-dot"><animateMotion dur="4s" repeatCount="indefinite" path="M10 60 C40 20 80 70 110 25"/></circle></svg>',
           "bus-vs-flight": '<svg viewBox="0 0 120 80"><path d="M10 64 H110" class="ga-road"/><path d="M10 30 Q60 0 110 30" class="ga-air"/><rect width="12" height="7" rx="2" class="ga-dot" y="-4"><animateMotion dur="6s" repeatCount="indefinite" path="M10 64 H110"/></rect><circle r="3.5" class="ga-dot2"><animateMotion dur="2.4s" repeatCount="indefinite" path="M10 30 Q60 0 110 30"/></circle></svg>',
           "documents-required": '<svg viewBox="0 0 120 80"><rect x="22" y="18" width="34" height="46" rx="4" class="ga-k"/><rect x="62" y="26" width="40" height="26" rx="4" class="ga-card"/><path d="M70 60 l6 6 12-12" class="ga-tick"/></svg>',
           "packing-checklist": '<svg viewBox="0 0 120 80"><rect x="30" y="22" width="60" height="44" rx="6" class="ga-card"/><path d="M50 22v-8h20v8" class="ga-road"/><path d="M44 44 l8 8 16-16" class="ga-tick"/></svg>'}
    cards = "".join(f'<li class="gcard reveal" style="--i:{i}"><a href="{k}.html"><span class="gcard-art" aria-hidden="true">{art[k]}</span><span class="gcard-b"><b>{n}</b><span class="small">{d}</span><span class="gcard-t">{m} read</span></span></a></li>' for i, (k, n, d, m) in enumerate(GUIDES))
    body = (phero(root, [("Guides", "guides/")], "Guides", "Plain answers, <em>before you go.</em>", "Written for first-time pilgrims from the UAE, and for the family members helping them get ready.")
            + f'<section class="psec psec--flush" aria-label="Guides"><div class="wrap"><ol class="gcards">{cards}</ol></div></section>'
            + closing(root))
    return page("guides/index.html", "Umrah guides", "Umrah guides for pilgrims from the UAE.", f'<main id="main">{body}</main>', here="guides/")


def guide_shell(slug, eyebrow, h1, lede, content, toc):
    root = "../"
    n = [g for g in GUIDES if g[0] == slug][0]
    others = "".join(f'<li><a href="{k}.html"><b>{t}</b><span class="small">{d}</span></a></li>' for k, t, d, _ in GUIDES if k != slug)[:]
    tocs = "".join(f'<li><a href="#{a}">{b}</a></li>' for a, b in toc)
    body = (phero(root, [("Guides", "guides/"), (n[1], f"guides/{slug}.html")], eyebrow, h1, lede, facts=[("Reading time", n[3]), ("Reviewed by", f'Deafa guides {tbc()}')])
            + f"""<div class="wrap guide"><aside class="guide-toc"><p class="eyebrow">On this page</p><ol>{tocs}</ol><div class="guide-progress" aria-hidden="true"><i></i></div></aside>
<article class="guide-body">{content}</article></div>
<section class="psec"><div class="wrap"><p class="eyebrow">More guides</p><ul class="more-guides">{others}</ul></div></section>"""
            + closing(root))
    return page(f"guides/{slug}.html", n[1], n[2], f'<main id="main">{body}</main>', here="guides/")


def g_umrah():
    steps = [
        ("ihram", "1. Ihram, at or before the Meeqat",
         "<p>Before the Meeqat, men bathe and put on the two white sheets of ihram; women wear modest everyday clothes with the face and hands uncovered. Make your intention for Umrah and begin the Talbiyah:</p><blockquote lang=\"ar\" dir=\"rtl\">لبيك اللهم لبيك</blockquote><p><em>Labbayk Allahumma labbayk</em>, \"Here I am, O Allah, here I am.\" Keep repeating it until you reach the Haram.</p><p>On the coach the Meeqat is <b>Qarn al-Manazil</b>, and the coach stops there. On a flight, change before boarding and make your intention when the crew announces the Meeqat.</p>"
         "<ul class=\"docs\"><li><b>In ihram, avoid</b><span>Perfume, cutting hair or nails, and, for men, stitched clothes and covering the head.</span></li><li><b>Fine to do</b><span>Shower without scent, change your ihram, use an umbrella, wear a belt for money.</span></li></ul>"),
        ("tawaf", "2. Tawaf: seven rounds of the Kaaba", "<p>Walk seven rounds anticlockwise with the Kaaba on your left, starting and ending at the line level with the Black Stone. Men uncover the right shoulder for Tawaf. Use the model below: walk it round by round, and read what to do at each point.</p>"),
        ("prayer", "3. Two rak'ahs and Zamzam", "<p>After the seventh round, pray two rak'ahs behind Maqam Ibrahim if there is space, or anywhere in the mosque if not. Then drink Zamzam; the coolers are everywhere along the walls.</p>"),
        ("sai", "4. Sa'i: seven walks between Safa and Marwa", "<p>Go to Safa, face the Kaaba and make du'a. Walk to Marwa: that is one. Back to Safa is two. Finish on Marwa after the seventh. Men walk briskly between the green lights. Switch the model to <b>Sa'i</b> to walk it.</p>"),
        ("hair", "5. Shave or shorten the hair", "<p>Men shave the head or cut it short all over; shaving is better. Women cut about a fingertip's length from the end of the hair. Your Umrah is complete and the ihram restrictions end.</p>"),
    ]
    content = ""
    for i, (a, h, b) in enumerate(steps):
        content += f'<section id="{a}" class="gsec"><h2 class="h3 gh">{h}</h2>{b}</section>'
        if a == "tawaf":
            content += x3d.rites()
    content += '<p class="data-note">A summary for first-time pilgrims, not a fatwa. Your Deafa guide walks you through each step on the day. Content to be checked by Deafa\'s scholars before publishing.</p>'
    return guide_shell("how-to-perform-umrah", "Guide · Step by step", "How to perform Umrah, <em>step by step.</em>",
                       "Five steps, from putting on ihram to the haircut. Tawaf and Sa'i are in 3D below: walk each round and read what to do as you go.",
                       content, [(a, h.split(". ", 1)[1].split(":")[0]) for a, h, _ in steps])


def g_road():
    hours = [("0", "Wed 8:00 · Sharjah", "Board. Dubai pick-up at 9:00. Bags under the coach, a small bag with you."),
             ("4", "Al Ghuwaifat border", "Out of the UAE, into Saudi Arabia. Passports and fingerprints; it can take one to three hours."),
             ("10", "Evening · desert road", "Prayer and food stops at service stations. Food on the road is not included: bring snacks and water."),
             ("15", "Night · near Riyadh", "A longer rest. Sleep as you can; a neck pillow helps."),
             ("22", "Thu morning · Qarn al-Manazil", "The Meeqat. Ihram on, intention made, Talbiyah begins."),
             ("26", "Thu · Makkah", "Check in, rest, then perform Umrah together with your guide.")]
    tl = "".join(f'<li class="rt-step reveal" style="--h:{h}"><span class="rt-h num">+{h} h</span><b>{a}</b><p>{b}</p></li>' for h, a, b in hours)
    content = f"""<section id="timeline" class="gsec"><h2 class="h3 gh">Hour by hour</h2><p>The coach covers about 2,000 km. Times are typical; the border sets the pace.</p><ol class="rtl-steps">{tl}</ol></section>
<section id="ride" class="gsec"><h2 class="h3 gh">Ride along</h2><p>Press <b>Ride the coach</b> and the camera sits behind it all the way.</p></section>
{x3d.route("en", sid="ride-3d")}
<section id="tips" class="gsec"><h2 class="h3 gh">Tips from people who have done it</h2><ul class="docs"><li><b>Wear ihram later</b><span>Travel in normal clothes; the coach stops at the Meeqat to change.</span></li><li><b>Keep documents on you</b><span>Passport and Emirates ID in a pouch, not in the bag under the coach.</span></li><li><b>Power</b><span>A power bank; sockets on the coach are not guaranteed {tbc()}.</span></li><li><b>Older parents</b><span>Ask for seats near the front, and think about the flight instead.</span></li></ul></section>"""
    return guide_shell("dubai-to-makkah-by-road", "Guide · By coach", "Dubai to Makkah by road.", "What the 26-hour coach journey is really like, from the Sharjah pick-up to the Makkah check-in.",
                       content, [("timeline", "Hour by hour"), ("ride", "Ride along"), ("tips", "Tips")])


def g_bvf():
    rows = [("Price, from", f"AED {aed(FROM_BUS)}", f"AED {aed(FROM_AIR)}"), ("Door to hotel", "About 26 hours", "About 7 hours"), ("Days away", "11", "9"), ("Leaves", "Wednesday", "Thursday"),
            ("Best for", "Families with time, the best price", "Elderly parents, short leave"), ("Ihram", "At Qarn al-Manazil, coach stops", "Before boarding")]
    tab = '<div class="cmp-scroll" tabindex="0" role="region" aria-label="Coach and flight compared"><table class="cmp"><thead><tr><td></td><th scope="col">Coach</th><th scope="col">Flight</th></tr></thead><tbody>' + "".join(f'<tr><th scope="row">{a}</th><td>{b}</td><td>{c}</td></tr>' for a, b, c in rows) + "</tbody></table></div>"
    content = f"""<section id="race" class="gsec"><h2 class="h3 gh">Watch them race</h2><p>Both leave the UAE at the same time. Press play.</p></section>{x3d.route("en", sid="race-3d")}
<section id="table" class="gsec"><h2 class="h3 gh">Side by side</h2>{tab}</section>
<section id="choose" class="gsec"><h2 class="h3 gh">How to choose</h2><p>If the price matters most and you have the days, take the coach: it costs less than half and many families enjoy the journey together. If anyone travelling is elderly, unwell or short on leave, fly: you save two days and arrive rested for Tawaf.</p></section>"""
    return guide_shell("bus-vs-flight", "Guide · Coach or flight", "Coach or flight?", "The coach costs less than half. The flight saves two days. Here is how to choose.",
                       content, [("race", "The race"), ("table", "Side by side"), ("choose", "How to choose")])


def g_docs():
    content = f"""<section id="cards" class="gsec"><h2 class="h3 gh">Your four documents</h2><p>Tap each card to flip it, and tick it when you have it. Your ticks stay on this phone.</p>{flipdocs()}</section>
<section id="flight" class="gsec"><h2 class="h3 gh">Flying? One more</h2><p>Your UAE residence visa must be valid for at least 3 months.</p></section>
<section id="send" class="gsec"><h2 class="h3 gh">How to send them</h2><p>Photograph each one flat, in daylight, with nothing over the numbers, and send them to Deafa on WhatsApp.</p>{wa_btn('Send documents on WhatsApp', 'Assalamu alaikum. I am sending my documents for Umrah.')}</section>"""
    return guide_shell("documents-required", "Guide · Documents", "Documents you need.", "Four things, ready before you book. Most delays come from one of them.",
                       content, [("cards", "The four documents"), ("flight", "If you fly"), ("send", "Sending them")])


PACK = [
    ("Ihram and clothes", ["Two sets of ihram (men)", "Ihram belt with a pocket", "Comfortable abayas or modest clothes", "Prayer clothes", "A light jacket for the AC and nights", "Flip-flops and comfortable walking shoes"]),
    ("Documents and money", ["Passport and Emirates ID", "Vaccine certificate", "Printed booking and Nusuk confirmation", "Some Saudi riyals in cash", "A card that works abroad"]),
    ("Health", ["Your regular medicines, in their boxes", "Paracetamol and plasters", "Blister plasters for the feet", "Unscented soap, shampoo and lotion for ihram", "Face masks for the crowds"]),
    ("For the coach", ["Neck pillow", "Snacks and a water bottle", "Power bank and charging cable", "Small blanket or shawl"]),
    ("In Makkah", ["Small backpack or shoe bag for the Haram", "Pocket Qur'an or an app", "Prayer mat, light", "A small Zamzam bottle"]),
]


def g_pack():
    groups = ""
    n = 0
    for gi, (g, items) in enumerate(PACK):
        li = ""
        for it in items:
            li += f'<li><label><input type="checkbox" data-pack="{n}"><span>{it}</span></label></li>'
            n += 1
        groups += f'<section id="p{gi}" class="gsec pgroup"><h2 class="h3 gh">{g}</h2><ul class="pack">{li}</ul></section>'
    bag = f"""<div class="bag" data-bag aria-hidden="true"><div class="bag-body"><div class="bag-fill" data-bag-fill></div><div class="bag-handle"></div><div class="bag-zip"></div></div><p class="bag-n"><b class="num" data-bag-n>0</b>/<span class="num">{n}</span> packed</p></div>"""
    content = f'<div class="pack-wrap">{bag}<div>{groups}<p class="small">Your ticks are saved on this phone only. <button type="button" class="linkbtn" data-pack-reset>Start again</button></p></div></div>'
    return guide_shell("packing-checklist", "Guide · Packing", "Packing checklist.", "Tick as you pack. The bag fills up as you go, and your ticks stay on this phone.",
                       content, [(f"p{i}", g) for i, (g, _) in enumerate(PACK)])


# ================================================================== ABOUT
def offices_map():
    import math
    # project lon/lat to the SVG; outline as in the 3D route map
    OUT = [[34.9, 29.5], [35.6, 27.9], [36.6, 26], [37.6, 24.6], [38.4, 23.6], [39.1, 22.3], [39.15, 21.4], [40.0, 20.0], [41.2, 18.2], [42.5, 16.5], [42.9, 14.8], [43.4, 12.7], [45.0, 12.8], [48.5, 14.0], [52.2, 15.6], [55.0, 17.2], [56.8, 18.6], [57.8, 19.8], [58.6, 20.6], [59.8, 22.5], [58.6, 23.6], [57.1, 24.0], [56.4, 24.9], [56.3, 26.3], [55.9, 25.6], [55.3, 25.3], [54.4, 24.5], [53.0, 24.1], [51.8, 24.0], [51.6, 24.6], [51.6, 25.4], [51.5, 26.1], [51.0, 26.0], [50.8, 25.2], [50.5, 25.9], [50.1, 26.5], [49.6, 27.1], [48.8, 27.9], [48.4, 28.6], [48.0, 29.4], [47.7, 30.1], [48.5, 31.5], [44, 33], [39, 33], [35.5, 31.5]]
    P = lambda lo, la: ((lo - 34) * 24, (33.5 - la) * 24)
    d = "M" + " L".join(f"{P(*p)[0]:.0f} {P(*p)[1]:.0f}" for p in OUT) + "Z"
    offs = [("dxb", "Dubai", 55.33, 25.26, "Head office, Umm Hurair"), ("rak", "Ras Al Khaimah", 55.95, 25.79, "RAKEZ, Al Nakheel"),
            ("mak", "Makkah", 39.83, 21.42, "Ajyad, inside Anwar Al Deafah"), ("mad", "Madinah", 39.61, 24.47, "Qurban Mall, Awali")]
    pins = ""
    for i, (k, n, lo, la, d2) in enumerate(offs):
        x, y = P(lo, la)
        anchor = "start" if k in ("mak", "mad") else "end"
        dx = 16 if anchor == "start" else -16
        dy = {"dxb": 30, "rak": -30}.get(k, 0)
        pins += f'<g class="om-pin" style="--i:{i}" data-off="{k}"><circle cx="{x:.0f}" cy="{y:.0f}" r="18" class="om-pulse"/><circle cx="{x:.0f}" cy="{y:.0f}" r="7"/><text x="{x + dx:.0f}" y="{y - 4 + dy:.0f}" text-anchor="{anchor}">{n}</text><text x="{x + dx:.0f}" y="{y + 14 + dy:.0f}" text-anchor="{anchor}" class="om-sub">{d2}</text></g>'
    a, b, c = P(55.33, 25.26), P(39.83, 21.42), P(39.61, 24.47)
    arcs = f'<path d="M{a[0]:.0f} {a[1]:.0f} Q{(a[0] + b[0]) / 2:.0f} {min(a[1], b[1]) - 120:.0f} {b[0]:.0f} {b[1]:.0f}" class="om-arc"/><path d="M{b[0]:.0f} {b[1]:.0f} Q{b[0] - 40:.0f} {(b[1] + c[1]) / 2:.0f} {c[0]:.0f} {c[1]:.0f}" class="om-arc om-arc--2"/>'
    return f'<figure class="omap reveal"><svg viewBox="0 0 640 520" role="img" aria-label="Deafa offices in Dubai, Ras Al Khaimah, Makkah and Madinah"><rect width="640" height="520" class="om-sea"/><path d="{d}" class="om-land"/>{arcs}{pins}</svg></figure>'


def about():
    root = ""
    stats = [("20", "+", "years in hospitality and Umrah"), ("9", "", "hotels Deafa runs itself"), ("4", "", "offices, two in the UAE, two in Saudi"), ("3", "", "fresh meals a day from our own kitchens")]
    st = "".join(f'<div class="stat reveal" style="--i:{i}"><b class="num" data-count="{a}">{a}</b><span class="num">{b}</span><p>{c}</p></div>' for i, (a, b, c) in enumerate(stats))
    promises = [("Our own hotels", "We run the hotels, so the room you are shown is the room you get."), ("Fresh Indian food", "Cooked three times a day by our own cooks in Makkah and Madinah."),
                ("A coordinator with every group", "Someone from Deafa travels with you and is in the lobby when you need them."), ("Clear written terms", "What is included, what is not, and what happens if plans change.")]
    pr = "".join(f'<li class="promise reveal" style="--i:{i}"><span class="num">0{i + 1}</span><b>{a}</b><p>{b}</p></li>' for i, (a, b) in enumerate(promises))
    photos = f'<div class="mosaic reveal"><img src="{root}img/group-hotel-ihram.webp" alt="Pilgrims in ihram in a Deafa hotel lobby" loading="lazy"><img src="{root}img/group-airport-1-640.webp" alt="A Deafa group at the airport" loading="lazy"><img src="{root}img/room-quad.webp" alt="A quad room in a Deafa hotel" loading="lazy"></div><p class="data-note">Photos: Deafa, from deafagroup.com.</p>'
    body = (phero(root, [("About", "about.html")], "About Deafa", "We started with hotels. <em>Then we brought the pilgrims.</em>",
                  "Deafa Tourism began in hospitality more than twenty years ago, running hotels near the Haram. Today it takes pilgrims from every emirate to Makkah and Madinah by coach and by air, and arranges Hajj with Rahat Group.",
                  side=f'<figure class="phero-photo"><img src="{root}img/group-airport-garlands.webp" alt="A Deafa group at the airport with garlands" fetchpriority="high"><figcaption>Photo: Deafa</figcaption></figure>')
            + f'<section class="psec psec--flush" aria-label="Deafa in numbers"><div class="wrap"><div class="stats stats--about">{st}</div></div></section>'
            + sec("promises", 1, "Four promises", "What you can hold us to.", body=f'<ol class="promises">{pr}</ol>')
            + sec("where", 2, "Where we are", "On both ends of the journey.", "Offices in Dubai and Ras Al Khaimah, and teams in Makkah and Madinah who speak Urdu, English and Arabic.", offices_map() + photos)
            + sec("licence", 3, "Licences", "Licensed, and you can check.", body=f'<div class="licence reveal"><div><b>Deafa Tourism FZ-LLC</b><p class="small">Licence numbers and the Saudi Ministry of Hajj and Umrah approval go here, with links to the official registers. {tbc("Placeholder")}</p></div></div>')
            + closing(root))
    return page("about.html", "About Deafa Tourism", "Deafa Tourism: 20+ years, own hotels in Makkah.", f'<main id="main">{body}</main>')


# ================================================================== CONTACT
def contact():
    root = ""
    offices = [("Dubai · head office", "033, Umm Hurair, Dubai, UAE", "Sat to Thu, 9:00 to 21:00"), ("Ras Al Khaimah", "RAKEZ, Al Nakheel, RAK, UAE", "Sat to Thu, 9:00 to 18:00"),
               ("Makkah", "Ajyad Sud Street, Anwar Al Deafah Hotel, 2nd floor", "Every day, around the clock"), ("Madinah", "Qurban Mall, Awali, 4th floor", "Every day")]
    oc = "".join(f'<article class="office reveal" style="--i:{i}"><h3>{a}</h3><p>{b}</p><p class="small">{c} {tbc()}</p><p class="office-ph"><a href="tel:{TEL}" dir="ltr">{TEL_SHOWN}</a> <span class="small">placeholder</span></p></article>' for i, (a, b, c) in enumerate(offices))
    topics = [("pick", "Help choosing a package"), ("date", "Seats on a date"), ("visa", "A visa only"), ("car", "Transport in Saudi"), ("family", "A family or group quote"), ("other", "Something else")]
    tb = "".join(f'<button type="button" data-topic="{t}" aria-pressed="{str(i == 0).lower()}">{n}</button>' for i, (t, n) in enumerate(topics))
    comp = f"""<form class="compose reveal" data-compose>
  <div class="compose-in">
    <p class="x3d-lab">What is it about?</p><div class="chips" role="group" aria-label="Topic">{tb}</div>
    <label class="field"><span>Your name</span><input name="who" autocomplete="name" placeholder="Optional"></label>
    <label class="field"><span>Your emirate</span><select name="em"><option>Dubai</option><option>Sharjah</option><option>Abu Dhabi</option><option>Ajman</option><option>Umm Al Quwain</option><option>Ras Al Khaimah</option><option>Fujairah</option><option>Al Ain</option></select></label>
    <label class="field"><span>Anything else</span><textarea name="note" rows="3" placeholder="Dates, number of people, questions"></textarea></label>
  </div>
  <div class="compose-out"><div class="wa-phone" aria-hidden="true"><div class="wa-top"><i></i><b>Deafa</b><small>usually replies within the hour</small></div><div class="wa-chat"><p class="wa-bubble" data-compose-preview>…</p></div></div>
    <a class="btn btn--wa" data-compose-wa href="{wa('Assalamu alaikum.')}"><svg aria-hidden="true"><use href="#i-wa"/></svg><span>Open in WhatsApp</span></a>{call_btn()}</div>
</form>"""
    bank = f"""<div class="bank reveal"><div><h3 class="h3">Pay only into Deafa Tourism FZ-LLC</h3><p>Bank details appear here, and on your booking confirmation, once Deafa supplies them. If anyone sends you different account details by message, call the Dubai office before you pay.</p></div>
<dl class="bank-dl"><div><dt>Account name</dt><dd>Deafa Tourism FZ-LLC</dd></div><div><dt>Bank</dt><dd>{tbc("Placeholder")}</dd></div><div><dt>IBAN</dt><dd>{tbc("Placeholder")}</dd></div></dl></div>"""
    body = (phero(root, [("Contact", "contact.html")], "Contact", "Talk to a person.", "WhatsApp is fastest. Write your message below and it opens in WhatsApp, ready to send. Or visit an office.",
                  facts=[("WhatsApp", f'<a href="https://wa.me/{WA}">{TEL_SHOWN}</a> · placeholder'), ("Phone", f'<a href="tel:{TEL}">{TEL_SHOWN}</a> · placeholder')])
            + sec("write", 1, "Write to us", "Pick a topic. <em>We draft the message.</em>", body=comp)
            + sec("offices", 2, "Offices", "Four offices, on both ends of the journey.", body=offices_map() + f'<div class="offices">{oc}</div>')
            + sec("bank", 3, "Paying safely", "Bank details.", body=bank))
    return page("contact.html", "Contact Deafa", "WhatsApp, phone and offices.", f'<main id="main">{body}</main>')


# ================================================================== FAQ
FAQ_MORE = {
    "Booking and payment": [
        ("How do I book?", "Message Deafa on WhatsApp with your date and room. A deposit holds the seat; the rest is due before travel. Deposit amount " + tbc()),
        ("Can I change my date?", "Usually, if seats are free on the new date. Ask before the visa is issued; after that the visa may need to be redone."),
        ("What if I cancel?", "See the cancellation terms. Visa fees cannot be refunded once the visa is issued."),
    ],
    "Visa and documents": [
        ("What documents do I need?", "A passport valid for 6 months, a photo on white, your Emirates ID front and back, and the meningitis ACYW vaccine at least 10 days before arrival. Flying? Your residence visa must be valid for 3 months."),
        ("How long does the visa take?", "Usually 24 to 48 hours once Deafa has your documents."),
        ("Do I need a mahram?", "No mahram details are needed for the Umrah visa. Deafa confirms what applies to you."),
    ],
    "The journey": [
        ("Is food included on the coach?", "No. Meals start at the hotel. Bring snacks and water for the road."),
        ("Where do I put on ihram?", "On the coach, at Qarn al-Manazil, where the coach stops. Flying, before you board."),
        ("Can I bring Zamzam home?", "Yes, in the sealed cans sold in Makkah. Airlines have their own rules for flights " + tbc() + "."),
    ],
    "In Makkah and Madinah": [
        ("Is there someone from Deafa there?", "Yes. A coordinator travels with every group, and Deafa has offices in Makkah and Madinah."),
        ("Can I visit the Rawdah?", "Your guide helps you apply for a slot on the Nusuk app. Slots are limited."),
        ("Is there Wi-Fi in the hotel?", "In Deafa's own hotels " + tbc() + "."),
    ],
}


def faq_page():
    root = ""
    groups = {"Before you go": [(q, a) for q, a in T["faq"]]}
    groups.update(FAQ_MORE)
    tabs = '<button type="button" data-fq="all" aria-pressed="true">All</button>' + "".join(f'<button type="button" data-fq="{i}" aria-pressed="false">{g}</button>' for i, g in enumerate(groups))
    items, n = "", 0
    for i, (g, qs) in enumerate(groups.items()):
        for q, a in qs:
            n += 1
            a = a.replace(" TBC", " " + tbc())
            items += f'<details data-g="{i}"><summary><span class="q-n num">{n:02d}</span><span class="q">{q}</span></summary><div class="a">{a}</div></details>'
    body = (phero(root, [("About", "about.html"), ("Questions and answers", "faq.html")], "Questions and answers", "Ask anything.", "Type a word, or pick a topic. If your question is not here, ask on WhatsApp and we will add it.")
            + f"""<section class="psec psec--flush" aria-label="Questions"><div class="wrap faqx">
  <div class="faqx-ctl"><label class="faqx-search"><span class="sr-only">Search questions</span><svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="m20 20-4-4" stroke="currentColor" stroke-width="1.8"/></svg><input type="search" placeholder="Try: visa, food, ihram" data-fq-search></label>
  <div class="chips" role="group" aria-label="Topics">{tabs}</div><p class="small" data-fq-count aria-live="polite">{n} questions</p></div>
  <div class="faq" data-fq-list>{items}</div>
  <p class="faqx-none" data-fq-none hidden>Nothing matches. {wa_btn('Ask on WhatsApp', 'Assalamu alaikum. I have a question.', 'btn btn--wa btn--sm')}</p>
</div></section>""" + closing(root))
    return page("faq.html", "Umrah questions and answers", "Answers about booking, visas, the journey and Makkah.", f'<main id="main">{body}</main>')


# ================================================================== LEGAL
def legal(key, name):
    root = "../"
    outline = {"privacy": ["What we collect", "Why we collect it", "Who we share it with (visa authorities, hotels, transport)", "How long we keep it", "Your rights", "Contact"],
               "terms": ["Bookings and deposits", "Prices and what they include", "Visas and documents", "Changes by you", "Changes by Deafa", "Conduct and safety", "Liability", "Governing law"],
               "refunds": ["Cancelling before the visa is issued", "Cancelling after the visa is issued", "No-shows", "If Deafa cancels", "How refunds are paid"],
               "disclaimer": ["Information on this site", "Prices and availability", "Religious guidance", "Third-party links"]}[key]
    toc = "".join(f'<li><a href="#s{i}">{h}</a></li>' for i, h in enumerate(outline))
    secs = "".join(f'<section id="s{i}" class="gsec"><h2 class="h3 gh">{i + 1}. {h}</h2><p class="legal-ph">Deafa\'s own legal text goes here. BUILDBOX does not write legal terms.</p></section>' for i, h in enumerate(outline))
    body = (phero(root, [(name, f"legal/{key}.html")], "Legal", f"{name}.", f"A placeholder layout. The headings show the structure; the words must come from Deafa and its lawyers. {tbc('Placeholder')}")
            + f'<div class="wrap guide"><aside class="guide-toc"><p class="eyebrow">Sections</p><ol>{toc}</ol></aside><article class="guide-body">{secs}</article></div>')
    return page(f"legal/{key}.html", name, f"{name} placeholder.", f'<main id="main">{body}</main>', here="")


# ================================================================== write
def write_all():
    S = B.SITE
    for d in ("packages", "guides", "legal"):
        (S / d).mkdir(parents=True, exist_ok=True)
    out = {
        "packages/index.html": packages_hub(), "packages/family.html": family(), "packages/ramadan.html": ramadan(),
        "departures.html": departures_page(), "hotels.html": hotels_page(), "visa.html": visa(), "transport.html": transport(), "catering.html": catering(),
        "guides/index.html": guides_index(), "guides/how-to-perform-umrah.html": g_umrah(), "guides/dubai-to-makkah-by-road.html": g_road(),
        "guides/bus-vs-flight.html": g_bvf(), "guides/documents-required.html": g_docs(), "guides/packing-checklist.html": g_pack(),
        "about.html": about(), "contact.html": contact(), "faq.html": faq_page(),
    }
    for k, n in LEGAL:
        out[f"legal/{k}.html"] = legal(k, n)
    for p, h in out.items():
        (S / p).write_text(h)
    return list(out)
