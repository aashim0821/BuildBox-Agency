/* BUILDBOX concept for Deafa — progressive enhancement only.
   Every section is readable and every CTA works without this file. */
(() => {
  document.documentElement.classList.remove("no-js");

  // PLACEHOLDER contact numbers. Swap for Deafa's real WhatsApp/phone before any demo goes live.
  const WA = "971500000000";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const wa = (text) => `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;
  const fmt = (d, opts) => d.toLocaleDateString("en-GB", { timeZone: "Asia/Dubai", ...opts });

  /* header border once scrolled */
  const hdr = $(".hdr");
  const onScroll = () => hdr && hdr.classList.toggle("is-stuck", scrollY > 8);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* next coach: the next Wednesday in Dubai time (bus leaves 9:00 Dubai) */
  const ticket = $("[data-next]");
  if (ticket) {
    const now = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Dubai" }));
    const d = new Date(now); d.setHours(0, 0, 0, 0);
    const add = (3 - d.getDay() + 7) % 7;
    d.setDate(d.getDate() + (add === 0 && now.getHours() >= 9 ? 7 : add));
    const back = new Date(d); back.setDate(d.getDate() + 10);
    $("[data-next-date]", ticket).textContent = fmt(d, { weekday: "short", day: "numeric", month: "short" });
    $$("[data-next-short]").forEach(el => el.textContent = fmt(d, { weekday: "short", day: "numeric", month: "short" }));
    $("[data-next-back]", ticket).textContent = fmt(back, { weekday: "short", day: "numeric", month: "short" });
    const days = Math.round((d - new Date(now.toDateString())) / 864e5);
    $("[data-next-in]", ticket).textContent = days === 0 ? "Leaves today" : days === 1 ? "Leaves tomorrow" : `Leaves in ${days} days`;
    const label = fmt(d, { weekday: "long", day: "numeric", month: "long" });
    $$("[data-wa-next]").forEach(a => a.href = wa(`Assalamu alaikum. I'd like to reserve seats on the Umrah coach leaving ${label}. How many seats are left?`));
  }

  /* language switcher stub: proves RTL + script coverage; strings are drafts */
  const STR = {
    ar: { dir: "rtl", name: "العربية", h1: "العمرة من الإمارات، كل أسبوع، بلا حيرة.", lede: "حافلة كل أربعاء، وطيران كل خميس. التأشيرة والفنادق القريبة من الحرم والوجبات الهندية والزيارات بسعر واحد، مع فريق واحد يمكنك الاتصال به.", wa: "احجز عبر واتساب", call: "اتصل بنا", pk: "الباقات", dt: "المواعيد", fq: "الأسئلة", next: "الحافلة القادمة" },
    ur: { dir: "rtl", name: "اردو", h1: "متحدہ عرب امارات سے عمرہ، ہر ہفتے، بغیر کسی الجھن کے۔", lede: "ہر بدھ کو بس، ہر جمعرات کو پرواز۔ ویزا، حرم کے قریب ہوٹل، ہندوستانی کھانا اور زیارت، سب ایک قیمت میں۔", wa: "واٹس ایپ پر بات کریں", call: "کال کریں", pk: "پیکجز", dt: "تاریخیں", fq: "سوالات", next: "اگلی بس" },
    ml: { dir: "ltr", name: "മലയാളം", h1: "യുഎഇയിൽ നിന്ന് ഉംറ, എല്ലാ ആഴ്ചയും, ആശങ്കയില്ലാതെ.", lede: "എല്ലാ ബുധനാഴ്ചയും ബസ്, എല്ലാ വ്യാഴാഴ്ചയും വിമാനം. വിസ, ഹറമിനടുത്തുള്ള ഹോട്ടൽ, ഇന്ത്യൻ ഭക്ഷണം, സിയാറത്ത് — എല്ലാം ഒരു വിലയിൽ.", wa: "വാട്ട്‌സ്ആപ്പിൽ ബന്ധപ്പെടുക", call: "വിളിക്കുക", pk: "പാക്കേജുകൾ", dt: "തീയതികൾ", fq: "ചോദ്യങ്ങൾ", next: "അടുത്ത ബസ്" },
    ta: { dir: "ltr", name: "தமிழ்", h1: "அமீரகத்திலிருந்து உம்ரா, ஒவ்வொரு வாரமும், குழப்பமின்றி.", lede: "ஒவ்வொரு புதன்கிழமையும் பேருந்து, ஒவ்வொரு வியாழக்கிழமையும் விமானம். விசா, ஹரம் அருகே ஹோட்டல், இந்திய உணவு, ஸியாரத் — அனைத்தும் ஒரே விலையில்.", wa: "வாட்ஸ்அப்பில் பேசுங்கள்", call: "அழையுங்கள்", pk: "பேக்கேஜ்கள்", dt: "தேதிகள்", fq: "கேள்விகள்", next: "அடுத்த பேருந்து" }
  };
  const base = {};
  $$("[data-i18n]").forEach(el => base[el.dataset.i18n + "|" + $$("[data-i18n='" + el.dataset.i18n + "']").indexOf(el)] = el.textContent);
  const setLang = (code) => {
    const s = STR[code];
    document.documentElement.lang = code;
    document.documentElement.dir = s ? s.dir : "ltr";
    $$("[data-i18n]").forEach(el => {
      const k = el.dataset.i18n;
      const i = $$("[data-i18n='" + k + "']").indexOf(el);
      el.textContent = s && s[k] ? s[k] : base[k + "|" + i];
    });
    $$(".lang [role=menuitemradio]").forEach(b => b.setAttribute("aria-checked", b.dataset.lang === code));
    $(".lang > button span").textContent = s ? s.name : "English";
    $(".i18n-note")?.classList.toggle("show", !!s);
    try { localStorage.setItem("deafa-lang", code); } catch (e) {}
  };
  const lang = $(".lang");
  if (lang) {
    const btn = $("button", lang);
    btn.addEventListener("click", () => { const o = lang.classList.toggle("open"); btn.setAttribute("aria-expanded", o); });
    $$("[role=menuitemradio]", lang).forEach(b => b.addEventListener("click", () => { setLang(b.dataset.lang); lang.classList.remove("open"); btn.setAttribute("aria-expanded", false); btn.focus(); }));
    document.addEventListener("click", e => { if (!lang.contains(e.target)) lang.classList.remove("open"); });
    document.addEventListener("keydown", e => { if (e.key === "Escape" && lang.classList.contains("open")) { lang.classList.remove("open"); btn.focus(); } });
    let saved = null; try { saved = localStorage.getItem("deafa-lang"); } catch (e) {}
    const q = new URLSearchParams(location.search).get("lang");
    if (q || (saved && saved !== "en")) setLang(q || saved);
  }

  /* contact dock appears once the hero CTAs scroll away, so it never doubles up */
  const dock = $(".dock"), anchor = $("[data-dock-anchor]");
  if (dock && anchor && "IntersectionObserver" in window) {
    new IntersectionObserver(([e]) => dock.classList.toggle("show", !e.isIntersecting && e.boundingClientRect.top < 0)).observe(anchor);
  } else if (dock) dock.classList.add("show");

  /* reveal */
  if (!reduce && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
    $$(".reveal").forEach(el => io.observe(el));
  } else $$(".reveal").forEach(el => el.classList.add("in"));

  /* route line in "how it works" fills as you read */
  const steps = $(".steps");
  if (steps && !reduce) {
    const route = $(".route", steps);
    const upd = () => {
      const r = steps.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight * .6 - r.top) / r.height));
      route.style.setProperty("--p", p.toFixed(3));
    };
    addEventListener("scroll", upd, { passive: true }); upd();
  }

  /* ticker: duplicate once for a seamless loop */
  const track = $(".ticker-track");
  if (track && !reduce) track.innerHTML += track.innerHTML.replace(/<span/g, '<span aria-hidden="true"');

  /* calendar: pick a date, get a pre-written WhatsApp message */
  const picked = $(".picked");
  $$(".month button").forEach(b => b.addEventListener("click", () => {
    $$(".month button[aria-pressed=true]").forEach(x => x.setAttribute("aria-pressed", "false"));
    b.setAttribute("aria-pressed", "true");
    const mode = b.classList.contains("bus") ? "coach" : "flight";
    const label = b.dataset.label;
    $("strong", picked).textContent = label;
    $("[data-picked-meta]", picked).textContent = mode === "coach" ? "Coach · boards Sharjah 8:00, Dubai 9:00 · back 10 days later" : "Flight · timings confirmed on booking";
    $("a", picked).href = wa(`Assalamu alaikum. I'd like to reserve the Umrah ${mode} on ${label}. Please share prices and seats left.`);
  }));

  /* package builder (package page) */
  const form = $(".builder form");
  if (form) {
    const out = $("output", form), total = $("[data-total]", form), per = $("[data-per]", form), go = $("[data-wa-book]", form);
    let n = 2;
    $$(".stepper button", form).forEach(b => b.addEventListener("click", () => { n = Math.min(12, Math.max(1, n + (+b.dataset.step))); out.textContent = n; calc(); }));
    const calc = () => {
      const room = form.room.value, meals = form.meals.value, date = form.date.value;
      const price = +$(`input[name=room][value=${room}]`, form).dataset[meals];
      per.textContent = "AED " + price.toLocaleString("en-US");
      total.textContent = "AED " + (price * n).toLocaleString("en-US");
      go.href = wa(`Assalamu alaikum. I'd like to book Bronze Umrah by bus (${meals === "food" ? "with meals" : "without meals"}), ${room} room, ${n} pilgrim${n > 1 ? "s" : ""}, departing ${date}. Estimated AED ${(price * n).toLocaleString("en-US")}. Please confirm.`);
      $$(".seg small[data-room]", form).forEach(s => s.textContent = "AED " + (+$(`input[value=${s.dataset.room}]`, form).dataset[meals]).toLocaleString("en-US"));
    };
    form.addEventListener("change", calc); calc();
  }
})();
