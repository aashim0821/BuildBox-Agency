"""All content for the BUILDBOX concept for Deafa, in one place.

Prices and hotel facts copied from deafagroup.com on 18 Dec 2026.
Anything marked TBC still needs Deafa's confirmation.
"""
import datetime as dt

TODAY = dt.date(2026, 12, 18)
WA = "971500000000"          # PLACEHOLDER WhatsApp (keeps test taps away from Deafa)
TEL = "+971500000000"        # PLACEHOLDER phone
TEL_SHOWN = "+971 50 000 0000"

ROOMS = ["sharing", "quad", "triple", "double"]

PACKAGES = {
    "budget": {
        "slug": "budget-bus",
        "walk": 1500, "walk_note": "About 1.5 km, free shuttle",
        "img": None, "img_alt": "",
        "hotels": [
            {"name": "Johra Mayassar", "dist": 1500, "stars": 0, "img": None, "alt": "", "note": "Free shuttle to the Haram"},
            {"name": "Rawafed Al Asimah", "dist": None, "stars": 0, "img": None, "alt": "", "note": "Free shuttle to the Haram"},
        ],
        "madinah": "Jood Al Marjan",
        "bus": {"food": [999, 1049, 1079, 1149, 699], "nofood": [899, 949, 979, 1049, 599]},
        "air": {"food": [2049, 2059, 2099, 2199, 899], "nofood": [1939, 1949, 1999, 2099, 1199]},
        "menu": ["Bread, butter, jam · one hot dish · tea · water",
                 "Gravy · daal · rice · roti · tea · water",
                 "Gravy · daal · rice · roti · tea · water"],
        "menu_tbc": True,
    },
    "bronze": {
        "slug": "bronze-bus",
        "walk": 750, "walk_note": "650–750 m by hotel",
        "img": "hotel-burj-al-deafah", "img_alt": "Burj Al Deafah hotel entrance, Makkah",
        "hotels": [
            {"name": "Burj Al Deafah", "dist": 750, "stars": 2, "img": "hotel-burj-al-deafah", "alt": "Burj Al Deafah hotel entrance with its bilingual sign"},
            {"name": "Waref Al Deafah", "dist": 650, "stars": 2, "img": "hotel-waref-lobby", "alt": "The double-height lobby of Waref Al Deafah"},
        ],
        "bus": {"food": [1099, 1149, 1249, 1459, 699], "nofood": [999, 1049, 1149, 1359, 599]},
        "air": {"food": [2179, 2239, 2339, 2549, 899], "nofood": [2079, 2139, 2239, 2449, 1199]},
        "menu": ["Bread, butter, jam · veg or non-veg dish · rumali roti · tea · water",
                 "Non-veg gravy · daal · rice · rumali roti · achaar · tea · water",
                 "Non-veg gravy · daal · rice · rumali roti · achaar · tea · water"],
    },
    "silver": {
        "slug": "silver-bus",
        "walk": 500, "walk_note": "Both hotels about 500 m",
        "img": "hotel-waha-al-deafah", "img_alt": "Waha Al Deafah tower, Makkah",
        "hotels": [
            {"name": "Waha Al Deafah", "dist": 500, "stars": 3, "img": "hotel-waha-al-deafah", "alt": "Waha Al Deafah, a tall stone-clad hotel tower"},
            {"name": "Dar Al Khalil Al Rushad", "dist": 500, "stars": 3, "img": None, "alt": ""},
        ],
        "bus": {"food": [1229, 1349, 1479, 1799, 699], "nofood": [1129, 1249, 1379, 1699, 599]},
        "air": {"food": [2319, 2409, 2569, 2889, 899], "nofood": [2219, 2309, 2469, 2789, 1199]},
        "menu": ["Bread, butter, jam, honey · veg and non-veg dishes · tea",
                 "Starter · non-veg gravy · veg gravy · daal · rice · rumali roti · fresh fruit · salad · tea and water",
                 "Non-veg gravy · veg gravy · daal · rice · rumali roti · sweet dish · salad · tea and water"],
    },
    "gold": {
        "slug": "gold-bus",
        "walk": 300, "walk_note": "About 300 m",
        "img": None, "img_alt": "",
        "hotels": [
            {"name": "Elaf Al Diamond", "dist": 300, "stars": 3, "img": None, "alt": "", "note": "Formerly Barka Mawadda"},
        ],
        "bus": {"food": [1729, 1949, 2319, 3049, 699], "nofood": [1629, 1849, 2219, 2949, 599]},
        "air": {"food": [2819, 3039, 3399, 4129, 899], "nofood": [2719, 2939, 3299, 4029, 1199]},
        "menu": ["Bread, butter, jam, honey · eggs · veg and non-veg dishes · fruit · tea and juice",
                 "Starter · two non-veg gravies · veg gravy · daal · biryani or rice · roti · salad · fruit · sweet",
                 "Two non-veg gravies · veg gravy · daal · rice · roti · salad · sweet dish · tea and water"],
        "menu_tbc": True,
    },
}


TIER_ORDER = ["budget", "bronze", "silver", "gold"]
# lowest published per-person price, sharing room, without meals
FROM_BUS = min(PACKAGES[k]["bus"]["nofood"][0] for k in TIER_ORDER)
FROM_AIR = min(PACKAGES[k]["air"]["nofood"][0] for k in TIER_ORDER)


def departures(n=10):
    out, d = [], TODAY
    while len(out) < n:
        if d.weekday() in (2, 3):
            out.append((d, "bus" if d.weekday() == 2 else "air"))
        d += dt.timedelta(days=1)
    return out


def aed(n):
    return f"{n:,}"


# ---------------------------------------------------------------- strings
EN = dict(
    lang="en", dir="ltr", other_lang="ar", other_name="العربية", other_href="ar/",
    title="Umrah from the UAE, every week | BUILDBOX concept for Deafa",
    desc="BUILDBOX concept for Deafa. Not a live site. Umrah from the UAE: a coach every Wednesday, flights every Thursday, visa, Deafa's own hotels, Indian meals and ziyarat.",
    ribbon="<strong>BUILDBOX concept for Deafa</strong> · Not a live site.<span class=\"more\"> Prices from deafagroup.com, 18 Dec 2026. Photos are Deafa's own, from their site.</span> Reviews, licence and phone numbers are placeholders.",
    skip="Skip to content", nav_pk="Packages", nav_dt="Dates", nav_inc="What's included", nav_how="How it works", nav_faq="Questions",
    wa="WhatsApp us", call="Call", call_long="Call the Dubai office", menu="Menu", lang_label="Language",
    i18n_note="Draft translation for layout testing only. It needs review by a native speaker before launch.",

    hero_kicker="Umrah from the UAE · every week",
    h1="Umrah from the UAE, every week, <span class=\"nowrap\">without the guesswork.</span>",
    lede="A coach every Wednesday and flights every Thursday. Visa, Deafa's own hotels near the Haram, Indian meals and guided ziyarat in one price.",
    next_coach="Next coach", next_flight="Next flight", from_="from", per_person="per person",
    pick_label="Choose how you travel and your hotel tier", by_coach="By coach", by_air="By air", pick_meals="3 meals a day", pick_walk="See the walk from this hotel", pick_hint="Tap a tier to see its price and walk",
    tier_names=dict(budget="Budget", bronze="Bronze", silver="Silver", gold="Gold"),
    ride="Scroll to ride along", skip_journey="Skip the journey",
    j_k_air="The flight, every Thursday", j_h_air="Fly from Dubai to Makkah.", j_lede_air="About 7 hours door to hotel. Scroll, and watch the land roll by below, from the Dubai skyline to the lights of Makkah.",
    j_k="The coach, every Wednesday", j_h="Ride along from Sharjah to Makkah.", j_lede="About 2,000 km in a day and a night. Scroll, and watch the road go by from the Dubai skyline to the lights of Makkah.",
    times_note="Times are approximate",
    stops=[
        ("Wednesday · 8:00", "Sharjah and Dubai", "Board in Sharjah at 8:00 or Dubai at 9:00. Your guide checks every name before the doors close."),
        ("Wednesday · midday", "Across the desert", "About 2,000 km by road, with stops for prayer, food and rest along the way."),
        ("Wednesday · sunset", "The Saudi border", "Passports out at Al Ghuwaifat. The team handles the paperwork while you stay with the group."),
        ("Overnight", "The Meeqat", "We stop at Qarn al-Manazil so everyone can enter ihram, pray and make the intention."),
        ("Thursday", "Makkah", "Check in, rest, then perform Umrah together with your guide."),
    ],
    talbiyah="لبيك اللهم لبيك",
    arrive_title="You're here.", arrive_body="Next coach leaves", arrive_body_air="Next flight leaves", reserve="Reserve a seat on WhatsApp",

    s1_k="This week", s1_h="Every Umrah starts with <em>one message.</em>",
    s1_lede="Tell us the date and how many of you are travelling. We reply with prices for your room and the seats left.",
    b_date="Departure", b_mode="Travel", b_from="Boards", b_price="From", b_ask="Ask",
    veh_bus="A Deafa coach on the road", veh_air="A plane above the clouds",
    veh_bus_cap="Every Wednesday. Sharjah 8:00, Dubai 9:00. Makkah by Thursday.", veh_air_cap="Every Thursday. About 7 hours door to hotel, 2 days saved.",
    mode_bus="Coach", mode_air="Flight", from_bus="Sharjah 8:00 · Dubai 9:00", back="Back", from_air="Times on booking",
    hold="Hold a seat",

    s2_k="Packages", s2_h="Three ways to go. One team, one kitchen.",
    s2_lede="The real difference is how far you walk to the Haram, and whether you ride or fly. Visa, meals and ziyarat come with every package.",
    deck_hint="Scroll to deal the cards",
    tier_bronze="Bronze", tier_silver="Silver", tier_air="By air",
    best_bronze="Best for families watching every dirham", best_silver="Most families pick this", best_air="Best for elderly parents and short leave",
    walk="walk to the Haram", nights="6 nights Makkah · 2 nights Madinah", meals3="3 Indian buffet meals a day", visa="Umrah visa included",
    ziyarat="Guided ziyarat in both cities", coach_wed="Coach every Wednesday", flight_thu="Flight every Thursday · 2 days saved",
    see_pkg="See the package", compare="Compare all three side by side",
    with_meals="with meals", without_meals="without meals", sharing="sharing room",
    c_walk="Walk to the Haram", c_nights="Nights", c_meals="Meals", c_visa="Umrah visa", c_travel="Travel", c_zi="Ziyarat", c_madinah="Madinah hotel",
    included="Included", optional_meals="Optional · 3 Indian buffet meals", on_booking="Named on booking",
    data_note="Per person, sharing room, AED, as listed on deafagroup.com on 18 Dec 2026. Quad, triple and double rooms cost more; infants from AED 599. Budget (from AED 899) and Gold (from AED 1,629) tiers also exist, shown in the 3D view at the top of the page.",

    s3_k="Departure calendar", s3_h="Pick a date. We'll hold your seat on WhatsApp.",
    leg_bus="Coach · Wednesday", leg_air="Flight · Thursday", selected="Selected", choose="Choose a date above",
    picked_hint="Coach dates are Wednesdays, flight dates are Thursdays.", hold_date="Hold this date",

    s4_k="The price, in plain words", s4_h="What you pay for, and what you don't.",
    s4_lede="No surprises at the hotel desk. If it isn't on the left, budget for it.",
    inc_h="Included", exc_h="Not included",
    inc=[("Umrah visa", "Processed by the Dubai office from your documents."),
         ("Return transport", "Air-conditioned coach from Sharjah and Dubai, or return flights on air packages."),
         ("6 nights in Makkah", "In Deafa's own hotels, at the distance listed for your tier."),
         ("2 nights in Madinah", "Hotel named when your booking is confirmed."),
         ("3 Indian buffet meals a day", "On \"with meals\" prices, cooked by Deafa's own kitchen team."),
         ("Guided ziyarat", "Makkah: Jabal al-Nour, Arafat, Mina. Madinah: Quba, Uhud, Qiblatain."),
         ("Ihram for men", "Free for every man in the group."),
         ("Help booking the Rawdah", "Deafa's Madinah team books the men's and women's slots with you on the Nusuk app.")],
    exc=[("Meals on \"without meals\" prices", ""),
         ("Food on the road", "At rest stops during the coach journey. TBC"),
         ("Meningitis ACYW vaccine", "From your clinic, at least 10 days before you arrive."),
         ("Room upgrades and extra nights", "Quad, triple and double rooms cost more than sharing."),
         ("Laundry, shopping and personal spending", "")],

    s5_k="Real groups, real hotels", s5_h="These are Deafa's pilgrims. Not stock photos.",
    s5_lede="Every photo here comes from Deafa's own groups and hotels. In the live site, each one carries the date and departure it was taken on.",
    stat1=("20+", "years serving Hajj and Umrah pilgrims"), stat2=("52", "coach departures a year"), stat3=("9", "hotels carrying the Deafa name"), stat4=("3", "teams: Dubai, Makkah, Madinah"),
    cap1="Before departure, garlands on.", cap2="In ihram, in the hotel lobby.", cap3="A family's room in Makkah.", cap4="The group, ready to go.",
    lic_h="Licensed Umrah operator", lic_b="Ministry of Hajj and Umrah licence, DET trade licence and Nusuk agent ID go here, each linked to the official lookup.", lic_btn="Verify licence", placeholder="Placeholder",
    rev=[("Real review text goes here, quoted word for word from Google.", "First name · Sharjah · Coach, Dec 2026"),
         ("Pick reviews that mention a fear we solved: first time, elderly parents, food.", "First name · Dubai · Silver, Nov 2026"),
         ("Link every review to its source. No anonymous quotes.", "First name · Abu Dhabi · Air, Oct 2026")],
    rev_tag="Placeholder review",

    s6_k="How it works", s6_h="Four steps from your phone to the Haram.",
    s6_lede="Most of it happens on WhatsApp. Start early: the vaccine has to be done at least 10 days before you arrive.",
    steps=[("Choose a package and a date", "Message us with your date, how many people and your room type. We confirm the price for your nationality."),
           ("Send your documents", "A clear photo of each on WhatsApp is enough to start."),
           ("Pay and receive your visa", "A deposit holds your seat, by bank transfer to Deafa's company account or by Aani QR from a UAE bank. The balance is due before travel. We send your visa and joining details on WhatsApp."),
           ("Travel with the group", "Board in Sharjah at 8:00 or Dubai at 9:00, or meet the team at the airport. Your guide is with you until you're home.")],
    docs=[("Passport", "Valid for at least 6 months from travel"), ("Photo", "Recent, on a plain white background"),
          ("Emirates ID", "Both sides, clearly readable"), ("UAE residence visa", "Valid for at least 3 months"), ("Meningitis ACYW vaccine", "Certificate, taken at least 10 days before arrival")],

    s7_k="Questions", s7_h="Asked by first-timers, every week.", s7_note="Answers marked TBC need Deafa's sign-off before launch.",
    faq=[("How long is the coach journey?", "About 2,000 km through the Al Ghuwaifat border. The coach leaves Wednesday morning, stops for prayer and rest, and most groups reach Makkah on Thursday. TBC"),
         ("Bus or flight: which should I choose?", "The coach costs less than half the flight and suits families with time. Flights save two days and suit elderly pilgrims or anyone with short leave."),
         ("Can my family share a room?", "Yes. Choose a quad, triple or double room instead of sharing. Sharing rooms are four pilgrims of the same gender."),
         ("Can women travel without a mahram?", "Saudi rules allow women to perform Umrah without a mahram. We confirm what applies to your visa when you book. TBC"),
         ("Is the food halal and vegetarian-friendly?", "Every meal is a halal Indian buffet cooked by Deafa's own team, with veg and non-veg dishes."),
         ("How do I pay, and is my money safe?", "A deposit holds your seat and the balance is due before travel. Pay by bank transfer to Deafa Tourism FZ-LLC, by Aani QR from a UAE bank account, or at the Umm Hurair office. We will never ask you to pay a personal account.")],

    close_k="Still deciding?", close_h1="Your Umrah starts with one", close_words=["message.", "call.", "visit."],
    close_lede="Tell us your budget and dates. We'll suggest the right package, with no obligation.",
    marquee=["Umrah from the UAE", "Every Wednesday by coach", "Every Thursday by air", "لبيك اللهم لبيك"],

    f_addr="Deafa Tourism FZ-LLC<br>033, Umm Hurair, Dubai, UAE", f_pk="Packages", f_talk="Talk to us",
    f_label="BUILDBOX concept for Deafa. An unsolicited design proposal, not affiliated with or published by Deafa. Not for public deployment.",
    ph_suffix="(placeholder)",
)

AR = dict(
    lang="ar", dir="rtl", other_lang="en", other_name="English", other_href="../",
    title="العمرة من الإمارات كل أسبوع | تصور BUILDBOX لشركة ديفا",
    desc="تصور من BUILDBOX لشركة ديفا، وليس موقعاً فعلياً. العمرة من الإمارات: حافلة كل أربعاء وطيران كل خميس، مع التأشيرة والفنادق والوجبات الهندية والزيارات.",
    ribbon="<strong>BUILDBOX concept for Deafa</strong> · ليس موقعاً فعلياً.<span class=\"more\"> الأسعار من موقع ديفا بتاريخ 18 ديسمبر 2026. الصور من موقع ديفا نفسه.</span> التقييمات والترخيص وأرقام الهاتف مؤقتة.",
    skip="انتقل إلى المحتوى", nav_pk="الباقات", nav_dt="المواعيد", nav_inc="ما يشمله السعر", nav_how="كيف تحجز", nav_faq="الأسئلة",
    wa="راسلنا على واتساب", call="اتصل", call_long="اتصل بمكتب دبي", menu="القائمة", lang_label="اللغة",
    i18n_note="ترجمة أولية لاختبار التصميم فقط، وتحتاج إلى مراجعة من متحدث أصلي قبل الإطلاق.",

    hero_kicker="العمرة من الإمارات · كل أسبوع",
    h1="العمرة من الإمارات، كل أسبوع، <span class=\"nowrap\">بلا حيرة.</span>",
    lede="حافلة كل أربعاء وطيران كل خميس. التأشيرة وفنادق ديفا القريبة من الحرم والوجبات الهندية والزيارات المرشدة، كلها بسعر واحد.",
    next_coach="الحافلة القادمة", next_flight="الرحلة الجوية القادمة", from_="ابتداءً من", per_person="للشخص",
    pick_label="اختر طريقة السفر وفئة الفندق", by_coach="بالحافلة", by_air="بالطيران", pick_meals="3 وجبات يومياً", pick_walk="شاهد المشي من هذا الفندق", pick_hint="اختر فئة لترى سعرها ومسافتها",
    tier_names=dict(budget="الاقتصادية", bronze="البرونزية", silver="الفضية", gold="الذهبية"),
    ride="مرّر للأسفل لترافق الرحلة", skip_journey="تخطَّ الرحلة",
    j_k_air="الطيران، كل خميس", j_h_air="طِر من دبي إلى مكة.", j_lede_air="نحو 7 ساعات من الباب إلى الفندق. مرّر للأسفل وشاهد الأرض من تحتك، من أبراج دبي إلى أضواء مكة.",
    j_k="الحافلة، كل أربعاء", j_h="رافقنا من الشارقة إلى مكة.", j_lede="نحو 2,000 كيلومتر في يوم وليلة. مرّر للأسفل وشاهد الطريق من أبراج دبي إلى أضواء مكة.",
    times_note="الأوقات تقريبية",
    stops=[
        ("الأربعاء · 8:00", "الشارقة ودبي", "الصعود في الشارقة الساعة 8:00 أو في دبي الساعة 9:00. يتأكد المرشد من كل اسم قبل إغلاق الأبواب."),
        ("الأربعاء · الظهر", "عبر الصحراء", "نحو 2,000 كيلومتر براً، مع توقفات للصلاة والطعام والراحة."),
        ("الأربعاء · الغروب", "الحدود السعودية", "تجهيز الجوازات في منفذ الغويفات. يتولى الفريق الإجراءات وتبقى أنت مع المجموعة."),
        ("خلال الليل", "الميقات", "نتوقف عند قرن المنازل ليُحرم الجميع ويصلّوا ويعقدوا النية."),
        ("الخميس", "مكة المكرمة", "تسجيل الوصول والراحة، ثم أداء العمرة مع المرشد."),
    ],
    talbiyah="لبيك اللهم لبيك",
    arrive_title="وصلت.", arrive_body="الحافلة القادمة تنطلق", arrive_body_air="الرحلة الجوية القادمة تنطلق", reserve="احجز مقعدك عبر واتساب",

    s1_k="هذا الأسبوع", s1_h="كل عمرة تبدأ <em>برسالة واحدة.</em>",
    s1_lede="أخبرنا بالموعد وعدد المسافرين، ونرد عليك بأسعار غرفتك والمقاعد المتبقية.",
    b_date="الموعد", b_mode="السفر", b_from="الصعود", b_price="ابتداءً من", b_ask="اسأل",
    veh_bus="حافلة ديفا على الطريق", veh_air="طائرة فوق السحاب",
    veh_bus_cap="كل أربعاء. الشارقة 8:00، دبي 9:00. مكة يوم الخميس.", veh_air_cap="كل خميس. نحو 7 ساعات من الباب إلى الفندق، وتوفير يومين.",
    mode_bus="حافلة", mode_air="طيران", from_bus="الشارقة 8:00 · دبي 9:00", back="العودة", from_air="المواعيد عند الحجز",
    hold="احجز مقعداً",

    s2_k="الباقات", s2_h="ثلاث طرق للسفر. فريق واحد ومطبخ واحد.",
    s2_lede="الفرق الحقيقي هو مسافة المشي إلى الحرم، وهل تسافر براً أم جواً. التأشيرة والوجبات والزيارات مشمولة في كل باقة.",
    deck_hint="مرّر لتوزيع البطاقات",
    tier_bronze="البرونزية", tier_silver="الفضية", tier_air="بالطيران",
    best_bronze="الأنسب للعائلات الحريصة على الميزانية", best_silver="اختيار أغلب العائلات", best_air="الأنسب لكبار السن ومن إجازته قصيرة",
    walk="مشياً إلى الحرم", nights="6 ليالٍ في مكة · ليلتان في المدينة", meals3="3 وجبات هندية يومياً (بوفيه)", visa="تأشيرة العمرة مشمولة",
    ziyarat="زيارات مرشدة في المدينتين", coach_wed="حافلة كل أربعاء", flight_thu="طيران كل خميس · توفير يومين",
    see_pkg="تفاصيل الباقة", compare="قارن الباقات الثلاث جنباً إلى جنب",
    with_meals="مع الوجبات", without_meals="بدون وجبات", sharing="غرفة مشتركة",
    c_walk="المشي إلى الحرم", c_nights="الليالي", c_meals="الوجبات", c_visa="تأشيرة العمرة", c_travel="السفر", c_zi="الزيارات", c_madinah="فندق المدينة",
    included="مشمولة", optional_meals="اختيارية · 3 وجبات هندية", on_booking="يُحدد عند الحجز",
    data_note="الأسعار بالدرهم للشخص في غرفة مشتركة، كما وردت في موقع ديفا بتاريخ 18 ديسمبر 2026. الغرف الرباعية والثلاثية والثنائية أعلى سعراً، والرضّع ابتداءً من 599 درهماً. تتوفر أيضاً باقة اقتصادية (من 899) وذهبية (من 1,629).",

    s3_k="تقويم الرحلات", s3_h="اختر موعداً، ونحجز مقعدك عبر واتساب.",
    leg_bus="حافلة · الأربعاء", leg_air="طيران · الخميس", selected="الموعد المختار", choose="اختر موعداً من التقويم",
    picked_hint="رحلات الحافلة أيام الأربعاء، ورحلات الطيران أيام الخميس.", hold_date="احجز هذا الموعد",

    s4_k="السعر بوضوح", s4_h="ما تدفع مقابله، وما لا يشمله السعر.",
    s4_lede="لا مفاجآت عند مكتب الفندق. ما ليس في القائمة الأولى، احسب حسابه.",
    inc_h="مشمول", exc_h="غير مشمول",
    inc=[("تأشيرة العمرة", "يستخرجها مكتب دبي من مستنداتك."),
         ("المواصلات ذهاباً وإياباً", "حافلة مكيفة من الشارقة ودبي، أو تذاكر طيران في باقات الطيران."),
         ("6 ليالٍ في مكة", "في فنادق ديفا، وعلى المسافة المذكورة لباقتك."),
         ("ليلتان في المدينة", "يُحدد الفندق عند تأكيد الحجز."),
         ("3 وجبات هندية يومياً", "في أسعار \"مع الوجبات\"، من إعداد مطبخ ديفا."),
         ("زيارات مرشدة", "مكة: جبل النور وعرفات ومنى. المدينة: قباء وأحد والقبلتين."),
         ("ملابس الإحرام للرجال", "مجاناً لكل رجل في المجموعة."),
         ("المساعدة في حجز الروضة", "فريق ديفا في المدينة يحجز معك مواعيد الرجال والنساء عبر تطبيق نسك.")],
    exc=[("الوجبات في أسعار \"بدون وجبات\"", ""),
         ("الطعام أثناء الطريق", "في محطات الاستراحة خلال رحلة الحافلة. يُؤكد لاحقاً"),
         ("لقاح الحمى الشوكية الرباعي", "من عيادتك، قبل الوصول بعشرة أيام على الأقل."),
         ("ترقية الغرفة والليالي الإضافية", "الغرف الرباعية والثلاثية والثنائية أعلى سعراً من المشتركة."),
         ("الغسيل والتسوق والمصاريف الشخصية", "")],

    s5_k="مجموعات حقيقية وفنادق حقيقية", s5_h="هؤلاء حجاج ديفا، وليست صوراً جاهزة.",
    s5_lede="كل صورة هنا من مجموعات ديفا وفنادقها. في الموقع الفعلي، تحمل كل صورة تاريخ الرحلة التي التُقطت فيها.",
    stat1=("+20", "عاماً في خدمة الحجاج والمعتمرين"), stat2=("52", "رحلة حافلة في السنة"), stat3=("9", "فنادق تحمل اسم ديفا"), stat4=("3", "فرق: دبي ومكة والمدينة"),
    cap1="قبل الانطلاق، والأكاليل على الأعناق.", cap2="بملابس الإحرام في بهو الفندق.", cap3="غرفة عائلة في مكة.", cap4="المجموعة جاهزة للانطلاق.",
    lic_h="شركة عمرة مرخصة", lic_b="هنا رقم ترخيص وزارة الحج والعمرة، والرخصة التجارية من دائرة الاقتصاد والسياحة، ورقم الوكيل في نسك، وكل منها مرتبط بصفحة التحقق الرسمية.", lic_btn="تحقق من الترخيص", placeholder="مؤقت",
    rev=[("نص تقييم حقيقي هنا، منقول حرفياً من Google.", "الاسم الأول · الشارقة · حافلة، ديسمبر 2026"),
         ("اختر تقييمات تذكر مخاوف عالجناها: أول عمرة، الوالدان كبار السن، الطعام.", "الاسم الأول · دبي · الفضية، نوفمبر 2026"),
         ("اربط كل تقييم بمصدره، ولا اقتباسات مجهولة.", "الاسم الأول · أبوظبي · طيران، أكتوبر 2026")],
    rev_tag="تقييم مؤقت",

    s6_k="كيف تحجز", s6_h="أربع خطوات من هاتفك إلى الحرم.",
    s6_lede="معظم الخطوات عبر واتساب. ابدأ مبكراً: يجب أخذ اللقاح قبل الوصول بعشرة أيام على الأقل.",
    steps=[("اختر الباقة والموعد", "أرسل لنا الموعد وعدد الأشخاص ونوع الغرفة، ونؤكد لك السعر حسب جنسيتك."),
           ("أرسل مستنداتك", "صورة واضحة لكل مستند عبر واتساب تكفي للبدء."),
           ("ادفع واستلم تأشيرتك", "دفعة مقدمة تحجز مقعدك، بالتحويل البنكي إلى حساب الشركة أو عبر رمز آني من بنك إماراتي، والباقي قبل السفر. نرسل التأشيرة وتفاصيل الرحلة عبر واتساب."),
           ("سافر مع المجموعة", "اصعد في الشارقة الساعة 8:00 أو دبي الساعة 9:00، أو قابل الفريق في المطار. المرشد معك حتى عودتك.")],
    docs=[("جواز السفر", "صالح لستة أشهر على الأقل من تاريخ السفر"), ("صورة شخصية", "حديثة بخلفية بيضاء"),
          ("الهوية الإماراتية", "الوجهان بوضوح"), ("الإقامة الإماراتية", "صالحة لثلاثة أشهر على الأقل"), ("لقاح الحمى الشوكية الرباعي", "الشهادة، قبل الوصول بعشرة أيام على الأقل")],

    s7_k="الأسئلة", s7_h="أسئلة يطرحها المعتمرون لأول مرة كل أسبوع.", s7_note="الإجابات المعلّمة بـ \"يُؤكد لاحقاً\" تحتاج إلى موافقة ديفا قبل الإطلاق.",
    faq=[("كم تستغرق رحلة الحافلة؟", "نحو 2,000 كيلومتر عبر منفذ الغويفات. تنطلق الحافلة صباح الأربعاء وتتوقف للصلاة والراحة، وتصل معظم المجموعات إلى مكة يوم الخميس. يُؤكد لاحقاً"),
         ("الحافلة أم الطيران؟", "الحافلة بأقل من نصف سعر الطيران وتناسب العائلات التي لديها وقت. الطيران يوفر يومين ويناسب كبار السن ومن إجازته قصيرة."),
         ("هل يمكن لعائلتي مشاركة غرفة واحدة؟", "نعم. اختر غرفة رباعية أو ثلاثية أو ثنائية بدل المشتركة. الغرفة المشتركة لأربعة معتمرين من الجنس نفسه."),
         ("هل يمكن للمرأة السفر دون محرم؟", "تسمح الأنظمة السعودية للمرأة بأداء العمرة دون محرم، ونؤكد ما ينطبق على تأشيرتك عند الحجز. يُؤكد لاحقاً"),
         ("هل الطعام حلال ومناسب للنباتيين؟", "كل الوجبات بوفيه هندي حلال من إعداد فريق ديفا، مع أطباق نباتية وغير نباتية."),
         ("كيف أدفع، وهل أموالي في أمان؟", "دفعة مقدمة تحجز مقعدك والباقي قبل السفر. ادفع بالتحويل البنكي إلى ديفا للسياحة، أو عبر رمز آني من حساب بنكي إماراتي، أو في مكتب أم هرير. لن نطلب منك أبداً الدفع إلى حساب شخصي.")],

    close_k="ما زلت تفكر؟", close_h1="عمرتك تبدأ", close_words=["برسالة.", "باتصال.", "بزيارة."],
    close_lede="أخبرنا بميزانيتك ومواعيدك، ونقترح عليك الباقة المناسبة دون أي التزام.",
    marquee=["العمرة من الإمارات", "حافلة كل أربعاء", "طيران كل خميس", "لبيك اللهم لبيك"],

    f_addr="ديفا للسياحة م.م.ح<br>033، أم هرير، دبي، الإمارات", f_pk="الباقات", f_talk="تواصل معنا",
    f_label="BUILDBOX concept for Deafa. تصور تصميم غير مطلوب، غير تابع لشركة ديفا ولم تنشره. ليس للنشر العام.",
    ph_suffix="(مؤقت)",
)
