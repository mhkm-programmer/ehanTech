import { FaArrowUp, FaClone, FaExchangeAlt, FaObjectGroup, FaRedoAlt, FaThLarge } from "react-icons/fa";
import { looks, wholeSize } from "./modelParts";
import { CM, small } from "./modelWords";
import { classes } from "./controls";
import { Nudge } from "./QuickBar";
import { t } from "../i18n";

const near = (n) => (n >= 150 ? 10 : n >= 40 ? 5 : n >= 10 ? 1 : 0.5);

/** The quickest changes to what is chosen in the 3D maker: size, copies, splitting and material. */
const ModelQuick = ({ parts, actions, things, unit, onParts }) => {
  const size = wholeSize(parts).map((n) => Math.round(n * 10) / 10);
  // The material most of its front is made of.
  const sums = new Map();
  for (const p of parts) { const key = p.look + p.colour, [sum] = sums.get(key) || [0]; sums.set(key, [sum + p.size[0] * p.size[1], p]); }
  const main = [...sums.values()].reduce((a, b) => (b[0] > a[0] ? b : a))[1];
  const button = `${small} !px-3 shrink-0`;
  return (
    <div role="group" aria-label={t(["Quick changes", "تعديلات سريعة"])} className="mt-2 rounded-md border border-gray-200 bg-white p-2.5 flex flex-col gap-2.5">
      <div className="flex items-end gap-3 relative overflow-x-auto no-scrollbar lg:flex-wrap">
        {[["Width", "العرض"], ["Height", "الارتفاع"], ["Depth", "العمق"]].map((label, i) => <Nudge key={i} label={label} value={size[i]} unit={CM} least={size[i] <= 0.5} onStep={(by) => actions.onStretch(i, Math.max(Math.round((size[i] + by * near(by < 0 ? size[i] - 0.01 : size[i])) * 10) / 10, 0.5))} />)}
        {things === 1 && <button type="button" onClick={onParts} className={`${button} !border-maroon !text-maroon`}><FaThLarge size={13} aria-hidden="true" /> {t(["Columns and rows", "الأعمدة والصفوف"])}</button>}
        {things > 1 && <button type="button" onClick={actions.onMerge} className={`${button} !border-maroon !text-maroon`}><FaObjectGroup size={13} aria-hidden="true" /> {t(["Merge", "دمج"])}</button>}
        {!unit && <button type="button" onClick={() => actions.onCut({ axis: 0, count: 2 })} className={button}>{t(["Split across", "تقسيم عرضي"])}</button>}
        {!unit && <button type="button" onClick={() => actions.onCut({ axis: 1, count: 2 })} className={button}>{t(["Split down", "تقسيم طولي"])}</button>}
        <button type="button" onClick={actions.onCopy} className={button}><FaClone size={12} aria-hidden="true" /> {t(["Copy beside", "نسخة بجانبه"])}</button>
        <button type="button" onClick={actions.onStack} className={button}><FaArrowUp size={12} aria-hidden="true" /> {t(["Copy on top", "نسخة فوقه"])}</button>
        <button type="button" onClick={() => actions.onTurn(90)} className={button}><FaRedoAlt size={12} aria-hidden="true" /> 90°</button>
        <button type="button" onClick={actions.onMirror} className={button}><FaExchangeAlt size={12} aria-hidden="true" /> {t(["Mirror", "عكس"])}</button>
      </div>
      <div role="group" aria-label={t(["Material", "الخامة"])} className="flex items-center gap-2 relative overflow-x-auto no-scrollbar py-0.5 lg:flex-wrap">
        {looks.map(([key, label, colour]) => <button key={key} type="button" title={t(label)} aria-label={t(label)} aria-pressed={main.look === key} onClick={() => actions.onChange((p) => (p.look === main.look && p.colour === main.colour ? { ...p, look: key, colour } : p))} className={`shrink-0 w-9 h-9 rounded-full border border-gray-400 ${classes.focus} ${main.look === key ? "ring-2 ring-offset-1 ring-maroon" : ""}`} style={{ backgroundColor: colour }} />)}
        <input type="color" aria-label={t(["Another colour", "لون آخر"])} value={main.colour} onChange={(e) => actions.onChange((p) => (p.look === main.look && p.colour === main.colour ? { ...p, colour: e.target.value } : p), "quick colour")} className="shrink-0 w-11 h-9 rounded border border-gray-300 bg-white" />
      </div>
    </div>
  );
};

export default ModelQuick;
