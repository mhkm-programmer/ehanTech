import { useMemo, useRef, useState } from "react";
import { FaArrowsAltH, FaPlus, FaTrash } from "react-icons/fa";
import { frontKinds, isBoard, lineOf, outlineOf, recipeFor, shapes, stripOf, uses } from "./modelRuns";
import { LateField, Tick } from "./controls";
import { small } from "./modelWords";
import { SelectField, primaryButton } from "./ui";
import { t } from "../i18n";

const chip = (on) => `min-h-[44px] px-3.5 rounded-md border text-sm font-semibold transition-colors ${on ? "bg-maroon border-maroon text-white" : "bg-white border-gray-300 text-gray-800 hover:border-maroon hover:text-maroon"}`;
const snap = (n) => Math.round(n / 5) * 5;
const isNew = (r) => ({ ...r, points: r.points.map((p) => [...p]) });

/** The shape seen from above, to scale. Corners of an own shape can be dragged, added and removed. */
const Plan = ({ recipe, onPoints }) => {
  const svg = useRef(null);
  const held = useRef(null);
  const [frozen, setFrozen] = useState(null); // the view while a corner is dragged, so it does not jump
  const board = isBoard(recipe.use);
  const own = recipe.shape === "own";
  const line = board ? outlineOf(recipe) : lineOf(recipe);
  const strip = board ? line : stripOf(line, 0, recipe.depth);
  const [xs, zs] = [[...line, ...strip].map((p) => p[0]), [...line, ...strip].map((p) => p[1])];
  const pad = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...zs) - Math.min(...zs)) * 0.16 + 20;
  const fit = [Math.min(...xs) - pad, Math.min(...zs) - pad, Math.max(...xs) - Math.min(...xs) + pad * 2, Math.max(...zs) - Math.min(...zs) + pad * 2];
  const view = frozen || fit;
  const unit = Math.max(view[2], view[3]) / 100; // a hundredth of the picture
  const at = (e) => {
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.current.getScreenCTM().inverse());
    return [snap(p.x), snap(p.y)].map((n) => Math.min(Math.max(n, -2000), 2000));
  };
  const drag = (i) => ({
    onPointerDown: (e) => { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); held.current = i; setFrozen(fit); },
    onPointerMove: (e) => { if (held.current === i) onPoints(recipe.points.map((p, k) => (k === i ? at(e) : p)), "drag"); },
    onPointerUp: () => { held.current = null; setFrozen(null); },
    onPointerCancel: () => { held.current = null; setFrozen(null); },
    onKeyDown: (e) => {
      const by = { ArrowLeft: [-5, 0], ArrowRight: [5, 0], ArrowUp: [0, -5], ArrowDown: [0, 5] }[e.key];
      if (by) { e.preventDefault(); onPoints(recipe.points.map((p, k) => (k === i ? [p[0] + by[0], p[1] + by[1]] : p)), "keys"); }
      if (e.key === "Delete" && recipe.points.length > (board ? 3 : 2)) { e.preventDefault(); onPoints(recipe.points.filter((_, k) => k !== i)); }
    },
  });
  const edges = (board ? [...line, line[0]] : line).slice(1).map((q, i) => [line[i], q]);
  const text = (list) => list.map((p) => p.join(",")).join(" ");
  return (
    <svg ref={svg} dir="ltr" viewBox={view.join(" ")} role="group" aria-label={t(["The shape from above", "الشكل من الأعلى"])} className="w-full h-60 rounded-md border border-gray-300 bg-white touch-none">
      <polygon points={text(strip)} fill="#C8A464" fillOpacity="0.35" stroke="#8C6B34" strokeWidth={unit * 0.35} />
      {!board && <polyline points={text(line)} fill="none" stroke="#1F1D24" strokeWidth={unit * 1.1} strokeLinejoin="round" />}
      {recipe.shape !== "round" && edges.map(([p, q], i) => {
        const long = Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]));
        // Outside the shape: behind the backs, or away from the middle of a board.
        const n = [-(q[1] - p[1]) / (long || 1), (q[0] - p[0]) / (long || 1)];
        return long > 0 && <text key={i} x={(p[0] + q[0]) / 2 - n[0] * unit * 5} y={(p[1] + q[1]) / 2 - n[1] * unit * 5} fontSize={unit * 5} textAnchor="middle" dominantBaseline="middle" fill="#1F1D24" fontWeight="600">{long}</text>;
      })}
      {own && edges.map(([p, q], i) => (
        <circle key={`m${i}`} cx={(p[0] + q[0]) / 2} cy={(p[1] + q[1]) / 2} r={unit * 1.7} fill="#fff" stroke="#8A1538" strokeWidth={unit * 0.4} className="cursor-copy" onPointerDown={(e) => { e.preventDefault(); onPoints([...recipe.points.slice(0, i + 1), [snap((p[0] + q[0]) / 2), snap((p[1] + q[1]) / 2)], ...recipe.points.slice(i + 1)]); }}><title>{t(["Add a corner here", "أضف زاوية هنا"])}</title></circle>
      ))}
      {own && recipe.points.map((p, i) => (
        <circle key={i} cx={p[0]} cy={p[1]} r={unit * 3} tabIndex={0} role="button" aria-label={t([`Corner ${i + 1}. Drag it, or use the arrow keys.`, `الزاوية ${i + 1}. اسحبها أو استخدم الأسهم.`])} fill="#8A1538" stroke="#fff" strokeWidth={unit * 0.7} className="cursor-move focus:outline-none focus-visible:stroke-black" {...drag(i)} />
      ))}
    </svg>
  );
};

/**
 * Makes cabinets, kitchens, counters, seats and boards in an L, U, half circle or any own
 * shape. `value` is the recipe of the chosen product, when it was made here: changes then go
 * straight to it through `onChange`. Otherwise `onAdd` puts a new one in the design.
 */
const ShapeBuilder = ({ value, onAdd, onChange }) => {
  const [draft, setDraft] = useState(() => recipeFor("kitchen"));
  const r = value || draft;
  const board = isBoard(r.use);
  const set = (values, key) => { const next = { ...r, ...values }; if (value) onChange(next, key); else setDraft(next); };
  const start = (use) => { const next = recipeFor(use, { shape: r.shape }); if (value) onChange(next); else setDraft(next); };
  const field = (key, label, min = 40, max = 3000) => <LateField key={`${key}${r.use}${r.shape}`} label={label} value={r[key]} min={min} max={max} onChange={(n) => set({ [key]: n }, key)} />;
  const sizes = useMemo(() => ({
    straight: [["a", ["Length", "الطول"]]],
    l: [["a", ["Side A", "الضلع أ"]], ["b", ["Side B", "الضلع ب"]]],
    u: [["a", ["Back", "الخلف"]], ["b", ["Left side", "الضلع الأيسر"]], ["c", ["Right side", "الضلع الأيمن"]]],
    round: [["a", ["Across", "العرض الكامل"]]],
    own: [],
  }), []);
  const least = board ? 3 : 2;

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h3 className="font-bold text-ink">{value ? t(["Change its shape", "غيّر شكله"]) : t(["Any shape you need", "أي شكل تحتاجه"])}</h3>
        <p className="mt-1 text-sm text-gray-700">{value ? t(["Each change shows at once in 3D.", "يظهر كل تغيير فوراً في العرض ثلاثي الأبعاد."]) : t(["Choose what it is, its shape and its sizes, then add it.", "اختر النوع والشكل والمقاسات ثم أضفه."])}</p>
      </div>
      <SelectField label={["What to make", "ماذا تصنع"]} value={r.use} options={uses.map(([k, name]) => [k, name])} onChange={start} />
      <div>
        <span className="block text-sm font-medium text-gray-700">{t(["Shape", "الشكل"])}</span>
        <div className="mt-2 flex flex-wrap gap-2">
          {shapes.map(([key, name]) => <button key={key} type="button" aria-pressed={r.shape === key} onClick={() => set({ shape: key })} className={chip(r.shape === key)}>{t(name)}</button>)}
        </div>
      </div>

      <div>
        <Plan recipe={isNew(r)} onPoints={(points, key) => set({ points }, key && `points ${key}`)} />
        <div className="mt-2 flex flex-wrap gap-2 items-center">
          {r.shape === "own" && <button type="button" disabled={r.points.length <= least} onClick={() => set({ points: r.points.slice(0, -1) })} className={small}><FaTrash size={12} aria-hidden="true" /> {t(["Remove the last corner", "إزالة آخر زاوية"])}</button>}
          {r.shape === "own" && !board && <button type="button" onClick={() => set({ points: [...r.points].reverse() })} className={small}><FaArrowsAltH size={13} aria-hidden="true" /> {t(["Turn the fronts round", "اعكس الواجهات"])}</button>}
          {r.shape === "l" && <button type="button" onClick={() => set({ side: r.side === "left" ? "right" : "left" })} className={small}><FaArrowsAltH size={13} aria-hidden="true" /> {t(["Corner on the other side", "الزاوية في الجهة الأخرى"])}</button>}
        </div>
        <p className="mt-2 text-sm text-gray-600">
          {r.shape === "own"
            ? t(["Drag the red corners. Press a white dot to add a corner. Sizes are in cm.", "اسحب الزوايا الحمراء، واضغط على نقطة بيضاء لإضافة زاوية. المقاسات بالسنتيمتر."])
            : board ? t(["Seen from above, in cm.", "من الأعلى، بالسنتيمتر."]) : t(["Seen from above, in cm. The black line is the wall side.", "من الأعلى، بالسنتيمتر. الخط الأسود هو جهة الجدار."])}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {sizes[r.shape].map(([key, label]) => field(key, label))}
        {(!board || !["round", "own"].includes(r.shape)) && field("depth", ["Depth", "العمق"], 5, 600)}
        {field("high", r.use === "upright" ? ["Height above the floor", "الارتفاع عن الأرض"] : ["Height", "الارتفاع"], 0, 400)}
        {board && field("thick", ["Thickness", "السماكة"], 0.5, 60)}
        {!board && r.shape !== "round" && field("wide", ["Width of each unit", "عرض كل وحدة"], 25, 150)}
        {r.shape === "round" && <SelectField label={["How far round", "مقدار الاستدارة"]} value={String(r.sweep)} options={[["90", ["Quarter", "ربع دائرة"]], ["120", ["A third", "ثلث دائرة"]], ["180", ["Half", "نصف دائرة"]], ["240", ["Two thirds", "ثلثا دائرة"]], ["270", ["Three quarters", "ثلاثة أرباع"]], ...(board ? [["360", ["Full circle", "دائرة كاملة"]]] : [])]} onChange={(v) => set({ sweep: Number(v) })} />}
        {r.shape === "round" && !board && <SelectField label={["The fronts face", "اتجاه الواجهات"]} value={r.faces} options={[["in", ["Inwards", "للداخل"]], ["out", ["Outwards", "للخارج"]]]} onChange={(faces) => set({ faces })} />}
        {["kitchen", "wardrobe", "cabinet"].includes(r.use) && <SelectField label={["Fronts", "الواجهات"]} value={r.fronts} options={frontKinds} onChange={(fronts) => set({ fronts })} />}
      </div>
      {r.use === "kitchen" && <Tick label={["Wall cupboards above", "خزائن علوية"]} checked={r.uppers} onChange={(uppers) => set({ uppers })} />}
      {r.use === "plate" && <Tick label={["Legs under it", "أرجل تحته"]} checked={Boolean(r.legs)} onChange={(legs) => set({ legs })} />}
      {!value && <button type="button" onClick={() => onAdd(draft)} className={primaryButton}><FaPlus size={13} aria-hidden="true" /> {t(["Add it to the design", "أضفه إلى التصميم"])}</button>}
      {value && <p className="text-sm text-gray-700">{t(["Change its materials and colours in the Change tab.", "غيّر الخامات والألوان من تبويب التعديل."])}</p>}
    </div>
  );
};

export default ShapeBuilder;
