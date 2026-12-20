// Letters people ask a typing centre for, to fill in and change. Words in
// [brackets] are for the writer to replace.

import { longDate } from "./dates";
import { GREY, createPaper } from "./paper";

export const letterKinds = [
  ["job", ["Job application", "طلب توظيف"]],
  ["leave", ["Leave request", "طلب إجازة"]],
  ["salary", ["Salary certificate request", "طلب شهادة راتب"]],
  ["noc", ["No objection certificate request", "طلب شهادة عدم ممانعة"]],
  ["authority", ["Authorisation letter", "خطاب تفويض"]],
  ["resign", ["Resignation", "استقالة"]],
  ["complaint", ["Complaint", "شكوى"]],
  ["blank", ["Empty letter", "خطاب فارغ"]],
];

const texts = {
  en: {
    job: ["Application for the position of [job title]", "I would like to apply for the position of [job title] advertised on [where you saw it].\n\nI have [number] years of experience as a [your work]. In my last job at [company] I was responsible for [main duties].\n\nMy CV is attached. I can start on [date] and I am available for an interview at any time that suits you."],
    leave: ["Request for annual leave", "I would like to request [number] days of annual leave from [first day] to [last day]. I will return to work on [date].\n\n[Name of colleague] has agreed to cover my duties while I am away. I can be reached on the number above if needed.\n\nPlease let me know if these dates are approved."],
    salary: ["Request for a salary certificate", "Please issue a salary certificate in my name for [bank, embassy or other office].\n\nMy employee number is [number] and I have worked as a [job title] since [date].\n\nI need the certificate by [date]."],
    noc: ["Request for a no objection certificate", "Please issue a no objection certificate for [reason, such as a visit visa or a driving licence].\n\nMy employee number is [number] and I have worked as a [job title] since [date].\n\nI need the certificate by [date]."],
    authority: ["Authorisation", "I, [your full name], holder of ID number [number], authorise [name of the person], holder of ID number [number], to [collect documents, submit an application or other task] on my behalf.\n\nThis authorisation is valid from [date] to [date]. Copies of both ID cards are attached."],
    resign: ["Resignation from the position of [job title]", "Please accept this letter as notice of my resignation from the position of [job title]. As my contract asks for [number] days of notice, my last working day will be [date].\n\nI will finish my current work and hand over my duties before I leave. Thank you for the opportunity to work here."],
    complaint: ["Complaint about [product or service]", "On [date] I [bought or ordered] [product or service] from you. The receipt number is [number].\n\nThe problem is: [what went wrong].\n\nI would like you to [repair, replace or refund] it by [date]. Copies of the receipt and photos are attached."],
    blank: ["", ""],
  },
  ar: {
    job: ["طلب التقدم لوظيفة [المسمى الوظيفي]", "أود التقدم لوظيفة [المسمى الوظيفي] المعلن عنها في [مكان الإعلان].\n\nلدي خبرة [عدد] سنوات في مجال [العمل]، وكنت مسؤولاً في عملي الأخير لدى [الشركة] عن [المهام الرئيسية].\n\nأرفق سيرتي الذاتية، ويمكنني بدء العمل في [التاريخ]، وأنا مستعد للمقابلة في الوقت المناسب لكم."],
    leave: ["طلب إجازة سنوية", "أرجو الموافقة على منحي إجازة سنوية لمدة [عدد] يوماً من [أول يوم] إلى [آخر يوم]، على أن أعود إلى العمل في [التاريخ].\n\nسيتولى [اسم الزميل] مهامي خلال فترة غيابي، ويمكن التواصل معي على الرقم أعلاه عند الحاجة."],
    salary: ["طلب شهادة راتب", "أرجو إصدار شهادة راتب باسمي لتقديمها إلى [البنك أو السفارة أو جهة أخرى].\n\nرقمي الوظيفي [الرقم]، وأعمل بوظيفة [المسمى الوظيفي] منذ [التاريخ].\n\nأحتاج إلى الشهادة قبل [التاريخ]."],
    noc: ["طلب شهادة عدم ممانعة", "أرجو إصدار شهادة عدم ممانعة لغرض [السبب، مثل تأشيرة زيارة أو رخصة قيادة].\n\nرقمي الوظيفي [الرقم]، وأعمل بوظيفة [المسمى الوظيفي] منذ [التاريخ].\n\nأحتاج إلى الشهادة قبل [التاريخ]."],
    authority: ["تفويض", "أنا [الاسم الكامل]، حامل البطاقة الشخصية رقم [الرقم]، أفوض السيد/السيدة [اسم الشخص]، حامل البطاقة الشخصية رقم [الرقم]، بالقيام بـ[استلام المستندات أو تقديم الطلب أو غير ذلك] نيابة عني.\n\nيسري هذا التفويض من [التاريخ] إلى [التاريخ]. مرفق صور من البطاقتين."],
    resign: ["استقالة من وظيفة [المسمى الوظيفي]", "أرجو قبول استقالتي من وظيفة [المسمى الوظيفي]. وبما أن مدة الإشعار في عقدي [عدد] يوماً، سيكون آخر يوم عمل لي [التاريخ].\n\nسأنهي أعمالي الحالية وأسلم مهامي قبل المغادرة. شكراً لكم على فرصة العمل معكم."],
    complaint: ["شكوى بشأن [المنتج أو الخدمة]", "في تاريخ [التاريخ] [اشتريت أو طلبت] منكم [المنتج أو الخدمة]، ورقم الإيصال [الرقم].\n\nالمشكلة هي: [وصف المشكلة].\n\nأرجو [الإصلاح أو الاستبدال أو رد المبلغ] قبل [التاريخ]. مرفق صور من الإيصال والمنتج."],
    blank: ["", ""],
  },
};

const phrases = {
  en: { hello: "Dear Sir or Madam,", bye: "Yours faithfully,", subject: "Subject: " },
  ar: { hello: "السادة المحترمون،", bye: "وتفضلوا بقبول فائق الاحترام،", subject: "الموضوع: " },
};
export const letterText = (kind, lang) => {
  const [subject, body] = texts[lang][kind];
  return { subject, body, hello: phrases[lang].hello, bye: phrases[lang].bye };
};

export function drawLetter(l, k) {
  const rtl = l.lang === "ar";
  const paper = createPaper({ k, rtl, margin: [22, 24, 20] });
  const block = (name, rest) => {
    if (name) paper.text(name, { pt: 11.5, weight: 700 });
    for (const row of rest.split("\n").filter(Boolean)) paper.text(row, { pt: 10.5, color: GREY });
  };
  block(l.from, l.fromMore);
  paper.y += 6;
  paper.text(longDate(l.date, l.lang), { pt: 11 });
  paper.y += 6;
  block(l.to, l.toMore);
  paper.y += 8;
  if (l.subject) { paper.text(phrases[l.lang].subject + l.subject, { pt: 12, weight: 700 }); paper.y += 4; }
  if (l.hello) { paper.text(l.hello, { pt: 11 }); paper.y += 3; }
  paper.text(l.body, { pt: 11, line: 1.65 });
  paper.y += 7;
  paper.need(40);
  paper.text(l.bye, { pt: 11 });
  paper.y += 20;
  paper.text(l.from, { pt: 11, weight: 700 });
  return paper;
}
