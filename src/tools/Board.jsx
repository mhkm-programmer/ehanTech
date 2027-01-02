import { useEffect, useRef, useState } from "react";
import { FaSearch } from "react-icons/fa";
import { t } from "../i18n";

// The parts that the jobs page and the visa page share: the top with the search, the line of tabs,
// the filters with numbers, and the sheet that covers the screen of a phone.

export const isWide = () => window.matchMedia("(min-width: 1024px)").matches;

/** The dark top of the page with one large search. `popular` are words people can press. */
export const BoardTop = ({ title, text, label, button, value, onType, onSearch, popular }) => (
  <section className="bg-maroon-deep text-white">
    <div className="max-w-[1440px] mx-auto px-5 sm:px-8 pt-8 pb-7 md:pt-11 md:pb-9">
      <h1 className="text-3xl sm:text-5xl font-bold tracking-tight">{t(title)}</h1>
      <p className="mt-3 text-lg text-white/90 max-w-2xl leading-relaxed">{t(text)}</p>
      <form role="search" onSubmit={(e) => { e.preventDefault(); onSearch(value.trim()); }} className="mt-6 max-w-3xl flex flex-col sm:flex-row gap-2.5">
        <label className="relative flex-1"><span className="sr-only">{t(label)}</span><FaSearch size={15} aria-hidden="true" className="absolute start-4 top-1/2 -translate-y-1/2 text-maroon" />
          <input type="search" dir="auto" value={value} maxLength={60} onChange={(e) => onType(e.target.value)} placeholder={t(label)} className="w-full min-h-[54px] ps-11 pe-4 rounded-md bg-white text-ink text-[17px] placeholder:text-gray-600 focus:outline-none focus:ring-4 focus:ring-white/40" /></label>
        <button className="min-h-[54px] px-8 rounded-md bg-maroon border border-white/40 text-white font-semibold text-[17px] hover:bg-maroon-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">{t(button)}</button>
      </form>
      <div className="mt-4 flex items-center gap-2 overflow-x-auto no-scrollbar text-[15px]"><span className="shrink-0 text-white/80">{t(["Often searched:", "الأكثر بحثاً:"])}</span>{popular.map((w) => <button key={w[0]} type="button" onClick={() => onSearch(t(w))} className="shrink-0 min-h-[40px] px-2 font-semibold underline underline-offset-4 decoration-white/50 hover:decoration-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white">{t(w)}</button>)}</div>
    </div>
  </section>
);

/** The line of tabs: [key, label, number]. The chosen one stays in sight on a phone. */
export const BoardTabs = ({ label, tabs, view, onChoose, topRef }) => {
  const row = useRef(null);
  useEffect(() => { const box = row.current, tab = box?.querySelector("[aria-current]"); if (tab) box.scrollLeft += tab.getBoundingClientRect().left - box.getBoundingClientRect().left - (box.clientWidth - tab.clientWidth) / 2; }, [view]);
  return (
    <nav ref={topRef} aria-label={t(label)} className="bg-white border-b border-gray-200 scroll-mt-16 lg:scroll-mt-[72px]">
      <div ref={row} className="max-w-[1440px] mx-auto px-3 sm:px-6 flex overflow-x-auto no-scrollbar">{tabs.map(([key, name, n]) => <button key={key} type="button" aria-current={view === key ? "page" : undefined} onClick={() => onChoose(key)} className={`shrink-0 min-h-[54px] px-3.5 inline-flex items-center gap-2 border-b-[3px] font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-maroon ${view === key ? "border-maroon text-maroon" : "border-transparent text-gray-800 hover:text-maroon"}`}>{t(name)}{n > 0 && <span className={`px-2 py-0.5 rounded-full text-xs ${view === key ? "bg-maroon text-white" : "bg-gray-200 text-gray-800"}`}>{n}</span>}</button>)}</div>
    </nav>
  );
};

/** One group of ticks in the filters: [key, name, how many it would show]. */
export const Ticks = ({ title, options, chosen, onChange, most = 8 }) => {
  const [all, setAll] = useState(false);
  const shown = options.filter(([key], i) => all || i < most || chosen.includes(key));
  return (
    <fieldset className="py-5 border-t border-gray-200 first:border-t-0 first:pt-0">
      <legend className="float-start w-full font-bold text-ink">{t(title)}</legend>
      <div className="clear-both pt-2">
        {shown.map(([key, name, n]) => (
          <label key={key} className="min-h-[38px] py-1 flex items-center gap-3 cursor-pointer text-[15px] text-gray-800 hover:text-maroon">
            <input type="checkbox" checked={chosen.includes(key)} onChange={() => onChange(chosen.includes(key) ? chosen.filter((k) => k !== key) : [...chosen, key])} className="w-[18px] h-[18px] shrink-0 accent-maroon" />
            <span className="flex-1 leading-snug">{name}</span><span className="text-sm text-gray-600">{n}</span>
          </label>
        ))}
        {options.length > most && <button type="button" onClick={() => setAll(!all)} className="min-h-[40px] font-semibold text-sm text-maroon underline underline-offset-4 hover:no-underline">{all ? t(["Show fewer", "عرض أقل"]) : t([`Show all ${options.length}`, `عرض الكل (${options.length})`])}</button>}
      </div>
    </fieldset>
  );
};

/** While `open`, the page behind stands still, `heading` has the focus and Escape closes. */
export const useSheet = (open, heading, close) => {
  const shut = useRef(close);
  shut.current = close;
  useEffect(() => {
    if (!open) return undefined;
    const before = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    heading.current?.focus({ preventScroll: true });
    const onKey = (e) => e.key === "Escape" && shut.current();
    document.addEventListener("keydown", onKey);
    return () => { document.documentElement.style.overflow = before; document.removeEventListener("keydown", onKey); };
  }, [open, heading]);
};
