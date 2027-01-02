// More ready designs for printed products: twelve backgrounds, each laid out for every family
// of products, and designs made for one kind of product. See printTemplates.js for the pen.

/** A place for the words: { x, y, w, h } as shares of the page, and the colours that can be read there. */
const room = (x, y, w, h, ink, accent, mark) => ({ x, y, w, h, ink, accent, mark });
const WHITE = "#FFFFFF";
const PAINTED = "#FFFFFE"; // white on a coloured shape: stays white on every product

/** [key, name, (pen) => { paper, room }]: draws the background and says where the words go. */
const backs = [
  ["qatari", ["Slanted edge", "حافة مائلة"], (p) => { const w = Math.min(0.24, 0.3 / Math.max(p.aspect, 0.6)); p.shape("teeth", w / 2, 0.5, w, 1, p.main); return { room: room(w + 0.05, 0.06, 0.9 - w, 0.88, p.ink, p.main, [p.main, WHITE]) }; }],
  ["star", ["Arabic star", "نجمة عربية"], (p) => { [[1, 0, 0.9], [1, 0, 0.6]].forEach(([x, y, d], i) => p.shape("eight", x, y, d, 0, i ? p.second : p.main, { square: true })); p.shape("eight", 0, 1, 0.5, 0, p.second, { square: true, fade: 0.45 }); return { room: room(0.06, 0.2, 0.7, 0.68, p.ink, p.main, [p.main, p.second]) }; }],
  ["slant", ["Slanted", "مائل"], (p) => { const cut = (n) => [n / p.W, n / p.H]; const [a, b] = cut(28); const [c, d] = cut(92); const [e, g] = cut(14); p.bar(1 - a, b, 0.34, 135, p.main).bar(1 - c, d, 0.05, 135, p.second).bar(e, 1 - g, 0.16, 135, p.second); return { room: room(0.08, 0.2, 0.7, 0.68, p.ink, p.main, [p.main, p.second]) }; }],
  ["night", ["Night with gold", "ليلي وذهبي"], (p) => { p.box(0.03, 0.03, 0.94, 0.94, p.second, { hollow: true, fixed: true }); [[0.08, 0.1], [0.92, 0.1], [0.08, 0.9], [0.92, 0.9]].forEach(([x, y]) => p.shape("eight", x, y, 0.09, 0, p.second, { square: true })); return { paper: p.main, room: room(0.12, 0.13, 0.76, 0.74, WHITE, p.second, [p.second, p.main]) }; }],
  ["wave", ["Wave", "موجة"], (p) => { p.shape("wave", 0.5, 0.86, 1, 0.28, p.second).shape("wave", 0.5, 0.92, 1, 0.24, p.main); return { room: room(0.07, 0.07, 0.86, 0.64, p.ink, p.main, [p.main, WHITE]) }; }],
  ["dots", ["Dots", "نقاط"], (p) => { for (let i = 0; i < 5; i += 1) for (let k = 0; k < 4; k += 1) p.round(0.98 - i * 0.055 / Math.max(p.aspect, 0.7), 0.06 + k * 0.055 * Math.min(p.aspect, 1.4), 0.02, p.second); p.round(0, 1, 0.5, p.main); return { room: room(0.24, 0.1, 0.62, 0.8, p.ink, p.main, [p.second, p.main]) }; }],
  ["soft", ["Soft circles", "دوائر ناعمة"], (p) => { p.round(0.04, 0.02, 0.8, p.second, { fade: 0.35 }).round(0.98, 0.96, 1, p.second, { fade: 0.25 }).round(0.9, 0.1, 0.24, p.main, { fade: 0.2 }); return { room: room(0.09, 0.1, 0.82, 0.8, p.ink, p.main, [p.main, WHITE]) }; }],
  ["panel", ["White panel", "لوح أبيض"], (p) => { p.shape("burst", 0.5, 0.5, 2.4, 0, p.second, { square: true, fade: 0.28 }).box(0.08, 0.09, 0.84, 0.82, WHITE, { fixed: true }); return { paper: p.main, room: room(0.13, 0.15, 0.74, 0.7, p.ink, p.main, [p.main, p.second]) }; }],
  ["ribbon", ["Ribbon", "شريط"], (p) => { p.box(0, 0, 1, 0.05, p.second).box(0, 0.95, 1, 0.05, p.second).shape("ribbon", 0.5, 0.5, 0.98, 0.36, p.main); return { middle: true, room: room(0.12, 0.08, 0.76, 0.84, p.ink, p.main, [p.main, p.second]) }; }],
  ["stripes", ["Stripes", "خطوط"], (p) => { [0, 1, 2, 3, 4, 5].forEach((i) => p.box(0.84 + i * 0.028, 0, 0.014, 1, i % 2 ? p.second : p.main)); return { room: room(0.06, 0.08, 0.74, 0.84, p.ink, p.main, [p.main, WHITE]) }; }],
  ["hexagons", ["Hexagons", "سداسيات"], (p) => { [[0.96, 0.1, 0.34, 1], [0.82, 0.28, 0.2, 0], [1, 0.46, 0.22, 0], [0.03, 0.96, 0.32, 1], [0.17, 0.9, 0.14, 0]].forEach(([x, y, d, m]) => p.shape("hexagon", x, y, d, 0, m ? p.main : p.second, { square: true })); return { room: room(0.07, 0.12, 0.66, 0.7, p.ink, p.main, [p.main, p.second]) }; }],
  ["half", ["Colour hill", "تل ملون"], (p) => { p.shape("half", 0.5, 0.15, 1.3, 0.34, p.main, { turn: 180 }); return { hill: true, room: room(0.1, 0.05, 0.8, 0.9, p.ink, p.main, [WHITE, p.main]) }; }],
];

/** Lays the logo and the customer's details in the room: beside each other where it is wide, else below. */
const details = (p, { room: r, middle, hill }, { head, clean } = {}) => {
  const [W, H] = [r.w * p.W, r.h * p.H];
  const x = (n) => r.x + n * r.w;
  const y = (n) => r.y + n * r.h;
  const u = Math.min(H * 0.2, W * 0.13); // the height of the large letters
  if (middle || hill) {
    const band = [WHITE, p.second];
    const d = Math.min(H * (middle ? 0.24 : 0.26), W * 0.5) / 400;
    p.logo(0.5, y(0.14), d, ...r.mark);
    if (middle) { p.name(0.5, y(0.45), u * 1.05, band[0], { max: 0.74 }).line(0.5, y(0.61), u * 0.42, band[1], { max: 0.7 }); } else { p.name(0.5, y(0.5), u, r.accent, { max: r.w }).line(0.5, y(0.64), u * 0.46, r.ink, { max: r.w }); }
    if (head) p.text(head, 0.5, y(middle ? 0.74 : 0.35), u * 0.5, r.accent, { bold: true, max: r.w });
    return p.phone(0.5, y(0.83), u * 0.5, r.accent, { bold: true, max: r.w }).more(0.5, y(0.95), u * 0.36, r.ink, { max: r.w });
  }
  if (W / H > 1.55 && !head) {
    const d = Math.min(H * 0.62, W * 0.3) / 400;
    const share = (d * 400) / p.W;
    const from = r.x + share + 0.03;
    const max = r.x + r.w - from;
    p.logo(r.x + share / 2, 0.5 * (y(0) + y(1)), d, ...r.mark);
    if (clean) return p.name(from, y(0.36), u * 1.7, r.accent, { at: "start", max }).line(from, y(0.74), u * 0.8, r.ink, { at: "start", max });
    p.name(from, y(0.2), u * 1.05, r.accent, { at: "start", max }).line(from, y(0.42), u * 0.5, r.ink, { at: "start", max });
    p.phone(from, y(0.68), u * 0.52, r.ink, { at: "start", max }).more(from, y(0.87), u * 0.42, r.ink, { at: "start", max });
    return p;
  }
  const d = Math.min(H * 0.3, W * 0.55) / 400;
  p.logo(x(0.5), y(0.18), d, ...r.mark);
  if (head) p.text(head, x(0.5), y(0.45), u * 1.2, r.accent, { bold: true, max: r.w }).name(x(0.5), y(0.62), u * 0.7, r.ink, { max: r.w }).line(x(0.5), y(0.72), u * 0.42, r.ink, { max: r.w });
  else p.name(x(0.5), y(0.48), u, r.accent, { max: r.w }).line(x(0.5), y(0.62), u * 0.5, r.ink, { max: r.w });
  return p.phone(x(0.5), y(0.83), u * 0.52, r.accent, { bold: true, max: r.w }).more(x(0.5), y(0.95), u * 0.38, r.ink, { max: r.w });
};
/** Lines of words down the middle of the room: [[text, height as a share of the room, letters, colour, more], …]. */
const stack = (p, { room: r, middle }, rows) => { const u = Math.min(r.h * p.H * 0.1, r.w * p.W * 0.11); rows.forEach(([text, at, size, tone, more]) => p.text(text, r.x + r.w / 2, r.y + at * r.h, u * size, tone === "accent" ? (middle && at > 0.36 && at < 0.64 ? p.second : r.accent) : middle && at > 0.36 && at < 0.64 ? WHITE : r.ink, { max: r.w, ...more })); return p; };

/** Adds the designs to the families of printTemplates.js. `say` picks the language of the sample words. */
export const addTemplates = (made, { say, isArabic, listSide, month, billBody }) => {
  const nice = isArabic ? "plain" : "script";
  const with2 = (P) => { const p = P(); return p.logo(0.5, 0.36, 0.4, p.second, p.main).name(0.5, 0.72, 38, WHITE, { max: 0.8 }).line(0.5, 0.84, 22, p.second, { max: 0.8 }).side(p.main); };
  /** The same words over each background that suits the product. */
  const every = (family, draw, second, without = []) => backs.filter(([key]) => !without.includes(key)).forEach(([key, name, back]) => made[family].push([key, name, (P, f) => {
    const p = P();
    const place = back(p);
    draw(p, place, f);
    return [p.side(place.paper), ...(second ? [second(P, f)] : [])];
  }]));

  every("card", (p, place) => details(p, place), with2);
  every("envelope", (p, { room: r }) => p.logo(r.x + 0.05, 0.2, 0.2, ...r.mark).name(r.x + 0.12, 0.15, 28, r.accent, { at: "start", max: 0.45 }).more(r.x + 0.12, 0.26, 16, r.ink, { at: "start", max: 0.45 }), null, ["night", "panel", "ribbon", "half"]);
  every("cover", (p, place) => details(p, place), with2);
  every("wide", (p, place, f) => details(p, place, { clean: f.aspect > 3.4 }), null, ["half"]);
  every("plate", (p, place) => details(p, place));
  every("tall", (p, place) => details(p, { ...place, room: { ...place.room, y: place.room.y + 0.03, h: Math.min(place.room.h, 0.44) } }).text(say("✓ First service\n✓ Second service\n✓ Third service\n✓ Fourth service", "✓ الخدمة الأولى\n✓ الخدمة الثانية\n✓ الخدمة الثالثة\n✓ الخدمة الرابعة"), place.room.x + place.room.w / 2, 0.73, 27, place.room.ink, { max: place.room.w, gap: 1.7 }), null, ["ribbon", "half", "slant"]);
  const heads = [say("SPECIAL OFFER", "عرض خاص"), say("NOW OPEN", "افتتحنا الآن"), say("NEW ARRIVALS", "وصل حديثاً"), say("SALE 50% OFF", "خصم 50%"), say("RAMADAN OFFERS", "عروض رمضان"), say("WE ARE HIRING", "نحن نوظف"), say("SUMMER SALE", "تخفيضات الصيف"), say("OPEN DAY", "يوم مفتوح"), say("GRAND OPENING", "افتتاح كبير"), say("FREE DELIVERY", "توصيل مجاني"), say("BOOK NOW", "احجز الآن"), say("EID MUBARAK", "عيد مبارك")];
  let n = 0;
  every("poster", (p, place) => { details(p, place, { head: heads[(n += 1) % heads.length] }); }, listSide);
  // The label is often round: everything stays inside a circle.
  every("label", (p, { room: r, paper }) => { const dark = Boolean(paper) && r.ink === WHITE; return p.logo(0.5, 0.32, 0.34, ...r.mark).name(0.5, 0.6, 42, dark ? WHITE : r.accent, { max: 0.7 }).line(0.5, 0.71, 22, r.ink, { max: 0.6 }).phone(0.5, 0.81, 22, r.accent, { bold: true, max: 0.5 }); }, null, ["qatari", "ribbon", "half", "wave", "stripes", "slant", "dots"]);
  [["halal", ["Natural product", "منتج طبيعي"], "eight", say("100% NATURAL", "طبيعي 100%")], ["sale", ["Price sticker", "ملصق سعر"], "burst", say("QAR 25", "25 ريال")], ["fresh", ["Fresh today", "طازج اليوم"], "badge", say("FRESH TODAY", "طازج اليوم")], ["handmade", ["Handmade", "صناعة يدوية"], "heart", say("HANDMADE", "صناعة يدوية")]]
    .forEach(([key, name, shape, words]) => made.label.push([key, name, (P) => { const p = P(); return [p.shape(shape, 0.5, 0.5, 0.92, 0, p.second, { square: true, fade: shape === "burst" ? 0.5 : 1 }).round(0.5, 0.5, 0.66, p.main).text(words, 0.5, 0.46, 50, WHITE, { bold: true, max: 0.56 }).name(0.5, 0.6, 24, p.second, { max: 0.5 }).side()]; }]));

  const papersOf = [
    ["thanks", say("CERTIFICATE\nOF APPRECIATION", "شهادة شكر وتقدير"), say("is presented to", "تُمنح إلى"), say("for outstanding work and loyalty", "تقديراً للجهد المتميز والإخلاص")], ["course", say("CERTIFICATE\nOF COMPLETION", "شهادة إتمام دورة"), say("This is to certify that", "نشهد بأن"), say("has completed the training course", "قد أتم الدورة التدريبية بنجاح")],
    ["school", say("STUDENT\nOF THE MONTH", "طالب الشهر"), say("Awarded to", "تُمنح إلى"), say("for hard work and good conduct", "على الاجتهاد وحسن السلوك")], ["sport", say("WINNER", "الفائز"), say("First place", "المركز الأول"), say("in the annual competition", "في المسابقة السنوية")],
  ];
  let c = 0;
  every("certificate", (p, place) => {
    const [, title, by, why] = papersOf[(c += 1) % papersOf.length];
    const r = place.room;
    if (!place.middle && !place.hill) p.logo(r.x + r.w / 2, r.y + 0.07 * r.h, 0.14, ...r.mark);
    stack(p, place, [[title, 0.31, 1.05, "accent", { bold: true, font: "serif", gap: 1.1 }], [by, 0.46, 0.5], [say("Name of the person", "اسم الشخص"), 0.58, 1.1, "ink", { font: isArabic ? "serif" : "script", bold: true }], [why, 0.71, 0.5]]);
    const at = r.y + r.h * 0.93;
    p.text(say("Date ____________", "التاريخ ____________"), r.x + 0.02, at, 15, r.ink, { at: "start", max: r.w * 0.45 }).text(say("Signature ____________", "التوقيع ____________"), r.x + r.w - 0.02, at, 15, r.ink, { at: "end", max: r.w * 0.45 });
  }, null, ["ribbon", "half", "dots"]);

  // [key, name, sign, first words, large words, last words, background]
  [
    ["wedding2", ["Wedding, stars", "زفاف بنجوم"], "💍", say("Together with their families", "بمشاركة العائلتين"), say("Ahmed\n&\nFatima", "أحمد\nو\nفاطمة"), say("invite you to their wedding\nFriday, 15 January 2027\n7:00 PM, Doha", "يدعوانكم لحضور حفل زفافهما\nالجمعة 15 يناير 2027\n7:00 مساءً، الدوحة"), "night"],
    ["katb", ["Marriage contract", "عقد قران"], "❦", say("You are invited to the", "تشرفنا دعوتكم إلى"), say("Katb Al-Kitab", "حفل عقد القران"), say("Thursday, 14 January 2027\nafter Isha prayer, Doha", "الخميس 14 يناير 2027\nبعد صلاة العشاء، الدوحة"), "star"],
    ["eid", ["Eid gathering", "معايدة"], "🌙", say("Eid Mubarak", "عيدكم مبارك"), say("Family\nGathering", "لقاء\nالعائلة"), say("First day of Eid, 12:00 noon\nat our home", "أول أيام العيد الساعة 12 ظهراً\nفي منزلنا"), "soft"],
    ["birthday", ["Birthday", "عيد ميلاد"], "🎂", say("Come and celebrate", "تعالوا نحتفل"), say("Sara is 7!", "سارة عمرها 7!"), say("Saturday, 5:00 PM\nGames, cake and gifts", "السبت 5:00 مساءً\nألعاب وكيك وهدايا"), "panel"],
    ["graduation", ["Graduation", "تخرج"], "🎓", say("We are proud of our graduate", "نفخر بتخرج"), say("Khalid", "خالد"), say("Join us for dinner\nSunday, 8:00 PM", "شاركونا العشاء\nالأحد 8:00 مساءً"), "qatari"],
    ["baby", ["New baby", "مولود جديد"], "👶", say("Welcome, little one", "أهلاً بالمولود"), say("Maryam", "مريم"), say("Aqiqah lunch\nFriday, 1:00 PM", "غداء العقيقة\nالجمعة 1:00 ظهراً"), "dots"],
    ["opening", ["Shop opening", "افتتاح محل"], "✂️", say("You are invited to the opening of", "ندعوكم لحضور افتتاح"), null, say("Monday, 6:00 PM\nCoffee and sweets", "الاثنين 6:00 مساءً\nقهوة وحلويات"), "panel"],
    ["national", ["National Day", "اليوم الوطني"], "🎆", say("Celebrate with us", "احتفلوا معنا"), say("Qatar\nNational Day", "اليوم الوطني\nلدولة قطر"), say("18 December, 4:00 PM", "18 ديسمبر، 4:00 مساءً"), "qatari"],
    ["henna", ["Henna night", "ليلة الحناء"], "🌿", say("You are invited to", "ندعوكم إلى"), say("Henna Night", "ليلة الحناء"), say("Ladies only\nWednesday, 7:00 PM", "للسيدات فقط\nالأربعاء 7:00 مساءً"), "wave"],
    ["majlis", ["Majlis dinner", "عشاء مجلس"], "☕", say("With pleasure we invite you to", "يسرنا دعوتكم إلى"), say("Dinner at\nour majlis", "عشاء في\nمجلسنا"), say("Tuesday, 8:30 PM", "الثلاثاء 8:30 مساءً"), "stripes"],
  ].forEach(([key, name, sign, a, big, z, at]) => made.invite.push([key, name, (P) => {
    const p = P();
    const place = backs.find(([k]) => k === at)[2](p);
    const lines = (big || p.info.name).split("\n").length;
    stack(p, place, [[sign, 0.13, 1.8, "accent"], [a, 0.28, 0.58], [big || p.info.name, 0.5, lines > 2 ? 1.05 : 1.4, "accent", { bold: true, font: isArabic ? "serif" : "script", gap: 1.15, ...(big ? {} : { role: "name" }) }], [z, 0.78, 0.6, "ink", { gap: 1.5 }]]);
    return [p.side(place.paper)];
  }]));

  // Straight on a product: a shirt, a mug, a bag, a bottle or a box.
  const plain = (P) => { const p = P(); return p.logo(0.5, 0.4, 0.6).side(""); };
  [
    ["national", ["National Day", "اليوم الوطني"], (p) => p.shape("eight", 0.5, 0.36, 0.62, 0, p.main, { square: true }).text("18", 0.5, 0.33, 120, PAINTED, { bold: true }).text(say("DECEMBER", "ديسمبر"), 0.5, 0.48, 30, PAINTED, { bold: true, max: 0.34 }).text(say("Proud of Qatar", "فخورون بقطر"), 0.5, 0.8, 50, "auto", { bold: true })],
    ["number", ["Team shirt", "قميص فريق"], (p) => p.name(0.5, 0.14, 54, "auto", { font: "poster" }).text("10", 0.5, 0.5, 230, "auto", { font: "poster", bold: true }).line(0.5, 0.86, 30, "auto")],
    ["crest", ["Club badge", "شعار نادٍ"], (p) => p.shape("badge", 0.5, 0.42, 0.84, 0, p.main, { square: true }).round(0.5, 0.42, 0.62, p.second, { hollow: true }).logo(0.5, 0.42, 0.42, PAINTED, p.main).name(0.5, 0.9, 40, "auto")],
    ["birthday", ["Birthday", "عيد ميلاد"], (p) => p.text("🎂", 0.5, 0.2, 100, "auto").text(say("Happy\nBirthday", "عيد ميلاد\nسعيد"), 0.5, 0.52, 70, p.main, { bold: true, font: nice, gap: 1.1 }).name(0.5, 0.84, 44, "auto")],
    ["eid", ["Eid Mubarak", "عيد مبارك"], (p) => p.text("🌙", 0.5, 0.22, 110, p.second).text(say("Eid\nMubarak", "عيد\nمبارك"), 0.5, 0.58, 90, "auto", { bold: true, font: "serif", gap: 1.1 }).name(0.5, 0.9, 30, "auto")],
    ["ramadan", ["Ramadan", "رمضان"], (p) => p.shape("eight", 0.5, 0.28, 0.44, 0, p.second, { square: true }).text("🕌", 0.5, 0.28, 80, p.main).text(say("Ramadan\nKareem", "رمضان\nكريم"), 0.5, 0.68, 72, "auto", { bold: true, font: "serif", gap: 1.15 })],
    ["father", ["Best father", "أفضل أب"], (p) => p.text("⭐ ⭐ ⭐", 0.5, 0.14, 44, p.second).text(say("BEST\nDAD\nEVER", "أفضل\nأب\nفي العالم"), 0.5, 0.52, 92, "auto", { bold: true, font: "poster", gap: 1.05 }).line(0.5, 0.92, 28, "auto")],
    ["mother", ["For mother", "إلى أمي"], (p) => p.shape("heart", 0.5, 0.36, 0.62, 0, "#D6224A", { square: true }).text(say("Mum", "أمي"), 0.5, 0.35, 80, PAINTED, { bold: true, font: nice }).text(say("Thank you for everything", "شكراً على كل شيء"), 0.5, 0.82, 32, "auto")],
    ["teacher", ["For a teacher", "إلى معلمي"], (p) => p.text("📚", 0.5, 0.2, 100, "auto").text(say("Thank you,\nteacher!", "شكراً\nمعلمي!"), 0.5, 0.54, 62, p.main, { bold: true, font: nice, gap: 1.15 }).name(0.5, 0.84, 34, "auto")],
    ["coffee", ["But first, coffee", "القهوة أولاً"], (p) => p.text("☕", 0.5, 0.22, 110, "auto").text(say("BUT FIRST,\nCOFFEE", "أولاً\nالقهوة"), 0.5, 0.62, 60, "auto", { bold: true, font: "typed", gap: 1.2 })],
    ["falcon", ["Desert", "صحراء"], (p) => p.shape("half", 0.5, 0.4, 0.7, 0.35, p.second).text("🐪", 0.5, 0.48, 100, p.main).box(0.12, 0.6, 0.76, 0.014, "auto").text(say("DOHA", "الدوحة"), 0.5, 0.74, 70, "auto", { bold: true }).text("25.28° N  51.53° E", 0.5, 0.88, 26, "auto")],
    ["staff", ["Staff", "موظف"], (p) => p.text(say("STAFF", "طاقم العمل"), 0.5, 0.36, 110, "auto", { bold: true, font: "poster" }).box(0.14, 0.52, 0.72, 0.016, p.second).name(0.5, 0.64, 44, "auto").phone(0.5, 0.76, 30, "auto")],
    ["round", ["Words in a ring", "كلمات دائرية"], (p) => p.round(0.5, 0.5, 0.92, p.main, { hollow: true }).arc(p.info.name, 0.86, 40, "auto", { role: "name" }).arc(p.info.line, 0.86, 28, "auto", { role: "line", low: true }).logo(0.5, 0.5, 0.42)],
    ["memory", ["Two photos", "صورتان"], (p) => p.photo(0.04, 0.08, 0.44, 0.52, 0, { mask: "round" }).photo(0.52, 0.08, 0.44, 0.52, 1, { mask: "round" }).text(say("Best friends", "أعز الأصدقاء"), 0.5, 0.74, 46, "auto", { bold: true, font: nice }).text("2027", 0.5, 0.88, 32, "auto")],
    ["heartphoto", ["Round photo", "صورة دائرية"], (p) => p.shape("badge", 0.5, 0.42, 0.8, 0, p.second, { square: true }).photo(0.5 - 0.34 / Math.max(p.aspect, 1), 0.42 - 0.34 * Math.min(p.aspect, 1), 0.68 / Math.max(p.aspect, 1), 0.68 * Math.min(p.aspect, 1), 0, { mask: "circle" }).name(0.5, 0.92, 44, "auto")],
  ].forEach(([key, name, draw]) => made.gift.push([key, name, (P) => { const p = P(); draw(p); return [p.side(""), plain(P)]; }]));

  // Photos in other arrangements.
  const grid = (columns, rows, title) => (P) => { const p = P(); const top = title ? 0.14 : 0.03; const [w, h] = [(0.97 - 0.02 * columns) / columns, (0.97 - top - 0.015 * rows) / rows]; if (title) p.text(title, 0.5, 0.075, 40, p.main, { bold: true, font: "serif", max: 0.9 }); for (let i = 0; i < columns * rows; i += 1) p.photo(0.025 + (i % columns) * (w + 0.02), top + Math.floor(i / columns) * (h + 0.015), w, h, i); return [p.side()]; };
  made.photo.push(
    ["nine", ["Nine photos", "تسع صور"], grid(3, 3)], ["twelve", ["Twelve and a title", "12 صورة وعنوان"], grid(3, 4, say("Our year", "سنتنا"))], ["strip", ["Three in a row", "ثلاث متتالية"], grid(1, 3)], ["eightp", ["Eight photos", "ثماني صور"], grid(2, 4)],
    ["polaroid", ["Leaning photos", "صور مائلة"], (P) => { const p = P(); [[0.08, 0.06, -7, 0], [0.5, 0.1, 6, 1], [0.1, 0.5, 5, 2], [0.5, 0.53, -5, 3]].forEach(([x, y, turn, i]) => { p.box(x, y, 0.42, 0.36, WHITE, { turn }).photo(x + 0.025, y + 0.018, 0.37, 0.285, i, { turn }); }); return [p.side(p.main)]; }],
    ["circles", ["Round photos", "صور دائرية"], (P) => { const p = P(); const k = p.W / p.H; [[0.5, 0.26, 0.6, 0], [0.24, 0.6, 0.36, 1], [0.76, 0.6, 0.36, 2]].forEach(([x, y, w, i]) => p.photo(x - w / 2, y - (w * k) / 2, w, w * k, i, { mask: "circle" })); return [p.text(say("With love", "مع الحب"), 0.5, 0.87, 54, p.main, { bold: true, font: nice }).side()]; }],
    ["wedding", ["Wedding", "زفاف"], (P) => { const p = P(); return [p.photo(0.07, 0.05, 0.86, 0.62).text(say("Ahmed & Fatima", "أحمد وفاطمة"), 0.5, 0.77, 48, p.main, { bold: true, font: nice, max: 0.86 }).text(say("15 January 2027", "15 يناير 2027"), 0.5, 0.86, 24, p.ink).text("❦", 0.5, 0.93, 34, p.second).side("#FBF5EA")]; }],
    ["news", ["Newspaper", "صحيفة"], (P) => { const p = P(); return [p.text(say("THE DAILY FAMILY", "صحيفة العائلة"), 0.5, 0.07, 44, "#1F1D24", { bold: true, font: "serif", max: 0.92 }).box(0.05, 0.115, 0.9, 0.004, "#1F1D24").photo(0.05, 0.14, 0.9, 0.42).text(say("SPECIAL DAY!", "يوم مميز!"), 0.5, 0.63, 50, "#1F1D24", { bold: true, font: "serif" }).photo(0.05, 0.7, 0.43, 0.24, 1).text(say("Write your story here,\nin as many lines\nas you like.", "اكتب قصتك هنا\nبأي عدد من\nالأسطر تريد."), 0.52, 0.81, 22, "#1F1D24", { at: "start", font: "serif", max: 0.43, gap: 1.5 }).side("#F3EDE0")]; }],
    ["child", ["Child's year", "عام طفل"], (P) => { const p = P(); p.round(0.5, 0.5, 0.62, p.second, { fade: 0.4 }).photo(0.27, 0.36, 0.46, 0.28, 0); [[0.03, 0.03], [0.36, 0.03], [0.69, 0.03], [0.03, 0.82], [0.36, 0.82], [0.69, 0.82]].forEach(([x, y], i) => p.photo(x, y, 0.28, 0.15, i + 1)); return [p.text(say("My first year", "سنتي الأولى"), 0.5, 0.27, 40, p.main, { bold: true, font: nice }).side()]; }],
  );

  // Menus.
  const dishes = { cafe: say("Karak|Espresso|Cappuccino|Spanish Latte|Arabic Coffee|Iced Mocha|Hot Chocolate|Mint Tea", "كرك|إسبريسو|كابتشينو|سبانش لاتيه|قهوة عربية|موكا مثلجة|شوكولاتة ساخنة|شاي بالنعناع"), grill: say("Mixed Grill|Shish Tawook|Lamb Chops|Kebab|Chicken Wings|Beef Burger|Fries|Fresh Juice", "مشاوي مشكلة|شيش طاووق|ريش غنم|كباب|أجنحة دجاج|برجر لحم|بطاطس|عصير طازج"), sweets: say("Luqaimat|Kunafa|Cheesecake|Pancakes|Waffle|Ice Cream|Date Cake|Fruit Salad", "لقيمات|كنافة|تشيز كيك|بانكيك|وافل|آيس كريم|كيك التمر|سلطة فواكه"), home: say("Machboos|Biryani|Butter Chicken|Dal|Paratha|Raita|Samosa|Lassi", "مجبوس|برياني|دجاج بالزبدة|دال|براتا|رايتا|سمبوسة|لاسي") };
  [["cafe", ["Café board", "لوح مقهى"], "☕", "#26262A", WHITE, null], ["grill", ["Grill house", "بيت المشاوي"], "🔥", "#1D1C20", WHITE, null], ["sweets", ["Sweets", "حلويات"], "🍰", "#FBF5EA", null, "soft"], ["home", ["Home kitchen", "مطبخ منزلي"], "🍛", WHITE, null, "qatari"]].forEach(([key, name, sign, paper, light, at]) => made.menu.push([key, name, (P) => {
    const page = (list, first) => { const p = P(); if (at) backs.find(([k]) => k === at)[2](p); const x0 = at === "qatari" ? 0.3 : 0.1; const mid = (x0 + 0.92) / 2; const ink = light || p.ink; p.text(sign, mid, 0.07, 56, p.second).name(mid, 0.14, 38, light ? p.second : p.main, { max: 0.6 }); if (first) p.line(mid, 0.185, 17, ink, { max: 0.6 }); list.forEach((d, i) => p.text(d, x0, 0.26 + i * 0.075, 22, ink, { at: "start", bold: true, max: 0.42 }).text(say("QAR 00", "00 ريال"), 0.92, 0.26 + i * 0.075, 21, light ? p.second : p.main, { at: "end", bold: true, max: 0.2 })); return p.phone(mid, 0.93, 22, light ? p.second : at === "wave" ? WHITE : p.main, { bold: true, max: 0.6 }).side(paper); };
    const all = dishes[key].split("|");
    return [page(all, true), page([...all].reverse(), false)];
  }]));

  // Letter paper, bills and calendars.
  [
    ["qatari", ["Slanted edge", "حافة مائلة"], (p) => p.shape("teeth", 0.035, 0.5, 0.07, 1, p.main).logo(0.18, 0.08, 0.17).name(0.29, 0.065, 27, p.main, { at: "start", max: 0.64 }).line(0.29, 0.097, 13, p.ink, { at: "start", max: 0.64 }).phone(0.14, 0.965, 12, p.main, { at: "start", max: 0.35 }).more(0.95, 0.965, 11, p.ink, { at: "end", max: 0.45 })],
    ["wave", ["Wave", "موجة"], (p) => p.shape("wave", 0.5, 0.95, 1, 0.12, p.second).shape("wave", 0.5, 0.97, 1, 0.1, p.main).logo(0.5, 0.07, 0.17).name(0.5, 0.152, 25, p.main).line(0.5, 0.178, 13, p.ink).phone(0.94, 0.975, 12, WHITE, { at: "end", max: 0.4 })],
    ["circles", ["Round corner", "زاوية دائرية"], (p) => p.round(1, 0, 0.72, p.main).round(1, 0, 0.52, p.second).round(0, 1, 0.3, p.main).logo(0.12, 0.08, 0.16).name(0.22, 0.066, 26, p.main, { at: "start", max: 0.5 }).line(0.22, 0.096, 13, p.ink, { at: "start", max: 0.5 }).phone(0.94, 0.955, 12, p.ink, { at: "end", max: 0.5 }).more(0.94, 0.975, 11, p.ink, { at: "end", max: 0.6 })],
    ["mark", ["Large pale logo", "شعار كبير باهت"], (p) => { p.logo(0.5, 0.52, 1); p.layers.at(-1).fade = 0.1; return p.logo(0.5, 0.07, 0.17).name(0.5, 0.15, 25, p.main).box(0.06, 0.175, 0.88, 0.003, p.second).box(0.06, 0.94, 0.88, 0.003, p.second).phone(0.06, 0.963, 12, p.ink, { at: "start", max: 0.35 }).more(0.94, 0.963, 11, p.ink, { at: "end", max: 0.5 }); }],
    ["frame", ["Thin frame", "إطار رفيع"], (p) => p.box(0.03, 0.022, 0.94, 0.956, p.main, { hollow: true, fixed: true }).logo(0.12, 0.085, 0.16).name(0.94, 0.07, 25, p.main, { at: "end", max: 0.66 }).line(0.94, 0.1, 13, p.ink, { at: "end", max: 0.66 }).phone(0.5, 0.935, 12, p.ink).more(0.5, 0.957, 11, p.ink)],
  ].forEach(([key, name, draw]) => made.letter.push([key, name, (P) => [draw(P()).side()]]));
  [
    ["qatari", ["Slanted edge", "حافة مائلة"], (p) => p.shape("teeth", 0.5, 0.012, 0.03, 1, p.main, { turn: 90, long: true }).logo(0.12, 0.085, 0.16).name(0.23, 0.07, 30, p.main, { at: "start", max: 0.7 }).more(0.23, 0.108, 14, p.ink, { at: "start", max: 0.7 })],
    ["centre", ["In the middle", "في الوسط"], (p) => p.logo(0.5, 0.045, 0.11).name(0.5, 0.108, 26, p.main).more(0.5, 0.14, 13, p.ink)],
    ["both", ["Logo at both ends", "شعار في الطرفين"], (p) => p.logo(0.1, 0.075, 0.17).logo(0.9, 0.075, 0.17, p.second, p.main).name(0.5, 0.06, 28, p.main, { max: 0.58 }).line(0.5, 0.095, 14, p.ink, { max: 0.58 }).more(0.5, 0.125, 12, p.ink, { max: 0.58 })],
  ].forEach(([key, name, draw]) => made.bill.push([key, name, (P) => { const p = P(); draw(p); return [billBody(p).side()]; }]));
  [
    ["qatari", ["Doha", "الدوحة"], (p) => p.shape("teeth", 0.06, 0.24, 0.12, 0.48, p.main).photo(0.12, 0, 0.88, 0.48), 0.6], ["four", ["Four photos", "أربع صور"], (p) => { [0, 1, 2, 3].forEach((i) => p.photo(0.03 + (i % 2) * 0.48, 0.02 + Math.floor(i / 2) * 0.235, 0.46, 0.22, i)); return p; }, 0.6], ["round", ["Round photo", "صورة دائرية"], (p) => p.box(0, 0, 1, 0.3, p.second).photo(0.22, 0.05, 0.56, 0.56 * (p.W / p.H), 0, { mask: "circle" }), 0.61], ["plain", ["Month only", "الشهر فقط"], (p) => p.logo(0.5, 0.13, 0.32).name(0.5, 0.29, 40, p.main).line(0.5, 0.35, 20, p.ink), 0.52],
  ].forEach(([key, name, draw, top]) => made.calendar.push([key, name, (P) => { const p = P(); draw(p); return [month(p, top).logo(0.1, 0.955, 0.09).name(0.17, 0.955, 19, p.main, { at: "start", max: 0.38 }).phone(0.94, 0.955, 18, p.ink, { at: "end", max: 0.38 }).side()]; }]));

  // Stamps for the desk: the ink is the customer's, blue unless it is changed.
  const ring = (p, f, ink) => (["Rectangle", "Square"].includes(f.shape) ? p.box(0.01, 0.02, 0.98, 0.96, ink, { hollow: true, fixed: true }) : p.round(0.5, 0.5, 0.97, ink, { hollow: true, ...(f.aspect > 1.1 && { size: 390 * f.aspect, ratio: 1 / f.aspect }) }));
  [
    ["paid", ["Paid", "مدفوع"], (p) => stackStamp(p, "#C21A2A", say("PAID", "مدفوع"))], ["received", ["Received", "تم الاستلام"], (p) => stackStamp(p, "#1D3E9C", say("RECEIVED", "تم الاستلام"))], ["approved", ["Approved", "معتمد"], (p) => stackStamp(p, "#1F7A45", say("APPROVED", "معتمد"))], ["copy", ["Copy", "نسخة"], (p) => stackStamp(p, "#1D3E9C", say("COPY", "نسخة طبق الأصل"))],
    ["address", ["Name and address", "الاسم والعنوان"], (p) => p.name(0.5, 0.27, 46, "#1D3E9C", { max: 0.66 }).more(0.5, 0.48, 32, "#1D3E9C", { max: 0.78 }).phone(0.5, 0.68, 34, "#1D3E9C", { bold: true, max: 0.7 })],
    ["logo", ["With my logo", "مع شعاري"], (p) => p.logo(0.5, 0.36, 0.42, "#1D3E9C", WHITE).name(0.5, 0.68, 36, "#1D3E9C", { max: 0.66 }).phone(0.5, 0.79, 26, "#1D3E9C", { max: 0.5 })],
    ["manager", ["Manager", "المدير"], (p) => p.name(0.5, 0.28, 38, "#1D3E9C", { max: 0.72 }).box(0.16, 0.38, 0.68, 0.01, "#1D3E9C", { fixed: true }).text(say("General Manager", "المدير العام"), 0.5, 0.5, 38, "#1D3E9C", { bold: true, max: 0.74 }).text(say("Signature ________", "التوقيع ________"), 0.5, 0.68, 26, "#1D3E9C", { max: 0.66 })],
  ].forEach(([key, name, draw]) => made.stamp.push([key, name, (P, f) => { const p = P(); ring(p, f, ["paid", "approved"].includes(key) ? { paid: "#C21A2A", approved: "#1F7A45" }[key] : "#1D3E9C"); draw(p); return [p.side("")]; }]));
  function stackStamp(p, ink, word) { return p.name(0.5, 0.26, 30, ink, { max: 0.62 }).text(word, 0.5, 0.49, 72, ink, { bold: true, max: 0.84 }).text(say("Date ___ / ___ / ____", "التاريخ ___ / ___ / ____"), 0.5, 0.72, 27, ink, { max: 0.66 }); }

  // Staff cards and folded leaflets.
  const person = (p, y, ink, accent, x = 0.5) => p.text(say("Staff name", "اسم الموظف"), x, y, 44, ink, { bold: true, max: 0.84 }).text(say("Position", "المسمى الوظيفي"), x, y + 0.065, 26, accent, { max: 0.8 }).text(say("ID No. 00123", "رقم 00123"), x, y + 0.12, 24, ink, { max: 0.8 });
  const idBack = (P) => { const p = P(); return p.logo(0.5, 0.25, 0.5).text(say("If found, please return to", "عند العثور عليها يرجى إعادتها إلى"), 0.5, 0.5, 20, p.ink, { max: 0.84 }).name(0.5, 0.58, 32, p.main, { max: 0.84 }).phone(0.5, 0.67, 26, p.ink).more(0.5, 0.75, 18, p.ink, { max: 0.86 }).box(0, 0.93, 1, 0.07, p.main).side(); };
  const square = (p, w) => [w, w * (p.W / p.H) * 1.15];
  [
    ["qatari", ["Slanted edge", "حافة مائلة"], (p) => { const [w, h] = square(p, 0.5); person(p.shape("teeth", 0.09, 0.5, 0.18, 1, p.main).logo(0.6, 0.12, 0.26).photo(0.35, 0.23, w, h), 0.74, p.ink, p.main, 0.6); }], ["dark", ["Dark", "داكنة"], (p) => { const [w, h] = square(p, 0.56); person(p.box(0.04, 0.025, 0.92, 0.95, p.second, { hollow: true, fixed: true }).logo(0.5, 0.12, 0.26, p.second, p.main).photo(0.22, 0.22, w, h, 0, { mask: "round" }), 0.75, WHITE, p.second); return p.main; }],
    ["hill", ["Colour hill", "تل ملون"], (p) => { p.shape("half", 0.5, 0.17, 1.3, 0.36, p.main, { turn: 180 }).name(0.5, 0.07, 30, WHITE, { max: 0.8 }).round(0.5, 0.37, 0.66, WHITE).photo(0.5 - 0.29, 0.37 - 0.29 * (p.W / p.H), 0.58, 0.58 * (p.W / p.H), 0, { mask: "circle" }); person(p, 0.68, p.ink, p.main); p.box(0, 0.95, 1, 0.05, p.second); }], ["visitor", ["Visitor", "زائر"], (p) => { p.box(0, 0, 1, 0.18, p.main).name(0.5, 0.09, 34, WHITE, { max: 0.84 }).logo(0.5, 0.36, 0.5).text(say("VISITOR", "زائر"), 0.5, 0.62, 78, p.main, { bold: true, max: 0.9 }).text("001", 0.5, 0.76, 54, p.ink, { bold: true }).box(0, 0.9, 1, 0.1, p.second); }],
  ].forEach(([key, name, draw]) => made.id.push([key, name, (P) => { const p = P(); const paper = draw(p); return [p.side(paper), idBack(P)]; }]));
  const third = 1 / 3;
  [["qatari", ["Slanted edge", "حافة مائلة"], "teeth"], ["photos", ["Large photos", "صور كبيرة"], "photo"], ["stars", ["Arabic stars", "نجوم عربية"], "eight"]].forEach(([key, name, kind]) => made.folded.push([key, name, (P) => {
    const p = P();
    const x = third * 2.5;
    if (kind === "teeth") p.box(third * 2, 0, third * 0.12, 1, p.main).shape("teeth", third * 2.2, 0.5, third * 0.18, 1, p.main);
    if (kind === "photo") p.photo(third * 2, 0, third, 0.5).photo(third, 0.5, third, 0.5, 1).box(third * 2, 0.5, third, 0.5, p.main);
    if (kind === "eight") p.box(third * 2, 0, third, 1, p.main).shape("eight", x, 0.3, 0.72, 0, p.second, { square: true });
    const pale = kind !== "teeth";
    const at = kind === "teeth" ? x + 0.04 : x;
    p.logo(at, kind === "photo" ? 0.5 : 0.3, kind === "photo" ? 0.24 : kind === "teeth" ? 0.26 : 0.38, ...(pale ? [WHITE, p.main] : [p.main, p.second])).name(at, 0.7, 34, pale ? WHITE : p.main, { max: 0.24 }).line(at, 0.79, 17, pale ? p.second : p.ink, { max: 0.24 });
    p.text(say("Contact us", "تواصل معنا"), third * 1.5, 0.16, 26, p.main, { bold: true, max: 0.28 }).phone(third * 1.5, 0.27, 22, p.ink, { bold: true, max: 0.28 }).more(third * 1.5, 0.36, 15, p.ink, { max: 0.29 });
    p.text(say("About us", "من نحن"), third * 0.5, 0.16, 26, p.main, { bold: true, max: 0.28 }).text(say("Write a few lines here\nabout your work,\nyour team and\nwhat you do best.", "اكتب هنا بضعة أسطر\nعن عملك وفريقك\nوأفضل ما تقدمه."), third * 0.5, 0.42, 18, p.ink, { max: 0.28, gap: 1.7 });
    const q = P();
    [0, 1, 2].forEach((i) => { const mid = third * (i + 0.5); q.photo(third * i + 0.02, 0.05, third - 0.04, 0.34, i).text(say(["First service", "Second service", "Third service"][i], ["الخدمة الأولى", "الخدمة الثانية", "الخدمة الثالثة"][i]), mid, 0.48, 25, q.main, { bold: true, max: 0.28 }).text(say("• First point\n• Second point\n• Third point\n• Fourth point", "• النقطة الأولى\n• النقطة الثانية\n• النقطة الثالثة\n• النقطة الرابعة"), mid, 0.7, 18, q.ink, { max: 0.28, gap: 1.8 }); });
    return [p.side(), q.box(0, 0.95, 1, 0.05, q.main).side()];
  }]));
};
