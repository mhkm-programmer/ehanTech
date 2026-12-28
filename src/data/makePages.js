// One page for every product of the typing centre, the print shop and the photo studio: the
// customer makes it live there and sends it. The words are made from shop.js, for the page
// (pages/make/MakePage.jsx), for search engines (scripts/prerender.mjs) and for the sitemap.
// Plain data only, so Node can read it too.

import { shops } from "./shop.js";
import { hasStudio, sidesOf } from "../tools/printFormats.js";

/** The shop page each group belongs to. */
const homes = { typing: "/typing-center-qatar", printing: "/printing-services-qatar", photo: "/photo-studio-qatar" };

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
  editing: ["lab", ["Correct light and colour, cut, clean up and add words to your photo, then save it or send it to us.", "عدّل الإضاءة والألوان وقص الصورة ونظفها وأضف كلمات، ثم احفظها أو أرسلها إلينا."]],
  restoration: ["restore", ["Upload the old photo and repair scratches, faded colour and blur. Send it to us for fine handwork.", "ارفع الصورة القديمة وأصلح الخدوش والألوان الباهتة والتشويش، وأرسلها إلينا للترميم اليدوي الدقيق."]],
  background: ["background", ["Take away the background and put a colour or another picture behind you.", "أزل الخلفية وضع لوناً أو صورة أخرى خلفك."]],
};
const said = (item) => item.fields.filter((q) => q.options).map((q) => [q.label, q.options.map(([, l]) => l)]);
const inside = (en) => (/^[A-Z][a-z]/.test(en) ? en[0].toLowerCase() + en.slice(1) : en);

/** What the page shows when it is shared or listed: the finished sample, 800 by 800, in public/photos. */
const pictureOf = (id, studio) => (["collage", "framed", "photo-prints"].includes(id) ? `/photos/shop/${id}.webp` : studio && id !== "photo-cushion" ? `/photos/make/${id}.webp` : null);
export const makePath = (id) => `/make/${id}-qatar`;
export const makePages = Object.keys(homes).flatMap((shop) => shops[shop].flatMap((g) => g.items.filter((i) => (hasStudio(i.id) || tools[i.id])).map((item) => {
  const [en, ar] = item.label;
  const studio = hasStudio(item.id);
  const two = sidesOf(item.id) > 1;
  const choices = said(item);
  return {
    id: item.id, picture: pictureOf(item.id, studio), shop, item, to: makePath(item.id), home: homes[shop], group: g.label, label: item.label, studio, tool: tools[item.id]?.[0], choices,
    title: studio ? [`${en}: Design Online in Qatar`, `${ar}: صمّم أونلاين في قطر`] : [`${en} in Qatar: Do It Live`, `${ar} في قطر: مباشرة`],
    description: studio
      ? [`Design ${inside(en)} live: ready layouts, your logo, photos and colours${two ? ", front and back" : ""}. See it finished, then send it to print in Doha.`, `صمّم ${ar} مباشرة: تصاميم جاهزة وشعارك وصورك وألوانك${two ? "، للوجهين" : ""}. شاهد الشكل النهائي ثم أرسله للطباعة في الدوحة.`]
      : [`${tools[item.id][1][0]}`.slice(0, 150), tools[item.id][1][1]],
    about: studio
      ? [`Pick a ready layout, type your details once and they appear in every place. Tap any word, picture or shape to move, resize, recolour or remove it. ${two ? "Do the front and the back, then see it finished. " : "Then see it finished. "}We print it in Doha and deliver across Qatar.`, `اختر تصميماً جاهزاً واكتب بياناتك مرة واحدة لتظهر في كل مكان. اضغط على أي كلمة أو صورة أو شكل لتحريكه أو تغيير حجمه ولونه أو حذفه. ${two ? "صمّم الوجه الأمامي والخلفي ثم شاهد الشكل النهائي. " : "ثم شاهد الشكل النهائي. "}نطبعه في الدوحة ونوصله إلى جميع أنحاء قطر.`]
      : tools[item.id][1],
  };
})));
const byId = new Map(makePages.map((p) => [p.id, p]));
const byPath = new Map(makePages.map((p) => [p.to, p]));
export const getMakePage = (key) => byId.get(key) || byPath.get(key) || null;
/** The products of a shop page that have a page of their own. */
export const makeFor = (path) => makePages.filter((p) => p.home === path || path === "/typing-printing-studio-qatar");
