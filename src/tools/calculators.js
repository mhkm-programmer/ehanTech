// Every calculator on the site. Texts are [english, arabic] pairs.
//
// fields: what the visitor fills in. `v` is the starting value; `options`
//         makes a drop-down.
// run:    gets the numbers and returns { rows, qty, unit }. The first row is
//         the main answer. `qty` and `unit` are what a price applies to.
//
// Coverage figures are usual trade values for a first estimate. Change them
// here if your suppliers' products differ.

const M = ["m", "م"];
const CM = ["cm", "سم"];
const M2 = ["m²", "م²"];
const PCS = ["pcs", "قطعة"];
const KG = ["kg", "كجم"];
const DAYS = ["days", "أيام"];
const HOURS = ["hours", "ساعة"];

const length = { k: "l", label: ["Length", "الطول"], unit: M, v: 5 };
const width = { k: "w", label: ["Width", "العرض"], unit: M, v: 4 };
const height = { k: "h", label: ["Height", "الارتفاع"], unit: M, v: 3 };
const count = (label, v = 1) => ({ k: "n", label, unit: PCS, v, whole: true });
const waste = (v = 10) => ({ k: "waste", label: ["Extra for cutting", "زيادة للقص"], unit: ["%", "%"], v, zero: true });
const openings = { k: "open", label: ["Doors and windows", "الأبواب والنوافذ"], unit: M2, v: 4, zero: true };

const row = (label, value, unit, digits = 0) => ({ label, value, unit, digits });
const up = (n) => Math.ceil(n - 1e-9);
const extra = (p) => 1 + p / 100;

export const calculators = {
  paint: {
    title: ["Paint calculator", "حاسبة الدهان"],
    fields: [
      length, width, height, openings,
      { k: "coats", label: ["Coats", "عدد الطبقات"], unit: ["coats", "طبقة"], v: 2, whole: true },
      { k: "cover", label: ["Coverage per litre", "تغطية اللتر"], unit: M2, v: 10 },
    ],
    run: ({ l, w, h, open, coats, cover }) => {
      const area = Math.max(2 * (l + w) * h - open, 0);
      const litres = (area * coats) / cover;
      return {
        rows: [
          row(["Paint needed", "كمية الدهان"], litres, ["litres", "لتر"], 1),
          row(["Wall area", "مساحة الجدران"], area, M2, 1),
          row(["18 litre drums", "براميل سعة 18 لتراً"], up(litres / 18), PCS),
        ],
        qty: area, unit: M2,
      };
    },
  },

  floor: {
    title: ["Flooring calculator", "حاسبة الأرضيات"],
    fields: [
      length, width, waste(),
      { k: "box", label: ["One box covers", "الصندوق يغطي"], unit: M2, v: 2.2 },
    ],
    run: ({ l, w, waste: p, box }) => {
      const area = l * w;
      return {
        rows: [
          row(["Boxes to order", "عدد الصناديق"], up((area * extra(p)) / box), ["boxes", "صندوق"]),
          row(["Floor area", "مساحة الأرضية"], area, M2, 1),
          row(["Material with extra", "المواد مع الزيادة"], area * extra(p), M2, 1),
          row(["Skirting", "النعلات"], 2 * (l + w), M, 1),
        ],
        qty: area * extra(p), unit: M2,
      };
    },
  },

  carpet: {
    title: ["Carpet and grass calculator", "حاسبة السجاد والعشب"],
    fields: [length, width, { k: "roll", label: ["Roll width", "عرض اللفة"], unit: M, v: 4 }],
    run: ({ l, w, roll }) => {
      // Lay the strips along whichever side wastes less.
      const options = [[l, w], [w, l]].map(([along, across]) => ({ strips: up(across / roll), metres: up(across / roll) * along }));
      const best = options.sort((a, b) => a.metres - b.metres)[0];
      return {
        rows: [
          row(["Length to cut from the roll", "الطول المطلوب من اللفة"], best.metres, M, 1),
          row(["Strips", "عدد الشرائح"], best.strips, PCS),
          row(["Floor area", "مساحة الأرضية"], l * w, M2, 1),
          row(["Carpet area", "مساحة السجاد"], best.metres * roll, M2, 1),
        ],
        qty: best.metres * roll, unit: M2,
      };
    },
  },

  tile: {
    title: ["Tile and marble calculator", "حاسبة البلاط والرخام"],
    fields: [
      length, width,
      { k: "tl", label: ["Tile length", "طول البلاطة"], unit: CM, v: 60 },
      { k: "tw", label: ["Tile width", "عرض البلاطة"], unit: CM, v: 60 },
      waste(),
    ],
    run: ({ l, w, tl, tw, waste: p }) => {
      const area = l * w;
      return {
        rows: [
          row(["Tiles to order", "عدد البلاط"], up((area * extra(p)) / ((tl * tw) / 10000)), ["tiles", "بلاطة"]),
          row(["Area", "المساحة"], area, M2, 1),
          row(["Adhesive, about 5 kg per m²", "لاصق، نحو 5 كجم لكل م²"], area * 5, KG),
        ],
        qty: area * extra(p), unit: M2,
      };
    },
  },

  wallpaper: {
    title: ["Wallpaper calculator", "حاسبة ورق الجدران"],
    fields: [
      { k: "l", label: ["Total wall length", "مجموع طول الجدران"], unit: M, v: 5 }, height,
      { k: "rw", label: ["Roll width", "عرض اللفة"], unit: CM, v: 53 },
      { k: "rl", label: ["Roll length", "طول اللفة"], unit: M, v: 10 },
      { k: "rep", label: ["Pattern repeat", "تكرار النقشة"], unit: CM, v: 0, zero: true },
    ],
    run: ({ l, h, rw, rl, rep }) => {
      const strips = up(l / (rw / 100));
      const drop = rep ? up(((h + 0.1) * 100) / rep) * (rep / 100) : h + 0.1;
      const perRoll = Math.floor(rl / drop + 1e-9);
      const rolls = perRoll ? up(strips / perRoll) : up((strips * drop) / rl);
      return {
        rows: [
          row(["Rolls to order", "عدد اللفات"], rolls, ["rolls", "لفة"]),
          row(["Wall area", "مساحة الجدران"], l * h, M2, 1),
          row(["Strips", "عدد الشرائح"], strips, PCS),
        ],
        qty: rolls, unit: ["roll", "لفة"],
      };
    },
  },

  curtain: {
    title: ["Curtain fabric calculator", "حاسبة قماش الستائر"],
    fields: [
      { k: "w", label: ["Track width", "عرض السكة"], unit: CM, v: 240 },
      { k: "h", label: ["Finished height", "الارتفاع النهائي"], unit: CM, v: 270 },
      {
        k: "full", label: ["Fullness", "كثافة الطيات"], v: 2.5,
        options: [
          [2, ["Light, 2 times", "خفيفة، مرتان"]],
          [2.5, ["Standard, 2.5 times", "قياسية، 2.5 مرة"]],
          [3, ["Rich, 3 times", "غنية، 3 مرات"]],
        ],
      },
      { k: "roll", label: ["Fabric width", "عرض القماش"], unit: CM, v: 280 },
      count(["Windows", "عدد النوافذ"]),
    ],
    run: ({ w, h, full, roll, n }) => {
      // Wide fabric runs sideways when the curtain height fits its width.
      const drop = h + 30;
      const sideways = drop <= roll;
      const metres = sideways ? (w * full + 20) / 100 : (up((w * full) / roll) * drop) / 100;
      return {
        rows: [
          row(["Fabric needed", "كمية القماش"], metres * n, M, 1),
          row(["Track", "السكة"], (w * n) / 100, M, 1),
          row(["Fabric for one window", "قماش النافذة الواحدة"], metres, M, 1),
        ],
        qty: metres * n, unit: M,
      };
    },
  },

  blind: {
    title: ["Blinds calculator", "حاسبة البلايند"],
    fields: [
      { k: "w", label: ["Window width", "عرض النافذة"], unit: CM, v: 150 },
      { k: "h", label: ["Window height", "ارتفاع النافذة"], unit: CM, v: 160 },
      { k: "over", label: ["Overlap on each side", "التداخل من كل جهة"], unit: CM, v: 10, zero: true },
      count(["Windows", "عدد النوافذ"], 2),
    ],
    run: ({ w, h, over, n }) => {
      const area = ((w + 2 * over) * (h + 2 * over)) / 10000;
      return {
        rows: [
          row(["Total blind area", "مجموع مساحة البلايند"], area * n, M2, 2),
          row(["Blind width", "عرض البلايند"], w + 2 * over, CM),
          row(["Blind height", "ارتفاع البلايند"], h + 2 * over, CM),
        ],
        qty: area * n, unit: M2,
      };
    },
  },

  ceiling: {
    title: ["Gypsum and false ceiling calculator", "حاسبة الأسقف الجبسية والمستعارة"],
    fields: [length, width, waste()],
    run: ({ l, w, waste: p }) => {
      const area = l * w;
      return {
        rows: [
          row(["Gypsum boards, 120 x 240 cm", "ألواح جبس 120 × 240 سم"], up((area * extra(p)) / 2.88), ["boards", "لوح"]),
          row(["Ceiling area", "مساحة السقف"], area, M2, 1),
          row(["Main and cross channels", "القنوات الرئيسية والفرعية"], area * 3.2, M),
          row(["Wall angle", "زاوية الجدار"], 2 * (l + w), M, 1),
          row(["Or 60 x 60 cm tiles", "أو بلاطات 60 × 60 سم"], up((area * extra(p)) / 0.36), ["tiles", "بلاطة"]),
        ],
        qty: area, unit: M2,
      };
    },
  },

  partition: {
    title: ["Gypsum partition calculator", "حاسبة القواطع الجبسية"],
    fields: [length, height, waste()],
    run: ({ l, h, waste: p }) => {
      const area = l * h;
      return {
        rows: [
          row(["Gypsum boards, both sides", "ألواح الجبس للوجهين"], up((area * 2 * extra(p)) / 2.88), ["boards", "لوح"]),
          row(["Partition area", "مساحة القاطع"], area, M2, 1),
          row(["Upright studs, every 60 cm", "قوائم رأسية كل 60 سم"], up(l / 0.6) + 1, PCS),
          row(["Floor and ceiling track", "مجرى الأرضية والسقف"], l * 2, M, 1),
          row(["Insulation", "العزل"], area, M2, 1),
        ],
        qty: area, unit: M2,
      };
    },
  },

  panel: {
    title: ["Wall panel calculator", "حاسبة ألواح الجدران"],
    fields: [
      { k: "l", label: ["Wall length", "طول الجدار"], unit: M, v: 4 }, height,
      { k: "pw", label: ["Panel width", "عرض اللوح"], unit: CM, v: 16 },
      { k: "ph", label: ["Panel length", "طول اللوح"], unit: CM, v: 290 },
    ],
    run: ({ l, h, pw, ph }) => {
      const across = up((l * 100) / pw);
      const perPanel = Math.floor(ph / (h * 100) + 1e-9);
      const panels = perPanel ? up(across / perPanel) : up((across * h * 100) / ph);
      return {
        rows: [
          row(["Panels to order", "عدد الألواح"], panels, ["panels", "لوح"]),
          row(["Wall area", "مساحة الجدار"], l * h, M2, 1),
          row(["Panels side by side", "ألواح متجاورة"], across, PCS),
        ],
        qty: l * h, unit: M2,
      };
    },
  },

  glass: {
    title: ["Glass and aluminium calculator", "حاسبة الزجاج والألمنيوم"],
    fields: [
      { k: "w", label: ["Width", "العرض"], unit: CM, v: 200 },
      { k: "h", label: ["Height", "الارتفاع"], unit: CM, v: 220 },
      {
        k: "mm", label: ["Glass thickness", "سماكة الزجاج"], v: 10,
        options: [6, 8, 10, 12].map((n) => [n, [`${n} mm`, `${n} مم`]]),
      },
      count(["Quantity", "الكمية"]),
    ],
    run: ({ w, h, mm, n }) => {
      const area = (w * h) / 10000;
      return {
        rows: [
          row(["Glass area", "مساحة الزجاج"], area * n, M2, 2),
          row(["Frame length", "طول الإطار"], (2 * (w + h) * n) / 100, M, 1),
          row(["Glass weight", "وزن الزجاج"], area * n * mm * 2.5, KG),
        ],
        qty: area * n, unit: M2,
      };
    },
  },

  bars: {
    title: ["Gate and railing calculator", "حاسبة البوابات والدرابزين"],
    fields: [
      { k: "w", label: ["Total length", "الطول الكلي"], unit: CM, v: 400 },
      { k: "h", label: ["Height", "الارتفاع"], unit: CM, v: 110 },
      { k: "bar", label: ["Bar width", "عرض القضيب"], unit: CM, v: 2 },
      { k: "gap", label: ["Largest gap", "أكبر مسافة"], unit: CM, v: 10 },
    ],
    run: ({ w, h, bar, gap }) => {
      const bars = Math.max(up((w - gap) / (bar + gap)), 0);
      return {
        rows: [
          row(["Upright bars", "القضبان الرأسية"], bars, PCS),
          row(["Actual gap", "المسافة الفعلية"], (w - bars * bar) / (bars + 1), CM, 1),
          row(["Steel length with two rails", "طول الحديد مع عارضتين"], (bars * h + 2 * w) / 100, M, 1),
          row(["Area", "المساحة"], (w * h) / 10000, M2, 1),
        ],
        qty: w / 100, unit: M,
      };
    },
  },

  shade: {
    title: ["Parking shade and pergola calculator", "حاسبة المظلات والبرجولات"],
    fields: [{ ...length, v: 10 }, { ...width, v: 5.5 }, { k: "span", label: ["Distance between posts", "المسافة بين الأعمدة"], unit: M, v: 5 }],
    run: ({ l, w, span }) => ({
      rows: [
        row(["Cars covered", "عدد السيارات"], Math.floor(l / 2.6) * Math.floor(w / 5), ["cars", "سيارة"]),
        row(["Covered area", "المساحة المغطاة"], l * w, M2, 1),
        row(["Fabric with 10% extra", "القماش مع زيادة 10%"], l * w * 1.1, M2, 1),
        row(["Posts on one side", "أعمدة الجهة الواحدة"], up(l / span) + 1, PCS),
      ],
      qty: l * w, unit: M2,
    }),
  },

  guests: {
    title: ["Tent and event space calculator", "حاسبة مساحة الخيام والفعاليات"],
    fields: [
      { k: "n", label: ["Guests", "عدد الضيوف"], unit: ["people", "شخص"], v: 150, whole: true },
      {
        k: "per", label: ["Seating", "نوع الجلوس"], v: 1.5,
        options: [
          [0.8, ["Standing", "وقوفاً"]],
          [1, ["Rows of chairs", "صفوف كراسي"]],
          [1.5, ["Round tables", "طاولات دائرية"]],
          [2, ["Majlis seating", "جلسات مجلس"]],
        ],
      },
      { k: "stage", label: ["Stage and buffet", "المسرح والبوفيه"], unit: M2, v: 40, zero: true },
    ],
    run: ({ n, per, stage }) => {
      const area = n * per + stage;
      return {
        rows: [
          row(["Space needed", "المساحة المطلوبة"], area, M2),
          row(["For example, 10 m wide and", "مثلاً بعرض 10 م وطول"], up(area / 10), M),
          row(["Tables of ten", "طاولات لعشرة أشخاص"], up(n / 10), PCS),
        ],
        qty: area, unit: M2,
      };
    },
  },

  waterproof: {
    title: ["Waterproofing calculator", "حاسبة العزل المائي"],
    fields: [
      length, width,
      { k: "up", label: ["Height up the walls", "الارتفاع على الجدران"], unit: CM, v: 30, zero: true },
      { k: "coats", label: ["Coats", "عدد الطبقات"], unit: ["coats", "طبقة"], v: 2, whole: true },
    ],
    run: ({ l, w, up: turn, coats }) => {
      const area = l * w + (2 * (l + w) * turn) / 100;
      return {
        rows: [
          row(["Area to seal", "مساحة العزل"], area, M2, 1),
          row(["Coating, about 1 kg per m² each coat", "مادة العزل، نحو 1 كجم لكل م² للطبقة"], area * coats, KG),
          row(["Corner tape", "شريط الزوايا"], 2 * (l + w), M, 1),
        ],
        qty: area, unit: M2,
      };
    },
  },

  concrete: {
    title: ["Concrete and block calculator", "حاسبة الخرسانة والطابوق"],
    fields: [
      length, width,
      { k: "t", label: ["Slab thickness", "سماكة البلاطة"], unit: CM, v: 15 },
      { k: "wall", label: ["Block wall area", "مساحة جدار الطابوق"], unit: M2, v: 30, zero: true },
    ],
    run: ({ l, w, t: thick, wall }) => {
      const volume = (l * w * thick) / 100;
      return {
        rows: [
          row(["Concrete with 5% extra", "الخرسانة مع زيادة 5%"], volume * 1.05, ["m³", "م³"], 2),
          row(["Slab area", "مساحة البلاطة"], l * w, M2, 1),
          row(["Blocks, 40 x 20 cm", "طابوق 40 × 20 سم"], up(wall * 12.5 * 1.05), PCS),
        ],
        qty: volume * 1.05, unit: ["m³", "م³"],
      };
    },
  },

  ac: {
    title: ["AC size calculator", "حاسبة حجم المكيف"],
    fields: [
      length, width, height,
      {
        k: "sun", label: ["Sun on the room", "تعرض الغرفة للشمس"], v: 1,
        options: [
          [0.9, ["Shaded", "مظللة"]],
          [1, ["Normal", "عادية"]],
          [1.15, ["Strong sun or top floor", "شمس قوية أو طابق أخير"]],
        ],
      },
      { k: "n", label: ["People", "عدد الأشخاص"], unit: ["people", "شخص"], v: 2, whole: true },
    ],
    run: ({ l, w, h, sun, n }) => {
      const btu = l * w * 700 * (h / 2.8) * sun + Math.max(n - 2, 0) * 600;
      return {
        rows: [
          row(["Cooling needed", "قدرة التبريد المطلوبة"], btu / 12000, ["tons", "طن"], 1),
          row(["Same in BTU per hour", "بالوحدة الحرارية في الساعة"], Math.round(btu / 100) * 100, ["BTU/h", "BTU/h"]),
          row(["Room area", "مساحة الغرفة"], l * w, M2, 1),
        ],
        qty: 1, unit: ["unit", "وحدة"],
      };
    },
  },

  electric: {
    title: ["Electrical load calculator", "حاسبة الحمل الكهربائي"],
    fields: [
      { k: "ac", label: ["AC units", "وحدات التكييف"], unit: PCS, v: 3, whole: true, zero: true },
      { k: "heat", label: ["Water heaters", "سخانات المياه"], unit: PCS, v: 2, whole: true, zero: true },
      { k: "lamp", label: ["Lights", "نقاط الإضاءة"], unit: PCS, v: 30, whole: true, zero: true },
      { k: "sock", label: ["Sockets", "المقابس"], unit: PCS, v: 20, whole: true, zero: true },
    ],
    run: ({ ac, heat, lamp, sock }) => {
      const kw = ac * 2 + heat * 1.5 + lamp * 0.012 + sock * 0.2;
      return {
        rows: [
          row(["Connected load, approximate", "الحمل الكهربائي التقريبي"], kw, ["kW", "كيلوواط"], 1),
          row(["Current at 240 V", "التيار عند 240 فولت"], (kw * 1000) / 240, ["A", "أمبير"]),
          row(["Points to wire", "النقاط المطلوب تمديدها"], ac + heat + lamp + sock, PCS),
        ],
        qty: ac + heat + lamp + sock, unit: ["point", "نقطة"],
      };
    },
  },

  lighting: {
    title: ["Lighting calculator", "حاسبة الإضاءة"],
    fields: [
      length, width,
      {
        k: "lux", label: ["Room", "الغرفة"], v: 200,
        options: [
          [150, ["Bedroom or corridor", "غرفة نوم أو ممر"]],
          [200, ["Living room or majlis", "غرفة معيشة أو مجلس"]],
          [300, ["Kitchen or bathroom", "مطبخ أو حمام"]],
          [500, ["Office or shop", "مكتب أو متجر"]],
        ],
      },
      { k: "watt", label: ["LED spotlight", "سبوت LED"], unit: ["W", "واط"], v: 9 },
    ],
    run: ({ l, w, lux, watt }) => {
      const lumens = (l * w * lux) / 0.7; // some light is lost to walls and dust
      const n = up(lumens / (watt * 90));
      return {
        rows: [
          row(["Spotlights needed", "عدد السبوتات المطلوبة"], n, PCS),
          row(["Light needed", "كمية الإضاءة"], lumens, ["lumens", "لومن"]),
          row(["Power when all are on", "الاستهلاك عند تشغيلها كلها"], n * watt, ["W", "واط"]),
        ],
        qty: n, unit: ["point", "نقطة"],
      };
    },
  },

  stairs: {
    title: ["Stairs calculator", "حاسبة الدرج"],
    fields: [
      { k: "h", label: ["Floor to floor height", "الارتفاع بين الطابقين"], unit: CM, v: 320 },
      { k: "rise", label: ["Step height you prefer", "ارتفاع الدرجة المفضل"], unit: CM, v: 17 },
      { k: "go", label: ["Step depth", "عمق الدرجة"], unit: CM, v: 28 },
      { k: "w", label: ["Stair width", "عرض الدرج"], unit: CM, v: 110 },
    ],
    run: ({ h, rise, go, w }) => {
      const n = Math.max(Math.round(h / rise), 1);
      const long = (n - 1) * go;
      return {
        rows: [
          row(["Steps", "عدد الدرجات"], n, PCS),
          row(["Height of each step", "ارتفاع كل درجة"], h / n, CM, 1),
          row(["Floor length of a straight stair", "طول الدرج المستقيم على الأرض"], long / 100, M, 2),
          row(["Handrail for one side", "طول الدرابزين لجانب واحد"], Math.hypot(h, long) / 100, M, 1),
          row(["Covering for the steps", "تكسية الدرجات"], ((h + long) * w) / 10000, M2, 1),
        ],
        qty: n, unit: ["step", "درجة"],
      };
    },
  },

  water: {
    title: ["Water tank calculator", "حاسبة خزان المياه"],
    fields: [
      { k: "n", label: ["People", "عدد الأشخاص"], unit: ["people", "شخص"], v: 6, whole: true },
      { k: "use", label: ["Use per person each day", "استهلاك الشخص يومياً"], unit: ["litres", "لتر"], v: 250 },
      { k: "d", label: ["Days of storage", "أيام التخزين"], unit: DAYS, v: 2 },
    ],
    run: ({ n, use, d }) => ({
      rows: [
        row(["Tank size", "حجم الخزان"], n * use * d, ["litres", "لتر"]),
        row(["Same in cubic metres", "بالمتر المكعب"], (n * use * d) / 1000, ["m³", "م³"], 1),
        row(["Daily use", "الاستهلاك اليومي"], n * use, ["litres", "لتر"]),
      ],
      qty: 1, unit: ["tank", "خزان"],
    }),
  },

  cleaning: {
    title: ["Cleaning time calculator", "حاسبة وقت التنظيف"],
    fields: [
      { k: "a", label: ["Area to clean", "مساحة التنظيف"], unit: M2, v: 200 },
      {
        k: "rate", label: ["Type of cleaning", "نوع التنظيف"], v: 40,
        options: [
          [60, ["Office, regular", "مكتب، دوري"]],
          [40, ["Home, regular", "منزل، دوري"]],
          [15, ["Deep cleaning", "تنظيف عميق"]],
          [10, ["After construction", "بعد البناء"]],
        ],
      },
      { k: "n", label: ["Cleaners", "عدد العمال"], unit: ["people", "شخص"], v: 2, whole: true },
      { k: "visits", label: ["Visits each month", "الزيارات شهرياً"], unit: ["visits", "زيارة"], v: 4, whole: true },
    ],
    run: ({ a, rate, n, visits }) => ({
      rows: [
        row(["Time for each visit", "مدة الزيارة"], a / rate / n, HOURS, 1),
        row(["Work hours for each visit", "ساعات العمل للزيارة"], a / rate, HOURS, 1),
        row(["Work hours each month", "ساعات العمل شهرياً"], (a / rate) * visits, HOURS, 1),
      ],
      qty: (a / rate) * visits, unit: ["hour", "ساعة"],
    }),
  },

  manpower: {
    title: ["Team and time calculator", "حاسبة الفريق والوقت"],
    fields: [
      { k: "n", label: ["Workers", "عدد العمال"], unit: ["people", "شخص"], v: 10, whole: true },
      { k: "h", label: ["Hours each day", "الساعات يومياً"], unit: HOURS, v: 8 },
      { k: "d", label: ["Working days", "أيام العمل"], unit: DAYS, v: 26, whole: true },
    ],
    run: ({ n, h, d }) => ({
      rows: [
        row(["Total work hours", "مجموع ساعات العمل"], n * h * d, HOURS),
        row(["Worker days", "أيام العمل الكلية"], n * d, DAYS),
        row(["Finish in half the time with", "للإنجاز في نصف المدة تحتاج"], n * 2, ["people", "شخص"]),
      ],
      qty: n * h * d, unit: ["hour", "ساعة"],
    }),
  },

  fit: {
    title: ["Will it fit? Furniture calculator", "هل يناسب المساحة؟ حاسبة الأثاث"],
    fields: [
      { k: "l", label: ["Room length", "طول الغرفة"], unit: CM, v: 500 },
      { k: "w", label: ["Room width", "عرض الغرفة"], unit: CM, v: 400 },
      { k: "il", label: ["Furniture width", "عرض القطعة"], unit: CM, v: 240 },
      { k: "iw", label: ["Furniture depth", "عمق القطعة"], unit: CM, v: 90 },
      count(["Pieces", "عدد القطع"]),
    ],
    run: ({ l, w, il, iw, n }) => {
      const walk = Math.max(w, l) === l ? w - iw : l - iw;
      const fits = (il <= l && iw <= w) || (il <= w && iw <= l);
      return {
        rows: [
          row(["Pieces along the longest wall", "القطع على أطول جدار"], fits ? Math.floor(Math.max(l, w) / il) : 0, PCS),
          row(["Free depth in front", "العمق المتبقي أمامها"], Math.max(walk, 0), CM),
          row(["Floor used", "المساحة المستخدمة"], Math.min(((il * iw * n) / (l * w)) * 100, 100), ["%", "%"]),
        ],
        note: !fits
          ? ["This piece is larger than the room.", "هذه القطعة أكبر من الغرفة."]
          : walk < 90
            ? ["Tight. Leave at least 90 cm to walk past.", "المساحة ضيقة. اترك 90 سم على الأقل للمرور."]
            : ["It fits, with room to walk past.", "مناسبة مع مساحة كافية للمرور."],
        qty: n, unit: ["piece", "قطعة"],
      };
    },
  },

  print: {
    title: ["Printing calculator", "حاسبة الطباعة"],
    fields: [
      { k: "w", label: ["Width", "العرض"], unit: CM, v: 200 },
      { k: "h", label: ["Height", "الارتفاع"], unit: CM, v: 100 },
      count(["Quantity", "الكمية"], 2),
    ],
    run: ({ w, h, n }) => ({
      rows: [
        row(["Printed area", "المساحة المطبوعة"], (w * h * n) / 10000, M2, 2),
        row(["Artwork width at 150 dpi", "عرض التصميم بدقة 150"], Math.round((w / 2.54) * 150), ["px", "بكسل"]),
        row(["Artwork height at 150 dpi", "ارتفاع التصميم بدقة 150"], Math.round((h / 2.54) * 150), ["px", "بكسل"]),
      ],
      qty: (w * h * n) / 10000, unit: M2,
    }),
  },

  order: {
    title: ["Order calculator", "حاسبة الطلب"],
    fields: [
      count(["Quantity", "الكمية"], 2),
      { k: "off", label: ["Discount", "الخصم"], unit: ["%", "%"], v: 0, zero: true },
    ],
    run: ({ n, off }) => ({
      rows: [
        row(["Items", "عدد القطع"], n, PCS),
        row(["You pay for", "الكمية بعد الخصم"], n * Math.max(1 - off / 100, 0), PCS, 2),
      ],
      qty: n * Math.max(1 - off / 100, 0), unit: ["item", "قطعة"],
    }),
  },

  ads: {
    title: ["Advertising budget calculator", "حاسبة ميزانية الإعلانات"],
    noPrice: true,
    fields: [
      { k: "b", label: ["Monthly budget", "الميزانية الشهرية"], unit: ["QAR", "ر.ق"], v: 3000 },
      { k: "cpc", label: ["Cost of one click", "تكلفة النقرة"], unit: ["QAR", "ر.ق"], v: 2 },
      { k: "cr", label: ["Visitors who contact you", "نسبة الزوار الذين يتواصلون"], unit: ["%", "%"], v: 3 },
    ],
    run: ({ b, cpc, cr }) => {
      const clicks = b / cpc;
      const leads = (clicks * cr) / 100;
      return {
        rows: [
          row(["Enquiries each month", "الاستفسارات شهرياً"], leads, ["enquiries", "استفسار"]),
          row(["Website visits", "زيارات الموقع"], clicks, ["visits", "زيارة"]),
          row(["Cost of one enquiry", "تكلفة الاستفسار"], b / leads, ["QAR", "ر.ق"], 1),
        ],
      };
    },
  },
};

/** Numbers with thousands separators; digits are Latin in both languages. */
export const format = (n, digits = 0) =>
  Number.isFinite(n) ? n.toLocaleString("en", { maximumFractionDigits: digits }) : "0";
