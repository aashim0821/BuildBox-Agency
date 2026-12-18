"""The three 3D explorers: markup, strings and data (EN + AR).

Each block renders readable HTML first (a static fallback with the same facts),
then site/assets/world3d.js turns it into a live 3D view when WebGL is available.
"""
import json
import math

from data import PACKAGES, WA, aed

# ----------------------------------------------------------------- strings
S = {
    "en": dict(
        d_k="Drone view", d_h="How far is the walk, <em>really</em>?",
        d_lede="Five prayers a day can mean ten walks to the Haram and back. Pick a tier, from Budget at 1.5 km to Gold at 300 m, and we fly you to its hotel, then walk the route at a pilgrim's pace.",
        tier="Tier", budget="Budget", gold="Gold", bronze="Bronze", silver="Silver", hotel="Hotel", to_haram="To the Haram", walking="Walking", older="With older parents",
        replay="Walk it again", h_hint="Pick a tier and we fly you to its hotel, then walk you to the Haram.", h_note="Illustrative city, not a map. Distances are Deafa's.", book_short="Hold a seat here", book="Hold a seat at this hotel", book_msg="Assalamu alaikum. I would like Umrah with {tier} ({hotel}, {dist} from the Haram). Which dates have seats?", compare="All hotels from above", compare_name="All Deafa hotels in Makkah",
        d_note="An illustrative city, not a map: hotel directions are invented. Distances are Deafa's own figures; walking times are estimates at 75 m and 45 m a minute.",
        haram="Masjid al-Haram", tower="Clock Tower", min="min",
        d_air="Flying? You choose Bronze or Silver hotels too, so the same walk applies.",
        r_k="Room view", r_h="What four, three or two beds <em>feel</em> like.",
        r_lede="Same room, different number of beds. Switch the room type, then stand in the doorway or lie on the bed to see the space you'll share.",
        r_type="Room type", r_view="View", above="From above", door="From the door", bed="From the bed",
        beds="Beds", free="Floor to move around", each="Each person", who="Who's in it", per="Per person",
        who_sharing="4 pilgrims of the same gender, not always from your group", who_quad="Your family of four", who_triple="Your family of three", who_double="The two of you",
        sharing="Sharing", quad="Quad", triple="Triple", double="Double",
        r_note="Illustrative 4 × 5 m room for comparison. Real sizes vary by hotel and floor; Deafa to confirm.", r_real="A real Deafa quad room", qibla="Prayer mat",
        price_note="Bronze by coach, with meals",
        x_k="Coach or flight", x_h="Leave together. See who <em>arrives</em> first.",
        x_lede="The coach is the gentle-on-the-wallet way; the flight saves about a day each way. Press play, or drag sideways to move through the trip.",
        play="Play the trip", follow="Ride the coach", follow_air="Ride the flight", coach="By coach", flight="By flight", from_="from",
        bus_road="On the road", air_airport="At the airport", air_flying="In the air", air_transfer="Transfer to Makkah", arrived="Arrived in Makkah",
        at_border="Crossing at Al Ghuwaifat", at_riyadh="Rest stop near Riyadh", at_meeqat="Ihram at the Meeqat",
        bus_total="≈ 26 h to the hotel", air_total="≈ 7 h door to hotel",
        bus_ihram="Ihram at Qarn al-Manazil, on the way.", air_ihram="Wear ihram before the plane crosses the Meeqat.",
        x_note="Route and times sketched for illustration (about 2,000 km by road). Departure airport and exact times come with your booking.",
        days=["Wednesday", "Thursday", "Friday"],
        p_dxb="Dubai", p_border="Al Ghuwaifat border", p_riyadh="Riyadh", p_meeqat="Meeqat", p_mak="Makkah", p_jed="Jeddah", p_mad="Madinah",
        loading="Loading the 3D view", drag="Drag to turn", drag_time="Drag to scrub time", fb="3D view unavailable on this device. Same facts:",
    ),
    "ar": dict(
        d_k="منظر من الأعلى", d_h="كم تبعد المسافة <em>حقاً</em>؟",
        d_lede="خمس صلوات في اليوم قد تعني عشر رحلات مشي إلى الحرم وعودة. اختر الفئة، من الاقتصادية على بعد 1.5 كم إلى الذهبية على بعد 300 م، وسنحلّق بك إلى فندقها ثم نمشي الطريق بخطى المعتمر.",
        tier="الفئة", budget="الاقتصادية", gold="الذهبية", bronze="البرونزية", silver="الفضية", hotel="الفندق", to_haram="إلى الحرم", walking="مشياً", older="مع الوالدين كبار السن",
        replay="امشِ الطريق مجدداً", h_hint="اختر فئة لنطير بك إلى فندقها ثم نمشي معك إلى الحرم.", h_note="مدينة توضيحية وليست خريطة. المسافات من ديفا.", book_short="احجز مقعداً هنا", book="احجز مقعداً في هذا الفندق", book_msg="السلام عليكم. أرغب في عمرة بالباقة {tier} (فندق {hotel}، على بعد {dist} من الحرم). ما المواعيد المتاحة؟", compare="كل الفنادق من الأعلى", compare_name="كل فنادق ديفا في مكة",
        d_note="مدينة توضيحية وليست خريطة: اتجاهات الفنادق غير حقيقية. المسافات من أرقام ديفا، وأوقات المشي تقديرية بسرعة 75 و45 متراً في الدقيقة.",
        haram="المسجد الحرام", tower="برج الساعة", min="دقيقة",
        d_air="مسافر بالطيران؟ تختار الفنادق البرونزية أو الفضية أيضاً، فالمسافة نفسها.",
        r_k="منظر الغرفة", r_h="كيف تبدو الغرفة بأربعة أو ثلاثة أو سريرين.",
        r_lede="الغرفة نفسها بعدد مختلف من الأسرّة. غيّر نوع الغرفة، ثم قف عند الباب أو استلقِ على السرير لترى المساحة.",
        r_type="نوع الغرفة", r_view="المنظر", above="من الأعلى", door="من الباب", bed="من السرير",
        beds="الأسرّة", free="المساحة للحركة", each="لكل شخص", who="من يشاركك", per="للشخص",
        who_sharing="4 معتمرين من الجنس نفسه، ليسوا دائماً من مجموعتك", who_quad="عائلتك المكونة من أربعة", who_triple="عائلتك المكونة من ثلاثة", who_double="أنتما الاثنان",
        sharing="مشتركة", quad="رباعية", triple="ثلاثية", double="ثنائية",
        r_note="غرفة توضيحية بمساحة 4 × 5 م للمقارنة. المساحات الفعلية تختلف حسب الفندق، وتؤكدها ديفا.", r_real="غرفة رباعية حقيقية لدى ديفا", qibla="سجادة صلاة",
        price_note="البرونزية بالحافلة مع الوجبات",
        x_k="حافلة أم طيران", x_h="انطلقوا معاً، وانظر من <em>يصل</em> أولاً.",
        x_lede="الحافلة أرحم بالميزانية، والطيران يوفّر نحو يوم في كل اتجاه. اضغط تشغيل، أو اسحب جانباً للتنقل في الرحلة.",
        play="شغّل الرحلة", follow="رافق الحافلة", follow_air="رافق الطائرة", coach="بالحافلة", flight="بالطيران", from_="من",
        bus_road="على الطريق", air_airport="في المطار", air_flying="في الجو", air_transfer="الانتقال إلى مكة", arrived="الوصول إلى مكة",
        at_border="العبور من الغويفات", at_riyadh="استراحة قرب الرياض", at_meeqat="الإحرام من الميقات",
        bus_total="≈ 26 ساعة حتى الفندق", air_total="≈ 7 ساعات من البيت إلى الفندق",
        bus_ihram="الإحرام من قرن المنازل في الطريق.", air_ihram="البس الإحرام قبل أن تعبر الطائرة الميقات.",
        x_note="الطريق والأوقات توضيحية (نحو 2,000 كم براً). مطار المغادرة والأوقات الدقيقة تصلك مع الحجز.",
        days=["الأربعاء", "الخميس", "الجمعة"],
        p_dxb="دبي", p_border="منفذ الغويفات", p_riyadh="الرياض", p_meeqat="الميقات", p_mak="مكة المكرمة", p_jed="جدة", p_mad="المدينة المنورة",
        loading="جارٍ تحميل المنظر ثلاثي الأبعاد", drag="اسحب للتدوير", drag_time="اسحب للتنقل في الوقت", fb="المنظر ثلاثي الأبعاد غير متاح على هذا الجهاز. المعلومات نفسها:",
    ),
}

# Budget and Gold come from deafagroup.com's package cards (18 Dec 2026); only the sharing price per tier is published there.
# Their air price is listed once (with meals), so it stands in for both. bus_f / air_f = with meals.
TIERS = [
    dict(id="budget", hotels=[dict(name="Johra Mayassar", dist=1500, stars=0)], bus=PACKAGES["budget"]["bus"]["nofood"][0], air=PACKAGES["budget"]["air"]["nofood"][0], bus_f=PACKAGES["budget"]["bus"]["food"][0], air_f=PACKAGES["budget"]["air"]["food"][0]),
    dict(id="bronze", hotels=PACKAGES["bronze"]["hotels"], bus=PACKAGES["bronze"]["bus"]["nofood"][0], air=PACKAGES["bronze"]["air"]["nofood"][0], bus_f=PACKAGES["bronze"]["bus"]["food"][0], air_f=PACKAGES["bronze"]["air"]["food"][0]),
    dict(id="silver", hotels=PACKAGES["silver"]["hotels"], bus=PACKAGES["silver"]["bus"]["nofood"][0], air=PACKAGES["silver"]["air"]["nofood"][0], bus_f=PACKAGES["silver"]["bus"]["food"][0], air_f=PACKAGES["silver"]["air"]["food"][0]),
    dict(id="gold", hotels=[dict(name="Elaf Al Diamond", dist=300, stars=3)], bus=PACKAGES["gold"]["bus"]["nofood"][0], air=PACKAGES["gold"]["air"]["nofood"][0], bus_f=PACKAGES["gold"]["bus"]["food"][0], air_f=PACKAGES["gold"]["air"]["food"][0]),
]


def dist_label(m):
    return f"{m / 1000:.1f} km" if m >= 1000 else f"{m} m"


def tier_range(tier):
    ds = sorted({h["dist"] for h in tier["hotels"]})
    return dist_label(ds[0]) if len(ds) == 1 else f"{ds[0]}–{ds[-1]} m"


HOTEL_AR = {"Johra Mayassar": "جوهرة ميسر", "Elaf Al Diamond": "إيلاف الماسة", "Burj Al Deafah": "برج الضيافة", "Waref Al Deafah": "وارف الضيافة", "Waha Al Deafah": "واحة الضيافة", "Dar Al Khalil Al Rushad": "دار الخليل الرشاد"}

# routes follow the road grid from a Haram gate (1 unit = 10 m); the last leg is trimmed to Deafa's distance
ROUTES = {
    "Elaf Al Diamond": dict(gate=[6, -18], legs=[["n", 12], ["e", 0]], side="n"),
    "Johra Mayassar": dict(gate=[18, 8], legs=[["s", 10], ["e", 36], ["s", 36], ["e", 24], ["s", 0]], side="e"),
    "Waha Al Deafah": dict(gate=[18, -6], legs=[["n", 12], ["e", 12], ["n", 12], ["e", 0]], side="n"),
    "Dar Al Khalil Al Rushad": dict(gate=[18, 6], legs=[["s", 12], ["e", 12], ["s", 12], ["e", 0]], side="s"),
    "Burj Al Deafah": dict(gate=[-18, 10], legs=[["s", 20], ["w", 24], ["s", 24], ["w", 0]], side="s"),
    "Waref Al Deafah": dict(gate=[-18, -10], legs=[["n", 20], ["w", 24], ["n", 0]], side="w"),
}

PLACES = [
    dict(id="dxb", key="p_dxb", lon=55.30, lat=25.20, big=True, kind="city"),
    dict(id="border", key="p_border", lon=51.60, lat=24.10, kind="stop"),
    dict(id="riyadh", key="p_riyadh", lon=46.68, lat=24.71, kind="city"),
    dict(id="meeqat", key="p_meeqat", lon=40.42, lat=21.63, kind="holy", anchor="e"),
    dict(id="mak", key="p_mak", lon=39.83, lat=21.42, big=True, kind="holy", anchor="s"),
    dict(id="jed", key="p_jed", lon=39.17, lat=21.54, kind="city", anchor="w"),
    dict(id="mad", key="p_mad", lon=39.61, lat=24.47, kind="holy"),
]
ROAD = [[55.30, 25.20], [54.55, 24.40], [53.6, 24.12], [52.7, 24.12], [51.60, 24.10], [50.8, 24.3], [49.07, 24.15], [47.6, 24.55],
        [46.68, 24.71], [45.28, 24.07], [43.6, 23.3], [42.17, 22.73], [41.2, 22.1], [40.42, 21.63], [39.83, 21.42]]


def _frac(point):
    """Fraction of the drawn road length at the road point nearest `point` (same plain-degree space as the 3D map)."""
    seg = [math.dist(ROAD[i], ROAD[i + 1]) for i in range(len(ROAD) - 1)]
    tot = sum(seg)
    i = min(range(len(ROAD)), key=lambda k: math.dist(ROAD[k], point))
    return round(sum(seg[:i]) / tot, 3)


def _j(obj):
    return json.dumps(obj, ensure_ascii=False).replace("</", "<\\/")


def head(eyebrow, h, lede, idx=""):
    return f'<div class="sec-head reveal"><p class="eyebrow">{idx}{eyebrow}</p><h2 class="h2">{h}</h2><p class="lede">{lede}</p></div>'


def view(s, hint):
    return (f'<div class="x3d-view"><div class="x3d-canvas"></div><div class="x3d-labels" aria-hidden="true"></div>'
            f'<div class="x3d-load" aria-hidden="true"><i></i>{s["loading"]}</div><p class="x3d-hint" aria-hidden="true">{hint}</p></div>')


def _hotels(lang):
    nm = (lambda n: HOTEL_AR.get(n, n)) if lang == "ar" else (lambda n: n)
    return [dict(id=h["name"].lower().replace(" ", "-"), name=nm(h["name"]), tier=tier["id"], dist=h["dist"], stars=h["stars"], **ROUTES[h["name"]])
            for tier in TIERS for h in tier["hotels"]]


def _drone_data(lang, start, **extra):
    s = S[lang]
    return dict(start=start, hotels=_hotels(lang), wa=WA, s={k: s[k] for k in ("haram", "tower", "min", "compare_name", "book_msg", "budget", "bronze", "silver", "gold")}, **extra)


def hero_stage(lang):
    """The first screen: Makkah at dusk in 3D, driven by the tier picker laid over it.
    A still of the same view shows at once; the live scene fades in once the page has loaded."""
    s = S[lang]
    data = _drone_data(lang, None, night=True, hero=True)
    return f"""<div class="x3d x3d--hero" data-3d="drone" data-3d-hero>
      <script type="application/json" class="x3d-data">{_j(data)}</script>
      <div class="x3d-view"><div class="x3d-canvas"></div><div class="x3d-labels" aria-hidden="true"></div></div>
      <aside class="hero-card" aria-live="polite">
        <p class="hero-card-hint">{s['h_hint']}</p>
        <div class="hero-card-body">
          <p class="hero-card-k">{s['hotel']}</p>
          <p class="hero-card-name" data-hud-name>…</p>
          <div class="x3d-hotels" data-hotels></div>
          <dl class="x3d-hud">
            <div><dt>{s['to_haram']}</dt><dd class="num big" data-hud-dist>…</dd></div>
            <div><dt>{s['walking']}</dt><dd data-hud-walk>…</dd></div>
            <div><dt>{s['older']}</dt><dd data-hud-slow>…</dd></div>
          </dl>
          <div class="x3d-meter" data-hud-meter aria-hidden="true"><i></i><b class="num" dir="ltr">0 m</b></div>
          <div class="x3d-acts"><button type="button" class="btn btn--line btn--sm" data-act="replay">{s['replay']}</button><a class="btn btn--wa btn--sm x3d-book" data-act="book" href="https://wa.me/{WA}"><svg aria-hidden="true"><use href="#i-wa"/></svg><span>{s['book_short']}</span></a></div>
        </div>
      </aside>
      <p class="hero-3d-note">{s['h_note']}</p>
    </div>"""


def drone(lang, start="silver", air=False, sid="distance"):
    s = S[lang]
    hotels = _hotels(lang)
    data = _drone_data(lang, start)
    fb = "".join(f'<li><b>{h["name"]}</b> <span>{s[h["tier"]]} · {dist_label(h["dist"])} · ≈ {round(h["dist"] / 75)}–{round(h["dist"] / 45)} {s["min"]}</span></li>' for h in hotels)
    tier_btns = "".join(f'<button type="button" data-tier="{t["id"]}" aria-pressed="false">{s[t["id"]]}<small class="num">{tier_range(t)}</small></button>' for t in TIERS)
    return f"""<section class="x3s" id="{sid}" aria-labelledby="h-{sid}">
  <div class="wrap">
    {head(s['d_k'], s['d_h'], s['d_lede']).replace('<h2 class="h2">', f'<h2 class="h2" id="h-{sid}">')}
    <div class="x3d x3d--drone" data-3d="drone">
      <script type="application/json" class="x3d-data">{_j(data)}</script>
      {view(s, s['drag'])}
      <div class="x3d-panel">
        <div class="seg2 seg2--4" role="group" aria-label="{s['tier']}">{tier_btns}</div>
        <div class="x3d-hotels" data-hotels></div>
        <dl class="x3d-hud">
          <div class="wide"><dt>{s['hotel']}</dt><dd data-hud-name>…</dd></div>
          <div><dt>{s['to_haram']}</dt><dd class="num big" data-hud-dist>…</dd></div>
          <div><dt>{s['walking']}</dt><dd data-hud-walk>…</dd></div>
          <div><dt>{s['older']}</dt><dd data-hud-slow>…</dd></div>
        </dl>
        <div class="x3d-meter" data-hud-meter aria-hidden="true"><i></i><b class="num" dir="ltr">0 m</b></div>
        <div class="x3d-acts"><button type="button" class="btn btn--line btn--sm" data-act="replay">{s['replay']}</button><button type="button" class="btn btn--line btn--sm" data-act="compare">{s['compare']}</button></div>
        <a class="btn btn--wa btn--sm x3d-book" data-act="book" href="https://wa.me/{WA}"><svg aria-hidden="true"><use href="#i-wa"/></svg><span>{s['book']}</span></a>
        {'<p class="x3d-air">' + s['d_air'] + '</p>' if air else ''}
      </div>
      <div class="x3d-fallback"><p>{s['fb']}</p><ul>{fb}</ul></div>
    </div>
    <p class="data-note">{s['d_note']}</p>
  </div>
</section>"""


def price_note(lang, tier, mode, meals):
    """Which price the room viewer shows, e.g. "Silver by air, with meals"."""
    if lang == "ar":
        t = {"bronze": "البرونزية", "silver": "الفضية"}[tier]
        return f"{t} {'بالطيران' if mode == 'air' else 'بالحافلة'} {'مع الوجبات' if meals == 'food' else 'بدون وجبات'}"
    return f"{tier.title()} {'by air' if mode == 'air' else 'by coach'}, {'with meals' if meals == 'food' else 'without meals'}"


def room(lang, tier="bronze", mode="bus", meals="food", start="quad", sid="rooms", root=""):
    s = S[lang]
    prices = dict(zip(["sharing", "quad", "triple", "double"], PACKAGES[tier][mode][meals][:4]))
    data = dict(start=start, prices=prices, s={k: s[k] for k in ("qibla", "who_sharing", "who_quad", "who_triple", "who_double")})
    rooms = "".join(f'<button type="button" data-room-pick="{r}" aria-pressed="false">{s[r]}<small class="num">AED {aed(prices[r])}</small></button>' for r in ["sharing", "quad", "triple", "double"])
    views = "".join(f'<button type="button" data-view="{v}" aria-pressed="false">{s[v]}</button>' for v in ["above", "door", "bed"])
    fb = "".join(f'<li><b>{s[r]}</b> <span>{n} · {s["who_" + r]} · AED {aed(prices[r])}</span></li>' for r, n in [("sharing", 4), ("quad", 4), ("triple", 3), ("double", 2)])
    return f"""<section class="x3s x3s--room" id="{sid}" aria-labelledby="h-{sid}">
  <div class="wrap">
    {head(s['r_k'], s['r_h'], s['r_lede']).replace('<h2 class="h2">', f'<h2 class="h2" id="h-{sid}">')}
    <div class="x3d x3d--room" data-3d="room">
      <script type="application/json" class="x3d-data">{_j(data)}</script>
      {view(s, s['drag'])}
      <div class="x3d-panel">
        <p class="x3d-lab">{s['r_type']} <span class="small">· {s['per']}, {price_note(lang, tier, mode, meals)}</span></p>
        <div class="seg2 seg2--4" role="group" aria-label="{s['r_type']}">{rooms}</div>
        <p class="x3d-lab">{s['r_view']}</p>
        <div class="seg2 seg2--3" role="group" aria-label="{s['r_view']}">{views}</div>
        <dl class="x3d-hud">
          <div><dt>{s['beds']}</dt><dd class="num big" data-hud-beds>…</dd></div>
          <div><dt>{s['per']}</dt><dd class="num big" data-hud-price>…</dd></div>
          <div><dt>{s['free']}</dt><dd class="num" data-hud-free>…</dd></div>
          <div><dt>{s['each']}</dt><dd class="num" data-hud-each>…</dd></div>
          <div class="wide"><dt>{s['who']}</dt><dd data-hud-who>…</dd></div>
        </dl>
        <figure class="x3d-real"><img src="{root}img/room-quad.webp" width="590" height="789" alt="{s['r_real']}" loading="lazy" decoding="async"><figcaption>{s['r_real']}</figcaption></figure>
      </div>
      <div class="x3d-fallback"><p>{s['fb']}</p><ul>{fb}</ul></div>
    </div>
    <p class="data-note">{s['r_note']}</p>
  </div>
</section>"""


def route(lang, sid="coach-or-flight"):
    s = S[lang]
    places = [dict(id=p["id"], name=s[p["key"]], lon=p["lon"], lat=p["lat"], big=p.get("big", False), kind=p["kind"], anchor=p.get("anchor", "")) for p in PLACES]
    stops = [dict(at=_frac([51.60, 24.10]), say=s["at_border"]), dict(at=_frac([46.68, 24.71]), say=s["at_riyadh"]), dict(at=_frac([40.42, 21.63]), say=s["at_meeqat"])]
    data = dict(places=places, road=ROAD, road_km=2000, road_stops=stops,
                time=dict(bus=26, air=dict(airport=2.5, flight=3, transfer=1.5)),
                s={k: s[k] for k in ("bus_road", "air_airport", "air_flying", "air_transfer", "arrived", "days")})
    b, a = PACKAGES["bronze"]["bus"]["nofood"][0], PACKAGES["bronze"]["air"]["nofood"][0]
    return f"""<section class="x3s x3s--route" id="{sid}" aria-labelledby="h-{sid}">
  <div class="wrap">
    {head(s['x_k'], s['x_h'], s['x_lede']).replace('<h2 class="h2">', f'<h2 class="h2" id="h-{sid}">')}
    <div class="x3d x3d--route" data-3d="route">
      <script type="application/json" class="x3d-data">{_j(data)}</script>
      {view(s, s['drag_time'])}
      <div class="x3d-clock" aria-hidden="true"><b class="num" data-hud-clock>09:00</b><span data-hud-day>{s['days'][0]}</span></div>
      <div class="x3d-panel x3d-panel--route">
        <div class="x3d-acts"><button type="button" class="btn btn--dark btn--sm x3d-play" data-act="play" aria-pressed="false"><span aria-hidden="true">▶</span> {s['play']}</button><button type="button" class="btn btn--ghost btn--sm x3d-follow" data-act="follow" data-ride="bus" aria-pressed="false"><svg aria-hidden="true"><use href="#i-bus"/></svg>{s['follow']}</button><button type="button" class="btn btn--ghost btn--sm x3d-follow" data-act="follow" data-ride="air" aria-pressed="false"><svg aria-hidden="true"><use href="#i-plane"/></svg>{s['follow_air']}</button></div>
        <div class="lane lane--bus" data-lane="bus"><div class="lane-h"><b>{s['coach']}</b><span>{s['from_']} <b class="num">AED {aed(b)}</b></span></div><div class="bar"><i></i></div><div class="lane-f"><span data-hud-busst>{s['bus_road']}</span><span class="num" data-hud-buskm>0 km</span></div><p class="small">{s['bus_total']} · {s['bus_ihram']}</p></div>
        <div class="lane lane--air" data-lane="air"><div class="lane-h"><b>{s['flight']}</b><span>{s['from_']} <b class="num">AED {aed(a)}</b></span></div><div class="bar"><i></i></div><div class="lane-f"><span data-hud-airst>{s['air_airport']}</span></div><p class="small">{s['air_total']} · {s['air_ihram']}</p></div>
      </div>
      <div class="x3d-fallback"><p>{s['fb']}</p><ul><li><b>{s['coach']}</b> <span>{s['bus_total']} · AED {aed(b)}+ · {s['bus_ihram']}</span></li><li><b>{s['flight']}</b> <span>{s['air_total']} · AED {aed(a)}+ · {s['air_ihram']}</span></li></ul></div>
    </div>
    <p class="data-note">{s['x_note']}</p>
  </div>
</section>"""


# ---------------------------------------------------------------- guide: Tawaf and Sa'i, step by step (EN)
def rites(sid="rites-3d"):
    data = dict(
        s=dict(kaaba="The Kaaba", stone="Black Stone: start line", maqam="Maqam Ibrahim", hijr="Hijr Ismail",
               safa="Safa", marwa="Marwa", green="Green lights: men walk briskly", round="Round {n} of 7", walk="Walk {n} of 7", ready="Ready at the start line", complete="All 7 done"),
        tawaf=["Stand in line with the Black Stone. Raise your right hand towards it, say \u201cBismillahi Allahu akbar\u201d, and walk with the Kaaba on your left.",
               "Round 1 done. Each time you pass the Black Stone line, raise your hand again and say \u201cAllahu akbar\u201d.",
               "Round 2 done. Any du\u2019a in your own language is fine. Between the Yemeni corner and the Black Stone many recite \u201cRabbana atina\u2026\u201d.",
               "Round 3 done. Men: the first three rounds are walked briskly (raml) where the crowd allows.",
               "Round 4 done. Keep the Kaaba on your left and walk outside Hijr Ismail, the low curved wall.",
               "Round 5 done. Lost count? Go with the lower number and carry on.",
               "Round 6 done. One more.",
               "Seven rounds complete. Pray two rak\u2019ahs behind Maqam Ibrahim if you can find space, drink Zamzam, then go to Safa."],
        sai=["Stand on Safa, face the Kaaba, raise your hands and make du\u2019a. Then walk towards Marwa.",
             "Safa to Marwa: walk 1 done. Face the Kaaba on Marwa and make du\u2019a.",
             "Marwa to Safa: walk 2 done. Men walk briskly between the green lights; women walk normally.",
             "Walk 3 done. Wheelchairs and electric carts are available on the upper floors.",
             "Walk 4 done. Rest whenever you need to; Sa\u2019i does not need wudu, though it is better.",
             "Walk 5 done. Two to go.",
             "Walk 6 done. The last walk ends on Marwa.",
             "Seven walks complete, ending at Marwa. Men shave or shorten the hair; women cut a fingertip\u2019s length. Your Umrah is complete."],
    )
    dots = "".join("<i></i>" for _ in range(7))
    return f"""<div class="x3d x3d--rites" data-3d="rites" id="{sid}">
      <script type="application/json" class="x3d-data">{_j(data)}</script>
      {view(S['en'], 'Drag to turn')}
      <div class="x3d-panel">
        <div class="seg2" role="group" aria-label="Rite"><button type="button" data-rite="tawaf" aria-pressed="true">Tawaf<small>7 rounds</small></button><button type="button" data-rite="sai" aria-pressed="false">Sa&rsquo;i<small>7 walks</small></button></div>
        <p class="rite-round" data-k="round" aria-live="polite">Ready at the start line</p>
        <div class="rite-dots" data-k="dots" aria-hidden="true">{dots}</div>
        <p class="rite-say" data-k="say" aria-live="polite"></p>
        <div class="x3d-acts"><button type="button" class="btn btn--dark btn--sm" data-act="step">Walk the next round</button><button type="button" class="btn btn--line btn--sm" data-act="play">Walk all seven</button><button type="button" class="btn btn--line btn--sm" data-act="reset">Start again</button></div>
        <p class="small" data-for="tawaf">Anticlockwise, Kaaba on your left. Drawn larger than true scale so it reads on a phone.</p>
        <p class="small" data-for="sai" hidden>About 450 m each way, so roughly 3.2 km in all. Drawn shorter here.</p>
      </div>
      <div class="x3d-fallback"><p>3D is not available on this device. The steps are written out below.</p></div>
    </div>"""


# ---------------------------------------------------------------- transport: pick a vehicle, fill its seats (EN)
VEHICLES = [
    dict(id="sedan", name="Sedan", max=4, color=0xf2efe8, len=4.4, h=1.95, cab=.55, off=-.1, rows=[2, 3]),
    dict(id="seven", name="7-seater", max=7, color=0x9aa3ad, len=4.9, h=2.25, cab=.72, off=-.1, rows=[2, 2, 3]),
    dict(id="gmc", name="GMC VIP", max=7, color=0x17191c, len=5.3, h=2.35, cab=.7, off=-.1, rows=[2, 2, 3], vip=True),
    dict(id="van", name="12-seater", max=12, color=0xffffff, len=5.6, h=2.7, cab=.82, off=0, rows=[2, 3, 3, 3, 2]),
]
TRANSFERS = [
    ("jed-mak", "Jeddah Airport to Makkah hotel", [259, 279, 429, 379]),
    ("mak-mad", "Makkah to Madinah", [379, 429, 929, 579]),
    ("jed-mad", "Jeddah Airport to Madinah", [429, 479, 929, 599]),
    ("madap", "Madinah Airport to hotel", [179, 209, 329, 279]),
    ("ziyarat", "Ziyarat tour, 3 hours", [249, 259, 429, 329]),
    ("taif", "Taif trip, 6 hours", [479, 529, 879, 629]),
    ("train", "Haramain train station transfer", [179, 199, 279, 229]),
    ("round", "Full round trip with ziyarat, back to Jeddah Airport", [1569, 1709, 3149, 2219]),
]


def fleet(sid="fleet-3d"):
    data = dict(vehicles=VEHICLES, start="seven", group=4, wa=WA, rates={k: v for k, _, v in TRANSFERS},
                s=dict(each="each", too_many="Too many for this one: up to {m}", msg="Assalamu alaikum. I would like a {v} for: {r}. We are {n} people. Please confirm the price and time."))
    vb = "".join(f'<button type="button" data-veh="{v["id"]}" aria-pressed="{str(v["id"] == "seven").lower()}">{v["name"]}<small>up to {v["max"]}</small></button>' for v in VEHICLES)
    opts = "".join(f'<option value="{k}">{n}</option>' for k, n, _ in TRANSFERS)
    fb = "".join(f'<li><b>{n}</b><span>Sedan SAR {r[0]} · 7-seater {r[1]} · GMC {r[2]} · 12-seater {r[3]}</span></li>' for _, n, r in TRANSFERS)
    return f"""<div class="x3d x3d--fleet" data-3d="fleet" id="{sid}">
      <script type="application/json" class="x3d-data">{_j(data)}</script>
      {view(S['en'], 'Drag to walk round')}
      <div class="x3d-panel">
        <div class="seg2 seg2--4" role="group" aria-label="Vehicle">{vb}</div>
        <label class="field" style="margin:0"><span>Trip</span><select data-route>{opts}</select></label>
        <div class="field" style="margin:0"><span id="l-grp">Your group</span><div class="stepper" role="group" aria-labelledby="l-grp"><button type="button" data-step="-1" aria-label="One fewer person">−</button><output data-k="n" aria-live="polite">4</output><button type="button" data-step="1" aria-label="One more person">+</button></div></div>
        <dl class="x3d-hud">
          <div><dt>Price for the vehicle</dt><dd class="num big" data-k="price">…</dd></div>
          <div><dt>Seats used</dt><dd class="num" data-k="seats">…</dd></div>
          <div class="wide"><dt>Split between you</dt><dd class="num" data-k="per">…</dd></div>
        </dl>
        <a class="btn btn--wa btn--sm x3d-book" data-act="book" href="https://wa.me/{WA}"><svg aria-hidden="true"><use href="#i-wa"/></svg><span>Ask for this car on WhatsApp</span></a>
      </div>
      <div class="x3d-fallback"><p>3D is not available on this device. The rates:</p><ul>{fb}</ul></div>
    </div>"""
