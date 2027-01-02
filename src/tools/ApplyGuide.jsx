import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaCalendarPlus, FaCheck, FaEnvelope, FaFilePdf, FaFileWord, FaUndo, FaWhatsapp } from "react-icons/fa";
import { applyTexts, mailKinds } from "./applyTexts";
import { longDate, today } from "./dates";
import { SelectField, TextField, WhatsappButton, download, plainButton, primaryButton, remember } from "./ui";
import { Box, CopyButton, tab } from "./textUi";
import { isArabic, t } from "../i18n";

const safeName = (s) => s.replace(/[^\p{L}\p{N} _-]/gu, "").trim().replace(/\s+/g, "-").slice(0, 60);
const checks = [
  ["cv", ["CV attached, as PDF, with my name in the file name", "السيرة مرفقة بصيغة PDF واسمي في اسم الملف"]],
  ["letter", ["Cover letter attached", "خطاب التقديم مرفق"]],
  ["name", ["The company's name and the job are right everywhere", "اسم الشركة والوظيفة صحيحان في كل مكان"]],
  ["phone", ["My phone number works and WhatsApp is on it", "رقم هاتفي يعمل وعليه واتساب"]],
  ["safe", ["I did not send my QID, passport or bank details", "لم أرسل البطاقة الشخصية أو الجواز أو بيانات البنك"]],
];

/** A day in the visitor's own calendar, seven days from now. */
const reminder = (title) => {
  const plain = (n) => today(n).replace(/-/g, ""), safe = title.replace(/([,;\\])/g, "\\$1").replace(/\s+/g, " ");
  return new Blob([`BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Ehan Tech//Jobs//EN\r\nBEGIN:VEVENT\r\nUID:${Date.now()}@ehantechs.com\r\nDTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").slice(0, 15)}Z\r\nDTSTART;VALUE=DATE:${plain(7)}\r\nDTEND;VALUE=DATE:${plain(8)}\r\nSUMMARY:${safe}\r\nBEGIN:VALARM\r\nTRIGGER:PT9H\r\nACTION:DISPLAY\r\nDESCRIPTION:${safe}\r\nEND:VALARM\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n`], { type: "text/calendar" });
};
const wordFile = async ({ hello, subject, body, bye }, me, rtl) => {
  const { Document, Packer, Paragraph, TextRun } = await import("docx");
  const row = (text, more = {}) => new Paragraph({ bidirectional: rtl, spacing: { after: 160, line: 300 }, children: text.split("\n").map((part, i) => new TextRun({ text: part, break: i ? 1 : 0, size: 23, font: "Arial", rightToLeft: rtl, ...more })) });
  return Packer.toBlob(new Document({ sections: [{ children: [row([me.name, me.phone, me.email].filter(Boolean).join("\n") || " "), row(longDate(today(), me.language)), ...(me.firm ? [row(me.firm)] : []), row(subject, { bold: true }), row(hello), ...body.split("\n\n").map((p) => row(p)), row(bye), row(me.name || " ", { bold: true })] }] }));
};

const Step = ({ n, title, text, done, onDone, children }) => (
  <li className="relative ps-14 sm:ps-16 pb-10 last:pb-0">
    <span aria-hidden="true" className="absolute start-5 top-11 bottom-0 w-px bg-gray-300" />
    <button type="button" role="checkbox" aria-checked={done} aria-label={t([`Step ${n} done: ${title[0]}`, `تمت الخطوة ${n}: ${title[1]}`])} onClick={onDone} className={`absolute start-0 top-0 w-10 h-10 rounded-full border-2 grid place-items-center font-bold ${done ? "bg-green-700 border-green-700 text-white" : "bg-white border-maroon text-maroon"}`}>{done ? <FaCheck size={14} aria-hidden="true" /> : n}</button>
    <h3 className="text-xl font-bold text-ink leading-10">{t(title)}</h3>
    {text && <p className="text-gray-700">{t(text)}</p>}
    <div className="mt-4">{children}</div>
  </li>
);

/**
 * A job application from the first word to the follow-up.
 *   target     { firm, job, url, future, email }: what was pressed on the jobs page
 *   nameOf(firm, language), sent(firm, job)
 */
const ApplyGuide = ({ target, setTarget, nameOf, sent }) => {
  const [me, setMe] = useState(() => { const cv = remember.get("cv", {}); return { name: cv.name || "", job: cv.role || "", phone: cv.phone || "", email: cv.email || "", visa: cv.visa || "", years: "", skills: "", start: "", proof: "", why: "", seen: "", fresh: false, language: isArabic ? "ar" : "en", ...remember.get("job-letter", {}) }; });
  const [done, setDone] = useState({});
  const [kind, setKind] = useState(target.mail || (target.future ? "future" : "apply"));
  const [own, setOwn] = useState({}); // texts the visitor has changed by hand
  const [ticks, setTicks] = useState({});
  const [told, setTold] = useState(false);
  useEffect(() => { setDone({}); setOwn({}); setTicks({}); setTold(false); setKind(target.mail || (target.future ? "future" : "apply")); if (target.job) setMe((m) => ({ ...m, job: target.job })); }, [target.mail, target.firm, target.job, target.future]);
  const set = (key) => (v) => { setOwn({}); setMe((m) => { const next = { ...m, [key]: v }; remember.set("job-letter", next); return next; }); };
  const mark = (n, on) => setDone((d) => ({ ...d, [n]: on ?? !d[n] }));
  const facts = { ...me, firm: target.firm ? nameOf(target.firm, me.language).replace(/\s*\(.*?\)/g, "") : "" };
  const texts = applyTexts(facts);
  const letter = { ...texts.letter, ...(own.letter !== undefined && { body: own.letter }) };
  const mail = { ...texts[kind], ...own[kind] };
  const whole = [letter.hello, letter.body, `${letter.bye}\n${me.name}`].join("\n\n");
  const fileName = safeName([me.name, me.job, "Cover-Letter"].filter(Boolean).join(" ")) || "Cover-Letter";
  const field = (key, label, placeholder, max = 80) => <TextField label={label} value={me[key]} maxLength={max} placeholder={placeholder && t(placeholder)} onChange={set(key)} />;
  const pdf = async () => {
    const [{ drawLetter }, { makePdf, paperFonts }] = await Promise.all([import("./letters"), import("./paper")]);
    await paperFonts();
    const paper = drawLetter({ lang: me.language, from: me.name, fromMore: [me.phone, me.email].filter(Boolean).join("\n"), date: today(), to: facts.firm, toMore: "", subject: letter.subject, hello: letter.hello, body: letter.body, bye: letter.bye }, 8);
    download(await makePdf(paper.pages, letter.subject), `${fileName}.pdf`);
    mark(3, true);
  };
  const word = async () => { download(await wordFile(letter, { ...me, firm: facts.firm }, me.language === "ar"), `${fileName}.docx`); mark(3, true); };
  const finished = () => { if (target.firm) sent(target.firm, me.job); setTold(true); mark(5, true); };
  const count = [1, 2, 3, 4, 5, 6].filter((n) => done[n]).length;
  return (
    <div>
      <div className="p-5 rounded-lg border border-gray-200 bg-limestone flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-lg font-bold text-ink">{target.firm ? <bdi>{nameOf(target.firm)}</bdi> : t(["Any company", "أي شركة"])}{target.job && `: ${target.job}`}</p>
          <p className="text-gray-700" role="status">{t([`${count} of 6 steps done`, `تم ${count} من 6 خطوات`])}</p>
        </div>
        <div role="group" aria-label={t(["Is there an open job?", "هل توجد وظيفة معلنة؟"])} className="flex flex-wrap gap-2">
          <button type="button" aria-pressed={!target.future} onClick={() => setTarget({ ...target, future: false })} className={tab(!target.future)}>{t(["There is an open job", "توجد وظيفة معلنة"])}</button>
          <button type="button" aria-pressed={Boolean(target.future)} onClick={() => setTarget({ ...target, future: true })} className={tab(target.future)}>{t(["No vacancy: future job", "لا توجد: لوظيفة قادمة"])}</button>
        </div>
      </div>
      <ol className="mt-8">
        <Step n={1} title={["Your details", "بياناتك"]} text={["Write only what is true. All texts below fill themselves in.", "اكتب ما هو صحيح فقط، وتُملأ كل النصوص أدناه تلقائياً."]} done={Boolean(done[1])} onDone={() => mark(1)}>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <TextField label={["Company", "الشركة"]} value={target.firm} maxLength={90} onChange={(firm) => setTarget({ ...target, firm, email: "" })} />
            {field("job", ["Job you want", "الوظيفة المطلوبة"], ["Accountant", "محاسب"], 110)}
            <SelectField label={["Language of the letter", "لغة الخطاب"]} value={me.language} options={[["en", "English"], ["ar", "العربية"]]} onChange={set("language")} />
            {field("name", ["Your name", "اسمك"])}
            {field("phone", ["Phone", "الهاتف"], null, 30)}
            {field("email", ["Your email", "بريدك"])}
            {!me.fresh && field("years", ["Experience", "الخبرة"], ["5 years", "5 سنوات"], 30)}
            {field("visa", ["Visa status", "وضع الإقامة"], ["Transferable residence permit", "إقامة قابلة للتحويل"])}
            {field("start", ["When can you start?", "متى يمكنك البدء؟"], ["After one month notice", "بعد إشعار شهر"])}
            {field("skills", ["Your main skills", "أبرز مهاراتك"], ["Excel, Tally, Arabic and English", "إكسل، تالي، العربية والإنجليزية"], 200)}
            {!me.fresh && field("proof", ["One thing you did well", "شيء أنجزته بنجاح"], ["I closed the monthly accounts in 3 days", "كنت أقفل الحسابات الشهرية خلال 3 أيام"], 200)}
            {field("seen", ["Where you saw the job", "أين رأيت الوظيفة"], ["your careers page", "صفحة الوظائف لديكم"])}
          </div>
          <label className="mt-3 inline-flex items-center gap-2 min-h-[44px] text-ink"><input type="checkbox" checked={me.fresh} onChange={(e) => set("fresh")(e.target.checked)} className="w-5 h-5 accent-maroon" /> {t(["I have no experience in this work yet", "ليست لدي خبرة في هذا العمل بعد"])}</label>
        </Step>
        <Step n={2} title={["Your CV", "سيرتك الذاتية"]} text={["One or two pages, as PDF. Put the words of the job advert in it where they are true for you.", "صفحة أو صفحتان بصيغة PDF. استخدم كلمات الإعلان حيث تنطبق عليك."]} done={Boolean(done[2])} onDone={() => mark(2)}>
          <div className="flex flex-wrap gap-2">
            <Link to="/cv-maker-qatar" className={primaryButton}>{t(["Make my CV, free", "أنشئ سيرتي مجاناً"])}</Link>
            <button type="button" onClick={() => mark(2, true)} className={plainButton}>{t(["I have one", "لدي سيرة"])}</button>
            <WhatsappButton className={plainButton} text={t([`Hello Ehan Tech, please make my CV for this job: ${me.job} ${facts.firm}`, `مرحباً إيهان تيك، أرجو إعداد سيرتي الذاتية لهذه الوظيفة: ${me.job} ${facts.firm}`])}>{t(["Make it for me", "أعدّوها لي"])}</WhatsappButton>
          </div>
        </Step>
        <Step n={3} title={["Cover letter", "خطاب التقديم"]} text={["Read it and change any word.", "اقرأه وغيّر أي كلمة."]} done={Boolean(done[3])} onDone={() => mark(3)}>
          <div className="max-w-3xl">
            <p className="font-semibold text-ink" dir="auto">{letter.subject}</p>
            <p className="mt-2 text-ink" dir="auto">{letter.hello}</p>
            <div className="mt-3"><Box label={["Letter", "الخطاب"]} value={letter.body} rows={12} onChange={(v) => setOwn({ ...own, letter: v })} /></div>
            <p className="mt-2 text-ink whitespace-pre-line" dir="auto">{`${letter.bye}\n${me.name}`}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" onClick={pdf} className={primaryButton}><FaFilePdf size={15} aria-hidden="true" /> PDF</button>
              <button type="button" onClick={word} className={plainButton}><FaFileWord size={15} aria-hidden="true" /> Word</button>
              <CopyButton text={whole} />
              {own.letter !== undefined && <button type="button" onClick={() => setOwn({ ...own, letter: undefined })} className={plainButton}><FaUndo size={12} aria-hidden="true" /> {t(["Back to the first text", "العودة إلى النص الأول"])}</button>}
            </div>
          </div>
        </Step>
        <Step n={4} title={["Email text", "نص البريد"]} text={["Choose the situation. The words are ready.", "اختر الحالة والنص جاهز."]} done={Boolean(done[4])} onDone={() => mark(4)}>
          <div data-apply-mail="" role="group" aria-label={t(["Kind of message", "نوع الرسالة"])} className="flex flex-wrap gap-2 scroll-mt-32">{mailKinds.map(([key, label]) => <button key={key} type="button" aria-pressed={kind === key} onClick={() => setKind(key)} className={tab(kind === key)}>{t(label)}</button>)}</div>
          <p className="mt-3 text-gray-700">{t(mailKinds.find(([key]) => key === kind)[2])}</p>
          <div className="mt-3 max-w-3xl">
            {mail.subject && <Box label={["Subject", "الموضوع"]} value={mail.subject} rows={1} onChange={(subject) => setOwn({ ...own, [kind]: { ...own[kind], subject } })} />}
            <div className="mt-3"><Box label={["Message", "الرسالة"]} value={mail.body} rows={kind === "chat" ? 5 : 12} onChange={(body) => setOwn({ ...own, [kind]: { ...own[kind], body } })} /></div>
            <div className="mt-3 flex flex-wrap gap-2"><CopyButton text={mail.subject ? `${mail.subject}\n\n${mail.body}` : mail.body} /></div>
            {/\[[^\]]+\]/.test(`${mail.subject}${mail.body}`) && <p role="status" className="mt-3 font-medium text-maroon">{t(["Change the words in [brackets] before you send it.", "غيّر الكلمات بين [الأقواس] قبل الإرسال."])}</p>}
          </div>
        </Step>
        <Step n={5} title={["Check and send", "راجع وأرسل"]} done={Boolean(done[5])} onDone={() => mark(5)}>
          <ul className="max-w-3xl divide-y divide-gray-200 border-y border-gray-200">{checks.map(([key, label]) => <li key={key}><label className="min-h-[50px] py-2 flex items-center gap-3 text-ink"><input type="checkbox" checked={Boolean(ticks[key])} onChange={(e) => setTicks({ ...ticks, [key]: e.target.checked })} className="w-5 h-5 shrink-0 accent-maroon" /> {t(label)}</label></li>)}</ul>
          <div className="mt-4 max-w-md">
            <TextField label={["Company email", "بريد الشركة"]} value={target.email || ""} maxLength={90} onChange={(email) => setTarget({ ...target, email })} />
            {target.firm && !target.email && <p className="mt-2 text-gray-700">{t(["No address yet?", "لا يوجد عنوان بعد؟"])} <a href={`https://www.google.com/search?q=${encodeURIComponent(`${target.firm.replace(/\s*\(.*?\)/g, "")} Qatar careers HR email`)}`} target="_blank" rel="noopener noreferrer" className="font-semibold text-maroon underline underline-offset-4">{t(["Look for it on their website", "ابحث عنه في موقعهم"])}</a></p>}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {target.url && <a href={target.url} target="_blank" rel="noopener noreferrer" className={primaryButton}>{t(["Open the company's form", "افتح نموذج الشركة"])}</a>}
            <a href={`mailto:${encodeURIComponent(target.email || "").replace(/%40/g, "@")}?subject=${encodeURIComponent(mail.subject)}&body=${encodeURIComponent(mail.body)}`} className={target.url ? plainButton : primaryButton}><FaEnvelope size={15} aria-hidden="true" /> {t(["Open in my email", "افتح في بريدي"])}</a>
            <a href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(target.email || "")}&su=${encodeURIComponent(mail.subject)}&body=${encodeURIComponent(mail.body)}`} target="_blank" rel="noopener noreferrer" className={plainButton}>Gmail</a>
            <a href={`https://wa.me/?text=${encodeURIComponent(mail.body)}`} target="_blank" rel="noopener noreferrer" className={plainButton}><FaWhatsapp size={17} aria-hidden="true" /> {t(["WhatsApp", "واتساب"])}</a>
            <button type="button" onClick={finished} className={plainButton}><FaCheck size={13} aria-hidden="true" /> {t(["I have sent it", "أرسلته"])}</button>
          </div>
          <p role="status" className="mt-3 text-gray-700">{told ? t(["Good luck! It is in “My applications” with today's date.", "بالتوفيق! حُفظ في «طلباتي» بتاريخ اليوم."]) : t(["Attach the files yourself: a website cannot put them in your email.", "أرفق الملفات بنفسك، فالموقع لا يستطيع إضافتها إلى بريدك."])}</p>
        </Step>
        <Step n={6} title={["Follow up after 7 days", "تابع بعد 7 أيام"]} text={["No answer is common. One polite message is enough.", "عدم الرد أمر شائع، ورسالة واحدة لبقة تكفي."]} done={Boolean(done[6])} onDone={() => mark(6)}>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => { download(reminder(t([`Follow up: ${me.job} ${facts.firm}`, `متابعة: ${me.job} ${facts.firm}`])), "follow-up.ics"); mark(6, true); }} className={primaryButton}><FaCalendarPlus size={14} aria-hidden="true" /> {t(["Remind me in 7 days", "ذكّرني بعد 7 أيام"])}</button>
            <button type="button" onClick={() => { setKind("follow"); document.querySelector("[data-apply-mail]")?.scrollIntoView({ behavior: "smooth" }); }} className={plainButton}>{t(["Show the follow-up text", "اعرض نص المتابعة"])}</button>
          </div>
        </Step>
      </ol>
    </div>
  );
};

export default ApplyGuide;
