// What customers can order from each shop page, and the questions asked for each item.
// The order is sent to us on WhatsApp; nothing is paid on the site.
//
// An item is { id, label, fields, custom, shape, unit }:
//   fields  questions, each { key, label, options } (no options: the customer types the answer)
//   ideas   real names to tap beside a typed answer: a list, or { brand: [names] } that
//           follows the brand question (see realModels.js)
//   tint    the colour a product is shown in first, one of previewColours
//   custom  true when the customer can add a name and a logo or photo to it
//   shape   how the live preview draws it: case, mug, bottle, watch, wallet, glasses,
//           belt, laptop, usb, tshirt, card, paper, bag, frame, box, slip (default), and the
//           printed ones in tools/printPreview.js
// Prices: put them in src/data/rates.js as "shop:<id>": [price, "pc"]. An item without
// one says "Price on WhatsApp".

import { itemPicture } from "./paths.js";
import { furniturePages } from "./furniturePages.js";
import { businessGroup } from "./businessList.js";
import * as real from "./realModels.js";
const f = (key, label, options) => ({ key, label, options });
// Each option is [key, [English, Arabic]]. A plain word is the same in both.
const list = (...words) => words.map((w) => (Array.isArray(w) ? [w[0], w] : [w, [w, w]]));

/** A typed answer with real names to tap. */
const ask = (key, label, ideas) => ({ ...f(key, label), ideas });
const model = (ideas, label = ["Model", "الموديل"]) => ask("model", label, ideas);
const colour = f("colour", ["Colour", "اللون"]);
const phoneModel = model(real.phones, ["Phone model", "موديل الهاتف"]);
const brands = (ideas) => brand(...Object.keys(ideas));
const brand = (...names) => f("brand", ["Brand", "الماركة"], list(...names, ["Other", "أخرى"]));
const men = f("for", ["For", "لـ"], list(["Men", "رجال"], ["Women", "نساء"], ["Children", "أطفال"]));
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

const [tablets, laptopDevice, printerDevice] = [["Tablet", "تابلت"], ["Laptop", "لابتوب"], ["Printer", "طابعة"]];
const devices = [["Mobile phone", "هاتف"], laptopDevice, ["Desktop", "كمبيوتر مكتبي"], tablets, printerDevice, ["Game console", "جهاز ألعاب"], ["Other", "أخرى"]];

/** A product that takes a name, a logo and a colour. `shape` is one of tools/realShapes.js or tools/printPreview.js. */
const own = (id, label, shape, tint = "#1F1D24", fields = [], more = {}) => item(id, label, fields, { custom: true, shape, tint, ...more });
const [BLACK, WHITE, MAROON, NAVY, GOLD, SILVER, BROWN, GREEN, PINK] = ["#1F1D24", "#FFFFFF", "#8A1538", "#1F2A44", "#C8A464", "#B4B9BE", "#6B3F2A", "#2F5D50", "#E7A9B8"];

export const shops = {
  mobile: [
    {
      label: ["Phones and tablets", "الهواتف والأجهزة اللوحية"],
      items: [
        item("phone", ["Mobile phone", "هاتف جوال"], [brands(real.phones), phoneModel, f("storage", ["Storage", "السعة"], list("128 GB", "256 GB", "512 GB", "1 TB", "64 GB")), colour, condition]),
        item("fold-phone", ["Folding phone", "هاتف قابل للطي"], [model(["iPhone Duo", "Galaxy Z Fold8 Ultra", "Galaxy Z Fold8", "Galaxy Z Flip8", "Magic V5", "Mate X7"], ["Phone model", "موديل الهاتف"]), f("storage", ["Storage", "السعة"], list("256 GB", "512 GB", "1 TB")), colour, condition]),
        item("tablet", ["Tablet or iPad", "تابلت أو آيباد"], [brands(real.tablets), model(real.tablets), f("storage", ["Storage", "السعة"], list("128 GB", "256 GB", "512 GB", "1 TB", "64 GB")), f("net", ["Connection", "الاتصال"], list(["Wi-Fi", "واي فاي"], ["Wi-Fi and SIM", "واي فاي وشريحة"])), condition]),
      ],
    },
    {
      label: ["Covers and protection", "الأغطية والحماية"],
      items: [
        own("case", ["Phone cover", "غطاء هاتف"], "case", NAVY, [phoneModel, caseType, colour]),
        own("custom-case", ["Custom name or photo cover", "غطاء باسمك أو صورتك"], "case", PINK, [phoneModel, caseType, colour]),
        own("tablet-case", ["Tablet cover", "غطاء تابلت"], "tabletcase", NAVY, [model(real.tablets, ["Tablet model", "موديل التابلت"]), colour]),
        own("airpods-case", ["Custom AirPods case", "غطاء AirPods مخصص"], "airpods", MAROON, [model(["AirPods 5", "AirPods Pro 3", "AirPods Pro 2", "AirPods 4", "AirPods 3"], ["AirPods model", "موديل AirPods"]), colour]),
        item("screen", ["Screen protector", "حماية الشاشة"], [phoneModel, f("type", ["Type", "النوع"], list(["Clear glass", "زجاج شفاف"], ["Privacy glass", "زجاج خصوصية"], ["Matt", "مطفي"]))]),
        item("lens", ["Camera lens protector", "حماية الكاميرا"], [phoneModel]),
      ],
    },
    {
      label: ["Charging", "الشحن"],
      items: [
        item("charger", ["Charger or adapter", "شاحن أو محول"], [model(["Anker 20 W", "Anker Zolo 30 W", "Anker GaN 65 W", "Apple 20 W USB-C", "Samsung 45 W"], ["Brand or model", "الماركة أو الموديل"]), f("watts", ["Power", "القوة"], list("20 W", "30 W", "45 W", "65 W", "100 W")), f("cable", ["Cable", "الكيبل"], list(["With cable", "مع كيبل"], ["Without cable", "بدون كيبل"]))]),
        item("cable", ["USB or Type-C cable", "كيبل USB أو Type-C"], [f("plug", ["Ends", "الأطراف"], list("USB-C to USB-C", "USB-A to USB-C", "USB-C to Lightning", "USB-A to Lightning", "Micro USB")), f("length", ["Length", "الطول"], list("1 m", "2 m", "3 m"))]),
        own("powerbank", ["Power bank", "باور بانك"], "powerbank", BLACK, [brands(real.powerBanks), model(real.powerBanks), f("capacity", ["Capacity", "السعة"], list("10,000 mAh", "20,000 mAh", "25,000 mAh", "5,000 mAh"))]),
        item("wireless-charger", ["Wireless charging pad", "شاحن لاسلكي"], [f("type", ["Type", "النوع"], list(["Flat pad", "قاعدة مسطحة"], ["Magnetic", "مغناطيسي"], ["3 in 1: phone, watch, earbuds", "3 في 1: هاتف وساعة وسماعات"])), phoneModel]),
        own("charging-stand", ["Custom charging stand", "قاعدة شحن مخصصة"], "stand", BLACK, [colour]),
        item("car-charger", ["Car charger", "شاحن سيارة"], [f("watts", ["Power", "القوة"], list("30 W", "45 W", "67 W"))]),
      ],
    },
    {
      label: ["Sound and watches", "الصوت والساعات"],
      items: [
        item("earphones", ["Wireless earbuds", "سماعات لاسلكية"], [brands(real.earphones), model(real.earphones), colour]),
        own("headphones", ["Over-ear headphones", "سماعات رأس"], "headphones", WHITE, [brands(real.headphones), model(real.headphones), colour]),
        own("speaker", ["Bluetooth speaker", "سماعة بلوتوث"], "speaker", NAVY, [brands(real.speakers), model(real.speakers), colour]),
        own("smartwatch", ["Smart watch or band", "ساعة أو سوار ذكي"], "smartwatch", BLACK, [brands(real.smartWatches), model(real.smartWatches), colour]),
      ],
    },
    {
      label: ["More accessories", "إكسسوارات أخرى"],
      items: [
        item("holder", ["Phone holder or stand", "حامل هاتف"], [f("type", ["For", "الاستخدام"], list(["Desk", "المكتب"], ["Car", "السيارة"], ["Bike", "الدراجة"]))]),
        item("tripod", ["Tripod with ring light", "حامل ثلاثي مع إضاءة"], [f("height", ["Height", "الارتفاع"], list("50 cm", "160 cm", "210 cm"))]),
        item("ring", ["Phone ring", "حلقة هاتف"], [colour]),
        own("popsocket", ["Personalised phone grip", "مسكة هاتف مخصصة"], "popsocket", MAROON, [colour]),
        own("strap", ["Personalised phone strap", "حزام هاتف مخصص"], "strap", NAVY, [colour]),
        item("memory-card", ["Memory card", "بطاقة ذاكرة"], [f("type", ["Type", "النوع"], list("microSD", "SD")), f("size", ["Size", "السعة"], list("64 GB", "128 GB", "256 GB", "512 GB"))]),
        own("engraved-powerbank", ["Engraved power bank", "باور بانك محفور"], "powerbank", SILVER, [colour]),
        item("game-console", ["Game console or controller", "جهاز ألعاب أو يد تحكم"], [brands(real.consoles), model(real.consoles), condition]),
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
            ...(id === "custom-pc" ? [] : [brand("HP", "Dell", "Lenovo", "Asus", "Acer", "Apple", "MSI")]),
            ...(id === "laptop" ? [model(real.laptops)] : id === "all-in-one" ? [model(["iMac 24", "HP OmniStudio", "Lenovo IdeaCentre AIO", "Asus VM"])] : id === "desktop" ? [model(["Mac mini", "HP Pro Tower", "Dell Pro Tower", "Lenovo ThinkCentre"])] : [f("gpu", ["Graphics card", "كرت الشاشة"], list(["You suggest", "اقترحوا لي"], "GeForce RTX 5060", "GeForce RTX 5070", "GeForce RTX 5080", "GeForce RTX 5090", "Radeon RX 9070 XT"))]),
            f("cpu", ["Processor", "المعالج"], list(["You suggest", "اقترحوا لي"], "Intel Core Ultra 5", "Intel Core Ultra 7", "Intel Core Ultra 9", "Intel Core i5", "Intel Core i7", "AMD Ryzen 5", "AMD Ryzen 7", "AMD Ryzen 9", "Apple M")),
            f("ram", ["Memory (RAM)", "الذاكرة"], list("16 GB", "8 GB", "32 GB", "64 GB")),
            f("storage", ["Storage", "التخزين"], list("512 GB SSD", "256 GB SSD", "1 TB SSD", "2 TB SSD")),
            f("use", ["Mainly for", "الاستخدام"], list(["Office and study", "المكتب والدراسة"], ["Design and video", "التصميم والفيديو"], ["Gaming", "الألعاب"], ["Business", "الأعمال"])),
            condition,
          ]),
        ),
        own("laptop-skin", ["Laptop skin with your design", "ملصق لابتوب بتصميمك"], "laptop", SILVER, [model(real.laptops, ["Laptop model", "موديل اللابتوب"]), f("finish", ["Finish", "التشطيب"], list(["Matt", "مطفي"], ["Gloss", "لامع"]))]),
      ],
    },
    {
      label: ["Screens and office", "الشاشات والمكتب"],
      items: [
        item("monitor", ["Monitor", "شاشة"], [brands(real.monitors), model(real.monitors), size("24 in", "27 in", "32 in", "34 in")]),
        item("printer", ["Printer or scanner", "طابعة أو ماسح"], [brands(real.printers), model(real.printers), f("type", ["Type", "النوع"], list(["Laser", "ليزر"], ["Ink tank", "خزان حبر"], ["Inkjet", "نافثة حبر"]))]),
        item("toner", ["Ink and toner", "أحبار وتونر"], [ask("model", ["Printer model", "موديل الطابعة"], real.printers), f("colours", ["Colours", "الألوان"], list(["Full set", "طقم كامل"], ["Black only", "أسود فقط"]))]),
        item("projector", ["Projector", "جهاز عرض"], [f("use", ["For", "الاستخدام"], list(["Meeting room", "غرفة اجتماعات"], ["Home cinema", "سينما منزلية"], ["School", "مدرسة"]))]),
        item("ups", ["UPS backup power", "جهاز طاقة احتياطي UPS"], [f("size", ["Power", "القدرة"], list("650 VA", "1,000 VA", "1,500 VA", "3,000 VA"))]),
        item("cctv", ["Security cameras", "كاميرات مراقبة"], [f("count", ["How many cameras", "عدد الكاميرات"], list("2", "4", "8", "16")), f("place", ["Place", "المكان"], list(["Shop or office", "محل أو مكتب"], ["Villa", "فيلا"], ["Warehouse", "مستودع"])), f("fit", ["Fitting", "التركيب"], list(["With fitting", "مع التركيب"], ["Without fitting", "بدون تركيب"]))]),
      ],
    },
    {
      label: ["Accessories", "الإكسسوارات"],
      items: [
        item("keyboard", ["Keyboard and mouse", "كيبورد وماوس"], [model(["Logitech MK270", "Logitech MX Keys", "HP 230", "Redragon", "Razer BlackWidow"], ["Brand or model", "الماركة أو الموديل"]), f("layout", ["Letters", "الأحرف"], list(["English and Arabic", "إنجليزي وعربي"], ["English", "إنجليزي"])), f("link", ["Connection", "الاتصال"], list(["Wireless", "لاسلكي"], ["Cable", "سلكي"]))]),
        own("headset", ["Headset for PC", "سماعة رأس للكمبيوتر"], "headphones", BLACK, [model(real.headphones, ["Brand or model", "الماركة أو الموديل"])]),
        item("webcam", ["Webcam or microphone", "كاميرا ويب أو ميكروفون"], [model(["Logitech C920", "Logitech Brio", "HyperX SoloCast", "Fifine K669"], ["Brand or model", "الماركة أو الموديل"])]),
        own("usb", ["USB flash drive", "فلاش USB"], "usb", MAROON, [f("size", ["Size", "السعة"], list("32 GB", "64 GB", "128 GB", "256 GB"))]),
        own("drive", ["External hard drive or SSD", "هارد خارجي أو SSD"], "drive", BLACK, [model(["Samsung T7", "WD My Passport", "Seagate One Touch", "SanDisk Extreme"], ["Brand or model", "الماركة أو الموديل"]), f("size", ["Size", "السعة"], list("1 TB", "2 TB", "4 TB", "5 TB"))]),
        own("mouse-pad", ["Mouse pad with your design", "لوحة ماوس بتصميمك"], "mousepad", NAVY, [size("22 × 18 cm", "30 × 25 cm", "80 × 30 cm", "90 × 40 cm")]),
        own("bag", ["Laptop backpack", "حقيبة ظهر للابتوب"], "backpack", BLACK, [size("14 in", "15.6 in", "17 in"), colour]),
        own("laptop-sleeve", ["Laptop sleeve", "حافظة لابتوب"], "sleeve", SILVER, [size("13 in", "14 in", "15.6 in", "16 in"), colour]),
        item("laptop-stand", ["Laptop stand", "حامل لابتوب"], [f("type", ["Type", "النوع"], list(["Folding aluminium", "ألمنيوم قابل للطي"], ["With cooling fans", "مع مراوح تبريد"]))]),
        item("usb-hub", ["USB-C hub or dock", "موزع USB-C"], [f("ports", ["Ports you need", "المنافذ المطلوبة"], list(["USB and HDMI", "USB وHDMI"], ["USB, HDMI and network", "USB وHDMI وشبكة"], ["USB only", "USB فقط"]))]),
        item("router", ["Wi-Fi router or extender", "راوتر أو مقوي واي فاي"], [model(["TP-Link Archer", "TP-Link Deco", "Asus RT", "D-Link"], ["Brand or model", "الماركة أو الموديل"]), f("home", ["For", "الاستخدام"], list(["Flat", "شقة"], ["Villa", "فيلا"], ["Office", "مكتب"]))]),
        item("hdmi", ["HDMI or display cable", "كيبل HDMI أو شاشة"], [f("ends", ["Ends", "الأطراف"], list("HDMI to HDMI", "USB-C to HDMI", "DisplayPort", "VGA")), f("length", ["Length", "الطول"], list("1.5 m", "3 m", "5 m", "10 m"))]),
      ],
    },
    {
      label: ["Parts", "القطع"],
      items: [
        ["ram", ["RAM or internal storage", "رام أو تخزين داخلي"], ["DDR5 16 GB", "DDR5 32 GB", "DDR4 8 GB", "DDR4 16 GB", "NVMe 1 TB", "SATA SSD 500 GB"]],
        ["gpu", ["Graphics card", "كرت شاشة"], ["GeForce RTX 5060", "GeForce RTX 5070", "GeForce RTX 5080", "GeForce RTX 5090", "Radeon RX 9070 XT"]],
        ["board", ["Motherboard or processor", "لوحة أم أو معالج"], ["AMD AM5 board", "Intel LGA1851 board", "Ryzen 7 9800X3D", "Core Ultra 7"]],
        ["battery", ["Laptop charger or battery", "شاحن أو بطارية لابتوب"], ["HP", "Dell", "Lenovo", "Asus", "Acer", "MacBook"]],
        ["cooling", ["Cooling fan", "مروحة تبريد"], ["Case fan 120 mm", "CPU air cooler", "Liquid cooler 240 mm"]],
      ].map(([id, label, ideas]) => item(id, label, [model(ideas, ["Model or size you need", "الموديل أو المقاس المطلوب"])])),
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
        ["tablet-repair", ["Tablet and iPad repair", "صيانة تابلت وآيباد"]], ["camera-repair", ["Phone camera or speaker", "كاميرا أو سماعة الهاتف"]], ["console-repair", ["Game console repair", "صيانة أجهزة الألعاب"]], ["cctv-setup", ["Security camera setup", "تركيب كاميرات مراقبة"]],
      ].map(([id, label]) =>
        item(id, label, [
          f("device", ["Device", "الجهاز"], list(...(/tablet/.test(id) ? [tablets] : /keyboard|windows|software|virus|data|ssd|ram|cleaning|hardware|speed/.test(id) ? [laptopDevice] : /printer/.test(id) ? [printerDevice] : []), ...devices.filter((d) => !(/tablet/.test(id) && d === tablets) && !(/keyboard|windows|software|virus|data|ssd|ram|cleaning|hardware|speed/.test(id) && d === laptopDevice) && !(/printer/.test(id) && d === printerDevice)))),
          ask("model", ["Brand and model", "الماركة والموديل"], /screen|battery|port|water|camera/.test(id) ? real.phones : /tablet/.test(id) ? real.tablets : /printer/.test(id) ? real.printers : /console/.test(id) ? real.consoles : /network|cctv/.test(id) ? [] : real.laptops),
          f("problem", ["What is wrong?", "ما المشكلة؟"]),
        ]),
      ),
    },
  ],

  perfume: [
    {
      label: ["Perfume and attar", "العطور والعطور الزيتية"],
      items: [
        own("perfume", ["Perfume", "عطر"], "perfume", GOLD, [ask("scent", ["Scent you like", "الرائحة المفضلة"], real.scents), men, size("50 ml", "100 ml", "200 ml")]),
        own("attar", ["Attar (oil)", "عطر زيتي"], "attar", GREEN, [ask("scent", ["Scent you like", "الرائحة المفضلة"], real.scents), size("3 ml", "6 ml", "12 ml", "24 ml")]),
        item("oud", ["Oud wood", "عود"], [ask("type", ["Kind", "النوع"], [["Cambodian", "كمبودي"], ["Indian", "هندي"], ["Indonesian", "إندونيسي"], ["Mixed", "مشكل"]]), size("50 g", "100 g", "250 g", "500 g")]),
        item("bakhoor", ["Bakhoor and burner", "بخور ومبخرة"], [f("type", ["What you need", "المطلوب"], list(["Bakhoor", "بخور"], ["Burner", "مبخرة"], ["Bakhoor and burner set", "طقم بخور ومبخرة"])), ask("scent", ["Scent you like", "الرائحة المفضلة"], real.scents)]),
        item("car-perfume", ["Car perfume", "عطر سيارة"], [ask("scent", ["Scent you like", "الرائحة المفضلة"], real.scents)]),
        own("perfume-gift", ["Perfume gift with name", "هدية عطر بالاسم"], "giftbox", MAROON, [ask("scent", ["Scent you like", "الرائحة المفضلة"], real.scents), size("50 ml", "100 ml"), colour]),
      ],
    },
  ],
  watch: [
    {
      label: ["Watches", "الساعات"],
      items: [
        own("watch", ["Watch", "ساعة"], "watch", BLACK, [men, brands(real.watches), model(real.watches), f("strap", ["Strap", "السوار"], list(["Metal", "معدن"], ["Leather", "جلد"], ["Rubber", "مطاط"])), colour]),
        own("engraved-watch", ["Watch with engraving", "ساعة مع حفر"], "watch", BROWN, [f("strap", ["Strap", "السوار"], list(["Metal", "معدن"], ["Leather", "جلد"])), colour]),
        own("smart-watch", ["Smart watch", "ساعة ذكية"], "smartwatch", GOLD, [brands(real.smartWatches), model(real.smartWatches), colour]),
        own("watch-box", ["Watch gift box with name", "علبة ساعة بالاسم"], "watchbox", BROWN, [f("holds", ["Holds", "السعة"], list(["1 watch", "ساعة واحدة"], ["2 watches", "ساعتان"], ["6 watches", "6 ساعات"])), colour]),
        item("watch-strap", ["Watch strap or bracelet", "سوار ساعة"], [ask("model", ["Watch model", "موديل الساعة"], real.smartWatches), f("type", ["Material", "الخامة"], list(["Leather", "جلد"], ["Steel", "ستيل"], ["Silicone", "سيليكون"])), size("18 mm", "20 mm", "22 mm", "24 mm")]),
        own("wall-clock", ["Wall clock with your logo", "ساعة حائط بشعارك"], "clock", WHITE, [size("30 cm", "40 cm", "60 cm"), colour]),
      ],
    },
  ],
  sunglasses: [
    {
      label: ["Sunglasses and frames", "النظارات والإطارات"],
      items: [
        own("glasses", ["Sunglasses", "نظارة شمسية"], "glasses", BLACK, [men, brands(real.shades), model(real.shades), f("frame", ["Frame", "الإطار"], list(["Aviator", "طيار"], ["Square", "مربع"], ["Round", "دائري"], ["Sport", "رياضي"])), f("lens", ["Lenses", "العدسات"], list(["Polarised", "مستقطبة"], ["Mirror", "عاكسة"], ["Gradient", "متدرجة"])), colour]),
        item("optical-frames", ["Frames for reading or computer", "إطارات للقراءة أو الكمبيوتر"], [men, f("lens", ["Lenses", "العدسات"], list(["Blue light filter", "فلتر الضوء الأزرق"], ["Clear", "شفافة"], ["I have a prescription", "لدي وصفة طبية"])), colour]),
        own("glasses-case", ["Glasses case with name", "علبة نظارة بالاسم"], "glassescase", BROWN, [colour]),
      ],
    },
  ],
  wallet: [
    {
      label: ["Wallets and leather", "المحافظ والجلديات"],
      items: [
        own("wallet", ["Wallet with name or logo", "محفظة باسمك أو شعارك"], "wallet", BROWN, [f("type", ["Type", "النوع"], list(["Bifold", "قابلة للطي"], ["Long wallet", "محفظة طويلة"])), colour, engraving]),
        own("card-holder", ["Card holder", "حامل بطاقات"], "cardholder", NAVY, [colour, engraving]),
        own("passport-cover", ["Passport cover with name", "غطاء جواز سفر بالاسم"], "passport", MAROON, [colour, engraving]),
        own("leather-organiser", ["Leather diary or organiser", "مفكرة جلدية"], "organiser", BROWN, [size("A6", "A5", "A4"), colour, engraving]),
        own("belt", ["Leather belt", "حزام جلد"], "belt", BLACK, [f("size", ["Waist size", "مقاس الخصر"]), colour]),
        own("handbag", ["Ladies handbag", "حقيبة يد نسائية"], "handbag", PINK, [size("Small", "Medium", "Large"), colour]),
        own("leather-keychain", ["Keychain with name", "ميدالية بالاسم"], "keychain", BROWN, [colour, engraving]),
        own("leather-gift", ["Leather gift set", "طقم هدايا جلدي"], "giftbox", NAVY, [f("set", ["In the set", "محتويات الطقم"], list(["Wallet and belt", "محفظة وحزام"], ["Wallet, pen and keychain", "محفظة وقلم وميدالية"], ["Diary and pen", "مفكرة وقلم"])), colour, engraving]),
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
        item("a-frames", ["A-frame pavement sign", "لوحة رصيف A"], [size("60 × 90 cm", "60 × 120 cm")], { custom: true, shape: "flyer" }),
        item("backdrops", ["Event backdrop", "خلفية فعاليات"], [size("300 × 200 cm", "400 × 250 cm", "600 × 300 cm")], { custom: true, shape: "signboard" }),
        item("name-plates", ["Door and desk name plates", "لوحات أسماء للأبواب والمكاتب"], [size("20 × 6 cm", "25 × 8 cm", "30 × 10 cm"), f("made", ["Material", "الخامة"], list(["Acrylic", "أكريليك"], ["Steel", "ستيل"], ["Brass look", "نحاسي"], ["Wood", "خشب"]))], { custom: true, shape: "signboard" }),
      ],
    },
    {
      label: ["Gifts and promotion", "الهدايا والترويج"],
      items: [
        own("mugs", ["Custom mugs", "أكواب مطبوعة"], "mug", WHITE, [f("type", ["Type", "النوع"], list(["White ceramic", "سيراميك أبيض"], ["Coloured inside", "ملون من الداخل"], ["Magic mug", "كوب سحري"], ["Steel", "ستيل"])), colour]),
        own("bottles", ["Water bottles and flasks", "قوارير ماء وترامس"], "tumbler", GREEN, [size("500 ml", "750 ml", "1 litre"), colour, engraving]),
        own("pens", ["Printed pens", "أقلام مطبوعة"], "pen", NAVY, [f("what", ["Kind", "النوع"], list(["Plastic", "بلاستيك"], ["Metal", "معدن"], ["Metal in a gift box", "معدن في علبة هدية"])), colour]),
        own("keychains", ["Keychains", "ميداليات"], "keychain", MAROON, [f("made", ["Material", "الخامة"], list(["Acrylic", "أكريليك"], ["Metal", "معدن"], ["Wood", "خشب"], ["Leather", "جلد"])), colour]),
        own("bags", ["Paper shopping bags", "أكياس تسوق ورقية"], "paperbag", MAROON, [size("Small", "Medium", "Large"), colour]),
        own("tote-bags", ["Cloth tote bags", "حقائب قماش"], "tote", WHITE, [f("type", ["Material", "الخامة"], list(["Cotton", "قطن"], ["Canvas", "كانفاس"], ["Non-woven", "غير منسوج"], ["Jute", "خيش"])), colour]),
        own("gift-boxes", ["Printed boxes and packaging", "علب وتغليف مطبوع"], "giftbox-plain", GOLD, [f("for", ["For", "لـ"], list(["Perfume", "عطور"], ["Sweets and dates", "حلويات وتمور"], ["Gifts", "هدايا"], ["Products", "منتجات"])), size("Small", "Medium", "Large")]),
        own("umbrellas", ["Umbrellas with logo", "مظلات بشعار"], "umbrella", MAROON, [f("type", ["Type", "النوع"], list(["Straight", "طويلة"], ["Folding", "قابلة للطي"], ["Golf size", "حجم كبير"])), colour]),
        own("mouse-pads", ["Printed mouse pads", "لوحات ماوس مطبوعة"], "mousepad", WHITE, [size("22 × 18 cm", "30 × 25 cm")]),
        own("coasters", ["Coasters", "قواعد أكواب"], "coaster", WHITE, [f("made", ["Material", "الخامة"], list(["Wood", "خشب"], ["Cork", "فلين"], ["Acrylic", "أكريليك"], ["Stone", "حجر"]))]),
        own("paper-cups", ["Printed paper cups", "أكواب ورقية مطبوعة"], "papercup", WHITE, [size("4 oz", "8 oz", "12 oz", "16 oz")], { unit: ["pack of 1,000", "عبوة 1000"] }),
        own("wall-clocks", ["Logo wall clocks", "ساعات حائط بشعار"], "clock", WHITE, [size("30 cm", "40 cm")]),
        own("printed-powerbanks", ["Power banks with logo", "باور بانك بشعار"], "powerbank", WHITE, [f("capacity", ["Capacity", "السعة"], list("5,000 mAh", "10,000 mAh", "20,000 mAh")), colour]),
        own("printed-usb", ["USB drives with logo", "فلاشات بشعار"], "usb", NAVY, [f("size", ["Size", "السعة"], list("16 GB", "32 GB", "64 GB")), colour]),
      ],
    },
    {
      label: ["Clothing and uniforms", "الملابس والزي الموحد"],
      items: [
        own("tshirts", ["T-shirts", "تيشيرتات"], "tshirt", WHITE, [f("fit", ["For", "لـ"], list(["Men", "رجال"], ["Women", "نساء"], ["Children", "أطفال"], ["Baby", "رضع"])), size("XS", "S", "M", "L", "XL", "XXL", "3XL"), colour, f("print", ["Print on", "مكان الطباعة"], list(["Front", "الأمام"], ["Back", "الخلف"], ["Front and back", "الأمام والخلف"]))]),
        own("polo-shirts", ["Polo shirts", "قمصان بولو"], "polo", NAVY, [f("logo", ["Logo", "الشعار"], list(["Embroidered", "مطرز"], ["Printed", "مطبوع"])), size("S", "M", "L", "XL", "XXL", "3XL"), colour]),
        own("hoodies", ["Hoodies", "هوديز"], "hoodie", BLACK, [size("S", "M", "L", "XL", "XXL"), colour]),
        own("caps", ["Caps", "قبعات"], "cap", NAVY, [f("logo", ["Logo", "الشعار"], list(["Embroidered", "مطرز"], ["Printed", "مطبوع"])), colour]),
        own("safety-vests", ["Safety vests", "سترات سلامة"], "vest", "#F28C28", [size("M", "L", "XL", "XXL"), colour]),
        own("aprons", ["Aprons", "مرايل"], "apron", BLACK, [f("for", ["For", "لـ"], list(["Kitchen", "مطبخ"], ["Coffee shop", "مقهى"], ["Salon", "صالون"])), colour]),
        own("uniforms", ["Staff uniform sets", "زي موظفين كامل"], "polo", MAROON, [f("what", ["What you need", "المطلوب"], list(["Shirt and trousers", "قميص وبنطلون"], ["Shirts only", "قمصان فقط"], ["Jackets", "جاكيتات"], ["Coveralls", "أفرولات"])), f("logo", ["Logo", "الشعار"], list(["Printed", "مطبوع"], ["Embroidered", "مطرز"])), colour]),
      ],
    },
    {
      label: ["Awards and desk", "الدروع والمكتب"],
      items: [
        own("wood-plaques", ["Wooden award plaques", "دروع تكريم خشبية"], "plaque", GOLD, [size("20 × 15 cm", "25 × 20 cm", "30 × 23 cm")]),
        own("trophies", ["Trophies and cups", "كؤوس وجوائز"], "trophy", BLACK, [size("20 cm", "30 cm", "40 cm")]),
        own("desk-flags", ["Desk and table flags", "أعلام مكتبية"], "deskflag", MAROON, [f("count", ["Flags on the stand", "عدد الأعلام"], list("1", "2", "3"))]),
        own("fridge-magnets", ["Fridge magnets", "مغناطيس ثلاجة"], "magnet", WHITE, [size("5 × 5 cm", "8 × 6 cm", "10 × 7 cm")]),
      ],
    },
  ],

  photo: [
    {
      label: ["Photo studio", "استوديو التصوير"],
      items: [
        item("passport-photos", ["Passport or ID photos", "صور جواز أو هوية"], [f("for", ["For", "لـ"], list(["Qatar ID or visa", "البطاقة الشخصية أو الفيزا"], ["Passport", "جواز سفر"], ["Other country visa", "فيزا دولة أخرى"])), f("background", ["Background", "الخلفية"], list(["White", "أبيض"], ["Blue", "أزرق"])), f("outfit", ["Change the clothes", "تغيير الملابس"], list(["Keep my clothes", "ملابسي كما هي"], ["Men: suit and tie", "رجال: بدلة وربطة عنق"], ["Men: shirt", "رجال: قميص"], ["Men: thobe", "رجال: ثوب"], ["Women: blazer", "نساء: بليزر"], ["Women: abaya and shayla", "نساء: عباية وشيلة"], ["Boy: shirt", "ولد: قميص"], ["Girl: dress", "بنت: فستان"], ["Baby: plain top", "رضيع: قميص بسيط"]))]),
        item("memory-book", ["Memory Book", "كتاب الذكريات"], [size("20 × 20 cm", "30 × 30 cm", "A4", "A5"), f("cover", ["Cover", "الغلاف"], list(["Hard cover", "غلاف صلب"], ["Soft cover", "غلاف مرن"], ["Leather look", "شكل جلد"], ["Rings", "سلك"])), f("pages", ["About how many photos", "عدد الصور تقريباً"], list("20", "40", "60", "80"))]),
        item("photo-prints", ["Photo prints", "طباعة صور"], [size("10 × 15 cm (4 × 6 in)", "13 × 18 cm (5 × 7 in)", "20 × 25 cm (8 × 10 in)", "A4", "A3"), f("finish", ["Finish", "التشطيب"], list(["Gloss", "لامع"], ["Matt", "مطفي"]))], { custom: true, shape: "frame" }),
        item("editing", ["Photo editing", "تعديل الصور"], [f("job", ["What to do", "المطلوب"])]),
        item("restoration", ["Old photo restoration", "ترميم الصور القديمة"], [f("job", ["What to fix", "ما يحتاج إصلاح"])]),
        item("background", ["Background change", "تغيير الخلفية"], [f("background", ["New background", "الخلفية الجديدة"])]),
        item("collage", ["Photo collage", "كولاج صور"], [size("A4", "A3", "50 × 70 cm")], { custom: true, shape: "frame" }),
        item("framed", ["Framed photo or canvas", "صورة بإطار أو كانفاس"], [size("20 × 30 cm", "30 × 40 cm", "50 × 70 cm"), colour], { custom: true, shape: "frame", tint: BLACK }),
        own("photo-mug", ["Photo mug", "كوب بصورة"], "mug", WHITE, [colour]),
        own("photo-cushion", ["Photo cushion", "وسادة بصورة"], "cushion", WHITE, [size("35 × 35 cm", "40 × 40 cm", "45 × 45 cm")]),
        own("photo-tshirt", ["Photo T-shirt", "تيشيرت بصورة"], "tshirt", WHITE, [size("XS", "S", "M", "L", "XL", "XXL"), colour]),
        own("photo-keychain", ["Photo keychain", "ميدالية بصورة"], "keychain", WHITE, [f("made", ["Material", "الخامة"], list(["Acrylic", "أكريليك"], ["Metal", "معدن"], ["Wood", "خشب"]))]),
        own("photo-magnet", ["Photo magnet", "مغناطيس بصورة"], "magnet", WHITE, [size("8 × 6 cm", "10 × 7 cm")]),
        own("photo-clock", ["Photo wall clock", "ساعة حائط بصورة"], "clock", WHITE, [size("30 cm", "40 cm")]),
        own("photo-case", ["Phone cover with your photo", "غطاء هاتف بصورتك"], "case", WHITE, [phoneModel]),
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
        item("photocopy", ["Photocopying", "تصوير مستندات"], [size("A4", "A3"), sides], { unit: ["page", "صفحة"] }),
        item("binding", ["Binding", "تجليد"], [f("type", ["Type", "النوع"], list(["Spiral", "سلك"], ["Hard cover", "غلاف صلب"]))], { custom: true, shape: "notebook" }),
      ],
    },
  ],
  moi: [{ label: ["Ministry of Interior", "وزارة الداخلية"], items: [
    item("moi-residence", ["Residence permit (QID)", "الإقامة (البطاقة الشخصية)"], [f("job", ["Request", "الطلب"], list(["Renewal", "تجديد"], ["New", "جديد"], ["Change of details", "تعديل بيانات"], ["Lost or damaged card", "بطاقة مفقودة أو تالفة"])), f("for", ["For", "لـ"], list(["Myself", "نفسي"], ["Family", "العائلة"], ["Company staff", "موظفي الشركة"]))]),
    item("moi-family", ["Family residence", "إقامة العائلة"], [f("for", ["For", "لـ"], list(["Wife or husband", "الزوجة أو الزوج"], ["Children", "الأبناء"], ["Parents", "الوالدان"])), f("where", ["Where are they now?", "أين هم الآن؟"], list(["In Qatar", "في قطر"], ["Outside Qatar", "خارج قطر"]))]),
    item("moi-visit", ["Visit visa", "تأشيرة زيارة"], [f("kind", ["Kind of visit", "نوع الزيارة"], list(["Family", "عائلية"], ["Business", "تجارية"], ["Tourist", "سياحية"], ["Extension", "تمديد"])), f("country", ["Nationality of the visitor", "جنسية الزائر"])]),
    item("moi-traffic", ["Vehicle or driving licence", "مركبة أو رخصة قيادة"], [f("job", ["Request", "الطلب"], list(["Vehicle registration renewal", "تجديد الاستمارة"], ["Transfer of ownership", "نقل ملكية"], ["Driving licence renewal", "تجديد رخصة القيادة"], ["Lost plate or card", "لوحة أو بطاقة مفقودة"]))]),
    item("moi-address", ["National address", "العنوان الوطني"], [f("job", ["Request", "الطلب"], list(["Add my address", "إضافة عنواني"], ["Change my address", "تعديل عنواني"]))]),
    item("moi-certificate", ["Certificates and reports", "شهادات وتقارير"], [f("which", ["Which one?", "أي شهادة؟"], list(["Police clearance (good conduct)", "حسن سيرة وسلوك"], ["Entry and exit report", "كشف دخول وخروج"], ["Another certificate", "شهادة أخرى"]))]),
  ] }],
  labour: [{ label: ["Ministry of Labour", "وزارة العمل"], items: [
    item("lab-permit", ["Work permit", "تصريح عمل"], [f("job", ["Request", "الطلب"], list(["New", "جديد"], ["Renewal", "تجديد"], ["Cancellation", "إلغاء"])), f("people", ["How many workers?", "عدد العمال"])]),
    item("lab-recruit", ["Recruitment approval", "موافقة استقدام"], [f("jobs", ["Jobs and numbers", "المهن والأعداد"]), f("country", ["From which country?", "من أي دولة؟"])]),
    item("lab-contract", ["Employment contract", "عقد عمل"], [f("job", ["Request", "الطلب"], list(["New contract", "عقد جديد"], ["Changed contract", "تعديل عقد"], ["Authentication request", "طلب تصديق"])), f("language", ["Language", "اللغة"], list(["Arabic and English", "عربي وإنجليزي"], ["Arabic", "العربية"]))]),
    item("lab-change", ["Change of employer", "تغيير جهة العمل"], [f("who", ["You are", "أنت"], list(["The worker", "العامل"], ["The new company", "الشركة الجديدة"], ["The present company", "الشركة الحالية"]))]),
    item("lab-occupation", ["Change of occupation", "تغيير المهنة"], [f("from", ["Job now and new job", "المهنة الحالية والجديدة"])]),
    item("lab-wps", ["WPS salary file", "ملف الرواتب WPS"], [f("people", ["How many staff?", "عدد الموظفين"]), f("often", ["How often?", "كم مرة؟"], list(["Every month", "كل شهر"], ["Once", "مرة واحدة"]))]),
  ] }],
  hukoomi: [{ label: ["Hukoomi and other e-services", "حكومي وخدمات إلكترونية أخرى"], items: [
    item("huk-health", ["Health card", "البطاقة الصحية"], [f("job", ["Request", "الطلب"], list(["Renewal", "تجديد"], ["New", "جديد"], ["Change of health centre", "تغيير المركز الصحي"])), f("people", ["How many people?", "عدد الأشخاص"])]),
    item("huk-utility", ["Water and electricity", "الكهرباء والماء"], [f("job", ["Request", "الطلب"], list(["Open an account", "فتح حساب"], ["Move house", "نقل"], ["Close an account", "إغلاق حساب"]))]),
    item("huk-rent", ["Rental contract", "عقد إيجار"], [f("job", ["Request", "الطلب"], list(["Type a contract", "طباعة عقد"], ["Registration papers", "أوراق التسجيل"], ["Renewal", "تجديد"])), f("place", ["Kind of property", "نوع العقار"], list(["Home", "سكني"], ["Shop or office", "محل أو مكتب"], ["Store or land", "مخزن أو أرض"]))]),
    item("huk-school", ["School registration", "تسجيل مدرسي"], [f("grade", ["Class or age", "الصف أو العمر"])]),
    item("huk-login", ["Tawtheeq login help", "المساعدة في حساب توثيق"], [f("for", ["For", "لـ"], list(["Myself", "نفسي"], ["My company", "شركتي"]))]),
    item("huk-other", ["Another e-service", "خدمة إلكترونية أخرى"], [f("which", ["Which service?", "أي خدمة؟"])]),
  ] }],
  company: [{ label: ["Company formation and renewal", "تأسيس الشركات وتجديدها"], items: [
    item("co-new", ["Open a new company", "تأسيس شركة جديدة"], [f("what", ["What will it do?", "ما نشاطها؟"]), f("partners", ["Partners", "الشركاء"], list(["One owner", "مالك واحد"], ["Two partners", "شريكان"], ["Three or more", "ثلاثة أو أكثر"], ["Branch of a foreign company", "فرع لشركة أجنبية"])), f("place", ["Do you have a place?", "هل لديك مقر؟"], list(["Yes", "نعم"], ["Not yet", "ليس بعد"]))]),
    item("co-name", ["Trade name", "الاسم التجاري"], [f("names", ["Names you like, best first", "الأسماء المفضلة بالترتيب"])]),
    item("co-licence", ["Commercial licence", "الرخصة التجارية"], [f("job", ["Request", "الطلب"], list(["New", "جديدة"], ["Renewal", "تجديد"], ["Move to a new address", "نقل العنوان"])), f("place", ["Kind of place", "نوع المقر"], list(["Shop", "محل"], ["Office", "مكتب"], ["Store or workshop", "مخزن أو ورشة"]))]),
    item("co-renew", ["Renew CR and licence", "تجديد السجل والرخصة"], [f("ends", ["When does it end?", "متى تنتهي؟"])]),
    item("co-change", ["Change company details", "تعديل بيانات الشركة"], [f("what", ["What changes?", "ما الذي يتغير؟"], list(["Partner or share", "شريك أو حصة"], ["Activity", "النشاط"], ["Name", "الاسم"], ["Manager", "المدير"], ["Address", "العنوان"]))]),
    item("co-estab", ["Establishment card", "بطاقة المنشأة"], [f("job", ["Request", "الطلب"], list(["New", "جديدة"], ["Renewal", "تجديد"], ["Change of signatory", "تغيير المفوض"]))]),
    item("co-tax", ["Tax registration papers", "أوراق التسجيل الضريبي"], [f("job", ["Request", "الطلب"], list(["Registration", "تسجيل"], ["Papers for my accountant", "أوراق للمحاسب"]))]),
    item("co-start", ["Start-up pack: stamp, papers, sign, website", "باقة البداية: ختم وأوراق ولوحة وموقع"], [f("needs", ["What do you need?", "ماذا تحتاج؟"])]),
  ] }],
  attest: [{ label: ["Attestation", "التصديق"], items: [
    item("at-certificate", ["Certificate attestation", "تصديق الشهادات"], [f("which", ["Certificate", "الشهادة"], list(["Degree or diploma", "شهادة جامعية أو دبلوم"], ["Marriage", "زواج"], ["Birth", "ميلاد"], ["School", "مدرسية"], ["Another", "أخرى"])), f("from", ["Issued in", "صادرة من"], list(["Qatar", "قطر"], ["Another country", "دولة أخرى"]))]),
    item("at-commercial", ["Company papers", "أوراق الشركات"], [f("which", ["Paper", "المستند"], list(["Invoice", "فاتورة"], ["Certificate of origin", "شهادة منشأ"], ["Contract or authorisation", "عقد أو تفويض"], ["Another", "أخرى"]))]),
    item("at-embassy", ["Embassy forms", "نماذج السفارات"], [f("which", ["Which embassy?", "أي سفارة؟"]), f("why", ["What for?", "الغرض"], list(["Passport renewal", "تجديد جواز"], ["Certificate", "شهادة"], ["Visa", "تأشيرة"], ["Another", "أخرى"]))]),
  ] }],
  digital: [
    { label: ["Websites and apps", "المواقع والتطبيقات"], items: [
      item("website", ["Website", "موقع إلكتروني"], [f("kind", ["Kind", "النوع"], list(["Company website", "موقع شركة"], ["Landing page", "صفحة هبوط"], ["Booking site", "موقع حجوزات"], ["New design for an old site", "تجديد موقع قديم"])), f("language", ["Language", "اللغة"], list(["Arabic and English", "عربي وإنجليزي"], ["English", "الإنجليزية"], ["Arabic", "العربية"])), f("pages", ["About how many pages?", "عدد الصفحات تقريباً"], list("1", "5", "10", "20+"))]),
      item("online-store", ["Online store", "متجر إلكتروني"], [f("products", ["How many products?", "عدد المنتجات"], list("20", "50", "200", "500+")), f("pay", ["Payment", "الدفع"], list(["Cash on delivery", "عند الاستلام"], ["Card and cash", "بطاقة ونقد"])), f("what", ["What do you sell?", "ماذا تبيع؟"])]),
      item("mobile-app", ["Mobile app", "تطبيق جوال"], [f("for", ["Phones", "الهواتف"], list(["Android and iPhone", "أندرويد وآيفون"], ["Android", "أندرويد"], ["iPhone", "آيفون"])), f("what", ["What should it do?", "ماذا يفعل؟"])]),
      item("web-care", ["Website care", "صيانة موقع"], [f("job", ["Request", "الطلب"], list(["Monthly care", "صيانة شهرية"], ["One repair", "إصلاح واحد"], ["Move to new hosting", "نقل الاستضافة"])), f("address", ["Address of the site", "عنوان الموقع"])]),
    ] },
    { label: ["Marketing", "التسويق"], items: [
      item("social-plan", ["Social media plan", "خطة التواصل الاجتماعي"], [f("apps", ["Pages", "الصفحات"], list(["Instagram and Facebook", "إنستغرام وفيسبوك"], ["TikTok and Snapchat", "تيك توك وسناب شات"], ["All of them", "كلها"], ["LinkedIn", "لينكدإن"])), f("posts", ["Posts a week", "منشورات أسبوعياً"], list("2", "3", "5", "7"))]),
      item("ads-run", ["Run my ads", "إدارة إعلاناتي"], [f("apps", ["Where?", "أين؟"], list(["Google", "جوجل"], ["Instagram and Facebook", "إنستغرام وفيسبوك"], ["TikTok and Snapchat", "تيك توك وسناب شات"], ["Advise me", "انصحني"])), f("budget", ["Monthly budget, QAR", "الميزانية الشهرية بالريال"])]),
      item("seo-plan", ["Google search (SEO)", "الظهور في جوجل SEO"], [f("job", ["Request", "الطلب"], list(["Check my site", "فحص موقعي"], ["Monthly work", "عمل شهري"], ["Write articles", "كتابة مقالات"])), f("address", ["Address of the site", "عنوان الموقع"])]),
      item("marketing-plan", ["Marketing plan", "خطة تسويق"], [f("goal", ["What do you want more of?", "ماذا تريد أن يزيد؟"], list(["Calls and messages", "المكالمات والرسائل"], ["Visits to the shop", "زيارات المحل"], ["Online sales", "المبيعات أونلاين"], ["Company clients", "عملاء الشركات"]))]),
      item("google-profile", ["Google Maps profile", "ملف خرائط جوجل"], [f("job", ["Request", "الطلب"], list(["New listing", "إضافة جديدة"], ["Correct my listing", "تصحيح بياناتي"], ["More branches", "فروع إضافية"]))]),
    ] },
    { label: ["Design and content", "التصميم والمحتوى"], items: [
      item("logo-brand", ["Logo and brand", "شعار وهوية"], [f("job", ["Request", "الطلب"], list(["Logo only", "شعار فقط"], ["Logo, cards and letterhead", "شعار وكروت وورق رسمي"], ["Full brand with signs", "هوية كاملة مع اللوحات"])), f("name", ["Name to show", "الاسم المطلوب"])]),
      item("video-photo", ["Photos or video", "تصوير أو فيديو"], [f("what", ["What do we film?", "ماذا نصور؟"], list(["Products", "منتجات"], ["Food", "طعام"], ["Shop or project", "محل أو مشروع"], ["Company film", "فيلم شركة"])), f("use", ["For", "لـ"], list(["Instagram and TikTok", "إنستغرام وتيك توك"], ["Website", "الموقع"], ["Print", "الطباعة"]))]),
    ] },
    { label: ["Business set-up", "تجهيز الأعمال"], items: [
      item("domain-email", ["Domain and company email", "نطاق وبريد شركة"], [f("name", ["Name you want", "الاسم المطلوب"]), f("boxes", ["Mailboxes", "صناديق البريد"], list("1", "3", "5", "10+"))]),
      item("whatsapp-setup", ["WhatsApp Business setup", "إعداد واتساب للأعمال"], [f("job", ["Request", "الطلب"], list(["New set-up", "إعداد جديد"], ["Add a catalogue", "إضافة كتالوج"], ["Shared inbox for a team", "صندوق مشترك لفريق"]))]),
      item("pos-system", ["Till and stock system", "نظام كاشير ومخزون"], [f("for", ["For", "لـ"], list(["Shop", "محل"], ["Restaurant or cafe", "مطعم أو مقهى"], ["Salon", "صالون"], ["Workshop", "ورشة"])), f("tills", ["How many tills?", "عدد أجهزة الكاشير"], list("1", "2", "3+"))]),
    ] },
  ],
};

/** The picture of a product, 640 by 640. */
export { itemPicture };

// Which shop each page shows. A page can show more than one.
export const pageShops = {
  "/mobile-computer-qatar": ["mobile", "computer", "repair"],
  "/mobile-accessories-shop-qatar": ["mobile"],
  "/computer-accessories-shop-qatar": ["computer"],
  "/mobile-computer-repair-qatar": ["repair"],
  "/typing-center-qatar": ["typing", "moi", "labour", "hukoomi", "company", "attest"],
  "/government-services-qatar": ["moi", "labour", "hukoomi", "company", "attest"],
  "/moi-services-qatar": ["moi"],
  "/ministry-of-labour-services-qatar": ["labour"],
  "/hukoomi-services-qatar": ["hukoomi"],
  "/company-formation-qatar": ["company"],
  "/document-attestation-qatar": ["attest"],
  "/translation-services-qatar": ["typing"],
  ...Object.fromEntries(businessGroup("digital").map((d) => [d.to, ["digital"]])),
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
  moi: ["Ministry of Interior", "وزارة الداخلية"],
  labour: ["Ministry of Labour", "وزارة العمل"],
  hukoomi: ["Hukoomi e-services", "خدمات حكومي"],
  company: ["Company formation", "تأسيس الشركات"],
  attest: ["Attestation", "التصديق"],
  digital: ["Digital services", "الخدمات الرقمية"],
  furniture: ["Custom furniture", "أثاث حسب الطلب"],
};
