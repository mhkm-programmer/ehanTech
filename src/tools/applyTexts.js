// The words of a job application, in English and Arabic: cover letter, emails and what comes after.
// `m` is what the visitor typed; whatever is empty is left out. Nothing is claimed for them.

const line = (...parts) => parts.filter(Boolean).join(" ");
const stop = (s) => (s ? s.trim().replace(/[.،\s]+$/, "") : "");

/** [key, label, when it is used] */
export const mailKinds = [
  ["apply", ["Email with my CV", "بريد مع سيرتي"], ["Send this with your CV and cover letter.", "أرسله مع السيرة وخطاب التقديم."]],
  ["future", ["No vacancy: future job", "لا توجد وظيفة: للمستقبل"], ["For a company with no open job now. They can keep your CV.", "لشركة لا تعلن وظائف الآن، ليحتفظوا بسيرتك."]],
  ["chat", ["Short WhatsApp message", "رسالة واتساب قصيرة"], ["For a recruiter who gave a WhatsApp number.", "لمسؤول توظيف أعطى رقم واتساب."]],
  ["follow", ["No answer after a week", "لا رد بعد أسبوع"], ["Send it once, about 7 days after you applied.", "أرسلها مرة واحدة بعد التقديم بنحو 7 أيام."]],
  ["thanks", ["Thank you after an interview", "شكر بعد المقابلة"], ["Send it the same day.", "أرسلها في اليوم نفسه."]],
  ["result", ["Ask for the result", "السؤال عن النتيجة"], ["When the date they gave you has passed.", "بعد مرور الموعد الذي حددوه."]],
  ["accept", ["Accept an offer", "قبول العرض"], ["Only after you have read the written offer.", "بعد قراءة العرض المكتوب فقط."]],
  ["decline", ["Say no politely", "اعتذار لبق"], ["Keeps the door open for later.", "يبقي الباب مفتوحاً للمستقبل."]],
];

const english = (m) => {
  const job = m.job || "[job]", at = m.firm ? ` at ${m.firm}` : "", firm = m.firm || "your company", sign = ["Kind regards,", m.name || "[your name]", m.phone, m.email].filter(Boolean).join("\n");
  const skill = m.fresh
    ? line("I am new to this work. I learn quickly, follow instructions carefully and come to work on time.", m.skills && `I am good at ${stop(m.skills)}.`)
    : line(m.years && `I have ${stop(m.years)} of experience in this work.`, m.skills && `My main skills are ${stop(m.skills)}.`);
  const ready = line(m.visa && `Visa status: ${stop(m.visa)}.`, m.start && `I can start: ${stop(m.start)}.`);
  const text = (...parts) => [...parts.filter(Boolean), sign].join("\n\n");
  const name = m.name ? ` – ${m.name}` : "";
  return {
    letter: { subject: `Application for the position of ${job}`, body: [`I am writing to apply for the position of ${job}${at}${m.seen ? `, which I saw on ${stop(m.seen)}` : ""}.`, skill, m.proof && `In my last job: ${stop(m.proof)}.`, m.why && `I would like to work with ${firm} because ${stop(m.why)}.`, ready, "My CV is attached. I would be glad to come for an interview at a time that suits you. Thank you for reading my application."].filter(Boolean).join("\n\n"), hello: "Dear Hiring Manager,", bye: "Kind regards," },
    apply: { subject: `Application: ${job}${name}`, body: text("Dear Hiring Manager,", line(`Please find attached my CV and cover letter for the position of ${job}${at}.`), line(skill, ready), "I am available for an interview at any time that suits you. My certificates are ready if you need them.") },
    future: { subject: `CV for future openings: ${job}${name}`, body: text("Dear HR Team,", `I would like to work with ${firm} in the position of ${job}. I did not see an open position for this work today, so I am sending my CV for any future opening.`, line(skill, ready), "Please keep my CV on file and contact me when a suitable position opens. Thank you for your time.") },
    chat: { subject: "", body: [`Hello, my name is ${m.name || "[your name]"}. I would like to apply for the ${job} position${at}.`, line(skill, ready), "May I send you my CV here? Thank you."].filter(Boolean).join("\n") },
    follow: { subject: `Following up: ${job}${name}`, body: text("Dear Hiring Manager,", `Last week I applied for the position of ${job}${at}. I am still very interested and would like to ask if you need anything more from me.`, "I have attached my CV again for your convenience. Thank you.") },
    thanks: { subject: `Thank you: ${job} interview`, body: text("Dear [name of the interviewer],", `Thank you for meeting me today about the position of ${job}. I enjoyed hearing about the work and would be glad to join ${firm}.`, "If you need certificates or references, I can send them straight away.") },
    result: { subject: `${job} interview: any news?`, body: text("Dear [name of the interviewer],", `I had an interview for the position of ${job} on [date]. Could you please tell me if a decision has been made?`, "I remain interested and available. Thank you.") },
    accept: { subject: `Acceptance of offer: ${job}${name}`, body: text("Dear [name],", `Thank you for the offer. I am happy to accept the position of ${job}${at}, as written in your offer letter dated [date].`, "Please tell me the first working day and the documents you need from me.") },
    decline: { subject: `${job} offer${name}`, body: text("Dear [name],", `Thank you for offering me the position of ${job}. After careful thought I cannot accept it at this time.`, `I appreciate your time and hope we can work together in the future.`) },
  };
};

const arabic = (m) => {
  const job = m.job || "[الوظيفة]", at = m.firm ? ` لدى ${m.firm}` : "", firm = m.firm || "شركتكم", sign = ["مع خالص التحية،", m.name || "[اسمك]", m.phone, m.email].filter(Boolean).join("\n");
  const skill = m.fresh
    ? line("أنا جديد في هذا المجال، وأتعلم بسرعة وألتزم بالتعليمات وبمواعيد العمل.", m.skills && `أجيد ${stop(m.skills)}.`)
    : line(m.years && `لدي خبرة ${stop(m.years)} في هذا المجال.`, m.skills && `أبرز مهاراتي: ${stop(m.skills)}.`);
  const ready = line(m.visa && `وضع الإقامة: ${stop(m.visa)}.`, m.start && `يمكنني البدء: ${stop(m.start)}.`);
  const text = (...parts) => [...parts.filter(Boolean), sign].join("\n\n");
  const name = m.name ? ` – ${m.name}` : "", hr = "السادة قسم الموارد البشرية المحترمين،";
  return {
    letter: { subject: `طلب التقدم لوظيفة ${job}`, body: [`أتقدم إليكم بطلب وظيفة ${job}${at}${m.seen ? `، المعلن عنها في ${stop(m.seen)}` : ""}.`, skill, m.proof && `في عملي الأخير: ${stop(m.proof)}.`, m.why && `أرغب في العمل مع ${firm} لأن ${stop(m.why)}.`, ready, "أرفقت سيرتي الذاتية، ويسعدني الحضور للمقابلة في الوقت المناسب لكم. شكراً لاهتمامكم بطلبي."].filter(Boolean).join("\n\n"), hello: hr, bye: "وتفضلوا بقبول فائق الاحترام،" },
    apply: { subject: `طلب وظيفة: ${job}${name}`, body: text(hr, `أرفق لكم سيرتي الذاتية وخطاب التقديم لوظيفة ${job}${at}.`, line(skill, ready), "يمكنني الحضور للمقابلة في أي وقت يناسبكم، وشهاداتي جاهزة عند الطلب.") },
    future: { subject: `سيرة ذاتية للوظائف القادمة: ${job}${name}`, body: text(hr, `أرغب في العمل لدى ${firm} بوظيفة ${job}. لم أجد اليوم وظيفة معلنة في هذا المجال، لذا أرسل سيرتي الذاتية لأي فرصة قادمة.`, line(skill, ready), "أرجو الاحتفاظ بسيرتي والتواصل معي عند توفر وظيفة مناسبة. شكراً لوقتكم.") },
    chat: { subject: "", body: [`السلام عليكم، اسمي ${m.name || "[اسمك]"}، وأرغب في التقديم على وظيفة ${job}${at}.`, line(skill, ready), "هل يمكنني إرسال سيرتي الذاتية هنا؟ شكراً لكم."].filter(Boolean).join("\n") },
    follow: { subject: `متابعة طلب وظيفة: ${job}${name}`, body: text(hr, `تقدمت الأسبوع الماضي لوظيفة ${job}${at}، وما زلت مهتماً بها. هل تحتاجون إلى أي شيء آخر مني؟`, "أرفقت سيرتي الذاتية مرة أخرى للتسهيل. شكراً لكم.") },
    thanks: { subject: `شكراً لكم: مقابلة وظيفة ${job}`, body: text("الأستاذ/ة [اسم من قابلك] المحترم/ة،", `شكراً لمقابلتي اليوم بشأن وظيفة ${job}. سعدت بالتعرف على طبيعة العمل ويسرني الانضمام إلى ${firm}.`, "إذا احتجتم إلى شهادات أو مراجع فيمكنني إرسالها فوراً.") },
    result: { subject: `مقابلة وظيفة ${job}: استفسار عن النتيجة`, body: text("الأستاذ/ة [اسم من قابلك] المحترم/ة،", `أجريت مقابلة لوظيفة ${job} بتاريخ [التاريخ]. هل تم اتخاذ قرار بشأنها؟`, "ما زلت مهتماً ومستعداً. شكراً لكم.") },
    accept: { subject: `قبول عرض العمل: ${job}${name}`, body: text("الأستاذ/ة [الاسم] المحترم/ة،", `شكراً على عرضكم. يسرني قبول وظيفة ${job}${at} كما وردت في خطاب العرض المؤرخ [التاريخ].`, "أرجو إبلاغي بأول يوم عمل وبالمستندات المطلوبة مني.") },
    decline: { subject: `عرض وظيفة ${job}${name}`, body: text("الأستاذ/ة [الاسم] المحترم/ة،", `شكراً على عرض وظيفة ${job}. بعد تفكير، أعتذر عن قبولها في الوقت الحالي.`, "أقدّر وقتكم وآمل أن نعمل معاً في المستقبل.") },
  };
};
export const applyTexts = (m) => (m.language === "ar" ? arabic(m) : english(m));
