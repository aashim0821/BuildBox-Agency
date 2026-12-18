/* BUILDBOX concept for Deafa: progressive enhancement only.
   Every section is readable and every CTA works without this file. */
(() => {
  const root = document.documentElement;
  // PLACEHOLDER contact number. Swap for Deafa's real WhatsApp before any demo goes live.
  const WA = "971500000000";
  const mq = matchMedia("(prefers-reduced-motion: reduce)");
  let reduce = mq.matches;
  root.classList.toggle("reduce", reduce);
  mq.addEventListener?.("change", e => { reduce = e.matches; root.classList.toggle("reduce", reduce); });

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const wa = text => `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;
  const isAr = root.lang === "ar";
  const rtl = root.dir === "rtl";
  const locale = isAr ? "ar-AE-u-nu-latn" : "en-GB";
  const fmt = (d, o) => d.toLocaleDateString(locale, { timeZone: "UTC", ...o });

  /* ---------- header ---------- */
  const hdr = $(".hdr");
  const stuck = () => hdr && hdr.classList.toggle("is-stuck", scrollY > 8);
  addEventListener("scroll", stuck, { passive: true }); stuck();

  /* ---------- next coach, Dubai time (coach leaves Dubai 9:00 every Wednesday) ---------- */
  (() => {
    const els = $$("[data-next-short]");
    if (!els.length) return;
    const dubai = new Date(Date.now() + 4 * 36e5); // UTC+4, no DST
    const d = new Date(Date.UTC(dubai.getUTCFullYear(), dubai.getUTCMonth(), dubai.getUTCDate()));
    let add = (3 - d.getUTCDay() + 7) % 7;
    if (add === 0 && dubai.getUTCHours() >= 9) add = 7;
    d.setUTCDate(d.getUTCDate() + add);
    els.forEach(el => el.textContent = fmt(d, { weekday: "short", day: "numeric", month: "short" }));
    const label = d.toLocaleDateString("en-GB", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long" });
    $$("[data-wa-next]").forEach(a => a.href = wa(`Assalamu alaikum. I would like to reserve seats on the Umrah coach leaving ${label}. How many seats are left?`));
  })();

  /* ---------- language menu + hero-only stub for UR / ML / TA ---------- */
  const STR = {
    ur: { dir: "rtl", name: "اردو", h1: "متحدہ عرب امارات سے عمرہ، ہر ہفتے، بغیر کسی الجھن کے۔", lede: "ہر بدھ کو بس، ہر جمعرات کو پرواز۔ ویزا، حرم کے قریب ہوٹل، ہندوستانی کھانا اور زیارت، سب ایک قیمت میں۔", wa: "واٹس ایپ پر بات کریں", call: "کال کریں" },
    ml: { dir: "ltr", name: "മലയാളം", h1: "യുഎഇയിൽ നിന്ന് ഉംറ, എല്ലാ ആഴ്ചയും, ആശങ്കയില്ലാതെ.", lede: "എല്ലാ ബുധനാഴ്ചയും ബസ്, എല്ലാ വ്യാഴാഴ്ചയും വിമാനം. വിസ, ഹറമിനടുത്തുള്ള ഹോട്ടൽ, ഇന്ത്യൻ ഭക്ഷണം, സിയാറത്ത്, എല്ലാം ഒരു വിലയിൽ.", wa: "വാട്ട്‌സ്ആപ്പിൽ ബന്ധപ്പെടുക", call: "വിളിക്കുക" },
    ta: { dir: "ltr", name: "தமிழ்", h1: "அமீரகத்திலிருந்து உம்ரா, ஒவ்வொரு வாரமும், குழப்பமின்றி.", lede: "ஒவ்வொரு புதன்கிழமையும் பேருந்து, ஒவ்வொரு வியாழக்கிழமையும் விமானம். விசா, ஹரம் அருகே ஹோட்டல், இந்திய உணவு, ஸியாரத், அனைத்தும் ஒரே விலையில்.", wa: "வாட்ஸ்அப்பில் பேசுங்கள்", call: "அழையுங்கள்" }
  };
  const lang = $(".lang");
  if (lang) {
    const btn = $("button", lang), menu = $("ul", lang);
    const open = v => { btn.setAttribute("aria-expanded", v); menu.style.display = v ? "block" : ""; };
    btn.addEventListener("click", e => { e.stopPropagation(); open(btn.getAttribute("aria-expanded") !== "true"); });
    document.addEventListener("click", e => { if (!lang.contains(e.target)) open(false); });
    lang.addEventListener("keydown", e => { if (e.key === "Escape") { open(false); btn.focus(); } });
    const copy = $(".hero-copy");
    const targets = copy ? { h1: $(".h1", copy), lede: $(".lede", copy), wa: $(".btn--wa span", copy), call: $(".btn--ghost span", copy) } : {};
    const base = Object.fromEntries(Object.entries(targets).filter(([, el]) => el).map(([k, el]) => [k, el.textContent]));
    const baseLang = root.lang, baseDir = root.dir;
    $$("[data-stub]", lang).forEach(b => b.addEventListener("click", () => {
      const s = STR[b.dataset.stub];
      const on = b.getAttribute("aria-pressed") !== "true";
      $$("[data-stub]", lang).forEach(x => x.setAttribute("aria-pressed", "false"));
      Object.entries(targets).forEach(([k, el]) => { if (el) el.textContent = on ? s[k] : base[k]; });
      if (copy) { copy.lang = on ? b.dataset.stub : baseLang; copy.dir = on ? s.dir : baseDir; }
      b.setAttribute("aria-pressed", String(on));
      $(".i18n-note")?.classList.toggle("show", on);
      $("span:last-child", btn).textContent = on ? s.name : (isAr ? "العربية" : "English");
      open(false);
    }));
  }

  /* ---------- menu links glide to their section instead of jumping ---------- */
  const glide = (y, done) => {
    const y0 = scrollY, d = y - y0;
    if (reduce || Math.abs(d) < 2) { scrollTo(0, y); done && done(); return; }
    const T = Math.min(1400, Math.max(650, Math.abs(d) * .12)), t0 = performance.now();
    const ease = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    let stop = false; const cancel = () => { stop = true; };
    addEventListener("wheel", cancel, { once: true, passive: true }); addEventListener("touchstart", cancel, { once: true, passive: true });
    const step = now => {
      if (stop) return;
      const k = Math.min(1, (now - t0) / T);
      scrollTo(0, y0 + d * ease(k));
      k < 1 ? requestAnimationFrame(step) : (removeEventListener("wheel", cancel), removeEventListener("touchstart", cancel), done && done());
    };
    requestAnimationFrame(step);
  };
  document.addEventListener("click", e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const id = decodeURIComponent(a.getAttribute("href").slice(1));
    const el = id && document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    const hdr = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--hdr")) || 68;
    const y = Math.max(0, el.getBoundingClientRect().top + scrollY - hdr - 16);
    glide(y, () => {
      history.pushState(null, "", "#" + id);
      if (!el.hasAttribute("tabindex") && !/^(A|BUTTON|INPUT|SELECT|TEXTAREA)$/.test(el.tagName)) el.setAttribute("tabindex", "-1");
      el.focus({ preventScroll: true });
    });
  });

  /* ---------- coach or air: one choice for the whole page ---------- */
  const setMode = (m, quiet) => {
    root.dataset.mode = m;
    $$("button[data-mode]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.mode === m)));
    if (!quiet) document.dispatchEvent(new CustomEvent("deafa:mode", { detail: { mode: m } }));
  };
  window.__deafaMode = () => root.dataset.mode;
  setMode("bus", true);
  document.addEventListener("click", e => { const b = e.target.closest("button[data-mode]"); if (b) setMode(b.dataset.mode); });
  const veh = $("[data-veh]");
  if (veh && "IntersectionObserver" in window) new IntersectionObserver(es => es.forEach(e => veh.classList.toggle("on", e.isIntersecting))).observe(veh);
  else veh?.classList.add("on");

  /* ---------- hero picker: coach or air, and the four tiers ---------- */
  const pick = $(".pick");
  if (pick) {
    const modes = $$("[data-mode]", pick), tiers = $$("[data-pick]", pick);
    const from = $("[data-hero-from]"), walk = $("[data-pick-walk]", pick);
    const heroWa = $(".hero-copy .btn--wa");
    const nf = new Intl.NumberFormat("en-AE");
    const mealsBtn = $("[data-meals]", pick);
    let mode = "bus", tier = null, meals = false;
    const price = b => +(meals ? b.dataset[mode + "F"] : b.dataset[mode]);
    const names = { budget: "Budget", bronze: "Bronze", silver: "Silver", gold: "Gold" };
    const tell = () => { if (tier) { window.__deafaTier = tier; document.dispatchEvent(new CustomEvent("deafa:tier", { detail: { tier } })); } };
    const upd = () => {
      tiers.forEach(b => {
        b.setAttribute("aria-pressed", String(b.dataset.pick === tier));
        $("[data-pick-price]", b).textContent = "AED " + nf.format(price(b));
      });
      const chosen = tiers.find(b => b.dataset.pick === tier);
      const low = Math.min(...tiers.map(price));
      if (from) from.textContent = "AED " + nf.format(chosen ? price(chosen) : low);
      mealsBtn?.setAttribute("aria-pressed", String(meals));
      pick.classList.toggle("has-tier", !!tier);
      if (heroWa) heroWa.href = wa(`Assalamu alaikum. I would like ${tier ? names[tier] + " " : ""}Umrah ${mode === "air" ? "by air (Thursday flight)" : "by coach (Wednesday departure)"}${meals ? ", with meals" : ""}. Which dates have seats?`);
    };
    document.addEventListener("deafa:mode", e => { mode = e.detail.mode; upd(); });
    mealsBtn?.addEventListener("click", () => { meals = !meals; upd(); });
    tiers.forEach(b => b.addEventListener("click", () => {
      tier = tier === b.dataset.pick ? null : b.dataset.pick; upd(); tell();
      // on a phone the 3D city sits under the buttons: bring it up so you see the flight
      const city = $(".x3d--hero:not(.no-gl)");
      if (tier && city && innerWidth <= 760) city.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "end" });
    }));
    walk?.addEventListener("click", tell);
    upd();
  }

  /* ---------- journey: one scroll-driven scene ---------- */
  const journey = $(".journey");
  if (journey) {
    const svg = $(".world", journey);
    const layers = $$(".L", svg).map(g => ({ g, len: +g.dataset.len }));
    const glows = $$(".glow", svg);
    const wheels = $$(".j-wheel", svg);
    const sk = [0, 1, 2].map(i => $("#sk" + i, svg));
    const sun = $("#sun", svg), moon = $("#moon", svg), stars = $("#stars", svg), dim = $("#dim", svg);
    const stops = $$(".stop", journey);
    const railBtns = $$(".rail button", journey);
    const rail = $(".rail ol", journey);
    const arriveBtn = $(".arrive .btn", journey);
    const stage = $(".stage", journey);
    const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
    const KEYS = [ // p, top, middle, horizon
      [0, "#9fb7c9", "#f2c9a0", "#f7e3c4"],
      [.25, "#8fb3d1", "#cfe0ea", "#f3e7cf"],
      [.5, "#9fb0c4", "#f0c38c", "#f6d3a0"],
      [.68, "#1b2440", "#34426a", "#8b7a86"],
      [1, "#141c2e", "#2b3754", "#6b5a6a"]
    ].map(([p, ...c]) => [p, c.map(hex)]);
    const sky = p => {
      let i = 0; while (i < KEYS.length - 2 && p > KEYS[i + 1][0]) i++;
      const [p0, c0] = KEYS[i], [p1, c1] = KEYS[i + 1];
      const t = clamp((p - p0) / (p1 - p0));
      return c0.map((c, j) => `rgb(${c.map((v, k) => Math.round(lerp(v, c1[j][k], t))).join(",")})`);
    };
    // each stop owns an equal slice between p=.1 and p=.9; the arrival owns the rest
    const S0 = .1, S1 = .9, n = stops.length || 5;
    const stopAt = p => p < S0 ? -1 : p >= S1 ? n : Math.floor((p - S0) / ((S1 - S0) / n));
    let tx = 0, ty = 0, cx = 0, cy = 0; // pointer parallax (hero reacts to touch and mouse)
    let last = -1, cur = -2, ticking = false;
    const progress = () => {
      const r = journey.getBoundingClientRect();
      return clamp(-r.top / Math.max(1, r.height - innerHeight));
    };
    const draw = () => {
      ticking = false;
      const p = progress();
      cx = lerp(cx, tx, reduce ? 1 : .08); cy = lerp(cy, ty, reduce ? 1 : .08);
      const moving = Math.abs(cx - tx) + Math.abs(cy - ty) > .002;
      if (p !== last || moving) {
        last = p;
        layers.forEach(({ g, len }, i) => {
          const depth = [.25, .6, 1, .6, 1][i] ?? 1;
          g.setAttribute("transform", `translate(${(-p * (len - 1600) - cx * 40 * depth).toFixed(1)} ${(-cy * 14 * depth).toFixed(1)})`);
        });
        const [a, b, c] = sky(p);
        sk[0]?.setAttribute("stop-color", a); sk[1]?.setAttribute("stop-color", b); sk[2]?.setAttribute("stop-color", c);
        const ts = clamp(p / .62);
        sun?.setAttribute("transform", `translate(${lerp(260, 1380, ts).toFixed(1)} ${(760 - Math.sin(Math.PI * Math.min(ts, 1) * .92 + .12) * 560).toFixed(1)})`);
        sun?.setAttribute("opacity", (1 - clamp((p - .56) / .08)).toFixed(3));
        moon?.setAttribute("opacity", clamp((p - .6) / .12).toFixed(3));
        stars?.setAttribute("opacity", (clamp((p - .62) / .16) * .9).toFixed(3));
        dim?.setAttribute("opacity", (clamp((p - .5) / .2) * .5).toFixed(3));
        glows.forEach(g => g.setAttribute("opacity", clamp((p - .55) / .15).toFixed(3)));
        // the coach's wheels turn as the road goes by
        wheels.forEach(w => w.setAttribute("transform", `rotate(${((p * 9000) % 360).toFixed(1)} ${w.dataset.c})`));
        const o = 1 - clamp(p / .09);
        stage.style.setProperty("--o", o.toFixed(3));
        stage.style.setProperty("--pe", o > .5 ? "auto" : "none");
        stage.style.setProperty("--rd", (1 - clamp(p / .04)).toFixed(3));
        const a2 = clamp((p - .91) / .06);
        stage.style.setProperty("--a", a2.toFixed(3));
        stage.style.setProperty("--ape", a2 > .6 ? "auto" : "none");
        if (arriveBtn) arriveBtn.tabIndex = a2 > .6 ? 0 : -1;
        rail?.style.setProperty("--p", clamp((p - S0) / (S1 - S0)).toFixed(4));
        const s = stopAt(p);
        if (s !== cur) {
          cur = s;
          stops.forEach((el, i) => el.classList.toggle("on", i === s));
          railBtns.forEach((el, i) => { el.classList.toggle("on", i === s); el.classList.toggle("done", i < s); });
        }
      }
      if (moving) req();
    };
    const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(draw); } };
    addEventListener("scroll", req, { passive: true });
    addEventListener("resize", req);
    stage.addEventListener("pointermove", e => {
      if (reduce || e.pointerType === "touch") return;
      const r = stage.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - .5) * (rtl ? -1 : 1) * 2;
      ty = ((e.clientY - r.top) / r.height - .5) * 2;
      req();
    });
    stage.addEventListener("pointerleave", () => { tx = ty = 0; req(); });
    // on phones, tilting the phone drives the same parallax
    addEventListener("deviceorientation", e => {
      if (reduce || e.gamma == null) return;
      tx = clamp(e.gamma / 30, -1, 1); ty = clamp((e.beta - 45) / 40, -1, 1); req();
    }, { passive: true });
    railBtns.forEach((b, i) => b.addEventListener("click", () => {
      const r = journey.getBoundingClientRect();
      const p = S0 + (i + .5) * (S1 - S0) / n;
      scrollTo({ top: scrollY + r.top + p * (r.height - innerHeight), behavior: reduce ? "auto" : "smooth" });
    }));
    draw();
  }

  /* ---------- deck: cards are dealt from one stack as they scroll in (desktop) ---------- */
  const deck = $(".deck");
  if (deck) {
    const cards = $$(".card", deck);
    const wide = matchMedia("(min-width: 900px)");
    const setup = () => cards.forEach((c, i) => {
      const off = (1 - i) * (c.offsetWidth + 22) * (rtl ? -1 : 1);
      c.style.setProperty("--dx", wide.matches ? off + "px" : "0px");
      c.style.setProperty("--r", wide.matches ? [-7, 0, 7][i] * (rtl ? -1 : 1) + "deg" : "0deg");
    });
    let t0 = false;
    const tick = () => {
      t0 = false;
      if (!wide.matches || reduce) { deck.style.setProperty("--t", 1); return; }
      const r = deck.getBoundingClientRect();
      deck.style.setProperty("--t", clamp((innerHeight * .95 - r.top) / (innerHeight * .5)).toFixed(3));
    };
    setup(); tick();
    addEventListener("resize", () => { setup(); tick(); });
    addEventListener("scroll", () => { if (!t0) { t0 = true; requestAnimationFrame(tick); } }, { passive: true });
  }

  /* ---------- reveal + steps route ---------- */
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
    $$(".reveal").forEach(el => io.observe(el));
  } else $$(".reveal").forEach(el => el.classList.add("in"));
  const route = $(".steps .route");
  if (route) {
    const steps = route.parentElement;
    const f = () => { const r = steps.getBoundingClientRect(); route.style.setProperty("--p", reduce ? 1 : clamp((innerHeight * .7 - r.top) / r.height).toFixed(3)); };
    addEventListener("scroll", () => requestAnimationFrame(f), { passive: true }); f();
  }

  /* ---------- dock: shows once the hero buttons leave the screen ---------- */
  const dock = $(".dock");
  if (dock) {
    const anchor = $("[data-dock-anchor]");
    const avoid = $$(".picked, .close .ctas, .x3d, .builder .btn");
    const f = () => {
      let show;
      // desktop keeps WhatsApp in the header, so the dock waits until the journey is over
      if (journey) show = innerWidth < 900 ? (anchor ? anchor.getBoundingClientRect().bottom < 0 : journey.getBoundingClientRect().top < -innerHeight * .4) : journey.getBoundingClientRect().bottom < innerHeight * .6;
      else show = anchor ? anchor.getBoundingClientRect().bottom < 0 : scrollY > 300;
      // on desktop the dock floats bottom-right: step aside when it would sit on
      // another call to action or on a 3D explorer's controls
      if (show && innerWidth >= 900) {
        const zx = innerWidth - 320, zy = innerHeight - 110;
        show = !avoid.some(e => { const r = e.getBoundingClientRect(); return r.right > zx && r.bottom > zy && r.top < innerHeight && r.left < innerWidth; });
      }
      dock.classList.toggle("show", show); root.classList.toggle("dock-on", show);
    };
    addEventListener("scroll", () => requestAnimationFrame(f), { passive: true }); f();
  }

  /* ---------- calendar ---------- */
  const picked = $(".picked");
  if (picked) {
    const strong = $("strong", picked), meta = $("[data-picked-meta]", picked), link = $(".btn--wa", picked);
    const legend = $$(".legend span").map(s => s.textContent.trim());
    $$(".month button").forEach(b => b.addEventListener("click", () => {
      $$(".month button[aria-pressed=true]").forEach(x => x.setAttribute("aria-pressed", "false"));
      b.setAttribute("aria-pressed", "true");
      const air = b.classList.contains("air");
      strong.textContent = b.dataset.label;
      meta.textContent = legend[air ? 1 : 0] || "";
      link.href = wa(`Assalamu alaikum. I would like to reserve the Umrah ${air ? "flight" : "coach"} on ${b.dataset.en}. Which rooms are left?`);
      picked.classList.remove("flash"); void picked.offsetWidth; picked.classList.add("flash");
    }));
  }

  /* ---------- package builder ---------- */
  $$("form[data-prices]").forEach(form => {
    const prices = JSON.parse(form.dataset.prices);
    const rooms = ["sharing", "quad", "triple", "double"];
    const out = $("output", form);
    let n = 2;
    const val = name => (form.querySelector(`[name=${name}]:checked`) || {}).value;
    const nf = new Intl.NumberFormat("en-AE");
    const upd = () => {
      const tier = val("tier") || Object.keys(prices)[0];
      const meals = val("meals") || "food";
      const room = val("room") || "sharing";
      const per = prices[tier][meals][rooms.indexOf(room)];
      $$("[data-room]", form).forEach(s => s.textContent = "AED " + nf.format(prices[tier][meals][rooms.indexOf(s.dataset.room)]));
      $("[data-per]", form).textContent = "AED " + nf.format(per);
      $("[data-total]", form).textContent = "AED " + nf.format(per * n);
      out.textContent = n;
      const date = form.elements.date.value;
      const msg = `Assalamu alaikum. I would like to book ${form.dataset.pkg}${val("tier") ? " (" + tier + " hotels)" : ""}.\nDeparture: ${date}\nRoom: ${room}\nMeals: ${meals === "food" ? "with 3 meals" : "without meals"}\nPilgrims: ${n}\nEstimate: AED ${nf.format(per * n)} (AED ${nf.format(per)} each)`;
      $("[data-wa-book]", form).href = wa(msg);
      document.dispatchEvent(new CustomEvent("deafa:room", { detail: { room, tier } }));
    };
    $$("[data-step]", form).forEach(b => b.addEventListener("click", () => { n = clamp(n + +b.dataset.step, 1, 20); upd(); }));
    form.addEventListener("change", upd);
    upd();
  });

  /* ---------- 3D explorers: loaded only when one is about to be seen ---------- */
  const spots = $$("[data-3d]");
  if (spots.length) {
    let soft = false;
    const gl = (() => { try {
      const c = document.createElement("canvas"), x = c.getContext("webgl2") || c.getContext("webgl");
      if (!x) return false;
      // a device with no graphics chip draws 3D on the CPU: keep the still image there until someone asks for the city
      const d = x.getExtension("WEBGL_debug_renderer_info");
      soft = /swiftshader|llvmpipe|software|basic render/i.test(d ? x.getParameter(d.UNMASKED_RENDERER_WEBGL) : "");
      x.getExtension("WEBGL_lose_context")?.loseContext();
      return true;
    } catch (e) { return false; } })();
    if (!gl) spots.forEach(s => s.classList.add("no-gl"));
    else {
      let loading = false;
      const src = ($("script[src*='assets/app.js']")?.src || "").replace(/app\.js(\?v=\w+)?.*$/, "world3d.js$1");
      const load = () => {
        if (loading) return; loading = true;
        const s = document.createElement("script"); s.src = src; s.async = true;
        s.onload = () => window.Deafa3D && window.Deafa3D.mount(spots, { reduce: () => reduce, rtl, isAr });
        s.onerror = () => spots.forEach(x => x.classList.add("no-gl"));
        document.head.appendChild(s);
      };
      if (spots.some(s => s.hasAttribute("data-3d-hero"))) {
        // the first screen shows a still at once; the live city loads once the page itself has finished
        const go = () => ("requestIdleCallback" in window ? requestIdleCallback(load, { timeout: 1800 }) : setTimeout(load, 600));
        if (soft) ["pointerdown", "keydown", "wheel", "touchstart"].forEach(t => addEventListener(t, load, { once: true, passive: true }));
        else document.readyState === "complete" ? go() : addEventListener("load", go, { once: true });
      } else if ("IntersectionObserver" in window) {
        const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); load(); } }, { rootMargin: "500px 0px" });
        spots.forEach(s => io.observe(s));
      } else load();
    }
  }
})();
