import { memo, useMemo, useRef, useState } from "react";
import { FaMinus, FaPlus } from "react-icons/fa";
import { THICK, areaOf, away, heartOf, holeKind, inWall, inside, isRect, newHole, newRoom, rect, roomKind, sizeOf, spanOf, wallsOf } from "./homes";
import { reshapeRoom } from "./homeOps";
import { M2, metres, square, topOf } from "./homeSheet";
import { small } from "./modelWords";
import { t } from "../i18n";

const snap = (n, to = 10) => Math.round(n / to) * to;

/** A piece of furniture from above. */
const Top = memo(({ thing }) => (
  <g opacity="0.85" stroke="#55514B" strokeWidth="0.7">
    {topOf(thing).map((p, i) => (
      <g key={i} transform={`translate(${p.x} ${p.z}) rotate(${-p.turn})`} fill={p.clear ? "#ffffff66" : p.colour}>
        {p.points ? <polygon points={p.points.map((q) => q.join(",")).join(" ")} /> : p.round ? <ellipse rx={p.w / 2} ry={p.d / 2} /> : <rect x={-p.w / 2} y={-p.d / 2} width={p.w} height={p.d} />}
      </g>
    ))}
  </g>
), (a, b) => a.thing.parts === b.thing.parts && a.thing.key === b.thing.key && a.thing.recipe === b.thing.recipe);
Top.displayName = "Top";

const Hole = ({ hole }) => {
  const type = holeKind(hole.kind)[5];
  const w = hole.w / 2;
  return (
    <g transform={`translate(${hole.at[0]} ${hole.at[1]}) rotate(${-hole.turn})`} stroke="#1F1D24" strokeWidth="2.5" fill="none">
      <rect x={-w} y={-THICK / 2 - 1} width={hole.w} height={THICK + 2} fill="#fff" stroke={["window", "sliding", "garage"].includes(type) ? "#1F1D24" : "none"} strokeDasharray={type === "garage" ? "10 7" : undefined} />
      {["window", "sliding"].includes(type) && <path d={`M${-w} 0H${w}`} />}
      {type === "door" && <path d={`M${-w} 0V${hole.w}A${hole.w} ${hole.w} 0 0 0 ${w} 0`} />}
      {type === "double" && <path d={`M${-w} 0V${w}A${w} ${w} 0 0 0 0 0A${w} ${w} 0 0 0 ${w} ${w}V0`} />}
    </g>
  );
};

/**
 * The floor plan: rooms are drawn, moved and pulled here, and doors and furniture put in
 * their places. `tool` is "" to choose and move, "room" or "own" to draw a room, or the kind
 * of a door or window to put in a wall. `onEdit(change, key)` changes the storey.
 */
const HomePlan = ({ floor, below, height, tool, kind, selected, onSelect, onEdit, onTool, className, layers = { sizes: false, names: true, things: true, grid: true }, step = 10, ortho = false, guide = null }) => {
  const svg = useRef(null);
  const held = useRef(null);
  const drags = useRef(0);
  const [draft, setDraft] = useState(null); // the room being drawn: { from, to } or { points, to }
  const [spot, setSpot] = useState({ zoom: 1, x: 0, z: 0 });
  const [frozen, setFrozen] = useState(null);
  const walls = useMemo(() => wallsOf(floor, height, ["white", "#fff"]), [floor, height]);
  const spans = (floor.rooms.length ? floor.rooms : below?.rooms.length ? below.rooms : [{ points: rect(0, 0, 1000, 700) }]).map((r) => spanOf(r.points));
  const [x0, z0, x1, z1] = [0, 1, 2, 3].map((i) => Math[i < 2 ? "min" : "max"](...spans.map((s) => s[i])));
  const pad = Math.max(x1 - x0, z1 - z0) * 0.1 + 60;
  const [w, h] = [(x1 - x0 + pad * 2) / spot.zoom, (z1 - z0 + pad * 2) / spot.zoom];
  const fit = [(x0 + x1) / 2 - w / 2 + spot.x, (z0 + z1) / 2 - h / 2 + spot.z, w, h];
  const view = frozen || fit;
  const unit = Math.max(view[2], view[3]) / 100;

  const room = selected?.kind === "room" && floor.rooms.find((r) => r.id === selected.id);
  const thing = selected?.kind === "thing" && floor.things.find((q) => q.id === selected.id);
  const hole = selected?.kind === "hole" && walls.doors.find((q) => q.id === selected.id);

  const at = (e) => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.current.getScreenCTM().inverse()); return [p.x, p.y]; };
  /** The nearest wall line of another room, or null; `meet` falls back to the 10 cm grid. */
  const lineNear = (n, axis, but) => {
    let best = [18, null];
    for (const r of [...floor.rooms, ...(below?.rooms || [])]) if (r.id !== but) for (const p of r.points) if (Math.abs(p[axis] - n) < best[0]) best = [Math.abs(p[axis] - n), p[axis]];
    return best[1];
  };
  const meet = (n, axis, but) => lineNear(n, axis, but) ?? snap(n, step);
  /** The next corner of a drawn line: straight along or down from the last one when that is asked for. */
  const cornerAt = (p) => { const q = [meet(p[0], 0), meet(p[1], 1)]; const last = draft?.points?.at(-1); if (!ortho || !last) return q; return Math.abs(q[0] - last[0]) > Math.abs(q[1] - last[1]) ? [q[0], last[1]] : [last[0], q[1]]; };
  const on = (p, points) => points.some((a, i) => away(p, a, points[(i + 1) % points.length])[0] < 6);

  const finishOwn = (points) => {
    setDraft(null);
    if (points.length < 3 || areaOf(points) < 5000) return;
    const made = newRoom(kind, points);
    onEdit((f) => ({ ...f, rooms: [...f.rooms, made] }));
    onSelect({ kind: "room", id: made.id });
    onTool("");
  };

  const onDown = (e) => {
    if (e.button) return;
    const p = at(e);
    const mark = e.target.closest("[data-k]")?.dataset;
    svg.current.setPointerCapture(e.pointerId);
    drags.current += 1;
    const key = `plan ${drags.current}`;
    if (tool === "room") { const from = [meet(p[0], 0), meet(p[1], 1)]; setFrozen(fit); setDraft({ from, to: from }); held.current = { k: "draw" }; return; }
    if (tool === "own") {
      const next = cornerAt(p);
      const points = draft?.points || [];
      if (points.length > 2 && Math.hypot(next[0] - points[0][0], next[1] - points[0][1]) < unit * 4) { finishOwn(points); setFrozen(null); return; }
      if (!points.length) setFrozen(fit);
      setDraft({ points: [...points, next], to: next });
      return;
    }
    if (tool) {
      const place = inWall(floor.rooms, p, 120);
      if (place) { const made = newHole(tool, Math.round(place.x), Math.round(place.z)); onEdit((f) => ({ ...f, holes: [...f.holes, made] })); onSelect({ kind: "hole", id: made.id }); onTool(""); }
      return;
    }
    if (!mark) { held.current = { k: "pan", x: e.clientX, y: e.clientY, was: spot }; return; }
    const base = { k: mark.k, id: mark.id, i: Number(mark.i), start: p, key, floor };
    if (["room", "hole", "thing"].includes(mark.k)) onSelect({ kind: mark.k, id: mark.id });
    setFrozen(fit);
    held.current = base;
  };
  const onMove = (e) => {
    const g = held.current;
    const p = at(e);
    if (tool === "own" && draft?.points) { setDraft({ ...draft, to: cornerAt(p) }); return; }
    if (!g) return;
    if (g.k === "draw") { setDraft({ ...draft, to: [meet(p[0], 0), meet(p[1], 1)] }); return; }
    if (g.k === "pan") {
      const k = view[2] / svg.current.clientWidth;
      if (Math.hypot(e.clientX - g.x, e.clientY - g.y) > 4) { g.moved = true; setSpot({ ...g.was, x: g.was.x - (e.clientX - g.x) * k, z: g.was.z - (e.clientY - g.y) * k }); }
      return;
    }
    const by = [p[0] - g.start[0], p[1] - g.start[1]];
    if (!g.moved && Math.hypot(...by) < unit * 0.8) return;
    g.moved = true;
    const was = g.floor;
    if (g.k === "thing") {
      // Everything that is chosen moves together.
      const mine = selected?.ids?.includes(g.id) ? selected.ids : [g.id];
      onEdit((f) => ({ ...f, things: f.things.map((o) => { const q = mine.includes(o.id) && was.things.find((k) => k.id === o.id); return q ? { ...o, x: snap(q.x + by[0], Math.min(step, 5)), z: snap(q.z + by[1], Math.min(step, 5)) } : o; }) }), g.key);
    } else if (g.k === "turn") {
      const q = was.things.find((o) => o.id === g.id);
      let turn = (Math.atan2(p[0] - q.x, p[1] - q.z) * 180) / Math.PI;
      turn = Math.abs(turn - snap(turn, 45)) < 6 ? snap(turn, 45) : Math.round(turn);
      onEdit((f) => ({ ...f, things: f.things.map((o) => (o.id === g.id ? { ...o, turn } : o)) }), g.key);
    } else if (g.k === "hole") {
      const place = inWall(was.rooms, p, 400);
      if (place) onEdit((f) => ({ ...f, holes: f.holes.map((o) => (o.id === g.id ? { ...o, x: Math.round(place.x), z: Math.round(place.z) } : o)) }), g.key);
    } else if (g.k === "room") {
      const r = was.rooms.find((o) => o.id === g.id);
      // The side that comes nearest to another room's wall is put right on it.
      const pull = [0, 1].map((axis) => {
        const span = spanOf(r.points);
        const found = [span[axis], span[axis + 2]].map((n) => { const to = lineNear(n + by[axis], axis, r.id); return to === null ? null : to - n; }).filter((n) => n !== null).sort((q, o) => Math.abs(q - by[axis]) - Math.abs(o - by[axis]));
        return found[0] ?? snap(span[axis] + by[axis], step) - span[axis];
      });
      const shift = ([x, z]) => [x + pull[0], z + pull[1]];
      const moveHole = (o) => on([o.x, o.z], r.points);
      onEdit((f) => ({
        ...f,
        rooms: f.rooms.map((o) => (o.id === r.id ? { ...o, points: r.points.map(shift) } : o)),
        holes: was.holes.map((o) => (moveHole(o) ? { ...o, x: o.x + pull[0], z: o.z + pull[1] } : o)),
        things: was.things.map((o) => (inside([o.x, o.z], r.points) ? { ...o, x: o.x + pull[0], z: o.z + pull[1] } : o)),
      }), g.key);
    } else {
      const r = was.rooms.find((o) => o.id === g.id);
      const points = r.points.map((q) => [...q]);
      const j = (g.i + 1) % points.length;
      if (g.k === "corner") points[g.i] = [meet(points[g.i][0] + by[0], 0, r.id), meet(points[g.i][1] + by[1], 1, r.id)];
      else {
        // An edge moves straight out or in.
        const [a, b] = [points[g.i], points[j]];
        const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
        const n = [-(b[1] - a[1]) / long, (b[0] - a[0]) / long];
        let far = by[0] * n[0] + by[1] * n[1];
        for (const axis of [0, 1]) if (Math.abs(n[axis]) > 0.999) far = (meet(a[axis] + far * n[axis], axis, r.id) - a[axis]) * n[axis];
        for (const q of [a, b]) { q[0] += n[0] * far; q[1] += n[1] * far; }
      }
      const next = reshapeRoom(was, r.id, points);
      if (next !== was) onEdit((f) => ({ ...f, rooms: f.rooms.map((o) => (o.id === r.id ? { ...o, points } : o)), holes: next.holes }), g.key);
    }
  };
  const onUp = () => {
    const g = held.current;
    held.current = null;
    if (g?.k === "draw") {
      const [[a, b], [c, d]] = [draft.from, draft.to];
      if (Math.abs(a - c) > 60 && Math.abs(b - d) > 60) finishOwn(rect(Math.min(a, c), Math.min(b, d), Math.max(a, c), Math.max(b, d)));
      setDraft(null);
    }
    if (g?.k === "pan" && !g.moved) onSelect(null);
    if (g?.k === "edge" && !g.moved) {
      // The first tap chooses the wall, the next one the door or window under it.
      const under = selected?.side === g.i && walls.doors.find((q) => Math.hypot(q.at[0] - g.start[0], q.at[1] - g.start[1]) < q.w / 2 + 5);
      onSelect(under ? { kind: "hole", id: under.id } : { kind: "room", id: g.id, side: g.i });
    }
    if (tool !== "own") setFrozen(null);
  };
  const text = (points) => points.map((p) => p.join(",")).join(" ");
  const drawing = draft && (draft.points ? [...draft.points, draft.to] : rect(draft.from[0], draft.from[1], draft.to[0], draft.to[1]));
  const label = Math.min(unit * 2.6, 34);
  const grip = { r: unit * 1.7, fill: "#fff", stroke: "#8A1538", strokeWidth: unit * 0.45 };

  return (
    <div className={`relative ${className}`}>
      <svg ref={svg} dir="ltr" viewBox={view.join(" ")} role="group" aria-label={t(["Floor plan", "المخطط"])} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} onDoubleClick={() => { if (tool === "own" && draft?.points) { finishOwn(draft.points.slice(0, -1)); setFrozen(null); } }} className={`w-full h-full bg-white touch-none select-none ${tool ? "cursor-crosshair" : "cursor-grab"}`}>
        <defs>
          <pattern id="plan-grid" width="100" height="100" patternUnits="userSpaceOnUse"><path d="M100 0H0V100" fill="none" stroke="#E3E0DA" strokeWidth={unit * 0.12} /></pattern>
        </defs>
        {layers.grid && <rect x={view[0] - view[2]} y={view[1] - view[3]} width={view[2] * 3} height={view[3] * 3} fill="url(#plan-grid)" />}
        {guide?.picture && <image href={guide.picture} x="0" y="0" width={guide.w} height={guide.h} opacity={guide.fade} preserveAspectRatio="none" pointerEvents="none" />}
        {guide?.lines && <path d={guide.lines.map((l) => `M${l.map((p) => p.join(" ")).join("L")}`).join("")} fill="none" stroke="#2F6DB5" strokeWidth={unit * 0.18} pointerEvents="none" />}
        {below && floor.rooms.length < 40 && below.rooms.filter((r) => r.walls === "full").map((r) => <polygon key={r.id} points={text(r.points)} fill="none" stroke="#B9B4AA" strokeWidth={unit * 0.35} strokeDasharray={`${unit} ${unit}`} />)}
        {[...floor.rooms].sort((a, b) => areaOf(b.points) - areaOf(a.points)).map((r) => <polygon key={r.id} data-k="room" data-id={r.id} points={text(r.points)} fill={roomKind(r.kind)[5]} fillOpacity={guide?.picture ? 0.35 : 1} stroke={r.walls === "none" ? "#A19C92" : "none"} strokeWidth={unit * 0.3} strokeDasharray={`${unit} ${unit * 0.8}`} className={tool ? "" : "cursor-move"} />)}
        <g pointerEvents={tool ? "none" : undefined}>
          {layers.things && floor.things.map((q) => <g key={q.id} data-k="thing" data-id={q.id} transform={`translate(${q.x} ${q.z}) rotate(${-q.turn})`} className="cursor-move"><Top thing={q} /></g>)}
        </g>
        <g pointerEvents="none" fill="#1F1D24">
          {walls.pieces.map((p, i) => <rect key={i} x={-p.long / 2} y={-(p.rail ? 2.5 : p.thick / 2 + 0.3)} width={p.long} height={p.rail ? 5 : p.thick + 0.6} transform={`translate(${p.at.join(" ")}) rotate(${-p.turn})`} />)}
          {walls.posts.map((p, i) => <rect key={i} x={p.at[0] - THICK / 2} y={p.at[1] - THICK / 2} width={THICK} height={THICK} />)}
        </g>
        {walls.doors.map((q) => <g key={q.id} data-k="hole" data-id={q.id} className="cursor-move"><Hole hole={q} /><rect x={q.at[0] - Math.max(q.w / 2, unit * 2)} y={q.at[1] - Math.max(THICK, unit * 2)} width={Math.max(q.w, unit * 4)} height={Math.max(THICK, unit * 2) * 2} transform={`rotate(${-q.turn} ${q.at.join(" ")})`} fill="transparent" /></g>)}
        <g pointerEvents="none" textAnchor="middle" fontSize={label} fill="#1F1D24" stroke="#fff" strokeWidth={label * 0.22} paintOrder="stroke" strokeLinejoin="round">
          {layers.names && floor.rooms.map((r) => { const [x, z] = heartOf(r.points); const [a, b, c, d] = spanOf(r.points); return (c - a > label * 5 || room === r) && <g key={r.id}><text x={x} y={z} fontWeight="700">{t(r.name)}</text><text x={x} y={z + label * 1.2} fontSize={label * 0.85}>{square(areaOf(r.points))} {t(M2)}{isRect(r.points) && (c - a > label * 9 || room === r) ? `  ${metres(c - a)}×${metres(d - b)}` : ""}</text></g>; })}
        </g>

        {layers.sizes && (
          <g pointerEvents="none" textAnchor="middle" fontSize={Math.min(unit * 1.9, 22)} fontWeight="600" fill="#1D3E9C" stroke="#fff" strokeWidth={unit * 0.4} paintOrder="stroke">
            {floor.rooms.map((r) => {
              const turn = r.points.reduce((sum, [a, b], i) => { const [c, d] = r.points[(i + 1) % r.points.length]; return sum + a * d - c * b; }, 0) > 0 ? 1 : -1;
              return r.points.map((p, i) => {
                const q = r.points[(i + 1) % r.points.length];
                const long = Math.hypot(q[0] - p[0], q[1] - p[1]);
                if (long < unit * 7) return null;
                const far = THICK / 2 + unit * 1.6;
                const at2 = [(p[0] + q[0]) / 2 - ((q[1] - p[1]) / long) * turn * far, (p[1] + q[1]) / 2 + ((q[0] - p[0]) / long) * turn * far];
                let angle = (Math.atan2(q[1] - p[1], q[0] - p[0]) * 180) / Math.PI;
                if (angle > 90.1) angle -= 180; else if (angle < -89.9) angle += 180;
                return <text key={`${r.id}${i}`} transform={`translate(${at2.join(" ")}) rotate(${angle})`} dominantBaseline="central">{Math.round(long)}</text>;
              });
            })}
          </g>
        )}

        {room && !tool && (
          <g>
            <polygon points={text(room.points)} fill="none" stroke="#8A1538" strokeWidth={unit * 0.6} pointerEvents="none" />
            {room.points[selected.side] && <path d={`M${room.points[selected.side].join(" ")}L${room.points[(selected.side + 1) % room.points.length].join(" ")}`} stroke="#8A1538" strokeWidth={unit * 1.8} pointerEvents="none" />}
            {room.points.map((p, i) => { const q = room.points[(i + 1) % room.points.length]; return <circle key={i} data-k="edge" data-id={room.id} data-i={i} cx={(p[0] + q[0]) / 2} cy={(p[1] + q[1]) / 2} {...grip} className={Math.abs(p[0] - q[0]) < 1 ? "cursor-ew-resize" : "cursor-ns-resize"} />; })}
            {!isRect(room.points) && room.points.map((p, i) => <circle key={`c${i}`} data-k="corner" data-id={room.id} data-i={i} cx={p[0]} cy={p[1]} {...grip} fill="#8A1538" stroke="#fff" className="cursor-move" />)}
          </g>
        )}
        {thing && !tool && (() => {
          const [tw, , td] = sizeOf(thing);
          return (
            <g transform={`translate(${thing.x} ${thing.z}) rotate(${-thing.turn})`}>
              <rect x={-tw / 2 - 3} y={-td / 2 - 3} width={tw + 6} height={td + 6} fill="none" stroke="#8A1538" strokeWidth={unit * 0.5} pointerEvents="none" />
              <path d={`M0 ${td / 2 + 3}v${unit * 4}`} stroke="#8A1538" strokeWidth={unit * 0.4} pointerEvents="none" />
              <circle data-k="turn" data-id={thing.id} cx="0" cy={td / 2 + 3 + unit * 5} {...grip} fill="#8A1538" stroke="#fff" className="cursor-grab"><title>{t(["Turn", "تدوير"])}</title></circle>
            </g>
          );
        })()}
        {selected?.ids?.length > 1 && floor.things.filter((q) => q !== thing && selected.ids.includes(q.id)).map((q) => { const [tw, , td] = sizeOf(q); return <rect key={q.id} x={-tw / 2 - 3} y={-td / 2 - 3} width={tw + 6} height={td + 6} transform={`translate(${q.x} ${q.z}) rotate(${-q.turn})`} fill="none" stroke="#8A1538" strokeWidth={unit * 0.5} pointerEvents="none" />; })}
        {hole && !tool && <rect x={-hole.w / 2 - 4} y={-THICK} width={hole.w + 8} height={THICK * 2} transform={`translate(${hole.at.join(" ")}) rotate(${-hole.turn})`} fill="none" stroke="#8A1538" strokeWidth={unit * 0.6} pointerEvents="none" />}
        {drawing && (
          <g pointerEvents="none">
            <polygon points={text(drawing)} fill="#8A1538" fillOpacity="0.15" stroke="#8A1538" strokeWidth={unit * 0.5} />
            {draft.points && <circle cx={draft.points[0][0]} cy={draft.points[0][1]} {...grip} r={unit * 2.2} />}
            <text x={draft.to[0]} y={draft.to[1] - unit * 2} fontSize={unit * 3} textAnchor="middle" fontWeight="700" fill="#8A1538">{draft.points ? metres(Math.hypot(draft.to[0] - draft.points.at(-1)[0], draft.to[1] - draft.points.at(-1)[1])) : `${metres(Math.abs(draft.to[0] - draft.from[0]))} × ${metres(Math.abs(draft.to[1] - draft.from[1]))}`}</text>
          </g>
        )}
      </svg>
      <div className="absolute bottom-2 end-2 flex gap-1.5">
        <button type="button" aria-label={t(["Zoom in", "تكبير"])} onClick={() => setSpot({ ...spot, zoom: Math.min(spot.zoom * 1.3, 8) })} className={small}><FaPlus size={12} aria-hidden="true" /></button>
        <button type="button" aria-label={t(["Zoom out", "تصغير"])} onClick={() => setSpot({ ...spot, zoom: Math.max(spot.zoom / 1.3, 0.4) })} className={small}><FaMinus size={12} aria-hidden="true" /></button>
        <button type="button" onClick={() => setSpot({ zoom: 1, x: 0, z: 0 })} className={small}>{t(["Show all", "عرض الكل"])}</button>
      </div>
      {tool === "own" && draft?.points?.length > 2 && <button type="button" onClick={() => { finishOwn(draft.points); setFrozen(null); }} className={`${small} absolute top-2 start-2 !bg-maroon !text-white`}>{t(["Finish the room", "إنهاء الغرفة"])}</button>}
    </div>
  );
};

export default HomePlan;
