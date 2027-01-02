import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { FaArrowRight, FaFilePdf, FaTimes, FaWhatsapp } from "react-icons/fa";
import PageTitle from "../reusable/PageTitle";
import LinkPicture from "../reusable/LinkPicture";
import ContactCta from "../reusable/ContactCta";
import DesignTile from "./DesignTile";
import DesignsHero from "./DesignsHero";
import { designGroups, designs } from "../../data/designs";
import { toolAt } from "../../data/trail";
import { site } from "../../data/site";
import { remember } from "../../tools/ui";
import { isArabic, lang, pathIn, t } from "../../i18n";

const plain = (s) => s.toLowerCase().replace(/[\u064B-\u0652]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");
const PAGE = 24, MOST = 20;
const byKey = new Map(designs.map((d) => [d.key, d]));
// "All" begins with one of each kind, so that the first screen shows how much there is.
const mixed = (() => {
  const lists = designGroups.map(([key]) => designs.filter((d) => d.group === key));
  return Array.from({ length: Math.max(...lists.map((l) => l.length)) }, (_, i) => lists.map((l) => l[i])).flat().filter(Boolean);
})();
const countOf = (key) => designs.filter((d) => d.group === key).length;
const steps = [
  [["Choose", "اختر"], ["Open a ready design, or start from empty.", "افتح تصميماً جاهزاً أو ابدأ من الصفر."]],
  [["Change", "عدّل"], ["Your size, colour, doors, shelves and rows.", "مقاسك ولونك والأبواب والرفوف والصفوف."]],
  [["Get the price", "اعرف السعر"], ["Send it on WhatsApp. We answer with a written quote.", "أرسله عبر واتساب ونرد بعرض سعر مكتوب."]],
  [["We make it", "ننفّذه"], ["We measure at your place before we start.", "نأخذ المقاسات في موقعك قبل البدء."]],
];
const makers = [
  ["/3d-model-maker-qatar", ["Furniture and products", "الأثاث والمنتجات"]], ["/home-design-3d-qatar", ["Rooms, flats and villas", "الغرف والشقق والفلل"]], ["/redesign-photo-qatar", ["A photo of your room", "صورة غرفتك"]],
  ["/design-your-product-qatar", ["Cabinets, doors, curtains", "الخزائن والأبواب والستائر"]], ["/floor-plan-drawing-qatar", ["A drawing with sizes", "رسم بالمقاسات"]],
];

/** Every ready 3D design, with the tools to change it and one request for several. */
const DesignsPage = () => {
  const [query, setQuery] = useSearchParams();
  const wanted = query.get("group");
  const group = designGroups.some(([key]) => key === wanted) ? wanted : "";
  const [search, setSearch] = useState("");
  const [many, setMany] = useState(PAGE);
  const [picks, setPicks] = useState(() => remember.get("design-picks", []).filter((k) => byKey.has(k)));
  const list = useRef(null);
  const words = plain(search.trim());
  const found = useMemo(() => {
    const from = words ? designs : group ? designs.filter((d) => d.group === group) : mixed;
    return words ? from.filter((d) => words.split(/\s+/).every((w) => d.name.some((n) => plain(n).includes(w)))) : from;
  }, [words, group]);
  const toList = (calm) => list.current?.scrollIntoView({ block: "start", behavior: calm ? "auto" : "smooth" });
  const choose = (key) => { setSearch(""); setMany(PAGE); setQuery(key ? { group: key } : {}, { replace: true, preventScrollReset: true }); };
  // A link from the menu to a group brings the visitor to it.
  useEffect(() => { if (group) toList(true); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const pick = (key) => setPicks((was) => { const next = was.includes(key) ? was.filter((k) => k !== key) : [...was, key].slice(-MOST); remember.set("design-picks", next); return next; });
  const clear = () => { setPicks([]); remember.set("design-picks", []); };
  const title = words ? [`“${search.trim()}”`, `«${search.trim()}»`] : group ? designGroups.find(([key]) => key === group)[1] : ["All designs", "كل التصاميم"];
  const request = `${t(["Hello Ehan Tech, please send me a price for these designs:", "مرحباً إيهان تيك، أرجو إرسال سعر هذه التصاميم:"])}\n${picks.map((k, i) => `${i + 1}. ${t(byKey.get(k).name)}\n${site.url}${pathIn(lang, byKey.get(k).path)}`).join("\n")}`;
  const row = (on) => `w-full min-h-[44px] px-3 flex items-center justify-between gap-3 rounded-md text-start font-medium ${on ? "bg-maroon text-white" : "text-ink hover:bg-limestone hover:text-maroon"}`;
  const chip = (on) => `shrink-0 min-h-[44px] px-4 rounded-full border text-sm font-semibold ${on ? "bg-maroon border-maroon text-white" : "bg-white border-gray-300 text-gray-800"}`;
  const all = !group && !words;
  return (
    <>
      <PageTitle />
      <DesignsHero search={search} onSearch={(v) => { setSearch(v); setMany(PAGE); }} onFind={() => toList()} />

      <section aria-label={t(["How it works", "كيف تتم"])} className="bg-white border-b border-gray-200">
        <ol className="max-w-7xl mx-auto px-5 sm:px-8 py-7 md:py-9 grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-6">
          {steps.map(([name, text], i) => (
            <li key={name[0]} className="flex gap-3">
              <span aria-hidden="true" className="w-9 h-9 shrink-0 rounded-full bg-maroon text-white grid place-items-center font-bold">{i + 1}</span>
              <div><p className="font-bold text-ink leading-9">{t(name)}</p><p className="text-gray-700 text-[15px] leading-snug">{t(text)}</p></div>
            </li>
          ))}
        </ol>
      </section>

      <section id="design-list" ref={list} aria-labelledby="list-heading" className="scroll-mt-16 lg:scroll-mt-20 py-10 md:py-14">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:grid lg:grid-cols-[250px_minmax(0,1fr)] gap-10">
          <nav aria-label={t(["Kinds of design", "أنواع التصاميم"])} className="hidden lg:block self-start sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto">
            <ul className="space-y-0.5">
              <li><button type="button" aria-pressed={all} onClick={() => { choose(""); toList(); }} className={row(all)}>{t(["All designs", "كل التصاميم"])} <span className="text-sm opacity-75">{designs.length}</span></button></li>
              {designGroups.map(([key, name]) => <li key={key}><button type="button" aria-pressed={group === key && !words} onClick={() => { choose(key); toList(); }} className={row(group === key && !words)}>{t(name)} <span className="text-sm opacity-75">{countOf(key)}</span></button></li>)}
            </ul>
          </nav>
          <div className="min-w-0">
            <div className="lg:hidden -mx-5 px-5 mb-5 flex gap-2 overflow-x-auto no-scrollbar pb-1">
              <button type="button" aria-pressed={all} onClick={() => choose("")} className={chip(all)}>{t(["All", "الكل"])}</button>
              {designGroups.map(([key, name]) => <button key={key} type="button" aria-pressed={group === key && !words} onClick={() => choose(key)} className={chip(group === key && !words)}>{t(name)}</button>)}
            </div>
            <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
              <h2 id="list-heading" className="text-2xl sm:text-3xl font-bold text-ink tracking-tight">{t(title)}</h2>
              <p role="status" className="text-gray-700">{t([`${found.length} designs`, `عدد التصاميم: ${found.length}`])}{words && <button type="button" onClick={() => setSearch("")} className="ms-3 min-h-[44px] font-semibold text-maroon underline underline-offset-4">{t(["Clear the search", "امسح البحث"])}</button>}</p>
            </div>
            {found.length > 0 ? (
              <ul className="mt-5 grid grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-5" data-still="">{found.slice(0, many).map((d) => <li key={d.key}><DesignTile design={d} picked={picks.includes(d.key)} onPick={pick} /></li>)}</ul>
            ) : (
              <p className="mt-6 text-lg text-gray-800">{t(["Nothing matches. Try a shorter word, or tell us what you need and we will draw it.", "لا توجد نتائج. جرّب كلمة أقصر أو أخبرنا بما تحتاجه لنرسمه لك."])}</p>
            )}
            {found.length > many && (
              <div className="mt-8 text-center">
                <button type="button" onClick={() => setMany(many + PAGE)} className="min-h-[50px] px-8 rounded-md border-2 border-maroon text-maroon font-semibold hover:bg-maroon hover:text-white">{t(["Show more designs", "عرض تصاميم أخرى"])}</button>
                <p className="mt-2 text-sm text-gray-600">{t([`${Math.min(many, found.length)} of ${found.length}`, `${Math.min(many, found.length)} من ${found.length}`])}</p>
              </div>
            )}
          </div>
        </div>
      </section>

      <section aria-labelledby="own-heading" className="bg-limestone py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <h2 id="own-heading" className="text-2xl sm:text-3xl font-bold text-ink tracking-tight">{t(["Not in the list? Design it yourself", "ليس في القائمة؟ صمّمه بنفسك"])}</h2>
          <p className="mt-2 text-lg text-gray-700">{t(["Free, in your browser, without sign-up. What would you like to begin with?", "مجاناً في متصفحك ودون تسجيل. بماذا تود أن تبدأ؟"])}</p>
          <ul className="mt-6 divide-y divide-gray-300 border-y border-gray-300">
            {makers.map(([to, name]) => (
              <li key={to}><Link to={to} className="group py-4 flex items-center gap-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-maroon">
                <LinkPicture to={to} size={52} className="rounded-md" />
                <span className="flex-1 min-w-0 lg:grid lg:grid-cols-[280px_1fr] lg:gap-6 lg:items-center"><span className="block text-lg font-semibold text-ink group-hover:text-maroon">{t(name)}</span><span className="block text-gray-700 text-[15px] leading-snug">{t(toolAt(to).description)}</span></span>
                <FaArrowRight size={14} aria-hidden="true" className="shrink-0 text-maroon transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
              </Link></li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="firms-heading" className="py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7">
            <h2 id="firms-heading" className="text-2xl sm:text-3xl font-bold text-ink tracking-tight">{t(["For companies, contractors and consultants", "للشركات والمقاولين والاستشاريين"])}</h2>
            <p className="mt-3 text-lg text-gray-700 leading-relaxed max-w-2xl">{t(["Send your drawings, quantities or a list of designs. You get one written quote with each item, its size and material, and the time to make it.", "أرسل مخططاتك أو الكميات أو قائمة بالتصاميم، وتحصل على عرض سعر مكتوب يوضح كل بند ومقاسه ومادته ومدة التنفيذ."])}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(t(["Hello Ehan Tech, we are a company and need a quote. Our drawings and quantities: ", "مرحباً إيهان تيك، نحن شركة ونحتاج إلى عرض سعر. المخططات والكميات: "]))}`} target="_blank" rel="noopener noreferrer" className="min-h-[50px] px-5 inline-flex items-center gap-2.5 rounded-md bg-maroon text-white font-semibold hover:bg-maroon-deep"><FaWhatsapp size={18} aria-hidden="true" /> {t(["Send drawings", "أرسل المخططات"])}</a>
              <Link to="/get-quotation-qatar" className="min-h-[50px] px-5 inline-flex items-center rounded-md border border-gray-300 font-semibold text-ink hover:border-maroon hover:text-maroon">{t(["Ask for a quotation", "اطلب عرض سعر"])}</Link>
              <Link to="/portfolio" className="min-h-[50px] px-5 inline-flex items-center rounded-md border border-gray-300 font-semibold text-ink hover:border-maroon hover:text-maroon">{t(["Our kinds of work", "مجالات عملنا"])}</Link>
            </div>
          </div>
          <a href={`/downloads/ehan-tech-design-book${isArabic ? "-ar" : ""}.pdf`} target="_blank" rel="noopener noreferrer" className="group lg:col-span-5 p-5 sm:p-6 flex items-center gap-5 rounded-lg border border-gray-200 hover:border-maroon focus-visible:outline focus-visible:outline-2 focus-visible:outline-maroon">
            <img src={byKey.get("home-villa").picture} alt="" width="800" height="600" loading="lazy" className="w-28 sm:w-36 h-auto rounded bg-limestone" />
            <span><span className="flex items-center gap-2 text-xl font-bold text-ink group-hover:text-maroon"><FaFilePdf size={18} aria-hidden="true" className="text-maroon" /> {t(["Design Book", "كتاب التصاميم"])}</span><span className="block mt-1 text-gray-700">{t(["All designs in one PDF, to read or send on.", "كل التصاميم في ملف PDF للقراءة أو الإرسال."])}</span></span>
          </a>
        </div>
      </section>
      <ContactCta />

      {picks.length > 0 && (
        <div role="region" aria-label={t(["Chosen designs", "التصاميم المختارة"])} className="fixed inset-x-0 bottom-16 md:bottom-0 z-40 bg-white border-t border-gray-300 shadow-[0_-8px_24px_rgba(0,0,0,0.12)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-8 md:pe-[230px] py-2.5 flex items-center gap-3 sm:gap-5">
            <div className="hidden sm:flex gap-1.5 min-w-0 overflow-hidden">{picks.slice(-6).map((k) => <img key={k} src={byKey.get(k).picture} alt="" width="64" height="48" className="w-14 h-auto rounded border border-gray-200" />)}</div>
            <p role="status" className="font-semibold text-ink me-auto whitespace-nowrap">{t([`${picks.length} chosen`, `المختارة: ${picks.length}`])}</p>
            <a href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(request)}`} target="_blank" rel="noopener noreferrer" className="min-h-[46px] px-4 sm:px-5 inline-flex items-center gap-2 rounded-md bg-[#157A3C] text-white font-semibold hover:bg-[#11642F]"><FaWhatsapp size={18} aria-hidden="true" /> {t(["One price for all", "سعر واحد للكل"])}</a>
            <button type="button" onClick={clear} aria-label={t(["Remove the chosen designs", "إزالة التصاميم المختارة"])} className="w-11 h-11 grid place-items-center text-gray-600 hover:text-maroon"><FaTimes size={16} aria-hidden="true" /></button>
          </div>
        </div>
      )}
    </>
  );
};

export default DesignsPage;
