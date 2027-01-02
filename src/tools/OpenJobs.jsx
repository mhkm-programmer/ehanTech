import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { FaBookmark, FaFilter, FaRegBookmark, FaSyncAlt, FaTimes } from "react-icons/fa";
import { forQataris, kindOfJob, workKinds } from "../data/jobFeeds";
import { plainButton, primaryButton } from "./ui";
import { Ticks, isWide, useSheet } from "./Board";
import JobDetail, { FirmMark, typeName } from "./JobDetail";
import { lang, t } from "../i18n";

const PAGE = 25, DAY = 86400000;
const ago = new Intl.RelativeTimeFormat(lang === "ar" ? "ar-u-nu-latn" : lang, { numeric: "auto" });
const days = (date) => Math.max(0, Math.round((Date.parse(new Date().toISOString().slice(0, 10)) - Date.parse(date)) / DAY));
const since = (date) => { const n = days(date); return n < 14 ? ago.format(-n, "day") : n < 60 ? ago.format(-Math.round(n / 7), "week") : ago.format(-Math.round(n / 30), "month"); };
const plain = (s) => s.toLowerCase().replace(/[\u064B-\u0652]/g, "");
/* Words people type in Arabic for the English names of jobs. */
const inEnglish = { سائق: "driver", طباخ: "chef", شيف: "chef", ممرض: "nurs", ممرضة: "nurs", تمريض: "nurs", محاسب: "account", مهندس: "engineer", مبيعات: "sales", كهربائي: "electric", فني: "technician", حارس: "security", امن: "security", أمن: "security", نادل: "wait", استقبال: "front", طبيب: "physician", معلم: "teach", مدير: "manager", تنظيف: "housekeep", بائع: "store", مطبخ: "chef", مشرف: "supervisor", ادارة: "admin", إدارة: "admin" };
const posted = [["", ["Any time", "أي وقت"]], ["1", ["Since yesterday", "منذ الأمس"]], ["7", ["Last 7 days", "آخر 7 أيام"]], ["30", ["Last 30 days", "آخر 30 يوماً"]]];
const sorts = { new: ["Newest first", "الأحدث أولاً"], title: ["Job name", "اسم الوظيفة"], firm: ["Employer", "جهة العمل"] };
const short = (name) => name.replace(/\s*\(.*\)/, "");

/** The open jobs, from the employers' own systems: filters, the list, and the chosen job beside it. `state` comes from liveJobs.js. */
const OpenJobs = ({ state, refresh, find, setFind, nameOf, apply, save, isSaved, isSent, markSent }) => {
  const [query, setQuery] = useSearchParams();
  const many2 = (key) => (query.get(key) || "").split("|").filter(Boolean);
  const kinds = many2("kind"), firms = many2("firm"), when = query.get("posted") || "", sort = sorts[query.get("sort")] ? query.get("sort") : "new", hideQ = query.get("all") === "0";
  const [many, setMany] = useState(PAGE);
  const [filters, setFilters] = useState(false); // phones: the filters are open
  const [sheet, setSheet] = useState(false); // phones: the job covers the screen
  const [look, setLook] = useState(query.get("job") || "");
  const heading = useRef(null), last = useRef(null), panel = useRef(null);
  const set = (key, value) => {
    setMany(PAGE);
    setQuery((was) => { const next = new URLSearchParams(was); const v = Array.isArray(value) ? value.join("|") : value; if (v) next.set(key, v); else next.delete(key); next.delete("job"); return next; }, { replace: true, preventScrollReset: true });
  };
  const { jobs = [], done, answered, filed } = state;
  const typed = plain(useDeferredValue(find.trim()));
  const searched = useMemo(() => {
    const words = typed.split(/\s+/).filter(Boolean).map((w) => inEnglish[w] || inEnglish[w.replace(/^ال/, "")] || w);
    return jobs.filter((j) => words.every((w) => plain(`${j.title} ${j.firm} ${nameOf(j.firm, "ar")} ${j.place} ${j.brand || ""}`).includes(w)));
  }, [jobs, typed, nameOf]);
  // Each group of filters counts with the other groups on, but not with itself.
  const passes = (j, skip) => (skip === "kind" || !kinds.length || kinds.includes(kindOfJob(j.title))) && (skip === "firm" || !firms.length || firms.includes(j.firm)) && (!when || (j.date && days(j.date) <= Number(when))) && (!hideQ || !forQataris(j.title));
  const count = (list, key) => { const n = new Map(); for (const j of list) n.set(key(j), (n.get(key(j)) || 0) + 1); return n; };
  const perKind = count(searched.filter((j) => passes(j, "kind")), (j) => kindOfJob(j.title));
  const perFirm = count(searched.filter((j) => passes(j, "firm")), (j) => j.firm);
  const order = { new: () => 0, title: (a, b) => a.title.localeCompare(b.title), firm: (a, b) => a.firm.localeCompare(b.firm) }[sort];
  const shown = searched.filter((j) => passes(j)).sort(order);
  const asked = look && jobs.find((j) => j.id === look);
  const job = asked || (look ? null : shown[0]) || (done ? shown[0] : null);
  const allFirms = count(jobs, (j) => j.firm);
  const active = kinds.length + firms.length + (when ? 1 : 0) + (hideQ ? 1 : 0);

  const open = (j, from) => { last.current = from; setLook(j.id); setQuery((was) => { const next = new URLSearchParams(was); next.set("job", j.id); return next; }, { replace: true, preventScrollReset: true }); panel.current?.scrollTo(0, 0); if (!isWide()) setSheet(true); };
  const close = () => { setSheet(false); last.current?.focus({ preventScroll: true }); };
  // A shared link to one job opens it on a phone too.
  const linked = useRef(Boolean(look));
  useEffect(() => { if (linked.current && asked) { linked.current = false; if (!isWide()) setSheet(true); } }, [asked]);
  useSheet(sheet, heading, close);
  // Another search or filter shows its own first job.
  const key = `${typed}|${query.get("kind")}|${query.get("firm")}|${when}|${hideQ}`;
  const before = useRef(key);
  useEffect(() => { if (before.current !== key) { before.current = key; setLook(""); } }, [key]);

  const showFirm = (firm) => { setFind(""); setSheet(false); set("firm", [firm]); window.scrollTo({ top: document.querySelector("[data-open-jobs]").getBoundingClientRect().top + window.scrollY - 90, behavior: "smooth" }); };
  const reset = () => { setFind(""); setMany(PAGE); setQuery({}, { replace: true, preventScrollReset: true }); };
  const detail = job && <JobDetail job={job} nameOf={nameOf} since={since} apply={apply} save={save} saved={isSaved(job)} sent={isSent(job)} markSent={markSent} showFirm={showFirm} more={allFirms.get(job.firm)} />;
  const day = filed && new Date(filed).toLocaleDateString(lang === "ar" ? "ar-u-nu-latn" : "en-GB", { day: "numeric", month: "long" });

  const filterPanel = (
    <div>
      <fieldset className="pb-5">
        <legend className="font-bold text-ink">{t(["Date posted", "تاريخ النشر"])}</legend>
        <div className="pt-2">{posted.map(([value, name]) => <label key={value} className="min-h-[38px] flex items-center gap-3 cursor-pointer text-[15px] text-gray-800 hover:text-maroon"><input type="radio" name="posted" checked={when === value} onChange={() => set("posted", value)} className="w-[18px] h-[18px] accent-maroon" /> {t(name)}</label>)}</div>
      </fieldset>
      <Ticks title={["Kind of work", "نوع العمل"]} chosen={kinds} onChange={(v) => set("kind", v)} most={10} options={workKinds.filter(([k]) => perKind.get(k) || kinds.includes(k)).map(([k, name]) => [k, t(name), perKind.get(k) || 0])} />
      <Ticks title={["Employer", "جهة العمل"]} chosen={firms} onChange={(v) => set("firm", v)} options={[...new Set([...perFirm.keys(), ...firms])].sort((a, b) => (perFirm.get(b) || 0) - (perFirm.get(a) || 0)).map((f) => [f, short(nameOf(f)), perFirm.get(f) || 0])} />
      <label className="pt-5 pb-2 border-t border-gray-200 flex items-center gap-3 cursor-pointer text-[15px] text-gray-800"><input type="checkbox" checked={hideQ} onChange={(e) => set("all", e.target.checked ? "0" : "")} className="w-[18px] h-[18px] shrink-0 accent-maroon" /> {t(["Hide jobs for Qatari citizens only", "أخفِ الوظائف المخصصة للقطريين فقط"])}</label>
    </div>
  );

  if (!jobs.length) return (
    <div data-open-jobs="">
      {done ? (
        <div className="py-10 max-w-2xl">
          <h2 className="text-2xl font-bold text-ink">{t(["The job lists did not answer", "لم تستجب قوائم الوظائف"])}</h2>
          <p className="mt-2 text-lg text-gray-700">{t(["Check your internet and try again. The Employers list works without them.", "تحقق من الإنترنت وحاول مجدداً. وقائمة جهات العمل تعمل بدونها."])}</p>
          <button type="button" onClick={refresh} className={`${primaryButton} mt-4`}><FaSyncAlt size={13} aria-hidden="true" /> {t(["Try again", "حاول مجدداً"])}</button>
        </div>
      ) : (
        <div role="status"><span className="sr-only">{t(["Getting today's jobs", "جارٍ إحضار وظائف اليوم"])}</span><ul aria-hidden="true" className="grid lg:grid-cols-[400px_1fr] gap-4"><li className="space-y-3">{[1, 2, 3, 4, 5].map((n) => <div key={n} className="h-28 rounded-lg bg-gray-200/70 animate-pulse motion-reduce:animate-none" />)}</li><li className="hidden lg:block rounded-lg bg-gray-200/70 animate-pulse motion-reduce:animate-none" /></ul></div>
      )}
    </div>
  );

  return (
    <div data-open-jobs="">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <h2 className="text-xl sm:text-2xl font-bold text-ink" aria-live="polite">{t([`${shown.length} ${shown.length === 1 ? "job" : "jobs"}`, `عدد الوظائف: ${shown.length}`])}{find.trim() && <span className="font-medium text-gray-700"> {t([`for “${find.trim()}”`, `عن «${find.trim()}»`])}</span>}</h2>
        <p className="text-sm text-gray-700">{done ? (answered ? t(["Updated just now", "حُدّثت الآن"]) : t([`Updated ${day}`, `آخر تحديث ${day}`])) : t(["More are coming…", "جارٍ إحضار المزيد…"])}{done && answered > 0 && filed ? t([`; some employers on ${day}`, `، وبعض الجهات بتاريخ ${day}`]) : ""} <button type="button" disabled={!done} onClick={refresh} aria-label={t(["Update the jobs", "حدّث الوظائف"])} className="w-9 h-9 inline-grid place-items-center align-middle text-maroon hover:text-maroon-dark disabled:opacity-50"><FaSyncAlt size={13} aria-hidden="true" className={done ? "" : "animate-spin motion-reduce:animate-none"} /></button></p>
        <div className="ms-auto flex items-center gap-2">
          <button type="button" aria-expanded={filters} onClick={() => setFilters(!filters)} className={`${plainButton} xl:hidden`}><FaFilter size={12} aria-hidden="true" /> {t(["Filters", "التصفية"])}{active > 0 && ` (${active})`}</button>
          <label className="flex items-center gap-2 text-sm text-gray-700"><span className="sr-only sm:not-sr-only">{t(["Sort", "الترتيب"])}</span><select value={sort} onChange={(e) => set("sort", e.target.value === "new" ? "" : e.target.value)} className="min-h-[44px] px-2.5 rounded-md border border-gray-300 bg-white text-ink">{Object.entries(sorts).map(([k, name]) => <option key={k} value={k}>{t(name)}</option>)}</select></label>
        </div>
      </div>
      {(active > 0 || find.trim()) && (
        <ul aria-label={t(["Chosen filters", "التصفية المختارة"])} className="mt-3 flex flex-wrap items-center gap-2">
          {[...(when ? [[t(posted.find(([v]) => v === when)[1]), () => set("posted", "")]] : []), ...kinds.map((k) => [t(workKinds.find(([x]) => x === k)?.[1] || [k, k]), () => set("kind", kinds.filter((x) => x !== k))]), ...firms.map((f) => [short(nameOf(f)), () => set("firm", firms.filter((x) => x !== f))]), ...(hideQ ? [[t(["Not for Qataris only", "بدون وظائف القطريين فقط"]), () => set("all", "")]] : [])].map(([name, off]) => <li key={name}><button type="button" onClick={off} className="min-h-[38px] ps-3 pe-2.5 inline-flex items-center gap-2 rounded-full bg-maroon/10 text-maroon text-sm font-semibold hover:bg-maroon hover:text-white">{name} <FaTimes size={10} aria-hidden="true" /><span className="sr-only">{t(["Remove", "إزالة"])}</span></button></li>)}
          <li><button type="button" onClick={reset} className="min-h-[38px] px-2 text-sm font-semibold text-gray-800 underline underline-offset-4 hover:no-underline">{t(["Clear all", "مسح الكل"])}</button></li>
        </ul>
      )}
      {look && done && !asked && <p role="status" className="mt-4 p-4 rounded-lg border border-gray-200 bg-white font-semibold text-ink">{t(["The job in this link is no longer open. Here are the jobs open today.", "الوظيفة في هذا الرابط لم تعد متاحة. وهذه وظائف اليوم."])}</p>}
      <div className="mt-4 grid xl:grid-cols-[250px_minmax(0,1fr)] gap-6">
        <aside aria-label={t(["Filters", "التصفية"])} className={`${filters ? "block" : "hidden"} xl:block self-start rounded-lg border border-gray-200 bg-white p-5`}>
          {filterPanel}
          <button type="button" onClick={() => setFilters(false)} className={`${primaryButton} xl:hidden mt-4 w-full`}>{t([`Show ${shown.length} jobs`, `عرض الوظائف (${shown.length})`])}</button>
        </aside>
        {shown.length ? (
          <div className="min-w-0 grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-5 items-start">
            <div className="min-w-0">
              <ul className="space-y-2.5">
                {shown.slice(0, many).map((j) => {
                  const on = job?.id === j.id && job.firm === j.firm, kept = isSaved(j);
                  return (
                    <li key={`${j.firm}${j.id}`} className={`relative rounded-lg border bg-white transition-colors ${on ? "border-gray-200 lg:border-maroon lg:bg-maroon/[0.04] lg:ring-1 lg:ring-maroon" : "border-gray-200 hover:border-maroon"}`}>
                      <button type="button" aria-current={on ? "true" : undefined} onClick={(e) => open(j, e.currentTarget)} className="w-full p-4 pe-14 flex gap-3.5 text-start rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-maroon">
                        <FirmMark name={nameOf(j.firm, "en")} />
                        <span className="min-w-0 flex-1">
                          <span className="block font-semibold text-[17px] leading-snug text-ink"><bdi dir="ltr">{j.title}</bdi></span>
                          <span className="block mt-0.5 text-[15px] text-gray-800"><bdi>{j.brand || short(nameOf(j.firm))}</bdi></span>
                          <span className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-gray-600">
                            <bdi>{j.place || t(["Qatar", "قطر"])}</bdi>{j.type && <bdi>{typeName(j.type)}</bdi>}{j.date && <span>{since(j.date)}</span>}
                            {j.date && days(j.date) <= 3 && <span className="px-1.5 py-0.5 rounded bg-[#157A3C] text-white text-xs font-semibold">{t(["New", "جديدة"])}</span>}
                            {forQataris(j.title) && <span className="px-1.5 py-0.5 rounded bg-maroon/10 text-maroon text-xs font-semibold">{t(["For Qataris", "للقطريين"])}</span>}
                            {isSent(j) && <span className="font-semibold text-[#157A3C]">{t(["Applied", "تم التقديم"])}</span>}
                          </span>
                        </span>
                      </button>
                      <button type="button" disabled={kept} aria-label={kept ? t([`${j.title} is saved`, `${j.title} محفوظة`]) : t([`Save ${j.title}`, `احفظ ${j.title}`])} onClick={() => save(j)} className="absolute top-2 end-2 w-11 h-11 grid place-items-center text-maroon focus-visible:outline focus-visible:outline-2 focus-visible:outline-maroon">{kept ? <FaBookmark size={16} aria-hidden="true" /> : <FaRegBookmark size={16} aria-hidden="true" />}</button>
                    </li>
                  );
                })}
              </ul>
              {shown.length > many && <button type="button" onClick={() => setMany(many + PAGE)} className={`${plainButton} mt-4 w-full`}>{t([`Show more jobs (${shown.length - many} left)`, `عرض وظائف أخرى (بقي ${shown.length - many})`])}</button>}
            </div>
            <div ref={panel} className="hidden lg:block lg:sticky lg:top-[88px] lg:max-h-[calc(100vh-104px)] overflow-y-auto rounded-lg border border-gray-200 bg-white">{detail}</div>
          </div>
        ) : (
          <div className="rounded-lg border border-gray-200 bg-white p-6 sm:p-8 self-start">
            <h3 className="text-xl font-bold text-ink">{t(["No open job matches today", "لا توجد وظيفة مطابقة اليوم"])}</h3>
            <p className="mt-2 text-gray-700 max-w-xl leading-relaxed">{t(["Try a shorter word or fewer filters. You can also send your CV to an employer for a future job.", "جرّب كلمة أقصر أو خفف التصفية. ويمكنك أيضاً إرسال سيرتك إلى جهة عمل لفرصة قادمة."])}</p>
            <div className="mt-4 flex flex-wrap gap-2"><button type="button" onClick={reset} className={primaryButton}>{t(["Show all jobs", "عرض كل الوظائف"])}</button><button type="button" onClick={() => apply({ firm: firms[0] || "", job: find.trim(), future: true })} className={plainButton}>{t(["Send my CV for later", "أرسل سيرتي للمستقبل"])}</button></div>
          </div>
        )}
      </div>
      {sheet && job && <div role="dialog" aria-modal="true" aria-labelledby="job-title" className="lg:hidden fixed inset-0 z-[950] overflow-y-auto overscroll-contain bg-white"><JobDetail job={job} nameOf={nameOf} since={since} apply={(x) => { setSheet(false); apply(x); }} save={save} saved={isSaved(job)} sent={isSent(job)} markSent={markSent} showFirm={showFirm} more={allFirms.get(job.firm)} onClose={close} headingRef={heading} /></div>}
    </div>
  );
};

export default OpenJobs;
