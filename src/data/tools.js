// The planning tools: their pages, and which tool each service page shows.
// Plain data only (no JSX): scripts/prerender.mjs imports it too.

/** Tool pages. Texts are [english, arabic] pairs; photoOf borrows a banner. */
export const toolPages = [
  {
    to: "/tools",
    photoOf: "/about-us",
    label: ["All Tools", "جميع الأدوات"],
    title: ["Free Planning and Design Tools", "أدوات مجانية للتخطيط والتصميم"],
    description: [
      "Free online tools for homes and offices in Qatar: preview a custom product on your photo, calculate materials, measure and draw a floor plan.",
      "أدوات مجانية للمنازل والمكاتب في قطر: معاينة المنتج على صورتك، وحساب المواد، والقياس، ورسم مخطط الغرفة.",
    ],
  },
  {
    to: "/design-your-product-qatar",
    steps: [
      ["Upload a clear photo, or use the sample picture.", "ارفع صورة واضحة أو استخدم الصورة النموذجية."],
      ["Add products, text or pictures. Drag them into place and move them up or down in Layers.", "أضف المنتجات والنصوص والصور، ثم اسحبها إلى مكانها وحركها للأعلى أو للأسفل من الطبقات."],
      ["Set the style, colour and size, then add, merge or split rows and columns. Open the 3D view to turn the product round.", "حدد النوع واللون والمقاس، ثم أضف الصفوف والأعمدة أو ادمجها أو قسّمها. افتح العرض ثلاثي الأبعاد لتدوير المنتج."],
      ["Open the preview to print the drawings with sizes, or send them to us on WhatsApp for a quote.", "افتح المعاينة لطباعة الرسومات مع المقاسات، أو أرسلها إلينا عبر واتساب للحصول على عرض سعر."],
    ],
    photoOf: "/wallpaper-installation-qatar",
    label: ["Product Designer", "مصمم المنتجات"],
    title: ["Design Your Product Online in Qatar", "صمم منتجك عبر الإنترنت في قطر"],
    description: [
      "Design kitchen cabinets, TV units, wardrobes, curtains, doors, furniture and printing on your own photo, then turn each product round in 3D.",
      "صمم خزائن المطبخ والتلفزيون والملابس والستائر والأبواب والأثاث والمطبوعات على صورتك، ثم شاهد كل منتج من جميع الجهات بعرض ثلاثي الأبعاد.",
    ],
  },
  {
    to: "/material-calculator-qatar",
    steps: [
      ["Measure the length, width and height of each room.", "قِس طول كل غرفة وعرضها وارتفاعها."],
      ["Enter the sizes to see areas and quantities.", "أدخل المقاسات لعرض المساحات والكميات."],
      ["Add your own prices for a total, or ask us for a quote.", "أضف أسعارك لعرض المجموع أو اطلب منا عرض سعر."],
    ],
    photoOf: "/painting-services-qatar",
    label: ["Material Calculators", "حاسبات المواد"],
    title: ["Building Material Calculators Qatar", "حاسبات مواد البناء في قطر"],
    description: [
      "Work out paint, tiles, flooring, curtains, gypsum, glass, AC size and more. Enter your room size and get quantities straight away.",
      "احسب الدهان والبلاط والأرضيات والستائر والجبس والزجاج وحجم المكيف وغيرها. أدخل المقاسات واحصل على الكميات فوراً.",
    ],
  },
  {
    to: "/measuring-tools-qatar",
    steps: [
      ["Place an object of known length in the photo, such as an A4 sheet.", "ضع في الصورة جسماً معروف الطول مثل ورقة A4."],
      ["Take the photo straight on, not from an angle.", "التقط الصورة من الأمام مباشرة وليس بزاوية."],
      ["Set the known length and drag the lines over what you need to measure.", "حدد الطول المعروف واسحب الخطوط فوق ما تريد قياسه."],
    ],
    photoOf: "/carpenters-qatar",
    label: ["Measuring Tools", "أدوات القياس"],
    title: ["Online Measuring Tape, Ruler and Scale", "شريط قياس ومسطرة ومقياس رسم"],
    description: [
      "Measure from a photo, use your screen as a real-size ruler, and convert drawing scales and units between metric and feet.",
      "قِس من الصورة، واستخدم شاشتك كمسطرة بالحجم الحقيقي، وحوّل مقاييس الرسم والوحدات بين المتر والقدم.",
    ],
  },
  {
    to: "/floor-plan-drawing-qatar",
    steps: [
      ["Choose the room tool and drag on the grid, or add a room by size.", "اختر أداة الغرفة واسحب على الشبكة أو أضف غرفة بالمقاس."],
      ["Add walls, doors and notes. Lengths and areas appear by themselves.", "أضف الجدران والأبواب والملاحظات، وتظهر الأطوال والمساحات تلقائياً."],
      ["Save the picture, or send the rooms to the material calculator.", "احفظ الصورة أو أرسل الغرف إلى حاسبة المواد."],
    ],
    photoOf: "/blog",
    label: ["Drawing Notepad", "لوحة الرسم"],
    title: ["Draw a Floor Plan Online", "ارسم مخطط الغرفة عبر الإنترنت"],
    description: [
      "Sketch walls, rooms and doors on a to-scale grid with automatic lengths and areas, then download the plan or send it to our Doha team.",
      "ارسم الجدران والغرف والأبواب على شبكة بمقياس مع حساب الأطوال والمساحات تلقائياً، ثم نزّل المخطط أو أرسله إلى فريقنا في الدوحة.",
    ],
  },
];

/** Menu entries. Labels are in English; ar.js adds the Arabic ones. */
export const toolLinks = toolPages.map(({ to, label }) => ({ to, label: label[0] }));
export const getToolPage = (path) => toolPages.find((p) => p.to === path) || null;

/**
 * Tools on each service page: [calculator, product, style].
 * `calculator` is a key of src/tools/calculators.js. `product` and `style` are
 * keys of src/tools/products.js; leave them out when there is nothing to draw.
 */
export const serviceTools = {
  // Construction and maintenance
  "/construction-maintenance-qatar": ["rooms", "wall", "paint"],
  "/construction-work-qatar": ["concrete"],
  "/villa-renovation-qatar": ["rooms", "wall", "paint"],
  "/office-renovation-qatar": ["rooms", "glass", "framed"],
  "/tile-marble-works-qatar": ["tile", "floor", "tiles"],
  "/waterproofing-qatar": ["waterproof"],
  "/building-maintenance-qatar": ["rooms", "wall", "paint"],
  "/painting-services-qatar": ["paint", "wall", "paint"],
  "/plumbing-services-qatar": ["water"],
  "/electrical-services-qatar": ["electric"],
  "/handyman-services-qatar": ["manpower"],
  "/ac-maintenance-qatar": ["ac"],
  "/hvac-services-qatar": ["ac"],
  // Aluminium, glass and metal
  "/aluminium-glass-metal-works-qatar": ["glass", "door", "window"],
  "/aluminium-doors-qatar": ["glass", "door", "glazed"],
  "/aluminium-windows-qatar": ["glass", "door", "window"],
  "/glass-partitions-qatar": ["glass", "glass", "framed"],
  "/glass-doors-qatar": ["glass", "door", "glazed"],
  "/shower-glass-qatar": ["glass", "glass", "shower"],
  "/mirror-installation-qatar": ["glass", "glass", "mirror"],
  "/steel-gates-qatar": ["bars", "gate", "bars"],
  "/sliding-gates-qatar": ["bars", "gate", "slats"],
  "/automatic-gates-qatar": ["bars", "gate", "solid"],
  "/stair-railings-qatar": ["bars", "railing", "bars"],
  "/balustrades-qatar": ["bars", "railing", "glass"],
  "/pergola-works-qatar": ["shade", "shade", "pergola"],
  "/car-parking-shades-qatar": ["shade", "shade", "canopy"],
  // Tents and outdoor
  "/tents-outdoor-works-qatar": ["guests", "shade", "majlis"],
  "/tent-making-installation-qatar": ["guests", "shade", "event"],
  "/majlis-tents-qatar": ["guests", "shade", "majlis"],
  "/event-tents-qatar": ["guests", "shade", "event"],
  "/warehouse-tents-qatar": ["shade", "shade", "event"],
  "/parking-shades-qatar": ["shade", "shade", "canopy"],
  "/pergola-installation-qatar": ["shade", "shade", "pergola"],
  "/outdoor-seating-qatar": ["fit", "sofa", "majlis"],
  // Flooring and interiors
  "/flooring-interior-qatar": ["floor", "floor", "planks"],
  "/spc-flooring-qatar": ["floor", "floor", "planks"],
  "/vinyl-flooring-qatar": ["floor", "floor", "planks"],
  "/parquet-flooring-qatar": ["floor", "floor", "herringbone"],
  "/carpet-installation-qatar": ["carpet", "floor", "carpet"],
  "/wallpaper-installation-qatar": ["wallpaper", "wall", "damask"],
  "/gypsum-ceiling-qatar": ["ceiling", "ceiling", "cove"],
  "/gypsum-partition-qatar": ["partition", "wall", "paint"],
  "/false-ceiling-qatar": ["ceiling", "ceiling", "grid"],
  "/wall-panels-qatar": ["panel", "wall", "slats"],
  // Curtains and blinds
  "/curtains-blinds-qatar": ["curtain", "curtain", "wave"],
  "/blackout-curtains-qatar": ["curtain", "curtain", "wave"],
  "/bedroom-curtains-qatar": ["curtain", "curtain", "sheer"],
  "/living-room-curtains-qatar": ["curtain", "curtain", "tied"],
  "/office-curtains-qatar": ["blind", "curtain", "roller"],
  "/hotel-curtains-qatar": ["curtain", "curtain", "sheer"],
  "/wave-curtains-qatar": ["curtain", "curtain", "wave"],
  "/roller-blinds-qatar": ["blind", "curtain", "roller"],
  "/vertical-blinds-qatar": ["blind", "curtain", "vertical"],
  "/venetian-blinds-qatar": ["blind", "curtain", "venetian"],
  // Furniture
  "/furniture-qatar": ["fit", "sofa", "straight"],
  "/home-furniture-qatar": ["fit", "tv", "wall"],
  "/sofa-sets-qatar": ["fit", "sofa", "straight"],
  "/custom-beds-qatar": ["fit", "bed", "panel"],
  "/wardrobes-cabinets-qatar": ["fit", "wardrobe", "hinged"],
  "/office-furniture-qatar": ["fit", "desk", "desk"],
  "/office-tables-qatar": ["fit", "desk", "meeting"],
  "/office-chairs-qatar": ["fit", "desk", "chair"],
  // Cleaning
  "/hospitality-cleaning-qatar": ["cleaning"],
  "/housekeeping-services-qatar": ["cleaning"],
  "/office-cleaning-qatar": ["cleaning"],
  "/deep-cleaning-qatar": ["cleaning"],
  "/villa-cleaning-qatar": ["cleaning"],
  // Manpower
  "/manpower-supply-qatar": ["manpower"],
  "/general-labor-supply-qatar": ["manpower"],
  "/skilled-workers-qatar": ["manpower"],
  "/carpenters-qatar": ["manpower", "kitchen", "straight"],
  "/electricians-qatar": ["electric"],
  "/plumbers-qatar": ["water"],
  "/painters-qatar": ["paint", "wall", "paint"],
  // Events
  "/events-exhibitions-qatar": ["guests", "booth", "booth"],
  "/exhibition-booth-design-qatar": ["print", "booth", "booth"],
  "/exhibition-stall-fabrication-qatar": ["print", "booth", "booth"],
  "/kiosk-fabrication-qatar": ["print", "booth", "kiosk"],
  "/wedding-decoration-qatar": ["guests", "booth", "wedding"],
  "/stage-setup-qatar": ["guests", "booth", "stage"],
  // Digital
  "/digital-services-qatar": ["ads", "digital", "website"],
  "/website-development-qatar": ["ads", "digital", "website"],
  "/digital-marketing-qatar": ["ads", "digital", "post"],
  "/seo-services-qatar": ["ads"],
  "/online-ads-services-qatar": ["ads", "digital", "post"],
  // Shops
  "/mobile-computer-qatar": ["order", "digital", "case"],
  "/mobile-accessories-shop-qatar": ["order", "digital", "case"],
  "/computer-accessories-shop-qatar": ["order"],
  "/mobile-computer-repair-qatar": ["order"],
  "/typing-printing-studio-qatar": ["print", "print", "banner"],
  "/typing-center-qatar": ["order", "print", "card"],
  "/printing-services-qatar": ["print", "print", "tshirt"],
  "/photo-studio-qatar": ["print", "print", "frame"],
  "/lifestyle-accessories-qatar": ["order", "gift", "perfume"],
  "/perfume-attar-qatar": ["order", "gift", "perfume"],
  "/watches-qatar": ["order", "gift", "watch"],
  "/wallets-leather-qatar": ["order", "gift", "wallet"],
  "/sunglasses-qatar": ["order", "gift", "glasses"],
};
