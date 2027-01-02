import { useMemo, useState } from "react";
import { readyDesigns } from "./designPresets";
import { productLayer } from "./layers";
import { Thumb } from "./thumbs";
import { classes } from "./controls";
import { small } from "./modelWords";
import { t } from "../i18n";

const blank = { width: 1200, height: 800 };
const FEW = 6;

/** Ready designs of a product. `onPick(style, values)` gets the one that is tapped. */
const ReadyDesigns = ({ name, style, color, onPick }) => {
  const [all, setAll] = useState(false);
  const made = useMemo(() => readyDesigns(name).map((d) => ({ ...d, layer: { ...productLayer(name, d.style, blank), ...d.values } })), [name]);
  return (
    <div>
      <div className="grid grid-cols-3 gap-2">
        {(all ? made : made.slice(0, FEW)).map((d) => (
          <button key={d.key} type="button" aria-pressed={d.style === style && d.values.color === color} onClick={() => onPick(d.style, d.values)} className={`${classes.tile} ${d.style === style && d.values.color === color ? "border-maroon ring-1 ring-maroon" : "border-gray-300"}`}>
            <Thumb standard layer={d.layer} />
            {t(d.label)}
          </button>
        ))}
      </div>
      {made.length > FEW && <button type="button" aria-expanded={all} onClick={() => setAll(!all)} className={`${small} mt-2 w-full justify-center`}>{all ? t(["Show fewer", "عرض أقل"]) : t([`Show all ${made.length} ready designs`, `عرض كل التصاميم الجاهزة (${made.length})`])}</button>}
    </div>
  );
};

export default ReadyDesigns;
