import { t } from "../../i18n";

// Category buttons above a list. `options` are { key, label } with "all" added first.
const FilterBar = ({ options, value, onChange, label }) => (
  <div role="group" aria-label={t(label)} className="flex flex-wrap gap-2">
    {[{ key: "all", label: ["All", "الكل"] }, ...options].map((o) => (
      <button
        key={o.key}
        type="button"
        aria-pressed={value === o.key}
        onClick={() => onChange(o.key)}
        className={`px-4 py-2.5 rounded-md text-sm font-semibold border transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-maroon ${
          value === o.key
            ? "bg-maroon border-maroon text-white"
            : "bg-white border-gray-300 text-gray-700 hover:border-maroon hover:text-maroon"
        }`}
      >
        {t(o.label)}
      </button>
    ))}
  </div>
);

export default FilterBar;
