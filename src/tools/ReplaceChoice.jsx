import { FaExchangeAlt, FaPlus } from "react-icons/fa";
import { t } from "../i18n";

/** What choosing another product does: it takes the place of the one that is there, or stands beside it. */
const ReplaceChoice = ({ beside, onChange, one = false }) => (
  <div role="group" aria-label={t(["When you choose another product", "عند اختيار منتج آخر"])} className="grid grid-cols-2 gap-1 p-1 rounded-md bg-limestone">
    {[[false, FaExchangeAlt, ["Change the product", "استبدل المنتج"]], [true, FaPlus, ["Add it beside", "أضفه بجانبه"]], ...(one ? [["one", FaExchangeAlt, ["Change only the chosen one", "استبدل المحدد فقط"]]] : [])].map(([value, Icon, label]) => (
      <button key={label[0]} type="button" aria-pressed={beside === value} onClick={() => onChange(value)} className={`${value === "one" ? "col-span-2" : ""} min-h-[44px] px-2 inline-flex items-center justify-center gap-2 rounded text-sm font-semibold ${beside === value ? "bg-maroon text-white" : "text-gray-800 hover:text-maroon"}`}>
        <Icon size={12} aria-hidden="true" /> {t(label)}
      </button>
    ))}
  </div>
);

export default ReplaceChoice;
