import { useRef } from "react";
import { FaPlus } from "react-icons/fa";
import { boxes, moveLine, openLine } from "./grid";
import { t } from "../i18n";

const sum = (list) => list.reduce((a, b) => a + b, 0);
const inner = (n) => Math.min(Math.max(n, 0.03), 0.9);
const near = (n) => Math.min(Math.max(n, 0.03), 0.97);

/** From a place on a flat product (0 to 1 each way) to the picture, and back, for corners in any perspective. */
const project = ([[x0, y0], [x1, y1], [x2, y2], [x3, y3]]) => {
  const [dx1, dx2, sx] = [x1 - x2, x3 - x2, x0 - x1 + x2 - x3], [dy1, dy2, sy] = [y1 - y2, y3 - y2, y0 - y1 + y2 - y3];
  const det = dx1 * dy2 - dx2 * dy1 || 1e-9, g = (sx * dy2 - dx2 * sy) / det, h = (dx1 * sy - sx * dy1) / det;
  const [a, b, c, d, e, f] = [x1 - x0 + g * x1, x3 - x0 + h * x3, x0, y1 - y0 + g * y1, y3 - y0 + h * y3, y0];
  return {
    to: (u, v) => { const w = g * u + h * v + 1; return [(a * u + b * v + c) / w, (d * u + e * v + f) / w]; },
    from: (x, y) => { const [p, q, r, s] = [a - g * x, b - h * x, d - g * y, e - h * y], k = p * s - q * r || 1e-9; return [((x - c) * s - q * (y - f)) / k, (p * (y - f) - (x - c) * r) / k]; },
  };
};

/**
 * Lies over the picture and lets the customer work on the product itself: tap a part, slide over
 * several, drag the lines between them, or press the plus at its side and foot.
 *   quad      the corners of the product, as shares of the picture
 *   size      its width and height, `whole` with its copies, `area` the part that is divided
 *   edit      from useGridEdit
 */
const PartsOverlay = ({ quad, flip, size, whole = size, area, edit }) => {
  const box = useRef(null);
  const work = useRef(null);
  const { grid, chosen } = edit;
  const view = project(flip ? [quad[1], quad[0], quad[3], quad[2]] : quad);
  const at = (x, y) => view.to(x / whole[0], y / whole[1]);
  const spot = (e) => { const r = box.current.getBoundingClientRect(); const [u, v] = view.from((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); return [u * whole[0], v * whole[1]]; };
  const cells = boxes(grid, area);
  const cellAt = (e, loose) => {
    let [x, y] = spot(e);
    if (loose) [x, y] = [Math.min(Math.max(x, area[0] + 0.01), area[0] + area[2] - 0.01), Math.min(Math.max(y, area[1] + 0.01), area[1] + area[3] - 0.01)];
    return cells.find((q) => x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h);
  };
  const points = (list) => list.map(([x, y]) => at(x, y).map((n) => n * 100).join(",")).join(" ");
  const line = (way, i) => area[way === "cols" ? 0 : 1] + (area[way === "cols" ? 2 : 3] * sum(grid[way].slice(0, i))) / sum(grid[way]);
  const start = (e, job) => { e.stopPropagation(); if (e.button) return; box.current.setPointerCapture(e.pointerId); work.current = job; };
  const down = (e) => {
    const cell = cellAt(e);
    if (!cell) return;
    const from = e.shiftKey && edit.rect ? edit.rect : cell;
    start(e, { from });
    edit.range(from, cell);
  };
  const move = (e) => {
    const job = work.current;
    if (!job) return;
    e.stopPropagation();
    if (job.way) { const [x, y] = spot(e); const k = job.way === "cols" ? (x - area[0]) / area[2] : (y - area[1]) / area[3]; edit.save(moveLine(grid, job.way, job.i, k), edit.rect, job.key); } else { const cell = cellAt(e, true); if (cell) edit.range(job.from, cell); }
  };
  const up = (e) => { if (work.current) e.stopPropagation(); work.current = null; };
  const lines = ["cols", "rows"].flatMap((way) => grid[way].slice(1).flatMap((_, k) => openLine(grid, way, k + 1).map(([a, b]) => ({ way, i: k + 1, a: line(way === "cols" ? "rows" : "cols", a), b: line(way === "cols" ? "rows" : "cols", b), l: line(way, k + 1) }))));
  const ends = (q, p) => (q.way === "cols" ? [q.l, p] : [p, q.l]);
  const style = ([x, y]) => ({ left: `${near(x) * 100}%`, top: `${near(y) * 100}%` });
  const edge = ([x, y]) => ({ left: `${inner(x) * 100}%`, top: `${inner(y) * 100}%` });
  const plus = "absolute z-20 w-10 h-10 grid place-items-center rounded-full bg-maroon text-white border-2 border-white shadow-lg hover:bg-maroon-deep disabled:opacity-40";
  return (
    <div ref={box} data-parts onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} className="absolute inset-0 pointer-events-none touch-none">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 w-full h-full touch-none">
        {cells.map((q, i) => { const on = chosen.includes(grid.cells[i]); return <polygon key={`${q.c} ${q.r}`} data-cell={`${q.c},${q.r}`} points={points([[q.x, q.y], [q.x + q.w, q.y], [q.x + q.w, q.y + q.h], [q.x, q.y + q.h]])} fill={on ? "#8A1538" : "#fff"} fillOpacity={on ? 0.38 : 0.02} stroke={on ? "#8A1538" : "#fff"} strokeWidth={on ? 3 : 1.5} strokeDasharray={on ? undefined : "5 4"} vectorEffect="non-scaling-stroke" className="pointer-events-auto touch-none cursor-pointer" />; })}
        {lines.map((q) => <line key={`${q.way} ${q.i} ${q.a}`} x1={at(...ends(q, q.a))[0] * 100} y1={at(...ends(q, q.a))[1] * 100} x2={at(...ends(q, q.b))[0] * 100} y2={at(...ends(q, q.b))[1] * 100} stroke="transparent" strokeWidth="16" vectorEffect="non-scaling-stroke" className={`pointer-events-auto touch-none ${q.way === "cols" ? "cursor-col-resize" : "cursor-row-resize"}`} onPointerDown={(e) => start(e, { way: q.way, i: q.i, key: `line ${q.way} ${q.i} ${Date.now()}` })} />)}
      </svg>
      {lines.map((q) => <span key={`knob ${q.way} ${q.i} ${q.a}`} aria-hidden="true" data-line={`${q.way} ${q.i}`} className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-white border-2 border-maroon shadow ${q.way === "cols" ? "w-2.5 h-6" : "w-6 h-2.5"}`} style={style(at(...ends(q, (q.a + q.b) / 2)))} />)}
      <button type="button" disabled={!edit.canAdd("cols")} aria-label={t(["Add a column", "إضافة عمود"])} title={t(["Add a column", "إضافة عمود"])} onPointerDown={(e) => e.stopPropagation()} onClick={() => edit.add("cols", true)} className={`${plus} ml-1 -translate-y-1/2 pointer-events-auto`} style={edge(at(area[0] + area[2], area[1] + area[3] / 2))}><FaPlus size={13} aria-hidden="true" /></button>
      <button type="button" disabled={!edit.canAdd("rows")} aria-label={t(["Add a row", "إضافة صف"])} title={t(["Add a row", "إضافة صف"])} onPointerDown={(e) => e.stopPropagation()} onClick={() => edit.add("rows", true)} className={`${plus} mt-1 -translate-x-1/2 pointer-events-auto`} style={edge(at(area[0] + area[2] / 2, area[1] + area[3]))}><FaPlus size={13} aria-hidden="true" /></button>
    </div>
  );
};

export default PartsOverlay;
