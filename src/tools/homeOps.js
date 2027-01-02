// Changing the pieces of a home one by one: rooms and their walls, doors and windows, and
// furniture. Each function takes a storey and gives a new one. Nothing here needs a browser.
// Homes are described in homes.js.

import { boundsOfAll, copyParts, newId, newPart, kinds, lookOf } from "./modelParts";
import { cutAt, cutInto, spin } from "./partTools";
import { SLAB, areaOf, away, flight, homed, inWall, inside, newHole, partsOf, sizeOf, spanOf, thingFrom } from "./homes";

const NEAR = 4; // walls this close are the same one
const rad = (n) => (n * Math.PI) / 180;
const same = (p, q, near = 0.5) => Math.hypot(p[0] - q[0], p[1] - q[1]) <= near;
const edgesOf = (points) => points.map((p, i) => [p, points[(i + 1) % points.length]]);
const onEdge = (p, points, near = 8) => edgesOf(points).some(([a, b]) => away(p, a, b)[0] < near);
const signed = (points) => points.reduce((sum, [x, z], i) => { const [a, b] = points[(i + 1) % points.length]; return sum + x * b - a * z; }, 0);
const facing = (points) => (signed(points) < 0 ? [...points].reverse() : points);
/** Leaves out points that lie on a straight line between their neighbours. */
const tidy = (points) => {
  const made = points.filter((p, i) => !same(p, points[(i + 1) % points.length]));
  return made.filter((p, i) => { const [a, b] = [made.at(i - 1), made[(i + 1) % made.length]]; return Math.abs((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) > Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.5; });
};
/** The outlines that are left when lines walked both ways fall away: how rooms are joined and cut. */
const loopsOf = (edges) => {
  const points = edges.flat();
  const all = edges.flatMap(([a, b]) => {
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (long < 0.5) return [];
    const on = points.filter((p) => away(p, a, b)[0] < 0.5 && !same(p, a) && !same(p, b)).sort((p, q) => Math.hypot(p[0] - a[0], p[1] - a[1]) - Math.hypot(q[0] - a[0], q[1] - a[1])).filter((p, i, list) => !i || !same(p, list[i - 1]));
    const line = [a, ...on, b];
    return line.slice(1).map((p, i) => [line[i], p]);
  });
  const left = [];
  for (const e of all) { const i = left.findIndex((o) => same(o[0], e[1]) && same(o[1], e[0])); if (i < 0) left.push(e); else left.splice(i, 1); }
  const loops = [];
  while (left.length) {
    const [first] = left.splice(0, 1);
    const loop = [first[0]];
    let end = first[1];
    while (!same(end, first[0])) {
      const i = left.findIndex((e) => same(e[0], end));
      if (i < 0) return [];
      loop.push(left[i][0]);
      [[, end]] = left.splice(i, 1);
    }
    loops.push(tidy(loop));
  }
  return loops.filter((l) => l.length > 2);
};
const clip = (points, axis, at, side) => {
  const made = [];
  const keep = (p) => (p[axis] - at) * side >= 0;
  points.forEach((p, i) => {
    const q = points[(i + 1) % points.length];
    if (keep(p)) made.push(p);
    if (keep(p) !== keep(q)) { const k = (at - p[axis]) / (q[axis] - p[axis]); made.push(axis === 0 ? [at, p[1] + (q[1] - p[1]) * k] : [p[0] + (q[0] - p[0]) * k, at]); }
  });
  return made.length > 2 ? loopsOf(edgesOf(facing(made))) : [];
};

/* ── Rooms ────────────────────────────────────────────────── */

/** Gives a room other points; its doors move with the walls they are in. */
export const reshapeRoom = (floor, id, points) => {
  const room = floor.rooms.find((r) => r.id === id);
  if (areaOf(points) < 6000) return floor;
  const holes = points.length !== room.points.length ? floor.holes : floor.holes.map((o) => {
    const edge = room.points.findIndex((a, i) => away([o.x, o.z], a, room.points[(i + 1) % room.points.length])[0] < 6);
    if (edge < 0) return o;
    const j = (edge + 1) % points.length;
    const [a, b, c, d] = [room.points[edge], room.points[j], points[edge], points[j]];
    const share = Math.hypot(o.x - a[0], o.z - a[1]) / Math.hypot(b[0] - a[0], b[1] - a[1]);
    // Doors stay where they are along a wall that only gets longer.
    const line = Math.abs((c[0] - a[0]) * (b[1] - a[1]) - (c[1] - a[1]) * (b[0] - a[0])) < 1 && Math.abs((d[0] - a[0]) * (b[1] - a[1]) - (d[1] - a[1]) * (b[0] - a[0])) < 1;
    return line && away([o.x, o.z], c, d)[0] < 6 ? o : { ...o, x: c[0] + (d[0] - c[0]) * share, z: c[1] + (d[1] - c[1]) * share };
  });
  return { ...floor, rooms: floor.rooms.map((r) => (r.id === id ? { ...r, points } : r)), holes };
};
/** Moves one wall of a room straight out (a positive number) or in. */
export const pushWall = (floor, id, side, far) => {
  const { points } = floor.rooms.find((r) => r.id === id);
  const j = (side + 1) % points.length;
  const [a, b] = [points[side], points[j]];
  const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
  let n = [-(b[1] - a[1]) / long, (b[0] - a[0]) / long];
  if (inside([(a[0] + b[0]) / 2 + n[0] * 3, (a[1] + b[1]) / 2 + n[1] * 3], points)) n = n.map((v) => -v);
  return reshapeRoom(floor, id, points.map((p, i) => (i === side || i === j ? [Math.round(p[0] + n[0] * far), Math.round(p[1] + n[1] * far)] : p)));
};
/** Puts a corner in the middle of a wall, so that it can go two ways. */
export const addCorner = (room, side) => {
  const [p, q] = [room.points[side], room.points[(side + 1) % room.points.length]];
  const sides = Object.fromEntries(Object.entries(room.sides || {}).flatMap(([i, s]) => (Number(i) === side ? [[side, s], [side + 1, s]] : [[Number(i) > side ? Number(i) + 1 : i, s]])));
  return { points: [...room.points.slice(0, side + 1), [Math.round((p[0] + q[0]) / 2), Math.round((p[1] + q[1]) / 2)], ...room.points.slice(side + 1)], sides };
};
/** Takes away the corner at the start of a wall. */
export const dropCorner = (room, side) => {
  if (room.points.length < 4) return {};
  const points = room.points.filter((_, i) => i !== side);
  if (areaOf(points) < 6000) return {};
  const sides = Object.fromEntries(Object.entries(room.sides || {}).filter(([i]) => Number(i) !== side).map(([i, s]) => [Number(i) > side ? Number(i) - 1 : i, s]));
  return { points, sides };
};
/** Cuts a room into equal rooms (`count`), or in two at a distance from its left or back wall. `between` is the kind of door put in each new wall, or "". */
export const splitRoom = (floor, id, { axis, count = 2, at, between = "door" }) => {
  const room = floor.rooms.find((r) => r.id === id);
  const span = spanOf(room.points);
  const long = span[axis + 2] - span[axis];
  const cuts = at ? [span[axis] + at] : Array.from({ length: count - 1 }, (_, i) => Math.round(span[axis] + (long * (i + 1)) / count));
  let pieces = [room.points];
  for (const cut of cuts) pieces = pieces.flatMap((points) => { const two = [...clip(points, axis, cut, -1), ...clip(points, axis, cut, 1)]; return two.length > 1 ? two : [points]; });
  if (pieces.length < 2 || pieces.some((p) => areaOf(p) < 6000)) return null;
  const rooms = pieces.map((points, i) => ({ ...room, sides: undefined, id: i ? newId("r") : room.id, points, name: i ? room.name.map((n) => `${n} ${i + 1}`) : room.name }));
  const holes = [];
  if (between) for (const cut of cuts) {
    // The longest stretch of the new wall takes the door.
    const lines = pieces.flatMap((points) => edgesOf(points).filter(([a, b]) => Math.abs(a[axis] - cut) < 1 && Math.abs(b[axis] - cut) < 1)).sort((a, b) => Math.hypot(b[0][0] - b[1][0], b[0][1] - b[1][1]) - Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]));
    if (!lines.length) continue;
    const [a, b] = lines[0];
    const wide = Math.hypot(a[0] - b[0], a[1] - b[1]);
    const made = newHole(between, Math.round((a[0] + b[0]) / 2), Math.round((a[1] + b[1]) / 2));
    if (wide > 90) holes.push({ ...made, w: Math.min(made.w, wide - 40) });
  }
  const i = floor.rooms.indexOf(room);
  return { floor: { ...floor, rooms: [...floor.rooms.slice(0, i), ...rooms, ...floor.rooms.slice(i + 1)], holes: [...floor.holes, ...holes] }, ids: rooms.map((r) => r.id) };
};
/** One room out of two that stand wall to wall, or null. The first keeps its name and materials. */
export const mergeRooms = (floor, id, other) => {
  const [one, two] = [id, other].map((k) => floor.rooms.find((r) => r.id === k));
  const a = facing(one.points);
  // Corners and lines that nearly meet are put right on each other.
  const b = facing(two.points).map((p) => {
    const corner = a.find((q) => same(p, q, NEAR));
    if (corner) return corner;
    const edge = edgesOf(a).find(([q, r]) => away(p, q, r)[0] < NEAR);
    return edge ? away(p, ...edge)[1] : p;
  });
  const loops = loopsOf([...edgesOf(a), ...edgesOf(b)]);
  if (loops.length !== 1 || Math.abs(areaOf(loops[0]) - areaOf(a) - areaOf(b)) > 500) return null;
  const [points] = loops;
  return {
    ...floor, rooms: floor.rooms.filter((r) => r.id !== other).map((r) => (r.id === id ? { ...r, sides: undefined, points } : r)),
    // The doors of the wall that is gone go with it.
    holes: floor.holes.filter((h) => { const p = [h.x, h.z]; return !(onEdge(p, one.points) && onEdge(p, two.points)) || onEdge(p, points); }),
  };
};
/** The rooms that can be merged with one. */
export const besideRoom = (floor, id) => floor.rooms.filter((r) => r.id !== id && mergeRooms(floor, id, r.id));
const held = (floor, room) => ({ holes: floor.holes.filter((h) => onEdge([h.x, h.z], room.points)), things: floor.things.filter((q) => inside([q.x, q.z], room.points)) });
/** The same room again beside the others, with its doors and furniture. */
export const copyRoom = (floor, id) => {
  const room = floor.rooms.find((r) => r.id === id);
  const by = Math.max(...floor.rooms.map((r) => spanOf(r.points)[2])) - spanOf(room.points)[0];
  const { holes, things } = held(floor, room);
  const made = { ...room, id: newId("r"), points: room.points.map(([x, z]) => [x + by, z]) };
  return { floor: { ...floor, rooms: [...floor.rooms, made], holes: [...floor.holes, ...holes.map((h) => ({ ...h, id: newId("h"), x: h.x + by }))], things: [...floor.things, ...things.map((q) => ({ ...q, id: newId("t"), x: q.x + by }))] }, id: made.id };
};
/** Moves every point of a room, its doors and its furniture the same way. */
const moveAll = (floor, id, way, turn = (n) => n, things = true) => {
  const room = floor.rooms.find((r) => r.id === id);
  const mine = held(floor, room);
  const put = (list) => (o) => { if (!list.includes(o)) return o; const [x, z] = way([o.x, o.z]); return { ...o, x: Math.round(x), z: Math.round(z), ...(o.turn !== undefined && { turn: turn(o.turn) }) }; };
  return { ...floor, rooms: floor.rooms.map((r) => (r === room ? { ...r, points: r.points.map((p) => way(p).map(Math.round)) } : r)), holes: floor.holes.map(put(mine.holes)), things: things ? floor.things.map(put(mine.things)) : floor.things };
};
export const turnRoom = (floor, id) => { const [x0, z0, x1, z1] = spanOf(floor.rooms.find((r) => r.id === id).points); return moveAll(floor, id, ([x, z]) => [x0 + (z1 - z), z0 + (x - x0)], (n) => (n + 270) % 360, x1 > x0); };
export const mirrorRoom = (floor, id) => { const [x0, , x1] = spanOf(floor.rooms.find((r) => r.id === id).points); return moveAll(floor, id, ([x, z]) => [x0 + x1 - x, z], (n) => (360 - n) % 360); };
/** Larger or smaller, from its back left corner. The furniture keeps its size and its share of the room. */
export const growRoom = (floor, id, by) => { const { points } = floor.rooms.find((r) => r.id === id); const [x0, z0, x1, z1] = spanOf(points); if (Math.min(x1 - x0, z1 - z0) * by < 80 || Math.max(x1 - x0, z1 - z0) * by > 5000) return floor; return moveAll(floor, id, ([x, z]) => [x0 + (x - x0) * by, z0 + (z - z0) * by]); };
/** The room and the number of its wall at a place, or null. */
export const wallAt = (floor, p) => {
  let best = null;
  for (const room of floor.rooms) edgesOf(room.points).forEach(([a, b], side) => {
    const far = away(p, a, b)[0] - (inside(p, room.points) ? 5 : 0); // the side it is seen from comes first
    if (far < 16 && (!best || far < best.far)) best = { far, id: room.id, side };
  });
  return best;
};

/* ── Doors and windows ────────────────────────────────────── */

const lineOfHole = (floor, h) => inWall(floor.rooms, [h.x, h.z], 40);
const alongWall = (place, by) => [Math.round(place.x + place.line.u[0] * by), Math.round(place.z + place.line.u[1] * by)];
/** One door or window as several smaller ones, in the same width. */
export const splitHole = (floor, id, count, gap = 10) => {
  const h = floor.holes.find((o) => o.id === id);
  const place = lineOfHole(floor, h);
  const w = (h.w - gap * (count - 1)) / count;
  if (!place || w < 30) return null;
  const made = Array.from({ length: count }, (_, i) => { const [x, z] = alongWall(place, -h.w / 2 + w / 2 + i * (w + gap)); return { ...h, id: i ? newId("h") : h.id, w: Math.round(w), x, z }; });
  return { ...floor, holes: floor.holes.flatMap((o) => (o.id === id ? made : [o])) };
};
/** The nearest other opening in the same wall. */
export const besideHole = (floor, id) => {
  const h = floor.holes.find((o) => o.id === id);
  const place = h && lineOfHole(floor, h);
  if (!place) return null;
  const near = floor.holes.filter((o) => o !== h).map((o) => [o, lineOfHole(floor, o)]).filter(([, q]) => q && Math.abs(q.line.angle - place.line.angle) < 0.01 && Math.abs(q.line.off - place.line.off) < 3).map(([o, q]) => [o, q.along - place.along]).sort((a, b) => Math.abs(a[1]) - Math.abs(b[1]))[0];
  return near ? { hole: near[0], place, by: near[1] } : null;
};
/** One opening as wide and as high as two in the same wall. */
export const mergeHoles = (floor, id) => {
  const h = floor.holes.find((o) => o.id === id);
  const near = besideHole(floor, id);
  if (!near) return null;
  const { hole: o, by, place } = near;
  const [from, to] = [Math.min(-h.w / 2, by - o.w / 2), Math.max(h.w / 2, by + o.w / 2)];
  const y = Math.min(h.y, o.y);
  const [x, z] = alongWall(place, (from + to) / 2);
  return { ...floor, holes: floor.holes.filter((q) => q !== o).map((q) => (q === h ? { ...h, x, z, y, w: Math.round(to - from), h: Math.max(h.y + h.h, o.y + o.h) - y } : q)) };
};
/** The same opening again further along the wall. */
export const copyHole = (floor, id) => {
  const h = floor.holes.find((o) => o.id === id);
  const place = lineOfHole(floor, h);
  if (!place) return null;
  const by = h.w + 20;
  const long = Math.max(...place.line.segs.map((s) => s.to));
  const [x, z] = alongWall(place, place.along + by + h.w / 2 < long ? by : -by);
  const made = { ...h, id: newId("h"), x, z };
  return { floor: { ...floor, holes: [...floor.holes, made] }, id: made.id };
};
/** Puts a door or window in the middle of one wall of a room. */
export const holeIn = (floor, id, side, kind) => {
  const { points } = floor.rooms.find((r) => r.id === id);
  const [a, b] = [points[side], points[(side + 1) % points.length]];
  const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const made = newHole(kind, Math.round((a[0] + b[0]) / 2), Math.round((a[1] + b[1]) / 2));
  return { ...made, w: Math.max(Math.min(made.w, Math.round(long) - 30), 30) };
};

/* ── Furniture ────────────────────────────────────────────── */

const toWorld = (thing, [x, , z]) => { const a = rad(thing.turn); return [thing.x + x * Math.cos(a) + z * Math.sin(a), thing.z - x * Math.sin(a) + z * Math.cos(a)]; };
/** A piece of furniture with other parts, standing where those parts are. */
export const withParts = (thing, parts) => {
  if (!parts.length) return thing;
  const [min, max] = boundsOfAll(parts);
  const at = [(min[0] + max[0]) / 2, min[1], (min[2] + max[2]) / 2];
  const { key, recipe, ...rest } = thing; // eslint-disable-line no-unused-vars
  if (at.every((n) => Math.abs(n) < 0.01)) return { ...rest, parts };
  const [x, z] = toWorld(thing, at);
  return { ...rest, x, z, y: thing.y + at[1], parts: homed(parts) };
};
/** Its parts as they stand in the home. */
const standing = (thing) => spin(partsOf(thing), thing.turn, [0, 0]).map((p) => ({ ...p, at: [p.at[0] + thing.x, p.at[1] + thing.y, p.at[2] + thing.z] }));
/** Several pieces of furniture as one. */
export const mergeThings = (things) => {
  const parts = things.flatMap((q) => copyParts(standing(q), [0, 0, 0], newId("g")).map((p) => ({ ...p, of: q.name })));
  return withParts(thingFrom({ parts, name: things[0].name }, 0, 0), parts);
};
/** The products or parts of a piece of furniture, each on its own. */
export const takeApart = (thing) => {
  const all = new Map();
  for (const p of standing(thing)) { const key = p.group || p.id; if (all.has(key)) all.get(key).push(p); else all.set(key, [p]); }
  if (all.size === 1 && partsOf(thing).length > 1) { const [parts] = all.values(); all.clear(); parts.forEach((p) => all.set(p.id, [{ ...p, group: undefined }])); }
  return [...all.values()].map((parts) => withParts(thingFrom({ parts, name: (parts.length > 1 && parts[0].of) || parts[0].name || thing.name }, 0, 0), parts));
};
/** Pieces of a piece of furniture, or null when it cannot be cut that way. */
export const cutThing = (thing, { axis, count = 2, gap = 0, share }) => {
  const made = share ? cutAt(partsOf(thing), axis, share) : cutInto(partsOf(thing), axis, count, gap);
  return made && made.map((parts) => withParts({ ...thing, id: newId("t") }, parts));
};
/** Copies beside, above and behind it. */
export const repeatThing = (thing, { columns = 1, rows = 1, lines = 1, gap = 0 }) => {
  const [w, h, d] = sizeOf(thing);
  const made = [];
  for (let k = 0; k < lines; k += 1) for (let j = 0; j < rows; j += 1) for (let i = 0; i < columns; i += 1) if (i || j || k) {
    const [x, z] = toWorld(thing, [i * (w + gap), 0, -k * (d + gap)]);
    made.push({ ...thing, id: newId("t"), x, z, y: thing.y + j * (h + gap), up: undefined });
  }
  return made;
};
/** The space things take, as simple boxes: for lining up and for standing on each other. */
export const boxesOf = (things) => things.map((q) => ({ ...newPart("box", sizeOf(q), [q.x, q.y, q.z], { turn: q.turn }), id: q.id }));
/** A place in the storey as a place among the parts of a piece of furniture. */
export const placeIn = (thing, at) => spin([{ at: [at[0] - thing.x, at[1] - thing.y, at[2] - thing.z], turn: 0 }], -thing.turn, [0, 0])[0];
/** The part under the finger: `at` is the place in the storey. */
export const partAt = (thing, at) => {
  const local = placeIn(thing, at);
  let best = null;
  for (const p of partsOf(thing)) {
    if (p.hidden) continue;
    const [q] = spin([{ at: [local.at[0] - p.at[0], local.at[1] - p.at[1], local.at[2] - p.at[2]], turn: 0 }], -p.turn, [0, 0]);
    const far = Math.hypot(Math.max(Math.abs(q.at[0]) - p.size[0] / 2, 0), Math.max(-q.at[1], q.at[1] - p.size[1], 0), Math.max(Math.abs(q.at[2]) - p.size[2] / 2, 0));
    const small = p.size[0] * p.size[1] * p.size[2];
    if (far < 3 && (!best || far < best.far - 0.3 || (far < best.far + 0.3 && small < best.small))) best = { id: p.id, far, small };
  }
  return best?.id;
};

/* ── Building parts ───────────────────────────────────────── */

const part = (name, kind, size, at, look, more) => newPart(kind, size, at, { name, look, colour: lookOf(look)[2], ...more });
/** [key, name, (height of the walls) => parts, height above the floor, more] */
export const buildingParts = [
  ["wall", ["Free-standing wall", "جدار قائم بذاته"], (h) => [part(["Wall", "جدار"], "box", [200, h - 1, 12], [0, 0, 0], "white")]],
  ["low", ["Half wall", "نصف جدار"], () => [part(["Wall", "جدار"], "box", [200, 105, 12], [0, 0, 0], "white"), part(["Top", "سطح"], "box", [204, 4, 18], [0, 105, 0], "marble")]],
  ["glasswall", ["Glass partition", "قاطع زجاجي"], (h) => [part(["Glass", "زجاج"], "box", [234, h - 13, 1.2], [0, 6, 0], "glass"), ...[-1, 0, 1].map((k) => part(["Post", "عمود"], "box", [5, h - 1, 5], [k * 117.5, 0, 0], "darkmetal")), ...[0, h - 6].map((y) => part(["Bar", "عارضة"], "box", [235, 5, 4.6], [0, y, 0], "darkmetal"))]],
  ["slats", ["Wood slat screen", "حاجز شرائح خشبية"], (h) => Array.from({ length: 14 }, (_, i) => part(["Slat", "شريحة"], "box", [4, h - 1, 8], [-78 + i * 12, 0, 0], "oak"))],
  ["column", ["Round column", "عمود دائري"], (h) => [part(["Foot", "قاعدة"], "cylinder", [48, 12, 48], [0, 0, 0], "marble"), part(["Column", "عمود"], "cylinder", [34, h - 25, 34], [0, 12, 0], "marble"), part(["Head", "تاج"], "cylinder", [48, 12, 48], [0, h - 13, 0], "marble")]],
  ["pillar", ["Square column", "عمود مربع"], (h) => [part(["Column", "عمود"], "box", [35, h - 1, 35], [0, 0, 0], "white")]],
  ["beam", ["Beam under the ceiling", "كمرة تحت السقف"], () => [part(["Beam", "كمرة"], "box", [400, 28, 22], [0, 0, 0], "walnut")], (h) => h - 29],
  ["arch", ["Arch", "قوس"], (h) => [part(["Arch", "قوس"], "arch", [160, Math.min(h - 1, 270), 22], [0, 0, 0], "stone")]],
  ["platform", ["Raised floor", "أرضية مرتفعة"], () => [part(["Raised floor", "أرضية مرتفعة"], "box", [250, 18, 200], [0, 0, 0], "oak")]],
  ["ceiling", ["Lowered ceiling with light", "سقف مستعار مضيء"], () => [part(["Ceiling panel", "لوح السقف"], "box", [260, 8, 200], [0, 3, 0], "white"), part(["Light", "إضاءة"], "box", [230, 2, 170], [0, 1, 0], "light"), part(["Panel", "لوح"], "box", [220, 3, 160], [0, 0, 0], "white")], (h) => h - 26],
  ["stairs", ["Stairs to the next floor", "درج إلى الطابق التالي"], (h) => flight(h + SLAB, 300), 0, { up: true }],
  ["steps", ["Entrance steps", "درجات المدخل"], () => [part(["Steps", "درجات"], "steps", [90, 51, 160], [0, 0, 0], "marble")]],
  ["ramp", ["Ramp", "منحدر"], () => [part(["Ramp", "منحدر"], "wedge", [200, 18, 110], [0, 0, 0], "stone")]],
  ["railing", ["Railing", "درابزين"], () => [part(["Glass", "زجاج"], "box", [196, 84, 1.2], [0, 6, 0], "glass"), ...[-1, 0, 1].map((k) => part(["Post", "عمود"], "box", [4, 98, 4], [k * 98, 0, 0], "darkmetal")), part(["Rail", "مقبض"], "box", [200, 4, 6], [0, 98, 0], "walnut")]],
  ["niche", ["Shelf niche", "كوة رفوف"], () => [part(["Back", "ظهر"], "box", [120, 200, 2], [0, 0, -14], "walnut"), ...[-1, 1].map((k) => part(["Side", "جانب"], "box", [4, 200, 30], [k * 62, 0, 0], "white")), ...[0, 48, 96, 144, 196].map((y) => part(["Shelf", "رف"], "box", [120, 4, 28], [0, y, 0], "white")), ...[92, 140, 192].map((y) => part(["Light", "إضاءة"], "box", [110, 1, 2], [0, y, 10], "light"))]],
  ["fireplace", ["Fireplace", "مدفأة"], (h) => [part(["Chimney", "مدخنة"], "box", [110, h - 121, 35], [0, 120, 0], "stone"), part(["Side", "جانب"], "box", [35, 105, 45], [-57, 0, 5], "marble"), part(["Side", "جانب"], "box", [35, 105, 45], [57, 0, 5], "marble"), part(["Mantel", "رف المدفأة"], "box", [170, 15, 55], [0, 105, 5], "marble"), part(["Back", "ظهر"], "box", [80, 105, 4], [0, 0, -15], "black"), part(["Fire", "نار"], "box", [55, 18, 14], [0, 5, 0], "light", { colour: "#FF9A3D" })]],
  ["island", ["Kitchen island", "جزيرة مطبخ"], () => [part(["Cabinet", "خزانة"], "box", [200, 87, 80], [0, 0, 0], "white"), part(["Worktop", "سطح"], "box", [210, 4, 95], [0, 87, 0], "marble")]],
  ["pool", ["Pool", "مسبح"], () => [part(["Edge", "حافة"], "box", [420, 12, 260], [0, 0, 0], "stone"), part(["Water", "ماء"], "box", [380, 1, 220], [0, 12, 0], "gloss", { colour: "#3FA7C4" })]],
];
/** A building part, or with a key such as "own:cylinder" a plain form, ready to be placed. */
export const buildingPart = (key, height) => {
  if (key.startsWith("own:")) {
    const [kind, name, size] = kinds.find(([k]) => k === key.slice(4));
    return thingFrom({ parts: homed([newPart(kind, [...size], [0, 0, 0], { name })]), name }, 0, 0);
  }
  const [, name, make, at, more] = buildingParts.find(([k]) => k === key);
  return thingFrom({ parts: homed(make(height)), name, ...more }, 0, 0, 0, typeof at === "function" ? at(height) : 0);
};
