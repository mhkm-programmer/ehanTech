import { useDeferredValue, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { FaCheck, FaDownload, FaEnvelope, FaExternalLinkAlt, FaPlus, FaTrashAlt, FaWhatsapp } from "react-icons/fa";
import { employers as all, jobSites, liveSearch, sectors } from "../data/employers";
import { levels, openings } from "../data/professions";
import { SelectField, TextField, WhatsappButton, download, plainButton, primaryButton, remember } from "./ui";
import { Box, CopyButton, tab } from "./textUi";
import { longDate, today } from "./dates";
import { isArabic, lang, t } from "../i18n";

// Those with their own jobs page first.
const employers = [...all.filter((e) => e.careers), ...all.filter((e) => !e.careers)];
const PAGE = 20;
const white = "min-h-[48px] px-5 inline-flex items-center gap-2 rounded-md bg-white text-maroon font-semibold hover:bg-limestone";
const stages = [["saved", ["Saved", "محفوظة"]], ["sent", ["Applied", "تم التقديم"]], ["talk", ["Interview", "مقابلة"]], ["offer", ["Offer", "عرض عمل"]], ["no", ["Not this time", "لم تتم"]]];
const nameIn = (e, l = lang) => (l === "ar" && e.ar ? e.ar : e.name);

/** A short, honest application message in English or Arabic. */
function letter({ name, job, years, skills, visa, start, phone, email, language, firm }) {
  if (language === "ar") {
    return {
      subject: `طلب وظيفة ${job || "…"}${name ? ` – ${name}` : ""}`,
      body: [`السادة قسم الموارد البشرية${firm ? ` في ${firm}` : ""} المحترمين،`, "", `أرغب في التقديم على وظيفة ${job || "…"}${firm ? ` لدى ${firm}` : ""}.`, years && `لدي خبرة ${years} في هذا المجال.`, skills && `أبرز ما أجيده: ${skills}.`, visa && `وضع الإقامة: ${visa}.`, start && `يمكنني البدء: ${start}.`, "", "أرفقت سيرتي الذاتية، ويسعدني تزويدكم بالشهادات أو الحضور للمقابلة في الوقت المناسب لكم.", "", "مع الشكر والتقدير،", name, phone, email].filter((x) => x !== false && x !== undefined && x !== null).join("\n").replace(/\n{3,}/g, "\n\n").trim(),
    };
  }
  return {
    subject: `Application: ${job || "…"}${name ? ` – ${name}` : ""}`,
    body: ["Dear Hiring Manager,", "", `I would like to apply for the position of ${job || "…"}${firm ? ` at ${firm}` : ""}.`, years && `I have ${years} of experience in this work.`, skills && `My main skills are ${skills}.`, visa && `Visa status: ${visa}.`, start && `I can start: ${start}.`, "", "My CV is attached. I would be glad to send my certificates or come for an interview at a time that suits you.", "", "Kind regards,", name, phone, email].filter((x) => x !== false && x !== undefined && x !== null).join("\n").replace(/\n{3,}/g, "\n\n").trim(),
  };
}

/** One employer: the button opens its jobs page, or a search for jobs inside its own website. */
const Employer = ({ e, kept, add, apply }) => {
  const live = liveSearch(e), small = "inline-flex items-center min-h-[36px] font-medium text-maroon underline underline-offset-4 hover:no-underline";
  return (
    <li className="py-4 grid lg:grid-cols-12 gap-x-6 gap-y-2 items-center">
      <div className="lg:col-span-5 min-w-0">
        <p className="text-lg font-semibold text-ink"><bdi>{nameIn(e)}</bdi></p>
        <p className="text-sm text-gray-600 flex flex-wrap items-center gap-x-4"><span>{t(sectors[e.sector])}</span>{e.web && <a href={e.web} target="_blank" rel="noopener noreferrer" className={small}>{t(["Website", "الموقع"])}</a>}<a href={live.linkedin} target="_blank" rel="noopener noreferrer" className={small}>LinkedIn</a></p>
      </div>
      <div className="lg:col-span-7 grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 lg:justify-end">
        <a href={e.careers || live.web} target="_blank" rel="noopener noreferrer" className={`${e.careers ? primaryButton : plainButton} col-span-2`}>{e.careers ? t(["Apply on their jobs page", "قدّم في صفحة وظائفهم"]) : t(["Search their jobs", "ابحث عن وظائفهم"])} <FaExternalLinkAlt size={11} aria-hidden="true" /></a>
        <button type="button" onClick={() => apply(e)} className={`${plainButton} !px-3 text-sm`}>{t(["Write to them", "اكتب لهم"])}</button>
        <button type="button" disabled={kept} onClick={() => add(e.name)} className={`${plainButton} !px-3 text-sm`}>{kept ? <><FaCheck size={12} aria-hidden="true" /> {t(["In my list", "في قائمتي"])}</> : <><FaPlus size={11} aria-hidden="true" /> {t(["My list", "قائمتي"])}</>}</button>
      </div>
    </li>
  );
};

/** Jobs from entry level to director: openings today, and the employers that often need them. */
const ByLevel = ({ list, add, apply }) => {
  const [job, setJob] = useState(null);
  const [find, setFind] = useState("");
  const result = useRef(null);
  const typed = find.trim().toLowerCase();
  const open = (j) => { setJob(j); setTimeout(() => result.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 60); };
  const firms = job ? employers.filter((e) => job.kinds.includes(e.sector)).sort((a, b) => !!b.careers - !!a.careers || job.kinds.indexOf(a.sector) - job.kinds.indexOf(b.sector)).slice(0, 12) : [];
  const shown = levels.map((l) => ({ ...l, jobs: l.jobs.filter((j) => !typed || j.label.some((x) => x.toLowerCase().includes(typed))) })).filter((l) => l.jobs.length);
  return (
    <div>
      <div className="max-w-md"><TextField label={["What work do you want?", "ما العمل الذي تريده؟"]} value={find} onChange={setFind} placeholder={t(["Driver, nurse, accountant…", "سائق، ممرض، محاسب…"])} /></div>
      {!shown.length && <button type="button" onClick={() => open({ label: [find.trim(), find.trim()], kinds: ["group"] })} className={`${primaryButton} mt-4`}>{t([`Search jobs for “${find.trim()}”`, `ابحث عن وظائف «${find.trim()}»`])}</button>}
      <div className="mt-6 space-y-6">
        {shown.map((l) => (
          <section key={l.key} aria-labelledby={`level-${l.key}`}>
            <h3 id={`level-${l.key}`} className="text-lg font-bold text-ink">{t(l.label)}</h3>
            <div className="mt-2 flex flex-wrap gap-2">{l.jobs.map((j) => <button key={j.label[0]} type="button" aria-pressed={job?.label[0] === j.label[0]} onClick={() => open(j)} className={tab(job?.label[0] === j.label[0])}>{t(j.label)}</button>)}</div>
          </section>
        ))}
      </div>
      {job && (
        <section ref={result} aria-labelledby="job-now" className="mt-10 pt-8 border-t border-gray-200 scroll-mt-24">
          <h3 id="job-now" className="text-2xl font-bold text-ink">{t([`${job.label[0]} jobs in Qatar`, `وظائف ${job.label[1]} في قطر`])}</h3>
          <p className="mt-2 text-gray-700">{t(["See what is open today:", "شاهد الوظائف المتاحة اليوم:"])}</p>
          <div className="mt-3 flex flex-wrap gap-2">{openings(job.label[0]).map(([name, url], i) => <a key={name} href={url} target="_blank" rel="noopener noreferrer" className={i ? plainButton : primaryButton}>{name} <FaExternalLinkAlt size={11} aria-hidden="true" /></a>)}</div>
          <h4 className="mt-8 text-lg font-bold text-ink">{t(["Employers that often need this work", "جهات تحتاج إلى هذا العمل عادة"])}</h4>
          <ul className="mt-3 divide-y divide-gray-200 border-y border-gray-200">{firms.map((e) => <Employer key={e.name} e={e} kept={list.some((a) => a.firm === e.name)} add={add} apply={apply} />)}</ul>
        </section>
      )}
    </div>
  );
};

const Companies = ({ list, add, apply }) => {
  const { state } = useLocation();
  const [find, setFind] = useState(state?.find || "");
  const [sector, setSector] = useState("");
  const [direct, setDirect] = useState(false);
  const [many, setMany] = useState(PAGE);
  const typed = useDeferredValue(find.trim().toLowerCase());
  const shown = employers.filter((e) => (!sector || e.sector === sector) && (!direct || e.careers) && (!typed || `${e.name} ${e.ar} ${sectors[e.sector].join(" ")}`.toLowerCase().includes(typed)));
  const reset = (set) => (v) => { set(v); setMany(PAGE); };
  return (
    <div>
      <div className="grid sm:grid-cols-2 gap-4">
        <TextField label={["Company name", "اسم الشركة"]} value={find} onChange={reset(setFind)} placeholder={t(["Qatar Airways, hotel, bank…", "الخطوط القطرية، فندق، بنك…"])} />
        <SelectField label={["Kind of work", "المجال"]} value={sector} onChange={reset(setSector)} options={[["", [`All ${employers.length} employers`, `كل جهات العمل (${employers.length})`]], ...Object.entries(sectors).map(([k, label]) => [k, label.map((x) => `${x} (${employers.filter((e) => e.sector === k).length})`)])]} />
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <p aria-live="polite" className="font-semibold text-ink me-auto">{t([`${shown.length} employers`, `جهات العمل: ${shown.length}`])}</p>
        <button type="button" aria-pressed={direct} onClick={() => { setDirect(!direct); setMany(PAGE); }} className={tab(direct)}>{t(["Only with their own careers page", "من لديهم صفحة وظائف فقط"])}</button>
      </div>
      <ul className="mt-4 divide-y divide-gray-200 border-y border-gray-200">
        {shown.slice(0, many).map((e) => {
          return <Employer key={e.name} e={e} kept={list.some((a) => a.firm === e.name)} add={add} apply={apply} />;
        })}
      </ul>
      {shown.length > many && <button type="button" onClick={() => setMany(many + PAGE * 2)} className={`${plainButton} mt-5`}>{t([`Show more (${shown.length - many} left)`, `عرض المزيد (بقي ${shown.length - many})`])}</button>}
      <div className="mt-6 flex flex-wrap items-center gap-4">
        <p className="text-gray-700">{t(["A company missing, or a link that no longer opens?", "شركة ناقصة أو رابط لا يفتح؟"])}</p>
        <WhatsappButton className={plainButton} text={t([`Hello Ehan Tech, please add or correct this company on your jobs page: ${find}`, `مرحباً إيهان تيك، أرجو إضافة أو تصحيح هذه الشركة في صفحة الوظائف: ${find}`])}>{t(["Tell us", "أخبرنا"])}</WhatsappButton>
      </div>
      <h3 className="mt-10 text-xl font-bold text-ink">{t(["Job websites that cover all Qatar", "مواقع وظائف تغطي قطر كلها"])}</h3>
      <ul className="mt-3 flex flex-wrap gap-2">{jobSites.map(([name, url]) => <li key={name}><a href={url} target="_blank" rel="noopener noreferrer" className={plainButton}><bdi>{name}</bdi></a></li>)}</ul>
    </div>
  );
};

const Writer = ({ firm, setFirm, sent }) => {
  const [me, setMe] = useState(() => { const cv = remember.get("cv", {}); return { name: cv.name || "", job: cv.role || "", phone: cv.phone || "", email: cv.email || "", visa: cv.visa || "", years: "", skills: "", start: "", to: "", language: isArabic ? "ar" : "en", ...remember.get("job-letter", {}) }; });
  const set = (key) => (v) => setMe((m) => { const next = { ...m, [key]: v }; remember.set("job-letter", { ...next, to: "" }); return next; });
  const known = employers.find((e) => e.name === firm);
  const made = letter({ ...me, firm: known ? nameIn(known, me.language) : firm });
  const field = (key, label, placeholder, max = 80) => <TextField label={label} value={me[key]} maxLength={max} placeholder={placeholder && t(placeholder)} onChange={set(key)} />;
  return (
    <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
      <div className="space-y-4">
        <p className="text-lg text-gray-700">{t(["Fill in what is true for you. The message on the other side writes itself.", "املأ ما ينطبق عليك وتُكتب الرسالة تلقائياً."])}</p>
        <div className="grid sm:grid-cols-2 gap-4">
          <TextField label={["Company", "الشركة"]} value={firm} maxLength={80} onChange={setFirm} />
          <SelectField label={["Language", "اللغة"]} value={me.language} options={[["en", "English"], ["ar", "العربية"]]} onChange={set("language")} />
          {field("job", ["Job you want", "الوظيفة المطلوبة"], ["Accountant", "محاسب"])}
          {field("years", ["Experience", "الخبرة"], ["5 years", "5 سنوات"], 30)}
          {field("name", ["Your name", "اسمك"])}
          {field("phone", ["Phone", "الهاتف"], null, 30)}
          {field("email", ["Your email", "بريدك"])}
          {field("visa", ["Visa status", "وضع الإقامة"], ["Transferable residence permit", "إقامة قابلة للتحويل"])}
          {field("start", ["When can you start?", "متى يمكنك البدء؟"], ["After one month notice", "بعد إشعار شهر"])}
          {field("to", ["Company email, if you have it", "بريد الشركة إن وجد"])}
        </div>
        <TextField label={["Your main skills", "أبرز مهاراتك"]} rows={2} maxLength={300} value={me.skills} onChange={set("skills")} placeholder={t(["Excel, Tally, Arabic and English", "إكسل، تالي، العربية والإنجليزية"])} />
        <p className="text-gray-700">{t(["No CV yet?", "ليس لديك سيرة ذاتية؟"])} <Link to="/cv-maker-qatar" className="font-semibold text-maroon underline underline-offset-4">{t(["Make one here, free", "أنشئها هنا مجاناً"])}</Link></p>
      </div>
      <div>
        <Box label={["Subject", "الموضوع"]} value={made.subject} rows={1} readOnly />
        <div className="mt-4"><Box label={["Message", "الرسالة"]} value={made.body} rows={15} readOnly /></div>
        <div className="mt-4 flex flex-wrap gap-2">
          <a href={`mailto:${encodeURIComponent(me.to).replace(/%40/g, "@")}?subject=${encodeURIComponent(made.subject)}&body=${encodeURIComponent(made.body)}`} onClick={() => firm && sent(firm, me.job)} className={primaryButton}><FaEnvelope size={15} aria-hidden="true" /> {t(["Open in my email", "افتح في بريدي"])}</a>
          <CopyButton text={made.body} />
          <a href={`https://wa.me/?text=${encodeURIComponent(made.body)}`} target="_blank" rel="noopener noreferrer" className={plainButton}><FaWhatsapp size={17} aria-hidden="true" /> {t(["WhatsApp", "واتساب"])}</a>
        </div>
        <p className="mt-3 text-sm text-gray-600">{t(["Attach your CV in your email app before you send. We do not see or keep anything you type here.", "أرفق سيرتك في تطبيق البريد قبل الإرسال. لا نرى ولا نحفظ ما تكتبه هنا."])}</p>
      </div>
    </div>
  );
};

const Applications = ({ list, setList, add }) => {
  const [firm, setFirm] = useState("");
  const change = (id, part) => setList(list.map((a) => (a.id === id ? { ...a, ...part } : a)));
  const file = () => {
    const cell = (v) => `"${String(v || "").replace(/"/g, '""').replace(/^([=+\-@])/, "'$1")}"`;
    const rows = [["Company", "Job", "Status", "Date", "Notes"], ...list.map((a) => [a.firm, a.job, stages.find(([k]) => k === a.stage)[1][0], a.date, a.note])];
    download(new Blob([`\ufeff${rows.map((r) => r.map(cell).join(",")).join("\r\n")}`], { type: "text/csv" }), "my-job-applications.csv");
  };
  return (
    <div>
      <form onSubmit={(e) => { e.preventDefault(); if (firm.trim()) { add(firm.trim()); setFirm(""); } }} className="flex flex-wrap items-end gap-3 max-w-xl">
        <div className="flex-1 min-w-[12rem]"><TextField label={["Add any company", "أضف أي شركة"]} value={firm} maxLength={80} onChange={setFirm} /></div>
        <button className={plainButton}><FaPlus size={12} aria-hidden="true" /> {t(["Add", "أضف"])}</button>
        {list.length > 0 && <button type="button" onClick={file} className={plainButton}><FaDownload size={13} aria-hidden="true" /> {t(["Excel file", "ملف إكسل"])}</button>}
      </form>
      {!list.length && <p className="mt-8 text-lg text-gray-700">{t(["Nothing here yet. Press “My list” beside a company, and note the date and answer of each application.", "لا يوجد شيء بعد. اضغط «قائمتي» بجانب أي شركة وسجّل تاريخ كل طلب ونتيجته."])}</p>}
      <ul className="mt-6 divide-y divide-gray-200 border-y border-gray-200">
        {list.map((a) => (
          <li key={a.id} className="py-4 grid sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
            <div className="lg:col-span-3"><p className="font-semibold text-ink"><bdi>{a.firm}</bdi></p><p className="text-sm text-gray-600">{longDate(a.date, lang)}</p></div>
            <div className="lg:col-span-3"><TextField label={["Job", "الوظيفة"]} value={a.job} maxLength={80} onChange={(job) => change(a.id, { job })} /></div>
            <div className="lg:col-span-2"><SelectField label={["Status", "الحالة"]} value={a.stage} options={stages} onChange={(stage) => change(a.id, { stage, date: today() })} /></div>
            <div className="lg:col-span-3"><TextField label={["Notes", "ملاحظات"]} value={a.note} maxLength={200} onChange={(note) => change(a.id, { note })} /></div>
            <button type="button" onClick={() => setList(list.filter((x) => x.id !== a.id))} aria-label={t([`Remove ${a.firm}`, `إزالة ${a.firm}`])} className="lg:col-span-1 w-11 h-11 grid place-items-center text-gray-500 hover:text-maroon"><FaTrashAlt size={14} aria-hidden="true" /></button>
          </li>
        ))}
      </ul>
      {list.length > 0 && <p className="mt-3 text-sm text-gray-600">{t(["Kept in this browser only.", "محفوظة في هذا المتصفح فقط."])}</p>}
    </div>
  );
};

const JobsFinder = () => {
  const { state } = useLocation();
  const [view, setView] = useState(state?.find ? "firms" : "level");
  const [firm, setFirm] = useState("");
  const [list, keepList] = useState(() => remember.get("job-applications", []));
  const setList = (next) => { keepList(next); remember.set("job-applications", next); };
  const add = (name, stage = "saved", job = "") => { const old = list.find((a) => a.firm === name); setList(old ? list.map((a) => (a === old ? { ...a, stage, job: job || a.job, date: today() } : a)) : [{ id: `${Date.now()}${list.length}`, firm: name, job, stage, date: today(), note: "" }, ...list]); };
  const write = (e) => { setFirm(e.name); setView("write"); window.scrollTo({ top: document.querySelector("[data-still]").offsetTop - 90, behavior: "smooth" }); };
  const tabs = [["level", ["Find a job", "ابحث عن وظيفة"]], ["firms", ["Companies", "الشركات"]], ["write", ["Write my application", "اكتب طلبي"]], ["mine", [`My applications (${list.length})`, `طلباتي (${list.length})`]]];
  return (
    <div>
      <div className="mb-8 p-5 sm:p-6 rounded-lg bg-maroon text-white flex flex-wrap items-center justify-between gap-5">
        <div className="max-w-2xl">
          <h3 className="text-xl font-bold">{t(["Need help to apply?", "هل تحتاج إلى مساعدة في التقديم؟"])}</h3>
          <p className="mt-1 text-white/90">{t(["Our typing center in Najma makes your CV, fills in the online form with you, and translates and scans your papers.", "مركز الطباعة لدينا في نجمة يعد سيرتك الذاتية ويملأ معك الطلب الإلكتروني ويترجم أوراقك ويمسحها."])}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <WhatsappButton className={white} text={t(["Hello Ehan Tech, please help me apply for a job. The company and the job: ", "مرحباً إيهان تيك، أرجو مساعدتي في التقديم على وظيفة. الشركة والوظيفة: "])}>{t(["Help me apply", "ساعدوني في التقديم"])}</WhatsappButton>
          <Link to="/typing-center-qatar" className="min-h-[48px] px-5 inline-flex items-center rounded-md border border-white/60 font-semibold hover:bg-white/10">{t(["Typing center services", "خدمات مركز الطباعة"])}</Link>
        </div>
      </div>
      <div role="group" aria-label={t(["Jobs", "الوظائف"])} className="mb-8 flex flex-wrap gap-2">{tabs.map(([key, label]) => <button key={key} type="button" aria-pressed={view === key} onClick={() => setView(key)} className={tab(view === key)}>{t(label)}</button>)}</div>
      {view === "level" && <ByLevel list={list} add={add} apply={write} />}
      {view === "firms" && <Companies list={list} add={add} apply={write} />}
      {view === "write" && <Writer firm={firm} setFirm={setFirm} sent={(name, job) => add(name, "sent", job)} />}
      {view === "mine" && <Applications list={list} setList={setList} add={add} />}
      <p className="mt-10 text-ink max-w-3xl"><strong>{t(["Never pay anyone for a job.", "لا تدفع لأحد مقابل وظيفة."])}</strong> {t(["Real employers do not ask for money, a visa fee or a bank code.", "أصحاب العمل الحقيقيون لا يطلبون مالاً أو رسوم تأشيرة أو رمزاً بنكياً."])}</p>
      <p className="mt-3 text-sm text-gray-600 max-w-3xl">{t([`${employers.length} employers with work in Qatar, in no order of size. Ehan Tech is not a recruitment agency and is not connected with these companies. Being on this page does not mean a job is open today.`, `${employers.length} جهة عمل لها نشاط في قطر، دون ترتيب حسب الحجم. إيهان تيك ليست مكتب توظيف ولا ترتبط بهذه الشركات. ووجود الشركة هنا لا يعني أن لديها وظيفة شاغرة اليوم.`])}</p>
    </div>
  );
};

export default JobsFinder;
