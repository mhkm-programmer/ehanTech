import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaSearch } from "react-icons/fa";
import { popular } from "../../data/navigation";
import { searchLinks } from "../../data/products";
import { everyday } from "../../data/searchWords";
import LinkPicture from "../reusable/LinkPicture";
import { t } from "../../i18n";

// Both languages are searched, whichever one the page is in.
const wordsOf = (text) => (Array.isArray(text) ? text.join(" ") : `${text} ${t(text)}`);
const plain = (text) => text.toLowerCase().replace(/[\u064B-\u0652]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");
// "the" in Arabic and the English plural are left off, so either form is found.
const stem = (word) => (word.length > 4 ? word.replace(/^ال/, "") : word).replace(/([a-z]{3})s$/, "$1");

/** Finds services, products, tools and pages. Works with the arrow keys and with screen readers. */
const SiteSearch = ({ onNavigate, focus = false }) => {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(-1);
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const box = useRef(null);
  const input = useRef(null);
  const id = useId();
  useEffect(() => { if (focus) input.current?.focus(); }, [focus]);

  const index = useMemo(() => searchLinks.map((l) => ({ l, name: plain(wordsOf(l.label)), all: plain([wordsOf(l.label), wordsOf(l.group), l.words || "", ...everyday.filter(([, to]) => to.test(l.to.replace(/^\/(?:make|shop)\/(.+)-qatar$/, "?item=$1"))).map(([words]) => words)].join(" ")) })), []);
  const typed = plain(query.trim());
  const results = useMemo(() => {
    if (!typed) return popular;
    const words = typed.split(/\s+/).map(stem);
    return index
      .filter(({ all }) => words.every((w) => all.includes(w)))
      // Names that start with the words come first, then names that hold them, then groups.
      .map((x) => ({ ...x, rank: x.name.startsWith(typed) ? 0 : words.every((w) => x.name.includes(w)) ? 1 : 2 }))
      .sort((a, b) => a.rank - b.rank)
      .slice(0, 10)
      .map(({ l }) => l);
  }, [typed, index]);

  useEffect(() => {
    const away = (e) => { if (!box.current?.contains(e.target)) setOpen(false); };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, []);
  useEffect(() => { if (active >= 0) document.getElementById(`${id}-${active}`)?.scrollIntoView({ block: "nearest" }); }, [active, id]);

  const go = (link) => {
    if (!link) return;
    navigate(link.to);
    if (!link.to.includes("#")) window.scrollTo(0, 0);
    setQuery("");
    setOpen(false);
    onNavigate?.();
  };
  const first = () => go(results[active] || (typed && results[0]));
  const onKeyDown = (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setOpen(true); setActive((a) => Math.min(a + 1, results.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
    else if (e.key === "Enter") { e.preventDefault(); first(); }
    else if (e.key === "Escape" && open) { e.stopPropagation(); setOpen(false); }
  };

  return (
    <div ref={box} className="relative text-start" onBlur={(e) => { if (!box.current?.contains(e.relatedTarget)) setOpen(false); }}>
      <label htmlFor={`${id}-input`} className="sr-only">{t(["Search services and products", "ابحث عن خدمة أو منتج"])}</label>
      <input
        id={`${id}-input`}
        ref={input}
        type="search"
        role="combobox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-autocomplete="list"
        aria-activedescendant={open && active >= 0 ? `${id}-${active}` : undefined}
        value={query}
        autoComplete="off"
        onChange={(e) => { setQuery(e.target.value); setActive(-1); setOpen(true); }}
        onFocus={() => setOpen(true)}
        onClick={() => setOpen(true)}
        onKeyDown={onKeyDown}
        placeholder={t(["Sofa, mug, AC repair…", "كنبة، كوب، صيانة مكيف…"])}
        className="w-full ps-4 pe-14 min-h-[48px] text-base text-gray-800 bg-white border border-gray-300 rounded-md focus:outline-none focus:border-maroon focus:ring-2 focus:ring-maroon/20"
      />
      <button type="button" aria-label={t(["Search", "بحث"])} onClick={first} className="absolute end-1 top-1 bottom-1 w-11 bg-maroon hover:bg-maroon-dark rounded text-white flex items-center justify-center">
        <FaSearch size={14} aria-hidden="true" />
      </button>
      <p role="status" className="sr-only">{open && typed ? t([`${results.length} results`, `عدد النتائج: ${results.length}`]) : ""}</p>
      {open && (
        <div className="absolute inset-x-0 top-full mt-2 bg-white rounded-md shadow-2xl border border-gray-200 z-[70] max-h-[min(26rem,60dvh)] overflow-y-auto">
          {!typed && <p className="px-4 pt-3 pb-1 text-sm font-semibold text-gray-600">{t(["Often looked for", "الأكثر طلباً"])}</p>}
          <ul id={`${id}-list`} role="listbox" aria-label={t(["Results", "النتائج"])}>
            {results.map((l, i) => (
              <li
                key={l.to}
                id={`${id}-${i}`}
                role="option"
                aria-selected={i === active}
                onPointerMove={() => setActive(i)}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => go(l)}
                className={`px-4 py-2 flex items-center gap-3 cursor-pointer ${i === active ? "bg-maroon/10" : ""}`}
              >
                <LinkPicture to={l.to} size={44} />
                <span className="min-w-0">
                  <span className="block text-base font-medium text-gray-900">{t(l.label)}</span>
                  <span className="block text-sm text-gray-600">{t(l.group)}</span>
                </span>
              </li>
            ))}
          </ul>
          {!results.length && <p className="px-4 py-3 text-gray-600">{t(["Nothing found. Try another word, or ask us on WhatsApp.", "لا توجد نتائج. جرّب كلمة أخرى أو اسألنا على واتساب."])}</p>}
        </div>
      )}
    </div>
  );
};

export default SiteSearch;
