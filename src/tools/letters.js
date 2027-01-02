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
  ["experience", ["Experience certificate (from the company)", "شهادة خبرة (من الشركة)"]],
  ["salaryCert", ["Salary certificate (from the company)", "شهادة راتب (من الشركة)"]],
  ["nocIssue", ["No objection certificate (from the company)", "شهادة عدم ممانعة (من الشركة)"]],
  ["bank", ["Bank balance certificate request", "طلب شهادة رصيد بنكي"]],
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
    experience: ["Experience certificate", "This is to certify that [employee full name], [nationality], holder of Qatar ID number [number], worked with [company name] as a [job title] from [first day] to [last day].\n\nDuring this time [he or she] was responsible for [main duties]. [His or her] work and conduct were [very good].\n\nThis certificate is issued at the employee's request and without any responsibility on the company."],
    salaryCert: ["Salary certificate", "This is to certify that [employee full name], [nationality], holder of Qatar ID number [number] and passport number [number], has worked with [company name] as a [job title] since [date].\n\n[His or her] monthly salary is as follows:\nBasic salary: QAR [amount]\nHousing allowance: QAR [amount]\nTransport allowance: QAR [amount]\nOther allowances: QAR [amount]\nTotal monthly salary: QAR [amount]\n\nThe salary is paid into [bank name], account number [number].\n\nThis certificate is issued at the employee's request for [bank, embassy or other office], without any responsibility on the company."],
    nocIssue: ["No objection certificate", "This is to certify that [employee full name], [nationality], holder of Qatar ID number [number], is working with [company name] as a [job title] since [date].\n\nThe company has no objection to [him or her] [reason, such as applying for a driving licence, travelling to a country, or getting a family visa].\n\nThis certificate is issued at the employee's request and without any responsibility on the company."],
    bank: ["Request for a balance certificate", "I hold [account type] account number [number] with your [branch name] branch.\n\nPlease issue a certificate showing the balance of this account on [date], addressed to [embassy, office or To whom it may concern], for [reason, such as a visa application].\n\nPlease debit any charge from the same account. I will collect the certificate from the branch, or please send it to [email]."],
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
    experience: ["شهادة خبرة", "تشهد [اسم الشركة] بأن السيد/السيدة [الاسم الكامل للموظف]، [الجنسية]، حامل البطاقة الشخصية رقم [الرقم]، قد عمل لديها بوظيفة [المسمى الوظيفي] من [أول يوم] إلى [آخر يوم].\n\nوكان مسؤولاً خلال هذه الفترة عن [المهام الرئيسية]، وكان أداؤه وسلوكه [جيداً جداً].\n\nأعطيت هذه الشهادة بناءً على طلبه دون أدنى مسؤولية على الشركة."],
    salaryCert: ["شهادة راتب", "تشهد [اسم الشركة] بأن السيد/السيدة [الاسم الكامل للموظف]، [الجنسية]، حامل البطاقة الشخصية رقم [الرقم] وجواز السفر رقم [الرقم]، يعمل لديها بوظيفة [المسمى الوظيفي] منذ [التاريخ].\n\nويتقاضى راتباً شهرياً كالتالي:\nالراتب الأساسي: [المبلغ] ريال قطري\nبدل السكن: [المبلغ] ريال قطري\nبدل المواصلات: [المبلغ] ريال قطري\nبدلات أخرى: [المبلغ] ريال قطري\nإجمالي الراتب الشهري: [المبلغ] ريال قطري\n\nويُحوَّل الراتب إلى [اسم البنك]، حساب رقم [الرقم].\n\nأعطيت هذه الشهادة بناءً على طلبه لتقديمها إلى [البنك أو السفارة أو جهة أخرى] دون أدنى مسؤولية على الشركة."],
    nocIssue: ["شهادة عدم ممانعة", "تشهد [اسم الشركة] بأن السيد/السيدة [الاسم الكامل للموظف]، [الجنسية]، حامل البطاقة الشخصية رقم [الرقم]، يعمل لديها بوظيفة [المسمى الوظيفي] منذ [التاريخ].\n\nولا مانع لدى الشركة من [السبب، مثل استخراج رخصة قيادة أو السفر إلى دولة أو استقدام العائلة].\n\nأعطيت هذه الشهادة بناءً على طلبه دون أدنى مسؤولية على الشركة."],
    bank: ["طلب شهادة رصيد", "لدي حساب [نوع الحساب] رقم [الرقم] لدى فرعكم [اسم الفرع].\n\nأرجو إصدار شهادة توضح رصيد هذا الحساب بتاريخ [التاريخ] موجهة إلى [السفارة أو الجهة أو لمن يهمه الأمر] لغرض [السبب، مثل طلب تأشيرة].\n\nأرجو خصم الرسوم من نفس الحساب. سأستلم الشهادة من الفرع، أو أرجو إرسالها إلى [البريد الإلكتروني]."],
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
  // Certificates a company issues are addressed to whoever reads them.
  const issued = ["experience", "salaryCert", "nocIssue"].includes(kind);
  const hello = issued ? (lang === "ar" ? "إلى من يهمه الأمر،" : "To whom it may concern,") : phrases[lang].hello;
  const bye = issued ? (lang === "ar" ? "عن [اسم الشركة] - الاسم والتوقيع والختم" : "For and on behalf of [company name]") : phrases[lang].bye;
  return { subject, body, hello, bye };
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
