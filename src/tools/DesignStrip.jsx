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
    <section aria-label={t(title)} data-designs className="mb-3 rounded-md border border-gray-200 bg-limestone px-3 py-2.5">
      <p className="mb-2 flex flex-wrap items-baseline gap-x-3"><strong className="text-ink">{t(title)}{designs.length > 0 && ` (${designs.length})`}</strong>{designs.length > 0 && <span className="text-sm text-gray-700">{t(note)}</span>}</p>
      <ul className="flex gap-2 relative overflow-x-auto no-scrollbar py-1">
        <li className="shrink-0"><button type="button" onClick={onNew} className={`w-[5.5rem] h-[6.1rem] rounded-md border-2 border-dashed border-maroon bg-white text-maroon text-xs font-semibold leading-snug flex flex-col items-center justify-center gap-1.5 px-1 hover:bg-maroon hover:text-white ${classes.focus}`}><FaPlus size={16} aria-hidden="true" /> {t(newLabel)}</button></li>
        {[...shown].reverse().map((d) => {
          const on = d.id === active;
          return (
            <li key={d.id} className="relative shrink-0">
              <button type="button" aria-pressed={on} onClick={() => onOpen(d.id)} className={`w-[5.5rem] h-[6.1rem] overflow-hidden rounded-md border-2 bg-white text-start ${classes.focus} ${on ? "border-maroon" : "border-gray-300 hover:border-maroon"}`}>
                <span className="grid place-items-center h-[3.6rem] bg-white text-gray-400">{d.picture ? <img src={d.picture} alt="" className="w-full h-[3.6rem] object-contain" /> : <FaPen size={18} aria-hidden="true" />}</span>
                <span className={`block px-1.5 pt-0.5 text-xs font-semibold leading-tight line-clamp-2 ${on ? "text-maroon" : "text-ink"}`}>{on && <FaCheck size={9} aria-hidden="true" className="inline me-1" />}{t(d.title)}</span>
              </button>
              {designs.some((q) => q.id === d.id) && <button type="button" aria-label={t([`Delete ${d.title[0]}`, `حذف ${d.title[1]}`])} onClick={() => onRemove(d.id)} className={`absolute top-0.5 end-0.5 w-8 h-8 grid place-items-start justify-items-end p-1 ${classes.focus}`}><span className="w-5 h-5 grid place-items-center rounded-full bg-ink/75 text-white"><FaTimes size={10} aria-hidden="true" /></span></button>}
            </li>
          );
        })}
      </ul>
    </section>
  );
};

export default DesignStrip;
