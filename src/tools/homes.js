// Rooms, flats, villas and buildings for the home designer, without anything that needs a
// browser. A home is
//   { name, height, look: { outside, roof, frame }, roof, ground, floors: [{ id, rooms, holes, things }] }
// Everything is in centimetres, seen from above: x to the right, z towards the front of the home.
//   room   { id, kind, name, points: [[x, z], …], walls: "full" | "rail" | "none", floor, wall }
//          Its points are the middle lines of its walls, so rooms side by side share a wall.
//          sides: { 2: { as, look } } changes one of its walls, the one from point 2 to the next:
//          what it is made as (one of `wallKinds`) and its own material on the side of this room
//   hole   { id, kind, x, z, w, h, y, look }  a door, window or passage; it sits in the wall nearest to it
//   thing  { id, key | recipe | parts, name, x, y, z, turn }  furniture: a product of the library,
//          a fitted one (modelRuns.js), or parts that were changed by hand

import { library } from "./modelLibrary";
import { units } from "./modelUnit";
import { makeRun, readRecipe, recipeFor, runs } from "./modelRuns";
import { boundsOfAll, lookOf, newId, newPart, readModel } from "./modelParts";
import { readPlan } from "./modelUnit";
import { restyle, styles } from "./modelStyles";

export const THICK = 15; // of a wall
export const SLAB = 20; // between two storeys
const RAIL = 100;

/** [key, name, floor, wall, walls, colour on the plan] */
export const roomKinds = [
  ["living", ["Living room", "غرفة المعيشة"], ["oak"], ["white", "#F1ECE2"], "full", "#F4E7CF"],
  ["majlis", ["Majlis", "مجلس"], ["marble"], ["white", "#EFE3D0"], "full", "#F0DCC4"],
  ["bedroom", ["Bedroom", "غرفة نوم"], ["oak"], ["white", "#E8ECEB"], "full", "#DDE8EE"],
  ["kitchen", ["Kitchen", "مطبخ"], ["tile"], ["white", "#F5F3EE"], "full", "#E5EBD8"],
  ["dining", ["Dining room", "غرفة الطعام"], ["marble"], ["white", "#F1ECE2"], "full", "#F2E3DA"],
  ["bath", ["Bathroom", "حمام"], ["tile", "#CFD6D8"], ["tile", "#EEF1F1"], "full", "#D3E7E9"],
  ["hall", ["Hall", "ممر"], ["marble"], ["white", "#F3F0EA"], "full", "#ECE9E2"],
  ["dressing", ["Dressing room", "غرفة ملابس"], ["oak"], ["white", "#F1ECE2"], "full", "#E9DFEB"],
  ["office", ["Office", "مكتب"], ["ash"], ["white", "#EEF0F2"], "full", "#DFE3EE"],
  ["prayer", ["Prayer room", "مصلى"], ["fabric", "#7C8F6B"], ["white", "#F3EEE2"], "full", "#DFE8D2"],
  ["laundry", ["Laundry", "غرفة غسيل"], ["tile"], ["white", "#F5F3EE"], "full", "#DDE6EC"],
  ["maid", ["Maid's room", "غرفة العاملة"], ["tile"], ["white", "#F1ECE2"], "full", "#EAE2D6"],
  ["store", ["Store", "مخزن"], ["stone"], ["white", "#ECEAE5"], "full", "#E3E0DA"],
  ["stairs", ["Stairs", "الدرج"], ["marble"], ["white", "#F3F0EA"], "full", "#E4E0D8"],
  ["shop", ["Shop", "محل"], ["marble", "#E3E1DD"], ["white", "#F4F4F4"], "full", "#F0E2E6"],
  ["kids", ["Children's room", "غرفة أطفال"], ["oak"], ["paint", "#DDEBEA"], "full", "#E3EFD9"],
  ["cafe", ["Cafe or restaurant", "مقهى أو مطعم"], ["oak"], ["white", "#EFE6D8"], "full", "#EFDFC9"],
  ["salon", ["Salon", "صالون"], ["marble"], ["white", "#F6EFEA"], "full", "#F3DDE1"],
  ["waiting", ["Reception and waiting", "استقبال وانتظار"], ["marble"], ["white", "#F1ECE2"], "full", "#E4E7F0"],
  ["classroom", ["Classroom", "فصل دراسي"], ["tile"], ["white", "#EEF0F2"], "full", "#DDE8F2"],
  ["void", ["Open to below", "مفتوح للأسفل"], ["glass"], ["white", "#F3F0EA"], "rail", "#FFFFFF"],
  ["balcony", ["Balcony or terrace", "شرفة أو تراس"], ["teak"], ["white", "#F1ECE2"], "rail", "#E9D9C3"],
  ["garden", ["Garden", "حديقة"], ["grass"], ["white", "#F1ECE2"], "none", "#CFE0BC"],
  ["parking", ["Parking", "موقف سيارات"], ["stone", "#B9B6B0"], ["white", "#F1ECE2"], "none", "#D9D8D5"],
];
export const roomKind = (key) => roomKinds.find(([k]) => k === key) || roomKinds[0];
const pair = ([look, colour]) => [look, colour || lookOf(look)[2]];

/** [key, name, width, height, height above the floor, what is in it] */
export const holeKinds = [
  ["door", ["Door", "باب"], 90, 215, 0, "door"],
  ["double", ["Double door", "باب مزدوج"], 160, 230, 0, "double"],
  ["sliding", ["Sliding glass door", "باب زجاجي منزلق"], 240, 225, 0, "sliding"],
  ["passage", ["Open passage", "فتحة مفتوحة"], 150, 240, 0, "none"],
  ["window", ["Window", "نافذة"], 150, 130, 90, "window"],
  ["tallwindow", ["Tall window", "نافذة طويلة"], 110, 225, 10, "window"],
  ["highwindow", ["Small high window", "نافذة صغيرة مرتفعة"], 60, 50, 175, "window"],
  ["glasswall", ["Glass wall", "واجهة زجاجية"], 300, 270, 5, "window"],
  ["garage", ["Garage door", "باب كراج"], 300, 240, 0, "garage"],
];
export const holeKind = (key) => holeKinds.find(([k]) => k === key) || holeKinds[0];

export const roofs = [["flat", ["Flat, with a parapet", "مسطح مع ستارة سطح"]], ["gable", ["Pitched", "جملوني"]], ["hip", ["Hipped", "مائل من أربع جهات"]], ["none", ["No roof", "بدون سقف"]]];
export const grounds = [["plain", ["Plain", "سادة"]], ["grass", ["Grass", "عشب"]], ["paving", ["Paving", "بلاط خارجي"]], ["sand", ["Sand", "رمل"]]];
export const facades = [["white", "#F1ECE2"], ["stone", "#D9CDB8"], ["brick", "#B26A4F"], ["marble", "#F1EEEA"], ["stone", "#8F8A85"], ["walnut", "#77543A"], ["paint", "#E2CFAE"], ["paint", "#5B6168"]];

/* ── Plane geometry ───────────────────────────────────────── */

export const inside = ([x, z], points) => {
  let yes = false;
  for (let i = 0, k = points.length - 1; i < points.length; k = i, i += 1) {
    const [[a, b], [c, d]] = [points[i], points[k]];
    if (b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a) yes = !yes;
  }
  return yes;
};
export const areaOf = (points) => Math.abs(points.reduce((sum, [x, z], i) => { const [a, b] = points[(i + 1) % points.length]; return sum + x * b - a * z; }, 0)) / 2;
export const spanOf = (points) => { const [xs, zs] = [points.map((p) => p[0]), points.map((p) => p[1])]; return [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)]; };
/** A point well inside, to write the name at. */
export const heartOf = (points) => {
  const [x0, z0, x1, z1] = spanOf(points);
  let best = [(x0 + x1) / 2, (z0 + z1) / 2, -1];
  for (let i = 1; i < 12; i += 1)
    for (let k = 1; k < 12; k += 1) {
      const p = [x0 + ((x1 - x0) * i) / 12, z0 + ((z1 - z0) * k) / 12];
      if (!inside(p, points)) continue;
      const far = Math.min(...points.map((a, n) => away(p, a, points[(n + 1) % points.length])[0]));
      if (far > best[2] + 1 || (far > best[2] - 1 && Math.hypot(p[0] - (x0 + x1) / 2, p[1] - (z0 + z1) / 2) < Math.hypot(best[0] - (x0 + x1) / 2, best[1] - (z0 + z1) / 2))) best = [...p, far];
    }
  return best.slice(0, 2);
};
/** How far a point is from a line between two others, and the nearest point on it. */
export function away([x, z], [ax, az], [bx, bz]) {
  const [dx, dz] = [bx - ax, bz - az];
  const k = Math.min(Math.max(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1), 0), 1);
  const at = [ax + dx * k, az + dz * k];
  return [Math.hypot(x - at[0], z - at[1]), at];
}
export const isRect = (points) => points.length === 4 && points.every(([x, z], i) => { const [a, b] = points[(i + 1) % 4]; return Math.abs(x - a) < 0.5 || Math.abs(z - b) < 0.5; });
export const rect = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

/* ── Walls ────────────────────────────────────────────────── */

/** Rooms under the roof: also where a storey is open to the one below. */
export const covered = (room) => room.walls === "full" || room.kind === "void";
const strength = { full: 2, glass: 2, half: 1.5, rail: 1, none: 0 };
const HALF = 110;
/** What one wall of a room can be; "" is the same as the rest of the room. */
export const wallKinds = [["", ["Like the room", "مثل الغرفة"]], ["full", ["Full height", "بارتفاع كامل"]], ["half", ["Half height", "بنصف ارتفاع"]], ["glass", ["All glass", "زجاج كامل"]], ["rail", ["Glass railing", "درابزين زجاجي"]], ["none", ["Open, no wall", "مفتوح بدون جدار"]]];
const forceOf = (seg) => strength[seg.own?.as || seg.room.walls];

/** The lines walls stand on: rooms that share a wall are on the same one. */
const wallLines = (rooms) => {
  const lines = [];
  for (const room of rooms)
    room.points.forEach((p, i) => {
      const q = room.points[(i + 1) % room.points.length];
      const long = Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (long < 1) return;
      let angle = Math.atan2(q[1] - p[1], q[0] - p[0]);
      if (angle < -0.001) angle += Math.PI;
      if (angle > Math.PI - 0.001) angle -= Math.PI;
      const u = [Math.cos(angle), Math.sin(angle)];
      const n = [-u[1], u[0]];
      const off = p[0] * n[0] + p[1] * n[1];
      const ends = [p, q].map((e) => e[0] * u[0] + e[1] * u[1]).sort((a, b) => a - b);
      const mid = [(p[0] + q[0]) / 2 + n[0] * 3, (p[1] + q[1]) / 2 + n[1] * 3];
      let line = lines.find((l) => Math.abs(l.angle - angle) < 0.01 && Math.abs(l.off - off) < 3);
      if (!line) { line = { angle, u, n, off, segs: [] }; lines.push(line); }
      line.segs.push({ from: ends[0], to: ends[1], room, own: room.sides?.[i], side: inside(mid, room.points) ? 1 : -1 });
    });
  return lines;
};
const CLEAR = ["glass", lookOf("glass")[2]];
const spot = (line, along, out = 0) => [line.u[0] * along + line.n[0] * (line.off + out), line.u[1] * along + line.n[1] * (line.off + out)];
const turnOf = (line) => (-line.angle * 180) / Math.PI;

/** The place in a wall nearest to a point: { x, z, turn, line, along }, or null when none is near. */
export const inWall = (rooms, [x, z], near = 60, lines = wallLines(rooms)) => {
  let best = null;
  for (const line of lines)
    for (const s of line.segs) {
      if (!forceOf(s)) continue;
      const along = Math.min(Math.max(x * line.u[0] + z * line.u[1], s.from + 5), s.to - 5);
      const at = spot(line, along);
      const far = Math.hypot(at[0] - x, at[1] - z);
      if (far <= near && (!best || far < best.far - 0.01)) best = { far, x: at[0], z: at[1], turn: turnOf(line), line, along };
    }
  return best;
};

/**
 * What a storey's walls are made of. Each side of a wall is a piece of its own, so it can
 * have the paint of its room:
 *   pieces  { at: [x, z], turn, long, y, high, thick, look, rail, outer }
 *   posts   { at, look } where walls end or meet
 *   doors   the holes that found a wall, with their place and turn
 */
export const wallsOf = (floor, high, outside, down = 0) => {
  const lines = wallLines(floor.rooms);
  const [pieces, posts, ends, doors] = [[], [], [], []];
  for (const hole of floor.holes) {
    const at = inWall(floor.rooms, [hole.x, hole.z], 40, lines);
    if (at) doors.push({ ...hole, h: Math.min(hole.h, high - hole.y), at: [at.x, at.z], turn: at.turn, line: at.line, along: at.along });
  }
  for (const line of lines) {
    const mine = doors.filter((d) => d.line === line).map((d) => ({ from: d.along - d.w / 2, to: d.along + d.w / 2, low: d.y, top: d.y + d.h }));
    const stops = [...new Set([...line.segs, ...mine].flatMap((s) => [s.from, s.to]).map((n) => Math.round(n * 10) / 10))].sort((a, b) => a - b);
    const open = { 1: null, "-1": null, rail: null };
    const close = (key) => { if (open[key]) { pieces.push(open[key]); open[key] = null; } };
    let before = 0;
    stops.slice(0, -1).forEach((from, i) => {
      const to = stops[i + 1];
      const mid = (from + to) / 2;
      const over = line.segs.filter((s) => s.from <= mid && s.to >= mid);
      // A wall that was changed by itself goes before what its rooms have.
      const set = over.filter((s) => s.own?.as);
      const now = set.length ? Math.min(...set.map(forceOf)) : Math.max(0, ...over.map(forceOf));
      const glass = now === 2 && set.some((s) => s.own.as === "glass");
      const upTo = now === 1.5 ? HALF : high;
      if (now === 2 && before !== 2) ends.push([spot(line, from), line.u]);
      if (now !== 2 && before === 2) ends.push([spot(line, from), line.u.map((n) => -n)]);
      before = now;
      const gap = mine.find((h) => h.from <= mid && h.to >= mid);
      const add = (key, more) => {
        const same = open[key] && JSON.stringify(open[key].kind) === JSON.stringify(more) && Math.abs(open[key].to - from) < 0.2;
        if (same) open[key].to = to;
        else { close(key); open[key] = { line, from, to, kind: more }; }
      };
      if (now >= 1.5) {
        close("rail");
        for (const side of [1, -1]) {
          const seg = over.find((s) => s.side === side && covered(s.room));
          const room = seg?.room;
          const ranges = gap ? [[0, Math.min(gap.low, upTo)], [gap.top, upTo]].filter(([a, b]) => b - a > 1) : [[0, upTo]];
          add(side, { side, look: glass ? CLEAR : seg?.own?.look || (room ? room.wall : outside), ranges: room ? ranges : ranges.map(([a, b]) => [a === 0 ? -down : a, b]), outer: !room });
        }
      } else {
        close(1); close(-1);
        if (now === 1 && !gap) add("rail", { rail: true }); else close("rail");
      }
    });
    if (before === 2) ends.push([spot(line, stops.at(-1)), line.u.map((n) => -n)]);
    ["1", "-1", "rail"].forEach(close);
  }
  // Where walls end: a post fills the corner, in the colour of the side it is seen from.
  const met = [];
  for (const [at, into] of ends) {
    const found = met.find((m) => Math.hypot(m.at[0] - at[0], m.at[1] - at[1]) < 2);
    if (found) found.into = found.into.map((n, i) => n + into[i]); else met.push({ at, into: [...into] });
  }
  for (const { at, into } of met) {
    const p = at.map((n, i) => n - into[i] * THICK * 0.45);
    const room = floor.rooms.find((r) => covered(r) && inside(p, r.points));
    posts.push({ at, look: room ? room.wall : outside, down: room ? 0 : down });
  }
  return {
    posts, doors,
    pieces: pieces.flatMap(({ line, from, to, kind }) => {
      const mid = (from + to) / 2;
      if (kind.rail) return [{ at: spot(line, mid), turn: turnOf(line), long: to - from, y: 0, high: RAIL, thick: 2, rail: true }];
      return kind.ranges.map(([y, top]) => ({ at: spot(line, mid, (kind.side * THICK) / 4), turn: turnOf(line), long: to - from, y, high: top - y, thick: THICK / 2, look: kind.look, outer: kind.outer, side: kind.side }));
    }),
  };
};

/* ── Furniture ────────────────────────────────────────────── */

const makers = new Map([...library.map(([key, , name, make]) => [key, [name, make]]), ...[...units, ...runs].map(([key, name, make]) => [key, [name, make]])]);
/** Parts with the middle of what they stand on at zero. */
export const homed = (parts) => { const [min, max] = boundsOfAll(parts); const by = [(min[0] + max[0]) / 2, min[1], (min[2] + max[2]) / 2]; return parts.map((p) => ({ ...p, at: p.at.map((n, i) => n - by[i]) })); };
const ready = new Map();
const kept = (key, make) => { if (!ready.has(key)) ready.set(key, homed(make())); return ready.get(key); };
/** The parts of a thing. The same product always gives the same list, so its form is made once. */
export const partsOf = (thing) => {
  if (thing.parts) return thing.parts;
  if (thing.recipe) return kept(JSON.stringify(thing.recipe), () => makeRun(thing.recipe));
  return makers.has(thing.key) ? kept(thing.key, makers.get(thing.key)[1]) : [];
};
export const productName = (key) => makers.get(key)?.[0] || ["Furniture", "أثاث"];
export const thingFrom = (source, x, z, turn = 0, y = 0) => ({ id: newId("t"), x, y, z, turn, ...source, name: source.name || (source.key ? productName(source.key) : ["Furniture", "أثاث"]) });
/** A thing from parts just taken from the shelf. */
export const thingOfParts = (parts, name, x, z) => {
  const first = parts.find((p) => p.recipe);
  return thingFrom(first && parts.length ? { recipe: first.recipe, name } : { parts: homed(parts), name: name || parts[0].of || parts[0].name }, x, z);
};
const sizes = new WeakMap();
export const sizeOf = (thing) => {
  const parts = partsOf(thing);
  if (!parts.length) return [1, 1, 1];
  if (!sizes.has(parts)) { const [min, max] = boundsOfAll(parts); sizes.set(parts, max.map((n, i) => n - min[i])); }
  return sizes.get(parts);
};
/** The four corners a thing covers on the floor. */
export const footOf = (thing, [w, , d] = sizeOf(thing), grow = 0) => {
  const a = (thing.turn * Math.PI) / 180;
  return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, k]) => { const [x, z] = [i * (w / 2 + grow), k * (d / 2 + grow)]; return [thing.x + x * Math.cos(a) + z * Math.sin(a), thing.z - x * Math.sin(a) + z * Math.cos(a)]; });
};
/** The places the parts of a thing cover, each with its height: a U-shaped sofa is open in its middle. */
const feetOf = (thing) => {
  if (!thing.recipe) return [{ foot: footOf(thing), low: thing.y, top: thing.y + sizeOf(thing)[1] }];
  const a = (thing.turn * Math.PI) / 180;
  return partsOf(thing).filter((p) => p.kind !== "plate" && p.size[0] > 15 && p.size[2] > 15).map((p) => ({
    foot: footOf({ x: thing.x + p.at[0] * Math.cos(a) + p.at[2] * Math.sin(a), z: thing.z - p.at[0] * Math.sin(a) + p.at[2] * Math.cos(a), turn: thing.turn + p.turn }, p.size), low: p.at[1], top: p.at[1] + p.size[1],
  }));
};
/** Whether two four-sided shapes cover each other. */
const crosses = (one, two) => ![one, two].some((shape) => shape.some((p, i) => {
  const q = shape[(i + 1) % shape.length];
  const n = [q[1] - p[1], p[0] - q[0]];
  const run = (s) => { const all = s.map(([x, z]) => x * n[0] + z * n[1]); return [Math.min(...all), Math.max(...all)]; };
  const [[a, b], [c, d]] = [run(one), run(two)];
  return b <= c + 0.01 * Math.hypot(...n) || d <= a + 0.01 * Math.hypot(...n);
}));

/** Fitted units for a room, the largest first: L-shaped either way, then along one wall. */
const fittings = (use, w, d, free) => {
  const long = Math.max(w, d);
  const all = [];
  for (const a of [Math.min(w - 4, 420), Math.min(d - 4, 420), Math.min(long * 0.6, 300), 180]) {
    if (a < 100) continue;
    for (const uppers of use === "kitchen" ? [true, false] : [false]) {
      for (const side of ["left", "right"]) if (Math.min(w, d) > 210) all.push(recipeFor(use, { shape: "l", side, uppers, a, b: Math.min(Math.min(w, d) - free, 280) }));
      all.push(recipeFor(use, { shape: "straight", uppers, a }));
    }
  }
  return all;
};
/** Majlis seats round three walls, two, or one. */
const seats = (w, d) => {
  const looks = { front: ["velvet", "#8A1538"], top: ["fabric", "#D8C39A"] };
  const least = Math.min(w, d);
  const all = [w, d].flatMap((a) => [0.72, 0.5].map((k) => ({ shape: "u", a: Math.min(a, 760), b: Math.min(least * k, 460), c: Math.min(least * k, 460) })));
  for (const a of [w, d, 380, 300]) for (const b of [0.75, 0.5]) for (const side of ["left", "right"]) all.push({ shape: "l", side, a: Math.min(a, 760), b: Math.min(least * b, 460) });
  return [...all, { shape: "straight", a: Math.min(w - 10, 360) }, { shape: "straight", a: 240 }].map((more) => recipeFor("seat", { ...more, looks }));
};
/** One flight up to the next storey. */
export const flight = (rise, run) => {
  const [, colour] = pair(["marble"]);
  const part = (name, kind, size, at, look, more) => newPart(kind, size, at, { name, look, colour: lookOf(look)[2], ...more });
  const slope = 9;
  return [
    part(["Steps", "الدرج"], "steps", [run, rise, 105], [0, 0, 0], "marble", { colour }),
    ...Array.from({ length: slope }, (_, i) => part(["Post", "عمود"], "cylinder", [2.4, 90, 2.4], [-run / 2 + (run * (i + 0.5)) / slope, (rise * (i + 0.5)) / slope, 49], "darkmetal")),
    ...Array.from({ length: slope * 3 }, (_, i) => part(["Rail", "درابزين"], "box", [run / slope / 3 + 0.6, 4.5, 5], [-run / 2 + (run * (i + 0.5)) / slope / 3, 88 + (rise * (i + 0.5)) / slope / 3, 49], "walnut")),
  ];
};
/** What goes into a room: [product or fitted recipe, where, options]. Tried in turn; what does not fit stays out. */
const wishes = {
  living: ({ w }) => [[w > 420 ? "sofa3" : "armchair", "wall", { front: 130 }], ["rug", "before", { by: 120, flat: true }], ["coffee", "before", { by: 105 }], ["tvstand", "facing"], ["plantbig", "corner"], ["lamp", "corner"], ["chandelier", "hang"]],
  majlis: ({ w, d }) => [[seats(w, d), "wall"], ["rug", "middle", { flat: true }], ["coffee", "middle"], ["chandelier", "hang"], ["plantbig", "corner"]],
  bedroom: ({ w, d }) => [[Math.min(w, d) > 300 ? "bed" : "singlebed", "wall", { front: 60 }], ["nightstand", "beside", { side: 1 }], ["nightstand", "beside", { side: -1 }], ["wardrobe", "wall", { front: 60 }], ["dresser", "wall", { front: 50 }], ["rugplain", "before", { by: 60, flat: true }], ["fan", "hang"], ["plantsmall", "corner"]],
  kitchen: ({ w, d }) => [[fittings("kitchen", w, d, 100), "wall"], ["fridge", "wall", { front: 60 }], ["round", "middle"], ["pendant", "hang"]],
  dining: () => [["dining", "middle"], ["chandelier", "hang"], ["dishes", "wall", { front: 60 }], ["plantbig", "corner"]],
  bath: ({ w, d }) => [["toilet", "wall", { front: 40 }], ["basin", "wall", { front: 40 }], [Math.max(w, d) > 280 && Math.min(w, d) > 190 ? "bathtub" : "shower", "corner"]],
  hall: () => [["console", "wall", { front: 60 }], ["plantsmall", "corner"], ["pendant", "hang"]],
  dressing: ({ w, d }) => [[fittings("wardrobe", w, d, 80), "wall"], ["ottoman", "middle"], ["mirrorstand", "corner"]],
  office: ({ w, d }) => (w * d > 260000 ? [["workstation", "middle"], ["filing", "wall"], ["whiteboard", "wall"], ["plantbig", "corner"]] : [["bookshelf", "wall"], ["desk", "middle"], ["officechair", "behind", { by: -70 }], ["plantbig", "corner"], ["filing", "wall"]]),
  prayer: () => [["rugplain", "middle", { flat: true }], ["bookshelf", "wall"]],
  laundry: () => [["washer", "wall", { front: 50 }], ["laundry", "wall", { front: 50 }]],
  maid: () => [["singlebed", "wall"], ["nightstand", "beside", { side: 1 }], ["chest", "wall"]],
  store: () => [["pantry", "wall"], ["pantry", "wall"]],
  shop: () => [["counter", "wall", { front: 80 }], ["shoewall", "wall", { front: 60 }], ["gondola", "middle"], ["clothesrail", "wall", { front: 60 }]],
  kids: ({ w, d }) => [[Math.min(w, d) > 300 ? "bunk" : "singlebed", "wall", { front: 60 }], ["kidsdesk", "wall", { front: 50 }], ["toyshelf", "wall", { front: 40 }], ["ruground", "middle", { flat: true }], ["kidstable", "middle"], ["kidsbooks", "corner"], ["pendant", "hang"]],
  cafe: ({ w, d }) => [["menuwall", "wall", { front: 80 }], ["restaurantset", "middle"], ...Array.from({ length: Math.min(Math.floor((w * d) / 90000), 7) }, () => ["restaurantset", "wall", { front: 20 }]), ["plantbig", "corner"], ["plantbig", "corner"], ["pendant", "hang"]],
  salon: ({ w }) => [...Array.from({ length: Math.min(Math.floor(w / 190), 4) }, () => ["salonmirror", "wall", { front: 30 }]), ["salonwash", "wall", { front: 30 }], ["salonwash", "wall", { front: 30 }], ["plantbig", "corner"], ["chandelier", "hang"]],
  waiting: ({ w }) => [["reception", "wall", { front: 80 }], ...(w > 420 ? [["waiting", "wall", { front: 40 }]] : []), ["sofa2", "wall", { front: 40 }], ["plantbig", "corner"], ["plantbig", "corner"], ["chandelier", "hang"]],
  classroom: () => [["whiteboard", "wall", { front: 60 }], ...[[-190, 100], [0, 100], [190, 100], [-190, 230], [0, 230], [190, 230], [-190, 360], [0, 360], [190, 360]].map(([side, by]) => ["schooldesk", "ahead", { side, by }]), ["bookshelf", "corner"], ["bookshelf", "corner"]],
  balcony: () => [["outdoorsofa", "wall"], ["planter", "wall"], ["plantbig", "corner"]],
  garden: () => [["poolbig", "middle"], ["palm", "corner"], ["tree", "corner"], ["palm", "corner"], ["lounger", "wall"], ["umbrella", "wall"]],
  parking: () => [["car", "middle"], ["car", "wall"], ["car", "wall"], ["car", "wall"]],
};

/** Furniture for a room, against its walls and clear of its doors. */
export const furnish = (room, holes, height) => {
  if (room.kind === "stairs") {
    // The flight goes up along the left wall, from the front to the back.
    const [x, , , z] = spanOf(room.points);
    const run = Math.min(spanOf(room.points)[3] - spanOf(room.points)[1] - 80, 300);
    return run < 150 ? [] : [thingFrom({ parts: homed(flight(height + SLAB, run)), name: ["Staircase", "الدرج"], up: true }, x + THICK / 2 + 54, z - run / 2 - 6, 90)];
  }
  const list = wishes[room.kind];
  if (!list) return [];
  const [x0, z0, x1, z1] = spanOf(room.points);
  const edge = room.walls === "none" ? 20 : THICK / 2 + 1;
  const box = [x0 + edge, z0 + edge, x1 - edge, z1 - edge];
  const [w, d] = [box[2] - box[0], box[3] - box[1]];
  const near = holes.filter((h) => room.points.some((p, i) => away([h.x, h.z], p, room.points[(i + 1) % room.points.length])[0] < 12));
  // Room to walk in front of each door and passage; low things may stand under a window.
  const glazed = (h) => holeKind(h.kind)[5] === "window";
  const clear = near.filter((h) => !glazed(h)).map((h) => ({ low: true, foot: rect(h.x - h.w / 2 - 5, h.z - h.w / 2 - 5, h.x + h.w / 2 + 5, h.z + h.w / 2 + 5) }));
  const panes = near.filter(glazed).map((h) => ({ from: Math.max(h.y, 85) + 20, foot: rect(h.x - h.w / 2, h.z - h.w / 2, h.x + h.w / 2, h.z + h.w / 2).map(([x, z]) => [Math.abs(h.x - x0) < 12 || Math.abs(h.x - x1) < 12 ? (x > h.x ? h.x + 40 : h.x - 40) : x, Math.abs(h.z - z0) < 12 || Math.abs(h.z - z1) < 12 ? (z > h.z ? h.z + 40 : h.z - 40) : z]) }));
  const placed = [];
  const fits = (thing, { flat, front = 0 } = {}) => {
    const foot = footOf(thing);
    const feet = feetOf(thing);
    if (!foot.every((p) => inside(p, room.points)) || !foot.every(([x, z]) => x >= box[0] - 1 && x <= box[2] + 1 && z >= box[1] - 1 && z <= box[3] + 1)) return false;
    if (flat) return true;
    const size = sizeOf(thing);
    if (thing.recipe) {
      if (feet.some((f) => clear.some((c) => crosses(f.foot, c.foot)) || panes.some((p) => f.top > p.from + 8 && crosses(f.foot, p.foot)))) return false;
      return !placed.some((p) => !p.flat && feet.some((f) => crosses(f.foot, p.foot)));
    }
    const reach = front ? footOf({ ...thing, x: thing.x + (Math.sin((thing.turn * Math.PI) / 180) * front) / 2, z: thing.z + (Math.cos((thing.turn * Math.PI) / 180) * front) / 2 }, [size[0], 0, size[2] + front]) : foot;
    if (clear.some((c) => crosses(foot, c.foot)) || panes.some((p) => size[1] > p.from + 8 && crosses(foot, p.foot))) return false;
    return !placed.some((p) => !p.flat && (p.feet || [p]).some((f) => crosses(foot, f.foot) || (!p.loose && crosses(reach, f.foot))));
  };
  // The back wall first, then the sides, then the front.
  const walls = [[0, w, d, (a, k) => [box[0] + a, box[1] + k]], [90, d, w, (a, k) => [box[0] + k, box[3] - a]], [270, d, w, (a, k) => [box[2] - k, box[1] + a]], [180, w, d, (a, k) => [box[2] - a, box[3] - k]]];
  const made = [];
  let main = null;
  for (const [wanted, where, options = {}] of list({ w, d })) for (const what of [].concat(wanted)) {
    const base = thingFrom(typeof what === "string" ? { key: what } : { recipe: what, name: what.use === "seat" ? ["Majlis sofa", "كنبة مجلس"] : what.use === "wardrobe" ? ["Fitted wardrobe", "خزانة ملابس مفصلة"] : ["Fitted kitchen", "مطبخ مفصل"] }, 0, 0);
    const [tw, th, td] = sizeOf(base);
    const tries = [];
    const middle = heartOf(room.points);
    if (where === "ahead") { if (!main) continue; const a = (main.turn * Math.PI) / 180; const [s, b] = [options.side, options.by]; tries.push({ x: middle[0] + s * Math.abs(Math.cos(a)) + (main.x + b * Math.sin(a) - middle[0]) * Math.abs(Math.sin(a)), z: middle[1] + s * Math.abs(Math.sin(a)) + (main.z + b * Math.cos(a) - middle[1]) * Math.abs(Math.cos(a)), turn: (main.turn + 180) % 360 }); }
    else if (where === "middle") for (const by of [0, 40, -40, 80, -80]) tries.push({ x: middle[0] + by, z: middle[1], turn: tw > w - 40 && td < w ? 90 : 0 }, { x: middle[0], z: middle[1] + by, turn: 0 });
    else if (where === "hang") tries.push({ x: middle[0], z: middle[1], turn: 0, y: height - th });
    else if (where === "corner") for (const [turn, long, , at] of walls) for (const a of [tw / 2 + 1, long - tw / 2 - 1]) { const [x, z] = at(a, td / 2); tries.push({ x, z, turn }); }
    else if (["before", "behind", "facing", "beside"].includes(where)) {
      if (!main) continue;
      const a = (main.turn * Math.PI) / 180;
      const [, , md] = sizeOf(main);
      const [mw] = sizeOf(main);
      if (where === "beside") { const by = options.side * (mw / 2 + tw / 2 + 2); const back = -(md - td) / 2; tries.push({ x: main.x + by * Math.cos(a) + back * Math.sin(a), z: main.z - by * Math.sin(a) + back * Math.cos(a), turn: main.turn }); }
      else if (where === "facing") { for (const wall of walls.filter(([turn]) => (turn + 180) % 360 === main.turn % 360)) { const [, long, , at] = wall; for (const by of [0, 40, -40, 80, -80, 120, -120]) { const [x, z] = at(long / 2 + by, td / 2); const line = wall[0] % 180 ? [x, main.z + by] : [main.x + by, z]; tries.push({ x: line[0], z: line[1], turn: wall[0] }); } } }
      else { const by = where === "before" ? (options.flat ? options.by : md / 2 + td / 2 + 35) : options.by; tries.push({ x: main.x + by * Math.sin(a), z: main.z + by * Math.cos(a), turn: main.turn }); }
    } else for (const [turn, long, , at] of walls) {
      if (tw > long + 1) continue;
      if (what.shape === "l") { const [x, z] = at(what.side === "left" ? tw / 2 : long - tw / 2, td / 2); tries.push({ x, z, turn }); continue; }
      const free = Math.max((long - tw) / 2, 0); const steps = Math.ceil(free / 20); for (let i = 0; i <= steps; i += 1) for (const s of i ? [1, -1] : [1]) { const [x, z] = at(long / 2 + s * Math.min(i * 20, free), td / 2); tries.push({ x, z, turn }); } }
    const spotFound = tries.map((s) => ({ ...base, ...s })).find((s) => fits(s, where === "hang" ? { flat: true } : options));
    if (!spotFound) continue;
    made.push(spotFound);
    placed.push({ foot: footOf(spotFound), ...(spotFound.recipe && { feet: feetOf(spotFound) }), flat: options.flat || where === "hang", loose: ["before", "behind"].includes(where) });
    if (!main || (!options.flat && room.kind === "office" && what === "desk")) main = spotFound;
    break; // the first of the alternatives that fits is enough
  }
  return made;
};

/* ── Homes to start from ──────────────────────────────────── */

export const newRoom = (kind, points, name) => { const [, usual, floor, wall, walls] = roomKind(kind); return { id: newId("r"), kind, name: name || usual, points, walls, floor: pair(floor), wall: pair(wall) }; };
export const newHole = (kind, x, z) => { const [, , w, h, y] = holeKind(kind); return { id: newId("h"), kind, x, z, w, h, y }; };
const storey = (rooms, holes, height, empty) => {
  const all = { id: newId("f"), rooms: rooms.map(([kind, points, name]) => newRoom(kind, points.length === 4 && !Array.isArray(points[0]) ? rect(...points) : points, name)), holes: holes.map(([kind, x, z, w]) => ({ ...newHole(kind, x, z), ...(w && { w }) })), things: [] };
  if (!empty) all.things = all.rooms.flatMap((r) => furnish(r, all.holes, height));
  return all;
};
const home = (name, floors, more = {}) => () => {
  const height = more.height || 300;
  return { name, height, roof: "flat", ground: "plain", look: { outside: ["white", "#F1ECE2"], roof: ["stone", "#B9B6B0"], frame: ["darkmetal", "#2E3033"] }, ...more, floors: floors.map((f, i) => { const made = storey(f[0], f[1], height); return i === floors.length - 1 ? { ...made, things: made.things.filter((q) => !q.up) } : made; }) };
};
const flip = (long) => (list) => list.map(([a, b, c, ...rest]) => (typeof b === "number" ? [a, long - b, c, ...rest] : [a, b.length === 4 && !Array.isArray(b[0]) ? [long - b[2], b[1], long - b[0], b[3]] : b.map(([x, z]) => [long - x, z]).reverse(), c]));

const flatOneRooms = [["bedroom", [0, 0, 400, 420]], ["bath", [400, 0, 640, 200]], ["hall", [400, 200, 640, 540]], ["living", [0, 420, 400, 800]], ["kitchen", [400, 540, 640, 800]]];
const flatOneHoles = [["door", 400, 340], ["door", 520, 200, 80], ["passage", 400, 480, 95], ["door", 520, 540], ["window", 200, 0], ["highwindow", 520, 0], ["glasswall", 200, 800, 260], ["window", 520, 800, 120]];
const flatTwoRooms = [["bedroom", [0, 0, 440, 420], ["Main bedroom", "غرفة النوم الرئيسية"]], ["bath", [440, 0, 640, 420]], ["bedroom", [640, 0, 1000, 420]], ["hall", [0, 420, 1000, 540]], ["living", [0, 540, 600, 980]], ["bath", [600, 540, 1000, 700], ["Guest bathroom", "حمام الضيوف"]], ["kitchen", [600, 700, 1000, 980]]];
const flatTwoHoles = [["door", 0, 480, 100], ["door", 330, 420], ["door", 440, 330, 80], ["door", 740, 420], ["passage", 300, 540, 180], ["door", 700, 540, 80], ["door", 600, 850], ["window", 220, 0], ["highwindow", 540, 0], ["window", 820, 0], ["glasswall", 200, 980, 280], ["window", 480, 980, 140], ["window", 800, 980], ["highwindow", 1000, 620]];

/** [key, name, make] */
export const templates = [
  ["bedroom", ["One bedroom", "غرفة نوم"], home(["My bedroom", "غرفة نومي"], [[[["bedroom", [0, 0, 480, 420]]], [["door", 400, 420], ["window", 0, 220, 180]]]], { roof: "none" })],
  ["majlis", ["Majlis", "مجلس"], home(["My majlis", "مجلسي"], [[[["majlis", [0, 0, 700, 560]]], [["double", 350, 560], ["tallwindow", 0, 280], ["tallwindow", 700, 280]]]], { roof: "none", height: 330 })],
  ["living", ["Living room", "غرفة معيشة"], home(["My living room", "غرفة معيشتي"], [[[["living", [0, 0, 620, 460]]], [["double", 0, 360], ["glasswall", 330, 0, 340], ["window", 620, 230]]]], { roof: "none" })],
  ["bath", ["Bathroom", "حمام"], home(["My bathroom", "حمامي"], [[[["bath", [0, 0, 340, 260]]], [["door", 270, 260, 80], ["highwindow", 170, 0]]]], { roof: "none" })],
  ["kids", ["Children's room", "غرفة أطفال"], home(["Children's room", "غرفة الأطفال"], [[[["kids", [0, 0, 480, 420]]], [["door", 410, 420], ["window", 0, 220, 180]]]], { roof: "none" })],
  ["suite", ["Master suite", "جناح رئيسي"], home(["Master suite", "الجناح الرئيسي"], [[[["bedroom", [0, 0, 540, 480], ["Main bedroom", "غرفة النوم الرئيسية"]], ["dressing", [540, 0, 860, 260]], ["bath", [540, 260, 860, 480]]], [["door", 0, 420], ["passage", 540, 200, 95], ["door", 540, 330, 80], ["glasswall", 260, 0, 320], ["highwindow", 860, 370]]]], { roof: "none" })],
  ["kitchen", ["Kitchen and dining", "مطبخ وطعام"], home(["My kitchen", "مطبخي"], [[[["kitchen", [0, 0, 420, 380]], ["dining", [420, 0, 820, 380]]], [["passage", 420, 250, 160], ["window", 210, 380, 160], ["door", 620, 380], ["window", 820, 190]]]], { roof: "none" })],
  ["studio", ["Studio flat", "استوديو"], home(["My studio", "الاستوديو"], [[[["bedroom", [0, 0, 380, 420], ["Studio", "استوديو"]], ["living", [380, 0, 760, 420]], ["bath", [0, 420, 240, 640]], ["kitchen", [240, 420, 760, 640]]], [["passage", 380, 330, 130], ["door", 170, 420, 80], ["passage", 570, 420, 160], ["door", 760, 540], ["window", 190, 0, 180], ["window", 570, 0, 180], ["window", 440, 640]]]], { roof: "none" })],
  ["flat1", ["Flat, one bedroom", "شقة بغرفة نوم"], home(["One bedroom flat", "شقة بغرفة نوم واحدة"], [[flatOneRooms, [...flatOneHoles, ["door", 640, 310, 100]]]], { roof: "none" })],
  ["flat2", ["Flat, two bedrooms", "شقة بغرفتي نوم"], home(["Two bedroom flat", "شقة بغرفتي نوم"], [[flatTwoRooms, flatTwoHoles]], { roof: "none" })],
  ["flat3", ["Flat, three bedrooms", "شقة بثلاث غرف نوم"], home(["Three bedroom flat", "شقة بثلاث غرف نوم"], [[
    [...flatTwoRooms.map((r) => (r[0] === "hall" ? ["hall", [0, 420, 1400, 540]] : r)), ["bedroom", [1000, 0, 1400, 420]], ["majlis", [1000, 540, 1400, 980]]],
    [...flatTwoHoles.filter(([k]) => k !== "highwindow"), ["highwindow", 540, 0], ["door", 1100, 420], ["window", 1200, 0], ["double", 1200, 540, 140], ["window", 1200, 980, 180]],
  ]], { roof: "none" })],
  ["villa", ["Villa, two floors", "فيلا من طابقين"], home(["Villa", "فيلا"], [
    [
      [["majlis", [0, 600, 560, 1100]], ["hall", [560, 600, 900, 1100], ["Entrance", "المدخل"]], ["living", [900, 600, 1500, 1100]], ["dining", [0, 300, 560, 600]], ["stairs", [560, 250, 900, 600]], ["kitchen", [900, 250, 1500, 600]], ["laundry", [0, 0, 250, 300]], ["bath", [250, 0, 560, 300]], ["hall", [560, 0, 900, 250]], ["store", [900, 0, 1200, 250]], ["maid", [1200, 0, 1500, 250]], ["garden", [0, 1100, 1500, 1750]], ["parking", [1500, 600, 1860, 1200]]],
      [["double", 730, 1100, 180], ["double", 560, 900], ["double", 450, 600], ["passage", 560, 320, 100], ["passage", 730, 600, 300], ["passage", 900, 800, 220], ["door", 900, 520], ["passage", 800, 250, 130], ["door", 125, 300], ["door", 560, 150], ["door", 900, 170], ["door", 1420, 250], ["glasswall", 1200, 1100, 360], ["tallwindow", 150, 1100], ["tallwindow", 400, 1100], ["window", 0, 850, 200], ["window", 0, 450], ["window", 1500, 420, 180], ["tallwindow", 1500, 850], ["highwindow", 400, 0], ["window", 1350, 0, 120], ["highwindow", 125, 0]],
    ],
    [
      [["bedroom", [0, 600, 560, 1100], ["Main bedroom", "غرفة النوم الرئيسية"]], ["balcony", [560, 850, 900, 1100]], ["hall", [[560, 0], [680, 0], [680, 250], [900, 250], [900, 850], [560, 850], [560, 600], [740, 600], [740, 330], [560, 330]], ["Family hall", "صالة عائلية"]], ["void", [560, 330, 740, 600]], ["bedroom", [900, 650, 1500, 1100]], ["bath", [900, 400, 1200, 650]], ["dressing", [1200, 400, 1500, 650]], ["bedroom", [900, 0, 1500, 400]], ["bath", [0, 300, 280, 600]], ["dressing", [280, 300, 560, 600]], ["bedroom", [0, 0, 560, 300]], ["bath", [680, 0, 900, 250]]],
      [["door", 560, 720], ["sliding", 730, 850, 220], ["door", 900, 740], ["door", 900, 560, 80], ["door", 1350, 650], ["door", 900, 350], ["door", 150, 600, 80], ["door", 420, 600, 80], ["door", 680, 180, 80], ["door", 560, 180], ["glasswall", 280, 1100, 300], ["window", 0, 850], ["glasswall", 1200, 1100, 300], ["window", 1500, 880], ["window", 1500, 200], ["window", 1200, 0], ["window", 0, 150], ["highwindow", 0, 450], ["highwindow", 790, 0], ["window", 1500, 525, 100]],
    ],
  ], { height: 320, ground: "sand", look: { outside: ["stone", "#E2D6C0"], roof: ["stone", "#B9B6B0"], frame: ["darkmetal", "#2E3033"] } })],
  ["duplex", ["Duplex, two floors", "دوبلكس من طابقين"], home(["Duplex", "دوبلكس"], [
    [
      [["living", [0, 0, 600, 560]], ["stairs", [600, 0, 900, 420]], ["kitchen", [900, 0, 1300, 420]], ["dining", [900, 420, 1300, 800]], ["hall", [600, 420, 900, 800], ["Entrance", "المدخل"]], ["bath", [0, 560, 280, 800]], ["office", [280, 560, 600, 800]]],
      [["double", 750, 800], ["passage", 600, 490, 120], ["passage", 750, 420, 160], ["passage", 900, 620, 180], ["passage", 1100, 420, 180], ["door", 150, 560, 80], ["door", 600, 690], ["glasswall", 300, 0, 360], ["window", 0, 280, 200], ["window", 1100, 0, 180], ["window", 1300, 610, 180], ["window", 440, 800, 140], ["highwindow", 140, 800]],
    ],
    [
      [["bedroom", [0, 0, 600, 460], ["Main bedroom", "غرفة النوم الرئيسية"]], ["hall", [600, 0, 900, 800], ["Upper hall", "الصالة العلوية"]], ["bedroom", [900, 0, 1300, 420]], ["kids", [900, 420, 1300, 800]], ["dressing", [0, 460, 300, 800]], ["bath", [300, 460, 600, 800]]],
      [["door", 600, 390], ["door", 900, 350], ["door", 900, 520], ["door", 150, 460, 80], ["door", 600, 700, 80], ["glasswall", 300, 0, 320], ["window", 0, 200, 180], ["window", 1100, 0, 180], ["window", 1100, 800, 180], ["window", 750, 800, 180], ["highwindow", 450, 800]],
    ],
  ], { ground: "paving", look: { outside: ["white", "#EFEAE0"], roof: ["stone", "#A9A6A0"], frame: ["darkmetal", "#2E3033"] } })],
  ["villa1", ["Villa, one floor with pool", "فيلا طابق واحد مع مسبح"], home(["One floor villa", "فيلا طابق واحد"], [[
    [["majlis", [0, 500, 520, 960]], ["hall", [520, 460, 760, 960], ["Entrance", "المدخل"]], ["living", [760, 460, 1360, 960]], ["hall", [520, 340, 1360, 460], ["Corridor", "الممر"]], ["kitchen", [1360, 460, 1760, 960]], ["bedroom", [0, 0, 520, 500], ["Main bedroom", "غرفة النوم الرئيسية"]], ["bath", [520, 0, 760, 340]], ["bedroom", [760, 0, 1200, 340]], ["kids", [1200, 0, 1760, 340]], ["laundry", [1360, 340, 1760, 460]], ["garden", [0, 960, 1360, 1700]], ["parking", [1360, 960, 1760, 1700]]],
    [["double", 640, 960, 170], ["double", 520, 760], ["passage", 760, 760, 200], ["passage", 640, 460, 150], ["door", 520, 400], ["door", 640, 340, 80], ["door", 980, 340], ["door", 1290, 340], ["passage", 1060, 460, 200], ["passage", 1360, 700, 160], ["door", 1360, 400, 80], ["glasswall", 1060, 960, 360], ["tallwindow", 140, 960], ["tallwindow", 380, 960], ["window", 0, 730, 180], ["window", 0, 210, 180], ["highwindow", 640, 0], ["window", 980, 0, 180], ["window", 1480, 0, 180], ["window", 1760, 710, 180]],
  ]], { height: 330, ground: "grass", look: { outside: ["stone", "#E9DFCC"], roof: ["stone", "#B9B6B0"], frame: ["darkmetal", "#2E3033"] } })],
  ["villa3", ["Villa, three floors", "فيلا من ثلاثة طوابق"], () => {
    const two = templates.find(([k]) => k === "villa")[2]();
    const top = storey([["hall", [560, 0, 900, 600], ["Roof hall", "صالة السطح"]], ["majlis", [900, 0, 1500, 600], ["Roof majlis", "مجلس السطح"]], ["laundry", [0, 0, 560, 300]], ["maid", [0, 300, 560, 600]], ["balcony", [0, 600, 1500, 1100], ["Roof terrace", "تراس السطح"]]], [["double", 730, 600], ["double", 900, 300], ["door", 560, 150], ["door", 560, 450], ["glasswall", 1200, 600, 340], ["window", 1500, 300, 200], ["window", 1200, 0, 180], ["window", 0, 450], ["highwindow", 280, 0]], 320);
    // The stairs go on up to the roof storey.
    const upper = two.floors[1];
    const small = upper.rooms.at(-1);
    const stairs = { ...newRoom("stairs", small.points), id: small.id };
    upper.rooms[upper.rooms.length - 1] = stairs;
    upper.things = [...upper.things.filter((q) => !inside([q.x, q.z], small.points)), ...furnish(stairs, upper.holes, two.height)];
    return { ...two, name: ["Villa with roof majlis", "فيلا مع مجلس على السطح"], look: { ...two.look, outside: ["white", "#F1ECE2"] }, floors: [two.floors[0], upper, top] };
  }],
  ["farm", ["Farm rest house", "استراحة مزرعة"], home(["Rest house", "استراحة"], [[
    [["majlis", [0, 0, 760, 520], ["Large majlis", "المجلس الكبير"]], ["kitchen", [760, 0, 1140, 320]], ["bath", [760, 320, 1140, 520]], ["bedroom", [1140, 0, 1560, 520]], ["balcony", [0, 520, 1560, 800], ["Shaded porch", "رواق مظلل"]], ["garden", [0, 800, 1560, 1600]]],
    [["double", 380, 520, 200], ["door", 760, 150], ["door", 830, 520, 80], ["door", 1220, 520], ["tallwindow", 140, 520], ["tallwindow", 620, 520], ["window", 380, 0, 220], ["window", 0, 260, 180], ["window", 950, 0, 160], ["window", 1560, 260, 180], ["highwindow", 1000, 520]],
  ]], { height: 340, ground: "sand", roof: "hip", look: { outside: ["stone", "#D9C7A7"], roof: ["brick", "#B26A4F"], frame: ["walnut", "#77543A"] } })],
  ["building", ["Building, four floors", "مبنى من أربعة طوابق"], () => {
    const mirror = flip(1580);
    const core = [["stairs", [640, 0, 940, 420]], ["hall", [640, 420, 940, 800], ["Lobby", "بهو"]]];
    const typical = [[...flatOneRooms, ...mirror(flatOneRooms), ...core], [...flatOneHoles, ...mirror(flatOneHoles), ["door", 640, 310, 100], ["door", 940, 310, 100], ["passage", 790, 420, 160], ["glasswall", 790, 800, 220]]];
    const ground = [[["shop", [0, 0, 640, 800]], ["shop", [940, 0, 1580, 800]], ...core, ["parking", [0, 800, 1580, 1350]]], [["glasswall", 180, 800, 320], ["glasswall", 1400, 800, 320], ["sliding", 480, 800], ["sliding", 1100, 800], ["double", 790, 800], ["passage", 790, 420, 160]]];
    return home(["Residential building", "مبنى سكني"], [ground, typical, typical, typical], { height: 300, ground: "paving", look: { outside: ["paint", "#E9E1D2"], roof: ["stone", "#A9A6A0"], frame: ["darkmetal", "#2E3033"] } })();
  }],
  ["tower", ["Apartment tower, eight floors", "برج سكني من ثمانية طوابق"], () => {
    const four = templates.find(([k]) => k === "building")[2]();
    const typical = four.floors[1];
    return { ...four, name: ["Apartment tower", "برج سكني"], look: { ...four.look, outside: ["marble", "#F1EEEA"] }, floors: [four.floors[0], ...Array.from({ length: 6 }, () => copyFloor(typical)), four.floors.at(-1)] };
  }],
  ["office", ["Office", "مكتب"], home(["Office", "مكتب"], [[
    [["hall", [0, 500, 420, 900], ["Reception", "الاستقبال"]], ["office", [420, 0, 1300, 500], ["Open office", "مكتب مفتوح"]], ["office", [0, 0, 420, 500], ["Manager", "المدير"]], ["dining", [420, 620, 860, 900], ["Meeting room", "غرفة اجتماعات"]], ["hall", [420, 500, 1300, 620]], ["kitchen", [860, 620, 1100, 900], ["Pantry", "ركن القهوة"]], ["bath", [1100, 620, 1300, 900]]],
    [["double", 200, 900], ["passage", 420, 560, 95], ["door", 200, 500], ["passage", 800, 500, 200], ["door", 640, 620], ["door", 960, 620], ["door", 1200, 620, 80], ["glasswall", 640, 0], ["glasswall", 1020, 0], ["window", 200, 0, 180], ["window", 640, 900, 200], ["window", 1300, 250, 180], ["highwindow", 1300, 760]],
  ]], { roof: "none" })],
  ["shop", ["Shop", "محل"], home(["My shop", "محلي"], [[[["shop", [0, 0, 700, 620]], ["store", [700, 0, 940, 320]], ["bath", [700, 320, 940, 620]]], [["sliding", 180, 620], ["glasswall", 500, 620, 320], ["door", 700, 160], ["door", 700, 470, 80]]]], { roof: "none", height: 340 })],
  ["cafe", ["Coffee shop", "مقهى"], home(["My cafe", "مقهاي"], [[[["cafe", [0, 0, 820, 600]], ["kitchen", [820, 0, 1160, 340]], ["bath", [820, 340, 1160, 600]], ["balcony", [0, 600, 820, 860], ["Outdoor seating", "جلسة خارجية"]]], [["double", 410, 600], ["glasswall", 170, 600, 280], ["glasswall", 660, 600, 260], ["door", 820, 170], ["door", 820, 480, 80], ["window", 0, 300, 220]]]], { roof: "none", height: 340 })],
  ["restaurant", ["Restaurant", "مطعم"], home(["My restaurant", "مطعمي"], [[[["cafe", [0, 0, 1000, 760], ["Dining hall", "صالة الطعام"]], ["kitchen", [1000, 0, 1500, 460], ["Kitchen", "المطبخ"]], ["bath", [1000, 460, 1240, 760], ["Ladies", "سيدات"]], ["bath", [1240, 460, 1500, 760], ["Gents", "رجال"]], ["majlis", [0, 760, 500, 1160], ["Family room", "غرفة العائلات"]]], [["double", 760, 760, 180], ["door", 1000, 230], ["door", 1000, 700, 80], ["door", 1240, 700, 80], ["double", 250, 760], ["glasswall", 250, 0, 340], ["glasswall", 720, 0, 340], ["window", 0, 380, 220], ["window", 0, 960, 180]]]], { roof: "none", height: 360 })],
  ["salon", ["Salon or barber shop", "صالون"], home(["My salon", "صالوني"], [[[["salon", [0, 0, 760, 520]], ["waiting", [0, 520, 460, 780]], ["bath", [460, 520, 760, 780]]], [["passage", 230, 520, 200], ["door", 610, 520, 80], ["double", 230, 780], ["window", 0, 260, 200]]]], { roof: "none" })],
  ["clinic", ["Clinic", "عيادة"], home(["Clinic", "عيادة"], [[[["waiting", [0, 420, 700, 840], ["Reception", "الاستقبال"]], ["office", [0, 0, 420, 420], ["Doctor 1", "الطبيب 1"]], ["office", [420, 0, 840, 420], ["Doctor 2", "الطبيب 2"]], ["store", [840, 0, 1080, 420], ["Pharmacy store", "مخزن الأدوية"]], ["hall", [700, 420, 1080, 560]], ["bath", [700, 560, 1080, 840]]], [["double", 350, 840], ["door", 210, 420], ["door", 560, 420], ["passage", 700, 490, 100], ["door", 960, 420], ["door", 890, 560, 80], ["window", 210, 0, 180], ["window", 630, 0, 180], ["glasswall", 130, 840, 200]]]], { roof: "none" })],
  ["classroom", ["Classroom or training room", "فصل أو قاعة تدريب"], home(["Classroom", "فصل دراسي"], [[[["classroom", [0, 0, 820, 640]]], [["door", 740, 640], ["window", 200, 0, 220], ["window", 600, 0, 220]]]], { roof: "none", height: 320 })],
  ["labour", ["Staff accommodation", "سكن عمال"], () => {
    const [rooms, holes] = [[["hall", [0, 420, 1600, 560], ["Corridor", "الممر"]]], [["door", 0, 490, 100], ["door", 1600, 490, 100]]];
    for (let i = 0; i < 4; i += 1) { rooms.push(["maid", [i * 400, 0, i * 400 + 400, 420], [`Room ${i + 1}`, `غرفة ${i + 1}`]]); holes.push(["door", i * 400 + 320, 420], ["window", i * 400 + 200, 0]); }
    rooms.push(["dining", [0, 560, 600, 980]], ["kitchen", [600, 560, 1000, 980]], ["bath", [1000, 560, 1300, 980]], ["laundry", [1300, 560, 1600, 980]]);
    holes.push(["passage", 300, 560, 180], ["passage", 600, 850, 140], ["door", 1150, 560, 80], ["door", 1450, 560, 80], ["window", 300, 980, 200], ["window", 800, 980], ["highwindow", 1150, 980]);
    return home(["Staff accommodation", "سكن عمال"], [[rooms, holes], [rooms.map((r) => (["dining", "kitchen"].includes(r[0]) ? ["maid", r[1]] : r)), holes.map((q) => (q[0] === "passage" ? ["door", q[1], q[2]] : q)).filter((q) => q[2] !== 850)]], { ground: "paving", look: { outside: ["paint", "#E9E1D2"], roof: ["stone", "#A9A6A0"], frame: ["steel", "#CDD1D5"] } })();
  }],
  ["penthouse", ["Penthouse with terrace", "بنتهاوس مع تراس"], home(["Penthouse", "بنتهاوس"], [[
    [["living", [0, 420, 760, 900]], ["dining", [760, 420, 1160, 900]], ["kitchen", [1160, 420, 1560, 900]], ["bedroom", [0, 0, 520, 420], ["Main bedroom", "غرفة النوم الرئيسية"]], ["dressing", [520, 0, 780, 420]], ["bath", [780, 0, 1060, 420]], ["kids", [1060, 0, 1560, 420]], ["balcony", [0, 900, 1560, 1240], ["Terrace", "التراس"]]],
    [["double", 1360, 900], ["door", 440, 420], ["door", 520, 120, 80], ["door", 780, 330, 80], ["door", 1120, 420], ["passage", 760, 640, 220], ["passage", 1160, 640, 160], ["sliding", 380, 900, 320], ["glasswall", 960, 900, 300], ["window", 0, 200, 200], ["window", 0, 660, 220], ["window", 1310, 0, 200], ["highwindow", 920, 0], ["window", 1560, 660, 180]],
  ]], { roof: "none", height: 320 })],
  ["townhouse", ["Townhouse, two floors", "تاون هاوس من طابقين"], home(["Townhouse", "تاون هاوس"], [
    [
      [["living", [0, 500, 600, 980]], ["stairs", [0, 180, 300, 500]], ["bath", [0, 0, 300, 180]], ["kitchen", [300, 0, 600, 500]], ["garden", [0, 980, 600, 1380]]],
      [["double", 140, 980], ["passage", 150, 500, 160], ["passage", 440, 500, 180], ["door", 300, 90, 80], ["glasswall", 420, 980, 260], ["window", 450, 0], ["highwindow", 130, 0], ["window", 0, 760, 200]],
    ],
    [
      [["bedroom", [0, 540, 600, 980], ["Main bedroom", "غرفة النوم الرئيسية"]], ["hall", [[300, 180], [600, 180], [600, 540], [0, 540], [0, 500], [300, 500]], ["Upper hall", "الصالة العلوية"]], ["void", [0, 180, 300, 500]], ["bath", [0, 0, 240, 180]], ["kids", [240, 0, 600, 180]]],
      [["door", 450, 540], ["door", 480, 180], ["glasswall", 300, 980, 320], ["window", 420, 0], ["highwindow", 120, 0], ["window", 600, 380], ["door", 240, 130, 80]],
    ],
  ], { ground: "paving", look: { outside: ["stone", "#D9CDB8"], roof: ["stone", "#B9B6B0"], frame: ["darkmetal", "#2E3033"] } })],
  ["courtyard", ["Courtyard house", "بيت بفناء داخلي"], home(["Courtyard house", "بيت الفناء"], [[
    [["majlis", [0, 900, 620, 1400]], ["hall", [620, 900, 940, 1400], ["Entrance", "المدخل"]], ["dining", [940, 900, 1500, 1400]], ["living", [0, 420, 420, 900]], ["garden", [420, 420, 1080, 900], ["Courtyard", "الفناء"]], ["kitchen", [1080, 420, 1500, 900]], ["bedroom", [0, 0, 500, 420]], ["bath", [500, 0, 760, 420]], ["bedroom", [760, 0, 1240, 420]], ["laundry", [1240, 0, 1500, 420]]],
    [["double", 780, 1400, 180], ["double", 620, 1150], ["passage", 940, 1150, 200], ["double", 750, 900], ["sliding", 420, 660, 260], ["sliding", 1080, 660, 220], ["door", 200, 420], ["door", 500, 300, 80], ["door", 1000, 420], ["door", 1370, 420], ["door", 1300, 900], ["door", 200, 900], ["tallwindow", 160, 1400], ["tallwindow", 440, 1400], ["window", 1220, 1400, 220], ["window", 250, 0], ["window", 1000, 0], ["highwindow", 630, 0], ["window", 0, 660, 200]],
  ]], { height: 340, ground: "sand", roof: "none", look: { outside: ["stone", "#E2D6C0"], roof: ["stone", "#B9B6B0"], frame: ["walnut", "#77543A"] } })],
  ["beach", ["Beach house", "شاليه على البحر"], home(["Beach house", "شاليه"], [[
    [["living", [0, 0, 620, 520]], ["kitchen", [620, 0, 960, 300]], ["bath", [620, 300, 960, 520]], ["bedroom", [960, 0, 1400, 520]], ["balcony", [0, 520, 1400, 820], ["Deck", "الشرفة"]], ["garden", [0, 820, 1400, 1560]]],
    [["sliding", 310, 520, 360], ["passage", 620, 160, 140], ["door", 960, 420], ["door", 700, 520, 80], ["sliding", 1180, 520, 240], ["glasswall", 0, 260, 300], ["window", 790, 0, 140], ["window", 1180, 0, 200], ["highwindow", 860, 520]],
  ]], { height: 320, ground: "sand", roof: "gable", look: { outside: ["white", "#F5F3EE"], roof: ["teak", "#A4703F"], frame: ["white", "#F3F2EE"] } })],
  ["gym", ["Gym and prayer room", "صالة رياضية مع مصلى"], home(["Gym", "صالة رياضية"], [[
    [["hall", [0, 0, 900, 700], ["Training floor", "صالة التدريب"]], ["waiting", [0, 700, 460, 1000]], ["prayer", [460, 700, 900, 1000]], ["bath", [900, 0, 1200, 340], ["Changing room", "غرفة تبديل"]], ["bath", [900, 340, 1200, 700], ["Showers", "الحمامات"]], ["store", [900, 700, 1200, 1000]]],
    [["double", 230, 1000], ["passage", 230, 700, 200], ["door", 680, 700], ["door", 900, 170], ["door", 900, 520], ["door", 900, 850], ["glasswall", 250, 0, 360], ["glasswall", 650, 0, 360], ["window", 0, 350, 260], ["window", 680, 1000]],
  ]], { roof: "none", height: 360 })],
  ["supermarket", ["Supermarket", "سوبرماركت"], home(["Supermarket", "سوبرماركت"], [[
    [["shop", [0, 0, 1000, 800]], ["store", [1000, 0, 1400, 420], ["Stock room", "المخزن"]], ["office", [1000, 420, 1400, 800]], ["parking", [0, 800, 1400, 1300]]],
    [["sliding", 300, 800, 260], ["glasswall", 720, 800, 360], ["door", 1000, 220, 100], ["door", 1000, 620], ["window", 1400, 620], ["double", 1200, 0]],
  ]], { roof: "flat", height: 380, ground: "paving", look: { outside: ["white", "#F4F4F4"], roof: ["stone", "#A9A6A0"], frame: ["paint", "#8A1538"] } })],
  ["nursery", ["Nursery", "حضانة"], home(["Nursery", "حضانة"], [[
    [["kids", [0, 0, 560, 480], ["Class 1", "فصل 1"]], ["kids", [560, 0, 1120, 480], ["Class 2", "فصل 2"]], ["hall", [0, 480, 1120, 620], ["Corridor", "الممر"]], ["waiting", [0, 620, 520, 960]], ["bath", [520, 620, 780, 960]], ["office", [780, 620, 1120, 960]], ["garden", [1120, 0, 1760, 960], ["Play area", "ساحة اللعب"]]],
    [["double", 260, 960], ["passage", 260, 620, 180], ["door", 460, 480], ["door", 680, 480], ["door", 650, 620, 80], ["door", 940, 620], ["double", 1120, 550], ["window", 280, 0, 240], ["window", 840, 0, 240], ["window", 940, 960], ["highwindow", 650, 960]],
  ]], { roof: "none", height: 320, ground: "grass" })],
  ["warehouse", ["Warehouse with office", "مستودع مع مكتب"], home(["Warehouse", "مستودع"], [[
    [["store", [0, 0, 1500, 1000], ["Warehouse", "المستودع"]], ["office", [1500, 0, 1900, 420]], ["waiting", [1500, 420, 1900, 760]], ["bath", [1500, 760, 1900, 1000]], ["parking", [0, 1000, 1900, 1500]]],
    [["double", 400, 1000, 300], ["double", 1050, 1000, 300], ["door", 1500, 300], ["door", 1700, 420], ["door", 1560, 760, 80], ["double", 1900, 590], ["window", 1700, 0, 180], ["highwindow", 300, 0], ["highwindow", 900, 0], ["highwindow", 1700, 1000]],
  ]], { roof: "gable", height: 500, ground: "paving", look: { outside: ["steel", "#CDD1D5"], roof: ["steel", "#A9B2B8"], frame: ["darkmetal", "#2E3033"] } })],
  ["empty", ["Empty: draw it yourself", "فارغ: ارسمه بنفسك"], () => ({ ...home(["My home", "منزلي"], [[[], []]])(), roof: "none" })],
];

/** Things that are white or steel in every home. */
const plainly = new Set(["toilet", "basin", "bathtub", "shower", "washer", "fridge", "splitac", "car", "whiteboard"]);
/** A home in the materials of a style: floors, walls and all its furniture. */
export const dressHome = (h, key) => {
  const set = styles.find(([k]) => k === key)[2];
  const soft = ([look, colour]) => { const c = colour || lookOf(look)[2]; return `#${[1, 3, 5].map((i) => Math.round(parseInt(c.slice(i, i + 2), 16) * 0.3 + 246 * 0.7).toString(16).padStart(2, "0")).join("")}`; };
  const stone = pair(["brick", "stone"].includes(set.stone[0]) ? ["marble"] : set.stone);
  const done = new Map();
  const dressed = (q) => { const parts = partsOf(q); if (!done.has(parts)) done.set(parts, restyle(parts, key)); return done.get(parts); };
  return {
    ...h,
    floors: h.floors.map((f) => ({
      ...f,
      rooms: f.rooms.map((r) => {
        if (r.walls !== "full") return r;
        const wood = ["oak", "walnut", "teak", "ash", "rattan"].includes(r.floor[0]);
        return { ...r, floor: ["fabric", "stone"].includes(r.floor[0]) ? r.floor : wood ? pair(set.wood[0] === "white" || set.wood[0] === "black" || set.wood[0] === "rattan" ? ["ash"] : set.wood) : r.kind === "bath" ? r.floor : stone, wall: r.wall[0] === "tile" ? r.wall : ["paint", soft(set.paint)] };
      }),
      things: f.things.map((q) => (q.up || plainly.has(q.key) ? q : { ...q, parts: dressed(q), key: undefined, recipe: undefined })),
    })),
  };
};

/** The same storey again with ids of its own. */
export const copyFloor = (floor) => ({ id: newId("f"), rooms: floor.rooms.map((r) => ({ ...r, id: newId("r"), points: r.points.map((p) => [...p]) })), holes: floor.holes.map((h) => ({ ...h, id: newId("h") })), things: floor.things.map((t) => ({ ...t, id: newId("t") })) });

/** The floor of a room, without the part the stairs from the storey below come up through. */
export const floorOf = (room, below) => {
  const up = below?.things.find((q) => q.up && inside([q.x, q.z], room.points));
  if (!up || !isRect(room.points)) return room.points;
  const [x0, z0, x1, z1] = spanOf(room.points);
  const [a, b, c] = spanOf(footOf(up));
  return a - x0 < 30 && c + 20 < x1 && b - 5 > z0 ? [[x0, z0], [x1, z0], [x1, z1], [c + 4, z1], [c + 4, b - 2], [x0, b - 2]] : room.points;
};

/* ── Files ────────────────────────────────────────────────── */

/** Reads a saved home, or throws when the file is something else. */
export const readHome = (text) => {
  const h = JSON.parse(text);
  if (h?.ehanHome !== 1 || !Array.isArray(h.floors) || !h.floors.length || h.floors.length > 30) throw new Error("not a home");
  const number = (n, min, max, usual) => (Number.isFinite(n) ? Math.min(Math.max(n, min), max) : usual);
  const place = (n) => { if (!Number.isFinite(n) || Math.abs(n) > 30000) throw new Error("bad number"); return n; };
  const words = (v, usual) => (Array.isArray(v) && v.length === 2 ? v.map((n) => String(n).slice(0, 60)) : typeof v === "string" ? [v, v].map((n) => n.slice(0, 60)) : usual);
  const skin = (v, usual) => (Array.isArray(v) && lookOf(v[0])[0] === v[0] && /^#[0-9a-f]{6}$/i.test(v[1]) ? [v[0], v[1]] : usual);
  const some = (list, most) => (Array.isArray(list) ? list.slice(0, most) : []);
  const one = (value, list, usual) => (list.some(([k]) => k === value) ? value : usual);
  const sidesOf = (sides, count) => Object.fromEntries(Object.entries(sides).slice(0, 60).filter(([i, s]) => Number(i) >= 0 && Number(i) < count && s).map(([i, s]) => [Number(i), { ...(s.as && one(s.as, wallKinds, "") && { as: s.as }), ...(skin(s.look) && { look: skin(s.look) }) }]));
  return {
    name: words(h.name, ["My home", "منزلي"]), height: number(h.height, 200, 700, 300), roof: one(h.roof, roofs, "flat"), ground: one(h.ground, grounds, "plain"),
    look: { outside: skin(h.look?.outside, ["white", "#F1ECE2"]), roof: skin(h.look?.roof, ["stone", "#B9B6B0"]), frame: skin(h.look?.frame, ["darkmetal", "#2E3033"]) },
    floors: h.floors.map((f) => ({
      id: newId("f"),
      rooms: some(f.rooms, 200).filter((r) => Array.isArray(r.points) && r.points.length > 2 && r.points.length < 60).map((r) => {
        const kind = one(r.kind, roomKinds, "living");
        const start = newRoom(kind, r.points.map(([x, z]) => [place(x), place(z)]), words(r.name));
        return { ...start, walls: Object.hasOwn(strength, r.walls) ? r.walls : start.walls, floor: skin(r.floor, start.floor), wall: skin(r.wall, start.wall), ...(r.sides && typeof r.sides === "object" && { sides: sidesOf(r.sides, r.points.length) }) };
      }),
      holes: some(f.holes, 400).map((q) => { const start = newHole(one(q.kind, holeKinds, "door"), place(q.x), place(q.z)); return { ...start, ...(q.look && skin(q.look) && { look: skin(q.look) }), w: number(q.w, 30, 1200, start.w), h: number(q.h, 30, 700, start.h), y: number(q.y, 0, 500, start.y) }; }),
      things: some(f.things, 600).flatMap((q) => {
        const spotAt = [place(q.x), place(q.z), number(q.turn, -3600, 3600, 0), number(q.y, 0, 1000, 0)];
        const name = words(q.name);
        if (q.recipe) { const recipe = readRecipe(q.recipe); return recipe ? [thingFrom({ recipe, name }, ...spotAt)] : []; }
        if (q.parts) return [thingFrom({ parts: readModel(JSON.stringify({ ehanModel: 1, parts: q.parts }), readPlan, readRecipe), name, ...(q.up === true && { up: true }) }, ...spotAt)];
        return makers.has(q.key) ? [thingFrom({ key: q.key, name }, ...spotAt)] : [];
      }),
    })),
  };
};
export const writeHome = (h) => JSON.stringify({ ehanHome: 1, ...h });
