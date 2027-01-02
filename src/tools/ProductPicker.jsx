import { useEffect, useRef, useState } from "react";
import { FaSearch, FaTimes } from "react-icons/fa";
import { itemPicture, shopNames, shops } from "../data/shop";
import { classes } from "./controls";
import { t } from "../i18n";

const plain = (v) => v.toLowerCase().replace(/[أإآ]/g, "ا").replace(/ة/g, "ه");

/** Every product in a window over the design, so choosing another one needs no going back. */
const ProductPicker = ({ shopKeys, now, onPick, onClose }) => {
  const dialog = useRef(null);
  const [shop, setShop] = useState(shopKeys.find((key) => shops[key].some((g) => g.items.some((i) => i.id === now))) || shopKeys[0]);
  const [find, setFind] = useState("");
  useEffect(() => { const box = dialog.current; box.showModal(); return () => box.close(); }, []);
  const words = plain(find.trim()).split(/\s+/).filter(Boolean);
  const groups = words.length
    ? [{ label: ["Found", "النتائج"], items: shopKeys.flatMap((key) => shops[key].flatMap((g) => g.items.filter((i) => words.every((w) => plain([i.id, ...i.label, ...g.label].join(" ")).includes(w))))) }]
    : shops[shop];
  return (
    <dialog ref={dialog} onCancel={(e) => { e.preventDefault(); onClose(); }} onClick={(e) => { if (e.target === dialog.current) onClose(); }} aria-label={t(["Choose another product", "اختر منتجاً آخر"])} className="w-[min(96vw,920px)] h-[92dvh] max-h-none p-0 rounded-lg bg-white text-ink backdrop:bg-ink/70">
      <div className="h-full flex flex-col">
        <div className="p-3 sm:p-4 border-b border-gray-200 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg sm:text-xl font-bold">{t(["Choose another product", "اختر منتجاً آخر"])}</h2>
            <button type="button" onClick={onClose} aria-label={t(["Close", "إغلاق"])} className={`${classes.iconButton} border border-gray-300`}><FaTimes size={15} aria-hidden="true" /></button>
          </div>
          <label className="relative block">
            <span className="sr-only">{t(["Search the products", "ابحث في المنتجات"])}</span>
            <FaSearch size={14} aria-hidden="true" className="absolute top-1/2 -translate-y-1/2 start-3.5 text-gray-500" />
            <input type="search" dir="auto" value={find} onChange={(e) => setFind(e.target.value)} placeholder={t(["Mug, T-shirt, power bank…", "كوب، قميص، باور بانك…"])} className="w-full min-h-[46px] ps-10 pe-3 rounded-md border border-gray-300 text-base focus:outline-none focus:border-maroon focus:ring-2 focus:ring-maroon/20" />
          </label>
          {shopKeys.length > 1 && !words.length && (
            <div role="group" aria-label={t(["Shop", "المتجر"])} className="flex gap-2 relative overflow-x-auto no-scrollbar sm:flex-wrap">
              {shopKeys.map((key) => <button key={key} type="button" aria-pressed={shop === key} onClick={() => setShop(key)} className={`shrink-0 min-h-[42px] px-4 rounded-full border text-sm font-semibold ${classes.focus} ${shop === key ? "bg-maroon border-maroon text-white" : "border-gray-300 hover:border-maroon hover:text-maroon"}`}>{t(shopNames[key])}</button>)}
            </div>
          )}
        </div>
        <div className="flex-1 overflow-y-auto relative p-3 sm:p-4 flex flex-col gap-6">
          {groups.map((g) => (
            <section key={g.label[0]} aria-label={t(g.label)}>
              <h3 className="mb-2 font-bold">{t(g.label)}</h3>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 sm:gap-3">
                {g.items.map((i) => (
                  <button key={i.id} type="button" aria-pressed={i.id === now} onClick={() => onPick(i.id)} className={`flex flex-col overflow-hidden rounded-md border bg-white text-start ${classes.focus} ${i.id === now ? "border-maroon ring-2 ring-maroon" : "border-gray-200 hover:border-maroon"}`}>
                    <img src={itemPicture(i.id)} alt="" width="200" height="200" loading="lazy" decoding="async" className="w-full aspect-square object-cover bg-[#ECECEB]" />
                    <span className="px-2 py-1.5 text-xs sm:text-sm font-semibold leading-snug">{t(i.label)}</span>
                  </button>
                ))}
              </div>
              {!g.items.length && <p className="text-gray-700">{t(["Nothing with that name.", "لا يوجد منتج بهذا الاسم."])}</p>}
            </section>
          ))}
        </div>
      </div>
    </dialog>
  );
};

export default ProductPicker;
