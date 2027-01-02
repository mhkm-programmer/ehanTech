import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaBookmark, FaRegBookmark, FaShareAlt, FaTimes } from "react-icons/fa";
import { countries, schengen, visaPapers } from "../data/embassies";
import { isEures, jobSiteOf, schengenRules, visaCentres, visitSites, workAbroad } from "../data/travelLinks";
import { site } from "../data/site";
import VisaSteps, { Out, visaStepsOf } from "./VisaSteps";
import { longDate } from "./dates";
import { WhatsappButton, plainButton, primaryButton } from "./ui";
import { lang, pathIn, t } from "../i18n";

/** The flag of a country, from one small file that holds them all. */
export const Flag = ({ code, className = "w-12" }) => <svg aria-hidden="true" viewBox="0 0 3 2" className={`${className} aspect-[3/2] shrink-0 rounded-[3px] ring-1 ring-black/15 bg-gray-100`}><use href={`/flags.svg#${code}`} width="3" height="2" /></svg>;

/** How people in Qatar apply: "centre", "online" or "embassy". */
export const wayOf = (e) => (visaCentres[e.code] ? "centre" : e.visa ? "online" : "embassy");
export const ways = {
  centre: ["Visa centre in Doha", "مركز تأشيرات في الدوحة"],
  online: ["The country's visa website", "موقع التأشيرات للدولة"],
  embassy: ["Ask the embassy", "عن طريق السفارة"],
};
const mapOf = (e) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(e.at || (e.address ? `${e.names[0]} embassy, ${e.address.replace(/, P\.O\..*/, "")}, Doha` : `Embassy of ${e.names[0]}, Doha, Qatar`))}`;
const shift = (date, months, days) => { const d = new Date(`${date}T12:00`), day = d.getDate(); d.setMonth(d.getMonth() + months); if (d.getDate() !== day) d.setDate(0); d.setDate(d.getDate() + days); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
/** The first and last day to hand in a Schengen application for a trip that starts on `date`. */
export const schengenDays = (date) => [shift(date, -6, 0), shift(date, 0, -15)];
const link = "font-medium text-maroon underline underline-offset-4 hover:no-underline";

/** The papers of one kind, with a tick for each that the visitor has. */
export const Papers = ({ items, have, tick }) => (
  <ul className="mt-2 space-y-0.5">
    {items.map((i) => <li key={i[0]}><label className="min-h-[44px] py-1.5 flex items-start gap-3 cursor-pointer text-[15.5px] text-gray-900 hover:text-maroon"><input type="checkbox" checked={Boolean(have[i[0]])} onChange={() => tick(i[0])} className="w-5 h-5 mt-0.5 shrink-0 accent-[#157A3C]" /> {t(i)}</label></li>)}
  </ul>
);

/** Everything about one country: how to apply, its embassy in Doha, the steps and the papers. */
const CountryDetail = ({ e, trip, save, setDate, done, onDone, have, tick, onClose, headingRef }) => {
  const [own, setOwn] = useState(false); // it is the visitor's own country
  const [copied, setCopied] = useState(false);
  useEffect(() => { setOwn(false); setCopied(false); }, [e]);
  const name = t(e.names), way = wayOf(e), europe = schengen.includes(e.code), centre = visaCentres[e.code];
  const steps = visaStepsOf(e), left = steps.filter(([key]) => !done[key]);
  const papers = visaPapers.find((p) => p.key === (own ? "home" : europe ? "schengen" : ["US", "GB"].includes(e.code) ? "usuk" : "any"));
  const missing = papers.items.filter((i) => !have[i[0]]);
  const jobs = jobSiteOf(e.code), home = workAbroad[e.code], visit = visitSites[e.code];
  const share = async () => {
    const url = `${site.url}${pathIn(lang, "/embassies-visas-qatar")}?country=${e.code}`, title = t([`${name}: embassy in Doha and visa`, `${name}: السفارة في الدوحة والتأشيرة`]);
    try {
      if (navigator.share && window.matchMedia("(pointer: coarse)").matches) await navigator.share({ title, text: title, url });
      else { await navigator.clipboard.writeText(`${title}\n${url}`); setCopied(true); setTimeout(() => setCopied(false), 2500); }
    } catch { /* closed again without sharing */ }
  };
  const main = centre ? [centre[1], centre[0] === "US Embassy" ? ["Book the US interview", "احجز المقابلة الأمريكية"] : [`Book at ${centre[0]}`, `احجز لدى ${centre[0]}`]] : e.visa ? [e.visa, ["Open the visa website", "افتح موقع التأشيرة"]] : [e.page, ["Open the embassy page", "افتح صفحة السفارة"]];
  const facts = [
    [["How to apply", "طريقة التقديم"], t(ways[way])],
    [["Visa type", "نوع التأشيرة"], europe && t(["Schengen: one visa for 29 countries", "شنغن: تأشيرة واحدة لـ 29 دولة"])],
    [["Embassy in Doha", "السفارة في الدوحة"], e.away ? t(["None in our list", "لا توجد في قائمتنا"]) : <>{e.address ? <bdi>{e.address}</bdi> : t(["Address on the official page", "العنوان في الصفحة الرسمية"])} <a href={mapOf(e)} target="_blank" rel="noopener noreferrer" className={`${link} whitespace-nowrap`}>{t(["See the map", "افتح الخريطة"])}</a></>, true],
    [["Phone", "الهاتف"], e.phone && <a href={`tel:${e.phone.replace(/ /g, "")}`} className={link}><bdi dir="ltr">{e.phone}</bdi></a>],
    [["Email", "البريد"], e.email && <a href={`mailto:${e.email}`} className={`${link} break-all`}><bdi>{e.email}</bdi></a>],
    [["Websites", "المواقع"], (e.web || e.page) && <span className="flex flex-wrap gap-x-5">{e.web && <a href={e.web} target="_blank" rel="noopener noreferrer" className={link}>{t(["Embassy", "السفارة"])}</a>}{e.page && <a href={e.page} target="_blank" rel="noopener noreferrer" className={link}>{t(["Qatar's foreign ministry", "وزارة الخارجية القطرية"])}</a>}</span>],
  ].filter(([, v]) => v);
  const days = europe && trip?.date && schengenDays(trip.date), today = shift(new Date().toLocaleDateString("en-CA"), 0, 0);
  const choice = (on) => `flex-1 min-h-[46px] px-3 rounded-md font-semibold text-[15px] ${on ? "bg-white text-maroon shadow-sm" : "text-gray-800 hover:text-maroon"}`;
  return (
    <article aria-labelledby="country-title">
      <header className="p-5 sm:p-6 border-b border-gray-200">
        <div className="flex items-start gap-4">
          <Flag code={e.code} className="w-[72px] mt-1" />
          <div className="min-w-0 flex-1">
            <h2 id="country-title" ref={headingRef} tabIndex={-1} className="text-2xl font-bold text-ink leading-tight outline-none">{name}</h2>
            <p className="mt-1 text-gray-800">{t(ways[way])}{centre && <>{t([": ", ": "])}<bdi>{centre[0]}</bdi></>}</p>
          </div>
          {onClose && <button type="button" onClick={onClose} aria-label={t(["Close", "إغلاق"])} className="w-11 h-11 -mt-1 -me-2 shrink-0 grid place-items-center text-gray-700 hover:text-maroon"><FaTimes size={18} aria-hidden="true" /></button>}
        </div>
        <div className="mt-4 grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
          <Out to={main[0]} className={`${primaryButton} col-span-2`}>{t(main[1])}</Out>
          <WhatsappButton className={`${plainButton} col-span-2`} text={own ? t([`Hello Ehan Tech, please help me with papers for the embassy of ${name}.\nI still need:\n${missing.map((i) => `- ${i[0]}`).join("\n")}`, `مرحباً إيهان تيك، أرجو مساعدتي في أوراق سفارة ${name}.\nما زلت أحتاج إلى:\n${missing.map((i) => `- ${i[1]}`).join("\n")}`]) : t([`Hello Ehan Tech, please help me with my visa application for ${name}.${trip?.date ? `\nTravel date: ${longDate(trip.date, "en")}` : ""}\nStill to do:\n${left.map((s) => `- ${s[1][0]}`).join("\n")}\nPapers I still need:\n${missing.map((i) => `- ${i[0]}`).join("\n")}`, `مرحباً إيهان تيك، أرجو مساعدتي في طلب تأشيرة ${name}.${trip?.date ? `\nتاريخ السفر: ${longDate(trip.date, "ar")}` : ""}\nالمتبقي:\n${left.map((s) => `- ${s[1][1]}`).join("\n")}\nأوراق ما زلت أحتاجها:\n${missing.map((i) => `- ${i[1]}`).join("\n")}`])}>{t(["Help me apply", "ساعدوني في التقديم"])}</WhatsappButton>
          <button type="button" aria-pressed={Boolean(trip)} onClick={() => save(e.code)} className={plainButton}>{trip ? <FaBookmark size={13} aria-hidden="true" className="text-maroon" /> : <FaRegBookmark size={13} aria-hidden="true" />} {trip ? t(["Saved", "محفوظة"]) : t(["Save", "احفظ"])}</button>
          <button type="button" onClick={share} className={plainButton}><FaShareAlt size={13} aria-hidden="true" /> {copied ? t(["Link copied", "نُسخ الرابط"]) : t(["Share", "شارك"])}</button>
        </div>
      </header>
      <div className="p-5 sm:p-6">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-4">{facts.map(([label, value, full]) => <div key={label[0]} className={`min-w-0 ${full ? "col-span-2" : ""}`}><dt className="text-sm text-gray-600">{t(label)}</dt><dd className="font-medium text-ink break-words">{value}</dd></div>)}</dl>
        {!e.away && (
          <div role="group" aria-label={t(["What do you need?", "ماذا تحتاج؟"])} className="mt-7 p-1 flex rounded-lg bg-gray-200/80">
            <button type="button" aria-pressed={!own} onClick={() => setOwn(false)} className={choice(!own)}>{t(["I need a visa", "أحتاج إلى تأشيرة"])}</button>
            <button type="button" aria-pressed={own} onClick={() => setOwn(true)} className={choice(own)}>{t(["It is my country", "هذا بلدي"])}</button>
          </div>
        )}
        {!own && (
          <>
            <section aria-labelledby="visa-steps" className="mt-7" data-steps="">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4"><h3 id="visa-steps" className="text-lg font-bold text-ink">{t(["Visa, step by step", "التأشيرة خطوة بخطوة"])}</h3><p aria-live="polite" className="text-sm font-medium text-gray-700">{t([`${steps.length - left.length} of ${steps.length} done`, `تم ${steps.length - left.length} من ${steps.length}`])}</p></div>
              <div aria-hidden="true" className="mt-2 mb-5 h-2 rounded-full bg-gray-200 overflow-hidden"><div style={{ width: `${((steps.length - left.length) / steps.length) * 100}%` }} className="h-full bg-green-700 transition-[width] motion-reduce:transition-none" /></div>
              <VisaSteps steps={steps} done={done} onDone={onDone} />
            </section>
            <section aria-labelledby="visa-date" className="mt-7 p-4 rounded-lg bg-limestone">
              <label className="flex flex-wrap items-center gap-x-4 gap-y-2"><span id="visa-date" className="font-semibold text-ink">{t(["When do you travel?", "متى تسافر؟"])}</span><input type="date" min={today} value={trip?.date || ""} onChange={(x) => setDate(e.code, x.target.value)} className="min-h-[44px] px-3 rounded-md border border-gray-300 bg-white text-ink" /></label>
              {days ? <p className="mt-2.5 text-gray-800 leading-relaxed">{days[1] < today ? t(["It is less than 15 days before the trip. Ask the visa centre if they still take it.", "بقي أقل من 15 يوماً على الرحلة. اسأل مركز التأشيرات إن كان ما زال يستلم الطلب."]) : days[0] <= today ? t([`Hand in the application by ${longDate(days[1], "en")}. Earlier is safer.`, `قدّم الطلب قبل ${longDate(days[1], "ar")}، والتبكير أفضل.`]) : t([`Hand in the application from ${longDate(days[0], "en")} to ${longDate(days[1], "en")}. Earlier is safer.`, `قدّم الطلب من ${longDate(days[0], "ar")} إلى ${longDate(days[1], "ar")}، والتبكير أفضل.`])} <a href={schengenRules} target="_blank" rel="noopener noreferrer" className={link}>{t(["Official rules and fee", "القواعد والرسوم الرسمية"])}</a></p>
                : <p className="mt-2 text-[15px] text-gray-700">{europe ? t(["We show you the first and last day to apply.", "نعرض لك أول وآخر يوم للتقديم."]) : t(["Kept with this country under My visas.", "يُحفظ مع هذه الدولة في «تأشيراتي»."])}</p>}
            </section>
          </>
        )}
        <section aria-labelledby="visa-papers" className="mt-7">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4"><h3 id="visa-papers" className="text-lg font-bold text-ink">{own ? t(["What to bring to your embassy", "ما تحضره إلى سفارتك"]) : t(["Papers people usually need", "الأوراق المطلوبة عادةً"])}</h3><p className="text-sm font-medium text-gray-700">{t([`${papers.items.length - missing.length} of ${papers.items.length} ready`, `جاهز ${papers.items.length - missing.length} من ${papers.items.length}`])}</p></div>
          <Papers items={papers.items} have={have} tick={tick} />
        </section>
        {((own && home) || (!own && (jobs || visit))) && (
          <section className="mt-7">
            <h3 className="text-lg font-bold text-ink">{own ? t(["Work abroad", "العمل في الخارج"]) : t([`Work and visit ${name}`, `العمل والسياحة في ${name}`])}</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {own ? <Out to={home[1]}>{t([`Approved jobs for citizens: ${home[0]}`, `وظائف معتمدة للمواطنين: ${home[0]}`])}</Out> : <>{jobs && <Out to={jobs}>{isEures(e.code) ? t(["Official jobs site (EURES)", "موقع الوظائف الرسمي (EURES)"]) : t(["Official jobs site", "موقع الوظائف الرسمي"])}</Out>}{visit && <Out to={visit}>{t(["Events and places", "فعاليات وأماكن"])}</Out>}</>}
            </div>
          </section>
        )}
        <p className="mt-7 pt-5 border-t border-gray-200 text-sm text-gray-700 leading-relaxed">{t(["Use only real bookings: a false one can get the visa refused. Rules and fees change, so check the official page before you go.", "استخدم حجوزات حقيقية فقط، فالحجز المزيف قد يؤدي إلى رفض التأشيرة. والقواعد والرسوم تتغير، لذا راجع الصفحة الرسمية قبل الذهاب."])} <Link to="/typing-center-qatar" className={link}>{t(["Typing center", "مركز الطباعة"])}</Link></p>
      </div>
    </article>
  );
};

export const byCode = (code) => countries.find((e) => e.code === code);
export default CountryDetail;
