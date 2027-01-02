import { FaCheck, FaPen, FaPlus, FaTimes } from "react-icons/fa";
import { classes } from "./controls";
import { t } from "../i18n";

/**
 * The customer's designs in one row over the tool: tap one to go to it, or begin another.
 *   designs   [{ id, title, picture }]; `active` is the one on the screen
 *   fresh     its name when it is not in the list yet
 */
const DesignStrip = ({ designs, active, fresh, onOpen, onNew, onRemove, newLabel = ["New design", "تصميم جديد"], title = ["My designs", "تصاميمي"], note = ["Saved by itself. Tap one to open it.", "تُحفظ تلقائياً. اضغط على تصميم لفتحه."] }) => {
  const shown = designs.some((d) => d.id === active) || !fresh ? designs : [...designs, { id: active, title: fresh.title, picture: fresh.picture }];
  return (
    <section aria-label={t(title)} data-designs className="mb-3 rounded-md border border-gray-200 bg-white px-2 py-1.5 flex items-center gap-2 sm:gap-3">
      <p className="hidden md:block shrink-0 ps-1.5 pe-1 leading-tight"><strong className="block text-sm text-ink">{t(title)}{designs.length > 0 && ` (${designs.length})`}</strong><span className="text-xs text-gray-600">{t(note)}</span></p>
      <button type="button" onClick={onNew} className={`shrink-0 h-12 px-3 inline-flex items-center gap-2 rounded-md border-2 border-dashed border-maroon text-maroon text-sm font-semibold hover:bg-maroon hover:text-white ${classes.focus}`}><FaPlus size={13} aria-hidden="true" /> {t(newLabel)}</button>
      <ul className="min-w-0 flex-1 flex gap-2 relative overflow-x-auto no-scrollbar py-0.5">
        {[...shown].reverse().map((d) => {
          const on = d.id === active;
          const kept = designs.some((q) => q.id === d.id);
          return (
            <li key={d.id} className={`relative shrink-0 flex items-center rounded-md border-2 bg-white ${on ? "border-maroon" : "border-gray-200 hover:border-maroon"}`}>
              <button type="button" aria-pressed={on} onClick={() => onOpen(d.id)} className={`h-11 ps-1 pe-2 flex items-center gap-2 text-start ${classes.focus}`}>
                <span className="w-12 h-10 grid place-items-center text-gray-400">{d.picture ? <img src={d.picture} alt="" className="w-12 h-10 object-contain" /> : <FaPen size={14} aria-hidden="true" />}</span>
                <span className={`block max-w-[8.5rem] text-[13px] font-semibold leading-tight line-clamp-2 ${on ? "text-maroon" : "text-ink"}`}>{on && <FaCheck size={9} aria-hidden="true" className="inline me-1" />}{t(d.title)}</span>
              </button>
              {kept && <button type="button" aria-label={t([`Delete ${d.title[0]}`, `حذف ${d.title[1]}`])} onClick={() => onRemove(d.id)} className={`w-8 h-11 grid place-items-center text-gray-500 hover:text-maroon ${classes.focus}`}><FaTimes size={11} aria-hidden="true" /></button>}
            </li>
          );
        })}
      </ul>
    </section>
  );
};

export default DesignStrip;
