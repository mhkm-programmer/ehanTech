import { useEffect, useRef } from "react";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import { countsOf, howMany, products } from "./products";
import { classes } from "./controls";
import { t } from "../i18n";

const key = `w-10 h-10 grid place-items-center rounded-md border border-gray-300 bg-white text-lg font-semibold text-ink enabled:hover:border-maroon enabled:hover:text-maroon disabled:opacity-35 touch-manipulation ${classes.focus}`;

/** Less and more, one tap each; held down it goes on. */
export const Nudge = ({ label, value, unit, onStep, least = false, most = false }) => {
  const held = useRef(0), act = useRef(onStep);
  act.current = onStep;
  const stop = () => { clearTimeout(held.current); clearInterval(held.current); };
  useEffect(() => stop, []);
  const press = (by) => ({
    onPointerDown: () => { stop(); held.current = setTimeout(() => { held.current = setInterval(() => act.current(by), 110); }, 450); },
    onPointerUp: stop, onPointerLeave: stop, onPointerCancel: stop, onClick: () => act.current(by), onContextMenu: (e) => e.preventDefault(),
  });
  return (
    <div role="group" aria-label={t(label)} className="shrink-0 flex flex-col items-center gap-1">
      <span className="text-xs font-medium text-gray-700 whitespace-nowrap">{t(label)}</span>
      <span className="inline-flex items-center gap-1">
        <button type="button" aria-label={t([`Less ${label[0]}`, `أقل: ${label[1]}`])} disabled={least} {...press(-1)} className={key}>−</button>
        <output className="min-w-[3rem] text-center text-sm font-bold text-ink whitespace-nowrap"><bdi dir="ltr">{value}</bdi>{unit && ` ${t(unit)}`}</output>
        <button type="button" aria-label={t([`More ${label[0]}`, `أكثر: ${label[1]}`])} disabled={most} {...press(1)} className={key}>+</button>
      </span>
    </div>
  );
};
export const Dots = ({ label, colours, value, onPick }) => (
  <div role="group" aria-label={t(label)} className="shrink-0 flex flex-col gap-1">
    <span className="text-xs font-medium text-gray-700">{t(label)}</span>
    <span className="inline-flex items-center gap-1.5 h-10">
      {colours.map(([hex, name]) => <button key={hex} type="button" title={t(name)} aria-label={t(name)} aria-pressed={value === hex} onClick={() => onPick(hex)} className={`w-8 h-8 rounded-full border border-gray-400 ${classes.focus} ${value === hex ? "ring-2 ring-offset-1 ring-maroon" : ""}`} style={{ backgroundColor: hex }} />)}
      <input type="color" aria-label={t(["Another colour", "لون آخر"])} value={value} onChange={(e) => onPick(e.target.value)} className="w-10 h-9 rounded border border-gray-300 bg-white" />
    </span>
  </div>
);

const CM = ["cm", "سم"];
const stepOf = (n) => (n >= 150 ? 10 : n >= 40 ? 5 : n >= 10 ? 1 : 0.5);
const next = (n, by) => Math.min(Math.max(Math.round((n + by * stepOf(by < 0 ? n - 0.01 : n)) * 10) / 10, 0.5), 5000);

/** The things people change most, for any product, right under the picture. */
const QuickBar = ({ layer, change, resize }) => {
  const product = products[layer.name];
  const { style, size: [w, h], depth } = layer;
  const at = product.styles.findIndex(([k]) => k === style);
  const turn = (by) => resize({ style: product.styles[(at + by + product.styles.length) % product.styles.length][0], grid: undefined });
  const flat = ["floor", "ceiling"].includes(layer.name);
  return (
    <div role="group" aria-label={t(["Quick changes", "تعديلات سريعة"])} className="flex lg:flex-wrap items-end gap-x-4 gap-y-3 relative overflow-x-auto no-scrollbar rounded-md border border-gray-200 bg-white p-2.5">
      {product.styles.length > 1 && (
        <div role="group" aria-label={t(["Style", "النوع"])} className="shrink-0 flex flex-col items-center gap-1">
          <span className="text-xs font-medium text-gray-700">{t(["Style", "النوع"])}</span>
          <span className="inline-flex items-center gap-1">
            <button type="button" aria-label={t(["Style before", "النوع السابق"])} onClick={() => turn(-1)} className={key}><FaChevronLeft size={12} aria-hidden="true" className="rtl:rotate-180" /></button>
            <output className="min-w-[6.5rem] max-w-[9rem] text-center text-sm font-bold leading-tight text-ink line-clamp-2">{t(product.styles[at]?.[1] || product.label)}</output>
            <button type="button" aria-label={t(["Next style", "النوع التالي"])} onClick={() => turn(1)} className={key}><FaChevronRight size={12} aria-hidden="true" className="rtl:rotate-180" /></button>
          </span>
        </div>
      )}
      <Nudge label={["Width", "العرض"]} value={w} unit={CM} onStep={(by) => resize({ size: [next(w, by), h] }, "width")} />
      <Nudge label={flat ? ["Length", "الطول"] : ["Height", "الارتفاع"]} value={h} unit={CM} onStep={(by) => resize({ size: [w, next(h, by)] }, "height")} />
      {depth >= 20 && <Nudge label={["Depth", "العمق"]} value={depth} unit={CM} onStep={(by) => change({ depth: next(depth, by) }, "depth")} />}
      {countsOf(layer.name, style).map(({ key: k, label, min, max }) => { const n = Math.min(howMany(layer, k, w, h), max); return <Nudge key={k} label={label} value={n} least={n <= min} most={n >= max} onStep={(by) => change({ [k]: Math.min(Math.max(n + by, min), max) }, k)} />; })}
      {product.kind === "object" && <Nudge label={["Side by side", "جنباً إلى جنب"]} value={layer.across || 1} least={(layer.across || 1) <= 1} most={layer.across >= 12} onStep={(by) => resize({ across: Math.min(Math.max((layer.across || 1) + by, 1), 12) }, "across")} />}
      {product.stack && <Nudge label={["Stacked", "فوق بعضها"]} value={layer.up || 1} least={(layer.up || 1) <= 1} most={layer.up >= 8} onStep={(by) => resize({ up: Math.min(Math.max((layer.up || 1) + by, 1), 8) }, "up")} />}
      <Dots label={["Colour", "اللون"]} colours={product.colors} value={layer.color} onPick={(color) => change({ color }, "color")} />
      {product.second && <Dots label={product.second.label} colours={product.second.colors} value={layer.color2} onPick={(color2) => change({ color2 }, "color2")} />}
    </div>
  );
};

export default QuickBar;
