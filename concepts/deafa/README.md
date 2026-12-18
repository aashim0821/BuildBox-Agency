# BUILDBOX concept for Deafa

Unsolicited homepage and package-page concept for Deafa Tourism (Umm Hurair, Dubai). **Not affiliated with Deafa. Do not deploy publicly under their name or domain.** Every page carries a "BUILDBOX concept for Deafa" ribbon and `noindex`. The concept lives outside `public/`, so the agency site's Vercel build never ships it.

- `site/index.html`: homepage
- `site/packages/bronze-bus.html`: Bronze by coach package page
- `screenshots/`: before (live site, 18 Dec 2026) and after, desktop and mobile, plus side-by-side `compare-*.jpg`
- `tools/build_calendar.py`: regenerates the departure calendar and ticker

Run locally: `python3 -m http.server 8765 --directory concepts/deafa/site`, then open http://localhost:8765. Add `?lang=ar` (or `ur`, `ml`, `ta`) to see the RTL and script stubs.

---

## 1. Audit of deafagroup.com (18 Dec 2026)

Fair warning first: the live site is not a weak template. It already has a next-departure badge, a countdown, live prices, WhatsApp links with pre-written messages, a skip link and alt text. The pitch has to beat a decent site, so the problems below are about trust, clarity and focus, not basics.

**Looks templated**
- Homepage hero and every package card use the same Haram and Kaaba photos (`makkah-day.webp`, `kaaba.webp`, `nabawi.webp`). Bronze, Silver and Gold cards look identical, so the photo tells you nothing about the hotel you are paying for.
- Plus Jakarta Sans, a blue gradient, rounded cards and a blue-highlighted half-headline ("Umrah packages from Dubai, **by bus and by air.**") is the default 2024 SaaS-template look. Nothing in it is specific to Deafa.
- The Bronze page headline is clearly generated: "Bronze Umrah from Dubai, burj al deafah and warif al deafah, about 900 m." Hotel names are in lower case.

**Trust signals missing or buried**
- The text has no licence number, no Ministry of Hajj and Umrah or DET reference, and no trade licence. The only regulator mention is "Nusuk-approved kitchens".
- There are no reviews at all: no Google rating, no quotes, no count. "20+ years" is the only proof.
- There are four "Recent groups" photos, all captioned "Pilgrims travelling with Deafa", with no date and no departure named, so they can't prove the groups are recent.
- "Bank accounts" sits in the top bar but there's no statement like "we never ask you to pay a personal account". That matters in a market with Umrah scams.

**Inclusions and data**
- There's no "not included" list anywhere on the homepage. The words "not included" and "exclude" appear zero times.
- The meningitis vaccine is never mentioned, but it's the document most likely to delay a visa.
- The numbers contradict each other. The Bronze page says "about 900 m", yet its own hotel cards say 750 m (Burj Al Deafah) and 650 m (Waref Al Deafah).
- Bronze page, infant prices: Air with food is AED 899 but Air without food is AED 1,199, so the cheaper meal option costs more. That's probably a data error.
- Every "Details" link on the Budget, Bronze, Silver and Gold bus cards goes to the same `/umrah-from-dubai-by-bus-with-food` page.
- The Madinah hotel is "confirmed on booking" for every tier except Budget.

**Focus, mobile and speed**
- The homepage has 16 H2 sections and is 13,508 px tall on desktop and 29,850 px on mobile, about 35 phone screens. Packages, calculator, quiz, calendar, visas, transport, catering, hotels, guides and FAQ all compete.
- On a 390 px phone the first thing after the hero is a four-field search form, before any package, price table or date list.
- There are 53 tap targets under 32 px on mobile.
- Speed is fine. The page loads in about 2.3 s on the person's connection and transfers about 660 KB (507 KB of it images), with 105 `<img>` tags in the DOM.

**Booking flow**
- WhatsApp is strong and pre-filled, but three paths compete: "Book now" (modal), "Search packages" (filter) and a seven-field "Reserve your seat" form. The WhatsApp message doesn't carry the room type, pilgrim count or date, so staff have to ask again.

## 2. Two visual directions

**A. Stone & Ink (chosen).** Warm paper (#F4F1EA) like ihram cotton and Madinah stone, ink-black type, Deafa's existing navy as the only brand accent, and a muted clay (#9C4320) used only for warnings like the vaccine deadline. Headlines are set in Instrument Serif, a narrow editorial serif that reads like a printed itinerary. Body text is Instrument Sans with tabular numbers for prices. Arabic uses IBM Plex Sans Arabic. The photography is documentary only: this week's real group, the actual coach, the kitchen, a room as it is. There's no Kaaba hero and no gold. Motion is limited to things that inform: a pulsing "live" dot on the next departure, a slow departures ticker, a route line that fills as you read the steps, and a one-time fade-in. All of it switches off with reduced motion.

**B. Timetable (rejected).** A near-black interface with signal-amber type and mono numerals, built like a transport departure board, with a giant flip-board hero of dates. It's very clear about schedule, but it reads as a bus company rather than a spiritual journey. Dark UI is also harder to read on budget Android phones in Gulf sunlight.

**Why A, from first principles:** these customers are spending a month's savings on something sacred, often for the first time, and they decide on trust. Calm, printed-paper typography signals care and permanence. A single accent colour makes every price and every button obvious. Real-photo direction is the strongest trust signal there is because competitors can't fake it. The quality bar comes from the simplyworks.agency reference: oversized editorial headlines, numbered sections "(01)…(06)", generous space and a ticker. The tone is quieter because the subject asks for it.

## 3. Key decisions

1. **Every hero answers when, how much and who to talk to.** The next coach date (computed live in Dubai time), "from AED 899" and WhatsApp plus call buttons. Everything else waits.
2. **Three columns, not five tiers.** The comparison table shows Bronze, Silver and Air, because those cover about 90% of decisions. Budget and Gold are mentioned in a note. Rows are ordered by what families actually weigh: walking distance first.
3. **"Not included" is a full column, styled as equal to "Included".** Hiding costs is what kills trust after the booking.
4. **The calendar and booking builder write the WhatsApp message.** Picking a date, room, meals and pilgrim count produces one complete message ("Bronze by bus, with meals, quad, 3 pilgrims, Wed 13 Jan, est. AED 3,447"). The customer still talks to a human, but staff get a qualified lead first time.
5. **Placeholders are designed, not lorem.** Each photo slot carries its shot direction, and each review slot carries the rule for picking it. That makes them a brief for Deafa's own team.
6. **RTL is built in.** Logical CSS properties throughout, so Arabic and Urdu flip with one `dir` change. The ticker reverses direction and the ticket's punched notches swap sides.
7. **Performance budget.** Plain HTML/CSS and 3 KB of JS, self-hosted fonts (about 140 KB total page weight), no frameworks. Lighthouse mobile scores: 99 Performance, 100 Accessibility, 100 Best Practices on both pages. SEO shows 60 only because the concept is deliberately `noindex`.

## 4. Pitch summary (5 lines)

1. **What's wrong now:** your site looks like everyone's. The same stock Haram photo appears on every tier, there's no licence, no reviews and no "not included" list, and it's 35 phone screens long.
2. **What we fixed:** one calm page that answers when, how much and who to call in the first screen, with one honest table comparing Bronze, Silver and Air.
3. **Trust:** a licence block, real dated group photos, sourced reviews, and a plain "what you pay for, and what you don't".
4. **Conversion:** pick a date, room and pilgrims, and the site writes a complete WhatsApp booking message, so your team gets ready-to-quote leads instead of "price?".
5. **Expected impact:** fewer back-and-forth chats per booking and more enquiries from first-time families who currently leave unsure. We'd measure it from the WhatsApp clicks and message completeness in the first 30 days. These are hypotheses, not promised numbers.

## 5. What I couldn't check

- **Licence numbers, review sources, real photos and office hours** were not available, so all are placeholders.
- **Nights for Air packages, coach journey time, visa processing time and "not included" items** were inferred and are marked "confirm" on the page.
- **Prices** were copied from the live site on 18 Dec 2026. The brief said Bronze starts around AED 899, but the live site lists AED 899 for **Budget** without meals; Bronze starts at AED 999.
- **Translations** for Arabic, Urdu, Malayalam and Tamil are drafts for layout testing and need native review. Urdu, Malayalam and Tamil rely on system fonts (Noto on Android); Nastaliq for Urdu was not loaded.
- **Lighthouse on the live site** was not run because this environment can't reach deafagroup.com. The speed figures above came from the browser's own timing on one connection.
- **Real devices** were not tested. iOS Safari, low-end Android and screen readers were checked only by automated audit and headless Chromium.
- **The vaccine rule** comes from the Saudi Ministry of Health's Umrah health regulations ([moh.gov.sa](https://www.moh.gov.sa/en/HealthAwareness/Pilgrims-Health/Documents/Health-Regulations-Umrah-EN.pdf)). It should be rechecked before launch.
- **Phone and WhatsApp numbers** in the concept are placeholders (+971 50 000 0000), so a test click never messages Deafa.
