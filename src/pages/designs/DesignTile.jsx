import { Link } from "react-router-dom";
import { FaCheck, FaPen, FaPlus } from "react-icons/fa";
import { t } from "../../i18n";

const ring = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-maroon";
const sizeText = (d) => (d.home ? t([`${Math.round(d.size[0] / 10000)} m²`, `${Math.round(d.size[0] / 10000)} م²`]) : `${d.size.join(" × ")} ${t(["cm", "سم"])}`);

/** A design in the list: open it, change it, or put it with the chosen ones. */
const DesignTile = ({ design: d, picked, onPick }) => (
  <article className={`h-full flex flex-col rounded-lg overflow-hidden border bg-white transition-shadow hover:shadow-lg ${picked ? "border-maroon ring-1 ring-maroon" : "border-gray-200"}`}>
    <Link to={d.path} className={`group block flex-1 ${ring}`}>
      <span className="block overflow-hidden"><img src={d.picture} alt={t([`${d.name[0]}, 3D design`, `${d.name[1]}، تصميم ثلاثي الأبعاد`])} width="800" height="600" loading="lazy" decoding="async" className="w-full h-auto transition-transform duration-500 group-hover:scale-[1.05]" /></span>
      <span className="block px-3 sm:px-4 pt-3">
        <span className="block font-semibold leading-snug text-ink group-hover:text-maroon">{t(d.name)}</span>
        <span className="block mt-0.5 text-sm text-gray-600"><bdi dir="ltr">{sizeText(d)}</bdi></span>
      </span>
    </Link>
    <div className="p-3 sm:px-4 flex gap-2">
      <Link to={d.edit} aria-label={t([`Change ${d.name[0]}`, `عدّل ${d.name[1]}`])} className={`flex-1 min-h-[44px] px-2 inline-flex items-center justify-center gap-2 rounded-md border border-gray-300 text-sm font-semibold text-ink hover:border-maroon hover:text-maroon ${ring}`}><FaPen size={11} aria-hidden="true" /> {t(["Change", "عدّل"])}</Link>
      <button type="button" aria-pressed={picked} aria-label={t([`Choose ${d.name[0]}`, `اختر ${d.name[1]}`])} onClick={() => onPick(d.key)} className={`w-11 h-11 shrink-0 grid place-items-center rounded-md border ${picked ? "bg-maroon border-maroon text-white" : "border-gray-300 text-maroon hover:border-maroon"} ${ring}`}>{picked ? <FaCheck size={14} aria-hidden="true" /> : <FaPlus size={14} aria-hidden="true" />}</button>
    </div>
  </article>
);

export default DesignTile;
