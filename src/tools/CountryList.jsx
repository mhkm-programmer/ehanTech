import { useDeferredValue, useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { FaBookmark, FaFilter, FaRegBookmark, FaTimes } from "react-icons/fa";
import { countries as all, otherNames, regionOf, regions, schengen } from "../data/embassies";
import { jobSiteOf } from "../data/travelLinks";
import { Ticks, isWide, useSheet } from "./Board";
import CountryDetail, { Flag, byCode, wayOf, ways } from "./CountryDetail";
import { stepKeys } from "./VisaSteps";
import { plainButton, primaryButton } from "./ui";
import { lang, t } from "../i18n";

const PAGE = 24;
const first = ["IN", "NP", "BD", "PK", "LK", "PH", "EG", "ID", "KE", "ET", "SD", "JO", "GB", "US", "SA", "AE", "TR", "FR", "DE", "CA"]; // asked for most in Qatar
const named = [...all].sort((a, b) => t(a.names).localeCompare(t(b.names), lang));
const asked = [...first.map(byCode), ...named.filter((e) => !first.includes(e.code))];
const plain = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f\u064B-\u0655]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه");
const words = new Map(all.map((e) => [e.code, plain(`${e.names.join(" ")} ${otherNames.filter(([, codes]) => codes.includes(e.code)).map(([w]) => w).join(" ")}`)]));
const extras = [["schengen", ["Schengen visa", "تأشيرة شنغن"], (e) => schengen.includes(e.code)], ["embassy", ["Embassy in Doha", "سفارة في الدوحة"], (e) => !e.away], ["jobs", ["Official jobs site", "موقع وظائف رسمي"], (e) => Boolean(jobSiteOf(e.code))]];

/** How well a country fits the typed word: a whole other name ("uk"), then the start of its own name. */
const fits = (e, typed) => (words.get(e.code).split(" ").includes(typed) ? 2 : e.names.some((n) => plain(n).startsWith(typed)) ? 1 : 0);

/** All countries: filters, the list, and the chosen country beside it. `kept` holds the saved trips by country code. */
const CountryList = ({ find, setFind, kept, save, setDate, done, onDone, have, tick }) => {
  const [query, setQuery] = useSearchParams();
  const many2 = (key) => (query.get(key) || "").split("|").filter(Boolean);
  const where = many2("region"), how = many2("way"), also = many2("with"), sort = query.get("sort") === "name" ? "name" : "";
  const [many, setMany] = useState(PAGE);
  const [filters, setFilters] = useState(false); // phones: the filters are open
  const [sheet, setSheet] = useState(false); // phones: the country covers the screen
  const [look, setLook] = useState((query.get("country") || "").toUpperCase());
  const heading = useRef(null), last = useRef(null), panel = useRef(null);
  const set = (key, value) => { setMany(PAGE); setQuery((was) => { const next = new URLSearchParams(was); const v = Array.isArray(value) ? value.join("|") : value; if (v) next.set(key, v); else next.delete(key); next.delete("country"); return next; }, { replace: true, preventScrollReset: true }); };
  const typed = plain(useDeferredValue(find.trim()));
  const searched = (sort ? named : asked).filter((e) => typed.split(/\s+/).every((w) => words.get(e.code).includes(w)));
  // Each group of filters counts with the other groups on, but not with itself.
  const passes = (e, skip) => (skip === "region" || !where.length || where.includes(regionOf(e.code))) && (skip === "way" || !how.length || how.includes(wayOf(e))) && extras.every(([key, , has]) => !also.includes(key) || has(e));
  const count = (skip, test) => searched.filter((e) => passes(e, skip) && test(e)).length;
  const shown = searched.filter((e) => passes(e)).sort((a, b) => (typed ? fits(b, typed) - fits(a, typed) : 0));
  const e = byCode(look) || shown[0];
  const active = where.length + how.length + also.length;

  const open = (next, from) => { last.current = from; setLook(next.code); setQuery((was) => { const q = new URLSearchParams(was); q.set("country", next.code); return q; }, { replace: true, preventScrollReset: true }); panel.current?.scrollTo(0, 0); if (!isWide()) setSheet(true); };
  const close = () => { setSheet(false); last.current?.focus({ preventScroll: true }); };
  // A shared link to one country opens it on a phone too.
  const linked = useRef(Boolean(byCode(look)));
  useEffect(() => { if (linked.current) { linked.current = false; if (!isWide()) setSheet(true); } }, []);
  useSheet(sheet, heading, close);
  // Another search or filter shows its own first country.
  const key = `${typed}|${query.get("region")}|${query.get("way")}|${query.get("with")}`, before = useRef(key);
  useEffect(() => { if (before.current !== key) { before.current = key; setLook(""); } }, [key]);

  const reset = () => { setFind(""); setMany(PAGE); setQuery({}, { replace: true, preventScrollReset: true }); };
  const detail = (more) => e && <CountryDetail e={e} trip={kept[e.code]} save={save} setDate={setDate} done={done[e.code] || {}} onDone={(step) => onDone(e.code, step)} have={have} tick={tick} {...more} />;
  const chips = [...where.map((k) => [t(regions.find((r) => r.key === k)?.label || [k, k]), () => set("region", where.filter((x) => x !== k))]), ...how.map((k) => [t(ways[k] || [k, k]), () => set("way", how.filter((x) => x !== k))]), ...also.map((k) => [t(extras.find(([x]) => x === k)?.[1] || [k, k]), () => set("with", also.filter((x) => x !== k))])];
  return (
    <div data-countries="">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <h2 className="text-xl sm:text-2xl font-bold text-ink" aria-live="polite">{t([`${shown.length} ${shown.length === 1 ? "country" : "countries"}`, `عدد الدول: ${shown.length}`])}{find.trim() && <span className="font-medium text-gray-700"> {t([`for “${find.trim()}”`, `عن «${find.trim()}»`])}</span>}</h2>
        <p className="text-sm text-gray-700">{t(["Checked in January 2027", "روجعت في يناير 2027"])}</p>
        <div className="ms-auto flex items-center gap-2">
          <button type="button" aria-expanded={filters} onClick={() => setFilters(!filters)} className={`${plainButton} xl:hidden`}><FaFilter size={12} aria-hidden="true" /> {t(["Filters", "التصفية"])}{active > 0 && ` (${active})`}</button>
          <label className="flex items-center gap-2 text-sm text-gray-700"><span className="sr-only sm:not-sr-only">{t(["Sort", "الترتيب"])}</span><select value={sort} onChange={(x) => set("sort", x.target.value)} className="min-h-[44px] px-2.5 rounded-md border border-gray-300 bg-white text-ink"><option value="">{t(["Common first", "الأكثر طلباً أولاً"])}</option><option value="name">{t(["Name", "الاسم"])}</option></select></label>
        </div>
      </div>
      {(active > 0 || find.trim()) && (
        <ul aria-label={t(["Chosen filters", "التصفية المختارة"])} className="mt-3 flex flex-wrap items-center gap-2">
          {chips.map(([name, off]) => <li key={name}><button type="button" onClick={off} className="min-h-[38px] ps-3 pe-2.5 inline-flex items-center gap-2 rounded-full bg-maroon/10 text-maroon text-sm font-semibold hover:bg-maroon hover:text-white">{name} <FaTimes size={10} aria-hidden="true" /><span className="sr-only">{t(["Remove", "إزالة"])}</span></button></li>)}
          <li><button type="button" onClick={reset} className="min-h-[38px] px-2 text-sm font-semibold text-gray-800 underline underline-offset-4 hover:no-underline">{t(["Clear all", "مسح الكل"])}</button></li>
        </ul>
      )}
      <div className="mt-4 grid xl:grid-cols-[250px_minmax(0,1fr)] gap-6">
        <aside aria-label={t(["Filters", "التصفية"])} className={`${filters ? "block" : "hidden"} xl:block self-start rounded-lg border border-gray-200 bg-white p-5`}>
          <Ticks title={["How to apply", "طريقة التقديم"]} chosen={how} onChange={(v) => set("way", v)} options={Object.entries(ways).map(([k, name]) => [k, t(name), count("way", (x) => wayOf(x) === k)])} />
          <Ticks title={["Part of the world", "المنطقة"]} chosen={where} onChange={(v) => set("region", v)} options={regions.map((r) => [r.key, t(r.label), count("region", (x) => regionOf(x.code) === r.key)])} />
          <Ticks title={["Only with", "فقط مع"]} chosen={also} onChange={(v) => set("with", v)} options={extras.map(([k, name, has]) => [k, t(name), count("", has)])} />
          <button type="button" onClick={() => setFilters(false)} className={`${primaryButton} xl:hidden mt-2 w-full`}>{t([`Show ${shown.length} countries`, `عرض الدول (${shown.length})`])}</button>
        </aside>
        {shown.length ? (
          <div className="min-w-0 grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-5 items-start">
            <div className="min-w-0">
              <ul className="space-y-2.5">
                {shown.slice(0, many).map((c) => {
                  const on = e.code === c.code, saved = Boolean(kept[c.code]), ready = stepKeys.filter((k) => done[c.code]?.[k]).length;
                  return (
                    <li key={c.code} className={`relative rounded-lg border bg-white transition-colors ${on ? "border-gray-200 lg:border-maroon lg:bg-maroon/[0.04] lg:ring-1 lg:ring-maroon" : "border-gray-200 hover:border-maroon"}`}>
                      <button type="button" aria-current={on ? "true" : undefined} onClick={(x) => open(c, x.currentTarget)} className="w-full p-4 pe-14 flex items-start gap-3.5 text-start rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-maroon">
                        <Flag code={c.code} className="w-12 mt-1" />
                        <span className="min-w-0 flex-1">
                          <span className="block font-semibold text-[17px] leading-snug text-ink">{t(c.names)}</span>
                          <span className="block mt-0.5 text-[15px] text-gray-800">{t(ways[wayOf(c)])}</span>
                          <span className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-gray-600">
                            <span>{c.away ? t(["No embassy in Doha", "لا توجد سفارة في الدوحة"]) : t(["Embassy in Doha", "سفارة في الدوحة"])}</span>
                            {schengen.includes(c.code) && <span className="px-1.5 py-0.5 rounded bg-maroon/10 text-maroon text-xs font-semibold">{t(["Schengen", "شنغن"])}</span>}
                            {ready > 0 && <span className="font-semibold text-[#157A3C]">{t([`${ready} of ${stepKeys.length} steps done`, `تم ${ready} من ${stepKeys.length}`])}</span>}
                          </span>
                        </span>
                      </button>
                      <button type="button" aria-pressed={saved} aria-label={t([`Save ${c.names[0]}`, `احفظ ${c.names[1]}`])} onClick={() => save(c.code)} className="absolute top-2 end-2 w-11 h-11 grid place-items-center text-maroon focus-visible:outline focus-visible:outline-2 focus-visible:outline-maroon">{saved ? <FaBookmark size={16} aria-hidden="true" /> : <FaRegBookmark size={16} aria-hidden="true" />}</button>
                    </li>
                  );
                })}
              </ul>
              {shown.length > many && <button type="button" onClick={() => setMany(many + PAGE * 2)} className={`${plainButton} mt-4 w-full`}>{t([`Show more countries (${shown.length - many} left)`, `عرض دول أخرى (بقي ${shown.length - many})`])}</button>}
            </div>
            <div ref={panel} className="hidden lg:block lg:sticky lg:top-[88px] lg:max-h-[calc(100vh-104px)] overflow-y-auto rounded-lg border border-gray-200 bg-white">{!sheet && detail()}</div>
          </div>
        ) : (
          <div className="rounded-lg border border-gray-200 bg-white p-6 sm:p-8 self-start">
            <h3 className="text-xl font-bold text-ink">{t(["No country matches", "لا توجد دولة مطابقة"])}</h3>
            <p className="mt-2 text-gray-700 max-w-xl leading-relaxed">{t(["Check the spelling or use fewer filters. If the country has no embassy in Doha, its embassy in Riyadh, Kuwait or Abu Dhabi often covers Qatar.", "تحقق من الكتابة أو خفف التصفية. وإن لم تكن للدولة سفارة في الدوحة، فغالباً تغطي قطر سفارتها في الرياض أو الكويت أو أبوظبي."])}</p>
            <button type="button" onClick={reset} className={`${primaryButton} mt-4`}>{t(["Show all countries", "عرض كل الدول"])}</button>
          </div>
        )}
      </div>
      {sheet && e && <div role="dialog" aria-modal="true" aria-labelledby="country-title" className="lg:hidden fixed inset-0 z-[950] overflow-y-auto overscroll-contain bg-white">{detail({ onClose: close, headingRef: heading })}</div>}
    </div>
  );
};

export default CountryList;
