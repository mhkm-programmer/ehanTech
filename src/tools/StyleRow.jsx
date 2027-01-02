import { styles, swatches } from "./modelStyles";
import { t } from "../i18n";

/** The ready colour styles to choose from, each shown by its wood, cloth and metal. */
const StyleRow = ({ value, onPick }) => (
  <div className="flex flex-wrap gap-2">
    {styles.map(([key, name]) => (
      <button key={key} type="button" aria-pressed={value === key} onClick={() => onPick(key)} className={`min-h-[44px] ps-2 pe-3 inline-flex items-center gap-2 rounded-md border bg-white text-sm font-medium text-ink hover:border-maroon focus-visible:outline focus-visible:outline-2 focus-visible:outline-maroon ${value === key ? "border-maroon ring-1 ring-maroon" : "border-gray-300"}`}>
        <span aria-hidden="true" className="flex rounded-sm overflow-hidden border border-black/10">{swatches(key).map((c, i) => <span key={i} className="w-3 h-6" style={{ background: c }} />)}</span>
        {t(name)}
      </button>
    ))}
  </div>
);

export default StyleRow;
