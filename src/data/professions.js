// Work in Qatar from the first job to the top, for the jobs page.
// Each job: [English, Arabic, kinds of employer that often need it (keys of `sectors`)].

export const levels = [
  { key: "start", label: ["No experience needed", "لا تحتاج إلى خبرة"], jobs: [
    ["Cleaner", "عامل نظافة", "serve hotel health"], ["Helper", "عامل مساعد", "build serve group"], ["Office boy", "فراش مكتب", "group office serve"], ["Kitchen helper", "مساعد مطبخ", "food hotel"], ["Dishwasher", "عامل غسيل صحون", "food hotel"], ["Warehouse helper", "عامل مستودع", "move shop food"], ["Loader", "عامل تحميل", "move shop"], ["Car washer", "غاسل سيارات", "group move"], ["Gardener", "بستاني", "serve estate"], ["Shelf filler", "مرتب رفوف", "shop"], ["Laundry attendant", "عامل مغسلة", "hotel serve"], ["Nanny", "مربية أطفال", "serve"],
  ] },
  { key: "skill", label: ["Drivers and skilled trades", "السائقون وأصحاب الحرف"], jobs: [
    ["Driver", "سائق", "move group food"], ["Delivery rider", "سائق توصيل", "food move"], ["Heavy driver", "سائق معدات ثقيلة", "build move"], ["Bus driver", "سائق حافلة", "move school"], ["Electrician", "كهربائي", "build serve"], ["Plumber", "سباك", "build serve"], ["AC technician", "فني تكييف", "serve build"], ["Mason", "بنّاء", "build"], ["Carpenter", "نجار", "build group"], ["Painter", "دهان", "build serve"], ["Welder", "لحام", "build energy"], ["Steel fixer", "حداد مسلح", "build"], ["Scaffolder", "عامل سقالات", "build energy"], ["Car mechanic", "ميكانيكي سيارات", "group"], ["Crane operator", "مشغل رافعة", "build energy"], ["Forklift operator", "مشغل رافعة شوكية", "move shop"], ["Tailor", "خياط", "shop"], ["Security guard", "حارس أمن", "serve estate"],
  ] },
  { key: "serve", label: ["Shops, food and hotels", "المتاجر والمطاعم والفنادق"], jobs: [
    ["Waiter", "نادل", "food hotel"], ["Cook", "طباخ", "food hotel"], ["Barista", "باريستا", "food"], ["Cashier", "أمين صندوق", "shop food"], ["Salesman", "بائع", "shop group"], ["Sales lady", "بائعة", "shop"], ["Room attendant", "عامل غرف", "hotel"], ["Beautician", "خبيرة تجميل", "serve shop"], ["Barber", "حلاق", "serve"], ["Baker", "خباز", "food shop"], ["Cabin crew", "طاقم ضيافة جوية", "move"], ["Merchandiser", "منسق بضائع", "shop food"], ["Teacher assistant", "مساعدة معلمة", "school"],
  ] },
  { key: "office", label: ["Office and technical staff", "الموظفون والفنيون"], jobs: [
    ["Receptionist", "موظف استقبال", "hotel health office"], ["Secretary", "سكرتير", "group office"], ["Data entry", "مدخل بيانات", "group office"], ["Document controller", "مراقب وثائق", "build engineer energy"], ["Storekeeper", "أمين مستودع", "build move"], ["Accountant", "محاسب", "office group bank"], ["Customer service", "خدمة عملاء", "tech bank shop"], ["Sales executive", "مندوب مبيعات", "group tech insurance"], ["HR officer", "موظف موارد بشرية", "group office"], ["Purchasing officer", "موظف مشتريات", "build group"], ["Draftsman", "رسام هندسي", "engineer build"], ["Safety officer", "مسؤول سلامة", "build energy"], ["Supervisor", "مشرف", "build serve"], ["IT technician", "فني حاسوب", "tech"], ["Lab technician", "فني مختبر", "health energy"], ["Graphic designer", "مصمم جرافيك", "media tech"],
  ] },
  { key: "expert", label: ["Professionals", "أصحاب المهن"], jobs: [
    ["Civil engineer", "مهندس مدني", "build engineer"], ["Mechanical engineer", "مهندس ميكانيكي", "energy engineer build"], ["Electrical engineer", "مهندس كهربائي", "energy engineer build"], ["Quantity surveyor", "مهندس كميات", "build engineer"], ["Architect", "مهندس معماري", "engineer"], ["Nurse", "ممرض", "health"], ["Doctor", "طبيب", "health"], ["Pharmacist", "صيدلي", "health shop"], ["Teacher", "معلم", "school"], ["Software developer", "مطور برمجيات", "tech bank"], ["Data analyst", "محلل بيانات", "tech bank"], ["Auditor", "مدقق حسابات", "office bank"], ["Lawyer", "محام", "office"], ["Marketing specialist", "أخصائي تسويق", "media group shop"], ["Pilot", "طيار", "move"], ["Journalist", "صحفي", "media"],
  ] },
  { key: "lead", label: ["Managers and directors", "المديرون والتنفيذيون"], jobs: [
    ["Project manager", "مدير مشروع", "build engineer energy"], ["Restaurant manager", "مدير مطعم", "food hotel"], ["Store manager", "مدير متجر", "shop"], ["Operations manager", "مدير عمليات", "move serve group"], ["Finance manager", "مدير مالي", "bank group office"], ["HR manager", "مدير موارد بشرية", "group office"], ["Sales manager", "مدير مبيعات", "group tech"], ["School principal", "مدير مدرسة", "school"], ["Hotel manager", "مدير فندق", "hotel"], ["IT manager", "مدير تقنية معلومات", "tech bank"], ["General manager", "مدير عام", "group estate"], ["Director", "مدير تنفيذي", "group public office"], ["Consultant", "مستشار", "office health engineer"],
  ] },
].map((l) => ({ ...l, jobs: l.jobs.map(([en, ar, kinds]) => ({ label: [en, ar], kinds: kinds.split(" ") })) }));

const q = encodeURIComponent, slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");
/** Today's openings for one job in Qatar, on the sites that list them. */
export const openings = (job) => [
  ["LinkedIn", `https://www.linkedin.com/jobs/search/?keywords=${q(job)}&location=Qatar`],
  ["Indeed", `https://qa.indeed.com/jobs?q=${q(job)}`],
  ["Bayt", `https://www.bayt.com/en/qatar/jobs/${slug(job)}-jobs/`],
  ["Naukrigulf", `https://www.naukrigulf.com/${slug(job)}-jobs-in-qatar`],
  ["Google", `https://www.google.com/search?q=${q(`${job} jobs in Qatar`)}`],
];
