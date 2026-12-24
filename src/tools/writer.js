// Ready wording from a few keywords, in English and Arabic, with emoji that suit
// the words. Templates written by people, filled in on the device: no AI service.

export const kinds = [
  ["offer", ["Offer or sale", "عرض أو تخفيضات"]],
  ["new", ["New product or service", "منتج أو خدمة جديدة"]],
  ["opening", ["Shop opening", "افتتاح محل"]],
  ["greeting", ["Eid, Ramadan or National Day", "عيد أو رمضان أو اليوم الوطني"]],
  ["job", ["Job opening", "وظيفة شاغرة"]],
  ["thanks", ["Thank a customer", "شكر العميل"]],
  ["bio", ["Profile bio", "نبذة الملف الشخصي"]],
];

export const lengths = [["short", ["Short", "قصير"]], ["medium", ["Medium", "متوسط"]], ["long", ["Long", "طويل"]]];

// Emoji for words a post may contain. The first match wins a place.
const emojiFor = [
  [/sale|offer|discount|خصم|عرض|تخفيض/i, "🔥"], [/new|جديد/i, "✨"], [/phone|mobile|هاتف|جوال/i, "📱"], [/laptop|computer|كمبيوتر|لابتوب/i, "💻"],
  [/repair|fix|صيانة|إصلاح/i, "🛠️"], [/print|طباعة/i, "🖨️"], [/photo|camera|صور|تصوير/i, "📸"], [/perfume|oud|attar|عطر|عود/i, "🌹"],
  [/watch|ساعة/i, "⌚"], [/glasses|sunglass|نظار/i, "🕶️"], [/wallet|leather|محفظة|جلد/i, "👛"], [/furniture|sofa|bed|أثاث|كنب|سرير/i, "🛋️"],
  [/kitchen|cabinet|مطبخ|خزان/i, "🍳"], [/curtain|blind|ستائر|ستارة/i, "🪟"], [/clean|تنظيف/i, "🧽"], [/build|construction|renovation|بناء|ترميم|تجديد/i, "🏗️"],
  [/paint|دهان/i, "🎨"], [/ac|air ?condition|تكييف/i, "❄️"], [/tent|خيمة|خيام/i, "⛺"], [/event|wedding|فعالية|زفاف|عرس/i, "🎉"],
  [/gift|هدية|هدايا/i, "🎁"], [/delivery|توصيل/i, "🚚"], [/eid|عيد/i, "🌙"], [/ramadan|رمضان/i, "🌙"], [/national day|اليوم الوطني|qatar|قطر/i, "🇶🇦"],
  [/job|hiring|vacanc|وظيف|توظيف/i, "💼"], [/coffee|قهوة/i, "☕"], [/food|restaurant|طعام|مطعم/i, "🍽️"], [/car|سيارة/i, "🚗"], [/love|حب/i, "❤️"],
];
export const emojiSets = [
  [["Sales", "المبيعات"], ["🔥", "💥", "🏷️", "💯", "🛍️", "⚡", "🎯", "✅"]],
  [["Celebration", "الاحتفال"], ["🎉", "🎊", "🥳", "✨", "🌟", "🎁", "🎈", "💐"]],
  [["Qatar and Islam", "قطر والمناسبات"], ["🇶🇦", "🌙", "🕌", "🤲", "⭐", "🐪", "🌴", "☕"]],
  [["Business", "الأعمال"], ["💼", "📞", "📍", "🕒", "📩", "🤝", "📈", "🏢"]],
  [["Shop", "المتجر"], ["📱", "💻", "🖨️", "📸", "⌚", "🕶️", "🌹", "🛋️"]],
  [["Faces", "الوجوه"], ["😊", "😍", "🙏", "👍", "👏", "😎", "🤩", "❤️"]],
];

/** Emoji that suit `text`, up to `max`. */
export const suggestEmoji = (text, max = 3) => {
  const found = [];
  for (const [re, e] of emojiFor) if (re.test(text) && !found.includes(e)) found.push(e);
  return found.slice(0, max);
};

const tidy = (s) => s.replace(/\s+([,.!?،])/g, "$1").replace(/ {2,}/g, " ").trim();
const tags = (words, place) =>
  [...new Set([...words.map((w) => w.replace(/[^\p{L}\p{N}]/gu, "")).filter((w) => w.length > 2).slice(0, 4), place.replace(/\s+/g, ""), "Qatar"])]
    .filter(Boolean)
    .map((w) => `#${w}`)
    .join(" ");

/**
 * Wording for a post. `f` holds name (shop), what (product or keywords),
 * extra (price, dates or details), contact and place.
 */
export function compose(kind, f, lang, length = "medium") {
  const name = f.name || (lang === "ar" ? "متجرنا" : "our shop");
  const what = f.what || (lang === "ar" ? "منتجاتنا" : "our products");
  const extra = f.extra ? ` ${lang === "ar" ? f.extra : f.extra.charAt(0).toUpperCase() + f.extra.slice(1)}` : "";
  const place = f.place || (lang === "ar" ? "الدوحة" : "Doha");
  const contact = f.contact ? (lang === "ar" ? `للطلب والاستفسار: ${f.contact}` : `Order or ask: ${f.contact}`) : "";
  const e = suggestEmoji(`${kind} ${f.what} ${f.extra}`, 3);
  const [e1 = "✨", e2 = "✅", e3 = "📍"] = e;

  const en = {
    offer: [`${e1} ${what}: special offer at ${name}!${extra}`, `Visit us in ${place} or message us before it ends. ${e2}`, `Limited stock, first come first served. Prices include our usual friendly service.`],
    new: [`${e1} New at ${name}: ${what}.${extra}`, `Come and see it in ${place}, or message us for photos and the price. ${e2}`, `We test everything before it leaves the shop and help you set it up.`],
    opening: [`${e1} ${name} is now open in ${place}!`, `${what}.${extra} We look forward to welcoming you. ${e2}`, `Opening week: ask about our welcome offers.`],
    greeting: [`${e1} ${what} from all of us at ${name}.`, `Wishing you and your family happiness and blessings.${extra}`, `Thank you for being part of our story in ${place}.`],
    job: [`${e1} ${name} is hiring: ${what}.${extra}`, `Based in ${place}. Send your CV on WhatsApp with the job title. ${e2}`, `Experience in Qatar is a plus. Short-listed people will be contacted.`],
    thanks: [`${e1} Thank you for choosing ${name}!`, `We hope you enjoy your ${what}.${extra} ${e2}`, `Your feedback helps us serve ${place} better. See you again soon.`],
    bio: [`${e1} ${name} · ${what}`, `${e3} ${place}${extra}`, `${e2} Fast service · Fair prices`],
  };
  const ar = {
    offer: [`${e1} عرض خاص على ${what} لدى ${name}!${extra}`, `زورونا في ${place} أو راسلونا قبل انتهاء العرض. ${e2}`, `الكمية محدودة، والأولوية للأسبق، مع خدمتنا المعتادة.`],
    new: [`${e1} جديد لدى ${name}: ${what}.${extra}`, `تفضلوا بزيارتنا في ${place} أو راسلونا للصور والسعر. ${e2}`, `نفحص كل منتج قبل التسليم ونساعدك في تجهيزه.`],
    opening: [`${e1} تم افتتاح ${name} في ${place}!`, `${what}.${extra} يسعدنا استقبالكم. ${e2}`, `في أسبوع الافتتاح اسألوا عن عروض الترحيب.`],
    greeting: [`${e1} ${what} من أسرة ${name}.`, `نتمنى لكم ولعائلاتكم السعادة والبركة.${extra}`, `شكراً لكونكم جزءاً من قصتنا في ${place}.`],
    job: [`${e1} ${name} تعلن عن وظيفة: ${what}.${extra}`, `مقر العمل ${place}. أرسل سيرتك الذاتية على واتساب مع اسم الوظيفة. ${e2}`, `الخبرة في قطر ميزة، وسنتواصل مع المرشحين فقط.`],
    thanks: [`${e1} شكراً لاختياركم ${name}!`, `نتمنى أن ينال ${what} إعجابكم.${extra} ${e2}`, `ملاحظاتكم تساعدنا على خدمة ${place} بشكل أفضل.`],
    bio: [`${e1} ${name} · ${what}`, `${e3} ${place}${extra}`, `${e2} خدمة سريعة · أسعار مناسبة`],
  };
  const lines = (lang === "ar" ? ar : en)[kind];
  const count = length === "short" ? 1 : length === "medium" ? 2 : 3;
  const body = lines.slice(0, count).map(tidy);
  if (contact && kind !== "bio") body.push(`📞 ${contact}`);
  if (length === "long" && kind !== "bio") body.push("", tags(`${f.what} ${name}`.split(/\s+/), place));
  return body.join("\n");
}

/* ── Avatars ─────────────────────────────────────────── */

export const avatarColours = ["#8A1538", "#1F3A5F", "#2E5A3A", "#6B4E9B", "#B5651D", "#1F1D24", "#0F766E", "#BE185D"];

/** The first letters of up to two words: "Ehan Tech" → "ET". */
export const initialsOf = (text) =>
  text
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => [...w][0])
    .join("")
    .toUpperCase();

/** Draws a round or square avatar with initials or an emoji. */
export function drawAvatar(canvas, { text, emoji, colour, shape = "circle", style = "solid", size = 512 }) {
  canvas.width = size;
  canvas.height = size;
  const c = canvas.getContext("2d");
  c.clearRect(0, 0, size, size);
  c.save();
  c.beginPath();
  if (shape === "circle") c.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
  else c.roundRect(0, 0, size, size, size * 0.18);
  c.clip();
  if (style === "gradient") {
    const g = c.createLinearGradient(0, 0, size, size);
    g.addColorStop(0, colour);
    g.addColorStop(1, "#111111");
    c.fillStyle = g;
  } else c.fillStyle = style === "light" ? "#F4F1EC" : colour;
  c.fillRect(0, 0, size, size);
  if (style === "light") {
    c.lineWidth = size * 0.04;
    c.strokeStyle = colour;
    c.stroke();
  }
  c.restore();
  const mark = emoji || text || "?";
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillStyle = style === "light" ? colour : "#FFFFFF";
  const big = emoji ? 0.55 : [...mark].length > 1 ? 0.38 : 0.5;
  c.font = `${emoji ? "" : "700 "}${Math.round(size * big)}px ${emoji ? "'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji',sans-serif" : "system-ui, 'Segoe UI', Tahoma, sans-serif"}`;
  c.fillText(mark, size / 2, size / 2 + size * 0.03);
}

/** A square picture card for a post: background, the main line and the shop name. */
export function drawCard(canvas, { title, subtitle, colour, emoji, size = 1080, rtl }) {
  canvas.width = size;
  canvas.height = size;
  const c = canvas.getContext("2d");
  const g = c.createLinearGradient(0, 0, size, size);
  g.addColorStop(0, colour);
  g.addColorStop(1, "#141414");
  c.fillStyle = g;
  c.fillRect(0, 0, size, size);
  c.fillStyle = "rgba(255,255,255,0.06)";
  c.beginPath();
  c.arc(size * 0.85, size * 0.15, size * 0.35, 0, Math.PI * 2);
  c.fill();
  c.direction = rtl ? "rtl" : "ltr";
  c.textAlign = "center";
  c.fillStyle = "#FFFFFF";
  if (emoji) {
    c.font = `${Math.round(size * 0.16)}px 'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji',sans-serif`;
    c.fillText(emoji, size / 2, size * 0.3);
  }
  // Wrap the title to fit.
  c.font = `800 ${Math.round(size * 0.075)}px system-ui, 'Segoe UI', Tahoma, sans-serif`;
  const words = (title || "").split(/\s+/);
  const rows = [];
  let row = "";
  for (const w of words) {
    const next = row ? `${row} ${w}` : w;
    if (c.measureText(next).width > size * 0.82 && row) { rows.push(row); row = w; } else row = next;
  }
  if (row) rows.push(row);
  const lineH = size * 0.095;
  const top = size * 0.55 - ((rows.length - 1) * lineH) / 2;
  rows.slice(0, 5).forEach((r, i) => c.fillText(r, size / 2, top + i * lineH));
  c.font = `600 ${Math.round(size * 0.04)}px system-ui, 'Segoe UI', Tahoma, sans-serif`;
  c.fillStyle = "rgba(255,255,255,0.85)";
  if (subtitle) c.fillText(subtitle, size / 2, size * 0.9);
}
