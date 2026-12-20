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
      ["Add products, text or pictures. Drag them from the list on to the picture. Products fit themselves to the floor and light of your photo.", "أضف المنتجات والنصوص والصور، واسحبها من القائمة إلى الصورة لتتلاءم مع أرضية صورتك وإضاءتها."],
      ["Set the style, colour and size, then add, merge or split rows and columns. Open the doors, see the whole room in 3D, switch to a pencil sketch or record a 3D video.", "حدد النوع واللون والمقاس، ثم أضف الصفوف والأعمدة أو ادمجها أو قسّمها. افتح الأبواب وشاهد الغرفة كاملة بعرض ثلاثي الأبعاد أو كرسم بالقلم أو سجّل فيديو."],
      ["Open the preview to print the drawings with sizes, or make a quotation from your design.", "افتح المعاينة لطباعة الرسومات مع المقاسات، أو أنشئ عرض سعر من تصميمك."],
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
  {
    to: "/get-quotation-qatar",
    steps: [
      ["Choose the services you need, or bring a design or calculation with you.", "اختر الخدمات التي تحتاجها أو أحضر تصميمك أو حساباتك."],
      ["Add sizes, quantities and where the work is. The quotation writes itself.", "أضف المقاسات والكميات وموقع العمل ليُكتب عرض السعر تلقائياً."],
      ["Save it as a PDF and send it to us on WhatsApp. We confirm the prices.", "احفظه بصيغة PDF وأرسله إلينا عبر واتساب لنؤكد الأسعار."],
    ],
    photoOf: "/terms",
    label: ["Get a Quotation", "احصل على عرض سعر"],
    title: ["Get a Quotation Online in Qatar", "عرض سعر عبر الإنترنت في قطر"],
    description: [
      "Make a quotation for construction, interiors, printing or shop services in Doha in minutes. Add sizes and pictures, save the PDF and send it to us.",
      "أنشئ عرض سعر لأعمال البناء والديكور والطباعة وخدمات المتاجر في الدوحة خلال دقائق. أضف المقاسات والصور واحفظه بصيغة PDF وأرسله إلينا.",
    ],
  },
  {
    to: "/quotation-invoice-receipt-maker-qatar",
    steps: [
      ["Type your business details and add your logo once.", "اكتب بيانات نشاطك وأضف شعارك مرة واحدة."],
      ["Fill in the customer and the items. Totals and the amount in words are worked out for you.", "أدخل بيانات العميل والبنود، وتُحسب المجاميع والمبلغ كتابةً تلقائياً."],
      ["Save, share or print it. Turn a quotation into an invoice, and an invoice into a receipt.", "احفظه أو شاركه أو اطبعه، وحوّل عرض السعر إلى فاتورة والفاتورة إلى سند قبض."],
    ],
    photoOf: "/typing-center-qatar",
    label: ["Quotation, Invoice and Receipt Maker", "إنشاء عروض الأسعار والفواتير والسندات"],
    title: ["Quotation, Invoice and Money Receipt Maker", "إنشاء عرض سعر وفاتورة وسند قبض"],
    description: [
      "Make quotations, invoices and money receipts in English or Arabic with your own logo. Automatic totals and amount in words, saved as PDF for free.",
      "أنشئ عروض الأسعار والفواتير وسندات القبض بالعربية أو الإنجليزية بشعارك الخاص، مع حساب المجاميع والمبلغ كتابةً وحفظها بصيغة PDF مجاناً.",
    ],
  },
  {
    to: "/cv-maker-qatar",
    steps: [
      ["Choose a layout and type your details.", "اختر الشكل واكتب بياناتك."],
      ["Watch the CV fill in beside the form, in English or Arabic.", "شاهد السيرة الذاتية تكتمل بجانب النموذج بالعربية أو الإنجليزية."],
      ["Save it as a PDF or picture, share it or print it.", "احفظها بصيغة PDF أو كصورة أو شاركها أو اطبعها."],
    ],
    photoOf: "/typing-center-qatar",
    label: ["CV Maker", "إنشاء السيرة الذاتية"],
    title: ["Free CV Maker for Jobs in Qatar", "إنشاء سيرة ذاتية مجاناً للعمل في قطر"],
    description: [
      "Make a CV in English or Arabic with your photo, visa status and licence. Three clean layouts, saved as PDF or picture, free and without an account.",
      "أنشئ سيرة ذاتية بالعربية أو الإنجليزية مع صورتك وحالة الإقامة والرخصة. ثلاثة أشكال واضحة تُحفظ بصيغة PDF أو كصورة مجاناً وبدون حساب.",
    ],
  },
  {
    to: "/letter-maker-qatar",
    steps: [
      ["Choose the kind of letter and the language.", "اختر نوع الخطاب واللغة."],
      ["Replace the words in [brackets] with your own details.", "استبدل الكلمات بين [الأقواس] ببياناتك."],
      ["Save it as a PDF, share it or print it.", "احفظه بصيغة PDF أو شاركه أو اطبعه."],
    ],
    photoOf: "/typing-center-qatar",
    label: ["Letter Maker", "كتابة الخطابات"],
    title: ["Letter Maker in English and Arabic", "كتابة الخطابات بالعربية والإنجليزية"],
    description: [
      "Write job applications, leave requests, salary certificate and NOC requests, authorisations and resignations in English or Arabic, then save the PDF.",
      "اكتب طلبات التوظيف والإجازة وشهادة الراتب وعدم الممانعة والتفويض والاستقالة بالعربية أو الإنجليزية ثم احفظها بصيغة PDF.",
    ],
  },
  {
    to: "/passport-photo-maker-qatar",
    steps: [
      ["Take a photo facing the camera, or choose one.", "التقط صورة مواجهة للكاميرا أو اختر واحدة."],
      ["Choose the size and background colour. The head is placed for you.", "اختر المقاس ولون الخلفية، ويُضبط الرأس تلقائياً."],
      ["Save one photo for online forms, or a sheet to print and cut.", "احفظ صورة واحدة للنماذج الإلكترونية أو ورقة للطباعة والقص."],
    ],
    photoOf: "/photo-studio-qatar",
    label: ["Passport Photo Maker", "صور جواز السفر"],
    title: ["Passport Size Photo Maker Online", "إنشاء صورة شخصية لجواز السفر"],
    description: [
      "Turn a phone photo into a passport size photo with a white or blue background. Choose 35x45 mm, 2x2 inch and more, then save it or print a full sheet.",
      "حوّل صورة الهاتف إلى صورة شخصية بخلفية بيضاء أو زرقاء بمقاس 35×45 مم أو 2×2 بوصة وغيرها، ثم احفظها أو اطبع ورقة كاملة.",
    ],
  },
  {
    to: "/background-remover-qatar",
    steps: [
      ["Choose a photo and say what is in it.", "اختر صورة وحدد ما بداخلها."],
      ["Correct the edges with the eraser or bring parts back.", "صحح الحواف بالممحاة أو استرجع الأجزاء."],
      ["Keep it transparent, or add a colour or your own background, then save it.", "اتركها شفافة أو أضف لوناً أو خلفية من جهازك ثم احفظها."],
    ],
    photoOf: "/photo-studio-qatar",
    label: ["Background Remover", "إزالة خلفية الصور"],
    title: ["Remove a Photo Background Online", "إزالة خلفية الصورة عبر الإنترنت"],
    description: [
      "Remove the background from photos of people, products, logos and signatures. It works on your own device, so the photo is never uploaded.",
      "أزل الخلفية من صور الأشخاص والمنتجات والشعارات والتوقيعات. تعمل الأداة على جهازك فلا تُرفع الصورة إلى أي مكان.",
    ],
  },
  {
    to: "/image-resize-pdf-tools-qatar",
    steps: [
      ["Choose one or more pictures.", "اختر صورة أو أكثر."],
      ["Set the size in pixels or the file size in KB, and the type.", "حدد المقاس بالبكسل أو حجم الملف بالكيلوبايت ونوع الملف."],
      ["Save them, or put them all in one PDF.", "احفظها أو اجمعها كلها في ملف PDF واحد."],
    ],
    photoOf: "/printing-services-qatar",
    label: ["Image Resizer and PDF Maker", "تصغير الصور وتحويلها إلى PDF"],
    title: ["Resize Images and Make a PDF Online", "تصغير الصور وإنشاء ملف PDF"],
    description: [
      "Resize, compress and convert pictures to JPG, PNG or WebP under the KB limit a form asks for, or join several pictures into one PDF.",
      "غيّر مقاس الصور واضغطها وحوّلها إلى JPG أو PNG أو WebP بالحجم المطلوب في النماذج، أو اجمع عدة صور في ملف PDF واحد.",
    ],
  },
];

/** Tools shown first on the pages of the services they belong to. */
const office = ["/cv-maker-qatar", "/letter-maker-qatar", "/quotation-invoice-receipt-maker-qatar", "/image-resize-pdf-tools-qatar"];
const pictures = ["/passport-photo-maker-qatar", "/background-remover-qatar", "/image-resize-pdf-tools-qatar"];
export const relatedTools = {
  "/typing-printing-studio-qatar": [...office.slice(0, 3), ...pictures],
  "/typing-center-qatar": [...office, "/passport-photo-maker-qatar"],
  "/printing-services-qatar": [...pictures, "/quotation-invoice-receipt-maker-qatar", "/cv-maker-qatar"],
  "/photo-studio-qatar": pictures,
};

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
  "/electrical-services-qatar": ["electric", "lights", "track"],
  "/handyman-services-qatar": ["manpower"],
  "/ac-maintenance-qatar": ["ac", "ac", "split"],
  "/hvac-services-qatar": ["ac", "ac", "cassette"],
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
  "/stairs-service-qatar": ["stairs", "stairs", "beam"],
  "/lighting-work-qatar": ["lighting", "lights", "pendant"],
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
