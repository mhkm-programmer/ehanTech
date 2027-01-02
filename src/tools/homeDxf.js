// Floor plans to and from AutoCAD: DXF files with the walls, openings, furniture and words on
// layers of their own. Sizes in the file are millimetres. Walls have their height, so the drawing also stands up in 3D.

import { areaOf, heartOf, isRect, newRoom, rect, spanOf, wallsOf } from "./homes";
import { topOf } from "./homeSheet";

const layers = [["WALLS", 7], ["ROOMS", 8], ["DOORS", 30], ["WINDOWS", 5], ["FURNITURE", 9], ["TEXT", 3], ["DIMENSIONS", 1]];
const plain = (text) => String(text).replace(/[\r\n]+/g, " ").replace(/[^\x20-\x7E]/g, (c) => `\\U+${c.charCodeAt(0).toString(16).toUpperCase().padStart(4, "0")}`);

/** One storey as a DXF file (AutoCAD R12 and everything after it). */
export const toDxf = (floor, height) => {
  const out = [];
  const put = (...pairs) => { for (let i = 0; i < pairs.length; i += 2) out.push(String(pairs[i]), String(pairs[i + 1])); };
  const mm = (n) => Math.round(n * 100) / 10;
  const line = (points, layer, { closed = true, up = 0, high = 0 } = {}) => {
    put(0, "POLYLINE", 8, layer, 66, 1, 70, closed ? 1 : 0, 10, 0, 20, 0, 30, mm(up), ...(high ? [39, mm(high)] : []));
    for (const [x, z] of points) put(0, "VERTEX", 8, layer, 10, mm(x), 20, mm(-z), 30, mm(up));
    put(0, "SEQEND", 8, layer);
  };
  const words = (text, x, z, tall, layer, turn = 0) => put(0, "TEXT", 8, layer, 10, mm(x), 20, mm(-z), 30, 0, 40, mm(tall), 1, plain(text), 50, turn, 72, 1, 11, mm(x), 21, mm(-z), 31, 0);
  /** The corners of a turned rectangle. */
  const corners = ([x, z], turn, w, d) => { const a = (turn * Math.PI) / 180; const [c, s] = [Math.cos(a), Math.sin(a)]; return [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]].map(([p, q]) => [x + p * c + q * s, z - p * s + q * c]); };

  put(0, "SECTION", 2, "HEADER", 9, "$ACADVER", 1, "AC1009", 9, "$INSUNITS", 70, 4, 0, "ENDSEC");
  put(0, "SECTION", 2, "TABLES", 0, "TABLE", 2, "LAYER", 70, layers.length);
  for (const [name, colour] of layers) put(0, "LAYER", 2, name, 70, 0, 62, colour, 6, "CONTINUOUS");
  put(0, "ENDTAB", 0, "ENDSEC", 0, "SECTION", 2, "ENTITIES");
  const walls = wallsOf(floor, height, ["white", "#fff"]);
  for (const p of walls.pieces) line(corners(p.at, p.turn, p.long, p.thick), "WALLS", { up: p.y, high: p.high });
  for (const p of walls.posts) line(corners(p.at, 0, 15, 15), "WALLS", { high: height });
  for (const h of walls.doors) {
    const layer = /window|glass/.test(h.kind) ? "WINDOWS" : "DOORS";
    line(corners(h.at, h.turn, h.w, layer === "WINDOWS" ? 6 : 15), layer, { up: h.y, ...(layer === "WINDOWS" && { high: h.h }) });
    if (h.kind === "door") { const a = (h.turn * Math.PI) / 180; const at = (p, q) => [h.at[0] + p * Math.cos(a) + q * Math.sin(a), h.at[1] - p * Math.sin(a) + q * Math.cos(a)]; line([at(-h.w / 2, 0), ...Array.from({ length: 13 }, (_, i) => { const b = (i * Math.PI) / 24; return at(-h.w / 2 + h.w * Math.sin(b), h.w * Math.cos(b)); }), at(h.w / 2, 0)], layer, { closed: false }); }
  }
  for (const r of floor.rooms) {
    line(r.points, "ROOMS");
    const [x, z] = heartOf(r.points);
    words(r.name[0], x, z, 18, "TEXT");
    words(`${(areaOf(r.points) / 10000).toFixed(1)} m2`, x, z + 28, 14, "TEXT");
    const turn = r.points.reduce((s, [px, pz], i) => { const [qx, qz] = r.points[(i + 1) % r.points.length]; return s + px * qz - qx * pz; }, 0) > 0 ? 1 : -1;
    r.points.forEach(([ax, az], i) => {
      const [bx, bz] = r.points[(i + 1) % r.points.length];
      const long = Math.hypot(bx - ax, bz - az);
      if (long < 50) return;
      const n = [(-(bz - az) / long) * turn, ((bx - ax) / long) * turn];
      let angle = (-Math.atan2(bz - az, bx - ax) * 180) / Math.PI;
      if (angle > 90.1) angle -= 180; else if (angle < -89.9) angle += 180;
      words(String(Math.round(long * 10)), (ax + bx) / 2 + n[0] * 22, (az + bz) / 2 + n[1] * 22, 11, "DIMENSIONS", Math.round(angle * 10) / 10);
    });
  }
  for (const thing of floor.things) for (const p of topOf(thing)) {
    const a = (thing.turn * Math.PI) / 180;
    const at = ([x, z]) => [thing.x + x * Math.cos(a) + z * Math.sin(a), thing.z - x * Math.sin(a) + z * Math.cos(a)];
    const b = (p.turn * Math.PI) / 180;
    const own = p.points || (p.round ? Array.from({ length: 16 }, (_, i) => [(Math.cos((i * Math.PI) / 8) * p.w) / 2, (Math.sin((i * Math.PI) / 8) * p.d) / 2]) : [[-p.w / 2, -p.d / 2], [p.w / 2, -p.d / 2], [p.w / 2, p.d / 2], [-p.w / 2, p.d / 2]]);
    line(own.map(([x, z]) => at([p.x + x * Math.cos(b) + z * Math.sin(b), p.z - x * Math.sin(b) + z * Math.cos(b)])), "FURNITURE");
  }
  put(0, "ENDSEC", 0, "EOF");
  return out.join("\r\n");
};

/** The lines of a DXF file: { shapes: [{ points, closed, layer }], scale to centimetres }. Throws when it is not one. */
export const readDxf = (text) => {
  const rows = text.split(/\r\n|\r|\n/);
  if (!rows.some((r) => r.trim() === "SECTION") || rows.length > 4000000) throw new Error("not a dxf");
  const pairs = [];
  for (let i = 0; i + 1 < rows.length; i += 2) pairs.push([Number(rows[i]), rows[i + 1].trim()]);
  const unitAt = pairs.findIndex(([, v]) => v === "$INSUNITS");
  const unit = unitAt >= 0 ? Number(pairs[unitAt + 1]?.[1]) : 0;
  const shapes = [];
  let [now, line, on] = [null, null, false];
  const end = () => {
    if (now?.type === "LINE" && now.x.length && now.x2.length) shapes.push({ layer: now.layer, closed: false, points: [[now.x[0], -now.y[0]], [now.x2[0], -now.y2[0]]] });
    if (now?.type === "LWPOLYLINE" && now.x.length > 1) shapes.push({ layer: now.layer, closed: Boolean(now.flags & 1), points: now.x.map((x, i) => [x, -now.y[i]]) });
    if (now?.type === "VERTEX" && line && now.x.length) line.points.push([now.x[0], -now.y[0]]);
    if (now?.type === "POLYLINE") line = { layer: now.layer, closed: Boolean(now.flags & 1), points: [] };
    if (now?.type === "SEQEND" && line) { if (line.points.length > 1) shapes.push(line); line = null; }
    now = null;
  };
  pairs.forEach(([code, value], i) => {
    if (code === 2 && pairs[i - 1]?.[1] === "SECTION") on = value === "ENTITIES";
    if (!on) return;
    if (code === 0) { end(); now = { type: value, layer: "", flags: 0, x: [], y: [], x2: [], y2: [] }; return; }
    if (!now) return;
    if (code === 8) now.layer = value.toUpperCase();
    else if (code === 70) now.flags = Number(value);
    else if ({ 10: "x", 20: "y", 11: "x2", 21: "y2" }[code]) now[{ 10: "x", 20: "y", 11: "x2", 21: "y2" }[code]].push(Number(value));
  });
  end();
  const good = shapes.filter((s) => s.points.flat().every(Number.isFinite)).slice(0, 20000);
  if (!good.length) throw new Error("no lines");
  const [x0, , x1] = spanOf(good.flatMap((s) => s.points));
  // Without a unit in the file its size tells: a building is more than 3 m and less than 300 m wide.
  const scale = { 1: 2.54, 2: 30.48, 4: 0.1, 5: 1, 6: 100 }[unit] || (x1 - x0 > 3000 ? 0.1 : x1 - x0 > 300 ? 1 : 100);
  return { shapes: good.map((s) => ({ ...s, points: s.points.map((p) => p.map((n) => n * scale)) })) };
};

/** Rooms from the closed shapes of a drawing, moved to begin at 0,0. The other lines stay as a guide to draw over. */
export const roomsFrom = ({ shapes }) => {
  const [x0, z0] = spanOf(shapes.flatMap((s) => s.points));
  const moved = shapes.map((s) => ({ ...s, points: s.points.map(([x, z]) => [Math.round((x - x0) * 10) / 10, Math.round((z - z0) * 10) / 10]) }));
  const named = moved.filter((s) => /ROOM|SPACE|AREA/.test(s.layer));
  const rooms = (named.length ? named : moved).filter((s) => {
    const same = s.points.length > 3 && Math.hypot(s.points[0][0] - s.points.at(-1)[0], s.points[0][1] - s.points.at(-1)[1]) < 1;
    if (!s.closed && !same) return false;
    const [a, b, c, d] = spanOf(s.points);
    return areaOf(s.points) > 12000 && Math.min(c - a, d - b) > 80 && s.points.length < 60;
  }).slice(0, 80).map((s) => { const points = s.points.filter((p, i) => { const q = s.points[(i + 1) % s.points.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 1; }); return newRoom("living", isRect(points) ? rect(...spanOf(points)) : points); });
  return { rooms, lines: moved.map((s) => (s.closed ? [...s.points, s.points[0]] : s.points)) };
};
