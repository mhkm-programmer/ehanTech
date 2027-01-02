import { memo, useEffect, useState } from "react";
import { format } from "./calculators";
import { symbols } from "./drawingSymbols";
import { t } from "../i18n";

const M = ["m", "م"];
const M2 = ["m²", "م²"];

export const lengthOf = (s) => Math.hypot(s.x2 - s.x1, s.y2 - s.y1);
/** Floor coverings a room or box can be filled with: [key, name, tile in metres]. */
export const floorings = [["", ["Plain", "سادة"]], ["tile60", ["Tiles 60 cm", "بلاط 60 سم"]], ["tile30", ["Tiles 30 cm", "بلاط 30 سم"]], ["plank", ["Wood", "خشب"]], ["check", ["Two colours", "لونان"]], ["brick", ["Paving", "إنترلوك"]], ["cross", ["Diagonal", "مائل"]], ["dots", ["Grass or carpet", "عشب أو سجاد"]]];
export const FloorPatterns = ({ k }) => {
  const p = (id, w, h, children) => <pattern id={`floor-${id}`} width={w * k} height={h * k} patternUnits="userSpaceOnUse">{children}</pattern>;
  const look = { fill: "none", stroke: "#3a362f", strokeOpacity: 0.45, strokeWidth: 1.2 };
  return (
    <defs>
      {p("tile60", 0.6, 0.6, <path d={`M0 0H${0.6 * k}M0 0V${0.6 * k}`} {...look} />)}
      {p("tile30", 0.3, 0.3, <path d={`M0 0H${0.3 * k}M0 0V${0.3 * k}`} {...look} />)}
      {p("plank", 1.2, 0.4, <path d={`M0 0H${1.2 * k}M0 ${0.2 * k}H${1.2 * k}M${0.3 * k} 0V${0.2 * k}M${0.9 * k} ${0.2 * k}V${0.4 * k}`} {...look} />)}
      {p("check", 0.8, 0.8, <path d={`M0 0H${0.4 * k}V${0.8 * k}H${0.8 * k}V${0.4 * k}H0Z`} fill="#3a362f" fillOpacity="0.4" />)}
      {p("brick", 0.4, 0.4, <path d={`M0 0H${0.4 * k}M0 ${0.2 * k}H${0.4 * k}M0 0V${0.2 * k}M${0.2 * k} ${0.2 * k}V${0.4 * k}`} {...look} />)}
      {p("cross", 0.5, 0.5, <path d={`M0 0L${0.5 * k} ${0.5 * k}M${0.5 * k} 0L0 ${0.5 * k}`} {...look} />)}
      {p("dots", 0.2, 0.2, <><circle cx={0.05 * k} cy={0.05 * k} r="1.3" fill="#3a362f" fillOpacity="0.5" /><circle cx={0.15 * k} cy={0.15 * k} r="1.3" fill="#3a362f" fillOpacity="0.5" /></>)}
    </defs>
  );
};
export const boxOf = (s) => ({ x: Math.min(s.x1, s.x2), y: Math.min(s.y1, s.y2), w: Math.abs(s.x2 - s.x1), h: Math.abs(s.y2 - s.y1) });

const Mark = ({ mark, k, color, thick }) => {
  const [kind, ...n] = mark;
  const last = n[n.length - 1];
  const solid = last === "f";
  const look = { stroke: color, strokeWidth: thick, strokeDasharray: last === "d" ? "7 5" : undefined, fill: solid ? color : "none" };
  if (kind === "r") return <rect x={n[0] * k} y={n[1] * k} width={Math.max(0, n[2] * k)} height={Math.max(0, n[3] * k)} rx={(typeof n[4] === "number" ? n[4] : 0) * k} {...look} />;
  if (kind === "c") return <ellipse cx={n[0] * k} cy={n[1] * k} rx={Math.max(0, n[2] * k)} ry={Math.max(0, n[3] * k)} {...look} />;
  if (kind === "l") return <line x1={n[0] * k} y1={n[1] * k} x2={n[2] * k} y2={n[3] * k} {...look} />;
  return <path d={n[0]} transform={`scale(${k})`} {...look} strokeWidth={thick / k} strokeDasharray={last === "d" ? `${7 / k} ${5 / k}` : undefined} />;
};

/** Things that are kept by their middle, width and height, and can be turned. */
export const isSolid = (s) => ["item", "own", "plan", "picture"].includes(s?.type);
export const lettersOf = (s) => `${s.bold === false ? 500 : 700} ${s.size || 24}px ${s.font === "serif" ? "Georgia, serif" : s.font === "hand" ? "'Segoe Script', 'Bradley Hand', cursive" : "'Readex Pro', sans-serif"}`;
let pen = null;
/** Width and height of a text, in pixels of the drawing. */
export const textBox = (s) => {
  pen ||= document.createElement("canvas").getContext("2d");
  pen.font = lettersOf(s);
  const rows = (s.text || " ").split("\n");
  return { w: Math.max(20, ...rows.map((r) => pen.measureText(r).width)), h: rows.length * (s.size || 24) * 1.3 };
};
/** A product of the customer's own. Its painter is fetched when there is one. */
const OwnPicture = ({ make, w, h }) => {
  const [url, setUrl] = useState(null);
  useEffect(() => {
    let here = true;
    import("./ownProduct").then(({ pictureOf }) => here && setUrl(pictureOf(make)));
    return () => { here = false; };
  }, [make]);
  return url ? <image href={url} width={w} height={h} preserveAspectRatio="none" /> : <rect width={w} height={h} fill="#F3EFE8" />;
};
const planPath = ({ w, h, deep: d, form }) => ({
  l: `M0 0H${w}V${d}H${d}V${h}H0Z`, u: `M0 0H${w}V${h}H${w - d}V${d}H${d}V${h}H0Z`,
  half: `M0 0H${w}A${w / 2} ${h} 0 0 1 0 0Z`, round: `M0 ${h / 2}A${w / 2} ${h / 2} 0 0 1 ${w} ${h / 2}A${w / 2} ${h / 2} 0 0 1 0 ${h / 2}Z`,
}[form] || `M0 0H${w}V${h}H0Z`);

/** One shape of the drawing. Shapes are kept in metres and drawn at `k` pixels per metre. */
const DrawingShape = memo(({ s, k, small }) => {
  const line = s.thick || 4;
  const label = { fontSize: 20, fill: s.color, textAnchor: "middle", stroke: "#fff", strokeWidth: 5, paintOrder: "stroke", fontFamily: "Readex Pro, sans-serif" };
  // Furniture is read in centimetres, rooms in metres.
  const size = (n) => (small ? `${format(n * 100, 0)} ${t(["cm", "سم"])}` : `${format(n, 2)} ${t(M)}`);

  if (s.type === "item") {
    const found = symbols[s.kind];
    if (!found) return null;
    return (
      <g transform={`translate(${s.x * k} ${s.y * k}) rotate(${s.turn || 0}) scale(${s.flip ? -1 : 1} 1) translate(${(-s.w * k) / 2} ${(-s.h * k) / 2})`}>
        <rect width={s.w * k} height={s.h * k} fill={s.fill || "transparent"} fillOpacity={s.fill ? 0.55 : 0} />
        {found.draw(s.w, s.h).map((mark, i) => <Mark key={i} mark={mark} k={k} color={s.color} thick={s.thick ? s.thick / 2 : 2} />)}
      </g>
    );
  }
  if (isSolid(s)) {
    const [w, h] = [s.w * k, s.h * k];
    return (
      <g transform={`translate(${s.x * k} ${s.y * k}) rotate(${s.turn || 0})`}>
        <g transform={`scale(${s.flip ? -1 : 1} 1) translate(${-w / 2} ${-h / 2})`} opacity={s.fade || 1}>
          {s.type === "own" && <OwnPicture make={s.make} w={w} h={h} />}
          {s.type === "picture" && <image href={s.href} width={w} height={h} preserveAspectRatio="none" style={s.round ? { clipPath: "ellipse(50% 50%)" } : undefined} />}
          {s.type === "picture" && s.frame && <rect width={w} height={h} rx={s.round ? w / 2 : 0} ry={s.round ? h / 2 : 0} fill="none" stroke={s.color} strokeWidth="6" />}
          {s.type === "plan" && <path d={planPath({ ...s, w, h, deep: s.deep * k })} fill={s.fill} stroke="#3A362F" strokeWidth="3" strokeLinejoin="round" />}
          {s.type === "plan" && !["half", "round"].includes(s.form) && (s.cols || []).map((at) => <line key={at} x1={at * w} x2={at * w} y1="0" y2={Math.min(s.deep * k, h)} stroke="#3A362F" strokeOpacity="0.45" strokeWidth="1.5" />)}
        </g>
        {s.type !== "picture" && (
          <>
            <text {...label} fontSize="17" y={-h / 2 - 10}>{size(s.w)}</text>
            <text {...label} fontSize="17" transform={`translate(${-w / 2 - 10} 0) rotate(-90)`}>{size(s.h)}</text>
          </>
        )}
      </g>
    );
  }
  if (s.type === "pen") {
    const points = s.points.map(([x, y]) => `${x * k},${y * k}`).join(" ");
    return (
      <>
        <polyline points={points} fill="none" stroke="transparent" strokeWidth="26" />
        <polyline points={points} fill={s.fill || "none"} fillOpacity="0.5" stroke={s.color} strokeWidth={line} strokeLinecap="round" strokeLinejoin="round" />
      </>
    );
  }
  if (s.type === "text") {
    const { w, h } = textBox(s), high = (s.size || 24) * 1.3;
    return (
      <g transform={`translate(${s.x1 * k} ${s.y1 * k}) rotate(${s.turn || 0})`}>
        <rect x={-w / 2 - 12} y={-h / 2 - 6} width={w + 24} height={h + 12} rx="8" fill={s.back || "transparent"} />
        {s.text.split("\n").map((row, i) => <text key={i} {...label} style={{ font: lettersOf(s) }} stroke={s.back ? "none" : label.stroke} x="0" y={-h / 2 + high * (i + 0.78)}>{row}</text>)}
      </g>
    );
  }

  const mid = [((s.x1 + s.x2) / 2) * k, ((s.y1 + s.y2) / 2) * k];
  const r = lengthOf(s) * k;
  const angle = (Math.atan2(s.y2 - s.y1, s.x2 - s.x1) * 180) / Math.PI;
  const b = boxOf(s);
  const ends = { x1: s.x1 * k, y1: s.y1 * k, x2: s.x2 * k, y2: s.y2 * k };

  if (s.type === "room")
    return (
      <>
        <rect x={b.x * k} y={b.y * k} width={b.w * k} height={b.h * k} fill={s.fill || s.color} fillOpacity={s.fill ? 0.45 : 0.07} stroke={s.color} strokeWidth="8" />
        {s.floor && <rect x={b.x * k} y={b.y * k} width={b.w * k} height={b.h * k} fill={`url(#floor-${s.floor})`} pointerEvents="none" />}
        <text {...label} fontWeight="600" x={mid[0]} y={mid[1] - 4}>{s.text}</text>
        <text {...label} x={mid[0]} y={mid[1] + 22}>{`${format(b.w * b.h, 2)} ${t(M2)}`}</text>
        <text {...label} fontSize="17" x={mid[0]} y={b.y * k - 10}>{size(b.w)}</text>
        <text {...label} fontSize="17" transform={`translate(${b.x * k - 10} ${mid[1]}) rotate(-90)`}>{size(b.h)}</text>
      </>
    );
  if (s.type === "box")
    return (
      <>
        <rect x={b.x * k} y={b.y * k} width={b.w * k} height={b.h * k} fill={s.fill || "transparent"} fillOpacity={s.fill ? 0.55 : 0} stroke={s.color} strokeWidth={line} />
        {s.floor && <rect x={b.x * k} y={b.y * k} width={b.w * k} height={b.h * k} fill={`url(#floor-${s.floor})`} pointerEvents="none" />}
      </>
    );
  if (s.type === "oval")
    return <ellipse cx={mid[0]} cy={mid[1]} rx={(b.w * k) / 2} ry={(b.h * k) / 2} fill={s.fill || "transparent"} fillOpacity={s.fill ? 0.55 : 0} stroke={s.color} strokeWidth={line} />;
  if (s.type === "door")
    // The opening, then the leaf standing open with its swing.
    return (
      <g transform={`translate(${s.x1 * k} ${s.y1 * k}) rotate(${angle})`}>
        <rect x="0" y={-r} width={r} height={r} fill="transparent" />
        <line x1="0" y1="0" x2={r} y2="0" stroke="#fff" strokeWidth="10" />
        <line x1="0" y1="0" x2="0" y2={-r} stroke={s.color} strokeWidth="4" />
        <path d={`M0 ${-r} A${r} ${r} 0 0 1 ${r} 0`} fill="none" stroke={s.color} strokeWidth="2" strokeDasharray="6 5" />
      </g>
    );
  if (s.type === "window")
    return (
      <g transform={`translate(${s.x1 * k} ${s.y1 * k}) rotate(${angle})`}>
        <rect x="0" y="-8" width={r} height="16" fill="#fff" stroke={s.color} strokeWidth="2.5" />
        <line x1="0" y1="0" x2={r} y2="0" stroke={s.color} strokeWidth="2" />
        <rect x="0" y="-16" width={r} height="32" fill="transparent" />
      </g>
    );
  if (s.type === "measure") {
    // A size line with end ticks, as on a workshop drawing.
    const turned = Math.abs(angle) > 90 ? angle + 180 : angle;
    return (
      <>
        <line {...ends} stroke="transparent" strokeWidth="28" />
        <line {...ends} stroke={s.color} strokeWidth="2" />
        <g transform={`translate(${ends.x1} ${ends.y1}) rotate(${angle})`} stroke={s.color} strokeWidth="3"><line x1="-7" y1="7" x2="7" y2="-7" /><line x1={r - 7} y1="7" x2={r + 7} y2="-7" /></g>
        <text {...label} fontSize="19" transform={`translate(${mid[0]} ${mid[1]}) rotate(${turned})`} y="-9">{size(lengthOf(s))}</text>
      </>
    );
  }
  const wall = s.type === "wall";
  return (
    <>
      <line {...ends} stroke="transparent" strokeWidth="28" />
      <line {...ends} stroke={s.color} strokeWidth={wall ? 8 : line} strokeLinecap={wall ? "square" : "round"} strokeDasharray={s.type === "dashed" ? "14 10" : undefined} />
      {s.type === "arrow" && <path transform={`translate(${ends.x2} ${ends.y2}) rotate(${angle})`} d={`M${-10 - line * 2} ${-6 - line}L0 0L${-10 - line * 2} ${6 + line}`} fill="none" stroke={s.color} strokeWidth={line} strokeLinecap="round" strokeLinejoin="round" />}
      {wall && <text {...label} x={mid[0]} y={mid[1] - 12}>{size(lengthOf(s))}</text>}
    </>
  );
});
DrawingShape.displayName = "DrawingShape";

/** A small picture of a symbol, for its button. */
export const SymbolIcon = ({ kind }) => {
  const { w, h, draw } = symbols[kind];
  const k = 100 / Math.max(w, h);
  return (
    <svg viewBox={`-4 -4 ${Math.max(w * k, 30) + 8} ${Math.max(h * k, 14) + 8}`} aria-hidden="true" className="w-full h-10">
      {draw(w, h).map((mark, i) => <Mark key={i} mark={mark} k={k} color="currentColor" thick={1.3} />)}
    </svg>
  );
};

export default DrawingShape;
