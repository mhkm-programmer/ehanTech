// Blog articles: the list, titles and summaries, as [english, arabic] pairs.
// The text of each article is in src/pages/blogs/articleBodies.js.
// `photoOf` borrows the banner photo of another page (see media.js).
export const articles = [
  {
    slug: "how-to-write-a-cheque-in-qatar",
    photoOf: "/typing-center-qatar",
    service: "/cheque-writer-qatar",
    title: ["How to write a cheque in Qatar without mistakes", "كيف تكتب شيكاً في قطر بدون أخطاء"],
    summary: ["The name, the date, the amount in words and the crossing: what to check on a cheque before you sign it.", "الاسم والتاريخ والمبلغ كتابة والتسطير: ما يجب مراجعته في الشيك قبل توقيعه."],
  },
  {
    slug: "choosing-a-tawla-hadid-or-khashab",
    photoOf: "/custom-tawla-tables-qatar",
    service: "/custom-tawla-tables-qatar",
    title: ["Hadid or khashab: choosing a tawla for your home", "حديد أم خشب: كيف تختار طاولة لمنزلك"],
    summary: ["Steel, wood or both? Sizes, tops and legs explained for dining rooms, majlis, offices and gardens in Qatar.", "حديد أم خشب أم الاثنان؟ شرح المقاسات والأسطح والأرجل لغرف الطعام والمجالس والمكاتب والحدائق في قطر."],
  },
  {
    slug: "villa-renovation-checklist-qatar",
    photoOf: "/villa-renovation-qatar",
    service: "/villa-renovation-qatar",
    title: ["Villa renovation in Qatar: what to settle before work starts", "تجديد الفلل في قطر: ما الذي يجب حسمه قبل بدء العمل"],
    summary: ["Scope, approvals, materials and living arrangements: the decisions that keep a villa renovation on time and on budget.", "نطاق العمل والموافقات والمواد وترتيبات السكن: قرارات تحافظ على موعد المشروع وميزانيته."],
  },
  {
    slug: "curtains-for-qatar-sun",
    photoOf: "/living-room-curtains-qatar",
    service: "/curtains-blinds-qatar",
    title: ["Choosing curtains and blinds for strong Qatar sun", "كيف تختار الستائر المناسبة لشمس قطر القوية"],
    summary: ["How to pick blackout, sheer, roller or venetian window coverings room by room.", "كيف تختار بين الستائر المعتمة والشيفون والرول والمعدنية لكل غرفة."],
  },
  {
    slug: "spc-vinyl-or-parquet-flooring",
    photoOf: "/spc-flooring-qatar",
    service: "/flooring-interior-qatar",
    title: ["SPC, vinyl or parquet: which floor suits your home?", "SPC أم فينيل أم باركيه: أي أرضية تناسب منزلك؟"],
    summary: ["A plain comparison of three popular floors for water, wear, feel and repair.", "مقارنة مبسطة بين ثلاث أرضيات شائعة من حيث الماء والتحمل والملمس والإصلاح."],
  },
  {
    slug: "ac-service-before-summer",
    photoOf: "/ac-maintenance-qatar",
    service: "/ac-maintenance-qatar",
    title: ["Get your AC ready before the Qatar summer", "جهّز مكيفك قبل صيف قطر"],
    summary: ["What a proper AC service covers, what you can do yourself and the warning signs to act on.", "ماذا تشمل صيانة المكيف الصحيحة، وما يمكنك فعله بنفسك، والعلامات التي تستدعي التدخل."],
  },
];

export const getArticleByPath = (path) => articles.find((a) => `/blog/${a.slug}` === path) || null;
