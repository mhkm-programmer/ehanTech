// The PDF company profiles on the Portfolio page. scripts/make-profiles.mjs
// writes the files (npm run profiles). Every text is an [english, arabic] pair.
import { designs } from "./designs.js";

const file = (name) => ({ en: `/downloads/ehan-tech-${name}.pdf`, ar: `/downloads/ehan-tech-${name}-ar.pdf` });

export const profiles = [
  {
    // Every ready 3D design, by kind; made from designs.js and scripts/designs.pack.
    book: true,
    file: file("design-book"),
    title: ["Design Book", "كتاب التصاميم"],
    text: [`${designs.length} designs in one PDF: kitchens, wardrobes, majlis, doors, gates, tents, shops, signs, gifts, flats and villas, each with its size and a link to change it.`, `${designs.length} تصميماً في ملف PDF واحد: مطابخ وخزائن ومجالس وأبواب وبوابات وخيام ومحلات ولافتات وهدايا وشقق وفلل، مع المقاس ورابط لتعديل كل تصميم.`],
  },
  {
    file: file("construction-interiors"),
    title: ["Construction and interiors", "البناء والديكور الداخلي"],
    text: ["Building, maintenance, aluminium and glass, tents, flooring, ceilings, curtains and furniture.", "البناء والصيانة والألمنيوم والزجاج والخيام والأرضيات والأسقف والستائر والأثاث."],
    about: [
      "Ehan Tech builds, renovates and furnishes villas, offices and shops across Qatar. Civil works, aluminium and glass, interiors, curtains and furniture come from one company, so you deal with one team from the first measurement to the handover.",
      "تبني إيهان تيك الفلل والمكاتب والمتاجر وتجددها وتؤثثها في أنحاء قطر. أعمال البناء والألمنيوم والزجاج والديكور والستائر والأثاث من شركة واحدة، فتتعامل مع فريق واحد من أول قياس حتى التسليم.",
    ],
    photo: "/construction-work-qatar",
    divisions: ["/construction-maintenance-qatar", "/aluminium-glass-metal-works-qatar", "/tents-outdoor-works-qatar", "/flooring-interior-qatar", "/curtains-blinds-qatar", "/furniture-qatar"],
    photos: ["project-2", "majlis1", "cabinet-1", "door1", "curtain1", "tv-wall3", "office-1", "bed"],
  },
  {
    file: file("business-services"),
    title: ["Business services", "خدمات الأعمال"],
    text: ["Cleaning and housekeeping, group work, events and exhibitions.", "التنظيف والتدبير المنزلي وأعمال الفريق والفعاليات والمعارض."],
    about: [
      "Ehan Tech keeps offices and villas clean, takes on whole jobs with its team, and builds booths, kiosks and stages for events in Qatar. Book one visit, one job or a regular contract.",
      "تتولى إيهان تيك تنظيف المكاتب والفلل وإنجاز الأعمال الكاملة بفريقها وبناء الأجنحة والأكشاك والمسارح للفعاليات في قطر. اطلب زيارة واحدة أو عملاً واحداً أو عقداً دورياً.",
    ],
    photo: "/office-renovation-qatar",
    // Another page's photo for a division, where its own shows foreign signs.
    bands: { "/group-work-qatar": "/carpenters-qatar", "/events-exhibitions-qatar": "/stage-setup-qatar" },
    divisions: ["/group-work-qatar", "/events-exhibitions-qatar"],
  },
  {
    file: file("digital-services"),
    title: ["Digital services", "الخدمات الرقمية"],
    text: ["Websites, search, social media and online ads for companies in Qatar.", "المواقع الإلكترونية ومحركات البحث ووسائل التواصل والإعلانات للشركات في قطر."],
    about: [
      "Ehan Tech builds websites in Arabic and English and helps customers find them on Google and social media. One team looks after the site, the content and the ads.",
      "تبني إيهان تيك مواقع إلكترونية بالعربية والإنجليزية وتساعد العملاء على الوصول إليها عبر جوجل ووسائل التواصل. فريق واحد يتابع الموقع والمحتوى والإعلانات.",
    ],
    photo: "/digital-services-qatar",
    divisions: ["/digital-services-qatar"],
    large: true,
  },
  {
    file: file("retail-shops"),
    title: ["Retail and shops", "المتاجر والتجزئة"],
    text: ["Phones and computers, typing and printing, photo studio, perfume, watches and accessories.", "الهواتف والكمبيوتر والطباعة واستوديو التصوير والعطور والساعات والإكسسوارات."],
    about: [
      "Visit the shop in Souq Al Haraz, Najma for phones, computers and repairs, typing and printing, ID photos, perfume, watches, leather goods and sunglasses.",
      "زر المتجر في سوق الحراج بمنطقة نجمة للهواتف وأجهزة الكمبيوتر والتصليح والطباعة والصور الرسمية والعطور والساعات والجلديات والنظارات الشمسية.",
    ],
    photo: "/mobile-accessories-shop-qatar",
    divisions: ["/mobile-computer-qatar", "/typing-printing-studio-qatar", "/lifestyle-accessories-qatar"],
  },
];
