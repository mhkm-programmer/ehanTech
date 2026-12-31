// The words of the pages in businessList.js. Every text is an [english, arabic] pair.
//   heading, intro   the opening
//   offers           [name, text], what we do
//   good             [question, answer], good to know
//   bring            papers to bring (government pages)
//   links            [name, address] of the official sites the work is done on
// Official rules, fees and lists of papers change. Pages say what is usual and send people to the source.

const o = (en, ar, text, textAr) => [[en, ar], [text, textAr]];
const site = {
  moi: [["Ministry of Interior", "وزارة الداخلية"], "https://portal.moi.gov.qa"],
  mol: [["Ministry of Labour", "وزارة العمل"], "https://www.mol.gov.qa"],
  hukoomi: [["Hukoomi, Qatar e-Government", "حكومي، الحكومة الإلكترونية"], "https://hukoomi.gov.qa"],
  window: [["Single Window for companies", "النافذة الواحدة للشركات"], "https://sw.gov.qa"],
  mofa: [["Ministry of Foreign Affairs", "وزارة الخارجية"], "https://mofa.gov.qa"],
  nas: [["Tawtheeq (national login)", "توثيق (الدخول الوطني)"], "https://www.nas.gov.qa"],
};

/** The way each kind of work goes, in order. */
export const steps = {
  digital: [
    o("Talk", "نتحدث", "Tell us about the business, the customers and what you want them to do. We look at what you have now.", "أخبرنا عن النشاط والعملاء وما تريد منهم أن يفعلوه، ونراجع ما لديك الآن."),
    o("Written price", "سعر مكتوب", "You get a list of what is included, the price and the days it takes, before anything starts.", "تصلك قائمة بما يشمله العمل والسعر والمدة قبل أن نبدأ."),
    o("See it first", "شاهده أولاً", "We show you the design or plan. Change it until it is right, then we build it.", "نعرض عليك التصميم أو الخطة، وتعدّل حتى تعتمدها ثم ننفذها."),
    o("Hand over", "التسليم", "Accounts, passwords and files are yours, in your company name. We show your team how to use them.", "الحسابات وكلمات المرور والملفات لك وباسم شركتك، ونشرح لفريقك كيفية استخدامها."),
  ],
  government: [
    o("Ask first", "اسأل أولاً", "Tell us what you need on WhatsApp. We send you the usual list of papers for it.", "أخبرنا بما تحتاجه على واتساب ونرسل لك قائمة الأوراق المعتادة."),
    o("We check the papers", "نراجع الأوراق", "Names, dates and spellings must match on every page. We point out anything missing before you apply.", "يجب أن تتطابق الأسماء والتواريخ في كل الصفحات. ننبهك إلى أي نقص قبل التقديم."),
    o("You log in, we type", "أنت تسجل الدخول ونحن نطبع", "You sign in with your own account and keep your password and codes to yourself. We fill in the form and you read it before it is sent.", "تسجل الدخول بحسابك وتحتفظ بكلمة المرور والرموز لنفسك. نملأ النموذج وتقرؤه قبل إرساله."),
    o("Follow up", "المتابعة", "You keep the request number. We help you read the reply and prepare anything more that is asked for.", "تحتفظ برقم الطلب، ونساعدك في قراءة الرد وتجهيز أي مستند إضافي مطلوب."),
  ],
};

export const businessWords = {
  "/digital-services-qatar": {
    heading: ["Everything your business needs online", "كل ما يحتاجه نشاطك على الإنترنت"],
    intro: ["Customers in Qatar look for you on Google, on Instagram and on WhatsApp, often on the same day. We build each of these and connect them, so the phone number, prices and pictures are the same everywhere.", "يبحث عنك العملاء في قطر على جوجل وإنستغرام وواتساب، وغالباً في اليوم نفسه. نبني كل ذلك ونربطه معاً ليكون الرقم والأسعار والصور متطابقة في كل مكان."],
    good: [
      o("Where should I start?", "من أين أبدأ؟", "For most small businesses: a Google Maps profile and WhatsApp Business first, then a simple website, then ads. Each one makes the next work better.", "لمعظم الأنشطة الصغيرة: ملف خرائط جوجل وواتساب للأعمال أولاً، ثم موقع بسيط، ثم الإعلانات. كل خطوة تقوي التي بعدها."),
      o("Who owns the accounts?", "من يملك الحسابات؟", "You do. The domain, pages and ad accounts are opened in your name, and you can take them elsewhere at any time.", "أنت. النطاق والصفحات وحسابات الإعلانات تُفتح باسمك ويمكنك نقلها متى شئت."),
      o("Arabic and English?", "بالعربية والإنجليزية؟", "Yes, both, written for each language and not translated word by word.", "نعم، باللغتين، ونكتب لكل لغة بأسلوبها لا بترجمة حرفية."),
    ],
  },
  "/website-development-qatar": {
    heading: ["A website that brings calls and messages", "موقع يجلب المكالمات والرسائل"],
    intro: ["Most visitors open your site on a phone and want three things: what you do, what it costs and how to reach you. We build around that, in Arabic and English.", "يفتح معظم الزوار موقعك من الهاتف ويريدون ثلاثة أشياء: ماذا تقدم وكم السعر وكيف يصلون إليك. نبني الموقع حول ذلك بالعربية والإنجليزية."],
    offers: [
      o("Company website", "موقع شركة", "Home, services, work, about and contact pages, with your photos and words.", "صفحات الرئيسية والخدمات والأعمال ومن نحن والتواصل بصورك وكلماتك."),
      o("Landing page", "صفحة هبوط", "One page for one offer, to send your ads to.", "صفحة واحدة لعرض واحد ترسل إليها إعلاناتك."),
      o("Booking and request forms", "نماذج حجز وطلب", "Customers pick a day or a service and you get it on WhatsApp and email.", "يختار العميل اليوم أو الخدمة ويصلك الطلب على واتساب والبريد."),
      o("Menu or catalogue", "قائمة أو كتالوج", "Products or dishes with prices that you can change yourself.", "منتجات أو أطباق بأسعار تعدلها بنفسك."),
      o("New design for an old site", "تجديد موقع قديم", "Keep the address and what Google already knows, change the look and speed.", "نحافظ على العنوان وظهورك في جوجل ونغير الشكل والسرعة."),
      o("Ready for search", "جاهز لمحركات البحث", "Titles, descriptions, site map and page speed done from the first day.", "العناوين والأوصاف وخريطة الموقع والسرعة جاهزة من اليوم الأول."),
    ],
    good: [
      o("What do you need from me?", "ماذا تحتاجون مني؟", "Your logo, phone numbers, a list of services and ten good photos. We can write the text and take the photos if you do not have them.", "الشعار وأرقام الهاتف وقائمة الخدمات وعشر صور جيدة. ويمكننا كتابة النص والتصوير إن لم تتوفر."),
      o("Can I change it myself?", "هل يمكنني تعديله بنفسي؟", "Yes. Ask for a site with an editor and we show you how to change text, photos and prices.", "نعم، اطلب موقعاً مع لوحة تحرير وسنشرح لك تعديل النصوص والصور والأسعار."),
      o("What does it cost each year?", "ما التكلفة السنوية؟", "The domain and hosting are renewed yearly. We write these costs in the quote so there is no surprise.", "النطاق والاستضافة يُجددان سنوياً، ونكتب تكلفتهما في عرض السعر حتى لا تفاجأ."),
    ],
  },
  "/online-store-qatar": {
    heading: ["A shop that stays open all night", "متجر مفتوح طوال الليل"],
    intro: ["We set up the store, add the first products with you and test an order from start to finish, so you know what the customer sees and what you receive.", "نجهز المتجر ونضيف معك أول المنتجات ونجرب طلباً كاملاً من البداية إلى النهاية لتعرف ما يراه العميل وما يصلك."],
    offers: [
      o("Product pages", "صفحات المنتجات", "Photos, sizes, colours and stock, in Arabic and English.", "صور ومقاسات وألوان ومخزون بالعربية والإنجليزية."),
      o("Payment", "الدفع", "Cash on delivery, or cards through a payment company you open an account with.", "الدفع عند الاستلام أو بالبطاقة عبر شركة دفع تفتح لديها حساباً."),
      o("Delivery areas and fees", "مناطق ورسوم التوصيل", "A price for each area of Qatar, and free delivery above the amount you choose.", "سعر لكل منطقة في قطر وتوصيل مجاني فوق المبلغ الذي تحدده."),
      o("Orders on WhatsApp", "الطلبات على واتساب", "Each order reaches your team with the address and phone number.", "يصل كل طلب إلى فريقك مع العنوان ورقم الهاتف."),
      o("Offers and codes", "عروض وأكواد خصم", "Discounts for Ramadan, National Day or the first order.", "خصومات لرمضان أو اليوم الوطني أو أول طلب."),
      o("Instagram and Facebook shop", "متجر إنستغرام وفيسبوك", "The same products shown on your social pages.", "عرض المنتجات نفسها على صفحاتك الاجتماعية."),
    ],
    good: [
      o("Do I need a licence?", "هل أحتاج إلى رخصة؟", "Selling online in Qatar is a business activity. Check the licence you need with the Ministry of Commerce and Industry, or ask us about company papers.", "البيع عبر الإنترنت في قطر نشاط تجاري. تأكد من الرخصة المطلوبة لدى وزارة التجارة والصناعة أو اسألنا عن أوراق الشركات."),
      o("How many products can I start with?", "بكم منتج أبدأ؟", "Twenty good products with clear photos sell better than two hundred without. Add the rest later.", "عشرون منتجاً بصور واضحة تبيع أفضل من مئتين بلا صور. أضف الباقي لاحقاً."),
      o("Who handles returns?", "من يتولى المرتجعات؟", "You do, so write your return days and conditions clearly. We put them where people see them before they pay.", "أنت، لذلك اكتب أيام وشروط الإرجاع بوضوح، ونضعها حيث يراها الناس قبل الدفع."),
    ],
  },
  "/mobile-app-development-qatar": {
    heading: ["Try your app before we build it", "جرّب تطبيقك قبل أن نبنيه"],
    intro: ["We draw every screen and join them, so you can tap through the app on your own phone. Changes are cheap at that point and expensive later.", "نرسم كل شاشة ونربطها معاً لتتنقل في التطبيق على هاتفك. التعديل في هذه المرحلة رخيص ولاحقاً مكلف."],
    offers: [
      o("Ordering and delivery", "الطلب والتوصيل", "Menu, basket, address on a map and order status.", "قائمة وسلة وعنوان على الخريطة وحالة الطلب."),
      o("Bookings", "الحجوزات", "Salon, clinic, class or workshop times with reminders.", "مواعيد الصالون أو العيادة أو الدورة أو الورشة مع تذكير."),
      o("Staff and site work", "الموظفون والمواقع", "Attendance, daily reports and photos from site.", "الحضور والتقارير اليومية والصور من الموقع."),
      o("Loyalty", "برامج الولاء", "Points and offers for customers who come back.", "نقاط وعروض للعملاء العائدين."),
      o("Android and iPhone together", "أندرويد وآيفون معاً", "One app for both, in Arabic and English.", "تطبيق واحد للنظامين بالعربية والإنجليزية."),
      o("Store listing", "النشر في المتاجر", "Pictures, description and upload to Google Play and the App Store under your account.", "الصور والوصف والرفع على جوجل بلاي وآب ستور بحسابك."),
    ],
    good: [
      o("Do I really need an app?", "هل أحتاج فعلاً إلى تطبيق؟", "If people use you once or twice a year, a good website is enough. An app is worth it when the same people come back every week.", "إذا كان العملاء يستخدمونك مرة أو مرتين في السنة فالموقع الجيد يكفي. التطبيق مجدٍ عندما يعود العميل نفسه كل أسبوع."),
      o("What costs come after?", "ما التكاليف اللاحقة؟", "Apple and Google charge for developer accounts, and phones are updated every year, so plan for upkeep.", "تتقاضى آبل وجوجل رسوماً لحسابات المطورين، والهواتف تُحدَّث كل عام، فخطط للصيانة."),
    ],
  },
  "/social-media-management-qatar": {
    heading: ["Your pages, looked after every week", "صفحاتك تحت العناية كل أسبوع"],
    intro: ["A page that stops posting looks closed. We agree a monthly calendar with you, make the posts, publish them on time and tell you which ones worked.", "الصفحة التي تتوقف عن النشر تبدو مغلقة. نتفق معك على تقويم شهري ونصمم المنشورات وننشرها في وقتها ونخبرك بما نجح منها."],
    offers: [
      o("Monthly calendar", "تقويم شهري", "Every post planned ahead, with Ramadan, Eid, National Day and sale days in it.", "كل منشور مخطط مسبقاً مع رمضان والعيد واليوم الوطني وأيام التخفيضات."),
      o("Post and story design", "تصميم المنشورات والقصص", "One look for all your pictures, with your logo and colours.", "شكل موحد لكل صورك بشعارك وألوانك."),
      o("Reels and short videos", "ريلز وفيديوهات قصيرة", "Filmed at your shop or made from your own clips.", "نصورها في محلك أو نصنعها من مقاطعك."),
      o("Captions in two languages", "نصوص بلغتين", "Arabic and English, with tags that people in Qatar search for.", "بالعربية والإنجليزية مع وسوم يبحث عنها الناس في قطر."),
      o("Comments and messages", "التعليقات والرسائل", "We answer the usual questions and pass orders to you.", "نرد على الأسئلة المعتادة ونحول الطلبات إليك."),
      o("Monthly report", "تقرير شهري", "What was posted, who it reached and what to do next month.", "ما نُشر ومن وصل إليه وما الخطوة في الشهر القادم."),
    ],
    good: [
      o("How often should I post?", "كم مرة أنشر؟", "Three good posts a week, kept up all year, do more than ten in one week and then nothing.", "ثلاثة منشورات جيدة أسبوعياً طوال العام أفضل من عشرة في أسبوع ثم توقف."),
      o("Do you buy followers?", "هل تشترون متابعين؟", "No. They never buy anything, and apps may limit your page for it.", "لا. هؤلاء لا يشترون شيئاً وقد تقيّد التطبيقات صفحتك بسببهم."),
      o("Do I give you my password?", "هل أعطيكم كلمة المرور؟", "No. You add us as a manager of the page and can remove us at any time.", "لا. تضيفنا كمدير للصفحة ويمكنك إزالتنا متى شئت."),
    ],
  },
  "/digital-marketing-qatar": {
    heading: ["One plan instead of scattered ads", "خطة واحدة بدل إعلانات متفرقة"],
    intro: ["We start with your numbers: what a customer is worth to you and how many you can serve. From that we work out where to spend, and what to leave alone.", "نبدأ من أرقامك: كم يساوي العميل لك وكم عميلاً تستطيع خدمته. ومنها نحدد أين ننفق وماذا نترك."],
    offers: [
      o("Marketing plan", "خطة التسويق", "Customers, message, places, budget and dates on a few clear pages.", "العملاء والرسالة والقنوات والميزانية والمواعيد في صفحات قليلة واضحة."),
      o("Look at your competitors", "دراسة المنافسين", "What others in your area of Qatar offer and how they are found.", "ما يقدمه الآخرون في منطقتك من قطر وكيف يجدهم الناس."),
      o("Email and SMS offers", "عروض البريد والرسائل", "To people who agreed to hear from you.", "لمن وافقوا على استلام رسائلك."),
      o("Content and articles", "محتوى ومقالات", "Answers to the questions your customers ask before they buy.", "إجابات عن الأسئلة التي يطرحها عملاؤك قبل الشراء."),
      o("Tracking", "القياس", "Know which advert, page or post the call came from.", "اعرف أي إعلان أو صفحة أو منشور جاءت منه المكالمة."),
      o("Print and online together", "المطبوعات والإنترنت معاً", "Flyers, banners and signs with the same offer and a QR code.", "منشورات ولوحات بالعرض نفسه مع رمز QR."),
    ],
    good: [
      o("How soon will I see results?", "متى أرى النتائج؟", "Ads bring visits within days. Search and content take months, but keep working after you stop paying.", "الإعلانات تجلب الزيارات خلال أيام. أما البحث والمحتوى فيحتاجان أشهراً لكنهما يستمران بعد توقف الدفع."),
      o("Can you promise sales?", "هل تضمنون المبيعات؟", "No one honestly can. We promise the work, the dates and a clear report.", "لا أحد يستطيع ذلك بصدق. نلتزم بالعمل والمواعيد وتقرير واضح."),
    ],
  },
  "/online-ads-services-qatar": {
    heading: ["Ads you can follow, riyal by riyal", "إعلانات تتابعها ريالاً بريال"],
    intro: ["We write the ads, choose who sees them, watch the cost every few days and stop what does not work. You pay the platforms directly, and our fee is separate and written down.", "نكتب الإعلانات ونختار من يراها ونتابع التكلفة كل بضعة أيام ونوقف ما لا ينجح. تدفع للمنصات مباشرة وأتعابنا منفصلة ومكتوبة."],
    offers: [
      o("Google Search", "بحث جوجل", "Seen when someone in Qatar searches for what you sell.", "تظهر عندما يبحث شخص في قطر عما تبيعه."),
      o("Instagram and Facebook", "إنستغرام وفيسبوك", "Pictures and video by area, age and interest, with a button to WhatsApp.", "صور وفيديو حسب المنطقة والعمر والاهتمام مع زر واتساب."),
      o("TikTok and Snapchat", "تيك توك وسناب شات", "Short vertical video, strong with younger people.", "فيديو عمودي قصير قوي لدى الفئات الأصغر سناً."),
      o("YouTube", "يوتيوب", "Before the videos your customers watch.", "قبل الفيديوهات التي يشاهدها عملاؤك."),
      o("People who came before", "إعادة الاستهداف", "Remind visitors who looked but did not buy.", "تذكير الزوار الذين شاهدوا ولم يشتروا."),
      o("Weekly check and report", "متابعة وتقرير", "Spend, messages, calls and cost of each one.", "الإنفاق والرسائل والمكالمات وتكلفة كل منها."),
    ],
    good: [
      o("How much should I spend?", "كم أنفق؟", "Start with what you can afford to test for two weeks. Our free Ads Manager shows what a budget can bring at your own prices.", "ابدأ بما تستطيع اختباره لأسبوعين. مدير الإعلانات المجاني لدينا يوضح ما قد تحققه الميزانية بأسعارك."),
      o("Whose account is it?", "باسم من الحساب؟", "Yours. If we stop working together, you keep the account and all its history.", "باسمك. وإذا توقف التعاون يبقى الحساب وسجله لك."),
      o("Why was my ad refused?", "لماذا رُفض إعلاني؟", "Usually for health claims, before and after pictures, or a page that does not match the ad. We check these first.", "غالباً بسبب ادعاءات صحية أو صور قبل وبعد أو صفحة لا تطابق الإعلان. نراجع ذلك أولاً."),
    ],
  },
  "/seo-services-qatar": {
    heading: ["Be there when people search", "كن حاضراً عندما يبحث الناس"],
    intro: ["People in Qatar search in Arabic, English and a mix of both. We find the words they use for your work, then make sure the right page answers them.", "يبحث الناس في قطر بالعربية والإنجليزية وبمزيج منهما. نجد الكلمات التي يستخدمونها لعملك ثم نتأكد أن الصفحة المناسبة تجيبهم."],
    offers: [
      o("Site check", "فحص الموقع", "Speed, phone view, broken links and pages Google cannot read, in one list.", "السرعة وعرض الهاتف والروابط المعطلة والصفحات التي لا يقرؤها جوجل في قائمة واحدة."),
      o("Words people use", "كلمات البحث", "Real searches in Arabic and English for your service and area.", "عمليات بحث حقيقية بالعربية والإنجليزية لخدمتك ومنطقتك."),
      o("Better pages", "صفحات أفضل", "Titles, headings, text and pictures rewritten to answer the search.", "عناوين ونصوص وصور معاد كتابتها لتجيب عن البحث."),
      o("New articles", "مقالات جديدة", "Useful guides that bring people before they are ready to buy.", "أدلة مفيدة تجلب الناس قبل أن يقرروا الشراء."),
      o("Maps and local search", "الخرائط والبحث المحلي", "So you show when someone nearby is looking.", "لتظهر عندما يبحث شخص قريب منك."),
      o("Links from real sites", "روابط من مواقع حقيقية", "Directories, partners and suppliers. No bought link lists.", "أدلة وشركاء وموردون، دون شراء قوائم روابط."),
    ],
    good: [
      o("How long does it take?", "كم يستغرق؟", "Expect three to six months for steady change. Anyone who promises first place next week is not being straight with you.", "توقع من ثلاثة إلى ستة أشهر لتغير ثابت. ومن يعدك بالمركز الأول الأسبوع القادم لا يصدقك القول."),
      o("Do you do it once or monthly?", "مرة واحدة أم شهرياً؟", "The repair of the site is done once. Articles and follow-up are monthly, and you can stop at any time.", "إصلاح الموقع يتم مرة واحدة، والمقالات والمتابعة شهرية ويمكنك إيقافها متى شئت."),
    ],
  },
  "/google-business-profile-qatar": {
    heading: ["Found on the map, with the right number", "موجود على الخريطة وبالرقم الصحيح"],
    intro: ["For a shop, salon, workshop or restaurant, the map listing is often the first thing a customer sees. It is free from Google. We set it up properly and keep it current.", "للمحل أو الصالون أو الورشة أو المطعم، غالباً ما يكون الموقع على الخريطة أول ما يراه العميل. وهو مجاني من جوجل، ونحن نجهزه بشكل صحيح ونبقيه محدثاً."],
    offers: [
      o("New listing or claim an old one", "إضافة جديدة أو استعادة قديمة", "We prepare what Google asks for to show the place is yours.", "نجهز ما يطلبه جوجل لإثبات أن المكان لك."),
      o("Photos", "الصور", "Front, inside, work and team, so people know they are at the right door.", "الواجهة والداخل والأعمال والفريق ليعرف الناس أنهم أمام الباب الصحيح."),
      o("Services and products", "الخدمات والمنتجات", "Listed in Arabic and English with prices if you want.", "مدرجة بالعربية والإنجليزية مع الأسعار إن رغبت."),
      o("Hours", "أوقات العمل", "Friday, Ramadan and Eid times changed before the day comes.", "تعديل أوقات الجمعة ورمضان والعيد قبل موعدها."),
      o("Review replies", "الرد على التقييمات", "Polite answers, good or bad, and a card with a QR code that asks happy customers for one.", "ردود مهذبة على الجيد والسيئ، وبطاقة برمز QR تطلب التقييم من العملاء."),
      o("More than one branch", "أكثر من فرع", "Each with its own number, hours and photos.", "لكل فرع رقمه وأوقاته وصوره."),
    ],
    good: [
      o("Can you remove a bad review?", "هل يمكن حذف تقييم سيئ؟", "Only Google can, and only if it breaks its rules. We help you report it, or answer it well.", "جوجل فقط يستطيع ذلك وإذا خالف قواعده. نساعدك في الإبلاغ عنه أو الرد عليه جيداً."),
      o("Can you write reviews for me?", "هل تكتبون لي تقييمات؟", "No. Fake reviews break Google's rules and can close the listing. We help you ask real customers.", "لا. التقييمات المزيفة تخالف قواعد جوجل وقد تغلق الصفحة. نساعدك في طلبها من عملاء حقيقيين."),
    ],
  },
  "/graphic-design-branding-qatar": {
    heading: ["One look, from the sign to the invoice", "شكل واحد من اللوحة إلى الفاتورة"],
    intro: ["We design the logo first, then use the same colours and letters on everything a customer touches. Because we also print, the colour on screen and on paper is checked together.", "نصمم الشعار أولاً ثم نستخدم الألوان والخطوط نفسها في كل ما يلمسه العميل. ولأننا نطبع أيضاً، نراجع اللون على الشاشة والورق معاً."],
    offers: [
      o("Logo", "الشعار", "In Arabic, English or both, with files for print, web and signs.", "بالعربية أو الإنجليزية أو بهما مع ملفات للطباعة والويب واللوحات."),
      o("Brand guide", "دليل الهوية", "Colours, letters and rules on one or two pages for anyone who works with you.", "الألوان والخطوط والقواعد في صفحة أو صفحتين لكل من يعمل معك."),
      o("Office papers", "مطبوعات المكتب", "Letterhead, cards, invoice, envelope and stamp.", "ورق رسمي وكروت وفاتورة وظرف وختم."),
      o("Menus and price lists", "قوائم الطعام والأسعار", "Printed, on a screen or behind a QR code.", "مطبوعة أو على شاشة أو عبر رمز QR."),
      o("Company profile", "ملف الشركة", "A PDF and printed book for tenders and new clients.", "ملف PDF ومطبوع للمناقصات والعملاء الجدد."),
      o("Packaging and uniforms", "التغليف والزي", "Bags, boxes, labels, shirts and caps.", "أكياس وعلب وملصقات وقمصان وقبعات."),
    ],
    good: [
      o("How many ideas do I see?", "كم فكرة أشاهد؟", "We agree the number and the rounds of changes in the quote, usually two or three ideas.", "نتفق على العدد وجولات التعديل في عرض السعر، وعادة فكرتان أو ثلاث."),
      o("Which files do I get?", "ما الملفات التي أستلمها؟", "PDF and SVG, which can be made any size, and PNG with a clear background.", "PDF وSVG يمكن تكبيرهما لأي مقاس، وPNG بخلفية شفافة."),
    ],
  },
  "/photo-video-content-qatar": {
    heading: ["Real pictures of your real work", "صور حقيقية لعملك الحقيقي"],
    intro: ["Customers can tell a stock photo from your own shop. We come to you with a camera and lights, take what you need for a month or a season, and send it ready to post.", "يميز العملاء بين الصور الجاهزة وصور محلك. نأتي إليك بالكاميرا والإضاءة ونصور ما يكفيك لشهر أو موسم ونرسله جاهزاً للنشر."],
    offers: [
      o("Products", "المنتجات", "On a clean background for the shop, or in use for social media.", "بخلفية نظيفة للمتجر أو أثناء الاستخدام لوسائل التواصل."),
      o("Food and drinks", "الطعام والمشروبات", "For menus and delivery apps, in the sizes they ask for.", "لقوائم الطعام وتطبيقات التوصيل بالمقاسات المطلوبة."),
      o("Shops, offices and projects", "محلات ومكاتب ومشاريع", "Before, during and after, for your profile and tenders.", "قبل وأثناء وبعد لملفك ومناقصاتك."),
      o("Reels and TikTok", "ريلز وتيك توك", "Vertical, short, with words on screen in Arabic and English.", "عمودي وقصير مع نص على الشاشة بالعربية والإنجليزية."),
      o("Company film", "فيلم الشركة", "One to two minutes for the website and exhibitions.", "دقيقة إلى دقيقتين للموقع والمعارض."),
      o("Editing", "المونتاج", "Your own clips cut, brightened and given sound and titles.", "قص مقاطعك وتحسينها وإضافة الصوت والعناوين."),
    ],
    good: [
      o("Do we need permission to film?", "هل نحتاج إذناً للتصوير؟", "In malls, public places and some buildings, yes. Ask the owner first. People must agree before they are filmed.", "في المجمعات والأماكن العامة وبعض المباني نعم. اسأل المالك أولاً، ويجب موافقة الأشخاص قبل تصويرهم."),
      o("Can I fly a drone?", "هل يمكن التصوير بالدرون؟", "Drones need official approval in Qatar. Tell us early if you want shots from above.", "تحتاج الطائرات المسيّرة إلى موافقة رسمية في قطر. أخبرنا مبكراً إذا أردت لقطات جوية."),
    ],
  },
  "/domain-hosting-email-qatar": {
    heading: ["An address and email in your own name", "عنوان وبريد باسم شركتك"],
    intro: ["A quote from info@yourcompany.com is trusted more than one from a free address. We register the name, set up the mailboxes and connect them to your phones.", "عرض السعر من info@yourcompany.com أوثق من بريد مجاني. نسجل الاسم وننشئ صناديق البريد ونربطها بهواتفكم."],
    offers: [
      o("Domain name", "اسم النطاق", ".com, .qa and others, registered to you.", ".com و.qa وغيرها، مسجلة باسمك."),
      o("Hosting", "الاستضافة", "For a new site or one you move from another company.", "لموقع جديد أو تنقله من شركة أخرى."),
      o("Company email", "بريد الشركة", "A mailbox for each person, plus shared ones such as sales@.", "صندوق لكل موظف وأخرى مشتركة مثل sales@."),
      o("Move old mail", "نقل البريد القديم", "Your old messages come with you.", "تنتقل رسائلك القديمة معك."),
      o("Mail that arrives", "بريد يصل", "The settings that keep your mail out of the spam folder.", "الإعدادات التي تمنع وصول بريدك إلى الرسائل المزعجة."),
      o("Backup and padlock", "نسخ احتياطي وقفل الأمان", "Daily copies and a safe https address.", "نسخ يومية وعنوان https آمن."),
    ],
    good: [
      o("Who can have a .qa name?", "من يحق له نطاق .qa؟", "Rules are set by the Qatar domains registry and some endings need company papers. We check for you first.", "تحدد القواعد جهة تسجيل نطاقات قطر، وبعض النهايات تحتاج أوراق شركة. نتحقق لك أولاً."),
      o("What if I forget to renew?", "ماذا لو نسيت التجديد؟", "The site and mail stop, and someone else may take the name. Use a card that renews on its own, and an email you read.", "يتوقف الموقع والبريد وقد يأخذ غيرك الاسم. استخدم التجديد التلقائي وبريداً تقرؤه."),
    ],
  },
  "/whatsapp-business-setup-qatar": {
    heading: ["Answer faster, lose fewer orders", "رد أسرع وطلبات أقل ضياعاً"],
    intro: ["Most orders in Qatar end in a WhatsApp chat. A few settings make it look like a business, answer the common questions for you and show which customers are waiting.", "تنتهي معظم الطلبات في قطر بمحادثة واتساب. بعض الإعدادات تجعله يبدو كنشاط تجاري ويرد على الأسئلة المتكررة ويوضح من ينتظر."],
    offers: [
      o("Business profile", "ملف النشاط", "Logo, address, hours, website and what you do.", "الشعار والعنوان والأوقات والموقع وما تقدمه."),
      o("Catalogue", "الكتالوج", "Products or services with photos and prices inside the chat.", "منتجات أو خدمات بالصور والأسعار داخل المحادثة."),
      o("Quick replies", "ردود سريعة", "Location, prices and bank details sent with two taps.", "الموقع والأسعار والتفاصيل بضغطتين."),
      o("Greeting and away messages", "رسائل الترحيب والغياب", "In Arabic and English, at the hours you choose.", "بالعربية والإنجليزية في الأوقات التي تحددها."),
      o("Labels", "التصنيفات", "New, waiting for payment, ready to deliver, finished.", "جديد وبانتظار الدفع وجاهز للتوصيل ومنتهٍ."),
      o("Link and QR code", "رابط ورمز QR", "For your sign, card, Instagram page and ads.", "للوحتك وبطاقتك وصفحة إنستغرام وإعلاناتك."),
    ],
    good: [
      o("Can several people answer?", "هل يمكن لعدة أشخاص الرد؟", "Yes. The app can be linked to more devices, and bigger teams can use the WhatsApp Business Platform with a shared inbox.", "نعم. يمكن ربط التطبيق بأجهزة إضافية، وللفرق الأكبر منصة واتساب للأعمال بصندوق مشترك."),
      o("Can I message everyone?", "هل يمكنني مراسلة الجميع؟", "Only people who agreed to hear from you. Too many unwanted messages can get the number blocked.", "فقط من وافق على ذلك. كثرة الرسائل غير المرغوبة قد تحظر الرقم."),
    ],
  },
  "/pos-business-software-qatar": {
    heading: ["Know what you sold and what is left", "اعرف ما بعته وما تبقى"],
    intro: ["We look at how you work now, suggest a ready system when one fits, and build only what is missing. Then we put in your items and train the people who will use it.", "ننظر إلى طريقة عملك الآن ونقترح نظاماً جاهزاً إن كان مناسباً ونبني الناقص فقط. ثم ندخل أصنافك وندرب من سيستخدمه."],
    offers: [
      o("Shop till", "كاشير المحل", "Barcode, receipt, returns and daily closing.", "باركود وإيصال ومرتجعات وإقفال يومي."),
      o("Restaurant", "المطاعم", "Tables, kitchen printer, delivery orders and menu changes.", "طاولات وطابعة مطبخ وطلبات توصيل وتعديل القائمة."),
      o("Stock", "المخزون", "What came in, what went out and when to order again.", "الوارد والصادر ومتى تعيد الطلب."),
      o("Quotes and invoices", "عروض الأسعار والفواتير", "In Arabic and English with your logo.", "بالعربية والإنجليزية مع شعارك."),
      o("Bookings and jobs", "الحجوزات والأعمال", "For salons, workshops and service teams.", "للصالونات والورش وفرق الخدمات."),
      o("Printers and scanners", "الطابعات والماسحات", "Supplied, connected and tested.", "توريد وتوصيل واختبار."),
    ],
    good: [
      o("Does it work without internet?", "هل يعمل بدون إنترنت؟", "Some systems do and send the sales later. If your line drops often, tell us, because it changes what we suggest.", "بعض الأنظمة تعمل وترسل المبيعات لاحقاً. إذا كان الاتصال ينقطع كثيراً أخبرنا لأنه يغير اقتراحنا."),
      o("Can I take my data out?", "هل يمكنني استخراج بياناتي؟", "Ask this of any system before you buy. We only suggest ones that export to Excel.", "اسأل عن ذلك قبل شراء أي نظام. نحن نقترح فقط ما يصدّر إلى Excel."),
    ],
  },
  "/website-maintenance-qatar": {
    heading: ["Someone to call when the site has a problem", "من تتصل به عند تعطل الموقع"],
    intro: ["Sites break quietly: a form stops sending, a plug-in gets old, a phone number changes. We check yours on a fixed day and fix small things before customers notice.", "تتعطل المواقع بصمت: نموذج يتوقف عن الإرسال أو إضافة قديمة أو رقم تغيّر. نفحص موقعك في يوم ثابت ونصلح الصغير قبل أن يلاحظه العملاء."],
    offers: [
      o("Updates", "التحديثات", "System, theme and plug-ins, tested after each one.", "النظام والقالب والإضافات مع الاختبار بعد كل تحديث."),
      o("Backups", "النسخ الاحتياطي", "A copy kept in another place, and tried now and then.", "نسخة محفوظة في مكان آخر ونجربها من وقت لآخر."),
      o("Security", "الأمان", "Old users removed, passwords changed, harmful files cleaned.", "حذف المستخدمين القدامى وتغيير كلمات المرور وتنظيف الملفات الضارة."),
      o("Text and photo changes", "تعديل النصوص والصور", "Send them on WhatsApp and we put them in.", "أرسلها على واتساب ونحن نضيفها."),
      o("Speed", "السرعة", "Smaller pictures and quicker pages.", "صور أصغر وصفحات أسرع."),
      o("One-time repair", "إصلاح لمرة واحدة", "For a site made by someone who no longer answers.", "لموقع صممه من لم يعد يرد عليك."),
    ],
    good: [
      o("What do you need to start?", "ماذا تحتاجون للبدء؟", "A user for the site and for the hosting, made for us. Do not send your own passwords.", "مستخدم للموقع وللاستضافة خاص بنا. لا ترسل كلمات مرورك الشخصية."),
      o("What if I lost the logins?", "ماذا لو فقدت بيانات الدخول؟", "If the domain is in your name we can help you ask the companies for access.", "إذا كان النطاق باسمك نساعدك في طلب الوصول من الشركات المعنية."),
    ],
  },

  "/government-services-qatar": {
    heading: ["The right papers, typed once", "الأوراق الصحيحة تُطبع مرة واحدة"],
    intro: ["Most applications in Qatar are now made online. They are sent back for small reasons: a name spelled two ways, an old copy, a missing translation. We check these with you before you apply.", "معظم الطلبات في قطر أصبحت إلكترونية، وتُعاد لأسباب بسيطة: اسم مكتوب بطريقتين أو نسخة قديمة أو ترجمة ناقصة. نراجع ذلك معك قبل التقديم."],
    good: [
      o("Are you a government office?", "هل أنتم جهة حكومية؟", "No. Ehan Tech is a private typing and services office. The ministries decide on every request and set their own fees.", "لا. إيهان تيك مكتب خاص للطباعة والخدمات. الوزارات هي من يقرر في كل طلب ويحدد رسومه."),
      o("Is it safe to share my papers?", "هل مشاركة أوراقي آمنة؟", "Send only what the request needs. Never send anyone your password, PIN or the code that comes by SMS, and that includes us.", "أرسل فقط ما يحتاجه الطلب. لا ترسل لأي أحد كلمة المرور أو الرقم السري أو الرمز الذي يصلك برسالة، بما في ذلك نحن."),
      o("How much does it cost?", "كم التكلفة؟", "There are two parts: the government fee, paid to the ministry, and our typing charge. We tell you ours before we start.", "جزآن: رسوم حكومية تُدفع للوزارة وأجرة الطباعة لدينا، ونخبرك بأجرتنا قبل البدء."),
    ],
    links: [site.hukoomi, site.moi, site.mol, site.window, site.mofa, site.nas],
  },
  "/moi-services-qatar": {
    heading: ["Residence, visa and traffic applications", "معاملات الإقامة والتأشيرات والمرور"],
    intro: ["Many Ministry of Interior services are in the Metrash app and on the MOI website. We help you find the right one, prepare the papers and fill it in correctly in Arabic or English.", "كثير من خدمات وزارة الداخلية متاحة في تطبيق مطراش وموقع الوزارة. نساعدك في اختيار الخدمة الصحيحة وتجهيز الأوراق وتعبئتها بالعربية أو الإنجليزية."],
    offers: [
      o("Residence permit (QID)", "رخصة الإقامة (البطاقة الشخصية)", "New and renewal requests for staff and family.", "طلبات جديدة وتجديد للموظفين والعائلة."),
      o("Family residence", "إقامة العائلة", "Papers for a wife, husband or children to join you.", "أوراق التحاق الزوجة أو الزوج أو الأبناء."),
      o("Visit visas", "تأشيرات الزيارة", "Family, business and tourist requests, typed and checked.", "طلبات زيارة عائلية وتجارية وسياحية مع الطباعة والمراجعة."),
      o("Vehicles and licences", "المركبات والرخص", "Registration renewal, transfer of ownership and driving licence renewal.", "تجديد الاستمارة ونقل الملكية وتجديد رخصة القيادة."),
      o("National address", "العنوان الوطني", "Adding or changing your address details.", "إضافة أو تعديل بيانات عنوانك."),
      o("Certificates", "الشهادات", "Requests such as a police clearance (good conduct) certificate.", "طلبات مثل شهادة حسن السيرة والسلوك."),
    ],
    bring: [["Passport and QID copies", "نسخ جواز السفر والبطاقة الشخصية"], ["A photo with a plain background", "صورة شخصية بخلفية سادة"], ["For family: marriage and birth certificates, attested", "للعائلة: عقد الزواج وشهادات الميلاد مصدقة"], ["For staff: company and establishment papers", "للموظفين: أوراق الشركة والمنشأة"], ["The phone registered in your name", "الهاتف المسجل باسمك"]],
    good: [
      o("Can I do it myself?", "هل يمكنني إنجازها بنفسي؟", "Yes, many people do it in Metrash. Come to us when you are unsure of the papers, the language or the form.", "نعم، كثيرون ينجزونها في مطراش. زرنا عندما لا تكون متأكداً من الأوراق أو اللغة أو النموذج."),
      o("Can you speed up a request?", "هل يمكنكم تسريع الطلب؟", "No. The Ministry decides and sets the time. A complete application simply avoids being sent back.", "لا. الوزارة هي من يقرر ويحدد المدة. الطلب المكتمل يجنبك فقط إعادته إليك."),
      o("Someone called and asked for my code", "اتصل بي شخص وطلب الرمز", "Hang up. No office needs your code, and we will never ask for it.", "أغلق الخط. لا تحتاج أي جهة إلى الرمز ولن نطلبه منك أبداً."),
    ],
    links: [site.moi, site.nas, site.hukoomi],
  },
  "/ministry-of-labour-services-qatar": {
    heading: ["Work permits, contracts and salary files", "تصاريح العمل والعقود وملفات الرواتب"],
    intro: ["For companies hiring in Qatar and for people changing job. We prepare the contract and the request on the Ministry of Labour e-services, and the company or worker approves it from their own account.", "للشركات التي توظف في قطر وللراغبين في تغيير العمل. نجهز العقد والطلب في خدمات وزارة العمل الإلكترونية، وتوافق الشركة أو العامل من حسابه الخاص."],
    offers: [
      o("Work permits", "تصاريح العمل", "New, renewal and cancellation requests.", "طلبات جديدة وتجديد وإلغاء."),
      o("Recruitment approval", "موافقات الاستقدام", "Requests to bring in workers, with the jobs and numbers you need.", "طلبات استقدام العمال بالمهن والأعداد التي تحتاجها."),
      o("Employment contracts", "عقود العمل", "Typed in Arabic and English and prepared for authentication.", "طباعة بالعربية والإنجليزية وتجهيزها للتصديق."),
      o("Change of employer", "تغيير جهة العمل", "The notice, the request and the papers of both sides.", "الإشعار والطلب وأوراق الطرفين."),
      o("Change of occupation", "تغيير المهنة", "When the job on the permit no longer fits the work.", "عندما لا تطابق المهنة في التصريح العمل الفعلي."),
      o("WPS salary file", "ملف الرواتب WPS", "Made ready for your bank each month.", "تجهيزه للبنك كل شهر."),
    ],
    bring: [["Company registration and establishment card", "السجل التجاري وبطاقة المنشأة"], ["Passport or QID of the worker", "جواز السفر أو البطاقة الشخصية للعامل"], ["Job title, salary and start date", "المسمى الوظيفي والراتب وتاريخ البدء"], ["Certificates for skilled jobs", "الشهادات للمهن التخصصية"], ["For a change: the current contract", "للتغيير: العقد الحالي"]],
    good: [
      o("Do I need a no-objection letter to change job?", "هل أحتاج عدم ممانعة لتغيير العمل؟", "Under the labour reforms a no-objection certificate is generally not needed, but notice periods apply. Check your own case with the Ministry of Labour.", "بموجب إصلاحات العمل لا يلزم عموماً خطاب عدم ممانعة، لكن تنطبق فترات الإشعار. تأكد من حالتك لدى وزارة العمل."),
      o("Who signs in?", "من يسجل الدخول؟", "The authorised person of the company, or the worker, with their own national login.", "المفوض عن الشركة أو العامل بحسابه الوطني الخاص."),
      o("Do you find jobs?", "هل توفرون وظائف؟", "Not on this page. We only prepare papers. Never pay anyone for a visa or a job offer you have not checked.", "ليس في هذه الصفحة، فنحن نجهز الأوراق فقط. لا تدفع لأحد مقابل تأشيرة أو عرض عمل لم تتحقق منه."),
    ],
    links: [site.mol, site.nas, site.hukoomi],
  },
  "/hukoomi-services-qatar": {
    heading: ["Online services, with someone beside you", "خدمات إلكترونية مع من يساعدك"],
    intro: ["Hukoomi is the portal that brings together the online services of many government bodies in Qatar. If the page, the language or the upload is difficult, sit with us and we do it together.", "حكومي هي البوابة التي تجمع الخدمات الإلكترونية لجهات حكومية كثيرة في قطر. إذا صعبت عليك الصفحة أو اللغة أو رفع الملفات فاجلس معنا وننجزها معاً."],
    offers: [
      o("Health card", "البطاقة الصحية", "New card or renewal.", "إصدار جديد أو تجديد."),
      o("Water and electricity", "الكهرباء والماء", "Opening, moving or closing an account.", "فتح الحساب أو نقله أو إغلاقه."),
      o("Rental contract", "عقد الإيجار", "Papers for registering a lease with the municipality.", "أوراق تسجيل عقد الإيجار لدى البلدية."),
      o("School registration", "التسجيل في المدارس", "Forms and copies for your children.", "النماذج والنسخ لأبنائك."),
      o("Login help", "المساعدة في الدخول", "How to open and use your own Tawtheeq account.", "كيفية فتح حساب توثيق الخاص بك واستخدامه."),
      o("Scan and upload", "المسح والرفع", "Clear PDFs in the size the website accepts.", "ملفات PDF واضحة بالحجم الذي يقبله الموقع."),
    ],
    bring: [["QID", "البطاقة الشخصية"], ["The phone registered in your name", "الهاتف المسجل باسمك"], ["The old card or bill, if it is a renewal", "البطاقة أو الفاتورة القديمة عند التجديد"], ["Rental contract and building number", "عقد الإيجار ورقم المبنى"]],
    good: [
      o("Is Hukoomi the same as Metrash?", "هل حكومي هو نفسه مطراش؟", "No. Metrash is the Ministry of Interior app, for residence, visas and traffic. Hukoomi covers services across government.", "لا. مطراش تطبيق وزارة الداخلية للإقامة والتأشيرات والمرور، أما حكومي فيشمل خدمات الجهات الحكومية."),
      o("Who should press send?", "من يضغط زر الإرسال؟", "You. Read the form first. It is your declaration, even when we type it.", "أنت. اقرأ النموذج أولاً فهو إقرارك حتى لو طبعناه نحن."),
    ],
    links: [site.hukoomi, site.nas, site.moi],
  },
  "/company-formation-qatar": {
    heading: ["From an idea to an open door", "من الفكرة إلى فتح الأبواب"],
    intro: ["We prepare the papers for a company on the mainland, in the order the Single Window asks for them, and keep a list of what is done and what is next. Free zones and the Financial Centre have their own process.", "نجهز أوراق تأسيس الشركة داخل قطر بالترتيب الذي تطلبه النافذة الواحدة، مع قائمة بما تم وما هو التالي. وللمناطق الحرة ومركز قطر للمال إجراءات خاصة بها."],
    offers: [
      o("Company type and activity", "نوع الشركة والنشاط", "The usual choices explained, with the activity that matches your work.", "شرح الخيارات المعتادة والنشاط الذي يطابق عملك."),
      o("Trade name", "الاسم التجاري", "Names checked and the reservation request typed.", "التحقق من الأسماء وطباعة طلب الحجز."),
      o("Commercial registration", "السجل التجاري", "Partner papers, articles of association and the CR request.", "أوراق الشركاء وعقد التأسيس وطلب السجل."),
      o("Commercial licence", "الرخصة التجارية", "Lease, building papers and sign, ready for the licence.", "عقد الإيجار وأوراق المبنى واللوحة جاهزة للرخصة."),
      o("Establishment card and labour file", "بطاقة المنشأة وملف العمل", "Needed before you hire anyone.", "مطلوبة قبل أن توظف أي شخص."),
      o("Renewals and changes", "التجديد والتعديل", "CR and licence renewal, new partner, activity, name or address.", "تجديد السجل والرخصة أو تعديل شريك أو نشاط أو اسم أو عنوان."),
    ],
    more: {
      heading: ["The usual order", "الترتيب المعتاد"],
      list: [
        o("Choose the legal form and activity", "اختيار الشكل القانوني والنشاط", "Some activities need approval from another ministry first.", "بعض الأنشطة تحتاج إلى موافقة وزارة أخرى أولاً."),
        o("Reserve the trade name", "حجز الاسم التجاري", "Have two or three names ready in case the first is taken.", "جهز اسمين أو ثلاثة في حال كان الأول محجوزاً."),
        o("Sign the company papers", "توقيع أوراق الشركة", "Partners, shares, manager and the true owner of the company.", "الشركاء والحصص والمدير والمستفيد الحقيقي."),
        o("Get the commercial registration", "إصدار السجل التجاري", "With this the company exists.", "به تصبح الشركة قائمة."),
        o("Rent a place and get the licence", "استئجار المقر وإصدار الرخصة", "Check that the building is allowed for your activity before you pay rent.", "تأكد أن المبنى مسموح لنشاطك قبل دفع الإيجار."),
        o("Establishment card, bank and tax", "بطاقة المنشأة والبنك والضريبة", "Then stamp, sign, email and staff.", "ثم الختم واللوحة والبريد والموظفون."),
      ],
    },
    bring: [["QID or passport of every partner", "البطاقة الشخصية أو جواز السفر لكل شريك"], ["Three trade names in order", "ثلاثة أسماء تجارية بالترتيب"], ["What the company will do", "ما ستقوم به الشركة"], ["Share of each partner and who will manage", "حصة كل شريك ومن سيدير الشركة"], ["Lease, once you have a place", "عقد الإيجار بعد توفر المقر"]],
    good: [
      o("Can a foreigner own the whole company?", "هل يمكن لغير القطري تملك الشركة كاملة؟", "In many activities up to 100% foreign ownership is possible, subject to approval. Some activities stay limited, so check yours first.", "يمكن في أنشطة كثيرة التملك حتى 100% بعد الموافقة، وتبقى أنشطة محددة مقيدة، لذا تحقق من نشاطك أولاً."),
      o("Is this legal advice?", "هل هذه استشارة قانونية؟", "No. For contracts between partners and tax questions, use a licensed lawyer or accountant. We prepare and type the papers.", "لا. لعقود الشركاء وأسئلة الضرائب استعن بمحامٍ أو محاسب مرخص. نحن نجهز الأوراق ونطبعها."),
      o("What else will I need?", "ماذا سأحتاج أيضاً؟", "Stamp, letterhead, sign, office furniture, website and email. We do all of these too, so ask for one quote.", "الختم والورق الرسمي واللوحة وأثاث المكتب والموقع والبريد، ونقدمها كلها فاطلب عرض سعر واحداً."),
    ],
    links: [site.window, site.mol, site.moi, site.hukoomi],
  },
  "/document-attestation-qatar": {
    heading: ["Stamps in the right order", "الأختام بالترتيب الصحيح"],
    intro: ["A certificate from another country usually has to be attested there first and then completed in Qatar. One issued in Qatar is attested here for use abroad. We tell you which case is yours and prepare the request.", "الشهادة الصادرة من بلد آخر تُصدق عادة هناك أولاً ثم يُستكمل التصديق في قطر، والصادرة في قطر تُصدق هنا للاستخدام في الخارج. نخبرك بحالتك ونجهز الطلب."],
    offers: [
      o("Degrees and school certificates", "الشهادات الجامعية والمدرسية", "For work permits, study and equivalency.", "لتصاريح العمل والدراسة والمعادلة."),
      o("Marriage and birth", "الزواج والميلاد", "For family residence and visas.", "لإقامة العائلة والتأشيرات."),
      o("Company papers", "أوراق الشركات", "Invoices, certificates of origin, contracts and authorisations.", "الفواتير وشهادات المنشأ والعقود والتفويضات."),
      o("Online request", "الطلب الإلكتروني", "The Ministry of Foreign Affairs request, filled in with you.", "تعبئة طلب وزارة الخارجية معك."),
      o("Embassy forms", "نماذج السفارات", "Appointment and form for your own embassy in Doha.", "الموعد والنموذج لسفارتك في الدوحة."),
      o("Translation and copies", "الترجمة والنسخ", "Clear scans and a matching translation.", "مسح واضح وترجمة مطابقة."),
    ],
    bring: [["The original document", "المستند الأصلي"], ["Passport or QID copy of the owner", "نسخة جواز السفر أو البطاقة الشخصية لصاحبه"], ["Any stamps already on it", "الأختام الموجودة عليه"], ["Where it will be used", "الجهة التي سيُستخدم لديها"]],
    good: [
      o("Can it all be done in Qatar?", "هل يمكن إنجازه كله في قطر؟", "Not if the first stamps are missing. Those come from the country that issued the paper.", "لا، إذا كانت الأختام الأولى ناقصة، فهي تصدر من البلد الذي أصدر المستند."),
      o("Should I laminate my certificate?", "هل أغلف شهادتي؟", "No. A laminated paper cannot be stamped and may be refused.", "لا. الورقة المغلفة لا يمكن ختمها وقد تُرفض."),
    ],
    links: [site.mofa, site.nas, site.hukoomi],
  },
  "/translation-services-qatar": {
    heading: ["Every name and number checked twice", "كل اسم ورقم يُراجع مرتين"],
    intro: ["Names are written the way they are in the passport, and dates and numbers are read back against the original. The page looks like the one you gave us, so both can be read side by side.", "نكتب الأسماء كما في جواز السفر ونراجع التواريخ والأرقام مع الأصل. وتأتي الصفحة بشكل الأصل نفسه ليسهل قراءتهما معاً."],
    offers: [
      o("Certificates", "الشهادات", "Birth, marriage, degree and experience.", "الميلاد والزواج والشهادات الدراسية والخبرة."),
      o("Contracts", "العقود", "Rent, work, supply and partnership.", "الإيجار والعمل والتوريد والشراكة."),
      o("Letters", "الخطابات", "To ministries, banks, schools and companies.", "إلى الوزارات والبنوك والمدارس والشركات."),
      o("Company papers", "أوراق الشركات", "Profiles, quotations, policies and tenders.", "ملفات الشركات وعروض الأسعار والسياسات والمناقصات."),
      o("Websites and menus", "المواقع وقوائم الطعام", "Written so they read well, not word by word.", "بأسلوب طبيعي لا بترجمة حرفية."),
      o("Typing from paper", "الطباعة من الورق", "Old or handwritten pages typed again, then translated.", "إعادة طباعة الصفحات القديمة أو المكتوبة بخط اليد ثم ترجمتها."),
    ],
    bring: [["A clear photo or scan of every page", "صورة أو مسح واضح لكل صفحة"], ["Passport spelling of each name", "تهجئة الأسماء كما في جواز السفر"], ["Who will receive it", "الجهة التي ستستلمه"], ["The day you need it", "اليوم الذي تحتاجه فيه"]],
    good: [
      o("Will a ministry or court accept it?", "هل تقبلها الوزارة أو المحكمة؟", "Some ask for a translator licensed in Qatar, with a stamp. Tell us who will receive it and we say honestly whether you need one.", "بعض الجهات تطلب مترجماً مرخصاً في قطر مع ختم. أخبرنا بالجهة المستلمة ونقول لك بصدق إن كنت تحتاجه."),
      o("Is my paper kept private?", "هل تبقى أوراقي سرية؟", "Yes. We use it only for your job and delete it when you ask.", "نعم. نستخدمها لعملك فقط ونحذفها عند طلبك."),
    ],
    links: [site.hukoomi, site.mofa],
  },
};
