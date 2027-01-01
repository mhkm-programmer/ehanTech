import { ideaPages } from "./portfolioIdeas.js";

// The portfolio pages: one for each kind of work we have our own photos of (see
// gallery.js, `category`). Texts are [english, arabic] pairs. Say only what we do;
// `films` are 3D example designs (tools/modelLibrary.js), and the page calls them that.
export const portfolioPages = [
  {
    slug: "majlis-seating", category: "majlis", photoOf: "/majlis-tents-qatar",
    title: ["Majlis and seating", "المجالس والجلسات"],
    summary: ["Round, long and corner majlis seating made for the room, with the curtains, carpet and tables to match.", "مجالس دائرية وطويلة وزاوية تُصنع حسب الغرفة، مع الستائر والسجاد والطاولات المتناسقة."],
    choose: [["The shape: along the walls, U-shaped, round or a corner", "الشكل: على الجدران أو حرف U أو دائري أو زاوية"], ["Fabric, colour, buttons and trim", "القماش واللون والأزرار والزخارف"], ["Seat height and firmness, and how many people should sit", "ارتفاع المقعد وصلابته وعدد الجالسين"], ["Curtains and carpet in the same colours", "ستائر وسجاد بالألوان نفسها"]],
    send: [["The length of each wall", "طول كل جدار"], ["Where the doors, windows and AC are", "أماكن الأبواب والنوافذ والمكيف"], ["A photo of the empty room, or a majlis you like", "صورة للغرفة فارغة أو لمجلس يعجبك"]],
    links: ["/sofa-sets-qatar", "/living-room-curtains-qatar", "/carpet-installation-qatar", "/majlis-tents-qatar"], films: ["set-majlis", "majlisu", "corner"],
  },
  {
    slug: "curtains-and-blinds", category: "curtains", photoOf: "/curtains-blinds-qatar",
    title: ["Curtains and blinds", "الستائر"],
    summary: ["Draped, wave, blackout and sheer curtains, and wooden blinds, sewn and fitted to the window.", "ستائر كلاسيكية وموجية ومعتمة وشيفون وستائر خشبية، تُخاط وتُركب حسب النافذة."],
    choose: [["How dark the room should be: sheer, dim-out or blackout", "درجة التعتيم: شيفون أو نصف معتم أو معتم"], ["The heading: wave, pleated or classic drapes", "شكل الأعلى: موجي أو كسرات أو كلاسيكي"], ["One layer, or a sheer behind the main curtain", "طبقة واحدة أو شيفون خلف الستارة"], ["Hand-drawn or with a motor", "يدوية أو بمحرك"]],
    send: [["Width and height of each window", "عرض كل نافذة وارتفاعها"], ["The distance from the window to the ceiling", "المسافة من النافذة إلى السقف"], ["A photo of the window from inside", "صورة للنافذة من الداخل"]],
    links: ["/curtains-blinds-qatar", "/blackout-curtains-qatar", "/wave-curtains-qatar", "/venetian-blinds-qatar"], films: ["curtainset", "set-living"],
  },
  {
    slug: "kitchens-and-wardrobes", category: "joinery", photoOf: "/wardrobes-cabinets-qatar",
    title: ["Kitchens and wardrobes", "المطابخ والخزائن"],
    summary: ["Kitchen cabinets, corner and sliding wardrobes, mirrored doors and children's beds, built to the space.", "خزائن مطابخ وخزائن ملابس زاوية ومنزلقة وأبواب بمرايا وأسرّة أطفال تُصنع حسب المساحة."],
    choose: [["Straight, L-shaped, U-shaped or with an island", "مستقيم أو حرف L أو حرف U أو مع جزيرة"], ["Hinged or sliding doors, plain or with a mirror", "أبواب مفصلية أو منزلقة، سادة أو بمرآة"], ["Material, colour, handles and worktop", "الخامة واللون والمقابض وسطح العمل"], ["Drawers, shelves, hanging space and lighting inside", "الأدراج والأرفف ومساحة التعليق والإضاءة الداخلية"]],
    send: [["Length, height and depth of the space", "طول المساحة وارتفاعها وعمقها"], ["Where the water, gas and sockets are", "أماكن الماء والغاز والمقابس"], ["What you want to keep in it", "ما تريد تخزينه فيها"]],
    links: ["/wardrobes-cabinets-qatar", "/custom-beds-qatar", "/carpenters-qatar", "/3d-model-maker-qatar"], films: ["wardrobe", "kitchenl", "bunk"],
  },
  {
    slug: "feature-walls", category: "walls", photoOf: "/wall-panels-qatar",
    title: ["Feature walls and TV units", "ديكور الجدران ووحدات التلفاز"],
    summary: ["TV walls with lighting, slatted wood, marble-effect panels, fluted panels and metal trim.", "جدران تلفاز بإضاءة وشرائح خشبية وألواح بتأثير الرخام وألواح مضلعة وإطارات معدنية."],
    choose: [["Wood slats, marble effect, fluted panels or wallpaper", "شرائح خشبية أو تأثير الرخام أو ألواح مضلعة أو ورق جدران"], ["Hidden light, and warm or white", "إضاءة مخفية، دافئة أو بيضاء"], ["Shelves and drawers around the TV", "أرفف وأدراج حول التلفاز"], ["Metal trim in gold, black or steel", "إطارات معدنية ذهبية أو سوداء أو فضية"]],
    send: [["Width and height of the wall", "عرض الجدار وارتفاعه"], ["The size of the TV", "مقاس التلفاز"], ["Where the sockets and cables come out", "أماكن المقابس والكابلات"]],
    links: ["/wall-panels-qatar", "/lighting-work-qatar", "/wallpaper-installation-qatar", "/gypsum-partition-qatar"], films: ["tv", "bookwall"],
  },
  {
    slug: "doors-and-facades", category: "doors", photoOf: "/aluminium-doors-qatar",
    title: ["Doors and façades", "الأبواب والواجهات"],
    summary: ["Entrance doors, aluminium and glass doors, arched openings and the front of the building.", "أبواب المداخل وأبواب الألمنيوم والزجاج والفتحات المقوسة وواجهات المباني."],
    choose: [["Aluminium, glass, steel or wood", "ألمنيوم أو زجاج أو حديد أو خشب"], ["Single, double, sliding or arched", "مفرد أو مزدوج أو منزلق أو مقوس"], ["Clear, frosted or tinted glass", "زجاج شفاف أو مثلج أو ملون"], ["Colour, handles and lock", "اللون والمقابض والقفل"]],
    send: [["Width and height of the opening", "عرض الفتحة وارتفاعها"], ["Which way the door should open", "اتجاه فتح الباب"], ["A photo from outside and from inside", "صورة من الخارج ومن الداخل"]],
    links: ["/aluminium-doors-qatar", "/glass-doors-qatar", "/construction-work-qatar", "/steel-gates-qatar"], films: ["archdoor", "slidingdoor", "glassdoor"],
  },
  {
    slug: "office-furniture", category: "office", photoOf: "/office-furniture-qatar",
    title: ["Office furniture", "الأثاث المكتبي"],
    summary: ["Workstations, meeting tables, manager desks, reception counters and filing cabinets.", "محطات عمل وطاولات اجتماعات ومكاتب تنفيذية ومكاتب استقبال وخزائن ملفات."],
    choose: [["How many people work in the room", "عدد العاملين في الغرفة"], ["Open workstations or with screens between", "محطات مفتوحة أو بفواصل"], ["Storage for each desk or shared cabinets", "تخزين لكل مكتب أو خزائن مشتركة"], ["Colours that go with your logo", "ألوان تناسب شعارك"]],
    send: [["The floor plan, or the length and width of the room", "المخطط أو طول الغرفة وعرضها"], ["The number of desks, chairs and cabinets", "عدد المكاتب والكراسي والخزائن"], ["The date you move in", "تاريخ الانتقال"]],
    links: ["/office-furniture-qatar", "/office-tables-qatar", "/office-chairs-qatar", "/office-renovation-qatar"], films: ["set-office", "reception", "meeting"],
  },
  {
    slug: "outdoor-and-carpets", category: "outdoor", photoOf: "/outdoor-seating-qatar",
    title: ["Outdoor areas and carpets", "الأعمال الخارجية والسجاد"],
    summary: ["Garden rooms, courtyards, green walls, artificial grass with paving, and carpets.", "جلسات الحدائق والأفنية والجدران الخضراء والعشب الصناعي مع الممرات والسجاد."],
    choose: [["Shade: pergola, tent or a glazed room", "الظل: برجولة أو خيمة أو غرفة زجاجية"], ["Grass, paving, or both", "عشب أو ممرات أو كلاهما"], ["Seating, lighting and plants", "الجلسات والإضاءة والنباتات"], ["Carpet pattern, thickness and backing", "نقشة السجاد وسمكه وبطانته"]],
    send: [["Length and width of the area", "طول المساحة وعرضها"], ["A photo in daylight", "صورة في ضوء النهار"], ["Where water and power are", "أماكن الماء والكهرباء"]],
    links: ["/outdoor-seating-qatar", "/pergola-installation-qatar", "/carpet-installation-qatar", "/tents-outdoor-works-qatar"], films: ["set-garden", "pergola", "outdoorsofa"],
  },
];

/** All portfolio pages: our own photos first, then design ideas for the other services. */
export const allPortfolio = [...portfolioPages, ...ideaPages];
export const portfolioPath = (p) => `/portfolio/${p.slug}`;
export const getPortfolioPage = (path) => allPortfolio.find((p) => portfolioPath(p) === path) || null;
