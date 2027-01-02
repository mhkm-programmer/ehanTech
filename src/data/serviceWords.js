// Short answers and links to related services, for the end of each service page and for the
// HTML that search engines read (scripts/prerender.mjs). Only things that are true of the company.

import { navGroups } from "./light.js";
import { getBusinessPage } from "./businessList.js";
import { areasServed } from "./navigation.js";
import { site } from "./site.js";

const divisions = navGroups.flatMap((g) => g.divisions);
const isShop = (path) => navGroups.find((g) => g.label === "Shops").divisions.some((d) => d.to === path || d.items.some((i) => i.to === path));

/** Questions people ask about any service; `name` is in the language of the page, and `inArabic` translates a word. */
export const answersFor = (path, name, inArabic) => [
  getBusinessPage(path)
    ? { q: [`How do I start with ${name}?`, `كيف أبدأ مع ${name}؟`], a: ["Choose the service on this page, answer a few questions and send it on WhatsApp or by email. We reply with the price and what we need from you before any work starts.", "اختر الخدمة من هذه الصفحة وأجب عن بعض الأسئلة وأرسلها على واتساب أو بالبريد، ونرد بالسعر وما نحتاجه منك قبل بدء العمل."] }
    : isShop(path)
    ? { q: [`How do I order from ${name}?`, `كيف أطلب من ${name}؟`], a: ["Choose the products on this page and send the list on WhatsApp or by email. We confirm the price and delivery before you pay.", "اختر المنتجات من هذه الصفحة وأرسل القائمة على واتساب أو بالبريد، ونؤكد السعر والتوصيل قبل الدفع."] }
    : { q: [`How do I get a price for ${name}?`, `كيف أحصل على سعر ${name}؟`], a: ["Send photos, sizes and your location on WhatsApp or by email. We visit the site when it is needed, then send an itemised quotation with materials and timeline.", "أرسل الصور والمقاسات وموقعك على واتساب أو بالبريد. نزور الموقع عند الحاجة ثم نرسل عرض سعر مفصلاً يشمل المواد والمدة."] },
  { q: ["Which areas of Qatar do you cover?", "ما المناطق التي تغطونها في قطر؟"], a: [`${areasServed.join(", ")} and the rest of Qatar. Our office is in Souq Al Haraz, Najma, Doha.`, `${areasServed.map(inArabic).join("، ")} وباقي مناطق قطر. مكتبنا في سوق الحراج، نجمة، الدوحة.`] },
  { q: ["When can I reach you?", "متى يمكنني التواصل معكم؟"], a: [`${site.hours}. ${site.friday}. ${site.whatsappHours}. Phone and WhatsApp: ${site.phoneDisplay}.`, `${inArabic(site.hours)}. ${inArabic(site.friday)}. ${inArabic(site.whatsappHours)}. الهاتف وواتساب: ${site.phoneDisplay}.`] },
  ...(getBusinessPage(path) ? [] : [{ q: ["Can I see a design before the work starts?", "هل يمكنني رؤية التصميم قبل بدء العمل؟"], a: ["Yes. Design it yourself in the free 3D tools on this site, or send us your idea and we agree the drawing and sizes with you first.", "نعم. صمّمه بنفسك في الأدوات المجانية ثلاثية الأبعاد في هذا الموقع، أو أرسل فكرتك ونتفق معك على الرسم والمقاسات أولاً."] }]),
];

/** Services beside this one, in the words people search with. */
export const neighbours = (path, inArabic) => {
  const home = divisions.find((d) => d.to === path || d.items.some((i) => i.to === path));
  const at = divisions.indexOf(home);
  const others = [1, 2, 3].map((n) => divisions[(at + n) % divisions.length]);
  return [...home.items, home, ...others.flatMap((d) => [d, ...d.items.slice(0, 2)])].filter((l) => l.to !== path).slice(0, 18)
    .map((l) => ({ to: l.to, words: [`${l.label} in Qatar`, `${inArabic(l.label)} في قطر`] }));
};
