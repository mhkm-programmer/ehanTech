// The digital service pages and the government and company paper pages: address, menu name, title
// and description. The words of each page are in businessWords.js, and BusinessPage.jsx draws them.
// `order` is the item of the order form (data/shop.js) the page opens. To take a service off the
// site, delete its line here, its block in businessWords.js and its item in shop.js.
// The banner of each (without "ads" in its name, which some browsers block) is /photos/pages/<picture>.webp, kept in scripts/pages.pack.

const p = (group) => (to, order, label, title, description) => ({ to, group, order, label, title, description, picture: to.slice(1).replace(/-qatar$/, "").replace("online-ads", "campaign") });
const d = p("digital");
const g = p("government");

export const DIGITAL = "/digital-services-qatar";
export const GOVERNMENT = "/government-services-qatar";

export const businessPages = [
  d(DIGITAL, undefined, ["Digital Services", "الخدمات الرقمية"], ["Digital Services for Businesses in Qatar", "خدمات رقمية للشركات في قطر"],
    ["Websites, online stores, social media, ads, SEO, branding, video, email and WhatsApp set-up for businesses in Doha, from one team, in Arabic and English.", "مواقع ومتاجر إلكترونية وتواصل اجتماعي وإعلانات وتحسين بحث وهوية وفيديو وبريد وواتساب للشركات في الدوحة، من فريق واحد بالعربية والإنجليزية."]),
  d("/website-development-qatar", "website", ["Website Development", "تطوير المواقع"], ["Website Design and Development in Qatar", "تصميم وتطوير المواقع في قطر"],
    ["Fast business websites in Arabic and English, made in Doha: company sites, landing pages and booking pages with WhatsApp, maps and forms built in.", "مواقع سريعة للشركات بالعربية والإنجليزية من الدوحة: مواقع تعريفية وصفحات هبوط وحجز مع واتساب والخرائط والنماذج."]),
  d("/online-store-qatar", "online-store", ["Online Stores", "المتاجر الإلكترونية"], ["Online Store Development in Qatar", "إنشاء متجر إلكتروني في قطر"],
    ["Sell online in Qatar: product pages in two languages, cart, delivery areas, card payment or cash on delivery, and orders sent to your WhatsApp.", "بِع أونلاين في قطر: صفحات منتجات بلغتين وسلة ومناطق توصيل ودفع بالبطاقة أو عند الاستلام مع وصول الطلبات إلى واتساب."]),
  d("/mobile-app-development-qatar", "mobile-app", ["Mobile Apps", "تطبيقات الجوال"], ["Mobile App Development in Qatar", "تطوير تطبيقات الجوال في قطر"],
    ["Android and iPhone apps for shops, delivery, bookings and staff in Qatar. We draw the screens first, so you try the app before it is built.", "تطبيقات أندرويد وآيفون للمتاجر والتوصيل والحجوزات والموظفين في قطر. نرسم الشاشات أولاً لتجرب التطبيق قبل بنائه."]),
  d("/social-media-management-qatar", "social-plan", ["Social Media Management", "إدارة التواصل الاجتماعي"], ["Social Media Management in Qatar", "إدارة حسابات التواصل الاجتماعي في قطر"],
    ["We plan, design and post for your Instagram, Facebook, TikTok, Snapchat and LinkedIn pages in Arabic and English, and answer your customers.", "نخطط ونصمم وننشر على إنستغرام وفيسبوك وتيك توك وسناب شات ولينكدإن بالعربية والإنجليزية ونرد على عملائك."]),
  d("/digital-marketing-qatar", "marketing-plan", ["Digital Marketing", "التسويق الرقمي"], ["Digital Marketing Services in Qatar", "خدمات التسويق الرقمي في قطر"],
    ["One marketing plan for your business in Qatar: who to reach, where, with what offer and how much to spend, with a report you can read each month.", "خطة تسويق واحدة لشركتك في قطر: من تستهدف وأين وبأي عرض وكم تنفق، مع تقرير شهري واضح."]),
  d("/online-ads-services-qatar", "ads-run", ["Online Ads Services", "خدمات الإعلانات عبر الإنترنت"], ["Google and Social Media Ads in Qatar", "إعلانات جوجل والتواصل الاجتماعي في قطر"],
    ["We set up and run Google, Instagram, Facebook, TikTok and Snapchat ads in Qatar. The ad account stays in your name and you see every riyal spent.", "ننشئ وندير إعلانات جوجل وإنستغرام وفيسبوك وتيك توك وسناب شات في قطر. الحساب باسمك وترى كل ريال يُنفق."]),
  d("/seo-services-qatar", "seo-plan", ["SEO Services", "تحسين محركات البحث"], ["SEO Services in Qatar, Arabic and English", "خدمات تحسين البحث SEO في قطر"],
    ["Be found on Google in Qatar in Arabic and English. We fix the site, write the pages people search for and show you what changed each month.", "اظهر في بحث جوجل في قطر بالعربية والإنجليزية. نصلح الموقع ونكتب الصفحات التي يبحث عنها الناس ونريك ما تغيّر كل شهر."]),
  d("/google-business-profile-qatar", "google-profile", ["Google Maps Profile", "ملف خرائط جوجل"], ["Google Business Profile Setup in Qatar", "إعداد ملف نشاطك على خرائط جوجل في قطر"],
    ["Put your shop or company on Google Maps in Qatar with the right hours, photos, services and phone number, and get help answering reviews.", "أضف محلك أو شركتك إلى خرائط جوجل في قطر بالأوقات والصور والخدمات ورقم الهاتف الصحيح، مع المساعدة في الرد على التقييمات."]),
  d("/graphic-design-branding-qatar", "logo-brand", ["Graphic Design & Branding", "التصميم والهوية"], ["Logo, Graphic Design and Branding in Qatar", "تصميم شعارات وهوية تجارية في قطر"],
    ["Logo, colours, letterhead, cards, menus, signs and social posts for businesses in Doha, designed together, then printed in the same place.", "شعار وألوان وأوراق رسمية وكروت وقوائم ولوحات ومنشورات للشركات في الدوحة، نصممها معاً ثم نطبعها في المكان نفسه."]),
  d("/photo-video-content-qatar", "video-photo", ["Photo & Video Content", "تصوير المحتوى والفيديو"], ["Product Photos and Business Video in Qatar", "تصوير منتجات وفيديو للشركات في قطر"],
    ["Product photos, food, shops and projects, and short videos for Instagram and TikTok, filmed in Qatar and cut to the right size for each app.", "تصوير منتجات وطعام ومحلات ومشاريع وفيديوهات قصيرة لإنستغرام وتيك توك، نصورها في قطر بالمقاس المناسب لكل تطبيق."]),
  d("/domain-hosting-email-qatar", "domain-email", ["Domain, Hosting & Email", "النطاق والاستضافة والبريد"], ["Domain, Hosting and Business Email in Qatar", "نطاق واستضافة وبريد شركات في قطر"],
    ["A web address, safe hosting and email with your company name, such as info@yourcompany.com, set up on your phones and computers in Doha.", "عنوان موقع واستضافة آمنة وبريد باسم شركتك مثل info@yourcompany.com، نجهزه على هواتفكم وأجهزتكم في الدوحة."]),
  d("/whatsapp-business-setup-qatar", "whatsapp-setup", ["WhatsApp Business Setup", "إعداد واتساب للأعمال"], ["WhatsApp Business Setup in Qatar", "إعداد واتساب للأعمال في قطر"],
    ["Set up WhatsApp Business for your shop in Qatar: profile, catalogue, quick replies, away messages, labels and a link or QR code for customers.", "إعداد واتساب للأعمال لمحلك في قطر: الملف والكتالوج والردود السريعة ورسائل الغياب والتصنيفات ورابط أو رمز QR للعملاء."]),
  d("/pos-business-software-qatar", "pos-system", ["POS & Business Software", "أنظمة البيع والإدارة"], ["POS and Business Software in Qatar", "أنظمة نقاط البيع وإدارة الأعمال في قطر"],
    ["Till, stock, invoices, bookings and staff records for shops, restaurants, salons and workshops in Qatar, with training for your team.", "نظام كاشير ومخزون وفواتير وحجوزات وسجلات موظفين للمحلات والمطاعم والصالونات والورش في قطر مع تدريب فريقك."]),
  d("/website-maintenance-qatar", "web-care", ["Website Maintenance", "صيانة المواقع"], ["Website Maintenance and Support in Qatar", "صيانة ودعم المواقع في قطر"],
    ["Updates, backups, security checks and text or photo changes for a website you already have, looked after monthly or fixed once, from Doha.", "تحديثات ونسخ احتياطي وفحص أمان وتعديل النصوص والصور لموقعك الحالي، شهرياً أو إصلاح لمرة واحدة، من الدوحة."]),

  g(GOVERNMENT, undefined, ["Government Services Typing", "طباعة المعاملات الحكومية"], ["Government Services Typing in Qatar", "طباعة المعاملات الحكومية في قطر"],
    ["Help with MOI, Ministry of Labour, Hukoomi, company and attestation applications in Doha. We check your papers, type the form and guide you through it.", "مساعدة في معاملات وزارة الداخلية ووزارة العمل وحكومي والشركات والتصديق في الدوحة. نراجع أوراقك ونطبع الطلب ونرشدك خطوة بخطوة."]),
  g("/moi-services-qatar", "moi-residence", ["MOI & Metrash Services", "خدمات الداخلية ومطراش"], ["MOI and Metrash Services Typing in Qatar", "طباعة معاملات وزارة الداخلية ومطراش في قطر"],
    ["QID renewal, family and visit visas, vehicle and licence services and certificates: papers checked, forms typed and help with Metrash in Doha.", "تجديد البطاقة الشخصية وتأشيرات العائلة والزيارة وخدمات المركبات والرخص والشهادات: مراجعة الأوراق وطباعة النماذج والمساعدة في مطراش."]),
  g("/ministry-of-labour-services-qatar", "lab-permit", ["Ministry of Labour Services", "خدمات وزارة العمل"], ["Ministry of Labour (MOL) Services Typing in Qatar", "طباعة معاملات وزارة العمل في قطر"],
    ["Work permits, recruitment approvals, employment contracts, change of employer or occupation and WPS salary files, prepared and typed in Doha.", "تصاريح العمل وموافقات الاستقدام وعقود العمل وتغيير جهة العمل أو المهنة وملفات الرواتب WPS، نجهزها ونطبعها في الدوحة."]),
  g("/hukoomi-services-qatar", "huk-health", ["Hukoomi E-Services Help", "المساعدة في خدمات حكومي"], ["Hukoomi E-Services Help in Qatar", "المساعدة في خدمات حكومي الإلكترونية في قطر"],
    ["Health card, water and electricity, rental contract and other online government services in Qatar, explained and typed with you, step by step.", "البطاقة الصحية والكهرباء والماء وعقد الإيجار وخدمات حكومية إلكترونية أخرى في قطر، نشرحها ونطبعها معك خطوة بخطوة."]),
  g("/company-formation-qatar", "co-new", ["Company Formation", "تأسيس الشركات"], ["Company Formation in Qatar: Open a Business", "تأسيس شركة في قطر: ابدأ نشاطك"],
    ["Open a company in Qatar: trade name, documents, commercial registration, licence and establishment card, typed and followed up from Doha, plus renewals.", "أسس شركتك في قطر: الاسم التجاري والمستندات والسجل التجاري والرخصة وبطاقة المنشأة، نطبعها ونتابعها من الدوحة، مع التجديد."]),
  g("/document-attestation-qatar", "at-certificate", ["Document Attestation", "تصديق المستندات"], ["Document and Certificate Attestation in Qatar", "تصديق الشهادات والمستندات في قطر"],
    ["Get degrees, marriage and birth certificates and company papers ready for attestation in Qatar: the right order, copies, translation and request.", "تجهيز الشهادات الجامعية وعقود الزواج وشهادات الميلاد وأوراق الشركات للتصديق في قطر: الترتيب الصحيح والنسخ والترجمة والطلب."]),
  g("/translation-services-qatar", "translation", ["Translation Services", "خدمات الترجمة"], ["Document Translation Services in Qatar", "خدمات ترجمة المستندات في قطر"],
    ["Arabic, English and Bangla translation of contracts, certificates, letters and company papers in Doha, typed neatly in the layout of the original.", "ترجمة العقود والشهادات والخطابات وأوراق الشركات بين العربية والإنجليزية والبنغالية في الدوحة، بتنسيق يطابق الأصل."]),
];

const byPath = new Map(businessPages.map((q) => [q.to, q]));
export const getBusinessPage = (path) => byPath.get(path) || null;
export const businessGroup = (group) => businessPages.filter((q) => q.group === group);
