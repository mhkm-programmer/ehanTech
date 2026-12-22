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
      ["Save the slip as a PDF, or add every employee and save the WPS salary file.", "احفظ القسيمة بصيغة PDF، أو أضف جميع الموظفين واحفظ ملف الرواتب لنظام حماية الأجور."],
    ],
    photoOf: "/typing-center-qatar",
    label: ["Salary Slip and WPS File", "قسيمة الراتب وملف حماية الأجور"],
    title: ["Salary Slip Maker and WPS SIF File for Qatar", "إنشاء قسيمة الراتب وملف SIF لنظام حماية الأجور في قطر"],
    description: [
      "Make salary slips with overtime at 125% and 150%, absence and loan deductions, and a WPS salary information file (SIF) for all employees. Free.",
      "أنشئ قسائم الرواتب مع العمل الإضافي بنسبة 125% و150% واستقطاعات الغياب والقروض، وملف معلومات الرواتب SIF لجميع الموظفين مجاناً.",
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
    to: "/social-media-ads-maker-qatar",
    steps: [
      ["Type a few keywords: what you sell, the offer and your shop name.", "اكتب بضع كلمات: ما تبيعه والعرض واسم محلك."],
      ["Pick a design, add a product photo, and save it in the size for Facebook, Instagram, TikTok, Snapchat, X or Google.", "اختر تصميماً وأضف صورة المنتج واحفظه بمقاس فيسبوك أو إنستغرام أو تيك توك أو سناب أو إكس أو جوجل."],
      ["Copy the ad text, already cut to each platform's length.", "انسخ نص الإعلان المقصوص مسبقاً على طول كل منصة."],
    ],
    photoOf: "/digital-marketing-qatar",
    label: ["Social Media Ads Maker", "صانع إعلانات التواصل"],
    title: ["Social Media Ads Maker", "صانع إعلانات وسائل التواصل"],
    description: [
      "Turn a few keywords into ad pictures and ad text for Facebook, Instagram, Google, TikTok, Snapchat, X and YouTube, in every size. Free, in Arabic and English.",
      "حوّل بضع كلمات إلى صور ونصوص إعلانية لفيسبوك وإنستغرام وجوجل وتيك توك وسناب شات وإكس ويوتيوب بكل المقاسات، مجاناً وبالعربية والإنجليزية.",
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
      ["Choose what to convert: digits, numbers in words, names, dates or a translation.", "اختر ما تريد تحويله: الأرقام أو المبالغ كتابةً أو الأسماء أو التواريخ أو الترجمة."],
      ["Type or paste. The result appears as you type.", "اكتب أو الصق، وتظهر النتيجة أثناء الكتابة."],
      ["Copy the result, or send long documents to us for translation.", "انسخ النتيجة، أو أرسل المستندات الطويلة إلينا لترجمتها."],
    ],
    photoOf: "/typing-center-qatar",
    label: ["Language Converter", "محول اللغات"],
    title: ["Arabic, English and Bangla Converter", "محول العربية والإنجليزية والبنغالية"],
    description: [
      "Convert digits between English, Arabic and Bangla, write amounts in words, spell Arabic names in English, change Hijri and Gregorian dates and translate text.",
      "حوّل الأرقام بين الإنجليزية والعربية والبنغالية، واكتب المبالغ كتابةً، وتهجئة الأسماء العربية بالإنجليزية، وحوّل التاريخ الهجري والميلادي وترجم النصوص.",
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
];

/** The tools menu, in groups. */
export const toolGroups = [
  { label: ["Design and plan", "التصميم والتخطيط"], tools: ["/design-your-product-qatar", "/material-calculator-qatar", "/measuring-tools-qatar", "/floor-plan-drawing-qatar", "/get-quotation-qatar"] },
  { label: ["Office documents", "المستندات"], tools: ["/pdf-word-converter-qatar", "/print-design-quotation-qatar", "/quotation-invoice-receipt-maker-qatar", "/cv-maker-qatar", "/letter-maker-qatar", "/salary-slip-wps-qatar"] },
  { label: ["Photos and images", "الصور"], tools: ["/passport-photo-maker-qatar", "/image-tools-qatar", "/photo-restoration-qatar", "/background-remover-qatar", "/image-resize-pdf-tools-qatar"] },
  { label: ["Text, language and ads", "النصوص واللغات والإعلانات"], tools: ["/social-media-ads-maker-qatar", "/text-qr-barcode-tools-qatar", "/language-converter-qatar", "/text-avatar-maker-qatar"] },
  { label: ["Everyday", "يومياً"], tools: ["/daily-calculators-qatar"] },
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
    items: ["/letter-maker-qatar", "/cv-maker-qatar", "/salary-slip-wps-qatar", "/pdf-word-converter-qatar", "/print-design-quotation-qatar"].map((to) => ({ label: toolPages.find((p) => p.to === to).label, to })),
  },
];

/** Tools shown first on the pages of the services they belong to. */
const office = ["/pdf-word-converter-qatar", "/cv-maker-qatar", "/letter-maker-qatar", "/quotation-invoice-receipt-maker-qatar", "/salary-slip-wps-qatar", "/language-converter-qatar", "/text-qr-barcode-tools-qatar", "/daily-calculators-qatar"];
const pictures = ["/passport-photo-maker-qatar", "/image-tools-qatar", "/photo-restoration-qatar", "/background-remover-qatar", "/image-resize-pdf-tools-qatar"];
export const relatedTools = {
  "/typing-printing-studio-qatar": [...office.slice(0, 3), ...pictures],
  "/typing-center-qatar": [...office, "/passport-photo-maker-qatar"],
  "/printing-services-qatar": ["/print-design-quotation-qatar", "/pdf-word-converter-qatar", ...pictures, "/text-qr-barcode-tools-qatar", "/quotation-invoice-receipt-maker-qatar"],
  "/photo-studio-qatar": pictures,
  "/digital-marketing-qatar": ["/social-media-ads-maker-qatar", "/text-avatar-maker-qatar"],
  "/online-ads-services-qatar": ["/social-media-ads-maker-qatar", "/text-avatar-maker-qatar"],
  "/digital-services-qatar": ["/social-media-ads-maker-qatar", "/text-avatar-maker-qatar"],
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
