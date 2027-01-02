// One page for every product of the shops: the customer makes it live there, or chooses the
// model and options, and sends it. The words are made from shop.js, for the page
// (pages/make/MakePage.jsx), for search engines (scripts/prerender.mjs) and for the sitemap.
// Plain data only, so Node can read it too.

import { itemPicture, shops } from "./shop.js";
import { hasStudio, sidesOf } from "../tools/printFormats.js";

/** The shop page each group belongs to. */
const homes = { typing: "/typing-center-qatar", printing: "/printing-services-qatar", photo: "/photo-studio-qatar" };
/** The shops whose products are chosen, or named, on their page. Furniture has pages of its own. */
const counters = {
  mobile: "/mobile-accessories-shop-qatar", computer: "/computer-accessories-shop-qatar", repair: "/mobile-computer-repair-qatar",
  perfume: "/perfume-attar-qatar", watch: "/watches-qatar", sunglasses: "/sunglasses-qatar", wallet: "/wallets-leather-qatar",
};

/**
 * What is not printed to a design is made with one of the free tools, right on its page:
 * item: [tool, [what the customer does, in both languages], address ending].
 */
const tools = {
  typing: ["letter", ["Choose the kind of letter, change the words and see the page at once. Save it as a PDF, or send it to us to finish.", "اختر نوع الخطاب وعدّل الكلمات وشاهد الصفحة مباشرة. احفظه بصيغة PDF أو أرسله إلينا لإكماله."]],
  "cv-service": ["cv", ["Type your details and watch the CV fill in, with your photo. Save it as a PDF, or send it to us to improve.", "اكتب بياناتك وشاهد السيرة الذاتية تمتلئ مع صورتك. احفظها بصيغة PDF أو أرسلها إلينا لتحسينها."]],
  translation: ["language", ["Type, paste or speak, and translate between 20 languages. Send longer documents to us.", "اكتب أو الصق أو تحدث وترجم بين 20 لغة، وأرسل المستندات الطويلة إلينا."]],
  forms: ["pdf", ["Open the form as a PDF, fill in the boxes, sign it and save it. Or send it to us to fill in.", "افتح النموذج بصيغة PDF واملأ الخانات ووقّعه واحفظه، أو أرسله إلينا لتعبئته."]],
  "pdf-word": ["convert", ["Change PDF to Word and Word to PDF here, or send us a scan to type again.", "حوّل PDF إلى Word والعكس هنا، أو أرسل إلينا مستنداً ممسوحاً لإعادة طباعته."]],
  "print-bw": ["pdf", ["Open your file, change or sign it, then send it to us to print.", "افتح ملفك وعدّله أو وقّعه ثم أرسله إلينا للطباعة."]],
  "print-colour": ["pdf", ["Open your file, change or sign it, then send it to us to print in colour.", "افتح ملفك وعدّله أو وقّعه ثم أرسله إلينا للطباعة الملونة."]],
  scan: ["images", ["Turn photos of your papers into one tidy PDF here, or bring them to us to scan.", "حوّل صور أوراقك إلى ملف PDF مرتب هنا، أو أحضرها إلينا للمسح."]],
  lamination: ["images", ["Prepare the page as a PDF, then send it to us to print and laminate.", "جهّز الصفحة بصيغة PDF ثم أرسلها إلينا للطباعة والتغليف."]],
  "passport-photos": ["passport", ["Take or upload a photo, choose the country and size, change the background and clothes, and get a sheet ready to print.", "التقط أو ارفع صورة واختر الدولة والمقاس وغيّر الخلفية والملابس واحصل على ورقة جاهزة للطباعة."]],
  "memory-book": ["memory", ["Add up to 80 photos at once. They are laid out on pages for you. Write under each photo, add stories and a title, choose the cover and size, then send the book to us to print.", "أضف حتى 80 صورة دفعة واحدة لترتب على الصفحات تلقائياً. اكتب تحت كل صورة وأضف قصصاً وعنواناً واختر الغلاف والمقاس ثم أرسل الكتاب إلينا للطباعة."], ["Memory Book: Make a Photo Book with Text in Qatar", "كتاب الذكريات: اصنع كتاب صور مع كلماتك في قطر"], ["Turn your photos into a printed Memory Book with your own words. Add up to 80 photos, see every page, and order on WhatsApp in Doha.", "حوّل صورك إلى كتاب ذكريات مطبوع بكلماتك. أضف حتى 80 صورة وشاهد كل صفحة واطلبه على واتساب في الدوحة."]],
  editing: ["lab", ["Correct light and colour, cut, clean up and add words to your photo, then save it or send it to us.", "عدّل الإضاءة والألوان وقص الصورة ونظفها وأضف كلمات، ثم احفظها أو أرسلها إلينا."]],
  restoration: ["restore", ["Upload the old photo and repair scratches, faded colour and blur. Send it to us for fine handwork.", "ارفع الصورة القديمة وأصلح الخدوش والألوان الباهتة والتشويش، وأرسلها إلينا للترميم اليدوي الدقيق."]],
  background: ["background", ["Take away the background and put a colour or another picture behind you.", "أزل الخلفية وضع لوناً أو صورة أخرى خلفك."]],
};
const pair = (word) => (Array.isArray(word) ? word : [word, word]);
/** What can be chosen, with the real models of each brand. */
const said = (item) => item.fields.flatMap((q) => (q.options ? [[q.label, q.options.map(([, l]) => l)]] : !q.ideas ? [] : Array.isArray(q.ideas) ? (q.ideas.length ? [[q.label, q.ideas.map(pair)]] : []) : Object.entries(q.ideas).map(([brand, names]) => [[brand, brand], names.map(pair)])));
const inside = (en) => (/^[A-Z][a-z]/.test(en) ? en[0].toLowerCase() + en.slice(1) : en);

export const makePath = (id) => getMakePage(id)?.to;
const made = Object.keys(homes).flatMap((shop) => shops[shop].flatMap((g) => g.items.filter((i) => (hasStudio(i.id) || tools[i.id])).map((item) => {
  const [en, ar] = item.label;
  const studio = hasStudio(item.id);
  const two = sidesOf(item.id) > 1;
  const choices = said(item);
  return {
    id: item.id, picture: itemPicture(item.id), shop, item, to: `/make/${item.id}-qatar`, home: homes[shop], group: g.label, label: item.label, studio, tool: tools[item.id]?.[0], choices,
    title: tools[item.id]?.[2] || (studio ? [`${en}: Design Online in Qatar`, `${ar}: صمّم أونلاين في قطر`] : [`${en} in Qatar: Do It Live`, `${ar} في قطر: مباشرة`]),
    description: tools[item.id]?.[3] || (studio
      ? [`Design ${inside(en)} live: ready layouts, your logo, photos and colours${two ? ", front and back" : ""}. See it finished, then send it to print in Doha.`, `صمّم ${ar} مباشرة: تصاميم جاهزة وشعارك وصورك وألوانك${two ? "، للوجهين" : ""}. شاهد الشكل النهائي ثم أرسله للطباعة في الدوحة.`]
      : [`${tools[item.id][1][0]}`.slice(0, 150), tools[item.id][1][1]]),
    about: studio
      ? [`Pick a ready layout, type your details once and they appear in every place. Tap any word, picture or shape to move, resize, recolour or remove it. ${two ? "Do the front and the back, then see it finished. " : "Then see it finished. "}We print it in Doha and deliver across Qatar.`, `اختر تصميماً جاهزاً واكتب بياناتك مرة واحدة لتظهر في كل مكان. اضغط على أي كلمة أو صورة أو شكل لتحريكه أو تغيير حجمه ولونه أو حذفه. ${two ? "صمّم الوجه الأمامي والخلفي ثم شاهد الشكل النهائي. " : "ثم شاهد الشكل النهائي. "}نطبعه في الدوحة ونوصله إلى جميع أنحاء قطر.`]
      : tools[item.id][1],
  };
})));
/** The words of a product that is bought, named or repaired. */
const words = (shop, item) => {
  const [en, ar] = item.label;
  const low = inside(en);
  if (shop === "repair") return {
    title: [`${en} in Qatar: Ask the Price`, `${ar} في قطر: اطلب السعر`],
    description: [`${en} for phones, laptops and other devices in Doha. Tell us the model and the problem, add a photo, and get the price before any work.`, `${ar} للهواتف واللابتوبات والأجهزة الأخرى في الدوحة. أخبرنا بالموديل والمشكلة وأضف صورة لتعرف السعر قبل بدء العمل.`],
    about: [`Choose your device, name the model and tell us what is wrong. Bring it to our shop in Doha or ask us to collect it. We check it and tell you the price before we start.`, `اختر جهازك واكتب الموديل وأخبرنا بالمشكلة. أحضره إلى محلنا في الدوحة أو اطلب استلامه. نفحصه ونخبرك بالسعر قبل أن نبدأ.`],
  };
  if (item.custom) return {
    title: /name|logo|your|engrav|personal/i.test(en) ? [`${en}: Design and Order in Qatar`, `${ar}: صمّم واطلب في قطر`] : [`${en} in Qatar: Add Your Name or Logo`, `${ar} في قطر: أضف اسمك أو شعارك`],
    description: [`See your name, logo or photo on the ${low} at once, change the colour, and order on WhatsApp. Made and delivered in Qatar.`, `شاهد اسمك أو شعارك أو صورتك على ${ar} مباشرة، وغيّر اللون، واطلب على واتساب. تجهيز وتوصيل في قطر.`],
    about: ["Type a name or add a logo or photo and it appears on the product as you go. Change the colour, move things about, then send us the design. We confirm the model, the price and the day with you.", "اكتب اسماً أو أضف شعاراً أو صورة لتظهر على المنتج مباشرة. غيّر اللون وحرّك العناصر ثم أرسل لنا التصميم. نؤكد معك الموديل والسعر والموعد."],
  };
  return {
    title: [`${en} in Qatar: Choose and Order`, `${ar} في قطر: اختر واطلب`],
    description: [`Choose the ${low} you need, with the model and options, and send the order on WhatsApp. We check it is available and reply with the price. Delivery in Qatar.`, `اختر ${ar} بالموديل والمواصفات وأرسل الطلب على واتساب. نتأكد من توفره ونرد بالسعر. التوصيل داخل قطر.`],
    about: ["Choose the brand, the model and the options, or type the exact one you want. Nothing is paid here: we check that it is available, tell you the price, and deliver it or keep it for you at the shop.", "اختر الماركة والموديل والمواصفات أو اكتب ما تريده بالضبط. لا يوجد دفع هنا: نتأكد من توفره ونخبرك بالسعر، ثم نوصله إليك أو نحفظه لك في المحل."],
  };
};
export const makePages = [...made, ...Object.keys(counters).flatMap((shop) => shops[shop].flatMap((g) => g.items.map((item) => ({
  id: item.id, picture: itemPicture(item.id), shop, item, to: `/shop/${item.id}-qatar`, home: counters[shop], group: g.label, label: item.label, studio: false, tool: undefined, choices: said(item), ...words(shop, item),
}))))];
const byId = new Map(makePages.map((p) => [p.id, p]));
const byPath = new Map(makePages.map((p) => [p.to, p]));
export const getMakePage = (key) => byId.get(key) || byPath.get(key) || null;
/** The products of a shop page that have a page of their own. */
export const makeFor = (path) => makePages.filter((p) => p.home === path || (path === "/typing-printing-studio-qatar" && homes[p.shop]) || (path === "/mobile-computer-qatar" && ["mobile", "computer", "repair"].includes(p.shop)) || (path === "/lifestyle-accessories-qatar" && ["perfume", "watch", "sunglasses", "wallet"].includes(p.shop)));
