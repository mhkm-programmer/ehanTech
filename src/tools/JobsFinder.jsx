import { Suspense, lazy, useCallback, useDeferredValue, useEffect, useRef, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { FaBookmark, FaDownload, FaExternalLinkAlt, FaPlus, FaRegBookmark, FaTrashAlt } from "react-icons/fa";
import { employers as all, jobSites, liveSearch, sectors } from "../data/employers";
import { levels, openings } from "../data/professions";
import { SelectField, TextField, WhatsappButton, download, plainButton, primaryButton, remember } from "./ui";
import { tab } from "./textUi";
import { loadJobs } from "./liveJobs";
import OpenJobs from "./OpenJobs";
import { BoardTabs, BoardTop } from "./Board";
import { FirmMark } from "./JobDetail";
import { longDate, today } from "./dates";
import { lang, t } from "../i18n";

const ApplyGuide = lazy(() => import("./ApplyGuide"));

// Those with their own jobs page first.
const employers = [...all.filter((e) => e.careers), ...all.filter((e) => !e.careers)];
const PAGE = 24;
const stages = [["saved", ["Saved", "محفوظة"]], ["sent", ["Applied", "تم التقديم"]], ["talk", ["Interview", "مقابلة"]], ["offer", ["Offer", "عرض عمل"]], ["no", ["Not this time", "لم تتم"]]];
const nameIn = (e, l = lang) => (l === "ar" && e.ar ? e.ar : e.name);

const byName = new Map(all.map((e) => [e.name, e]));
const nameOf = (firm, l = lang) => { const e = byName.get(firm); return e ? nameIn(e, l) : firm; };

/** One employer: the button opens its jobs page, or a search for jobs inside its own website. */
const Employer = ({ e, kept, add, apply, extra }) => {
  const { counts, emails, dead, show } = extra, open = counts.get(e.name), email = emails[e.name], page = dead.includes(e.name) ? "" : e.careers;
  const live = liveSearch(e), small = "inline-flex items-center min-h-[36px] font-medium text-maroon underline underline-offset-4 hover:no-underline";
  return (
    <li className="p-4 sm:p-5 rounded-lg border border-gray-200 bg-white flex flex-col">
      <div className="flex items-start gap-3.5">
        <FirmMark name={e.name} />
        <div className="min-w-0 flex-1">
          <h3 className="text-[17px] font-semibold text-ink leading-snug"><bdi>{nameIn(e)}</bdi></h3>
          <p className="mt-0.5 text-sm text-gray-700">{t(sectors[e.sector])}</p>
          <p className="text-sm flex flex-wrap items-center gap-x-4">{e.web && <a href={e.web} target="_blank" rel="noopener noreferrer" className={small}>{t(["Website", "الموقع"])}</a>}<a href={live.linkedin} target="_blank" rel="noopener noreferrer" className={small}>LinkedIn</a>{email && <a href={`mailto:${email}`} className={`${small} break-all`}><bdi>{email}</bdi></a>}</p>
        </div>
        <button type="button" disabled={kept} aria-label={kept ? t([`${e.name} is in your list`, `${nameIn(e)} في قائمتك`]) : t([`Add ${e.name} to your list`, `أضف ${nameIn(e)} إلى قائمتك`])} onClick={() => add(e.name)} className="w-11 h-11 -mt-1.5 -me-2 shrink-0 grid place-items-center text-maroon focus-visible:outline focus-visible:outline-2 focus-visible:outline-maroon">{kept ? <FaBookmark size={16} aria-hidden="true" /> : <FaRegBookmark size={16} aria-hidden="true" />}</button>
      </div>
      <div className="mt-auto pt-4 flex flex-wrap gap-2">
        {open > 0 && <button type="button" onClick={() => show(e.name)} className={`${primaryButton} !px-4 flex-1 whitespace-nowrap`}>{t([`${open} open ${open === 1 ? "job" : "jobs"}`, `${open} وظيفة متاحة`])}</button>}
        <a href={page || live.web} target="_blank" rel="noopener noreferrer" className={`${page && !open ? primaryButton : plainButton} !px-4 flex-1 whitespace-nowrap`}>{page ? t(["Careers page", "صفحة الوظائف"]) : t(["Search their jobs", "ابحث عن وظائفهم"])} <FaExternalLinkAlt size={11} aria-hidden="true" /></a>
        {!open && <button type="button" onClick={() => apply({ firm: e.name, future: true, email })} className={`${plainButton} !px-4 flex-1 whitespace-nowrap`}>{t(["Send my CV", "أرسل سيرتي"])}</button>}
      </div>
    </li>
  );
};

/** Jobs from entry level to director: openings today, and the employers that often need them. */
const ByLevel = ({ list, add, apply, extra }) => {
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
          <h2 id="job-now" className="text-2xl font-bold text-ink">{t([`${job.label[0]} jobs in Qatar`, `وظائف ${job.label[1]} في قطر`])}</h2>
          <p className="mt-2 text-gray-700">{t(["See what is open today:", "شاهد الوظائف المتاحة اليوم:"])}</p>
          <div className="mt-3 flex flex-wrap gap-2">{openings(job.label[0]).map(([name, url], i) => <a key={name} href={url} target="_blank" rel="noopener noreferrer" className={i ? plainButton : primaryButton}>{name} <FaExternalLinkAlt size={11} aria-hidden="true" /></a>)}</div>
          <h3 className="mt-8 text-lg font-bold text-ink">{t(["Employers that often need this work", "جهات تحتاج إلى هذا العمل عادة"])}</h3>
          <ul className="mt-3 grid md:grid-cols-2 xl:grid-cols-3 gap-3">{firms.map((e) => <Employer key={e.name} e={e} kept={list.some((a) => a.firm === e.name)} add={add} apply={apply} extra={extra} />)}</ul>
        </section>
      )}
    </div>
  );
};

const Companies = ({ list, add, apply, extra }) => {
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
      <ul className="mt-4 grid md:grid-cols-2 xl:grid-cols-3 gap-3">
        {shown.slice(0, many).map((e) => {
          return <Employer key={e.name} e={e} kept={list.some((a) => a.firm === e.name)} add={add} apply={apply} extra={extra} />;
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

const Applications = ({ list, setList, add, apply }) => {
  const [firm, setFirm] = useState("");
  const [stage, setStage] = useState("");
  const shown = stage ? list.filter((a) => a.stage === stage) : list;
  const waited = (a) => a.stage === "sent" && Date.now() - Date.parse(a.date) > 7 * 86400000;
  const change = (id, part) => setList(list.map((a) => (a.id === id ? { ...a, ...part } : a)));
  const file = () => {
    const cell = (v) => `"${String(v || "").replace(/"/g, '""').replace(/^([=+\-@])/, "'$1")}"`;
    const rows = [["Company", "Job", "Status", "Date", "Notes"], ...list.map((a) => [a.firm, a.job, stages.find(([k]) => k === a.stage)[1][0], a.date, a.note])];
    download(new Blob([`\ufeff${rows.map((r) => r.map(cell).join(",")).join("\r\n")}`], { type: "text/csv" }), "my-job-applications.csv");
  };
  return (
    <div>
      {list.length > 0 && (
        <ul className="mb-6 grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {stages.map(([key, label]) => { const n = list.filter((a) => a.stage === key).length, on = stage === key; return <li key={key}><button type="button" aria-pressed={on} onClick={() => setStage(on ? "" : key)} className={`w-full p-3.5 rounded-lg border text-start ${on ? "bg-maroon border-maroon text-white" : "bg-white border-gray-200 hover:border-maroon"}`}><span className={`block text-2xl font-bold ${on ? "" : "text-maroon"}`}>{n}</span><span className="block text-sm font-medium">{t(label)}</span></button></li>; })}
        </ul>
      )}
      <form onSubmit={(e) => { e.preventDefault(); if (firm.trim()) { add(firm.trim()); setFirm(""); } }} className="flex flex-wrap items-end gap-3 max-w-xl">
        <div className="flex-1 min-w-[12rem]"><TextField label={["Add any company", "أضف أي شركة"]} value={firm} maxLength={80} onChange={setFirm} /></div>
        <button className={plainButton}><FaPlus size={12} aria-hidden="true" /> {t(["Add", "أضف"])}</button>
        {list.length > 0 && <button type="button" onClick={file} className={plainButton}><FaDownload size={13} aria-hidden="true" /> {t(["Excel file", "ملف إكسل"])}</button>}
      </form>
      {!list.length && <p className="mt-8 text-lg text-gray-700">{t(["Nothing here yet. Press “My list” beside a company, and note the date and answer of each application.", "لا يوجد شيء بعد. اضغط «قائمتي» بجانب أي شركة وسجّل تاريخ كل طلب ونتيجته."])}</p>}
      <ul className="mt-6 space-y-3">
        {shown.map((a) => (
          <li key={a.id} className="p-4 sm:p-5 rounded-lg border border-gray-200 bg-white grid sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
            <div className="lg:col-span-3"><p className="font-semibold text-ink">{a.url ? <a href={a.url} target="_blank" rel="noopener noreferrer" className="text-maroon underline underline-offset-4"><bdi>{nameOf(a.firm)}</bdi></a> : <bdi>{nameOf(a.firm)}</bdi>}</p><p className="text-sm text-gray-600">{longDate(a.date, lang)}</p>{waited(a) && <button type="button" onClick={() => apply({ firm: a.firm, job: a.job, url: a.url || "", mail: "follow" })} className="mt-1 min-h-[36px] text-sm font-semibold text-maroon underline underline-offset-4 hover:no-underline text-start">{t(["A week has passed: follow up", "مرّ أسبوع: تابع طلبك"])}</button>}</div>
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

const popular = [["Nurse", "ممرض"], ["Chef", "شيف"], ["Engineer", "مهندس"], ["Sales", "مبيعات"], ["Housekeeping", "تنظيف"], ["Front office", "استقبال"], ["Manager", "مدير"]];

const JobsFinder = () => {
  const { state } = useLocation();
  const [query, setQuery] = useSearchParams();
  const view = query.get("view") || (state?.find ? "firms" : "open");
  const [find, setFind] = useState(query.get("q") || "");
  const [typing, setTyping] = useState(find);
  const [target, setTarget] = useState({ firm: "", job: "", future: false });
  const [now, setNow] = useState({ jobs: [], emails: {}, dead: [], done: false });
  const top = useRef(null);
  const load = useCallback((fresh) => { if (fresh) setNow((n) => ({ ...n, done: false })); loadJobs(setNow, fresh === true); }, []);
  // Again when the visitor comes back to a page that has been open for a long time.
  useEffect(() => { load(); const back = () => !document.hidden && load(); document.addEventListener("visibilitychange", back); return () => document.removeEventListener("visibilitychange", back); }, [load]);
  const [list, keepList] = useState(() => remember.get("job-applications", []));
  const setList = (next) => { keepList(next); remember.set("job-applications", next); };
  const entry = (firm, job, stage, url = "") => ({ id: `${Date.now()}${list.length}`, firm, job, url, stage, date: today(), note: "" });
  const add = (name, stage = "saved", job = "") => { const old = list.find((a) => a.firm === name && (!job || !a.job || a.job === job)); setList(old ? list.map((a) => (a === old ? { ...a, stage, job: job || a.job, date: today() } : a)) : [entry(name, job, stage), ...list]); };
  const keepJob = (j, stage = "saved") => setList(list.some((a) => a.url === j.url) ? list.map((a) => (a.url === j.url ? { ...a, stage, date: today() } : a)) : [entry(j.firm, j.title, stage, j.url), ...list]);
  const toTop = () => setTimeout(() => top.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 30);
  const go = (next, more = {}) => { setQuery({ ...(next === "open" ? {} : { view: next }), ...more }, { replace: false, preventScrollReset: true }); };
  const search = (words) => { setTyping(words); setFind(words); if (view !== "open") { go("open", words ? { q: words } : {}); return; } setQuery((was) => { const next = new URLSearchParams(was); if (words) next.set("q", words); else next.delete("q"); next.delete("job"); return next; }, { replace: true, preventScrollReset: true }); };
  const write = (next) => { setTarget({ job: "", url: "", future: false, mail: "", ...next, email: next.email || now.emails?.[next.firm] || "" }); go("write"); toTop(); };
  const counts = new Map();
  for (const j of now.jobs) counts.set(j.firm, (counts.get(j.firm) || 0) + 1);
  const extra = { counts, emails: now.emails || {}, dead: now.dead || [], show: (name) => { setFind(""); setTyping(""); go("open", { firm: name }); toTop(); } };
  const tabs = [["open", ["Open jobs", "وظائف متاحة"], now.jobs.length], ["firms", ["Employers", "جهات العمل"], employers.length], ["level", ["By occupation", "حسب المهنة"]], ["write", ["Application guide", "دليل التقديم"]], ["mine", ["My applications", "طلباتي"], list.length]];
  return (
    <>
      <BoardTop title={["Jobs in Qatar", "وظائف في قطر"]} text={["Open jobs from the employers' own systems. Read the advert here and apply on the employer's site, free.", "وظائف متاحة من أنظمة جهات العمل نفسها. اقرأ الإعلان هنا وقدّم في موقع جهة العمل، مجاناً."]} label={["Job, employer or place", "الوظيفة أو جهة العمل أو المكان"]} button={["Search jobs", "ابحث"]} value={typing} onType={(v) => { setTyping(v); if (view === "open") setFind(v); }} onSearch={(words) => { search(words); toTop(); }} popular={popular} />
      <BoardTabs topRef={top} label={["Jobs", "الوظائف"]} tabs={tabs} view={view} onChoose={(key) => go(key, key === "open" && find ? { q: find } : {})} />
      <div className="bg-limestone/60">
        <div data-still="" className="max-w-[1440px] mx-auto px-4 sm:px-8 py-6 md:py-8 min-h-[60vh]">
          {view === "open" && <OpenJobs state={now} refresh={() => load(true)} find={find} setFind={(v) => { setFind(v); setTyping(v); }} nameOf={nameOf} apply={write} save={keepJob} isSaved={(j) => list.some((a) => a.url === j.url)} isSent={(j) => list.some((a) => a.url === j.url && a.stage !== "saved")} markSent={(j) => keepJob(j, "sent")} />}
          {view === "level" && <ByLevel list={list} add={add} apply={write} extra={extra} />}
          {view === "firms" && <Companies list={list} add={add} apply={write} extra={extra} />}
          {view === "write" && <div className="rounded-lg border border-gray-200 bg-white p-4 sm:p-7"><Suspense fallback={<p className="py-10 text-gray-600">{t(["Opening…", "جارٍ الفتح…"])}</p>}><ApplyGuide target={target} setTarget={setTarget} nameOf={nameOf} sent={(name, job) => add(name, "sent", job)} /></Suspense></div>}
          {view === "mine" && <Applications list={list} setList={setList} add={add} apply={write} />}
        </div>
      </div>
      <section aria-labelledby="job-help" className="bg-white">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 py-10 md:py-14 grid lg:grid-cols-2 gap-8 lg:gap-16">
          <div>
            <h2 id="job-help" className="text-2xl font-bold text-ink">{t(["Need help to apply?", "هل تحتاج إلى مساعدة في التقديم؟"])}</h2>
            <p className="mt-2 text-gray-700 leading-relaxed">{t(["Our typing center in Najma makes your CV, fills in the online form with you, and translates and scans your papers.", "مركز الطباعة لدينا في نجمة يعد سيرتك الذاتية ويملأ معك الطلب الإلكتروني ويترجم أوراقك ويمسحها."])}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <WhatsappButton text={t(["Hello Ehan Tech, please help me apply for a job. The company and the job: ", "مرحباً إيهان تيك، أرجو مساعدتي في التقديم على وظيفة. الشركة والوظيفة: "])}>{t(["Help me apply", "ساعدوني في التقديم"])}</WhatsappButton>
              <Link to="/cv-maker-qatar" className={plainButton}>{t(["Make a CV, free", "اصنع سيرة ذاتية مجاناً"])}</Link>
              <Link to="/typing-center-qatar" className={plainButton}>{t(["Typing center", "مركز الطباعة"])}</Link>
            </div>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-ink">{t(["Apply safely", "قدّم بأمان"])}</h2>
            <p className="mt-2 text-gray-800 leading-relaxed"><strong>{t(["Never pay anyone for a job.", "لا تدفع لأحد مقابل وظيفة."])}</strong> {t(["Real employers do not ask for money, a visa fee or a bank code.", "أصحاب العمل الحقيقيون لا يطلبون مالاً أو رسوم تأشيرة أو رمزاً بنكياً."])}</p>
            <p className="mt-3 text-sm text-gray-700 leading-relaxed">{t([`The ${employers.length} employers are in no order of size. Ehan Tech is not a recruitment agency and is not connected with them. An employer on this page may have no open job today.`, `جهات العمل (${employers.length}) دون ترتيب حسب الحجم. إيهان تيك ليست مكتب توظيف ولا ترتبط بها. وقد لا تكون لدى الجهة وظيفة شاغرة اليوم.`])}</p>
          </div>
        </div>
      </section>
    </>
  );
};

export default JobsFinder;
