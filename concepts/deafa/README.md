# BUILDBOX concept for Deafa

Unsolicited homepage and package-page concept for Deafa Tourism (Umm Hurair, Dubai). **Not affiliated with Deafa. Do not deploy publicly under their name or domain.** Every page carries a "BUILDBOX concept for Deafa" ribbon and `noindex`. The concept lives outside `public/`, so the agency site's Vercel build never ships it.

**Version 2** (this one) keeps the Stone & Ink direction and adds what the simplyworks.agency reference does best: a world you move through. The hero is a scroll-driven coach window from Dubai to Makkah, and three 3D explorers let families see the decisions they're making: the walk from each hotel to the Haram, the room with four, three or two beds, and the coach racing the flight.

- `site/index.html` (English) and `site/ar/index.html` (Arabic, full RTL)
- `site/packages/bronze-bus.html`, `silver-bus.html`, `air.html`
- `site/assets/world3d.js`: the 3D explorers (three.js, bundled), loaded only when you scroll near one
- `src/`: everything is generated from `data.py` (prices, dates, strings), `scene.py` (the journey illustration), `x3d.py` (3D sections) and `build.py`. Edit data, then `python3 concepts/deafa/src/build.py`
- `src/3d/world3d.js`: 3D source. Rebuild with `npm i three esbuild` in any folder, then `NODE_PATH=<that folder>/node_modules node concepts/deafa/src/3d/build.mjs`
- `screenshots/`: before (live site, 18 Dec 2026) and after, plus side-by-side `compare-*.jpg`

Run locally: `python3 -m http.server 8765 --directory concepts/deafa/site`, then open http://localhost:8765 (the 3D views need a server, not a double-clicked file). Use the language menu for Arabic, and Urdu, Malayalam and Tamil hero stubs.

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
- The buffet photo looks AI-generated (impossible plate geometry, melted serving spoons) and the desert caravan is stock. Neither shows Deafa's real kitchen or coach, so both undermine the real group photos that sit nearby.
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

1. **Every hero answers when, how much and who to talk to, and lets you choose straight away.** The next coach date (computed live in Dubai time), "from AED 899" and WhatsApp plus call buttons sit in the first screen. So do a coach or air toggle and all four tiers with distance and lowest price: picking one updates the price and the WhatsApp message, and "See the walk" flies the drone view to that hotel.
2. **The hero is the journey itself.** First-time pilgrims' biggest unknown is the trip: what happens at the border, where you put on ihram, when you arrive. Scrolling rides the coach through five stops (Sharjah and Dubai, the desert, Al Ghuwaifat, the Meeqat, Makkah) with day turning to night, and ends on the Talbiyah. It teaches the itinerary without a paragraph of text. Mouse movement and phone tilt add parallax, so the first screen responds before you scroll. A "skip the journey" link and the rail let anyone jump straight on.
3. **3D only where it answers a money question.** Each 3D view exists because a family is trading money for something they can't picture:
   - *Drone view (distance).* All four tiers: Budget (Johra Mayassar, 1.5 km), Bronze (650 to 750 m), Silver (500 m) and Gold (Elaf Al Diamond, 300 m). Silver costs about AED 130 more than Bronze, mostly for 500 m instead of 650 to 750 m. Numbers don't land; a walk does. The drone flies to the hotel and walks the route, showing minutes at a normal pace and at an older parent's pace, five prayers a day.
   - *Room view (4, 3 or 2 beds).* The price gap between quad and double is about AED 300 per person. The same 4 × 5 m room shows how floor space per person drops from 7.5 m² to 2.8 m², from above, from the door, and from the bed. It also says plainly that "sharing" means four pilgrims of the same gender who may be strangers. On package pages it's linked to the booking builder, so choosing a room in one changes the other.
   - *Coach or flight.* Both leave at 09:00 Wednesday. The flight family is in Makkah by evening while the coach is still crossing Saudi Arabia overnight, with prices beside each. Drag sideways to scrub time.
4. **Three columns, not five tiers.** Bronze, Silver and Air cover most decisions; Budget and Gold are noted. The cards are "dealt" from one stack as you scroll (desktop), echoing simplyworks' card deck.
5. **"Not included" is a full column, equal to "Included".** Hiding costs is what kills trust after the booking.
6. **The calendar and booking builder write the WhatsApp message.** Date, room, meals and pilgrims become one complete message with an estimate, so staff get a qualified lead first time.
7. **Real photos only.** v2 uses Deafa's own group, hotel and room photos from their site and drops the stock and AI-looking images. Reviews and the licence block remain clearly marked placeholders.
8. **Arabic is a real page, not a toggle.** Full Arabic home with RTL layout from the same stylesheet (logical CSS properties), Amiri for headings and IBM Plex Sans Arabic for text. The 3D labels and panels are translated too.
9. **Speed is protected.** The page is plain HTML and CSS with a 16 KB script. The 3D bundle (about 155 KB gzipped) loads only when you scroll near a 3D view, renders only while on screen, and falls back to the same facts as text if WebGL isn't available. Lighthouse mobile, served compressed as any host would: Performance 94 (home), 90 (Arabic), 97 (package pages); Accessibility 100; Best Practices 100 on every page. SEO shows 63 only because the concept is deliberately `noindex`.
10. **Reduced motion is respected.** The 3D cameras jump instead of flying, cards don't deal, and fades are off.

### Review pass and ideas from the one-page v3 (18 Dec 2026)

- **The hero fits a 13" laptop.** The heading now scales with screen height, so the picker and both buttons sit above the fold at 1440×900 and 1366×768.
- **A meals switch in the hero.** Prices in the tier picker flip between "without" and "with 3 meals a day", because meals are the second-biggest price driver after distance.
- **People in the room.** Each bed has a seated pilgrim, so "sharing" visibly means four people, and the bed view hides your own figure. The copy says plainly that sharing means strangers of the same gender.
- **Ride along.** On the route map, one tap drops the camera behind the coach and follows it to Makkah. The flight path hides while you ride.
- **Return dates on the board** ("Back Sat 2 Jan"), as Deafa lists them.
- **Facts checked on deafagroup.com and added:** a deposit holds the seat (bank transfer or Aani QR), the UAE residence visa must be valid for 3 months, ihram is free for men, and the Madinah team helps book the Rawdah on Nusuk.
- **One number per fact.** Bronze is 650–750 m everywhere (Deafa's hotel pages; their listing says "about 900 m", flagged on the page), and the road is about 2,000 km everywhere.
- **Fixes:** 3D labels stay inside the frame on phones, and the floating WhatsApp dock steps aside when it would cover "Hold this date", the closing buttons or a 3D view's controls.

## Opening on a live 3D Makkah at dusk

- **What changed.** The first screen is now a 3D city at dusk with the Haram lit up. Picking a tier in the hero flies the camera to that tier's hotel and walks the route to the Haram, with a card showing distance, walking time and a WhatsApp link for that hotel. The coach journey moved to the second section.
- **Why.** People decide in the first screen whether a site is worth their time. The question every pilgrim asks first is "how far is my hotel from the Haram?", so the opening screen now answers it visually, before any scrolling.
- **Speed.** A still image of the same city shows at once, and the live 3D loads only after the page has finished loading. Devices with no graphics chip (they draw 3D on the CPU) keep the still until someone taps, so slow phones stay smooth.
- **Lighthouse (mobile, 18 Dec):** home 93, Bronze page 97, Arabic 85 to 89, accessibility and best practices 100 on all three. SEO is held back only by the deliberate noindex tag.
- **Skipped on purpose:** a booking form on the home page. Every button already opens WhatsApp with the tier, meals and date filled in, and the package pages have the full builder with a live estimate.

## 4. Pitch summary (5 lines)

1. **What's wrong now:** your site looks like everyone's. The same stock Haram photo appears on every tier, there's no licence, no reviews and no "not included" list, and it's 35 phone screens long.
2. **What we built:** a site that lets a family *see* their Umrah before they pay: ride the coach from Dubai to Makkah, fly over the hotels to see the walk, and stand inside the room they're choosing.
3. **Trust:** your real groups and hotels, a licence block, sourced reviews and a plain "what you pay for, and what you don't", in English and Arabic.
4. **Conversion:** every choice (tier, room, date, pilgrims) writes a complete WhatsApp booking message, so your team gets ready-to-quote leads instead of "price?".
5. **Expected impact:** fewer back-and-forth chats, more confident upgrades to Silver and smaller rooms, and more first-time families who stay. We'd measure WhatsApp clicks, message completeness and tier mix in the first 30 days. These are hypotheses, not promised numbers.

## 5. What I couldn't check

- **Licence numbers, review sources, real photos and office hours** were not available, so all are placeholders.
- **Nights for Air packages, coach journey time, visa processing time and "not included" items** were inferred and are marked "confirm" on the page.
- **3D views are illustrations, and say so on the page.** The Makkah city and hotel directions are invented; only the walking distances are Deafa's figures (walking times assume 75 and 45 m a minute). The room is an illustrative 4 × 5 m, not a measured Deafa room. The route map is stylised; the 26-hour coach and 7-hour flight timings (including 2.5 h at the airport and a 1.5 h transfer from Jeddah) are estimates, and Deafa's departure airport and arrival city weren't published.
- **3D on real phones** was checked in headless Chromium with software rendering only, not on an actual low-end Android or iPhone. Frame rate on older phones is the main risk.
- **Budget and Gold** have only a hotel, a distance and lowest prices (coach AED 899 and 1,629 without meals; air AED 2,049 and 2,819), taken from the live site's package cards. Their room-by-room prices and star ratings weren't collected, and the air figures may include meals.
- **Prices** were copied from the live site on 18 Dec 2026. The brief said Bronze starts around AED 899, but the live site lists AED 899 for **Budget** without meals; Bronze starts at AED 999.
- **Translations** for Arabic, Urdu, Malayalam and Tamil are drafts for layout testing and need native review. Urdu, Malayalam and Tamil rely on system fonts (Noto on Android); Nastaliq for Urdu was not loaded.
- **Lighthouse on the live site** was not run because this environment can't reach deafagroup.com. The speed figures above came from the browser's own timing on one connection.
- **Other real-device checks** were not done. iOS Safari, low-end Android and screen readers were checked only by automated audit and headless Chromium.
- **The vaccine rule** comes from the Saudi Ministry of Health's Umrah health regulations ([moh.gov.sa](https://www.moh.gov.sa/en/HealthAwareness/Pilgrims-Health/Documents/Health-Regulations-Umrah-EN.pdf)). It should be rechecked before launch.
- **Phone and WhatsApp numbers** in the concept are placeholders (+971 50 000 0000), so a test click never messages Deafa.

## The whole site (v5, 18 Dec 2026)

Every page deafagroup.com has now exists in the concept, in English, each with one live piece so no page is a flat text page:

| Page | Live piece |
|---|---|
| `packages/` | Tier cards, full price table, price calculator with a room that fills with beds, 3D walk, coach-vs-flight race |
| `packages/budget-bus.html`, `gold-bus.html` | Same package template as Bronze/Silver (3D room, route, drone walk, booking builder) |
| `packages/air.html` | Now covers all four tiers |
| `packages/family.html` | Plan picker; family that lines up as you add people, rooms and vehicle worked out; 3D room |
| `packages/ramadan.html` | 30 moon nights that light up for the group you pick; interest form to WhatsApp |
| `departures.html` | Live countdown, coach/plane vignette, three months of dates, calendar |
| `hotels.html` | Radial distance map with a walker; 3D drone; all hotels with city filter; 3D room |
| `visa.html` | Stay slider picks the visa; flip-card documents with ticks saved on the phone; fines |
| `transport.html` | 3D forecourt: pick a vehicle, the roof lifts, your group takes its seats, price splits |
| `catering.html` | Plate that fills per tier and meal |
| `guides/` | How to perform Umrah with 3D Tawaf and Sa'i, road guide with hour-by-hour line and ride-along, coach-or-flight race, documents, packing list with a bag that fills |
| `about.html`, `contact.html`, `faq.html` | Count-up stats and office map; WhatsApp message composer; searchable FAQ |
| `legal/*.html` | Structure only. Deafa's lawyers write the words. |

Source: `src/pages.py` (pages, site menu, footer), new 3D scenes `rites` and `fleet` in `src/3d/world3d.js`.
Budget and Gold now use the full price tables from their package pages, so the cheapest flight is AED 1,939 (no meals), not 2,049.
Not built: the eight emirate city pages and month pages (SEO landing pages, same template as `departures.html`), Arabic versions of the inside pages.

## v6: our own structure, not Deafa's (18 Dec 2026)

Deafa's site is organised like its back office: packages, services, hotels, bank accounts. Copying that made the concept a reskin. A pilgrim thinks in steps, so the site is now five pages in order, each ending with "next step":

1. `plan.html` Plan your Umrah: six choices (who's going, coach or flight, the walk, the room, meals, price and date). One shared state: the presets, the 3D race, the 3D city, the 3D room and the calculator all stay in step, a trip bar follows you down the page, and the WhatsApp message carries every choice.
2. `dates.html` Dates: countdown, every departure with its return day, calendar, Ramadan nights.
3. `ready.html` Get ready: enter your travel date and every task gets a deadline (passport, vaccine, visa, packing, the rites in 3D).
4. `stay.html` Your days there: a day in Makkah hour by hour (the walk, the hotels, the food, the cars and ziyarat, then Madinah).
5. `why.html` Why Deafa: promises, offices, questions, a message composer, paying safely.

Package pages and the two deep guides stay as detail pages. The old copied URLs (`visa.html`, `hotels.html`, `packages/index.html`, etc.) now redirect to the right step.
