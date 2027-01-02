// The planning tools: their pages, and which tool each service page shows.
// Plain data only (no JSX): scripts/prerender.mjs imports it too.

/** Tool pages. Texts are [english, arabic] pairs; photoOf borrows a banner. */
import { furniturePages } from "./furniturePages.js";
import { businessGroup } from "./businessList.js";
import { site } from "./site.js";

export const toolPages = [
  {
    to: "/tools",
    photoOf: "/about-us",
    label: ["All Tools", "جميع الأدوات"],
    title: ["All Free Online Tools for Qatar", "جميع الأدوات المجانية في قطر"],
    description: [
      "Free online tools for people and companies in Qatar: jobs, forms, addresses, CVs, invoices, cheques, PDF, photos, 3D design and home planning.",
      "أدوات مجانية للأفراد والشركات في قطر: وظائف ونماذج وعناوين وسير ذاتية وفواتير وشيكات وملفات PDF وصور وتصميم ثلاثي الأبعاد وتخطيط المنزل.",
    ],
  },
  {
    to: "/design-your-product-qatar",
    steps: [
      ["Upload a clear photo, or use the sample picture.", "ارفع صورة واضحة أو استخدم الصورة النموذجية."],
      ["Add products, text or pictures. Drag them from the list on to the picture. Products fit themselves to the floor and light of your photo.", "أضف المنتجات والنصوص والصور، واسحبها من القائمة إلى الصورة لتتلاءم مع أرضية صورتك وإضاءتها."],
      ["Tap the product again to work inside it: tap a door or shelf, slide over several to merge them, drag a line to move it, press + for another column or row.", "اضغط على المنتج مرة أخرى للعمل داخله: اضغط على باب أو رف، ومرّر فوق عدة أجزاء لدمجها، واسحب الخط لتحريكه، واضغط + لعمود أو صف آخر."],
      ["Choose another product any time. Each design waits in “My designs”; tap it to go back.", "اختر منتجاً آخر في أي وقت. كل تصميم ينتظرك في «تصاميمي»، اضغط عليه للعودة إليه."],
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
    to: "/3d-model-maker-qatar",
    steps: [
      ["Start from a whole room or choose from more than 400 products. Press play on one to see it in 3D; the one you choose takes the place of the last, or stands beside it if you like.", "ابدأ من غرفة كاملة أو اختر من أكثر من 400 منتج. اضغط زر التشغيل لمعاينة المنتج بعرض ثلاثي الأبعاد، ويحل ما تختاره محل السابق أو يوضع بجانبه."],
      ["Drag to place, push or pull any side to size, add rows and columns, cut or merge parts, and add shelves, doors, handles, legs or your own shapes.", "اسحب لتحديد المكان، وادفع أو اسحب أي جانب لتغيير المقاس، وأضف الصفوف والأعمدة، وقسّم القطع أو ادمجها، وأضف رفوفاً وأبواباً ومقابض وأرجلاً أو أشكالك الخاصة."],
      ["Choose a colour style, materials and a background, then make a realistic picture. Below the design, choose how it moves and save your 3D video.", "اختر نمط الألوان والخامات والخلفية، ثم أنشئ صورة واقعية. وأسفل التصميم اختر طريقة الحركة واحفظ الفيديو."],
      ["Send the pictures, sizes and parts list to us on WhatsApp for a price.", "أرسل الصور والمقاسات وقائمة القطع إلينا على واتساب للحصول على السعر."],
    ],
    photoOf: "/wardrobes-cabinets-qatar",
    label: ["3D Model Maker", "صانع النماذج ثلاثية الأبعاد"],
    title: ["Make Any Product in 3D Online", "صمم أي منتج بعرض ثلاثي الأبعاد"],
    description: [
      "Design L, U, half-circle or custom shape kitchens and cabinets, furniture, doors, tents and signs in 3D. Change sizes, make a 3D video and order it.",
      "صمم المطابخ والخزائن بحرف L أو U أو نصف دائرة أو بشكل خاص، والأثاث والأبواب والخيام بعرض ثلاثي الأبعاد، وغيّر المقاسات وأنشئ فيديو واطلب التصميم.",
    ],
  },
  {
    to: "/home-design-3d-qatar",
    steps: [
      ["Start from a ready room, flat, villa or building, or draw your own rooms on the plan.", "ابدأ من غرفة أو شقة أو فيلا أو مبنى جاهز، أو ارسم غرفك على المخطط."],
      ["Add doors, windows and furniture: beds, tables, chairs, cabinets, carpets, dressing tables, kitchens and more. Change every size, material and colour.", "أضف الأبواب والنوافذ والأثاث: الأسرّة والطاولات والكراسي والخزائن والسجاد والتسريحات والمطابخ وغيرها، وغيّر كل مقاس وخامة ولون."],
      ["Tap a room, door or window and use the buttons over the picture: split it, merge it, make it wider, copy it. Tap a cabinet and press “Columns and rows” to add, split, merge and drag its parts.", "اضغط على غرفة أو باب أو نافذة واستخدم الأزرار فوق الصورة للتقسيم والدمج والتوسيع والنسخ. واضغط على خزانة ثم «الأعمدة والصفوف» لإضافة أجزائها وتقسيمها ودمجها وسحبها."],
      ["See it in 3D, walk through the rooms, and save a 3D video.", "شاهده بعرض ثلاثي الأبعاد وتجوّل في الغرف واحفظ فيديو ثلاثي الأبعاد."],
      ["Save the plans as a PDF, or send the design to us on WhatsApp or email for a price.", "احفظ المخططات بصيغة PDF أو أرسل التصميم إلينا على واتساب أو بالبريد لمعرفة السعر."],
    ],
    photoOf: "/villa-renovation-qatar",
    label: ["3D Home Designer", "مصمم المنازل ثلاثي الأبعاد"],
    title: ["Design a Room, Flat or Villa in 3D", "صمّم غرفة أو شقة أو فيلا بعرض ثلاثي الأبعاد"],
    description: [
      "Free architect tool: draw a room, flat, villa or building, furnish it, change every material, walk through it in 3D and save a 3D video or PDF plans.",
      "أداة معمارية مجانية: ارسم غرفة أو شقة أو فيلا أو مبنى وأثثه وغيّر الخامات وتجوّل فيه بعرض ثلاثي الأبعاد واحفظ فيديو أو مخططات PDF.",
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
      ["Stick an A4 sheet flat on the wall, door or window you want to measure.", "ألصق ورقة A4 بشكل مستوٍ على الجدار أو الباب أو النافذة."],
      ["Open the camera and take one clear photo that shows the whole area.", "افتح الكاميرا والتقط صورة واضحة تظهر المساحة كاملة."],
      ["Shapes are measured for you. Mark any other area and send us the sizes.", "تُقاس الأشكال تلقائياً. حدد أي مساحة أخرى وأرسل لنا المقاسات."],
    ],
    photoOf: "/carpenters-qatar",
    label: ["Measuring Tools", "أدوات القياس"],
    title: ["Measure With Your Phone Camera", "القياس بكاميرا الهاتف"],
    description: [
      "Take a photo and get the size of doors, windows and walls. Also a real-size screen ruler, drawing scales and unit conversion.",
      "التقط صورة واحصل على مقاس الأبواب والنوافذ والجدران، مع مسطرة بالحجم الحقيقي وتحويل مقاييس الرسم والوحدات.",
    ],
  },
  {
    to: "/redesign-photo-qatar",
    steps: [
      ["Open a photo of a room, building, shop or cabinet, or a PDF. Tap a wall, floor, door or window to choose it, or draw round a sofa or lamp to choose all of it.", "افتح صورة غرفة أو مبنى أو محل أو خزانة أو ملف PDF. اضغط على جدار أو أرضية أو باب أو نافذة لتحديدها، أو ارسم خطاً حول كنبة أو مصباح لتحديده كاملاً."],
      ["Say what it should become: a new floor, paint, tiles, fabric, door, window or glass. You can also merge parts, split one, move it, copy it or take it away.", "اختر ماذا يصبح: أرضية جديدة أو دهان أو بلاط أو قماش أو باب أو نافذة أو زجاج. ويمكنك دمج الأجزاء أو تقسيمها أو نقلها أو نسخها أو إزالتها."],
      ["Compare before and after, save it, or send both to us for a price.", "قارن قبل وبعد، واحفظ الصورة أو أرسلها إلينا لمعرفة السعر."],
    ],
    photoOf: "/villa-renovation-qatar",
    label: ["Redesign a Photo", "إعادة تصميم صورة"],
    title: ["Redesign Your Room or Building from a Photo", "أعد تصميم غرفتك أو مبناك من صورة"],
    description: [
      "Change the floor, walls, doors, windows, glass, curtains and cabinets in your own photo. Free, and the photo stays on your device.",
      "غيّر الأرضية والجدران والأبواب والنوافذ والزجاج والستائر والخزائن في صورتك. مجاني وتبقى الصورة على جهازك.",
    ],
  },
  {
    to: "/colour-finder-qatar",
    steps: [
      ["Open a photo, or choose one colour you like.", "افتح صورة أو اختر لوناً يعجبك."],
      ["Tap the photo to pick a colour, and see the colours that go with it on a wall, door and floor.", "اضغط على الصورة لاختيار لون، وشاهد الألوان التي تناسبه على الجدار والباب والأرضية."],
      ["Copy the codes, save the colour card, or send it to us for painting or printing.", "انسخ الرموز أو احفظ بطاقة الألوان أو أرسلها إلينا للدهان أو الطباعة."],
    ],
    photoOf: "/wallpaper-installation-qatar",
    label: ["Colour Finder", "مكتشف الألوان"],
    title: ["Find Colours in a Photo and Match Your Paint", "استخرج الألوان من صورة ونسّق الدهان"],
    description: [
      "Take the colours out of any photo, get HEX, RGB, CMYK and a near RAL shade, and see matching wall, door and floor colours. Free tool.",
      "استخرج الألوان من أي صورة مع رموز HEX وRGB وCMYK وأقرب لون RAL، وشاهد ألواناً متناسقة للجدار والباب والأرضية. أداة مجانية.",
    ],
  },
  {
    to: "/work-schedule-planner-qatar",
    steps: [
      ["Choose a ready plan, such as a villa renovation or a shop fit-out.", "اختر خطة جاهزة مثل تجديد فيلا أو تجهيز محل."],
      ["Change the start date, the jobs, their days and what each one waits for. Fridays can be left out.", "غيّر تاريخ البدء والأعمال وأيامها وما تنتظره كل مرحلة، ويمكن استثناء أيام الجمعة."],
      ["Save it as a PDF or picture, or send it to us for a quotation.", "احفظها كملف PDF أو صورة أو أرسلها إلينا لعرض سعر."],
    ],
    photoOf: "/construction-work-qatar",
    label: ["Work Schedule Planner", "مخطط جدول الأعمال"],
    title: ["Plan a Renovation or Building Work Day by Day", "خطّط أعمال التجديد أو البناء يوماً بيوم"],
    description: [
      "Make a clear bar chart of your renovation, fit-out or maintenance work with start and finish dates. Ready plans, Friday off, PDF. Free.",
      "أنشئ جدولاً زمنياً واضحاً لأعمال التجديد أو التجهيز أو الصيانة بتواريخ البدء والانتهاء. خطط جاهزة واستثناء الجمعة وPDF. مجاني.",
    ],
  },
  {
    to: "/floor-plan-drawing-qatar",
    steps: [
      ["Make your own product: choose the type, shape and size, then rows, columns, shelves, sink and colours, and drag it anywhere.", "اصنع منتجك: اختر النوع والشكل والمقاس ثم الصفوف والأعمدة والرفوف والحوض والألوان، واسحبه إلى أي مكان."],
      ["Or draw rooms and walls, open your own plan (picture, PDF or DXF), and add pictures, text and over 230 things.", "أو ارسم الغرف والجدران أو افتح مخططك (صورة أو PDF أو DXF)، وأضف صوراً ونصوصاً وأكثر من 230 عنصراً."],
      ["Save the picture, or send the drawing to us for a price.", "احفظ الصورة أو أرسل الرسم إلينا لعرض سعر."],
    ],
    photoOf: "/blog",
    label: ["Drawing Notepad", "لوحة الرسم"],
    title: ["Draw Floor Plans and Furniture Online", "ارسم المخططات والأثاث عبر الإنترنت"],
    description: [
      "Draw rooms, interiors, wardrobes and kitchens to scale with ready furniture, then download the drawing or send it to our Doha team.",
      "ارسم الغرف والديكور والخزائن والمطابخ بمقياس مع أثاث جاهز، ثم نزّل الرسم أو أرسله إلى فريقنا في الدوحة.",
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
    to: "/image-tools-qatar",
    steps: [
      ["Pick a tool, or search for one such as KB, crop or signature.", "اختر أداة أو ابحث عنها مثل الحجم أو القص أو التوقيع."],
      ["Choose one or more pictures and set what you need.", "اختر صورة أو أكثر وحدد ما تحتاجه."],
      ["Save the result, with a KB limit if a form asks for one.", "احفظ النتيجة، مع حد للحجم إذا طلبه النموذج."],
    ],
    photoOf: "/photo-studio-qatar",
    label: ["Image Toolbox", "صندوق أدوات الصور"],
    title: ["Free Image Tools: KB, Resize, Crop and More", "أدوات صور مجانية: الحجم والمقاس والقص والمزيد"],
    description: [
      "Reduce a picture to 20, 50 or 100 KB, resize in pixels or cm, crop, join, add text or a logo, hide faces and make a signature. Nothing is uploaded.",
      "صغّر الصورة إلى 20 أو 50 أو 100 ك.ب، وغيّر المقاس بالبكسل أو السنتيمتر، وقص وادمج وأضف نصاً أو شعاراً، وأخفِ الوجوه وأنشئ توقيعاً. لا يُرفع أي ملف.",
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
  {
    to: "/salary-slip-wps-qatar",
    steps: [
      ["Type the salary, allowances, overtime hours and deductions.", "أدخل الراتب والبدلات وساعات العمل الإضافي والاستقطاعات."],
      ["The overtime, totals and net salary are worked out for you.", "يُحسب العمل الإضافي والمجاميع وصافي الراتب تلقائياً."],
      ["Add your logo and save the PDF, or make the WPS file for all staff. It is checked for mistakes first.", "أضف شعارك واحفظ ملف PDF، أو أنشئ ملف حماية الأجور لجميع الموظفين بعد فحص الأخطاء."],
    ],
    photoOf: "/typing-center-qatar",
    label: ["Salary Slip and WPS File", "قسيمة الراتب وملف حماية الأجور"],
    title: ["Salary Slip Maker and WPS SIF File for Qatar", "إنشاء قسيمة الراتب وملف SIF لنظام حماية الأجور في قطر"],
    description: [
      "Make salary slips with your logo, a monthly statement, and a WPS salary file (SIF) that is checked for mistakes. Check a SIF file you already have. Free.",
      "أنشئ قسائم الرواتب بشعارك وكشفاً شهرياً وملف الرواتب SIF مع فحص الأخطاء، أو افحص ملف SIF لديك مجاناً.",
    ],
  },
  {
    to: "/cheque-writer-qatar",
    steps: [
      ["Choose the country and the bank, then write who it is for, the amount and the date.", "اختر الدولة والبنك، ثم اكتب اسم المستفيد والمبلغ والتاريخ."],
      ["Once for each cheque book, press Fit it to my cheque: give its size, add a photo of a blank leaf and tap where each thing is written.", "مرة واحدة لكل دفتر شيكات اضغط اضبطه على شيكي: أدخل المقاس وأضف صورة ورقة فارغة واضغط على مكان كل كتابة."],
      ["Correct your printer once with the measuring sheet, test on plain paper, then print on the real cheque and sign it by hand.", "صحّح طابعتك مرة واحدة بورقة القياس، وجرّب على ورق عادي، ثم اطبع على الشيك الأصلي ووقّع بيدك."],
    ],
    photoOf: "/typing-center-qatar",
    label: ["Cheque Writer", "كتابة الشيكات"],
    title: ["Cheque Writing and Printing Tool for Qatar Banks", "أداة كتابة وطباعة الشيكات لبنوك قطر"],
    description: [
      "Write and print cheques for any bank in Qatar, the GCC, India, Pakistan, Bangladesh and more. Amount in words in English or Arabic. Free and private.",
      "اكتب واطبع الشيكات لأي بنك في قطر والخليج والهند وباكستان وبنغلاديش وغيرها، مع المبلغ كتابة بالعربية أو الإنجليزية. مجاني وخاص.",
    ],
  },
  {
    to: "/text-qr-barcode-tools-qatar",
    steps: [
      ["Choose a tool: Arabic or Bangla typing, text case, QR code or barcode.", "اختر الأداة: الكتابة بالعربية أو البنغالية، حالة الأحرف، رمز QR أو الباركود."],
      ["Type with the on-screen keyboard, or type Bangla with English letters.", "اكتب بلوحة المفاتيح على الشاشة، أو اكتب البنغالية بحروف إنجليزية."],
      ["Copy the text, or save the QR code or barcode as a picture.", "انسخ النص أو احفظ رمز QR أو الباركود كصورة."],
    ],
    photoOf: "/printing-services-qatar",
    label: ["Typing, QR Code and Barcode Tools", "أدوات الكتابة ورمز QR والباركود"],
    title: ["Arabic and Bangla Typing, QR Code and Barcode Maker", "الكتابة بالعربية والبنغالية وإنشاء رمز QR والباركود"],
    description: [
      "Type in Arabic or Bangla on any device, change text case and count words, and make QR codes for links, WhatsApp and Wi-Fi, and Code 128 barcodes.",
      "اكتب بالعربية أو البنغالية على أي جهاز، وغيّر حالة الأحرف واحسب الكلمات، وأنشئ رموز QR للروابط وواتساب والواي فاي وباركود Code 128.",
    ],
  },
  {
    to: "/photo-restoration-qatar",
    steps: [
      ["Take a photo of the old print with your phone, or choose a scan.", "صوّر الصورة القديمة بهاتفك أو اختر صورة ممسوحة."],
      ["Press Repair, then fine-tune dust, colour, contrast and sharpness.", "اضغط إصلاح، ثم اضبط الغبار والألوان والتباين والحدة."],
      ["Compare before and after, then save it or order a print.", "قارن قبل وبعد، ثم احفظها أو اطلب طباعتها."],
    ],
    photoOf: "/photo-studio-qatar",
    label: ["Photo Restoration", "ترميم الصور"],
    title: ["Restore Old Photos Online", "ترميم الصور القديمة عبر الإنترنت"],
    description: [
      "Clean dust and scratches, bring back faded colour, fix contrast and sharpen old photos on your phone. Free, and the photo never leaves your device.",
      "أزل الغبار والخدوش، واستعد الألوان الباهتة، واضبط التباين والحدة للصور القديمة على هاتفك مجاناً دون رفع الصورة.",
    ],
  },
  {
    to: "/print-design-quotation-qatar",
    steps: [
      ["Pick the product: business cards, bill books, stamps, banners, T-shirts and more.", "اختر المنتج: بطاقات العمل أو دفاتر الفواتير أو الأختام أو البنرات أو التيشيرتات وغيرها."],
      ["Choose the options, type your company name and add your logo. The preview shows it as printed.", "اختر الخيارات واكتب اسم شركتك وأضف شعارك، وتعرضه المعاينة كما سيُطبع."],
      ["Send the request on WhatsApp or email. We reply with the price and delivery time.", "أرسل الطلب على واتساب أو بالبريد، ونرد عليك بالسعر وموعد التسليم."],
    ],
    photoOf: "/printing-services-qatar",
    label: ["Print Design and Quotation", "تصميم المطبوعات وعرض السعر"],
    title: ["Design Your Print and Get a Quotation", "صمّم مطبوعاتك واحصل على عرض سعر"],
    description: [
      "See your business card, bill book, stamp, letterhead, banner or T-shirt with your own name and logo, then ask for a price on WhatsApp or email.",
      "شاهد بطاقة العمل أو دفتر الفواتير أو الختم أو الورق الرسمي أو البنر أو التيشيرت باسمك وشعارك، ثم اطلب السعر على واتساب أو بالبريد.",
    ],
  },
  {
    to: "/social-media-ads-manager-qatar",
    steps: [
      ["Add your campaigns, or open the sample to see how it works. Give each one a budget and dates.", "أضف حملاتك أو افتح المثال لترى طريقة العمل، وحدد ميزانية وتواريخ لكل حملة."],
      ["Type the results every few days, or paste them from a file. See the cost of each message and which campaign to stop.", "اكتب النتائج كل بضعة أيام أو الصقها من ملف، وشاهد تكلفة كل رسالة وأي حملة توقفها."],
      ["Keep the people who wrote to you, answer them on WhatsApp, and send a finished report.", "احتفظ ببيانات من راسلك ورد عليهم عبر واتساب وأرسل تقريراً جاهزاً."],
    ],
    photoOf: "/online-ads-services-qatar",
    label: ["Social Media Ads Manager", "مدير إعلانات التواصل الاجتماعي"],
    title: ["Social Media Ads Manager: Free Online Tool", "مدير إعلانات التواصل الاجتماعي: أداة مجانية"],
    description: [
      "Plan ad campaigns, budgets and posts, follow the cost of every lead, answer customers on WhatsApp and print a report. Free, in Arabic and English.",
      "خطط حملاتك وميزانياتك ومنشوراتك وتابع تكلفة كل عميل ورد عبر واتساب واطبع تقريراً. مجاناً بالعربية والإنجليزية.",
    ],
  },
  {
    to: "/social-media-ads-maker-qatar",
    steps: [
      ["Type a few keywords: what you sell, the offer and your shop name.", "اكتب بضع كلمات: ما تبيعه والعرض واسم محلك."],
      ["Pick a design, add a product photo, and save it in the size for Facebook, Instagram, TikTok, Snapchat, X or Google.", "اختر تصميماً وأضف صورة المنتج واحفظه بمقاس فيسبوك أو إنستغرام أو تيك توك أو سناب أو إكس أو جوجل."],
      ["Open Video ad to join several pictures and clips with product text, music and a voice in Arabic or English. Then copy the ad text, already cut to each platform's length.", "افتح إعلان الفيديو لجمع عدة صور ومقاطع مع نص المنتج والموسيقى وصوت بالعربية أو الإنجليزية، ثم انسخ نص الإعلان المقصوص على طول كل منصة."],
    ],
    photoOf: "/digital-marketing-qatar",
    label: ["Social Media Ads Maker", "صانع إعلانات التواصل"],
    title: ["Social Media Ads Maker", "صانع إعلانات وسائل التواصل"],
    description: [
      "Make ad pictures, video ads with voice and music, and ad text for Facebook, Instagram, Google, TikTok, Snapchat, X and YouTube. Free, in Arabic and English.",
      "أنشئ صور الإعلانات وفيديوهات بصوت وموسيقى ونصوصاً إعلانية لفيسبوك وإنستغرام وجوجل وتيك توك وسناب شات وإكس ويوتيوب، مجاناً وبالعربية والإنجليزية.",
    ],
  },
  {
    to: "/pdf-editor-qatar",
    steps: [
      ["Open a PDF or a picture, or start with an empty page.", "افتح ملف PDF أو صورة، أو ابدأ بصفحة فارغة."],
      ["Change the words that are there, add text in any language, erase, highlight, draw, sign and add pictures. Move, turn, add or delete pages.", "غيّر الكلمات الموجودة، وأضف نصاً بأي لغة، وامسح وظلل وارسم ووقّع وأضف الصور. انقل الصفحات أو دوّرها أو أضفها أو احذفها."],
      ["Save the new PDF on your device. Nothing is uploaded.", "احفظ ملف PDF الجديد على جهازك دون رفع أي شيء."],
    ],
    photoOf: "/typing-center-qatar",
    label: ["PDF Editor", "محرر PDF"],
    title: ["PDF Editor for Every Language", "محرر PDF بكل اللغات"],
    description: [
      "Edit a PDF free: change its text, type in Arabic, English, Bangla, Hindi, Urdu, Tamil and more, sign, highlight, erase, add pictures and move pages.",
      "عدّل ملفات PDF مجاناً: غيّر النص واكتب بالعربية والإنجليزية والبنغالية والهندية والأردية وغيرها، ووقّع وظلل وامسح وأضف الصور وانقل الصفحات.",
    ],
  },
  {
    to: "/pdf-word-converter-qatar",
    steps: [
      ["Choose what to do: merge, split, PDF to Word, Word to PDF, PDF to picture, picture to PDF or make a PDF smaller.", "اختر المطلوب: دمج أو تقسيم أو PDF إلى وورد أو وورد إلى PDF أو PDF إلى صورة أو صورة إلى PDF أو تصغير PDF."],
      ["Drop the files in, or tap to choose them from your phone.", "أفلت الملفات أو اضغط لاختيارها من هاتفك."],
      ["The new file is saved to your device. Nothing is uploaded.", "يُحفظ الملف الجديد على جهازك دون رفع أي شيء."],
    ],
    photoOf: "/typing-center-qatar",
    label: ["PDF, Word and Picture Converter", "محول PDF ووورد والصور"],
    title: ["PDF, Word and Picture Converter", "محول PDF ووورد والصور"],
    description: [
      "Merge and split PDFs, change PDF to Word and Word to PDF, turn pages into pictures and pictures into PDF, make PDFs smaller and convert JPG, PNG, WebP, BMP and ICO. Free, private, on your phone.",
      "ادمج ملفات PDF وقسّمها، وحوّل PDF إلى وورد ووورد إلى PDF، والصفحات إلى صور والصور إلى PDF، وصغّر حجم PDF، وحوّل JPG وPNG وWebP وBMP وICO مجاناً وبخصوصية على هاتفك.",
    ],
  },
  {
    to: "/language-converter-qatar",
    steps: [
      ["Choose typing, translation, digits, amounts in words, names or dates.", "اختر الكتابة أو الترجمة أو الأرقام أو المبالغ كتابةً أو الأسماء أو التواريخ."],
      ["Type or paste. The result appears as you type.", "اكتب أو الصق، وتظهر النتيجة أثناء الكتابة."],
      ["Copy the result, or send long documents to us for translation.", "انسخ النتيجة، أو أرسل المستندات الطويلة إلينا لترجمتها."],
    ],
    photoOf: "/typing-center-qatar",
    label: ["Typing and Language Converter", "الكتابة وتحويل اللغات"],
    title: ["Type and Convert in 20 Languages", "اكتب وحوّل بعشرين لغة"],
    description: [
      "Type or speak in Arabic, Hindi, Tamil, Filipino, Thai, Bangla, Urdu and more, translate text, change digits, write amounts in words and convert Hijri dates.",
      "اكتب أو تحدث بالعربية والهندية والتاميلية والفلبينية والتايلاندية والبنغالية والأردية وغيرها، وترجم النصوص وحوّل الأرقام والمبالغ والتاريخ الهجري.",
    ],
  },
  {
    to: "/daily-calculators-qatar",
    steps: [
      ["Pick a calculator: age and dates, end of service, loan, percentage or bill split.", "اختر الحاسبة: العمر والتواريخ، مكافأة نهاية الخدمة، القرض، النسبة المئوية أو تقسيم الفاتورة."],
      ["Fill in the numbers. Results update straight away.", "أدخل الأرقام وتظهر النتائج فوراً."],
      ["Copy the answer or share it.", "انسخ النتيجة أو شاركها."],
    ],
    photoOf: "/typing-center-qatar",
    label: ["Daily Calculators", "حاسبات يومية"],
    title: ["Daily Calculators for Qatar", "حاسبات يومية للمقيمين في قطر"],
    description: [
      "Age and days between dates, end of service gratuity under Qatar law, loan instalments, percentages and discounts, and splitting a bill. Free.",
      "احسب العمر والأيام بين تاريخين، ومكافأة نهاية الخدمة وفق القانون القطري، وأقساط القروض، والنسب والخصومات، وتقسيم الفاتورة مجاناً.",
    ],
  },
  {
    to: "/text-avatar-maker-qatar",
    steps: [
      ["Write a few keywords, such as your shop name and an offer.", "اكتب بضع كلمات مثل اسم محلك والعرض."],
      ["Pick ready-made wording, emoji, an avatar or a picture card.", "اختر صياغة جاهزة أو رموزاً تعبيرية أو صورة رمزية أو بطاقة."],
      ["Copy the text or save the picture for WhatsApp, Instagram or print.", "انسخ النص أو احفظ الصورة لواتساب أو إنستغرام أو الطباعة."],
    ],
    photoOf: "/digital-marketing-qatar",
    label: ["Text, Emoji and Avatar Maker", "صانع النصوص والرموز والصور الرمزية"],
    title: ["Write Posts, Pick Emoji and Make Avatars from Keywords", "اكتب المنشورات واختر الرموز واصنع الصور الرمزية من كلمات"],
    description: [
      "Type keywords and get ready wording for offers, greetings and job posts in English and Arabic, matching emoji, a profile avatar and a picture card.",
      "اكتب كلمات واحصل على صياغة جاهزة للعروض والتهاني والإعلانات بالعربية والإنجليزية، مع رموز تعبيرية وصورة رمزية وبطاقة مصورة.",
    ],
  },
  {
    to: "/qatar-map-places-visited",
    steps: [
      ["Choose a colour: I went, I am preparing, I plan to go, or one of your own. Then tap the places.", "اختر لوناً: ذهبت، أجهّز للذهاب، أخطط للذهاب، أو لوناً خاصاً بك، ثم اضغط على الأماكن."],
      ["Give each place its own colour and trip photo, or fill the whole area with the photo. Add text, stickers and your own pins.", "امنح كل مكان لونه وصورة رحلتك، أو املأ المنطقة كلها بالصورة. وأضف نصوصاً وملصقات وأماكنك الخاصة."],
      ["Share the picture on Instagram, Facebook, TikTok or WhatsApp, or send a link that opens your map.", "شارك الصورة على إنستغرام أو فيسبوك أو تيك توك أو واتساب، أو أرسل رابطاً يفتح خريطتك."],
    ],
    photoOf: "/contact",
    label: ["My Qatar Map", "خريطتي لقطر"],
    title: ["My Qatar Map: Places Visited and To Visit", "خريطتي لقطر: أماكن زرتها وأريد زيارتها"],
    description: ["Colour the places you visited in Qatar, each in its own colour and with its own trip photo. Add text and stickers, then share the picture. Free.", "لوّن الأماكن التي زرتها في قطر، لكل مكان لونه وصورة رحلتك. أضف نصوصاً وملصقات ثم شارك الصورة. مجاناً."],
  },
  {
    to: "/address-finder-qatar",
    steps: [
      ["Type the zone, street and building number from the blue plate, or press “My address now”.", "اكتب رقم المنطقة والشارع والمبنى من اللوحة الزرقاء، أو اضغط «عنواني الآن»."],
      ["See the building on the map and open directions in Google Maps, Waze or Apple Maps.", "شاهد المبنى على الخريطة وافتح الاتجاهات في خرائط جوجل أو Waze أو خرائط Apple."],
      ["Send it on WhatsApp, or save a card with a QR code for guests and drivers.", "أرسله عبر واتساب أو احفظ بطاقة برمز QR للضيوف والسائقين."],
    ],
    photoOf: "/contact",
    label: ["Address Finder", "الباحث عن العناوين"],
    title: ["Find an Address in Qatar: Zone, Street, Building", "ابحث عن عنوان في قطر: المنطقة والشارع والمبنى"],
    description: ["Turn zone, street and building numbers into a map location, or find the address of the place where you stand. Send it on WhatsApp or print a QR card.", "حوّل رقم المنطقة والشارع والمبنى إلى موقع على الخريطة، أو اعرف عنوان مكانك الآن. أرسله عبر واتساب أو اطبع بطاقة QR."],
  },
  {
    to: "/jobs-careers-qatar",
    steps: [
      ["Search the open jobs, or filter by work, employer and date.", "ابحث في الوظائف المتاحة، أو صفّها حسب العمل والجهة والتاريخ."],
      ["Press a job to read the advert, then apply on the employer's own site. No vacancy? Send your CV for a future job.", "اضغط على الوظيفة لقراءة الإعلان ثم قدّم في موقع جهة العمل. لا توجد وظيفة؟ أرسل سيرتك لفرصة قادمة."],
      ["The application guide writes your cover letter and emails. Our typing center can do it with you.", "دليل التقديم يكتب لك خطاب التقديم والرسائل، ويمكن لمركز الطباعة لدينا مساعدتك."],
    ],
    photoOf: "/group-work-qatar",
    label: ["Jobs in Qatar", "وظائف في قطر"],
    title: ["Jobs in Qatar: 860+ Employers, Entry Level to Manager", "وظائف في قطر: أكثر من 860 جهة عمل لكل المستويات"],
    description: ["Open jobs in Qatar read from the employers' own systems, 860+ companies, and a free cover letter, email texts and steps to apply.", "وظائف متاحة في قطر من أنظمة جهات العمل نفسها، وأكثر من 860 شركة، مع خطاب تقديم ونصوص بريد وخطوات التقديم مجاناً."],
  },
  {
    to: "/embassies-visas-qatar",
    steps: [
      ["Search the country, or filter by part of the world and how to apply.", "ابحث عن الدولة، أو صفّ حسب المنطقة وطريقة التقديم."],
      ["Open the form, papers, insurance, flight, hotel and appointment one by one, and tick each when done.", "افتح النموذج والأوراق والتأمين والطيران والفندق والموعد واحداً تلو الآخر، وضع علامة عند الانتهاء."],
      ["Save the country and your travel date to follow it under My visas. Our typing center can prepare the papers.", "احفظ الدولة وتاريخ سفرك لمتابعتها في «تأشيراتي». ويجهّز مركز الطباعة لدينا الأوراق."],
    ],
    photoOf: "/government-services-qatar",
    label: ["Embassies and Visas", "السفارات والتأشيرات"],
    title: ["Embassies in Qatar: Visa Steps, VFS, Papers, Jobs", "السفارات في قطر: خطوات التأشيرة وVFS والأوراق"],
    description: ["Embassies in Doha and how to apply: visa form, VFS appointment, papers, insurance, flight, hotel, official jobs and events for each country.", "السفارات في الدوحة وطريقة التقديم: النموذج وموعد VFS والأوراق والتأمين والطيران والفندق والوظائف الرسمية والفعاليات لكل دولة."],
  },
  {
    to: "/official-forms-links-qatar",
    steps: [
      ["Type what you need, such as health card, change of employer or a bank's name.", "اكتب ما تحتاجه مثل البطاقة الصحية أو تغيير جهة العمل أو اسم البنك."],
      ["Open the form or service on the official website.", "افتح النموذج أو الخدمة في الموقع الرسمي."],
      ["Tap the star to keep the ones you use, and send your list on WhatsApp.", "اضغط النجمة لحفظ ما تستخدمه وأرسل قائمتك عبر واتساب."],
    ],
    photoOf: "/government-services-qatar",
    label: ["Qatar Official Forms", "النماذج الرسمية في قطر"],
    title: ["Qatar Official Forms: Government and Banks", "النماذج الرسمية في قطر: الحكومة والبنوك"],
    description: ["Government, bank, electricity, health, labour and company forms in Qatar, in one list. Every link opens the official website.", "نماذج الحكومة والبنوك والكهرباء والصحة والعمل والشركات في قطر في قائمة واحدة، وكل رابط يفتح الموقع الرسمي."],
  },
  {
    to: "/free-help-qatar",
    photoOf: "/contact",
    label: site.helpName,
    title: [`${site.helpName[0]}: Free Help for Everyone in Qatar`, `${site.helpName[1]}: خدمات مجانية للجميع`],
    description: ["Jobs, forms, addresses, important numbers, renewal reminders, currency, CVs and more. Free from Ehan Tech in Doha, with no sign-up.", "وظائف ونماذج وعناوين وأرقام مهمة وتذكير بالتجديد وعملات وسير ذاتية والمزيد. مجاناً من إيهان تيك في الدوحة ودون تسجيل."],
  },
  {
    to: "/important-numbers-qatar",
    steps: [
      ["Tap a number to call it.", "اضغط على الرقم للاتصال به."],
      ["Press “Add all to my phone” to keep the whole list in your contacts.", "اضغط «أضف الكل إلى هاتفي» لحفظ القائمة في جهات الاتصال."],
      ["Send the list to family, staff or a driver on WhatsApp.", "أرسل القائمة إلى العائلة أو الموظفين أو السائق عبر واتساب."],
    ],
    photoOf: "/contact",
    label: ["Important Numbers", "أرقام مهمة"],
    title: ["Important Phone Numbers in Qatar", "أرقام الهاتف المهمة في قطر"],
    description: ["Police, ambulance, hospitals, electricity, roads, labour, taxi and metro numbers in Qatar. Tap to call, or add them all to your phone.", "أرقام الشرطة والإسعاف والمستشفيات والكهرباء والطرق والعمل والتاكسي والمترو في قطر. اضغط للاتصال أو أضفها كلها إلى هاتفك."],
  },
  {
    to: "/renewal-reminders-qatar",
    steps: [
      ["Choose the paper and type its end date.", "اختر الوثيقة واكتب تاريخ انتهائها."],
      ["See how many days are left: green is good, orange means renew now.", "شاهد الأيام المتبقية: الأخضر سارٍ والبرتقالي يعني جدّد الآن."],
      ["Add the dates to your phone calendar. It reminds you 30 days and 7 days before.", "أضف التواريخ إلى تقويم هاتفك ليذكّرك قبل 30 يوماً و7 أيام."],
    ],
    photoOf: "/government-services-qatar",
    label: ["Renewal Reminders", "تذكير بمواعيد التجديد"],
    title: ["QID, Passport and Car Renewal Reminders in Qatar", "تذكير بتجديد الإقامة والجواز والاستمارة في قطر"],
    description: ["Keep the end dates of your QID, passport, licence, Istimara and rental contract in one list, and add alarms to your phone calendar. Free.", "احتفظ بتواريخ انتهاء البطاقة والجواز والرخصة والاستمارة وعقد الإيجار في قائمة واحدة، وأضف تنبيهات إلى تقويم هاتفك. مجاناً."],
  },
  {
    to: "/currency-converter-qatar",
    steps: [
      ["Type the amount.", "اكتب المبلغ."],
      ["Choose the two currencies, or tap one in the list.", "اختر العملتين أو اضغط على عملة في القائمة."],
      ["Compare with the rate your exchange house offers before you send money.", "قارن بالسعر الذي يعرضه محل الصرافة قبل إرسال المال."],
    ],
    photoOf: "/contact",
    label: ["Currency Converter", "محوّل العملات"],
    title: ["Qatari Riyal Rate Today: Currency Converter", "سعر الريال القطري اليوم: محوّل العملات"],
    description: ["Convert Qatari riyals to Indian, Pakistani, Nepali and Sri Lankan rupees, taka, pesos, pounds, dollars and 160 other currencies. Updated once a day.", "حوّل الريال القطري إلى الروبية والتاكا والبيزو والجنيه والدولار وأكثر من 160 عملة. تحديث يومي."],
  },
  {
    to: "/new-in-qatar-checklist",
    steps: [
      ["Read the steps from top to bottom.", "اقرأ الخطوات من الأعلى إلى الأسفل."],
      ["Tick what is done. Your browser remembers it.", "ضع علامة على ما أنجزته ويتذكره متصفحك."],
      ["Open the link beside a step for the form, the tool or our help.", "افتح الرابط بجانب كل خطوة للوصول إلى النموذج أو الأداة أو مساعدتنا."],
    ],
    photoOf: "/moi-services-qatar",
    label: ["New in Qatar Checklist", "قائمة القادم الجديد"],
    title: ["New in Qatar? Your First Steps Checklist", "جديد في قطر؟ قائمة خطواتك الأولى"],
    description: ["What to do in your first weeks in Qatar: SIM card, medical, QID, National Address, bank, flat, health card and licence. Tick each step as you finish.", "ماذا تفعل في أسابيعك الأولى في قطر: الشريحة والفحص الطبي والبطاقة والعنوان الوطني والبنك والسكن والبطاقة الصحية والرخصة. ضع علامة على كل خطوة."],
  },
  {
    to: "/home-check-qatar",
    steps: [
      ["Walk through the home and press “Good” or “To repair” for each item.", "تجوّل في المنزل واضغط «سليم» أو «يحتاج إصلاحاً» لكل بند."],
      ["Write what is wrong and add photos.", "اكتب المشكلة وأضف صوراً."],
      ["Save the PDF, sign it with the other side, and ask us for a repair price if you like.", "احفظ ملف PDF ووقّعه مع الطرف الآخر، واطلب منا سعر الإصلاح إن أردت."],
    ],
    photoOf: "/building-maintenance-qatar",
    label: ["Home Check Report", "تقرير فحص المنزل"],
    title: ["Flat and Villa Check Before You Move, with PDF Report", "فحص الشقة أو الفيلا قبل الانتقال مع تقرير PDF"],
    description: ["Check a flat or villa before you move in or out: walls, AC, water, electricity and doors. Add photos and save a report for the landlord and tenant.", "افحص الشقة أو الفيلا قبل الاستلام أو التسليم: الجدران والمكيف والماء والكهرباء والأبواب. أضف صوراً واحفظ تقريراً للمالك والمستأجر."],
  },
];

/** The tools menu, in groups. */
export const toolGroups = [
  { label: ["Living in Qatar", "الحياة في قطر"], tools: ["/jobs-careers-qatar", "/embassies-visas-qatar", "/official-forms-links-qatar", "/address-finder-qatar", "/important-numbers-qatar", "/renewal-reminders-qatar", "/currency-converter-qatar", "/new-in-qatar-checklist", "/home-check-qatar", "/qatar-map-places-visited", "/free-help-qatar"] },
  { label: ["Design and plan", "التصميم والتخطيط"], tools: ["/home-design-3d-qatar", "/3d-model-maker-qatar", "/redesign-photo-qatar", "/design-your-product-qatar", "/floor-plan-drawing-qatar", "/colour-finder-qatar", "/work-schedule-planner-qatar", "/material-calculator-qatar", "/measuring-tools-qatar", "/get-quotation-qatar", "/daily-calculators-qatar"] },
  { label: ["Office documents", "المستندات"], tools: ["/pdf-editor-qatar", "/pdf-word-converter-qatar", "/print-design-quotation-qatar", "/quotation-invoice-receipt-maker-qatar", "/cv-maker-qatar", "/letter-maker-qatar", "/cheque-writer-qatar", "/salary-slip-wps-qatar"] },
  { label: ["Photos and images", "الصور"], tools: ["/passport-photo-maker-qatar", "/image-tools-qatar", "/photo-restoration-qatar", "/background-remover-qatar", "/image-resize-pdf-tools-qatar"] },
  { label: ["Text, language and ads", "النصوص واللغات والإعلانات"], tools: ["/social-media-ads-manager-qatar", "/social-media-ads-maker-qatar", "/text-qr-barcode-tools-qatar", "/language-converter-qatar", "/text-avatar-maker-qatar"] },
];

/** The free help shown in the line under the header, on every page: [address, short name]. */
export const quickHelp = [
  ["/jobs-careers-qatar", ["Jobs in Qatar", "وظائف في قطر"]],
  ["/qatar-map-places-visited", ["My Qatar Map", "خريطتي لقطر"]],
  ["/embassies-visas-qatar", ["Embassies and visas", "السفارات والتأشيرات"]],
  ["/official-forms-links-qatar", ["Qatar Official Forms", "النماذج الرسمية"]],
  ["/address-finder-qatar", ["Find an address", "ابحث عن عنوان"]],
  ["/important-numbers-qatar", ["Important numbers", "أرقام مهمة"]],
  ["/renewal-reminders-qatar", ["Renewal reminders", "تذكير التجديد"]],
  ["/currency-converter-qatar", ["Currency", "عملات"]],
  ["/cv-maker-qatar", ["CV maker", "سيرة ذاتية"]],
];

/** Everything on the free help page, by what people come for. */
export const helpGroups = [
  { label: ["Jobs, map and papers", "الوظائف والخريطة والأوراق"], tools: ["/jobs-careers-qatar", "/qatar-map-places-visited", "/cv-maker-qatar", "/embassies-visas-qatar", "/official-forms-links-qatar", "/letter-maker-qatar", "/renewal-reminders-qatar", "/passport-photo-maker-qatar"] },
  { label: ["Living in Qatar", "الحياة في قطر"], tools: ["/address-finder-qatar", "/important-numbers-qatar", "/new-in-qatar-checklist", "/currency-converter-qatar", "/daily-calculators-qatar"] },
  { label: ["Your home", "منزلك"], tools: ["/home-check-qatar", "/redesign-photo-qatar", "/home-design-3d-qatar", "/material-calculator-qatar", "/colour-finder-qatar", "/measuring-tools-qatar"] },
  { label: ["Your business", "عملك"], tools: ["/quotation-invoice-receipt-maker-qatar", "/cheque-writer-qatar", "/salary-slip-wps-qatar", "/social-media-ads-manager-qatar", "/pdf-editor-qatar", "/language-converter-qatar"] },
];

/** The papers the document maker can make: address part (#…) and name. */
export const paperKinds = [
  ["quotation", ["Quotation", "عرض سعر"]],
  ["invoice", ["Invoice", "فاتورة"]],
  ["receipt", ["Money receipt", "سند قبض"]],
  ["delivery", ["Delivery note", "إشعار تسليم"]],
  ["order", ["Purchase order", "أمر شراء"]],
];

const maker = "/quotation-invoice-receipt-maker-qatar";
/** Added to the maker's address, opens it with Ehan Tech's own name, address and logo. Not linked anywhere: the site has no login. */
export const ownPapers = "?by=ehan-tech";

/** The Documents menu. Its office tools are left out of the Tools menu. */
export const documentMenu = [
  { label: ["Quotations and invoices", "عروض الأسعار والفواتير"], items: paperKinds.map(([kind, label]) => ({ label, to: `${maker}#${kind}` })) },
  {
    label: ["Letters and files", "الخطابات والملفات"],
    items: ["/cheque-writer-qatar", "/letter-maker-qatar", "/cv-maker-qatar", "/salary-slip-wps-qatar", "/pdf-editor-qatar", "/pdf-word-converter-qatar", "/print-design-quotation-qatar"].map((to) => ({ label: toolPages.find((p) => p.to === to).label, to })),
  },
];

/** Tools shown first on the pages of the services they belong to. */
const office = ["/pdf-editor-qatar", "/pdf-word-converter-qatar", "/cv-maker-qatar", "/letter-maker-qatar", "/quotation-invoice-receipt-maker-qatar", "/cheque-writer-qatar", "/salary-slip-wps-qatar", "/language-converter-qatar", "/text-qr-barcode-tools-qatar", "/daily-calculators-qatar"];
const pictures = ["/passport-photo-maker-qatar", "/image-tools-qatar", "/photo-restoration-qatar", "/background-remover-qatar", "/image-resize-pdf-tools-qatar"];
export const relatedTools = {
  "/typing-printing-studio-qatar": [...office.slice(0, 3), ...pictures],
  "/typing-center-qatar": ["/embassies-visas-qatar", "/official-forms-links-qatar", "/jobs-careers-qatar", ...office, "/passport-photo-maker-qatar"],
  "/printing-services-qatar": ["/print-design-quotation-qatar", "/pdf-editor-qatar", "/pdf-word-converter-qatar", ...pictures, "/text-qr-barcode-tools-qatar", "/quotation-invoice-receipt-maker-qatar"],
  "/photo-studio-qatar": pictures,
  "/group-work-qatar": ["/work-schedule-planner-qatar", "/material-calculator-qatar", "/floor-plan-drawing-qatar", "/get-quotation-qatar"],
  ...Object.fromEntries(businessGroup("digital").map((d) => [d.to, ["/social-media-ads-manager-qatar", "/social-media-ads-maker-qatar", "/text-qr-barcode-tools-qatar", "/text-avatar-maker-qatar"]])),
  ...Object.fromEntries(businessGroup("government").map((d) => [d.to, ["/official-forms-links-qatar", "/letter-maker-qatar", "/pdf-editor-qatar", "/pdf-word-converter-qatar", "/language-converter-qatar", "/passport-photo-maker-qatar", "/image-resize-pdf-tools-qatar", "/salary-slip-wps-qatar"]])),
  ...Object.fromEntries(["/construction-maintenance-qatar", "/construction-work-qatar", "/villa-renovation-qatar", "/office-renovation-qatar", "/building-maintenance-qatar", "/flooring-interior-qatar", "/furniture-qatar", "/home-furniture-qatar", "/office-furniture-qatar", "/wardrobes-cabinets-qatar", ...furniturePages.map((f) => f.to)].map((to) => [to, ["/home-design-3d-qatar", "/redesign-photo-qatar", "/3d-model-maker-qatar", "/floor-plan-drawing-qatar", "/material-calculator-qatar", "/work-schedule-planner-qatar"]])),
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
  "/shop-fit-out-qatar": ["rooms", "wall", "paint"],
  "/custom-kitchens-qatar": ["fit"],
  "/majlis-furniture-qatar": ["fit", "sofa", "majlis"],
  "/sofa-repair-upholstery-qatar": ["fit", "sofa", "majlis"],
  "/wooden-doors-qatar": ["fit"],
  "/epoxy-flooring-qatar": ["floor", "floor", "planks"],
  "/steel-structures-qatar": ["shade", "shade", "canopy"],
  "/welding-fabrication-qatar": ["bars", "gate", "bars"],
  "/stainless-steel-fabrication-qatar": ["bars", "railing", "bars"],
  "/metal-doors-window-grills-qatar": ["bars", "gate", "solid"],
  "/welding-repair-qatar": ["manpower"],
  "/window-film-qatar": ["glass"],
  "/landscaping-artificial-grass-qatar": ["fit", "sofa", "majlis"],
  "/sign-boards-qatar": ["print", "print", "banner"],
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
  "/executive-desks-qatar": ["fit", "desk", "desk"],
  "/office-workstations-qatar": ["fit", "desk", "desk"],
  "/reception-desks-qatar": ["fit", "desk", "desk"],
  "/meeting-tables-qatar": ["fit", "desk", "meeting"],
  "/office-storage-cabinets-qatar": ["fit", "wardrobe", "hinged"],
  "/office-sofas-waiting-seats-qatar": ["fit", "sofa", "straight"],
  "/training-school-furniture-qatar": ["fit", "desk", "desk"],
  "/office-pods-partitions-qatar": ["glass", "glass", "framed"],
  // Cleaning
  "/hospitality-cleaning-qatar": ["cleaning"],
  "/housekeeping-services-qatar": ["cleaning"],
  "/office-cleaning-qatar": ["cleaning"],
  "/deep-cleaning-qatar": ["cleaning"],
  "/villa-cleaning-qatar": ["cleaning"],
  // Group work
  "/group-work-qatar": ["manpower"],
  "/general-work-team-qatar": ["manpower"],
  "/skilled-work-team-qatar": ["manpower"],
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
  // Digital, government and company papers
  ...Object.fromEntries(businessGroup("digital").map((d) => [d.to, ["ads"]])),
  ...Object.fromEntries(businessGroup("government").map((d) => [d.to, ["order"]])),
  "/website-development-qatar": ["ads", "digital", "website"],
  "/online-store-qatar": ["ads", "digital", "website"],
  "/social-media-management-qatar": ["ads", "digital", "post"],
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
