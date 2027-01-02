import { useEffect, useState } from "react";
import { FaBookmark, FaExternalLinkAlt, FaPen, FaRegBookmark, FaShareAlt, FaTimes } from "react-icons/fa";
import { forQataris, kindOfJob, workKinds } from "../data/jobFeeds";
import { site } from "../data/site";
import { advertOf, hasAdvert } from "./liveJobs";
import { blocksOf } from "./jobText";
import { longDate } from "./dates";
import { plainButton, primaryButton } from "./ui";
import { lang, pathIn, t } from "../i18n";

const heads = { jobDescription: ["About the job", "عن الوظيفة"], responsibilities: ["What you will do", "المهام"], qualifications: ["What they ask for", "المطلوب"], additionalInformation: ["More about the job", "معلومات إضافية"], companyDescription: ["About the employer", "عن جهة العمل"] };
const types = { permanent: "دوام كامل", "full-time": "دوام كامل", "full time": "دوام كامل", "part-time": "دوام جزئي", "part time": "دوام جزئي", contract: "عقد", temporary: "مؤقت", intern: "تدريب", internship: "تدريب", regular: "دائم" };
export const typeName = (type) => t([type, types[type.toLowerCase()] || type]);

/** The first letters of an employer's name, in place of a logo. */
export const FirmMark = ({ name, size = "w-12 h-12 text-base" }) => {
  const words = name.replace(/\(.*?\)/g, "").replace(/^(the|al) /i, "").split(/[\s-]+/).filter((w) => /^[\p{L}\d]/u.test(w));
  const letters = /^[A-Z]{2,4}$/.test(words[0] || "") ? words[0].slice(0, 3) : words.slice(0, 2).map((w) => w[0].toUpperCase()).join("");
  return <span aria-hidden="true" className={`${size} shrink-0 grid place-items-center rounded-md bg-maroon/10 text-maroon font-bold`}>{letters}</span>;
};

const Advert = ({ parts }) => parts.map(([key, html]) => [key, blocksOf(html)]).filter(([, blocks]) => blocks.length).map(([key, blocks]) => (
  <section key={key} className="mt-7" dir="auto">
    <h3 className="text-lg font-bold text-ink" dir={lang === "ar" ? "rtl" : "ltr"}>{t(heads[key])}</h3>
    <div className="mt-2 space-y-3 text-[15.5px] leading-relaxed text-gray-800" dir="ltr">
      {blocks.map((b, i) => (b.kind === "list" ? <ul key={i} className="list-disc ps-5 space-y-1.5 marker:text-maroon">{b.items.map((x, n) => <li key={n}>{x}</li>)}</ul> : b.kind === "head" ? <h4 key={i} className="pt-2 font-semibold text-ink">{b.text}</h4> : <p key={i}>{b.text}</p>))}
    </div>
  </section>
));

/** Everything about one open job, with the ways to apply, keep and share it. */
const JobDetail = ({ job, nameOf, since, apply, save, saved, sent, markSent, onClose, showFirm, more, headingRef }) => {
  const [got, setGot] = useState(null); // the advert, or "failed"
  const [went, setWent] = useState(false); // the employer's page has been opened
  const [copied, setCopied] = useState(false);
  const whole = hasAdvert(job);
  useEffect(() => {
    let here = true;
    setGot(null); setWent(false); setCopied(false);
    if (whole) advertOf(job).then((d) => here && setGot(d), () => here && setGot("failed"));
    return () => { here = false; };
  }, [job, whole]);
  const d = got && got !== "failed" ? got : {};
  const firm = nameOf(job.firm).replace(/\s*\(.*\)/, "");
  const share = async () => {
    const url = `${site.url}${pathIn(lang, "/jobs-careers-qatar")}?job=${encodeURIComponent(job.id)}`;
    const text = `${job.title}, ${firm}`;
    try {
      if (navigator.share && window.matchMedia("(pointer: coarse)").matches) await navigator.share({ title: text, text, url });
      else { await navigator.clipboard.writeText(`${text}\n${url}`); setCopied(true); setTimeout(() => setCopied(false), 2500); }
    } catch { /* closed again without sharing */ }
  };
  const facts = [
    [["Place", "المكان"], job.place || t(["Qatar", "قطر"])],
    [["Kind of work", "نوع العمل"], t(workKinds.find(([k]) => k === kindOfJob(job.title))[1])],
    [["Hours", "الدوام"], (d.type || job.type) && typeName(d.type || job.type)],
    [["Level", "المستوى"], d.level],
    [["Department", "القسم"], d.field],
    [["Posted", "تاريخ النشر"], job.date && `${longDate(job.date, lang)} (${since(job.date)})`],
    [["Closes", "آخر موعد"], d.closes && longDate(d.closes, lang)],
    [["Reference", "الرقم المرجعي"], d.ref],
  ].filter(([, v]) => v);
  return (
    <article aria-labelledby="job-title">
      <header className="p-5 sm:p-6 border-b border-gray-200">
        <div className="flex items-start gap-4">
          <FirmMark name={nameOf(job.firm, "en")} size="w-14 h-14 text-lg" />
          <div className="min-w-0 flex-1">
            <h2 id="job-title" ref={headingRef} tabIndex={-1} className="text-xl sm:text-2xl font-bold text-ink leading-tight outline-none"><bdi dir="ltr">{job.title}</bdi></h2>
            <p className="mt-1.5 text-gray-800"><button type="button" onClick={() => showFirm(job.firm)} className="font-semibold text-maroon underline underline-offset-4 hover:no-underline"><bdi>{firm}</bdi></button>{job.brand && <span className="text-gray-700">{t([", ", "، "])}<bdi>{job.brand}</bdi></span>}</p>
          </div>
          {onClose && <button type="button" onClick={onClose} aria-label={t(["Close", "إغلاق"])} className="w-11 h-11 -mt-1 -me-2 shrink-0 grid place-items-center text-gray-700 hover:text-maroon"><FaTimes size={18} aria-hidden="true" /></button>}
        </div>
        {forQataris(job.title) && <p className="mt-3 font-semibold text-maroon">{t(["This job is for Qatari citizens.", "هذه الوظيفة للمواطنين القطريين."])}</p>}
        <div className="mt-4 grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
          <a href={d.apply || job.url} target="_blank" rel="noopener noreferrer" onClick={() => setWent(true)} className={`${primaryButton} col-span-2`}>{t(["Apply on the employer's site", "قدّم في موقع جهة العمل"])} <FaExternalLinkAlt size={12} aria-hidden="true" /></a>
          <button type="button" onClick={() => apply({ firm: job.firm, job: job.title, url: job.url })} className={`${plainButton} col-span-2`}><FaPen size={12} aria-hidden="true" /> {t(["Prepare my letter", "جهّز خطاب التقديم"])}</button>
          <button type="button" aria-pressed={saved} disabled={saved} onClick={() => save(job)} className={plainButton}>{saved ? <FaBookmark size={13} aria-hidden="true" className="text-maroon" /> : <FaRegBookmark size={13} aria-hidden="true" />} {saved ? t(["Saved", "محفوظة"]) : t(["Save", "احفظ"])}</button>
          <button type="button" onClick={share} className={plainButton}><FaShareAlt size={13} aria-hidden="true" /> {copied ? t(["Link copied", "نُسخ الرابط"]) : t(["Share", "شارك"])}</button>
        </div>
        {went && !sent && (
          <div role="status" className="mt-4 p-3.5 rounded-md bg-limestone flex flex-wrap items-center gap-3">
            <p className="font-semibold text-ink me-auto">{t(["Did you apply?", "هل قدّمت على الوظيفة؟"])}</p>
            <button type="button" onClick={() => markSent(job)} className={`${primaryButton} !min-h-[42px]`}>{t(["Yes, keep a note", "نعم، سجّلها"])}</button>
            <button type="button" onClick={() => setWent(false)} className={`${plainButton} !min-h-[42px]`}>{t(["Not yet", "ليس بعد"])}</button>
          </div>
        )}
        {sent && <p role="status" className="mt-4 font-semibold text-[#157A3C]">{t(["In your applications as applied.", "مسجلة في طلباتك: تم التقديم."])}</p>}
      </header>
      <div className="p-5 sm:p-6">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-4">{facts.map(([name, value]) => <div key={name[0]} className="min-w-0"><dt className="text-sm text-gray-600">{t(name)}</dt><dd className="font-medium text-ink break-words"><bdi>{value}</bdi></dd></div>)}</dl>
        {whole && !got && <div role="status" className="mt-8 space-y-3"><span className="sr-only">{t(["Getting the advert", "جارٍ إحضار الإعلان"])}</span>{[90, 100, 82, 95, 60].map((w) => <div key={w} style={{ width: `${w}%` }} className="h-4 rounded bg-gray-200 animate-pulse motion-reduce:animate-none" />)}</div>}
        {d.parts && <Advert parts={d.parts} />}
        {(!whole || got === "failed") && <p className="mt-7 p-4 rounded-md bg-limestone text-gray-800 leading-relaxed">{t([`${firm} shows the duties and requirements on its own page. Open it with “Apply on the employer's site”; reading it does not send anything.`, `تعرض ${firm} المهام والشروط في صفحتها. افتحها من زر «قدّم في موقع جهة العمل»، والقراءة لا ترسل أي طلب.`])}</p>}
        {more > 1 && <button type="button" onClick={() => showFirm(job.firm)} className={`${plainButton} mt-7`}>{t([`All ${more} jobs at ${firm}`, `كل وظائف ${firm} (${more})`])}</button>}
        <p className="mt-7 pt-5 border-t border-gray-200 text-sm text-gray-700 leading-relaxed">{t(["The advert comes from the employer's own job system. Never pay anyone for a job or a visa.", "الإعلان من نظام التوظيف لدى جهة العمل نفسها. لا تدفع لأحد مقابل وظيفة أو تأشيرة."])}</p>
      </div>
    </article>
  );
};

export default JobDetail;
