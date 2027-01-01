import GridBoard, { gridTool } from "./GridBoard";
import { boxes } from "./grid";
import { looks } from "./modelParts";
import { grips, lookOfCell, planOf, unitKinds } from "./modelUnit";
import { SelectField } from "./ui";
import { t } from "../i18n";

const INK = "#1F1D24";

/** The front of a unit as a simple drawing: colours, shelves, drawers and which way doors open. */
const Front = ({ plan }) => {
  const [w, h] = plan.size;
  const pen = { fill: "none", stroke: INK, strokeWidth: 1, vectorEffect: "non-scaling-stroke" };
  return (
    <svg viewBox={`0 0 ${w} ${h}`} aria-hidden="true" className="block w-full h-auto">
      <rect width={w} height={h} fill={plan.frame[1]} />
      {boxes(plan.grid, [0, 0, w, h]).map((q) => {
        const { x, y, w: qw, h: qh, type } = q;
        const n = Math.max(q.n || 1, 1);
        const right = type === "right" || (["glass", "mirror"].includes(type) && q.c % 2 === 1);
        const every = Array.from({ length: n - 1 }, (_, i) => i + 1);
        const hinge = (a, b, to) => <path key={a} d={`M${a} ${y}L${to ?? b} ${y + qh / 2}L${a} ${y + qh}`} {...pen} strokeDasharray="4 3" opacity="0.6" />;
        return (
          <g key={`${q.c} ${q.r}`}>
            <rect x={x} y={y} width={qw} height={qh} {...pen} fill={type === "space" ? "#EFECE6" : lookOfCell(plan, q)[1]} />
            {type === "shelves" && <><rect x={x} y={y} width={qw} height={qh} fill="#000" opacity="0.14" />{every.map((i) => <line key={i} x1={x} x2={x + qw} y1={y + (qh * i) / n} y2={y + (qh * i) / n} {...pen} />)}</>}
            {type === "rail" && <><rect x={x} y={y} width={qw} height={qh} fill="#000" opacity="0.14" /><line x1={x} x2={x + qw} y1={y + qh * 0.14} y2={y + qh * 0.14} {...pen} strokeWidth={3} /></>}
            {type === "drawers" && Array.from({ length: n }, (_, i) => <g key={i}><line x1={x} x2={x + qw} y1={y + (qh * i) / n} y2={y + (qh * i) / n} {...pen} /><line x1={x + qw * 0.38} x2={x + qw * 0.62} y1={y + (qh * (i + 0.5)) / n} y2={y + (qh * (i + 0.5)) / n} {...pen} strokeWidth={3} /></g>)}
            {type === "slide" && every.map((i) => <line key={i} x1={x + (qw * i) / n} x2={x + (qw * i) / n} y1={y} y2={y + qh} {...pen} strokeWidth={2} />)}
            {["left", "right", "glass", "mirror"].includes(type) && (right ? hinge(x, x + qw) : hinge(x + qw, x))}
            {type === "doors" && <><line x1={x + qw / 2} x2={x + qw / 2} y1={y} y2={y + qh} {...pen} />{hinge(x + qw / 2 - 0.01, x)}{hinge(x + qw / 2 + 0.01, x + qw)}</>}
            {type === "flap" && <path d={`M${x} ${y + qh}L${x + qw / 2} ${y}L${x + qw} ${y + qh}`} {...pen} strokeDasharray="4 3" opacity="0.6" />}
          </g>
        );
      })}
    </svg>
  );
};

/** Adds, removes, merges and splits the rows and columns of a unit in the 3D maker. */
const ModelGrid = ({ unit, onChange, picked, onPicked }) => {
  const plan = planOf(unit);
  const [w, h] = plan.size;
  const material = ["Material of this part", "خامة هذا الجزء"];
  return (
    <GridBoard picked={picked} onPicked={onPicked} grid={plan.grid} onChange={(grid, key) => onChange({ grid }, key)} size={[w, h]} area={[0, 0, w, h]} kinds={unitKinds} countAs="wardrobe" drawing={<Front plan={plan} />}
      tools={<div className="w-full max-w-[15rem] mt-1"><SelectField label={["Handles", "المقابض"]} value={plan.grip} options={grips} onChange={(grip) => onChange({ grip })} /></div>}
    >
      {({ rect, first, cells, set }) => {
        const [look, colour] = lookOfCell(plan, first);
        if (first.type === "space") return null;
        return (
          <div className="flex flex-wrap items-end gap-3">
            <div className="flex-1 min-w-[10rem]"><SelectField label={material} value={look} options={looks.map(([key, name]) => [key, name])} onChange={(key) => set({ look: key, color: looks.find(([k]) => k === key)[2] })} /></div>
            <input type="color" aria-label={t(["Colour of this part", "لون هذا الجزء"])} value={colour} onChange={(e) => set({ look, color: e.target.value }, `cell ${rect.c} ${rect.r}`)} className="w-14 h-11 rounded border border-gray-300 bg-white" />
            {cells.some((q) => q.look) && <button type="button" onClick={() => set({ look: undefined, color: undefined })} className={gridTool}>{t(["Same as the rest", "مثل الباقي"])}</button>}
          </div>
        );
      }}
    </GridBoard>
  );
};

export default ModelGrid;
