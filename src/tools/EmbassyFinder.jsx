import { useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { FaTrashAlt } from "react-icons/fa";
import { countries as all, schengen, visaPapers } from "../data/embassies";
import { events, flights, hotels, insurance, isEures, jobSiteOf, schengenInsurers, workAbroad } from "../data/travelLinks";
import { BoardTabs, BoardTop } from "./Board";
import { Flag, Papers, byCode, schengenDays } from "./CountryDetail";
import CountryList from "./CountryList";
import { Out, stepKeys } from "./VisaSteps";
import { longDate } from "./dates";
import { WhatsappButton, plainButton, primaryButton, remember } from "./ui";
import { lang, t } from "../i18n";

const popular = [["India", "الهند"], ["Nepal", "نيبال"], ["Philippines", "الفلبين"], ["Schengen", "شنغن"], ["United Kingdom", "المملكة المتحدة"], ["United States", "الولايات المتحدة"], ["Saudi Arabia", "السعودية"]];
const stages = [["ready", ["Getting ready", "قيد التجهيز"]], ["sent", ["Handed in", "تم التسليم"]], ["yes", ["Visa received", "صدرت التأشيرة"]], ["no", ["Refused", "رُفضت"]]];
const card = "p-5 rounded-lg border border-gray-200 bg-white";
const same = (list) => list.map(([label, url]) => [[label, label], url]);

const LinkCard = ({ title, text, links }) => (
  <li className={`${card} flex flex-col`}>
    <h3 className="text-lg font-bold text-ink">{t(title)}</h3><p className="mt-1 text-gray-700 leading-relaxed">{t(text)}</p>
    <div className="mt-auto pt-4 flex flex-wrap gap-2">{links.map(([label, url]) => <Out key={url} to={url}>{t(label)}</Out>)}</div>
  </li>
);

/** The saved countries with their date, stage and how far the steps are. */
const MyVisas = ({ kept, change, done, open, toList }) => {
  const list = Object.entries(kept).sort(([, a], [, b]) => (a.date || "9999").localeCompare(b.date || "9999"));
  const today = new Date().toLocaleDateString("en-CA"), field = "mt-1 w-full min-h-[44px] px-3 rounded-md border border-gray-300 bg-white text-ink";
  if (!list.length) return (
    <div className={`${card} sm:p-8 max-w-2xl`}>
      <h2 className="text-xl font-bold text-ink">{t(["No visa saved yet", "لا توجد تأشيرة محفوظة بعد"])}</h2>
      <p className="mt-2 text-gray-700 leading-relaxed">{t(["Open a country and press Save. Its steps, travel date and stage are then kept here.", "افتح الدولة واضغط «احفظ»، فتُحفظ هنا خطواتها وتاريخ السفر ومرحلتها."])}</p>
      <button type="button" onClick={toList} className={`${primaryButton} mt-4`}>{t(["Choose a country", "اختر الدولة"])}</button>
    </div>
  );
  return (
    <>
      <h2 className="text-xl sm:text-2xl font-bold text-ink">{t(["My visas", "تأشيراتي"])}</h2>
      <ul className="mt-4 space-y-3">
        {list.map(([code, trip]) => {
          const e = byCode(code), ready = stepKeys.filter((k) => done[code]?.[k]).length, away = trip.date ? Math.round((Date.parse(trip.date) - Date.parse(today)) / 86400000) : null;
          const last = trip.date && schengen.includes(code) && !["sent", "yes", "no"].includes(trip.stage) ? schengenDays(trip.date)[1] : "";
          return e && (
            <li key={code} className={`${card} grid md:grid-cols-[minmax(0,1.5fr)_1fr_1fr_auto] gap-x-5 gap-y-4 md:items-end`}>
              <div className="flex items-start gap-3.5 self-center">
                <Flag code={code} className="w-14 mt-1" />
                <div className="min-w-0">
                  <h3><button type="button" onClick={() => open(code)} className="text-lg font-semibold text-maroon underline underline-offset-4 hover:no-underline text-start">{t(e.names)}</button></h3>
                  <p className="text-sm text-gray-700">{t([`${ready} of ${stepKeys.length} steps done`, `تم ${ready} من ${stepKeys.length} خطوات`])}{away !== null && away >= 0 && t([`, ${away} ${away === 1 ? "day" : "days"} to go`, `، بقي ${away} يوم`])}</p>
                  {last && <p className={`text-sm font-semibold ${last < today ? "text-maroon" : "text-ink"}`}>{last < today ? t(["The last day to apply has passed. Ask the visa centre.", "انتهى آخر موعد للتقديم. اسأل مركز التأشيرات."]) : t([`Apply by ${longDate(last, "en")}`, `قدّم قبل ${longDate(last, "ar")}`])}</p>}
                </div>
              </div>
              <label className="text-sm text-gray-700">{t(["Travel date", "تاريخ السفر"])}<input type="date" value={trip.date || ""} onChange={(x) => change(code, { date: x.target.value })} className={field} /></label>
              <label className="text-sm text-gray-700">{t(["Stage", "المرحلة"])}<select value={trip.stage || "ready"} onChange={(x) => change(code, { stage: x.target.value })} className={field}>{stages.map(([key, name]) => <option key={key} value={key}>{t(name)}</option>)}</select></label>
              <button type="button" aria-label={t([`Remove ${e.names[0]}`, `احذف ${e.names[1]}`])} onClick={() => change(code, null)} className="w-11 h-11 grid place-items-center text-gray-700 hover:text-maroon"><FaTrashAlt size={15} aria-hidden="true" /></button>
            </li>
          );
        })}
      </ul>
      <p className="mt-4 text-sm text-gray-700">{t(["Kept in this browser only.", "محفوظة في هذا المتصفح فقط."])}</p>
    </>
  );
};

const EmbassyFinder = () => {
  const [query, setQuery] = useSearchParams();
  const view = query.get("view") || "list";
  const [find, setFind] = useState(query.get("q") || "");
  const [typing, setTyping] = useState(find);
  const [have, setHave] = useState(() => remember.get("visa-papers", {}));
  const [done, setDone] = useState(() => remember.get("visa-steps", {}));
  const [kept, setKept] = useState(() => remember.get("visa-countries", {}));
  const top = useRef(null);
  const keep = (key, set) => (next) => { set(next); remember.set(key, next); };
  const tick = (key) => keep("visa-papers", setHave)({ ...have, [key]: !have[key] });
  const step = (code, key) => keep("visa-steps", setDone)({ ...done, [code]: { ...done[code], [key]: !done[code]?.[key] } });
  const change = (code, values) => { const next = { ...kept }; if (values) next[code] = { stage: "ready", ...next[code], ...values }; else delete next[code]; keep("visa-countries", setKept)(next); };
  const go = (next, more = {}) => setQuery({ ...(next === "list" ? {} : { view: next }), ...more }, { preventScrollReset: true });
  const toTop = () => setTimeout(() => top.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 30);
  const search = (words) => { setTyping(words); setFind(words); if (view !== "list") go("list", words ? { q: words } : {}); else setQuery((was) => { const next = new URLSearchParams(was); if (words) next.set("q", words); else next.delete("q"); next.delete("country"); return next; }, { replace: true, preventScrollReset: true }); toTop(); };
  const jobs = all.filter((e) => jobSiteOf(e.code) && !isEures(e.code)).sort((a, b) => t(a.names).localeCompare(t(b.names), lang));
  return (
    <>
      <BoardTop title={["Embassies and visas", "السفارات والتأشيرات"]} text={["Find the embassy in Doha and every step of the visa: form, papers, insurance, flight, hotel and appointment. Free.", "اعثر على السفارة في الدوحة وكل خطوات التأشيرة: النموذج والأوراق والتأمين والطيران والفندق والموعد، مجاناً."]} label={["Which country?", "أي دولة؟"]} button={["Find country", "ابحث"]} value={typing} onType={(v) => { setTyping(v); if (view === "list") setFind(v); }} onSearch={search} popular={popular} />
      <BoardTabs topRef={top} label={["Embassies and visas", "السفارات والتأشيرات"]} view={view} onChoose={(key) => go(key, key === "list" && find ? { q: find } : {})} tabs={[["list", ["Countries", "الدول"], all.length], ["papers", ["Visa papers", "أوراق التأشيرة"]], ["trip", ["Insurance, flight, hotel", "التأمين والطيران والفندق"]], ["work", ["Work abroad and events", "العمل في الخارج والفعاليات"]], ["mine", ["My visas", "تأشيراتي"], Object.keys(kept).length]]} />
      <div className="bg-limestone/60">
        <div data-still="" className="max-w-[1440px] mx-auto px-4 sm:px-8 py-6 md:py-8 min-h-[60vh]">
          {view === "list" && <CountryList find={find} setFind={(v) => { setFind(v); setTyping(v); }} kept={kept} save={(code) => change(code, kept[code] ? null : {})} setDate={(code, date) => change(code, { date })} done={done} onDone={step} have={have} tick={tick} />}
          {view === "papers" && (
            <>
              <h2 className="text-xl sm:text-2xl font-bold text-ink">{t(["Tick what you have", "ضع علامة على ما لديك"])}</h2>
              <ul className="mt-4 grid lg:grid-cols-2 gap-4">{visaPapers.map((p) => <li key={p.key} className={card}><div className="flex items-baseline justify-between gap-4"><h3 className="text-lg font-bold text-ink">{t(p.label)}</h3><p className="text-sm font-medium text-gray-700 whitespace-nowrap">{t([`${p.items.filter((i) => have[i[0]]).length} of ${p.items.length} ready`, `جاهز ${p.items.filter((i) => have[i[0]]).length} من ${p.items.length}`])}</p></div><Papers items={p.items} have={have} tick={tick} /></li>)}</ul>
            </>
          )}
          {view === "trip" && (
            <>
              <h2 className="text-xl sm:text-2xl font-bold text-ink">{t(["Book your trip", "احجز رحلتك"])}</h2>
              <ul className="mt-4 grid md:grid-cols-2 xl:grid-cols-3 gap-4">
                <LinkCard title={["Travel insurance", "تأمين السفر"]} text={["Buy it online in Qatar. For a Schengen visa, choose an accepted company.", "اشترِه عبر الإنترنت في قطر. ولتأشيرة شنغن اختر شركة مقبولة."]} links={[...same(insurance), [["Accepted for Schengen", "المقبولة لشنغن"], schengenInsurers]]} />
                <LinkCard title={["Flights", "الطيران"]} text={["Compare prices, or hold a booking for up to 72 hours for a small fee.", "قارن الأسعار أو احتفظ بالحجز حتى 72 ساعة مقابل رسوم بسيطة."]} links={same(flights(""))} />
                <LinkCard title={["Hotels", "الفنادق"]} text={["Choose free cancellation until you have the visa.", "اختر الإلغاء المجاني إلى أن تصدر التأشيرة."]} links={same(hotels(""))} />
              </ul>
              <p className="mt-5 text-gray-700">{t(["Open a country to search flights and hotels for that place.", "افتح دولة للبحث عن رحلات وفنادق إليها."])} <button type="button" onClick={() => { go("list"); toTop(); }} className="font-semibold text-maroon underline underline-offset-4 hover:no-underline">{t(["Choose a country", "اختر الدولة"])}</button></p>
            </>
          )}
          {view === "work" && (
            <>
              <h2 className="text-xl sm:text-2xl font-bold text-ink">{t(["Approved jobs abroad, from your own government", "وظائف معتمدة في الخارج من حكومة بلدك"])}</h2>
              <ul className="mt-4 grid sm:grid-cols-2 xl:grid-cols-3 gap-3">{Object.entries(workAbroad).map(([code, [who, url]]) => <li key={code} className={`${card} !p-4 flex items-center gap-3.5`}><Flag code={code} /><div className="min-w-0 flex-1"><h3 className="font-semibold text-ink">{t(byCode(code).names)}</h3><p className="text-sm text-gray-700"><bdi>{who}</bdi></p></div><Out to={url}>{t(["Open", "افتح"])}</Out></li>)}</ul>
              <h2 className="mt-10 text-xl sm:text-2xl font-bold text-ink">{t(["Official jobs sites by country", "مواقع الوظائف الرسمية حسب الدولة"])}</h2>
              <ul className="mt-4 grid sm:grid-cols-2 xl:grid-cols-4 gap-3">{jobs.map((e) => <li key={e.code} className={`${card} !p-4 flex items-center gap-3.5`}><Flag code={e.code} className="w-10" /><h3 className="flex-1 min-w-0 font-semibold text-ink">{t(e.names)}</h3><Out to={jobSiteOf(e.code)}>{t(["Open", "افتح"])}</Out></li>)}</ul>
              <h2 className="mt-10 text-xl sm:text-2xl font-bold text-ink">{t(["Events", "الفعاليات"])}</h2>
              <ul className="mt-4 grid md:grid-cols-3 gap-4">{events.map(([title, text, url]) => <LinkCard key={url} title={title} text={text} links={[[["Open", "افتح"], url]]} />)}</ul>
              <p className="mt-6 text-gray-800"><strong>{t(["Never pay anyone for a job offer or a visa promise.", "لا تدفع لأحد مقابل عرض عمل أو وعد بتأشيرة."])}</strong> <Link to="/jobs-careers-qatar" className="font-semibold text-maroon underline underline-offset-4 hover:no-underline">{t(["See jobs in Qatar", "شاهد الوظائف في قطر"])}</Link></p>
            </>
          )}
          {view === "mine" && <MyVisas kept={kept} change={change} done={done} open={(code) => { setFind(""); setTyping(""); go("list", { country: code }); toTop(); }} toList={() => { go("list"); toTop(); }} />}
        </div>
      </div>
      <section aria-labelledby="visa-help" className="bg-white">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 py-10 md:py-14 grid lg:grid-cols-2 gap-8 lg:gap-16">
          <div>
            <h2 id="visa-help" className="text-2xl font-bold text-ink">{t(["Need help with the papers?", "هل تحتاج إلى مساعدة في الأوراق؟"])}</h2>
            <p className="mt-2 text-gray-700 leading-relaxed">{t(["Our typing center in Najma fills in the forms with you, takes the visa photo, and translates, copies and writes letters.", "مركز الطباعة لدينا في نجمة يملأ معك النماذج ويلتقط صورة التأشيرة ويترجم وينسخ ويكتب الخطابات."])}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <WhatsappButton text={t(["Hello Ehan Tech, please help me with visa papers. The country: ", "مرحباً إيهان تيك، أرجو مساعدتي في أوراق التأشيرة. الدولة: "])}>{t(["Help me with the papers", "ساعدوني في الأوراق"])}</WhatsappButton>
              <Link to="/passport-photo-maker-qatar" className={plainButton}>{t(["Visa photo, free", "صورة التأشيرة مجاناً"])}</Link>
              <Link to="/letter-maker-qatar" className={plainButton}>{t(["Write a letter, free", "اكتب خطاباً مجاناً"])}</Link>
            </div>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-ink">{t(["Good to know", "معلومات مهمة"])}</h2>
            <p className="mt-2 text-gray-800 leading-relaxed">{t(["Only the embassy or its government decides on a visa. Nobody can promise one.", "قرار التأشيرة للسفارة أو حكومتها وحدها، ولا يمكن لأحد أن يعد بها."])}</p>
            <p className="mt-3 text-sm text-gray-700 leading-relaxed">{t(["This is a general guide: rules, fees and addresses change, so check the official page before you go. Ehan Tech is not connected with any embassy, visa centre, insurer, airline or hotel site. Map positions © OpenStreetMap contributors.", "هذا دليل عام، فالقواعد والرسوم والعناوين تتغير، لذا راجع الصفحة الرسمية قبل الذهاب. إيهان تيك غير مرتبطة بأي سفارة أو مركز تأشيرات أو شركة تأمين أو طيران أو موقع فنادق. مواقع الخريطة © مساهمو OpenStreetMap."])}</p>
          </div>
        </div>
      </section>
    </>
  );
};

export default EmbassyFinder;
