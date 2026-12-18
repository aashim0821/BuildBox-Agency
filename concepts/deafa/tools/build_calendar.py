"""Fill the departure calendar and ticker in the concept pages.
Coaches leave every Wednesday, flights every Thursday (per deafagroup.com, 18 Dec 2026).
Run: python3 concepts/deafa/tools/build_calendar.py"""
import calendar, datetime as dt, pathlib, re

TODAY = dt.date(2026, 12, 18)
MONTHS = [(2026, 12), (2027, 1), (2027, 2)]
SITE = pathlib.Path(__file__).resolve().parent.parent / "site"

def month_html(y, m):
    cal = calendar.Calendar(firstweekday=0)  # UAE weeks start Monday
    rows = []
    for week in cal.monthdatescalendar(y, m):
        cells = []
        for d in week:
            if d.month != m:
                cells.append("<td></td>"); continue
            wd = d.weekday()
            label = d.strftime("%A %-d %B %Y")
            if d >= TODAY and wd in (2, 3):
                kind = "bus" if wd == 2 else "air"
                what = "coach" if kind == "bus" else "flight"
                cells.append(f'<td><button type="button" class="{kind}" aria-pressed="false" data-label="{label}" aria-label="{label}, {what}">{d.day}</button></td>')
            else:
                cls = ' class="past"' if d < TODAY and wd in (2, 3) else ""
                cells.append(f"<td><span{cls}>{d.day}</span></td>")
        rows.append("<tr>" + "".join(cells) + "</tr>")
    head = "".join(f'<th scope="col"><abbr title="{n}">{n[:2]}</abbr></th>' for n in calendar.day_name)
    name = dt.date(y, m, 1).strftime("%B %Y")
    return f'<div class="month"><h3>{name}</h3><table><caption class="sr-only">Departures in {name}</caption><thead><tr>{head}</tr></thead><tbody>{"".join(rows)}</tbody></table></div>'

def ticker_html():
    out, d = [], TODAY
    while len(out) < 12:
        if d.weekday() in (2, 3):
            out.append(f'<span><b>{d.strftime("%a %-d %b")}</b><i>{"Coach · Sharjah 8:00, Dubai 9:00" if d.weekday()==2 else "Flight from the UAE"}</i></span>')
        d += dt.timedelta(days=1)
    return "".join(out)

def fill(text, tag, html):
    return re.sub(rf"<!--{tag}-->.*?<!--/{tag}-->", f"<!--{tag}-->{html}<!--/{tag}-->", text, flags=re.S)

for page in [SITE / "index.html", SITE / "packages" / "bronze-bus.html"]:
    if not page.exists(): continue
    t = page.read_text()
    t = fill(t, "CAL", "".join(month_html(y, m) for y, m in MONTHS))
    t = fill(t, "TICKER", ticker_html())
    page.write_text(t)
    print("filled", page.name)
