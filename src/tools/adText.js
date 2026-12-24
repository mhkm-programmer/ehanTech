// Ad wording for each platform, cut to the lengths each one shows without "See more".
// Template-based, like the post writer: the customer's words fill fixed sentences.

/** [key, platform, [fields: [key, label, limit, count]]] */
export const platforms = [
  ["meta", ["Facebook and Instagram", "فيسبوك وإنستغرام"], [["primary", ["Primary text", "النص الأساسي"], 125, 2], ["headline", ["Headline", "العنوان"], 40, 2], ["description", ["Description", "الوصف"], 30, 1]]],
  ["google", ["Google Search", "بحث جوجل"], [["headline", ["Headlines", "العناوين"], 30, 6], ["description", ["Descriptions", "الأوصاف"], 90, 2]]],
  ["tiktok", ["TikTok", "تيك توك"], [["text", ["Ad text", "نص الإعلان"], 100, 2]]],
  ["snap", ["Snapchat", "سناب شات"], [["headline", ["Headline", "العنوان"], 34, 2], ["brand", ["Brand name", "اسم العلامة"], 25, 1]]],
  ["x", ["X (Twitter)", "إكس (تويتر)"], [["post", ["Post", "المنشور"], 280, 1]]],
  ["youtube", ["YouTube", "يوتيوب"], [["title", ["Video title", "عنوان الفيديو"], 100, 2]]],
];

export const ctas = [
  ["order", ["Order now", "اطلب الآن"]],
  ["whatsapp", ["Message us on WhatsApp", "راسلنا على واتساب"]],
  ["call", ["Call now", "اتصل الآن"]],
  ["shop", ["Shop now", "تسوق الآن"]],
  ["book", ["Book now", "احجز الآن"]],
  ["visit", ["Visit our shop", "زر متجرنا"]],
];

const cut = (s, n) => {
  const text = s.replace(/\s+/g, " ").trim();
  if (text.length <= n) return text;
  const short = text.slice(0, n);
  const at = short.lastIndexOf(" ");
  return (at > n * 0.5 ? short.slice(0, at) : short).replace(/[,.;:·-]+$/, "");
};
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/** All the lines for every platform. f = { what, name, offer, place, phone, cta } (cta in the right language). */
export function adLines(f, lang) {
  const ar = lang === "ar";
  const what = f.what.trim() || (ar ? "منتجاتنا" : "our products");
  const name = f.name.trim() || (ar ? "متجرنا" : "Our shop");
  const offer = f.offer.trim();
  const place = f.place.trim() || (ar ? "الدوحة" : "Doha");
  const phone = f.phone.trim();
  const cta = f.cta;
  const W = ar ? what : cap(what);
  const pick = ar
    ? {
        primary: [`${W} في ${place}${offer ? ` - ${offer}` : ""}. ${cta}!`, `تبحث عن ${what}؟ ${name} في ${place}${offer ? `، ${offer}` : ""}. ${cta}${phone ? ` ${phone}` : ""}`],
        headline: [`${W}${offer ? ` - ${offer}` : ` في ${place}`}`, `${name}: ${what}`, `${what} بأسعار مناسبة`, `${cta} - ${name}`, `توصيل في ${place}`, `${offer || "عروض هذا الأسبوع"}`],
        description: [`${offer || `${what} لدى ${name}`}`, `خدمة سريعة وأسعار مناسبة في ${place}. ${cta}${phone ? ` على ${phone}` : ""}.`],
        text: [`${W}${offer ? ` ${offer}` : ""} لدى ${name} في ${place}. ${cta}!`, `${offer || "عرض محدود"} على ${what} 🔥 ${cta}`],
        brand: [name],
        post: [`${W} لدى ${name} في ${place}${offer ? `، ${offer}` : ""}. ${cta}${phone ? `: ${phone}` : ""} #قطر #${place.replace(/\s+/g, "")}`],
        title: [`${W} في ${place} | ${name}`, `${offer ? `${offer}: ` : ""}${what} لدى ${name}`],
      }
    : {
        primary: [`${W} in ${place}${offer ? ` - ${offer}` : ""}. ${cta}!`, `Looking for ${what}? ${name} in ${place}${offer ? `, ${offer}` : ""}. ${cta}${phone ? ` ${phone}` : ""}`],
        headline: [`${W}${offer ? ` - ${offer}` : ` in ${place}`}`, `${name}: ${W}`, `${W} at fair prices`, `${cta} - ${name}`, `Delivery in ${place}`, `${offer ? cap(offer) : "Offers this week"}`],
        description: [`${offer ? cap(offer) : `${W} at ${name}`}`, `Fast service and fair prices in ${place}. ${cta}${phone ? ` on ${phone}` : ""}.`],
        text: [`${W}${offer ? ` ${offer}` : ""} at ${name}, ${place}. ${cta}!`, `${offer ? cap(offer) : "Limited offer"} on ${what} 🔥 ${cta}`],
        brand: [name],
        post: [`${W} at ${name}, ${place}${offer ? `, ${offer}` : ""}. ${cta}${phone ? `: ${phone}` : ""} #Qatar #${place.replace(/\s+/g, "")}`],
        title: [`${W} in ${place} | ${name}`, `${offer ? `${cap(offer)}: ` : ""}${W} at ${name}`],
      };
  return Object.fromEntries(
    platforms.map(([key, , fields]) => [
      key,
      fields.map(([field, label, limit, count]) => [field, label, limit, (pick[field] || []).slice(0, count).map((s) => cut(s, limit))]),
    ]),
  );
}
