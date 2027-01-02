// Budget sums and audience suggestions for social media ads in Qatar. The starting
// figures are rough averages for small Doha businesses; every one can be changed.

/** [key, label, how it is paid, cost (QAR per 1,000 views, or per click), click rate %, message rate %] */
export const adChannels = [
  ["meta", ["Facebook and Instagram", "فيسبوك وإنستغرام"], "view", 12, 1.2, 8],
  ["google", ["Google search", "بحث جوجل"], "click", 2.5, 5, 10],
  ["tiktok", ["TikTok", "تيك توك"], "view", 10, 1, 4],
  ["snap", ["Snapchat", "سناب شات"], "view", 8, 0.8, 4],
  ["youtube", ["YouTube", "يوتيوب"], "view", 15, 0.5, 3],
  ["x", ["X (Twitter)", "إكس (تويتر)"], "view", 14, 0.7, 3],
];

/** Works out what a budget brings. All rates are percentages. */
export function adSums({ channel, daily, days, cost, clickRate, messageRate, closeRate, sale }) {
  const [, , pay] = adChannels.find(([k]) => k === channel);
  const spend = daily * days;
  const clicks = pay === "click" ? (cost > 0 ? spend / cost : 0) : ((cost > 0 ? (spend / cost) * 1000 : 0) * clickRate) / 100;
  const views = pay === "click" ? (clickRate > 0 ? clicks / (clickRate / 100) : 0) : cost > 0 ? (spend / cost) * 1000 : 0;
  const reach = views / (pay === "click" ? 1.3 : 2.4); // people see an ad a few times
  const messages = (clicks * messageRate) / 100;
  const sales = (messages * closeRate) / 100;
  const revenue = sales * sale;
  const per = (n) => (n > 0 ? spend / n : 0);
  return {
    spend,
    views,
    reach,
    clicks,
    messages,
    sales,
    revenue,
    perClick: per(clicks),
    perMessage: per(messages),
    perSale: per(sales),
    roas: spend > 0 ? revenue / spend : 0,
  };
}

/** The budget needed for `customers` sales at the same rates. */
export const budgetFor = (customers, rates) => {
  const one = adSums({ ...rates, daily: 1, days: 1 });
  return one.sales > 0 ? customers / one.sales : 0;
};

export const areas = [
  ["doha", ["Doha", "الدوحة"]],
  ["lusail", ["Lusail", "لوسيل"]],
  ["pearl", ["The Pearl", "اللؤلؤة"]],
  ["rayyan", ["Al Rayyan", "الريان"]],
  ["wakrah", ["Al Wakrah", "الوكرة"]],
  ["daayen", ["Al Daayen", "الضعاين"]],
  ["umm-salal", ["Umm Salal", "أم صلال"]],
  ["khor", ["Al Khor", "الخور"]],
  ["industrial", ["Industrial Area", "المنطقة الصناعية"]],
  ["mesaieed", ["Mesaieed", "مسيعيد"]],
];

export const languages = [
  ["ar", ["Arabic", "العربية"]],
  ["en", ["English", "الإنجليزية"]],
  ["hi", ["Hindi", "الهندية"]],
  ["ur", ["Urdu", "الأردية"]],
  ["ml", ["Malayalam", "المالايالامية"]],
  ["bn", ["Bengali", "البنغالية"]],
  ["tl", ["Tagalog", "التاغالوغية"]],
  ["ne", ["Nepali", "النيبالية"]],
  ["ta", ["Tamil", "التاميلية"]],
];

// Interests the ad platforms offer, matched to the words in the keywords.
const interestMap = [
  [/phone|mobile|iphone|samsung|cover|charger|هاتف|جوال|موبايل|آيفون/i, [["Mobile phones", "الهواتف المحمولة"], ["Smartphones", "الهواتف الذكية"], ["Technology", "التكنولوجيا"]]],
  [/laptop|computer|pc|printer|gaming|كمبيوتر|لابتوب|طابعة/i, [["Computers", "أجهزة الكمبيوتر"], ["Video games", "ألعاب الفيديو"], ["Technology", "التكنولوجيا"]]],
  [/villa|house|home|renovat|paint|tile|ac|plumb|electric|maint|فيلا|منزل|صيانة|ترميم|دهان|تكييف/i, [["Home improvement", "تحسين المنزل"], ["Real estate", "العقارات"], ["Homeowners", "أصحاب المنازل"]]],
  [/curtain|furniture|sofa|majlis|carpet|interior|decor|ستائر|أثاث|كنب|مجلس|سجاد|ديكور/i, [["Interior design", "التصميم الداخلي"], ["Furniture", "الأثاث"], ["Home décor", "ديكور المنزل"]]],
  [/print|card|stamp|logo|design|typing|طباعة|بطاقة|ختم|شعار|تصميم/i, [["Small business", "الأعمال الصغيرة"], ["Entrepreneurship", "ريادة الأعمال"], ["Graphic design", "التصميم الجرافيكي"]]],
  [/clean|pest|laundry|تنظيف|مكافحة|غسيل/i, [["Housekeeping", "التدبير المنزلي"], ["Parenting", "الأبوة والأمومة"], ["Homeowners", "أصحاب المنازل"]]],
  [/cloth|abaya|dress|fashion|shoe|perfume|watch|sunglass|ملابس|عباية|فستان|عطر|ساعة|نظارة/i, [["Fashion", "الموضة"], ["Shopping", "التسوق"], ["Beauty", "الجمال"]]],
  [/food|restaurant|cafe|cake|sweet|مطعم|طعام|كافيه|حلويات|كيك/i, [["Food and drink", "الطعام والشراب"], ["Restaurants", "المطاعم"], ["Coffee", "القهوة"]]],
  [/tent|event|wedding|party|exhibit|خيمة|فعالية|زفاف|حفلة|معرض/i, [["Weddings", "حفلات الزفاف"], ["Events", "الفعاليات"], ["Family", "العائلة"]]],
  [/car|garage|tyre|سيارة|كراج|إطارات/i, [["Cars", "السيارات"], ["Vehicles", "المركبات"], ["Motorsport", "رياضة السيارات"]]],
  [/eid|ramadan|offer|sale|discount|عيد|رمضان|عرض|خصم|تخفيض/i, [["Shopping", "التسوق"], ["Coupons", "القسائم"], ["Online shopping", "التسوق عبر الإنترنت"]]],
];

export const interestsFor = (words) => {
  const found = interestMap.filter(([re]) => re.test(words)).flatMap(([, list]) => list);
  const seen = new Set();
  return found.filter(([en]) => !seen.has(en) && seen.add(en)).slice(0, 8);
};

/** Good times to run ads in Qatar. */
export const adTimes = [
  ["Evenings 7 pm to 11 pm, when most people are on their phones.", "المساء من 7 إلى 11 مساءً، حين يكون معظم الناس على هواتفهم."],
  ["Thursday evening, Friday and Saturday: the weekend.", "مساء الخميس والجمعة والسبت: عطلة نهاية الأسبوع."],
  ["In Ramadan, after iftar until about 1 am.", "في رمضان، بعد الإفطار حتى الواحدة صباحاً تقريباً."],
  ["Around the 25th to the 5th, when salaries are paid.", "من 25 إلى 5 من كل شهر، وقت صرف الرواتب."],
];

/** Where to put the audience in each platform's ad manager. */
export const whereToSet = {
  meta: ["Meta Ads Manager → Ad set → Audience: location, age, gender, languages and detailed targeting.", "مدير إعلانات ميتا ← مجموعة الإعلانات ← الجمهور: الموقع والعمر والجنس واللغات والاستهداف التفصيلي."],
  google: ["Google Ads → Campaign settings → Locations and languages, then Audience segments in the ad group.", "إعلانات جوجل ← إعدادات الحملة ← المواقع واللغات، ثم شرائح الجمهور في المجموعة الإعلانية."],
  tiktok: ["TikTok Ads Manager → Ad group → Targeting: location, demographics, interests and behaviours.", "مدير إعلانات تيك توك ← المجموعة الإعلانية ← الاستهداف: الموقع والفئة العمرية والاهتمامات والسلوك."],
  snap: ["Snapchat Ads Manager → Ad set → Audience: locations, demographics and Snap lifestyle categories.", "مدير إعلانات سناب شات ← مجموعة الإعلانات ← الجمهور: المواقع والفئة العمرية وفئات أسلوب الحياة."],
  youtube: ["Google Ads → Video campaign → Locations, languages, demographics and interests.", "إعلانات جوجل ← حملة فيديو ← المواقع واللغات والفئة العمرية والاهتمامات."],
  x: ["X Ads → Ad group → Targeting: locations, age, languages, interests and keywords.", "إعلانات إكس ← المجموعة الإعلانية ← الاستهداف: المواقع والعمر واللغات والاهتمامات والكلمات."],
};
