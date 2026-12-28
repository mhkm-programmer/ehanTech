// After a free tool: what we can make or do with the result. Each tool has
// [heading, sentence, addresses]; an address is a service page, or a product of a
// shop page as "/page?item=product". Say only what we really offer: no prices here.
import { pageShops, shops } from "./shop.js";
import { getMakePage } from "./makePages.js";
import { getTrail } from "./navigation.js";

const print = (id) => `/printing-services-qatar?item=${id}`;
const photo = (id) => `/photo-studio-qatar?item=${id}`;
const typing = (id) => `/typing-center-qatar?item=${id}`;

export const nextSteps = {
  "/design-your-product-qatar": [["Order the design you made", "اطلب التصميم الذي أنشأته"], ["Send it to us and we confirm the price, the size and the delivery with you.", "أرسله إلينا ونؤكد معك السعر والمقاس والتوصيل."], [print("tshirts"), print("mugs"), "/mobile-accessories-shop-qatar?item=custom-case", photo("photo-cushion")]],
  "/3d-model-maker-qatar": [["We can build what you designed", "يمكننا تنفيذ ما صممته"], ["Send the design for a price. We visit to measure before anything is made.", "أرسل التصميم لمعرفة السعر، ونزورك لأخذ المقاسات قبل التصنيع."], ["/wardrobes-cabinets-qatar", "/sofa-sets-qatar", "/office-furniture-qatar", "/aluminium-doors-qatar"]],
  "/home-design-3d-qatar": [["We can build and furnish it", "يمكننا بناؤه وتأثيثه"], ["Send your design. We visit, measure and give you one price for the work and the furniture.", "أرسل تصميمك، ونزورك ونأخذ المقاسات ونقدم سعراً واحداً للتنفيذ والأثاث."], ["/villa-renovation-qatar", "/construction-work-qatar", "/home-furniture-qatar", "/wardrobes-cabinets-qatar"]],
  "/pdf-editor-qatar": [["Need it printed, typed or translated?", "هل تحتاج إلى طباعته أو كتابته أو ترجمته؟"], ["Send the file and collect it finished.", "أرسل الملف واستلمه جاهزاً."], [typing("print-bw"), typing("translation"), typing("typing"), typing("binding")]],
  "/material-calculator-qatar": [["Need the work done too?", "هل تحتاج إلى تنفيذ العمل أيضاً؟"], ["Give us your quantities and we quote for the materials and the work together.", "أعطنا الكميات ونقدم لك سعراً للمواد والتنفيذ معاً."], ["/tile-marble-works-qatar", "/painting-services-qatar", "/spc-flooring-qatar", "/gypsum-ceiling-qatar"]],
  "/measuring-tools-qatar": [["Made to the size you measured", "يُصنع بالمقاس الذي أخذته"], ["Send your marked photo. We check the measurements at your place before we start.", "أرسل صورتك مع المقاسات، ونراجعها في موقعك قبل البدء."], ["/curtains-blinds-qatar", "/wardrobes-cabinets-qatar", "/shower-glass-qatar", "/aluminium-windows-qatar"]],
  "/floor-plan-drawing-qatar": [["Turn the plan into a finished room", "حوّل المخطط إلى غرفة جاهزة"], ["Send us the drawing and we quote for the building, the finishing and the furniture.", "أرسل المخطط ونقدم لك سعر البناء والتشطيب والأثاث."], ["/villa-renovation-qatar", "/office-renovation-qatar", "/gypsum-partition-qatar", "/furniture-qatar"]],
  "/get-quotation-qatar": [["Not sure what to choose yet?", "لم تقرر بعد؟"], ["Look at our own work, or try your idea in 3D first.", "شاهد أعمالنا أو جرّب فكرتك بعرض ثلاثي الأبعاد أولاً."], ["/portfolio", "/gallery", "/3d-model-maker-qatar"]],
  "/quotation-invoice-receipt-maker-qatar": [["Have your papers printed as books", "اطبع أوراقك على شكل دفاتر"], ["We print invoices and receipts with copies and numbers, and make the stamp to go with them.", "نطبع الفواتير والسندات بنسخ وأرقام متسلسلة، ونصنع الختم المناسب لها."], [print("bill-book"), print("stamps"), print("letterheads"), print("business-cards")]],
  "/cv-maker-qatar": [["Ready for the interview?", "هل أنت جاهز للمقابلة؟"], ["We check and improve your CV, print it, and take the photo that goes on it.", "نراجع سيرتك الذاتية ونحسنها ونطبعها ونلتقط الصورة المناسبة لها."], [typing("cv-service"), photo("passport-photos"), typing("translation"), typing("print-colour")]],
  "/letter-maker-qatar": [["From letter to official paper", "من الرسالة إلى ورقة رسمية"], ["We translate and print your letter, on your own letterhead with your stamp.", "نترجم رسالتك ونطبعها على ورقك الرسمي مع ختمك."], [typing("translation"), print("letterheads"), print("stamps"), print("envelopes")]],
  "/cheque-writer-qatar": [["More for your accounts desk", "المزيد لقسم الحسابات"], ["We print receipt and payment voucher books with your logo and numbers, and make company stamps.", "نطبع دفاتر سندات القبض والصرف بشعارك وأرقام متسلسلة، ونصنع أختام الشركات."], [print("bill-book"), print("stamps"), print("letterheads"), "/quotation-invoice-receipt-maker-qatar"]],
  "/passport-photo-maker-qatar": [["Want them printed?", "هل تريد طباعتها؟"], ["Send the sheet and collect real photo prints, or have new photos taken in our studio.", "أرسل الصفحة واستلم صوراً مطبوعة، أو التقط صوراً جديدة في الاستوديو."], [photo("passport-photos"), photo("photo-prints"), typing("forms"), typing("lamination")]],
  "/background-remover-qatar": [["Put your cut-out on something real", "ضع صورتك على منتج حقيقي"], ["Send the picture and we print it on the product you choose.", "أرسل الصورة ونطبعها على المنتج الذي تختاره."], [print("tshirts"), print("stickers"), print("mugs"), photo("collage")]],
  "/image-tools-qatar": [["Print the picture you edited", "اطبع الصورة التي عدّلتها"], ["As a photo, in a frame or as a gift with a name on it.", "كصورة أو في إطار أو كهدية تحمل اسماً."], [photo("photo-prints"), photo("framed"), photo("photo-mug"), photo("photo-calendar")]],
  "/image-resize-pdf-tools-qatar": [["We can finish the paperwork", "يمكننا إكمال أوراقك"], ["Bring or send your files for forms, scans, printing and binding.", "أحضر ملفاتك أو أرسلها لتعبئة النماذج والمسح والطباعة والتجليد."], [typing("forms"), typing("scan"), typing("print-bw"), typing("binding")]],
  "/salary-slip-wps-qatar": [["Set up your office papers", "جهّز أوراق مكتبك"], ["Pay slips, company stationery and staff cards, printed with your logo.", "قسائم الرواتب والمطبوعات وبطاقات الموظفين بشعارك."], [print("id-cards"), print("letterheads"), print("stamps"), "/manpower-supply-qatar"]],
  "/text-qr-barcode-tools-qatar": [["Put your code where customers see it", "ضع الرمز حيث يراه العملاء"], ["We print QR codes on stickers, cards, menus and stands.", "نطبع رموز QR على الملصقات والبطاقات والقوائم والستاندات."], [print("stickers"), print("business-cards"), print("menus"), print("rollup")]],
  "/photo-restoration-qatar": [["Give the old photo a new frame", "امنح الصورة القديمة إطاراً جديداً"], ["We print it, frame it, and repair by hand what the tool could not.", "نطبعها ونضعها في إطار ونصلح يدوياً ما لم تستطع الأداة إصلاحه."], [photo("restoration"), photo("framed"), photo("photo-prints"), photo("collage")]],
  "/print-design-quotation-qatar": [["Goes well with your printing", "يكمل مطبوعاتك"], ["Reach more customers with the same design.", "صل إلى عملاء أكثر بالتصميم نفسه."], ["/social-media-ads-maker-qatar", "/digital-marketing-qatar", print("signboard"), print("uniforms")]],
  "/social-media-ads-maker-qatar": [["Let us run the ads for you", "دعنا ندير إعلاناتك"], ["We set up the campaign, make the pages people land on and print the same offer for your shop.", "نجهز الحملة والصفحات التي يصل إليها الزائر ونطبع العرض نفسه لمحلك."], ["/online-ads-services-qatar", "/digital-marketing-qatar", "/website-development-qatar", print("flyers")]],
  "/pdf-word-converter-qatar": [["Need it typed, translated or printed?", "هل تحتاج إلى كتابته أو ترجمته أو طباعته؟"], ["Send the file and collect it finished.", "أرسل الملف واستلمه جاهزاً."], [typing("pdf-word"), typing("translation"), typing("print-bw"), typing("binding")]],
  "/language-converter-qatar": [["For papers that must be right", "للأوراق التي يجب أن تكون دقيقة"], ["A person types and checks the translation before you hand it in.", "يكتب شخص الترجمة ويراجعها قبل أن تقدمها."], [typing("translation"), typing("typing"), typing("forms")]],
  "/daily-calculators-qatar": [["Planning something at home?", "هل تخطط لشيء في منزلك؟"], ["Work out what it needs, then ask us for a written price.", "احسب ما يلزمه ثم اطلب منا سعراً مكتوباً."], ["/material-calculator-qatar", "/get-quotation-qatar", "/villa-renovation-qatar"]],
  "/text-avatar-maker-qatar": [["Wear it, stick it, give it", "البسه أو الصقه أو أهدِه"], ["Your name or avatar printed on the product you choose.", "اسمك أو صورتك الرمزية على المنتج الذي تختاره."], [print("tshirts"), print("stickers"), "/mobile-accessories-shop-qatar?item=custom-case", print("mugs")]],
};

/** The label of an address, and where the link goes. */
export const stepLink = (address) => {
  const [page, id] = address.split("?item=");
  if (!id) return { label: getTrail(page).at(-1).label, to: page, page };
  const item = pageShops[page].flatMap((key) => shops[key].flatMap((g) => g.items)).find((x) => x.id === id);
  return { label: item.label, to: getMakePage(id)?.to || `${address}#order`, page };
};
