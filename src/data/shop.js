// What customers can order from each shop page, and the questions asked for each item.
// The order is sent to us on WhatsApp; nothing is paid on the site.
//
// An item is { id, label, fields, custom, shape, unit }:
//   fields  questions, each { key, label, options } (no options: the customer types the answer)
//   custom  true when the customer can add a name and a logo or photo to it
//   shape   how the live preview draws it: case, mug, bottle, watch, wallet, glasses,
//           belt, laptop, usb, tshirt, card, paper, bag, frame, box, slip (default), and the
//           printed ones in tools/printPreview.js
// Prices: put them in src/data/rates.js as "shop:<id>": [price, "pc"]. An item without
// one says "Price on WhatsApp".

import { furniturePages } from "./furniturePages.js";
const f = (key, label, options) => ({ key, label, options });
// Each option is [key, [English, Arabic]]. A plain word is the same in both.
const list = (...words) => words.map((w) => (Array.isArray(w) ? [w[0], w] : [w, [w, w]]));

const colour = f("colour", ["Colour", "اللون"]);
const phoneModel = f("model", ["Phone model", "موديل الهاتف"]);
const brand = (...names) => f("brand", ["Brand", "الماركة"], list(...names, ["Other", "أخرى"]));
const condition = f("condition", ["Condition", "الحالة"], list(["New", "جديد"], ["Used, good condition", "مستعمل بحالة جيدة"]));
const caseType = f("type", ["Cover type", "نوع الغطاء"], list(["Silicone", "سيليكون"], ["Hard case", "غطاء صلب"], ["Leather", "جلد"], ["Flip wallet", "محفظة قلاب"], ["Clear", "شفاف"]));
const size = (...sizes) => f("size", ["Size", "المقاس"], list(...sizes));
const sides = f("sides", ["Printed sides", "جهات الطباعة"], list(["One side", "وجه واحد"], ["Both sides", "وجهان"]));
const paper = f("paper", ["Paper", "الورق"], list(["Matt", "مطفي"], ["Gloss", "لامع"], ["Premium thick", "سميك فاخر"]));
const material = f("material", ["Material", "الخامة"], list(["MDF", "MDF"], ["Melamine", "ميلامين"], ["Plywood", "خشب أبلكاش"], ["Solid wood", "خشب طبيعي"], ["Aluminium", "ألمنيوم"]));
const finish = f("finish", ["Colour and finish", "اللون والتشطيب"], list(["White gloss", "أبيض لامع"], ["White matt", "أبيض مطفي"], ["Wood grain", "خشبي"], ["Grey", "رمادي"], ["Black", "أسود"], ["Beige", "بيج"], ["Other, I will tell you", "غير ذلك، سأخبركم"]));
const engraving = f("engrave", ["Engraving", "الحفر"], list(["No engraving", "بدون حفر"], ["Name or initials", "اسم أو أحرف"], ["Logo", "شعار"]));

// An item without a shape of its own is previewed as a job slip with its photos.
const item = (id, label, fields = [], more = {}) => ({ id, label, fields, shape: "slip", ...more });

// Computer accessories that can carry a name or logo.
const printed = { usb: "usb", bag: "bag", headset: "box", drive: "wallet" };

export const shops = {
  mobile: [
    {
      label: ["Mobile phones", "الهواتف"],
      items: [
        item("phone", ["Mobile phone", "هاتف جوال"], [brand("Apple", "Samsung", "Xiaomi", "Huawei", "Honor", "Oppo", "Vivo", "Nokia"), phoneModel, f("storage", ["Storage", "السعة"], list("64 GB", "128 GB", "256 GB", "512 GB", "1 TB")), colour, condition]),
      ],
    },
    {
      label: ["Covers and cases", "الأغطية والكفرات"],
      items: [
        item("case", ["Phone cover", "غطاء هاتف"], [phoneModel, caseType, colour], { custom: true, shape: "case" }),
        item("custom-case", ["Custom name or photo cover", "غطاء باسمك أو صورتك"], [phoneModel, caseType, colour], { custom: true, shape: "case" }),
      ],
    },
    {
      label: ["Accessories", "الإكسسوارات"],
      items: [
        item("charger", ["Charger or adapter", "شاحن أو محول"], [f("plug", ["Type", "النوع"], list("USB-C", "Lightning", "Wireless", "Car charger")), f("watts", ["Power", "القوة"], list("20 W", "25 W", "45 W", "65 W"))]),
        item("cable", ["USB or Type-C cable", "كيبل USB أو Type-C"], [f("plug", ["Ends", "الأطراف"], list("USB-C to USB-C", "USB-A to USB-C", "USB-C to Lightning", "USB-A to Lightning", "Micro USB")), f("length", ["Length", "الطول"], list("1 m", "2 m", "3 m"))]),
        item("earphones", ["Earphones or headphones", "سماعات"], [f("type", ["Type", "النوع"], list(["Wireless earbuds", "سماعات لاسلكية"], ["Wired earphones", "سماعات سلكية"], ["Over-ear headphones", "سماعات رأس"])), colour], { custom: true, shape: "box" }),
        item("speaker", ["Bluetooth speaker", "سماعة بلوتوث"], [colour], { custom: true, shape: "box" }),
        item("powerbank", ["Power bank", "باور بانك"], [f("capacity", ["Capacity", "السعة"], list("10,000 mAh", "20,000 mAh", "30,000 mAh"))], { custom: true, shape: "wallet" }),
        item("holder", ["Phone holder or stand", "حامل هاتف"], [f("type", ["For", "الاستخدام"], list(["Car", "السيارة"], ["Desk", "المكتب"], ["Bike", "الدراجة"]))]),
        item("screen", ["Screen protector", "حماية الشاشة"], [phoneModel, f("type", ["Type", "النوع"], list(["Clear glass", "زجاج شفاف"], ["Privacy glass", "زجاج خصوصية"], ["Matt", "مطفي"]))]),
        item("lens", ["Camera lens protector", "حماية الكاميرا"], [phoneModel]),
        item("smartwatch", ["Smart watch", "ساعة ذكية"], [brand("Apple", "Samsung", "Huawei", "Xiaomi"), colour], { custom: true, shape: "watch" }),
        item("ring", ["Phone ring or grip", "حلقة أو مسكة هاتف"], [colour], { custom: true, shape: "box" }),
      ],
    },
    {
      label: ["Personalised", "مخصص باسمك"],
      items: [
        item("popsocket", ["Personalised phone grip", "مسكة هاتف مخصصة"], [colour], { custom: true, shape: "box" }),
        item("airpods-case", ["Custom AirPods case", "غطاء AirPods مخصص"], [f("model", ["AirPods model", "موديل AirPods"], list("AirPods 2", "AirPods 3", "AirPods 4", "AirPods Pro")), colour], { custom: true, shape: "box" }),
        item("engraved-powerbank", ["Engraved power bank", "باور بانك محفور"], [colour], { custom: true, shape: "wallet" }),
        item("charging-stand", ["Custom charging stand", "قاعدة شحن مخصصة"], [colour], { custom: true, shape: "box" }),
        item("strap", ["Personalised phone strap", "حزام هاتف مخصص"], [colour], { custom: true, shape: "wallet" }),
      ],
    },
  ],

  computer: [
    {
      label: ["Computers and laptops", "الكمبيوترات واللابتوبات"],
      items: [
        ...[
          ["laptop", ["Laptop", "لابتوب"]],
          ["desktop", ["Desktop computer", "كمبيوتر مكتبي"]],
          ["gaming-pc", ["Gaming PC", "كمبيوتر ألعاب"]],
          ["all-in-one", ["All-in-one PC", "كمبيوتر متكامل"]],
          ["custom-pc", ["Custom PC build", "تجميع كمبيوتر حسب الطلب"]],
        ].map(([id, label]) =>
          item(id, label, [
            brand("HP", "Dell", "Lenovo", "Asus", "Acer", "Apple", "MSI"),
            f("cpu", ["Processor", "المعالج"], list("Intel Core i3", "Intel Core i5", "Intel Core i7", "Intel Core i9", "AMD Ryzen 5", "AMD Ryzen 7", "AMD Ryzen 9", "Apple M")),
            f("ram", ["Memory (RAM)", "الذاكرة"], list("8 GB", "16 GB", "32 GB", "64 GB")),
            f("storage", ["Storage", "التخزين"], list("256 GB SSD", "512 GB SSD", "1 TB SSD", "2 TB SSD")),
            f("use", ["Mainly for", "الاستخدام"], list(["Office and study", "المكتب والدراسة"], ["Design and video", "التصميم والفيديو"], ["Gaming", "الألعاب"], ["Business", "الأعمال"])),
            condition,
          ], id === "laptop" ? { custom: true, shape: "laptop" } : {}),
        ),
      ],
    },
    {
      label: ["Accessories and parts", "الإكسسوارات والقطع"],
      items: [
        ["keyboard", ["Keyboard and mouse", "كيبورد وماوس"]], ["monitor", ["Monitor", "شاشة"]], ["printer", ["Printer or scanner", "طابعة أو ماسح"]],
        ["headset", ["Headphones or speakers", "سماعات أو مكبرات"]], ["webcam", ["Webcam or microphone", "كاميرا ويب أو ميكروفون"]], ["usb", ["USB flash drive", "فلاش USB"]],
        ["drive", ["External hard drive or SSD", "هارد خارجي أو SSD"]], ["ram", ["RAM or internal storage", "رام أو تخزين داخلي"]], ["gpu", ["Graphics card", "كرت شاشة"]],
        ["board", ["Motherboard or processor", "لوحة أم أو معالج"]], ["battery", ["Laptop charger or battery", "شاحن أو بطارية لابتوب"]], ["cooling", ["Cooling fan or laptop stand", "مروحة تبريد أو حامل"]],
        ["router", ["Wi-Fi adapter or router", "راوتر أو محول واي فاي"]], ["hdmi", ["HDMI or VGA cable", "كيبل HDMI أو VGA"]], ["bag", ["Computer bag or backpack", "حقيبة لابتوب"]],
      ].map(([id, label]) => item(id, label, [f("model", ["Model or size you need", "الموديل أو المقاس المطلوب"])], printed[id] ? { custom: true, shape: printed[id] } : {})),
    },
  ],

  repair: [
    {
      label: ["Repairs", "الصيانة"],
      items: [
        ["screen-repair", ["Screen replacement", "تغيير الشاشة"]], ["battery-repair", ["Battery replacement", "تغيير البطارية"]], ["port", ["Charging port", "منفذ الشحن"]],
        ["water", ["Water damage", "تلف بسبب الماء"]], ["keyboard-repair", ["Keyboard replacement", "تغيير الكيبورد"]], ["board-repair", ["Motherboard repair", "إصلاح اللوحة الأم"]],
        ["windows", ["Windows installation", "تثبيت ويندوز"]], ["software", ["Software installation", "تثبيت البرامج"]], ["virus", ["Virus and malware removal", "إزالة الفيروسات"]],
        ["data", ["Data recovery", "استعادة البيانات"]], ["ssd", ["Hard drive or SSD replacement", "تغيير الهارد أو SSD"]], ["ram-upgrade", ["RAM upgrade", "ترقية الرام"]],
        ["cleaning", ["Cleaning and maintenance", "تنظيف وصيانة"]], ["hardware", ["Hardware troubleshooting", "فحص الأعطال"]], ["network", ["Network and internet setup", "إعداد الشبكة والإنترنت"]],
        ["printer-repair", ["Printer installation or repair", "تركيب أو صيانة طابعة"]], ["speed", ["Make it faster", "تحسين الأداء"]],
      ].map(([id, label]) =>
        item(id, label, [
          f("device", ["Device", "الجهاز"], list(["Mobile phone", "هاتف"], ["Laptop", "لابتوب"], ["Desktop", "كمبيوتر مكتبي"], ["Tablet", "تابلت"], ["Printer", "طابعة"])),
          f("model", ["Brand and model", "الماركة والموديل"]),
          f("problem", ["What is wrong?", "ما المشكلة؟"]),
        ]),
      ),
    },
  ],

  perfume: [
    {
      label: ["Perfume and attar", "العطور والعطور الزيتية"],
      items: [
        item("perfume", ["Perfume", "عطر"], [f("scent", ["Scent you like", "الرائحة المفضلة"]), size("50 ml", "100 ml", "200 ml")], { custom: true, shape: "bottle" }),
        item("attar", ["Attar (oil)", "عطر زيتي"], [f("scent", ["Scent you like", "الرائحة المفضلة"]), size("3 ml", "6 ml", "12 ml", "24 ml")], { custom: true, shape: "bottle" }),
        item("oud", ["Oud and bakhoor", "عود وبخور"], [f("type", ["Type", "النوع"], list(["Oud wood", "عود"], ["Bakhoor", "بخور"], ["Oud oil", "دهن عود"])), size("Small", "Medium", "Large")], { custom: true, shape: "box" }),
        item("perfume-gift", ["Perfume gift with name", "هدية عطر بالاسم"], [size("50 ml", "100 ml"), colour], { custom: true, shape: "bottle" }),
      ],
    },
  ],
  watch: [
    {
      label: ["Watches", "الساعات"],
      items: [
        item("watch", ["Watch", "ساعة"], [f("for", ["For", "لـ"], list(["Men", "رجال"], ["Women", "نساء"], ["Children", "أطفال"])), f("strap", ["Strap", "السوار"], list(["Metal", "معدن"], ["Leather", "جلد"], ["Rubber", "مطاط"])), colour], { custom: true, shape: "watch" }),
        item("engraved-watch", ["Watch with engraving", "ساعة مع حفر"], [f("strap", ["Strap", "السوار"], list(["Metal", "معدن"], ["Leather", "جلد"])), colour], { custom: true, shape: "watch" }),
        item("smart-watch", ["Smart watch", "ساعة ذكية"], [brand("Apple", "Samsung", "Huawei", "Xiaomi"), colour], { custom: true, shape: "watch" }),
      ],
    },
  ],
  sunglasses: [
    {
      label: ["Sunglasses", "النظارات الشمسية"],
      items: [
        item("glasses", ["Sunglasses", "نظارة شمسية"], [f("for", ["For", "لـ"], list(["Men", "رجال"], ["Women", "نساء"], ["Children", "أطفال"])), f("frame", ["Frame", "الإطار"], list(["Aviator", "طيار"], ["Square", "مربع"], ["Round", "دائري"], ["Sport", "رياضي"])), f("lens", ["Lenses", "العدسات"], list(["Polarised", "مستقطبة"], ["Mirror", "عاكسة"], ["Gradient", "متدرجة"])), colour], { custom: true, shape: "glasses" }),
        item("glasses-case", ["Case with name", "علبة نظارة بالاسم"], [colour], { custom: true, shape: "glasses" }),
      ],
    },
  ],
  wallet: [
    {
      label: ["Wallets and leather", "المحافظ والجلديات"],
      items: [
        item("wallet", ["Wallet with name or logo", "محفظة باسمك أو شعارك"], [f("type", ["Type", "النوع"], list(["Bifold", "قابلة للطي"], ["Card holder", "حامل بطاقات"], ["Long wallet", "محفظة طويلة"])), colour, engraving], { custom: true, shape: "wallet" }),
        item("belt", ["Leather belt", "حزام جلد"], [f("size", ["Waist size", "مقاس الخصر"]), colour], { custom: true, shape: "belt" }),
        item("leather-gift", ["Leather gift set", "طقم هدايا جلدي"], [colour, engraving], { custom: true, shape: "box" }),
      ],
    },
  ],

  printing: [
    {
      label: ["Office stationery", "قرطاسية المكاتب"],
      items: [
        item("business-cards", ["Business cards", "بطاقات عمل"], [sides, paper, f("finish", ["Finish", "التشطيب"], list(["Plain", "عادي"], ["Rounded corners", "زوايا دائرية"], ["Spot gloss", "لمعة موضعية"], ["Gold or silver foil", "طباعة ذهبية أو فضية"]))], { custom: true, shape: "businesscard", unit: ["box of 100", "علبة 100"] }),
        item("bill-book", ["Bill books and invoice books", "دفاتر فواتير"], [f("kind", ["Book", "الدفتر"], list(["Cash bill", "فاتورة نقدية"], ["Tax invoice", "فاتورة ضريبية"], ["Receipt voucher", "سند قبض"], ["Payment voucher", "سند صرف"], ["Delivery note", "إذن تسليم"], ["Quotation", "عرض سعر"])), f("copies", ["Copies", "النسخ"], list(["Two copies (carbonless)", "نسختان (بدون كربون)"], ["Three copies (carbonless)", "ثلاث نسخ (بدون كربون)"])), size("A6", "A5", "A4"), f("numbering", ["Numbering", "الترقيم"], list(["Numbered", "مرقم"], ["Not numbered", "غير مرقم"]))], { custom: true, shape: "billbook", unit: ["book of 50 sets", "دفتر 50 نسخة"] }),
        item("letterheads", ["Letterheads", "أوراق رسمية"], [paper], { custom: true, shape: "letterhead" }),
        item("envelopes", ["Envelopes", "أظرف"], [size("DL (11 × 22 cm)", "A5", "A4"), f("window", ["Window", "النافذة"], list(["No window", "بدون نافذة"], ["With window", "مع نافذة"]))], { custom: true, shape: "envelope" }),
        item("stamps", ["Rubber and self-ink stamps", "أختام مطاطية وذاتية الحبر"], [f("shape", ["Shape", "الشكل"], list(["Round", "دائري"], ["Rectangle", "مستطيل"], ["Square", "مربع"], ["Oval", "بيضاوي"])), f("ink", ["Ink", "الحبر"], list(["Blue", "أزرق"], ["Black", "أسود"], ["Red", "أحمر"]))], { custom: true, shape: "stamp" }),
        item("id-cards", ["ID cards and lanyards", "بطاقات تعريف وحبال"], [f("with", ["With", "مع"], list(["Card only", "البطاقة فقط"], ["Card and lanyard", "بطاقة وحبل"], ["Card, holder and lanyard", "بطاقة وحامل وحبل"])), sides], { custom: true, shape: "idcard" }),
        item("files", ["Company files and folders", "ملفات ومجلدات الشركة"], [paper], { custom: true, shape: "letterhead" }),
        item("certificates", ["Certificates", "شهادات"], [paper, size("A4", "A3")], { custom: true, shape: "certificate" }),
        item("notebooks", ["Notebooks and notepads", "دفاتر ومفكرات"], [size("A6", "A5", "A4"), f("cover", ["Cover", "الغلاف"], list(["Soft cover", "غلاف عادي"], ["Hard cover", "غلاف صلب"], ["Leather look", "جلد صناعي"]))], { custom: true, shape: "notebook" }),
        item("calendars", ["Calendars", "تقاويم"], [f("type", ["Type", "النوع"], list(["Desk calendar", "تقويم مكتبي"], ["Wall calendar", "تقويم حائط"])), f("year", ["Hijri or Gregorian", "هجري أو ميلادي"], list(["Gregorian", "ميلادي"], ["Hijri and Gregorian", "هجري وميلادي"]))], { custom: true, shape: "calendar" }),
      ],
    },
    {
      label: ["Marketing and events", "الدعاية والمناسبات"],
      items: [
        item("flyers", ["Flyers", "فلايرات"], [size("A6", "A5", "A4"), sides, paper], { custom: true, shape: "flyer" }),
        item("brochures", ["Brochures", "بروشورات"], [f("fold", ["Fold", "الطي"], list(["Two folds (tri-fold)", "ثلاث صفحات"], ["One fold", "صفحتان"], ["Booklet", "كتيب"])), paper], { custom: true, shape: "flyer" }),
        item("menus", ["Restaurant menus", "قوائم الطعام"], [f("type", ["Type", "النوع"], list(["Single card", "بطاقة واحدة"], ["Folded", "مطوية"], ["Booklet", "كتيب"], ["Laminated", "مغلفة"])), size("A4", "A3")], { custom: true, shape: "flyer" }),
        item("invitations", ["Wedding and invitation cards", "بطاقات دعوة وأعراس"], [f("for", ["For", "المناسبة"], list(["Wedding", "زفاف"], ["Engagement", "خطوبة"], ["Birthday", "عيد ميلاد"], ["Company event", "فعالية شركة"], ["Eid or Ramadan", "عيد أو رمضان"])), f("finish", ["Finish", "التشطيب"], list(["Plain", "عادي"], ["Gold foil", "طباعة ذهبية"], ["Laser cut", "قص ليزر"], ["With envelope", "مع ظرف"]))], { custom: true, shape: "invitation" }),
        item("stickers", ["Stickers and labels", "ستيكرات وملصقات"], [f("shape", ["Shape", "الشكل"], list(["Round", "دائري"], ["Square", "مربع"], ["Cut to shape", "مقصوص على الشكل"], ["Roll labels", "ملصقات رول"])), size("3 cm", "5 cm", "7 cm", "10 cm")], { custom: true, shape: "sticker" }),
        item("posters", ["Posters", "بوسترات"], [size("A3", "A2", "A1", "A0"), paper], { custom: true, shape: "flyer" }),
      ],
    },
    {
      label: ["Banners and signs", "البنرات واللوحات"],
      items: [
        item("rollup", ["Roll-up banner", "رول أب"], [size("85 × 200 cm", "100 × 200 cm", "120 × 200 cm")], { custom: true, shape: "rollup" }),
        item("flex", ["Flex banner", "بنر فليكس"], [f("size", ["Width × height (m)", "العرض × الارتفاع (م)"]), f("eyelets", ["Hanging", "التعليق"], list(["Eyelets", "حلقات"], ["Wooden sticks", "أعواد خشب"], ["No fittings", "بدون"]))], { custom: true, shape: "rollup" }),
        item("signboard", ["Shop signboard", "لوحة محل"], [f("type", ["Type", "النوع"], list(["Flex with light box", "فليكس بإضاءة"], ["Acrylic letters", "حروف أكريليك"], ["3D letters with LED", "حروف ثلاثية الأبعاد بإضاءة"], ["Aluminium panel", "لوح ألمنيوم"])), f("size", ["Width × height (m)", "العرض × الارتفاع (م)"])], { custom: true, shape: "signboard" }),
        item("vinyl", ["Window and wall vinyl", "فينيل زجاج وجدران"], [f("type", ["Type", "النوع"], list(["Full colour print", "طباعة ملونة"], ["Frosted", "مصنفر"], ["One-way vision", "رؤية من جهة واحدة"], ["Cut letters", "حروف مقصوصة"])), f("size", ["Width × height (cm)", "العرض × الارتفاع (سم)"])], { custom: true, shape: "signboard" }),
        item("car-stickers", ["Vehicle stickers and branding", "ملصقات السيارات"], [f("type", ["Coverage", "التغطية"], list(["Door logos", "شعار على الأبواب"], ["Half wrap", "تغليف نصفي"], ["Full wrap", "تغليف كامل"])), f("vehicle", ["Vehicle", "السيارة"])], { custom: true, shape: "paper" }),
        item("acrylic", ["Acrylic boards and plaques", "لوحات ودروع أكريليك"], [f("type", ["Type", "النوع"], list(["Name plate", "لوحة اسم"], ["Office sign", "لافتة مكتب"], ["Award or trophy", "درع تكريم"], ["Menu or price stand", "حامل قائمة أو أسعار"])), size("A5", "A4", "A3")], { custom: true, shape: "frame" }),
      ],
    },
    {
      label: ["Gifts, clothing and promotion", "الهدايا والملابس والترويج"],
      items: [
        item("tshirts", ["T-shirts and polo shirts", "تيشيرتات وبولو"], [f("fit", ["For", "لـ"], list(["Men", "رجال"], ["Women", "نساء"], ["Children", "أطفال"], ["Baby", "رضع"])), size("XS", "S", "M", "L", "XL", "XXL"), colour, f("print", ["Print on", "مكان الطباعة"], list(["Front", "الأمام"], ["Back", "الخلف"], ["Front and back", "الأمام والخلف"]))], { custom: true, shape: "tshirt" }),
        item("uniforms", ["Staff uniforms and caps", "زي الموظفين والقبعات"], [f("what", ["What you need", "المطلوب"], list(["Shirts", "قمصان"], ["Jackets or vests", "جاكيت أو سترة"], ["Caps", "قبعات"], ["Aprons", "مرايل"])), f("logo", ["Logo", "الشعار"], list(["Printed", "مطبوع"], ["Embroidered", "مطرز"])), colour], { custom: true, shape: "tshirt" }),
        item("mugs", ["Custom mugs", "أكواب مطبوعة"], [colour], { custom: true, shape: "mug" }),
        item("bottles", ["Water bottles and flasks", "قوارير ماء وترامس"], [colour, engraving], { custom: true, shape: "bottle" }),
        item("pens", ["Pens and keychains", "أقلام وميداليات"], [f("what", ["Item", "المنتج"], list(["Pens", "أقلام"], ["Keychains", "ميداليات"], ["USB drives", "فلاشات USB"], ["Power banks", "باور بانك"]))], { custom: true, shape: "box" }),
        item("bags", ["Shopping and gift bags", "أكياس تسوق وهدايا"], [f("type", ["Type", "النوع"], list(["Paper bag", "كيس ورقي"], ["Cloth bag", "كيس قماش"], ["Non-woven bag", "كيس غير منسوج"])), size("Small", "Medium", "Large"), colour], { custom: true, shape: "bag" }),
        item("gift-boxes", ["Printed boxes and packaging", "علب وتغليف مطبوع"], [f("for", ["For", "لـ"], list(["Perfume", "عطور"], ["Sweets and dates", "حلويات وتمور"], ["Gifts", "هدايا"], ["Products", "منتجات"])), size("Small", "Medium", "Large")], { custom: true, shape: "box" }),
      ],
    },
  ],

  photo: [
    {
      label: ["Photo studio", "استوديو التصوير"],
      items: [
        item("passport-photos", ["Passport or ID photos", "صور جواز أو هوية"], [f("for", ["For", "لـ"], list(["Qatar ID or visa", "البطاقة الشخصية أو الفيزا"], ["Passport", "جواز سفر"], ["Other country visa", "فيزا دولة أخرى"])), f("background", ["Background", "الخلفية"], list(["White", "أبيض"], ["Blue", "أزرق"])), f("outfit", ["Change the clothes", "تغيير الملابس"], list(["Keep my clothes", "ملابسي كما هي"], ["Men: suit and tie", "رجال: بدلة وربطة عنق"], ["Men: shirt", "رجال: قميص"], ["Men: thobe", "رجال: ثوب"], ["Women: blazer", "نساء: بليزر"], ["Women: abaya and shayla", "نساء: عباية وشيلة"], ["Boy: shirt", "ولد: قميص"], ["Girl: dress", "بنت: فستان"], ["Baby: plain top", "رضيع: قميص بسيط"]))]),
        item("photo-prints", ["Photo prints", "طباعة صور"], [size("10 × 15 cm (4 × 6 in)", "13 × 18 cm (5 × 7 in)", "20 × 25 cm (8 × 10 in)", "A4", "A3"), f("finish", ["Finish", "التشطيب"], list(["Gloss", "لامع"], ["Matt", "مطفي"]))], { custom: true, shape: "frame" }),
        item("editing", ["Photo editing", "تعديل الصور"], [f("job", ["What to do", "المطلوب"])]),
        item("restoration", ["Old photo restoration", "ترميم الصور القديمة"], [f("job", ["What to fix", "ما يحتاج إصلاح"])]),
        item("background", ["Background change", "تغيير الخلفية"], [f("background", ["New background", "الخلفية الجديدة"])]),
        item("collage", ["Photo collage", "كولاج صور"], [size("A4", "A3", "50 × 70 cm")], { custom: true, shape: "frame" }),
        item("framed", ["Framed photo or canvas", "صورة بإطار أو كانفاس"], [size("20 × 30 cm", "30 × 40 cm", "50 × 70 cm"), colour], { custom: true, shape: "frame" }),
        item("photo-mug", ["Photo mug", "كوب بصورة"], [colour], { custom: true, shape: "mug" }),
        item("photo-cushion", ["Photo cushion", "وسادة بصورة"], [colour], { custom: true, shape: "box" }),
        item("photo-shoot", ["Studio photo shoot", "جلسة تصوير في الاستوديو"], [f("who", ["Who", "لمن"], list(["Baby or child", "رضيع أو طفل"], ["Family", "عائلة"], ["Men", "رجال"], ["Women (female photographer)", "نساء (مصورة)"], ["Products", "منتجات"], ["Company staff", "موظفو الشركة"])), f("outfits", ["Outfit changes", "تغيير الملابس"], list(["One outfit", "زي واحد"], ["Two outfits", "زيان"], ["Three or more", "ثلاثة أو أكثر"]))]),
        item("photo-calendar", ["Photo calendar or album", "تقويم أو ألبوم صور"], [f("type", ["Type", "النوع"], list(["Wall calendar", "تقويم حائط"], ["Desk calendar", "تقويم مكتبي"], ["Photo album", "ألبوم صور"]))], { custom: true, shape: "calendar" }),
      ],
    },
  ],

  furniture: [
    {
      label: ["Cabinets", "الخزائن"],
      items: [
        ...[
          ["kitchen-cabinet", ["Kitchen cabinets", "خزائن المطبخ"]],
          ["wardrobe", ["Wardrobe", "خزانة ملابس"]],
          ["tv-cabinet", ["TV cabinet", "طاولة تلفزيون"]],
          ["storage-cabinet", ["Storage or room cabinet", "خزانة تخزين"]],
          ["show-rack", ["Show rack or display cabinet", "رف عرض أو فاترينة"]],
        ].map(([id, label]) =>
          item(id, label, [
            material,
            f("size", ["Width × height × depth (cm)", "العرض × الارتفاع × العمق (سم)"]),
            f("layout", ["Rows and columns", "الصفوف والأعمدة"], list(["You suggest", "اقترحوا لي"], ["2 columns", "عمودان"], ["3 columns", "3 أعمدة"], ["4 columns", "4 أعمدة"], ["5 or more", "5 أو أكثر"])),
            f("doors", ["Doors", "الأبواب"], list(["Hinged doors", "أبواب مفصلية"], ["Sliding doors", "أبواب منزلقة"], ["Open shelves", "رفوف مفتوحة"], ["Mixed open and closed", "مفتوح ومغلق"])),
            f("glass", ["Glass doors", "أبواب زجاجية"], list(["No glass", "بدون زجاج"], ["Clear glass", "زجاج شفاف"], ["Frosted glass", "زجاج مصنفر"], ["Tinted glass", "زجاج ملون"], ["Fluted glass", "زجاج مضلع"])),
            f("drawers", ["Drawers", "الأدراج"], list(["None", "بدون"], ["2", "2"], ["4", "4"], ["6 or more", "6 أو أكثر"])),
            f("handle", ["Handles", "المقابض"], list(["Long bar", "مقبض طويل"], ["Knob", "مقبض دائري"], ["Edge profile", "بروفايل"], ["Push to open", "بالضغط بدون مقبض"])),
            f("hinge", ["Hinges and runners", "المفصلات والمجاري"], list(["Soft close", "إغلاق هادئ"], ["Standard", "عادي"])),
            finish,
          ]),
        ),
      ],
    },
    {
      label: ["Furniture", "الأثاث"],
      items: [
        item("bed", ["Custom bed", "سرير حسب الطلب"], [f("size", ["Size", "المقاس"], list(["Single 90 × 190", "مفرد 90 × 190"], ["Queen 160 × 200", "كوين 160 × 200"], ["King 180 × 200", "كينغ 180 × 200"], ["Super king 200 × 200", "سوبر كينغ 200 × 200"], ["Bunk bed", "سرير طابقين"])), f("head", ["Headboard", "ظهر السرير"], list(["Padded fabric", "قماش مبطن"], ["Leather", "جلد"], ["Wood", "خشب"], ["With lights", "مع إضاءة"])), f("storage", ["Storage", "التخزين"], list(["None", "بدون"], ["Drawers under the bed", "أدراج أسفل السرير"], ["Lift-up storage", "تخزين بالرفع"])), material, finish]),
        item("dressing", ["Dressing table", "تسريحة"], [f("mirror", ["Mirror", "المرآة"], list(["Plain mirror", "مرآة عادية"], ["Mirror with lights", "مرآة بإضاءة"], ["Round mirror", "مرآة دائرية"])), f("drawers", ["Drawers", "الأدراج"], list(["2", "2"], ["3", "3"], ["4 or more", "4 أو أكثر"])), f("size", ["Width (cm)", "العرض (سم)"]), material, finish]),
        item("sofa", ["Sofa or majlis", "كنب أو مجلس"], [f("type", ["Type", "النوع"], list(["3 + 2 + 1 set", "طقم 3 + 2 + 1"], ["L-shaped sofa", "كنب زاوية"], ["Arabic majlis", "مجلس عربي"], ["Sofa bed", "كنبة سرير"])), f("fabric", ["Cover", "التنجيد"], list(["Fabric", "قماش"], ["Velvet", "مخمل"], ["Leather", "جلد"])), colour, f("size", ["Room size or seat count", "مقاس الغرفة أو عدد المقاعد"])]),
        item("tawla", ["Custom tawla", "طاولة حديد أو خشب"], [f("type", ["Type", "النوع"], list(["Dining table", "طاولة طعام"], ["Majlis or coffee table", "طاولة مجلس أو قهوة"], ["Garden table", "طاولة حديقة"], ["Restaurant tables", "طاولات مطعم"], ["Workshop table", "طاولة ورشة"])), f("made", ["Made of", "الخامة"], list(["Steel and wood", "حديد وخشب"], ["All wood", "خشب كامل"], ["All steel", "حديد كامل"], ["Steel and marble", "حديد ورخام"], ["Steel and glass", "حديد وزجاج"])), f("size", ["Length × width × height (cm)", "الطول × العرض × الارتفاع (سم)"]), finish]),
        item("table", ["Table", "طاولة"], [f("type", ["Type", "النوع"], list(["Dining table", "طاولة طعام"], ["Coffee table", "طاولة قهوة"], ["Office desk", "مكتب"], ["Meeting table", "طاولة اجتماعات"], ["Reception counter", "كاونتر استقبال"])), f("top", ["Top", "السطح"], list(["Wood", "خشب"], ["Marble", "رخام"], ["Glass", "زجاج"], ["Laminate", "لامينيت"])), f("size", ["Size (cm) or seats", "المقاس (سم) أو عدد المقاعد"]), finish]),
        item("office", ["Office furniture", "أثاث مكتبي"], [f("what", ["What you need", "المطلوب"], list(["Workstations", "محطات عمل"], ["Manager desk", "مكتب مدير"], ["Reception desk", "مكتب استقبال"], ["Meeting table", "طاولة اجتماعات"], ["Filing cabinets or lockers", "خزائن ملفات أو لوكرات"], ["Chairs", "كراسي"], ["Sofa or waiting seats", "كنب أو مقاعد انتظار"], ["Training room", "غرفة تدريب"], ["Booth or partition", "كابينة أو قاطع"], ["Full office", "مكتب كامل"])), f("count", ["How many people", "عدد الأشخاص"]), finish]),
        item("curtain", ["Curtains or blinds", "ستائر"], [f("type", ["Type", "النوع"], list(["Curtains", "ستائر قماش"], ["Blackout", "ستائر معتمة"], ["Roller blinds", "ستائر رول"], ["Motorised", "ستائر كهربائية"])), f("size", ["Window width × height (cm)", "عرض النافذة × الارتفاع (سم)"]), colour]),
      ],
    },
  ],

  typing: [
    {
      label: ["We do it for you", "ننجزها لك"],
      items: [
        item("typing", ["Document typing", "طباعة المستندات"], [f("language", ["Language", "اللغة"], list(["English", "الإنجليزية"], ["Arabic", "العربية"], ["Bangla", "البنغالية"])), f("pages", ["About how many pages?", "عدد الصفحات تقريباً"])]),
        item("translation", ["Document translation", "ترجمة المستندات"], [f("from", ["From and to", "من وإلى"], list(["Arabic to English", "عربي إلى إنجليزي"], ["English to Arabic", "إنجليزي إلى عربي"], ["Bangla to English", "بنغالي إلى إنجليزي"], ["English to Bangla", "إنجليزي إلى بنغالي"], ["Arabic to Bangla", "عربي إلى بنغالي"])), f("pages", ["About how many pages?", "عدد الصفحات تقريباً"])]),
        item("forms", ["Online form filling", "تعبئة النماذج الإلكترونية"], [f("form", ["Which form?", "أي نموذج؟"])]),
        item("pdf-word", ["PDF to Word", "تحويل PDF إلى Word"], [f("pages", ["About how many pages?", "عدد الصفحات تقريباً"])]),
        item("id-card", ["ID card printing", "طباعة بطاقة تعريف"], [f("for", ["For", "لـ"], list(["Company staff", "موظفي الشركة"], ["School", "مدرسة"], ["Event", "فعالية"]))], { custom: true, shape: "idcard" }),
        item("cv-service", ["CV written for you", "كتابة سيرة ذاتية"], [f("job", ["Job you want", "الوظيفة المطلوبة"])]),
      ],
    },
    {
      label: ["Print and copy", "الطباعة والتصوير"],
      items: [
        item("print-bw", ["Black and white printing", "طباعة أبيض وأسود"], [size("A4", "A3"), sides], { unit: ["page", "صفحة"] }),
        item("print-colour", ["Colour printing", "طباعة ملونة"], [size("A4", "A3"), sides], { unit: ["page", "صفحة"] }),
        item("scan", ["Scanning", "مسح ضوئي"], [], { unit: ["page", "صفحة"] }),
        item("lamination", ["Lamination", "تغليف حراري"], [size("ID card", "A4", "A3")]),
        item("binding", ["Binding", "تجليد"], [f("type", ["Type", "النوع"], list(["Spiral", "سلك"], ["Hard cover", "غلاف صلب"]))], { custom: true, shape: "notebook" }),
      ],
    },
  ],
};

// Which shop each page shows. A page can show more than one.
export const pageShops = {
  "/mobile-computer-qatar": ["mobile", "computer", "repair"],
  "/mobile-accessories-shop-qatar": ["mobile"],
  "/computer-accessories-shop-qatar": ["computer"],
  "/mobile-computer-repair-qatar": ["repair"],
  "/typing-center-qatar": ["typing"],
  "/typing-printing-studio-qatar": ["typing", "printing", "photo"],
  "/printing-services-qatar": ["printing"],
  "/photo-studio-qatar": ["photo"],
  "/lifestyle-accessories-qatar": ["perfume", "watch", "sunglasses", "wallet"],
  "/perfume-attar-qatar": ["perfume"],
  "/watches-qatar": ["watch"],
  "/sunglasses-qatar": ["sunglasses"],
  "/wallets-leather-qatar": ["wallet"],
  "/furniture-qatar": ["furniture"],
  "/home-furniture-qatar": ["furniture"],
  "/sofa-sets-qatar": ["furniture"],
  "/custom-beds-qatar": ["furniture"],
  "/wardrobes-cabinets-qatar": ["furniture"],
  "/office-furniture-qatar": ["furniture"],
  ...Object.fromEntries(furniturePages.filter((f) => f.to !== "/custom-tawla-tables-qatar" && (!f.inMenu || f.inMenu === "/furniture-qatar")).map((f) => [f.to, ["furniture"]])),
};

export const shopNames = {
  mobile: ["Phones and accessories", "الهواتف والإكسسوارات"],
  computer: ["Computers and accessories", "الكمبيوترات والإكسسوارات"],
  repair: ["Repairs", "الصيانة"],
  perfume: ["Perfume", "العطور"],
  watch: ["Watches", "الساعات"],
  sunglasses: ["Sunglasses", "النظارات"],
  wallet: ["Wallets", "المحافظ"],
  printing: ["Printing", "الطباعة"],
  photo: ["Photo studio", "استوديو التصوير"],
  typing: ["Typing centre", "مركز الطباعة"],
  furniture: ["Custom furniture", "أثاث حسب الطلب"],
};
