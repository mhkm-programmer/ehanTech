// Data of the free help pages: phone numbers, papers that run out, first steps in Qatar and the home check.

/** [name, number to dial, number as shown, what it is for]. Checked December 2026. */
export const numberGroups = [
  { key: "sos", label: ["Emergency", "الطوارئ"], items: [
    [["Police, fire and ambulance", "الشرطة والإطفاء والإسعاف"], "999", ["Day and night, for danger to life or property", "على مدار الساعة عند الخطر على الأرواح أو الممتلكات"]],
    [["Worldwide emergency number", "رقم الطوارئ العالمي"], "112", ["Works from any mobile phone", "يعمل من أي هاتف متنقل"]],
    [["Emergency for deaf people", "طوارئ الصم"], "992", ["By video call", "عبر مكالمة فيديو"]],
  ] },
  { key: "health", label: ["Health", "الصحة"], items: [
    [["National health helpline", "خط المساعدة الصحي الموحد"], "16000", ["Medical advice, health centres and mental health", "استشارات طبية ومراكز صحية وصحة نفسية"]],
    [["Hamad Medical Corporation", "مؤسسة حمد الطبية"], "16060", ["Nesma'ak: appointments and patient questions", "نسمعك: المواعيد وأسئلة المرضى"]],
  ] },
  { key: "home", label: ["Water, power and roads", "الكهرباء والماء والطرق"], items: [
    [["Kahramaa", "كهرماء"], "991", ["Power cut, water leak, bills", "انقطاع الكهرباء وتسرب الماء والفواتير"]],
    [["Ashghal", "أشغال"], "188", ["Roads, drains and flooding", "الطرق والصرف وتجمع المياه"]],
    [["Ministry of Municipality", "وزارة البلدية"], "184", ["Rubbish, building and food complaints", "النظافة والبناء وشكاوى الأغذية"]],
    [["Environment", "البيئة"], "998", ["Report harm to nature or pollution", "الإبلاغ عن المخالفات البيئية"]],
  ] },
  { key: "gov", label: ["Government and work", "الحكومة والعمل"], items: [
    [["Government Contact Centre (Hukoomi)", "مركز الاتصال الحكومي (حكومي)"], "109", ["Online government services", "الخدمات الحكومية الإلكترونية"]],
    [["Ministry of Labour", "وزارة العمل"], "16505", ["Salary, contract and work complaints", "الرواتب والعقود وشكاوى العمل"]],
    [["Ministry of Interior", "وزارة الداخلية"], "2366666", ["General questions", "الاستفسارات العامة"]],
    [["Ministry of Commerce", "وزارة التجارة والصناعة"], "16001", ["Shop, price and refund complaints", "شكاوى المحلات والأسعار والاسترجاع"]],
    [["Ministry of Foreign Affairs", "وزارة الخارجية"], "40111111", ["Attestation and travel questions", "التصديقات وشؤون السفر"]],
    [["National Human Rights Committee", "اللجنة الوطنية لحقوق الإنسان"], "44048844", ["Advice and complaints", "الاستشارات والشكاوى"]],
  ] },
  { key: "move", label: ["Getting around", "التنقل"], items: [
    [["Karwa taxi", "تاكسي كروة"], "8008294", ["Book a taxi", "حجز سيارة أجرة"]],
    [["Doha Metro and Lusail Tram", "مترو الدوحة وترام لوسيل"], "105", ["Times and lost things", "المواعيد والمفقودات"]],
    [["Hamad International Airport", "مطار حمد الدولي"], "40106666", ["Flights and airport questions", "الرحلات واستفسارات المطار"]],
    [["Phone directory", "دليل الهاتف"], "180", ["Find a company's number", "البحث عن رقم شركة"]],
  ] },
];

/** Papers people forget: [key, name, page that helps]. */
export const renewalKinds = [
  ["qid", ["QID, residence permit", "البطاقة الشخصية (الإقامة)"], "/moi-services-qatar"],
  ["passport", ["Passport", "جواز السفر"], "/passport-photo-maker-qatar"],
  ["licence", ["Driving licence", "رخصة القيادة"], "/moi-services-qatar"],
  ["car", ["Car registration (Istimara)", "استمارة المركبة"], "/moi-services-qatar"],
  ["insurance", ["Car insurance", "تأمين المركبة"], "/official-forms-links-qatar"],
  ["health", ["Health card", "البطاقة الصحية"], "/hukoomi-services-qatar"],
  ["visa", ["Visit visa", "تأشيرة الزيارة"], "/moi-services-qatar"],
  ["rent", ["Rental contract", "عقد الإيجار"], "/hukoomi-services-qatar"],
  ["cr", ["Company registration (CR)", "السجل التجاري"], "/company-formation-qatar"],
  ["trade", ["Trade licence", "الرخصة التجارية"], "/company-formation-qatar"],
  ["ac", ["AC service", "صيانة المكيف"], "/ac-maintenance-qatar"],
  ["water", ["Water tank cleaning", "تنظيف خزان الماء"], "/deep-cleaning-qatar"],
  ["other", ["Something else", "شيء آخر"], "/contact"],
];

/** First weeks in Qatar: [step, note, link, link words]. General order; the ministries decide. */
export const newcomerSteps = [
  { label: ["First week", "الأسبوع الأول"], items: [
    ["sim", ["Get a local mobile number", "احصل على رقم هاتف محلي"], ["You need it for almost every online service. Ask for it in your own name.", "تحتاجه في معظم الخدمات الإلكترونية. اطلبه باسمك."], "/official-forms-links-qatar", ["Phone companies", "شركات الاتصالات"]],
    ["copies", ["Scan your passport, visa and certificates", "امسح جواز السفر والتأشيرة والشهادات"], ["Keep one PDF on your phone and one in your email.", "احتفظ بنسخة PDF في هاتفك وأخرى في بريدك."], "/pdf-word-converter-qatar", ["Make one PDF", "أنشئ ملف PDF واحداً"]],
    ["photos", ["Have passport photos ready", "جهّز صوراً شخصية"], ["Plain background, recent, printed and digital.", "خلفية سادة وحديثة، مطبوعة ورقمية."], "/passport-photo-maker-qatar", ["Make your photos", "جهّز صورك"]],
    ["numbers", ["Save the important numbers", "احفظ الأرقام المهمة"], ["999 for police, fire and ambulance.", "999 للشرطة والإطفاء والإسعاف."], "/important-numbers-qatar", ["See the numbers", "شاهد الأرقام"]],
  ] },
  { label: ["Residence", "الإقامة"], items: [
    ["medical", ["Medical check", "الفحص الطبي"], ["Your employer or sponsor books it. Take your passport and visa.", "يحجزه صاحب العمل أو الكفيل. خذ جواز السفر والتأشيرة."], "/official-forms-links-qatar", ["Health websites", "المواقع الصحية"]],
    ["finger", ["Fingerprints", "البصمات"], ["Arranged with the residence request.", "تُنجز مع طلب الإقامة."], "/moi-services-qatar", ["Papers for MOI", "أوراق وزارة الداخلية"]],
    ["qid", ["QID card", "البطاقة الشخصية"], ["Check every letter of your name and the end date as soon as you get it.", "تأكد من كتابة اسمك وتاريخ الانتهاء فور استلامها."], "/renewal-reminders-qatar", ["Set a reminder", "أضف تذكيراً"]],
    ["address", ["Register your National Address", "سجّل عنوانك الوطني"], ["In the Metrash app, with zone, street and building number.", "في تطبيق مطراش برقم المنطقة والشارع والمبنى."], "/address-finder-qatar", ["Find your numbers", "اعرف أرقام عنوانك"]],
    ["login", ["Open your Tawtheeq login", "افتح حساب توثيق"], ["One login for many government services. Never share the password or codes.", "حساب واحد لخدمات حكومية كثيرة. لا تشارك كلمة المرور أو الرموز."], "/official-forms-links-qatar", ["Official links", "الروابط الرسمية"]],
  ] },
  { label: ["Home and money", "المنزل والمال"], items: [
    ["bank", ["Open a bank account", "افتح حساباً بنكياً"], ["Banks usually ask for your QID and a salary letter.", "تطلب البنوك عادة البطاقة الشخصية وشهادة راتب."], "/letter-maker-qatar", ["Write a salary letter", "اكتب شهادة راتب"]],
    ["check", ["Check the flat before you sign", "افحص الشقة قبل التوقيع"], ["Write down every fault with photos, and give the landlord a copy.", "سجّل كل عيب مع الصور وأعطِ المالك نسخة."], "/home-check-qatar", ["Start a home check", "ابدأ فحص المنزل"]],
    ["power", ["Water and electricity in your name", "الكهرباء والماء باسمك"], ["Kahramaa needs the rental contract and your QID.", "تحتاج كهرماء إلى عقد الإيجار والبطاقة الشخصية."], "/official-forms-links-qatar", ["Kahramaa forms", "نماذج كهرماء"]],
    ["furniture", ["Curtains, furniture and AC cleaning", "الستائر والأثاث وتنظيف المكيف"], ["Measure first. We can visit and give a written price.", "قِس أولاً. يمكننا زيارتك وتقديم سعر مكتوب."], "/get-quotation-qatar", ["Ask for a price", "اطلب السعر"]],
  ] },
  { label: ["Family, car and work", "العائلة والسيارة والعمل"], items: [
    ["card", ["Health card and health centre", "البطاقة الصحية والمركز الصحي"], ["Each health centre serves certain areas.", "يخدم كل مركز صحي مناطق محددة."], "/official-forms-links-qatar", ["Health card links", "روابط البطاقة الصحية"]],
    ["attest", ["Attest your certificates", "صدّق شهاداتك"], ["Degrees, marriage and birth certificates, often started in your home country.", "الشهادات الدراسية وعقد الزواج وشهادات الميلاد، وتبدأ غالباً في بلدك."], "/document-attestation-qatar", ["How it goes", "طريقة التصديق"]],
    ["drive", ["Driving licence", "رخصة القيادة"], ["Ask whether your licence can be changed or a test is needed.", "اسأل إن كانت رخصتك تُستبدل أو تحتاج إلى اختبار."], "/moi-services-qatar", ["Traffic papers", "أوراق المرور"]],
    ["job", ["Look for work", "ابحث عن عمل"], ["Never pay anyone for a job or a visa.", "لا تدفع لأحد مقابل وظيفة أو تأشيرة."], "/jobs-careers-qatar", ["860+ employers", "أكثر من 860 جهة عمل"]],
    ["see", ["See Qatar", "اكتشف قطر"], ["Start with Souq Waqif, the Corniche and Katara.", "ابدأ بسوق واقف والكورنيش وكتارا."], "/qatar-map-places-visited", ["Colour your map", "لوّن خريطتك"]],
  ] },
];

/** The home check: rooms and what to look at, with the page of the work that puts it right. */
export const checkRooms = [
  ["all", ["Whole home", "المنزل كله"], [
    ["walls", ["Walls and paint", "الجدران والدهان"], "/painting-services-qatar"], ["ceiling", ["Ceiling, damp marks", "السقف وآثار الرطوبة"], "/waterproofing-qatar"], ["floor", ["Floor and tiles", "الأرضية والبلاط"], "/tile-marble-works-qatar"],
    ["ac", ["AC cools and is clean", "المكيف يبرّد ونظيف"], "/ac-maintenance-qatar"], ["lights", ["Lights and sockets", "الإضاءة والمقابس"], "/electrical-services-qatar"], ["doors", ["Doors, locks and keys", "الأبواب والأقفال والمفاتيح"], "/wooden-doors-qatar"],
    ["windows", ["Windows close well", "النوافذ تغلق جيداً"], "/aluminium-windows-qatar"], ["clean", ["Clean, no insects", "نظيف وبدون حشرات"], "/deep-cleaning-qatar"],
  ]],
  ["kitchen", ["Kitchen", "المطبخ"], [
    ["ktap", ["Tap, sink and drain", "الحنفية والمغسلة والتصريف"], "/plumbing-services-qatar"], ["kcab", ["Cabinets and worktop", "الخزائن والسطح"], "/wardrobes-cabinets-qatar"], ["kpower", ["Cooker point and hood", "نقطة الموقد والشفاط"], "/electrical-services-qatar"],
  ]],
  ["bath", ["Bathroom", "الحمام"], [
    ["btap", ["Taps, shower and hot water", "الحنفيات والدش والماء الساخن"], "/plumbing-services-qatar"], ["bwc", ["Toilet flushes, no leak", "المرحاض يعمل دون تسرب"], "/plumbing-services-qatar"], ["bfan", ["Extractor fan", "مروحة الشفط"], "/electrical-services-qatar"], ["bglass", ["Shower glass and mirror", "زجاج الدش والمرآة"], "/shower-glass-qatar"],
  ]],
  ["bed", ["Bedrooms and living room", "غرف النوم والمعيشة"], [
    ["ward", ["Wardrobes", "خزائن الملابس"], "/wardrobes-cabinets-qatar"], ["curt", ["Curtains and rails", "الستائر والقضبان"], "/curtains-blinds-qatar"], ["furn", ["Furniture that stays", "الأثاث المتروك"], "/furniture-qatar"],
  ]],
  ["out", ["Outside", "الخارج"], [
    ["gate", ["Gate and railings", "البوابة والدرابزين"], "/steel-gates-qatar"], ["roof", ["Roof and balcony", "السطح والشرفة"], "/waterproofing-qatar"], ["park", ["Parking and shade", "الموقف والمظلة"], "/car-parking-shades-qatar"],
  ]],
];
