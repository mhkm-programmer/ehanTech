import { navGroups } from "./navigation.js";
import { site } from "./site.js";

// Company facts shared by Home, About and the Arabic service pages.
// Every text is an [english, arabic] pair; show it with t().
const divisions = navGroups.flatMap((g) => g.divisions);

export const figures = [
  { value: site.founded.slice(0, 4), label: ["registered in Doha, 23 February", "سنة التسجيل في الدوحة، 23 فبراير"] },
  { value: String(divisions.length), label: ["divisions in one company", "قسماً في شركة واحدة"] },
  { value: String(divisions.reduce((n, d) => n + d.items.length, 0)), label: ["services across Qatar", "خدمة في أنحاء قطر"] },
];

export const steps = [
  { title: ["Tell us what you need", "أخبرنا بما تحتاجه"], text: ["Call, WhatsApp or email with photos, a drawing or a short description.", "اتصل أو أرسل عبر واتساب أو البريد صوراً أو مخططاً أو وصفاً قصيراً."] },
  { title: ["Site visit", "زيارة الموقع"], text: ["We visit anywhere in Qatar to measure, check the site and agree the scope.", "نزورك في أي مكان في قطر لأخذ المقاسات وفحص الموقع والاتفاق على نطاق العمل."] },
  { title: ["Clear written quote", "عرض سعر مكتوب وواضح"], text: ["You get an itemised quotation with materials and timeline.", "تستلم عرض سعر مفصلاً يشمل المواد والمدة الزمنية."] },
  { title: ["Delivery and handover", "التنفيذ والتسليم"], text: ["Our team carries out the work, cleans up and walks you through it.", "ينفذ فريقنا العمل وينظف الموقع ويراجع معك النتيجة."] },
];

export const registration = [
  { label: ["Commercial name", "الاسم التجاري"], value: [site.name, site.arabicName] },
  { label: ["Arabic name", "الاسم بالإنجليزية"], value: [site.arabicName, site.name] },
  { label: ["Established", "تاريخ التأسيس"], value: ["23 February 2025", "23 فبراير 2025"] },
  { label: ["Head office", "المقر الرئيسي"], value: ["Souq Al Haraz, Najma, Doha, Qatar", "سوق الحراج، نجمة، الدوحة، قطر"] },
];

export const credentials = [
  { name: ["Ministry of Municipality & Environment", "وزارة البلدية والبيئة"], note: ["Contracting licence", "رخصة مقاولات"] },
  { name: ["Qatar Civil Defence", "الدفاع المدني القطري"], note: ["Safety approval", "اعتماد السلامة"] },
  { name: ["ISO 9001:2015", "ISO 9001:2015"], note: ["Quality management", "إدارة الجودة"] },
  { name: ["ISO 45001:2018", "ISO 45001:2018"], note: ["Occupational health and safety", "الصحة والسلامة المهنية"] },
];

export const leadership = [
  { name: ["Eng. Ahmed Al-Mansouri", "م. أحمد المنصوري"], role: ["Managing Director", "المدير العام"] },
  { name: ["Mohammed Hassan", "محمد حسن"], role: ["Projects Director", "مدير المشاريع"] },
  { name: ["Sarah Khalid", "سارة خالد"], role: ["Head of Interiors", "رئيسة قسم الديكور"] },
  { name: ["Rashid Al-Thani", "راشد آل ثاني"], role: ["Operations Manager", "مدير العمليات"] },
];

export const groupIntros = {
  "Construction & Interiors": [
    "Civil works and maintenance, aluminium and glass, tents and shades, flooring, ceilings, curtains and furniture for villas, offices and shops.",
    "أعمال البناء والصيانة والألمنيوم والزجاج والخيام والمظلات والأرضيات والأسقف والستائر والأثاث للفلل والمكاتب والمتاجر.",
  ],
  "Business Services": [
    "Cleaning and housekeeping, skilled and general manpower, exhibition stands and events, plus websites and online marketing for Qatar companies.",
    "التنظيف والتدبير المنزلي، والعمالة الماهرة والعامة، وأجنحة المعارض والفعاليات، والمواقع الإلكترونية والتسويق الرقمي للشركات في قطر.",
  ],
  "Shops & Retail": [
    "Phones, computers and repairs, typing and printing, a photo studio, and lifestyle shopping for perfume, watches, wallets and sunglasses.",
    "الهواتف والكمبيوتر والتصليح، والطباعة والخدمات المكتبية، واستوديو التصوير، والعطور والساعات والمحافظ والنظارات الشمسية.",
  ],
};
