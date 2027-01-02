import { Suspense, lazy, useEffect, useState } from "react";
import { FaPlay, FaSearch } from "react-icons/fa";
import { library, shelves } from "./modelLibrary";
import { sets } from "./modelSets";
import { units } from "./modelUnit";
import { runs } from "./modelRuns";
import { kinds, newPart } from "./modelParts";
import { createModelStage } from "./modelStage";
import { t } from "../i18n";

const ProductPreview = lazy(() => import("./ProductPreview"));

const groups = [["sets", ["Whole rooms", "غرف كاملة"]], ["runs", ["L, U, round and own shapes", "أشكال L وU ودائرية وخاصة"]], ["units", ["Rows and columns", "صفوف وأعمدة"]], ...shelves, ["parts", ["Basic parts", "قطع أساسية"]]];
const everything = [...sets.map(([key, name, make, place]) => ({ key, group: "sets", name, make, place, whole: true })), ...runs.map(([key, name, make]) => ({ key, group: "runs", name, make })), ...units.map(([key, name, make]) => ({ key, group: "units", name, make })), ...library.map(([key, group, name, make]) => ({ key, group, name, make })), ...kinds.map(([kind, name, size]) => ({ key: `part-${kind}`, group: "parts", name, kind, make: () => [newPart(kind, [...size])] }))];
/** Tashkeel and letter forms people leave out when they search. */
const plain = (s) => s.toLowerCase().replace(/[\u064B-\u0652]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");

const pictures = new Map(); // drawn once, kept while the page is open

/** Small 3D pictures of the products on show, drawn one after another. */
const usePictures = (items) => {
  const [, setDrawn] = useState(0);
  const wanted = items.map((i) => i.key).join(" ");
  useEffect(() => {
    const left = wanted.split(" ").filter((key) => key && !pictures.has(key));
    if (!left.length) return undefined;
    let stage = null;
    let job = 0;
    const host = document.createElement("div");
    host.style.cssText = "position:fixed;left:-9999px;top:0;width:176px;height:132px";
    document.body.append(host);
    const next = () => {
      const key = left.shift();
      if (!key) { stage?.dispose(); stage = null; host.remove(); return; }
      try {
        if (!stage) { stage = createModelStage(host, 1.5); stage.resize(); stage.setPlace("white"); }
        stage.show(everything.find((i) => i.key === key).make());
        pictures.set(key, stage.picture([0.75, 0.5, 1]).toDataURL("image/jpeg", 0.82));
      } catch {
        pictures.set(key, null); // no 3D here: the name is enough
      }
      setDrawn((n) => n + 1);
      job = setTimeout(next, 10);
    };
    job = setTimeout(next, 60);
    return () => { clearTimeout(job); stage?.dispose(); host.remove(); };
  }, [wanted]);
};

/** The products and parts to choose from, by group or by search. */
const ProductShelf = ({ onPick, start = "sets" }) => {
  const [group, setGroup] = useState(start);
  const [search, setSearch] = useState("");
  const [seen, setSeen] = useState(null); // the product that is playing in 3D
  const words = plain(search.trim());
  const found = words
    ? everything.filter(({ name, group: g }) => [...name, ...groups.find(([k]) => k === g)[1]].some((n) => plain(n).includes(words))).slice(0, 24)
    : everything.filter((i) => i.group === group);
  usePictures(found);
  // The things in a whole room, and basic parts, keep their own names.
  const pick = (item, parts) => onPick(parts, item.kind || item.whole ? null : item.name, item);
  return (
    <div className="flex flex-col gap-3">
      <label className="relative block">
        <span className="sr-only">{t(["Search the products", "ابحث في المنتجات"])}</span>
        <FaSearch size={14} className="absolute start-3.5 top-1/2 -translate-y-1/2 text-gray-500" aria-hidden="true" />
        <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t([`Search ${library.length + sets.length + runs.length} designs`, `ابحث في ${library.length + sets.length + runs.length} تصميماً`])} className="w-full min-h-[44px] ps-10 pe-3 rounded-md border border-gray-300 bg-white text-base text-ink focus:outline-none focus:border-maroon focus:ring-2 focus:ring-maroon/20" />
      </label>
      {!words && (
        <div className="flex gap-2 relative overflow-x-auto no-scrollbar lg:flex-wrap [&>*]:shrink-0">
          {groups.map(([key, name]) => <button key={key} type="button" aria-pressed={group === key} onClick={() => setGroup(key)} className={`min-h-[38px] px-3 rounded-full border text-sm font-medium ${group === key ? "bg-maroon border-maroon text-white" : "bg-white border-gray-300 text-gray-800 hover:border-maroon"}`}>{t(name)}</button>)}
        </div>
      )}
      <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-3 gap-2 lg:max-h-[52vh] lg:overflow-y-auto relative">
        {found.map((item) => (
          <div key={item.key} className="relative flex">
            <button type="button" onClick={() => pick(item, item.make())} className="flex-1 min-w-0 p-1.5 flex flex-col rounded-md border border-gray-200 bg-white text-xs sm:text-sm leading-snug text-ink text-center hover:border-maroon focus-visible:outline focus-visible:outline-2 focus-visible:outline-maroon">
              {pictures.get(item.key) ? <img src={pictures.get(item.key)} alt="" width="264" height="198" className="w-full h-auto" /> : <span className="block w-full aspect-[4/3] bg-limestone rounded-sm" />}
              <span className="mt-1 m-auto">{t(item.name)}</span>
            </button>
            <button type="button" onClick={() => setSeen(item)} aria-label={t([`Preview ${item.name[0]} in 3D`, `معاينة ${item.name[1]} بعرض ثلاثي الأبعاد`])} className="absolute top-1 end-1 w-9 h-9 grid place-items-center rounded-full bg-white/90 border border-gray-300 text-maroon hover:bg-maroon hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-maroon"><FaPlay size={11} className="ms-0.5" aria-hidden="true" /></button>
          </div>
        ))}
      </div>
      {!found.length && <p className="text-gray-700">{t(["Nothing matches. Try a shorter word, or build it from Basic parts.", "لا توجد نتائج. جرّب كلمة أقصر أو ابنِه من القطع الأساسية."])}</p>}
      {seen && <Suspense fallback={null}><ProductPreview item={seen} onAdd={(parts) => pick(seen, parts)} onClose={() => setSeen(null)} /></Suspense>}
    </div>
  );
};

export default ProductShelf;
