// Arabic text. Plain data only (no JSX): scripts/prerender.mjs imports it too.
import { services } from "./servicesAr.js";
import { navGroups } from "../data/navigation.js";
import { toolPages } from "../data/tools.js";
import { getArticleByPath } from "../data/articles.js";
import { furniturePages } from "../data/furniturePages.js";
import { businessPages } from "../data/businessList.js";
import { portfolioPages, portfolioPath } from "../data/portfolio.js";

export { services };

/** Menu labels and shared words, keyed by the English text. */
export const words = {
  // Company
  "Ehan Tech": "إيهان تيك",
  "Construction and Trading Services": "كونستركشن آند تريدينغ سيرفيسز",
  "Ehan Tech Construction and Trading Services": "إيهان تيك كونستركشن آند تريدينغ سيرفيسز",
  "Shop 304, Souq Al Haraz, Building 30, Street 850, Zone 26, Najma": "محل 304، سوق الحراج، مبنى 30، شارع 850، منطقة 26، نجمة",
  "Najma, Doha": "نجمة، الدوحة",
  "Sat - Thu: 7:00 AM - 12:00 midnight": "السبت - الخميس: 7:00 ص - 12:00 منتصف الليل",
  "Friday: emergency services": "الجمعة: خدمات الطوارئ",
  "WhatsApp: open 24 hours": "واتساب: متاح 24 ساعة",
  "Delivery across Qatar. The delivery charge is added and confirmed with your order.": "توصيل في جميع أنحاء قطر. تُضاف رسوم التوصيل وتُؤكد مع طلبك.",
  // Menus
  Home: "الرئيسية",
  Company: "الشركة",
  Tools: "الأدوات",
  Documents: "المستندات",
  "About Us": "من نحن",
  "Our Services": "خدماتنا",
  Portfolio: "أعمالنا",
  Gallery: "معرض الصور",
  "News and Updates": "الأخبار والمستجدات",
  Blog: "المدونة",
  FAQ: "الأسئلة الشائعة",
  "Contact Us": "اتصل بنا",
  Construction: "البناء",
  Interiors: "الديكور والأثاث",
  Business: "خدمات الأعمال",
  Shops: "المتاجر",
  // Construction & maintenance
  "Construction & Maintenance": "البناء والصيانة",
  "Construction Work": "أعمال البناء",
  "Villa Renovation": "تجديد الفلل",
  "Office Renovation": "تجديد المكاتب",
  "Tile & Marble Works": "أعمال البلاط والرخام",
  Waterproofing: "العزل المائي",
  "Building Maintenance": "صيانة المباني",
  "Painting Services": "خدمات الدهان",
  "Plumbing Services": "خدمات السباكة",
  "Electrical Services": "خدمات الكهرباء",
  "Handyman Services": "خدمات الصيانة المنزلية",
  "AC Maintenance": "صيانة المكيفات",
  "HVAC Services": "أنظمة التكييف والتهوية",
  // Aluminium, glass & metal
  "Aluminium, Glass & Metal Works": "أعمال الألمنيوم والزجاج والمعادن",
  "Aluminium Doors": "أبواب ألمنيوم",
  "Aluminium Windows": "نوافذ ألمنيوم",
  "Glass Partitions": "قواطع زجاجية",
  "Glass Doors": "أبواب زجاجية",
  "Shower Glass": "زجاج الشاور",
  "Mirror Works": "أعمال المرايا",
  "Steel Gates": "بوابات حديد",
  "Sliding Gates": "بوابات منزلقة",
  "Automatic Gates": "بوابات أوتوماتيكية",
  "Stair Railings": "درابزين السلالم",
  Balustrades: "حواجز الشرفات",
  "Pergola Works": "أعمال البرجولات",
  "Car Parking Shades": "مظلات مواقف السيارات",
  // Tents & outdoor
  "Tents & Outdoor Works": "الخيام والأعمال الخارجية",
  "Tent Making & Installation": "تصنيع وتركيب الخيام",
  "Majlis Tents": "خيام المجالس",
  "Event Tents": "خيام المناسبات",
  "Warehouse Tents": "خيام المستودعات",
  "Parking Shades": "مظلات المواقف",
  "Pergola Installation": "تركيب البرجولات",
  "Outdoor Seating": "الجلسات الخارجية",
  // Flooring & interior
  "Flooring & Interior": "الأرضيات والديكور الداخلي",
  "SPC Flooring": "أرضيات SPC",
  "Vinyl Flooring": "أرضيات الفينيل",
  "Parquet Flooring": "أرضيات الباركيه",
  "Carpet Installation": "تركيب السجاد",
  "Wallpaper Installation": "تركيب ورق الجدران",
  "Gypsum Ceiling": "أسقف جبسية",
  "Gypsum Partition": "قواطع جبسية",
  "False Ceiling": "أسقف مستعارة",
  "Wall Panels": "ألواح الجدران",
  "Stairs Service": "أعمال السلالم والدرج",
  "Lighting Work": "أعمال الإضاءة",
  // Curtains & blinds
  "Curtains & Blinds": "الستائر والبلايند",
  "Blackout Curtains": "ستائر معتمة",
  "Bedroom Curtains": "ستائر غرف النوم",
  "Living Room Curtains": "ستائر غرف المعيشة",
  "Office Curtains": "ستائر المكاتب",
  "Hotel Curtains": "ستائر الفنادق",
  "Wave Curtains": "ستائر ويفي",
  "Roller Blinds": "ستائر رول",
  "Vertical Blinds": "ستائر عمودية",
  "Venetian Blinds": "ستائر معدنية",
  // Furniture
  Furniture: "الأثاث",
  "Home Furniture": "أثاث منزلي",
  "Sofa Sets": "أطقم الكنب",
  "Custom Beds": "أسرّة حسب الطلب",
  "Wardrobes & Cabinets": "خزائن ودواليب",
  "Office Furniture": "أثاث مكتبي",
  "Office Tables": "طاولات مكتبية",
  "Office Chairs": "كراسي مكتبية",
  // Business services
  "Cleaning and Hospitality Team": "فريق التنظيف والضيافة",
  "Housekeeping Team": "فريق التدبير المنزلي",
  "Office Cleaning Team": "فريق تنظيف المكاتب",
  "Deep Cleaning Team": "فريق التنظيف العميق",
  "Villa Cleaning Team": "فريق تنظيف الفلل",
  "Group Work": "أعمال الفريق",
  "General Work Team": "فريق الأعمال العامة",
  "Skilled Work Team": "فريق الأعمال الفنية",
  "Carpentry Team": "فريق النجارة",
  "Electrical Team": "فريق الكهرباء",
  "Plumbing Team": "فريق السباكة",
  "Painting Team": "فريق الدهان",
  "Events & Exhibitions": "الفعاليات والمعارض",
  "Exhibition Booth Design": "تصميم أجنحة المعارض",
  "Exhibition Stall Fabrication": "تصنيع أجنحة المعارض",
  "Kiosk Fabrication": "تصنيع الأكشاك",
  "Wedding Decoration": "ديكور الأعراس",
  "Stage Setup": "تجهيز المسارح",
  "Digital Services": "الخدمات الرقمية",
  "Website Development": "تطوير المواقع",
  "Digital Marketing": "التسويق الرقمي",
  "SEO Services": "تحسين محركات البحث",
  "Online Ads Services": "الإعلانات الإلكترونية",
  // Shops
  "Mobile & Computer": "الهواتف والكمبيوتر",
  "Mobile & Accessories Shop": "متجر الهواتف والإكسسوارات",
  "Computer & Accessories Shop": "متجر الكمبيوتر وملحقاته",
  "Mobile and Computer Repairing": "تصليح الهواتف والكمبيوتر",
  "Typing & Printing": "الطباعة والخدمات المكتبية",
  "Typing Center Services": "خدمات مركز الطباعة",
  "Printing Services": "خدمات المطبوعات",
  "Photo Studio": "استوديو التصوير",
  Lifestyle: "العطور والإكسسوارات",
  "Perfume & Attar": "العطور والعود",
  Watch: "الساعات",
  "Wallets & Leather": "المحافظ والجلديات",
  Sunglass: "النظارات الشمسية",
  // Places
  Doha: "الدوحة",
  Lusail: "لوسيل",
  "Al Rayyan": "الريان",
  "Al Wakrah": "الوكرة",
  "The Pearl": "اللؤلؤة",
  "West Bay": "الخليج الغربي",
  "Al Sadd": "السد",
  "Umm Salal": "أم صلال",
  "Al Khor": "الخور",
  Mesaieed: "مسيعيد",
  "Al Daayen": "الظعاين",
  "Industrial Area": "المنطقة الصناعية",
};

const companySeo = {
  "/": ["شركة بناء وديكور وتجارة في الدوحة، قطر", "تجديد وألمنيوم وأثاث وستائر وتنظيف وطباعة ومعاملات وخدمات رقمية في الدوحة، مع خدمات مجانية للجميع: وظائف ونماذج وعناوين."],
  "/about-us": ["من نحن", "تعرّف على إيهان تيك، شركة مقرها الدوحة تقدم خدمات البناء والديكور وأعمال الفريق والمتاجر في جميع أنحاء قطر."],
  "/contact": ["اتصل بنا", "اتصل بنا أو راسلنا عبر واتساب أو زر مكتبنا في نجمة بالدوحة للحصول على عرض سعر مجاني."],
  "/designs": ["تصاميم ثلاثية الأبعاد في قطر: مطابخ ومجالس ومحلات وفلل", "أكثر من 350 تصميماً ثلاثي الأبعاد جاهزاً للمطابخ والخزائن والمجالس والأبواب والخيام والمحلات واللافتات والشقق والفلل. عدّلها مجاناً واطلب السعر."],
  "/service": ["خدماتنا", "جميع خدمات إيهان تيك في قطر: البناء، الألمنيوم والزجاج، الخيام، الأرضيات، الستائر، الأثاث، التنظيف، أعمال الفريق، الفعاليات والمتاجر."],
  "/portfolio": ["أعمالنا", "نماذج من أعمال إيهان تيك في قطر: فلل ومكاتب وديكور وألمنيوم وزجاج وخيام وتجهيز فعاليات."],
  "/gallery": ["معرض الصور", "صور من أعمال إيهان تيك في قطر: مجالس وستائر ومطابخ وخزائن وأبواب وواجهات وأثاث مكتبي."],
  "/blog": ["أدلة للمنازل والمكاتب والمحلات", "أكثر من 100 دليل عملي في قطر: البناء والزجاج والأرضيات والستائر والأثاث والتنظيف والطباعة وغيرها، دليل لكل خدمة من خدماتنا."],
  "/faq": ["الأسئلة الشائعة", "إجابات عن الأسئلة المتكررة حول خدمات إيهان تيك وعروض الأسعار والضمان والدفع في قطر."],
  "/updates": ["الأخبار والمستجدات", "جديد إيهان تيك في الدوحة: خدمات جديدة وأدوات مجانية وتصاميم يمكنك طلبها وأخبار الشركة."],
  "/sitemap": ["خريطة الموقع: جميع الصفحات", "كل صفحات موقع إيهان تيك في قائمة واحدة: الخدمات والمتاجر والأدوات المجانية والأعمال والأدلة وصفحات الشركة."],
  "/terms": ["الشروط والأحكام", "الأسعار والطلبات والمنتجات حسب المقاس والتوصيل والدفع واستخدام الأدوات المجانية لدى إيهان تيك في قطر."],
  "/privacy-policy": ["سياسة الخصوصية", "كيف تستخدم إيهان تيك المعلومات التي ترسلها، وما يبقى على جهازك، وحقوقك في قطر."],
};

for (const page of toolPages) {
  words[page.label[0]] = page.label[1];
  companySeo[page.to] = [page.title[1], page.description[1]];
}

for (const f of [...furniturePages, ...businessPages]) { words[f.label[0]] = f.label[1]; companySeo[f.to] = [f.title[1], f.description[1]]; }

for (const p of portfolioPages) companySeo[portfolioPath(p)] = [`${p.title[1]}: من أعمالنا في قطر`, p.summary[1]];

const serviceLabels = {};
for (const group of navGroups)
  for (const division of group.divisions)
    for (const link of [division, ...division.items]) serviceLabels[link.to] = link.label;

/** Arabic { title, description } for a route, or null if there is none. */
export function getArabicSeo(path) {
  if (companySeo[path]) return { title: companySeo[path][0], description: companySeo[path][1] };
  if (services[path]) return { title: `${words[serviceLabels[path]]} في قطر`, description: services[path][0] };
  const article = getArticleByPath(path);
  return article ? { title: article.title[1], description: article.summary[1] } : null;
}

export const fullArabicTitle = (title) =>
  title.includes("إيهان تيك") ? title : `${title} | إيهان تيك قطر`;
