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

  /* ---------- site menu: dropdowns on desktop, a full panel on phones ---------- */
  (() => {
    const dds = $$(".nav--site .dd");
    const close = except => dds.forEach(d => { if (d !== except) { d.classList.remove("open"); $("button", d).setAttribute("aria-expanded", "false"); } });
    dds.forEach(d => {
      const b = $("button", d);
      let t;
      const open = on => { d.classList.toggle("open", on); b.setAttribute("aria-expanded", String(on)); if (on) close(d); };
      b.addEventListener("click", () => open(!d.classList.contains("open")));
      d.addEventListener("mouseenter", () => { if (matchMedia("(hover: hover)").matches) { clearTimeout(t); open(true); } });
      d.addEventListener("mouseleave", () => { if (matchMedia("(hover: hover)").matches) t = setTimeout(() => open(false), 160); });
      d.addEventListener("keydown", e => { if (e.key === "Escape") { open(false); b.focus(); } });
      d.addEventListener("focusout", e => { if (!d.contains(e.relatedTarget)) open(false); });
    });
    document.addEventListener("click", e => { if (!e.target.closest(".dd")) close(); });
    const burger = $(".burger"), panel = $("#mnav");
    if (burger && panel) {
      const set = on => { burger.setAttribute("aria-expanded", String(on)); panel.hidden = !on; root.classList.toggle("menu-open", on); };
      burger.addEventListener("click", () => set(panel.hidden));
      panel.addEventListener("click", e => { if (e.target.closest("a")) set(false); });
      addEventListener("keydown", e => { if (e.key === "Escape" && !panel.hidden) { set(false); burger.focus(); } });
    }
  })();

  const NF = new Intl.NumberFormat("en-AE");
  const press = (btns, on) => btns.forEach(b => b.setAttribute("aria-pressed", String(b === on)));
  const store = { get: k => { try { return JSON.parse(localStorage.getItem("deafa:" + k)); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem("deafa:" + k, JSON.stringify(v)); } catch (e) {} } };

  /* ---------- packages hub: price calculator with a little room that fills ---------- */
  $$("[data-calc]").forEach(form => {
    const P = JSON.parse(form.dataset.calc), rooms = ["sharing", "quad", "triple", "double"];
    const n = { ad: 2, in: 0 };
    const val = k => (form.querySelector(`[name=${k}]:checked`) || {}).value;
    const beds = $("[data-beds]", form), tot = $("[data-calc-total]", form);
    let last = "";
    const upd = () => {
      const mode = val("mode"), tier = val("tier"), meals = val("meals"), room = val("room");
      const p = P[tier][mode][meals], per = p[rooms.indexOf(room)], inf = p[4];
      $$("[data-room]", form).forEach(s => s.textContent = "AED " + NF.format(p[rooms.indexOf(s.dataset.room)]));
      const total = per * n.ad + inf * n.in;
      tot.textContent = "AED " + NF.format(total);
      if (last && last !== tot.textContent) { tot.classList.remove("bump"); void tot.offsetWidth; tot.classList.add("bump"); }
      last = tot.textContent;
      const cap = { sharing: 4, quad: 4, triple: 3, double: 2 }[room];
      const rCount = room === "sharing" ? n.ad : Math.ceil(n.ad / cap);
      $("[data-calc-line]", form).textContent = room === "sharing" ? `Sharing: you get ${n.ad === 1 ? "a bed" : n.ad + " beds"} in rooms of four, same gender.` : `${rCount} ${room} room${rCount > 1 ? "s" : ""} for ${n.ad} adult${n.ad > 1 ? "s" : ""}${n.in ? ` and ${n.in} infant${n.in > 1 ? "s" : ""}` : ""}.`;
      $("[data-calc-per]", form).textContent = `AED ${NF.format(per)} per adult${n.in ? ` · AED ${NF.format(inf)} per infant` : ""} · ${tier[0].toUpperCase() + tier.slice(1)}, ${mode === "air" ? "by air" : "by coach"}, ${meals === "food" ? "with 3 meals" : "no meals"}`;
      // the room: one bed each in the first room, shared beds greyed
      let html = "";
      const show = Math.min(cap, 4), mine = room === "sharing" ? 1 : Math.min(cap, n.ad);
      for (let i = 0; i < show; i++) html += `<i class="bed${i < mine ? " you" : room === "sharing" ? " shared" : ""}${room === "double" ? " dbl" : ""}" style="--i:${i}"></i>`;
      if (beds.dataset.k !== room + mine) { beds.innerHTML = html; beds.dataset.k = room + mine; }
      $$("[data-o]", form).forEach(o => o.textContent = n[o.dataset.o]);
      form.dispatchEvent(new CustomEvent("calc", { detail: { mode, tier, meals, room, ad: n.ad, inf: n.in, total, per, p } }));
      if (form.dataset.own) return;
      $("[data-calc-wa]", form).href = wa(`Assalamu alaikum. I would like ${tier[0].toUpperCase() + tier.slice(1)} Umrah ${mode === "air" ? "by air" : "by coach"}, ${meals === "food" ? "with 3 meals" : "without meals"}, ${room} room.\nAdults: ${n.ad}${n.in ? `\nInfants: ${n.in}` : ""}\nEstimate: AED ${NF.format(total)}\nWhich dates have seats?`);
    };
    form._set = (k, v) => { n[k] = v; upd(); };
    form._upd = () => upd();
    form.addEventListener("change", upd);
    $$("[data-n]", form).forEach(b => b.addEventListener("click", () => { const k = b.dataset.n; n[k] = clamp(n[k] + +b.dataset.d, k === "ad" ? 1 : 0, k === "ad" ? 20 : 6); upd(); }));
    form.addEventListener("submit", e => e.preventDefault());
    upd();
  });

  /* ---------- family: people line up, rooms and vehicle follow ---------- */
  $$("[data-family]").forEach(box => {
    const n = { ad: 2, ch: 2, in: 0 };
    const plans = $$("[data-plan]");
    let plan = plans.find(b => b.getAttribute("aria-pressed") === "true") || plans[0];
    const people = $("[data-fam-people]", box), car = $("[data-fam-car]", box);
    const SK = ["#c89a74", "#b07a55", "#d8ab85", "#8a5a3c"], RB = ["#f7f5f0", "#2f3e55", "#f4f1ea", "#6b4f3f"];
    const upd = () => {
      let h = "", i = 0;
      const one = (cls, k) => { h += `<i class="fp ${cls}${k % 2 ? " hj" : ""}" style="--i:${i};--skin:${SK[k % 4]};--robe:${RB[(k + 1) % 4]}"></i>`; i++; };
      for (let k = 0; k < n.ad; k++) one("", k);
      for (let k = 0; k < n.ch; k++) one("ch", k + 1);
      for (let k = 0; k < n.in; k++) one("in", k);
      people.innerHTML = h;
      const seated = n.ad + n.ch, rooms = Math.max(1, Math.ceil(seated / 4));
      const veh = seated <= 4 ? ["sedan", "Sedan"] : seated <= 7 ? ["gmc", "GMC, up to 7"] : seated <= 12 ? ["van", "12-seater"] : ["van", "Two vehicles"];
      car.dataset.v = veh[0];
      $("[data-fam-rooms]", box).textContent = `${rooms} family room${rooms > 1 ? "s" : ""}`;
      $("[data-fam-veh]", box).textContent = veh[1];
      const p = +plan.dataset.price;
      $("[data-fam-total]", box).textContent = "AED " + NF.format(p * n.ad);
      $("[data-fam-note]", box).textContent = `${plan.querySelector(".plan-d").textContent} at AED ${NF.format(p)} per adult. ${n.ch ? `${n.ch} child${n.ch > 1 ? "ren" : ""} at a discounted fare Deafa quotes. ` : ""}${n.in ? `${n.in} infant${n.in > 1 ? "s" : ""} fly free on a lap. ` : ""}${seated + n.in >= 10 ? "Group discount applies at 10+." : ""}`;
      $$("[data-fo]", box).forEach(o => o.textContent = n[o.dataset.fo]);
      $("[data-fam-wa]", box).href = wa(`Assalamu alaikum. I would like a Family Umrah quote, ${plan.querySelector(".plan-d").textContent}.\nAdults: ${n.ad}\nChildren 2 to 12: ${n.ch}\nInfants: ${n.in}\nWhich dates work?`);
    };
    plans.forEach(b => b.addEventListener("click", () => { plan = b; press(plans, b); upd(); }));
    $$("[data-f]", box).forEach(b => b.addEventListener("click", () => { const k = b.dataset.f; n[k] = clamp(n[k] + +b.dataset.d, k === "ad" ? 1 : 0, 12); upd(); }));
    upd();
  });

  /* ---------- ramadan: the nights light up for the group you pick ---------- */
  $$("[data-ramadan]").forEach(box => {
    const gs = $$("[data-rg]", box), moons = $$(".mn", box);
    let g = gs.find(b => b.getAttribute("aria-pressed") === "true"), ppl = 2;
    const upd = () => {
      const a = +g.dataset.a, b = +g.dataset.b;
      moons.forEach((m, i) => setTimeout(() => m.classList.toggle("on", +m.dataset.n >= a && +m.dataset.n <= b), reduce ? 0 : Math.abs(+m.dataset.n - a) * 25));
      const nights = Math.min(b, 30) - a + 1;
      $("[data-rmd-say]", box).textContent = `${g.querySelector("b").textContent}: nights ${a} to ${Math.min(b, 30)}${b > 30 ? ", then Eid" : ""}. ${nights} nights in the holy cities.`;
      const f = $("[data-rmd-form]", box);
      const v = k => (f.querySelector(`[name=${k}]:checked`) || {}).value;
      $("[data-ro]", box).textContent = ppl;
      $("[data-rmd-wa]", box).href = wa(`Assalamu alaikum. Please add me to the Ramadan Umrah 2027 list.\nGroup: ${g.querySelector("b").textContent}\nTravel: ${v("mode")}\nMeals: ${v("meals")}\nPeople: ${ppl}`);
    };
    gs.forEach(b => b.addEventListener("click", () => { g = b; press(gs, b); upd(); }));
    $("[data-rmd-form]", box).addEventListener("change", upd);
    $$("[data-rd]", box).forEach(b => b.addEventListener("click", () => { ppl = clamp(ppl + +b.dataset.rd, 1, 20); upd(); }));
    upd();
  });

  /* ---------- departures: live countdown to the next coach or flight ---------- */
  $$("[data-countdown]").forEach(box => {
    const el = k => $(`[data-cd=${k}]`, box);
    const tick = () => {
      const to = new Date(box.dataset[root.dataset.mode === "air" ? "air" : "bus"]);
      let s = Math.max(0, (to - Date.now()) / 1000);
      const d = Math.floor(s / 86400); s -= d * 86400;
      const h = Math.floor(s / 3600); s -= h * 3600;
      const m = Math.floor(s / 60); s = Math.floor(s - m * 60);
      el("d").textContent = d; el("h").textContent = h; el("m").textContent = m; el("s").textContent = s;
    };
    tick(); setInterval(tick, 1000);
    document.addEventListener("deafa:mode", tick);
  });

  /* ---------- hotels: radial distance map and city filter ---------- */
  $$("[data-dmap]").forEach(box => {
    const H = JSON.parse(box.dataset.dmap), pins = $$(".hp", box), walker = $(".walker circle", box);
    let anim;
    const pick = i => {
      pins.forEach((p, k) => p.classList.toggle("on", k === i));
      const h = H[i], d = h.d;
      $("[data-dmap-name]", box).textContent = h.n;
      $("[data-dmap-meta]", box).textContent = `${h.c} · ${h.s ? "★".repeat(h.s) : "stars TBC"} · ${h.own ? "run by Deafa" : "partner hotel"}${h.t ? " · " + h.t[0].toUpperCase() + h.t.slice(1) + " tier" : ""}`;
      $("[data-dmap-dist]", box).textContent = d >= 1000 ? (d / 1000).toFixed(1) + " km" : d + " m";
      $("[data-dmap-walk]", box).textContent = d >= 1200 ? "Free shuttle, or about 20 min" : `About ${Math.round(d / 75)} to ${Math.round(d / 50)} min`;
      $("[data-dmap-day]", box).textContent = `${(d * 10 / 1000).toFixed(1)} km a day if you walk to all five prayers`;
      // send a walker from the Haram to the hotel
      const ln = $("line", pins[i]), x2 = +ln.getAttribute("x2"), y2 = +ln.getAttribute("y2");
      cancelAnimationFrame(anim);
      const t0 = performance.now(), dur = reduce ? 1 : 600 + d;
      const step = now => { const k = clamp((now - t0) / dur); walker.setAttribute("cx", 300 + (x2 - 300) * k); walker.setAttribute("cy", 300 + (y2 - 300) * k); if (k < 1) anim = requestAnimationFrame(step); };
      anim = requestAnimationFrame(step);
    };
    pins.forEach((p, i) => { p.addEventListener("click", () => pick(i)); p.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(i); } }); });
    pick(0);
  });
  (() => {
    const bs = $$("[data-hf]"); if (!bs.length) return;
    bs.forEach(b => b.addEventListener("click", () => { press(bs, b); $$(".hcard").forEach(c => c.hidden = b.dataset.hf !== "all" && c.dataset.city !== b.dataset.hf); }));
  })();

  /* ---------- visa: slide your stay, the right visa card flips in ---------- */
  $$("[data-vpick]").forEach(box => {
    const V = JSON.parse(box.dataset.vpick), bs = $$("[data-v]", box), range = $("[data-vdays]", box), card = $("[data-vcard]", box);
    let cur = -1;
    const show = (i, why) => {
      press(bs, bs[i]);
      if (i !== cur) { card.classList.remove("flip"); void card.offsetWidth; if (!reduce) card.classList.add("flip"); }
      cur = i;
      const v = V[i];
      setTimeout(() => {
        $("[data-vname]", box).textContent = `${v.d} · ${v.n}`;
        $("[data-vprice]", box).textContent = "AED " + NF.format(v.p);
        $("[data-vwhy]", box).textContent = why;
      }, reduce ? 0 : 280);
      $("[data-vwa]", box).href = wa(`Assalamu alaikum. I would like to apply for the ${v.d} (${v.n}), AED ${v.p}. Staying ${range.value} days.`);
    };
    const fromDays = () => {
      const d = +range.value;
      $("[data-vdays-out]", box).textContent = d;
      const i = d <= 10 ? 0 : d <= 15 ? 1 : d <= 21 ? 2 : 3;
      show(i, i < 3 ? `Covers a ${d}-day stay with room to spare.` : "Longer than 21 days: the 1-year tourist visa allows up to 90 days a visit, and Umrah is allowed on it.");
    };
    range.addEventListener("input", fromDays);
    bs.forEach((b, i) => b.addEventListener("click", () => { range.value = Math.min(90, +b.dataset.days); fromDays(); }));
    fromDays();
  });

  /* ---------- documents: flip cards, ticks kept on this phone ---------- */
  $$(".fdocs").forEach(list => {
    const saved = store.get("docs") || {};
    const count = () => { const n = $$("[data-doc]", list).filter(c => c.checked).length; const o = list.parentElement.querySelector("[data-docs-n]"); if (o) o.textContent = n; };
    $$(".fdoc", list).forEach(li => {
      $(".fdoc-face", li).addEventListener("click", () => li.classList.add("flipped"));
      li.addEventListener("click", e => { if (e.target.closest(".fdoc-back") && !e.target.closest("label")) li.classList.remove("flipped"); });
      const c = $("[data-doc]", li);
      c.checked = !!saved[c.dataset.doc]; li.classList.toggle("done", c.checked);
      c.addEventListener("change", () => { saved[c.dataset.doc] = c.checked; store.set("docs", saved); li.classList.toggle("done", c.checked); count(); setTimeout(() => li.classList.remove("flipped"), 450); });
    });
    count();
  });

  /* ---------- catering: the plate fills with the menu you pick ---------- */
  $$("[data-thali]").forEach(box => {
    const M = JSON.parse(box.dataset.thali), ts = $$("[data-ct]", box), ms = $$("[data-cm]", box);
    let t = "silver", m = "lunch";
    const COL = [["daal", "#e0a83a"], ["rice", "#f6f1e3"], ["roti", "#e9c79a"], ["gravy", "#a9471f"], ["veg", "#6e8a3a"], ["fruit", "#d9534f"], ["salad", "#7fae5a"], ["sweet", "#f3d9a4"], ["tea", "#b07a4f"], ["bread", "#e9c79a"], ["jam", "#b02a3a"], ["egg", "#f6d35a"], ["biryani", "#e7b45a"], ["achaar", "#c0582a"], ["honey", "#e2a32a"], ["juice", "#f39c3a"], ["starter", "#c98b4a"], ["water", "#cfe3ef"], ["butter", "#f7e7a6"], ["dish", "#9c4320"]];
    const POS = [[0, -24], [-24, -6], [24, -6], [-15, 20], [15, 20], [0, 0], [-30, 18], [30, 18], [0, 30]];
    const upd = () => {
      const items = M[t][m].split(" · ");
      $("[data-bowls]", box).innerHTML = items.slice(0, 9).map((it, i) => {
        const c = (COL.find(([k]) => it.toLowerCase().includes(k)) || [0, "#c8693f"])[1];
        const [x, y] = POS[i];
        return `<i class="bowl" style="--i:${i};--x:${x};--y:${y};--f:${c}"></i>`;
      }).join("");
      $("[data-thali-list]", box).innerHTML = items.map((it, i) => `<li style="--i:${i}">${it}</li>`).join("");
      $("[data-thali-note]", box).textContent = (t === "budget" || t === "gold") ? "Draft menu: Deafa to confirm." : `${t[0].toUpperCase() + t.slice(1)} ${m}, from deafagroup.com.`;
    };
    ts.forEach(b => b.addEventListener("click", () => { t = b.dataset.ct; press(ts, b); upd(); }));
    ms.forEach(b => b.addEventListener("click", () => { m = b.dataset.cm; press(ms, b); upd(); }));
    upd();
  });

  /* ---------- packing: the bag fills as you tick ---------- */
  (() => {
    const bag = $("[data-bag]"); if (!bag) return;
    const cs = $$("[data-pack]"), saved = store.get("pack") || {};
    const upd = () => { const n = cs.filter(c => c.checked).length; $("[data-bag-n]", bag).textContent = n; bag.style.setProperty("--p", (n / cs.length).toFixed(3)); bag.classList.toggle("full", n === cs.length); };
    cs.forEach(c => { c.checked = !!saved[c.dataset.pack]; c.addEventListener("change", () => { saved[c.dataset.pack] = c.checked; store.set("pack", saved); upd(); }); });
    $("[data-pack-reset]")?.addEventListener("click", () => { cs.forEach(c => { c.checked = false; delete saved[c.dataset.pack]; }); store.set("pack", saved); upd(); });
    upd();
  })();

  /* ---------- guides: table of contents follows the reading ---------- */
  (() => {
    const toc = $(".guide-toc"); if (!toc) return;
    const links = $$("a", toc), secs = links.map(a => $(a.getAttribute("href"))).filter(Boolean), body = $(".guide-body"), bar = $(".guide-progress", toc);
    const f = () => {
      let cur = 0;
      secs.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * .35) cur = i; });
      links.forEach((a, i) => a.classList.toggle("on", i === cur));
      if (bar && body) { const r = body.getBoundingClientRect(); bar.style.setProperty("--p", clamp((innerHeight * .5 - r.top) / r.height).toFixed(3)); }
    };
    addEventListener("scroll", () => requestAnimationFrame(f), { passive: true }); f();
  })();

  /* ---------- about: numbers count up ---------- */
  $$("[data-count]").forEach(el => {
    if (reduce || !("IntersectionObserver" in window)) return;
    const to = +el.dataset.count; el.textContent = "0";
    const io = new IntersectionObserver(es => { if (!es[0].isIntersecting) return; io.disconnect(); const t0 = performance.now(); const s = now => { const k = clamp((now - t0) / 1200); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(s); }; requestAnimationFrame(s); });
    io.observe(el);
  });

  /* ---------- contact: write the WhatsApp message for them ---------- */
  $$("[data-compose]").forEach(form => {
    const ts = $$("[data-topic]", form);
    let t = ts[0];
    const LINES = { pick: "I would like help choosing an Umrah package.", date: "Which departures still have seats?", visa: "I would like an Umrah visa only.", car: "I need transport in Saudi Arabia.", family: "I would like a quote for my family or group.", other: "I have a question." };
    const upd = () => {
      const name = form.elements.who.value.trim(), note = form.elements.note.value.trim();
      const msg = `Assalamu alaikum${name ? ", this is " + name : ""}. ${LINES[t.dataset.topic]}\nI am in ${form.elements.em.value}.${note ? "\n" + note : ""}`;
      $("[data-compose-preview]", form).textContent = msg;
      $("[data-compose-wa]", form).href = wa(msg);
    };
    ts.forEach(b => b.addEventListener("click", () => { t = b; press(ts, b); upd(); }));
    form.addEventListener("input", upd); form.addEventListener("change", upd);
    form.addEventListener("submit", e => e.preventDefault());
    upd();
  });

  /* ---------- FAQ: search and topics ---------- */
  $$("[data-fq-list]").forEach(list => {
    const box = list.closest(".faqx"), q = $("[data-fq-search]", box), cs = $$("[data-fq]", box), items = $$("details", list);
    const h = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
    items.forEach(d => { d._q = h($(".q", d).textContent); d._a = $(".a", d).innerHTML; });
    let topic = "all";
    const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const upd = () => {
      const s = q.value.trim().toLowerCase(), re = s ? new RegExp("(" + esc(s) + ")", "gi") : null;
      let n = 0;
      items.forEach(d => {
        const okT = topic === "all" || d.dataset.g === topic;
        const okS = !s || (d._q + " " + $(".a", d).textContent).toLowerCase().includes(s);
        d.hidden = !(okT && okS);
        $(".q", d).innerHTML = re ? d._q.replace(re, "<mark>$1</mark>") : d._q;
        if (!d.hidden) n++;
        if (s && !d.hidden) d.open = true;
      });
      $("[data-fq-count]", box).textContent = `${n} question${n === 1 ? "" : "s"}`;
      $("[data-fq-none]", box).hidden = n > 0;
    };
    q.addEventListener("input", upd);
    cs.forEach(b => b.addEventListener("click", () => { topic = b.dataset.fq; press(cs, b); upd(); }));
  });


  /* ---------- plan: six choices, one state. Every 3D view, card and the price stay in step ---------- */
  (() => {
    const pg = $(".page-plan"), calc = $("[data-calc]");
    if (!pg || !calc) return;
    calc.dataset.own = "1";
    const cap = s => s[0].toUpperCase() + s.slice(1);
    const radio = (name, v) => { const r = calc.querySelector(`[name=${name}][value="${v}"]`); if (r && !r.checked) { r.checked = true; calc.dispatchEvent(new Event("change", { bubbles: true })); } };
    const who = { ad: 2, ch: 0, in: 0 };
    const box = $("[data-who]"), people = $("[data-who-people]"), presets = $$("[data-preset]");
    const SK = ["#c89a74", "#b07a55", "#d8ab85", "#8a5a3c"], RB = ["#f7f5f0", "#2f3e55", "#f4f1ea", "#6b4f3f"];
    const whoText = () => [who.ad && `${who.ad} adult${who.ad > 1 ? "s" : ""}`, who.ch && `${who.ch} child${who.ch > 1 ? "ren" : ""}`, who.in && `${who.in} infant${who.in > 1 ? "s" : ""}`].filter(Boolean).join(", ");
    const drawWho = () => {
      let h = "", i = 0;
      const one = (cls, k) => { h += `<i class="fp ${cls}${k % 2 ? " hj" : ""}" style="--i:${i};--skin:${SK[k % 4]};--robe:${RB[(k + 1) % 4]}"></i>`; i++; };
      for (let k = 0; k < Math.min(who.ad, 12); k++) one(k >= 2 && presets.find(b => b.getAttribute("aria-pressed") === "true")?.dataset.preset === "parents" ? "old" : "", k);
      for (let k = 0; k < who.ch; k++) one("ch", k + 1);
      for (let k = 0; k < who.in; k++) one("in", k);
      people.innerHTML = h + (who.ad > 12 ? `<span class="who-more">+${who.ad - 12}</span>` : "");
      $$("[data-wo]", box).forEach(o => o.textContent = who[o.dataset.wo]);
      const seated = who.ad + who.ch;
      $("[data-who-say]", box).textContent = whoText();
      const tip = who.ad + who.ch + who.in >= 10 ? "Ten or more: Deafa offers a group discount and a tailored quote, usually within a day."
        : $("[data-preset=parents]").getAttribute("aria-pressed") === "true" ? "With older parents, most families fly and pick Silver or Gold, so the walk to the Haram is short."
        : who.ch || who.in ? "Families usually take a private quad or triple room. Under-2s fly free on a lap; ages 2 to 12 get a discounted fare Deafa quotes."
        : seated === 1 ? "Travelling alone? A sharing room puts you with three pilgrims of the same gender, and costs least."
        : "Two of you: a double room is private, a quad costs less per person.";
      $("[data-who-tip]", box).textContent = tip;
      calc._set("ad", seated); calc._set("in", who.in);
    };
    presets.forEach(b => b.addEventListener("click", () => {
      press(presets, b); who.ad = +b.dataset.ad; who.ch = +b.dataset.ch; who.in = +b.dataset.in; drawWho();
      if (b.dataset.preset === "parents") { setMode("air"); radio("tier", "gold"); }
      if (b.dataset.preset === "me") radio("room", "sharing");
      if (b.dataset.preset === "couple") radio("room", "double");
      if (b.dataset.preset === "family") radio("room", "quad");
    }));
    $$("[data-w]", box).forEach(b => b.addEventListener("click", () => { const k = b.dataset.w; who[k] = clamp(who[k] + +b.dataset.d, k === "ad" ? 1 : 0, 30); press(presets, null); drawWho(); }));
    $$("[data-preset-link]").forEach(a => a.addEventListener("click", () => $(`[data-preset=${a.dataset.presetLink}]`)?.click()));
    // travel: the site-wide coach/air choice
    document.addEventListener("deafa:mode", e => radio("mode", e.detail.mode));
    // tier from the 3D city, room from the 3D room
    document.addEventListener("click", e => { const t = e.target.closest(".x3d--drone [data-tier]"); if (t) radio("tier", t.dataset.tier); });
    // meals
    const mealBtns = $$("[data-meal]");
    mealBtns.forEach(b => b.addEventListener("click", () => radio("meals", b.dataset.meal)));
    // date list follows coach or flight
    const date = $("[data-plan-date]", calc);
    const fixDate = mode => { if (date.selectedOptions[0]?.dataset.m !== mode) { const o = [...date.options].find(x => x.dataset.m === mode); if (o) date.value = o.value; } };
    date.addEventListener("change", () => setMode(date.selectedOptions[0].dataset.m));
    const roomNames = { sharing: "Sharing", quad: "Quad", triple: "Triple", double: "Double" };
    let lastTier, lastRoom;
    calc.addEventListener("calc", e => {
      const d = e.detail;
      if (root.dataset.mode !== d.mode) setMode(d.mode);
      fixDate(d.mode);
      if (lastTier && d.tier !== lastTier) document.dispatchEvent(new CustomEvent("deafa:tier", { detail: { tier: d.tier } }));
      if (d.room !== lastRoom) document.dispatchEvent(new CustomEvent("deafa:room", { detail: { room: d.room } }));
      lastTier = d.tier; lastRoom = d.room;
      press(mealBtns, mealBtns.find(b => b.dataset.meal === d.meals));
      // the 3D room quotes the same tier, travel and meals as the plan
      const prices = { sharing: d.p[0], quad: d.p[1], triple: d.p[2], double: d.p[3] };
      document.dispatchEvent(new CustomEvent("deafa:prices", { detail: { prices } }));
      $$(".x3d--room [data-room-pick]").forEach(b => { const s = $("small", b); if (s) s.textContent = "AED " + NF.format(prices[b.dataset.roomPick]); });
      $$(".x3d--room .x3d-lab .small").slice(0, 1).forEach(s => s.textContent = `· per person, ${cap(d.tier)} ${d.mode === "air" ? "by air" : "by coach"}, ${d.meals === "food" ? "with meals" : "without meals"}`);
      const tb = k => $(`[data-tb=${k}]`);
      tb("who").textContent = whoText(); tb("mode").textContent = d.mode === "air" ? "Flight" : "Coach"; tb("tier").textContent = cap(d.tier);
      tb("room").textContent = roomNames[d.room]; tb("meals").textContent = d.meals === "food" ? "3 a day" : "None"; tb("total").textContent = "AED " + NF.format(d.total);
      const dl = date.selectedOptions[0]?.textContent || "";
      $("[data-calc-wa]", calc).href = wa(`Assalamu alaikum. I have planned my Umrah on your site:\nTravel: ${d.mode === "air" ? "by air" : "by coach"}, ${dl}\nHotel: ${cap(d.tier)}\nRoom: ${d.room}\nMeals: ${d.meals === "food" ? "3 a day" : "none"}\nWho: ${whoText()}\nEstimate: AED ${NF.format(d.total)}${who.ch ? " (children counted at the adult price; please quote the child fare)" : ""}\nPlease confirm seats and the final price.`);
    });
    date.addEventListener("change", () => calc._upd());
    // the trip bar appears once the first choice is in view
    const bar = $("[data-tripbar]"), first = $("#who");
    if (bar && first) addEventListener("scroll", () => bar.classList.toggle("on", first.getBoundingClientRect().top < innerHeight * .5), { passive: true });
    drawWho();
  })();

  /* ---------- get ready: your travel date sets every deadline ---------- */
  (() => {
    const box = $("[data-when]"); if (!box) return;
    const inp = $("[data-when-date]", box), days = { documents: 56, vaccine: 28, visa: 14, pack: 7, rites: 3 };
    const nx = new Date(Date.now() + 4 * 36e5); nx.setUTCDate(nx.getUTCDate() + ((3 - nx.getUTCDay() + 7) % 7 || 7) + 63);
    inp.value = store.get("when") || nx.toISOString().slice(0, 10);
    const f = d => d.toLocaleDateString("en-GB", { timeZone: "UTC", weekday: "short", day: "numeric", month: "short" });
    const upd = () => {
      const t = new Date(inp.value + "T00:00:00Z"); if (isNaN(t)) return;
      store.set("when", inp.value);
      const today = new Date(new Date(Date.now() + 4 * 36e5).toISOString().slice(0, 10) + "T00:00:00Z");
      const left = Math.round((t - today) / 864e5);
      $("[data-when-say]", box).textContent = left < 0 ? "That date has passed. Pick your next trip." : `${left} days to go. Here is when to do each step.`;
      Object.entries(days).forEach(([k, n]) => {
        const due = new Date(t); due.setUTCDate(due.getUTCDate() - n);
        const late = due < today && left >= 0;
        $$(`[data-due=${k}]`).forEach(s => { s.textContent = (late ? "Do it now · was " : "By ") + f(due); s.classList.toggle("late", late); });
      });
    };
    inp.addEventListener("change", upd); upd();
    const links = $$("[data-rail]"), secs = links.map(a => $("#" + a.dataset.rail));
    addEventListener("scroll", () => { let c = -1; secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top < innerHeight * .4) c = i; }); links.forEach((a, i) => a.classList.toggle("on", i <= c)); }, { passive: true });
  })();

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
    const avoid = $$(".picked, .close .ctas, .x3d, .builder .btn, .pclose .ctas, .calc-out .btn, .compose-out, .fam-ctl .btn, .vpick-a .btn, .rmd-form .btn, .countdown, .who-ctl, .calc-in, .choose2, .stepnav, .when");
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
