// Cabinets, kitchens, counters and seats that follow a line on the floor: straight, L, U,
// round, or any line the customer draws. Also flat and upright boards cut to any outline.
//
// A recipe says everything about one of them, and its first part keeps it, so the shape can
// be changed later:
//   { use, shape, a, b, c, turn, sweep, faces, points, depth, high, top, uppers, fronts, wide, looks }
// Sizes are centimetres. The line is where the backs stand; fronts are on its right-hand side
// when seen from above with x to the right and z towards the viewer.

import { box, cabinet, doors, drawers, part } from "./modelLibrary";
import { boundsOfAll, lookOf, newId, newPart } from "./modelParts";

export const uses = [
  ["kitchen", ["Kitchen", "مطبخ"], { depth: 60, high: 86, a: 360, b: 240, c: 240, uppers: true, fronts: "mix", wide: 60, looks: { frame: "white", front: "white", top: "marble", metal: "steel" } }],
  ["wardrobe", ["Wardrobe", "خزانة ملابس"], { depth: 60, high: 240, a: 300, b: 200, c: 200, uppers: false, fronts: "doors", wide: 50, looks: { frame: "oak", front: "white", top: "oak", metal: "gold" } }],
  ["cabinet", ["Low cabinet", "خزانة منخفضة"], { depth: 45, high: 80, a: 300, b: 180, c: 180, uppers: false, fronts: "mix", wide: 50, looks: { frame: "walnut", front: "walnut", top: "walnut", metal: "gold" } }],
  ["shelves", ["Open shelves", "رفوف مفتوحة"], { depth: 35, high: 210, a: 300, b: 180, c: 180, uppers: false, fronts: "open", wide: 80, looks: { frame: "oak", front: "oak", top: "oak", metal: "darkmetal" } }],
  ["counter", ["Reception counter", "كاونتر استقبال"], { depth: 60, high: 108, a: 280, b: 160, c: 160, uppers: false, fronts: "doors", wide: 60, looks: { frame: "white", front: "walnut", top: "marble", metal: "gold" } }],
  ["seat", ["Majlis or bench seat", "جلسة مجلس"], { depth: 80, high: 42, a: 400, b: 260, c: 260, uppers: false, fronts: "open", wide: 90, looks: { frame: "walnut", front: "velvet", top: "fabric", metal: "gold" } }],
  ["plate", ["Flat board: top, floor or rug", "لوح أفقي: سطح أو أرضية أو سجادة"], { depth: 100, high: 75, thick: 4, a: 200, b: 120, c: 120, looks: { frame: "oak", front: "oak", top: "oak", metal: "gold" } }],
  ["upright", ["Upright board: panel, headboard or sign", "لوح قائم: لوحة أو ظهر سرير"], { depth: 5, high: 0, thick: 4, a: 200, b: 120, c: 120, looks: { frame: "oak", front: "oak", top: "walnut", metal: "gold" } }],
];
export const shapes = [
  ["straight", ["Straight", "مستقيم"]], ["l", ["L shape", "حرف L"]], ["u", ["U shape", "حرف U"]], ["round", ["Half circle", "نصف دائرة"]], ["own", ["Draw your own", "ارسم شكلك"]],
];
export const frontKinds = [["mix", ["Doors and drawers", "أبواب وأدراج"]], ["doors", ["Doors", "أبواب"]], ["drawers", ["Drawers", "أدراج"]], ["glass", ["Glass doors", "أبواب زجاجية"]], ["open", ["Open shelves", "رفوف مفتوحة"]]];
export const isBoard = (use) => use === "plate" || use === "upright";
const usualOf = (key) => uses.find(([k]) => k === key) || uses[0];
const lookPair = (look) => (Array.isArray(look) ? look : [look, lookOf(look)[2]]);

/** A recipe with everything filled in, from a use and what should differ. */
export const recipeFor = (use, more = {}) => {
  const [key, , usual] = usualOf(use);
  const looks = Object.fromEntries(Object.entries({ ...usual.looks, ...more.looks }).map(([role, look]) => [role, lookPair(look)]));
  const own = isBoard(key) ? [[-100, -60], [40, -60], [100, 0], [40, 60], [-100, 60]] : [[-150, 120], [-150, -60], [-40, -120], [150, -120]];
  return { side: "left", sweep: 180, faces: key === "counter" ? "out" : "in", points: own, thick: 4, fronts: "doors", wide: 60, uppers: false, ...usual, shape: "l", ...more, use: key, looks };
};

/* ── The line ─────────────────────────────────────────────── */

/** The corners of the back line. */
export const lineOf = ({ shape, a, b, c, side, sweep, faces, points, depth, wide }) => {
  if (shape === "own") return points;
  if (shape === "l") return side === "left" ? [[-a / 2, b], [-a / 2, 0], [a / 2, 0]] : [[-a / 2, 0], [a / 2, 0], [a / 2, b]];
  if (shape === "u") return [[-a / 2, b], [-a / 2, 0], [a / 2, 0], [a / 2, c]];
  if (shape === "round") {
    const out = faces === "out";
    const r = Math.max(out ? a / 2 - depth : a / 2, 20);
    const arc = (sweep * Math.PI) / 180;
    const n = Math.max(3, Math.round((r * arc) / wide), Math.ceil(sweep / 30));
    return Array.from({ length: n + 1 }, (_, i) => { const q = Math.PI / 2 - arc / 2 + (arc * i) / n; return [-r * Math.cos(q), (out ? 1 : -1) * r * Math.sin(q)]; });
  }
  return [[-a / 2, 0], [a / 2, 0]];
};
const same = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.5;
/** Each straight piece of a line: start, direction, the way it faces, length, and turn in degrees. */
const legsOf = (line) => line.slice(1).flatMap((q, i) => {
  const p = line[i];
  const long = Math.hypot(q[0] - p[0], q[1] - p[1]);
  if (long < 0.5) return [];
  const u = [(q[0] - p[0]) / long, (q[1] - p[1]) / long];
  const n = [-u[1], u[0]];
  return [{ p, q, u, n, long, turn: (Math.atan2(n[0], n[1]) * 180) / Math.PI }];
});
/** Where the front lines of two pieces that follow each other meet, at a distance from the back. */
const miter = (one, two, d) => {
  const k = d / Math.max(1 + one.n[0] * two.n[0] + one.n[1] * two.n[1], 0.35);
  return [one.q[0] + (one.n[0] + two.n[0]) * k, one.q[1] + (one.n[1] + two.n[1]) * k];
};
const round = (n) => Math.round(n * 100) / 100;
/** The strip between two distances from the line, as an outline seen from above. */
export const stripOf = (line, from, to, past = 0) => {
  const legs = legsOf(line);
  const closed = same(line[0], line.at(-1)) && legs.length > 2;
  const edge = (d) => {
    const ends = closed ? null : [[legs[0].p, legs[0].n, legs[0].u, -past], [legs.at(-1).q, legs.at(-1).n, legs.at(-1).u, past]].map(([p, n, u, e]) => [p[0] + n[0] * d + u[0] * e, p[1] + n[1] * d + u[1] * e]);
    const inner = legs.slice(0, -1).map((leg, i) => miter(leg, legs[i + 1], d));
    return closed ? [miter(legs.at(-1), legs[0], d), ...inner, miter(legs.at(-1), legs[0], d)] : [ends[0], ...inner, ends[1]];
  };
  return [...edge(from), ...edge(to).reverse()];
};

/** A board of any outline, seen from above: points in centimetres, standing at a height. */
export const plate = (name, points, y, thick, look, more = {}) => {
  const [xs, zs] = [points.map((p) => p[0]), points.map((p) => p[1])];
  const [x0, x1, z0, z1] = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)];
  const [w, d] = [Math.max(x1 - x0, 0.5), Math.max(z1 - z0, 0.5)];
  return part(name, "plate", [round(w), thick, round(d)], [(x0 + x1) / 2, y, (z0 + z1) / 2], look, { ...more, outline: points.map(([x, z]) => [round((x - x0) / w), round((z - z0) / d)].map((n) => Math.round(n * 1000) / 1000)) });
};

/* ── What stands along it ─────────────────────────────────── */

const skin = ([look, colour], role) => (p) => ({ ...p, look, colour, role });
const place = (parts, leg, at) => {
  const a = (leg.turn * Math.PI) / 180;
  const [x, z] = [leg.p[0] + leg.u[0] * at, leg.p[1] + leg.u[1] * at];
  return parts.map((p) => ({ ...p, turn: (((p.turn + leg.turn) % 360) + 360) % 360, at: [x + p.at[0] * Math.cos(a) + p.at[2] * Math.sin(a), p.at[1], z - p.at[0] * Math.sin(a) + p.at[2] * Math.cos(a)] }));
};

/** One unit with its back at z 0, looking forward. `kind` is one of frontKinds, or sink, hob. */
const unit = (kind, [w, h, d], y, L, { rows = 2, drawersHigh = 3, hinge = 0 } = {}) => {
  const frame = skin(L.frame, "frame");
  const front = skin(L.front, "front");
  const metal = skin(L.metal, "metal");
  const dress = (list) => list.map((p) => (["Handle"].includes(p.name[0]) ? metal(p) : p.name[0] === "Glass" ? p : ["Drawer box"].includes(p.name[0]) ? p : front(p)));
  const deep = d - 2;
  const body = cabinet([w, h, deep], [0, y, deep / 2], "white", { rows: kind === "drawers" || kind === "hob" ? 1 : rows }).map(frame);
  if (kind === "open") return cabinet([w, h, d], [0, y, d / 2], "white", { rows }).map(frame);
  if (kind === "drawers") return [...body, ...dress(drawers([w, h, deep], [0, y, deep], [1, drawersHigh], "white"))];
  if (kind === "hob") {
    const leaf = newId("l");
    return [...body, box(["Oven door", "باب الفرن"], [w - 0.6, h * 0.72, 2], [0, y + 2, deep + 1], "darkglass", { leaf, opens: "down" }), metal(box("handle", [w * 0.76, 1.6, 2], [0, y + h * 0.66, deep + 3.4], "steel", { leaf })), front(box("panel", [w - 0.6, h * 0.22, 2], [0, y + h * 0.77, deep + 1], "white"))];
  }
  const two = w > 62;
  const leaves = dress(doors([w, h], [0, y, deep], two ? 2 : 1, "white", { glass: kind === "glass", high: y > 100 ? 0.2 : h > 150 ? 0.45 : 0.78, long: h > 150 ? 40 : 14 }));
  if (two || hinge % 2 === 0) return [...body, ...leaves];
  // Every second single door has its hinge on the other side.
  return [...body, ...leaves.map((p) => ({ ...p, at: [-p.at[0], p.at[1], p.at[2]], ...(p.opens && { opens: "right" }) }))];
};
const tapAndBasin = (w, d, y) => [box("basin", [Math.min(w - 8, 52), 0.8, d * 0.62], [0, y - 0.2, d * 0.52], "steel"), part("tap", "cylinder", [2.6, 28, 2.6], [0, y, d * 0.12], "steel"), box("tap", [2.4, 2.4, 18], [0, y + 26, d * 0.12 + 8], "steel")];

/** How far each piece loses room at its ends because the next one turns towards its front. */
const trims = (legs, d, closed) => legs.map((leg, i) => {
  const before = legs[i - 1] || (closed && legs.at(-1));
  const after = legs[i + 1] || (closed && legs[0]);
  const m0 = before && miter(before, leg, d);
  const m1 = after && miter(leg, after, d);
  const along = (m, p) => (m[0] - p[0]) * leg.u[0] + (m[1] - p[1]) * leg.u[1];
  return [m0 ? Math.max(along(m0, leg.p), 0) : 0, m1 ? Math.max(-along(m1, leg.q), 0) : 0];
});
/** The pieces that close the corners between two units. */
const corners = (legs, d, closed, make) => legs.flatMap((leg, i) => {
  const next = legs[i + 1] || (closed && legs[0]);
  if (!next) return [];
  const v = leg.q;
  const m = miter(leg, next, d);
  const t = -((m[0] - v[0]) * leg.u[0] + (m[1] - v[1]) * leg.u[1]);
  if (Math.abs(t) < 0.4) return [];
  return make(t > 0
    ? [[v[0] - leg.u[0] * t, v[1] - leg.u[1] * t], v, [v[0] + next.u[0] * t, v[1] + next.u[1] * t], m]
    : [v, [v[0] + leg.n[0] * d, v[1] + leg.n[1] * d], m, [v[0] + next.n[0] * d, v[1] + next.n[1] * d]], t > 0);
});

/** The parts of a recipe, standing on the floor round the middle. */
const build = (r) => {
  const L = r.looks;
  const [frame, front, top, metal] = ["frame", "front", "top", "metal"].map((role) => skin(L[role], role));
  if (isBoard(r.use)) {
    const points = outlineOf(r);
    if (r.use === "upright") {
      const [xs, ys] = [points.map((p) => p[0]), points.map((p) => p[1])];
      const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
      const [w, h] = [x1 - x0, y1 - y0];
      // Seen from the front: what is drawn lower on the plan is nearer to the floor.
      return [top(part("panel", "cutout", [round(w), round(h), r.thick], [0, r.high, 0], "oak", { outline: points.map(([x, y]) => [(x - x0) / w, (y1 - y) / h].map((n) => Math.round(n * 1000) / 1000)) }))];
    }
    const board = top(plate("top", points, Math.max(r.high - r.thick, 0), r.thick, "oak"));
    if (!r.legs || r.high - r.thick < 5) return [board];
    // Legs stand a little inside the corners.
    const mid = [points.reduce((s, p) => s + p[0], 0) / points.length, points.reduce((s, p) => s + p[1], 0) / points.length];
    const spots = points.length > 8 ? points.filter((_, i) => i % Math.ceil(points.length / 5) === 0) : points;
    return [board, ...spots.map(([x, z]) => metal(part("leg", "cylinder", [5, r.high - r.thick, 5], [mid[0] + (x - mid[0]) * 0.82, 0, mid[1] + (z - mid[1]) * 0.82], "gold")))];
  }

  const line = lineOf(r);
  const legs = legsOf(line);
  if (!legs.length) return [];
  const closed = same(line[0], line.at(-1)) && legs.length > 2;
  const { depth: d, high: h, use } = r;
  const smooth = r.shape === "round";
  // A round worktop is cut round, not in straight pieces.
  const fine = smooth ? lineOf({ ...r, wide: Math.max((r.a * r.sweep) / 6000, 4) }) : line;
  const parts = [];
  /** Units side by side along every piece; `make` gets (which, width, piece number, how many there). */
  const row = (deep, make) => {
    const cut = trims(legs, deep, closed);
    let count = 0;
    legs.forEach((leg, k) => {
      const long = leg.long - cut[k][0] - cut[k][1];
      if (long < 8) return;
      const n = smooth ? 1 : Math.max(1, Math.round(long / r.wide));
      for (let i = 0; i < n; i += 1) { parts.push(...place(make(count, long / n, k, n, i), leg, cut[k][0] + (long / n) * (i + 0.5))); count += 1; }
    });
  };
  const longest = legs.reduce((best, leg, i) => (leg.long > legs[best].long ? i : best), 0);
  const other = legs.length > 1 && !smooth ? legs.findIndex((leg, i) => i !== longest && leg.long > d + 55) : -1;

  if (use === "seat") {
    parts.push(metal(plate("base", stripOf(fine, 3, d - 4), 0, 5, "gold")), frame(plate("body", stripOf(fine, 0, d), 5, Math.max(h - 21, 4), "walnut")));
    row(d, (i, w) => [
      front(part("cushion", "soft", [w - 0.6, 16, d - 16], [0, h - 16, 16 + (d - 16) / 2], "velvet")),
      front(part("back", "soft", [w - 0.6, 40, 18], [0, h - 4, 10], "velvet")),
      ...(w > 55 ? [top(part("pillow", "soft", [38, 34, 12], [w * 0.22, h, 24], "fabric"))] : []),
    ]);
    parts.push(...corners(legs, d, closed, (o, inside) => [front(plate("cushion", o, h - 15, 14, "velvet")), ...(inside && !smooth ? [] : [])]));
    // In a corner the back cushions run on to the wall.
    trims(legs, d, closed).forEach(([t0, t1], k) => {
      if (t0 > 20) parts.push(...place([front(part("back", "soft", [t0 - 1, 40, 18], [0, h - 4, 10], "velvet"))], legs[k], t0 / 2));
      if (t1 > 20) parts.push(...place([front(part("back", "soft", [t1 - 1, 40, 18], [0, h - 4, 10], "velvet"))], legs[k], legs[k].long - t1 / 2));
    });
    return parts;
  }

  const foot = use === "shelves" ? 6 : use === "counter" ? 6 : 10;
  const slab = use === "wardrobe" || use === "shelves" ? 2 : 4;
  const tall = h - foot - slab;
  parts.push(top(plate(use === "kitchen" || use === "counter" ? "worktop" : "top", stripOf(fine, 0, d + (use === "wardrobe" || use === "shelves" ? 0.5 : 2.5), use === "wardrobe" ? 0 : 1), h - slab, slab, "marble")));
  parts.push(skin(["black", lookOf("black")[2]])(plate("base", stripOf(fine, 2, d - (use === "counter" ? 3 : 7)), 0, foot, "black")));

  if (use === "counter") {
    // Customers see the panels; the staff side is open shelves.
    row(d, (i, w) => [...cabinet([w, tall, d - 4], [0, foot, (d - 4) / 2], "white", { rows: 3, top: false }).filter((p) => p.name[0] !== "Back").map(frame), front(box("panel", [w - 0.3, tall, 3], [0, foot, d - 2.5], "walnut")), box("light", [w, 1.2, 1.2], [0, foot + tall - 2, d - 0.3], "light")]);
    parts.push(...corners(legs, d, closed, (o) => [front(plate("panel", o, foot, tall, "walnut"))]));
    return parts;
  }

  const kindAt = (i, k, n, at) => {
    if (r.fronts !== "mix") return r.fronts;
    if (use === "kitchen" && !smooth) {
      if (k === longest && at === Math.floor((n - 1) / 2)) return "sink";
      if (other >= 0 ? k === other && at === Math.floor(n / 2) : n > 3 && at === n - 2) return "hob";
    }
    return i % 3 === 1 ? "drawers" : "doors";
  };
  const hobs = [];
  row(d, (i, w, k, n, at) => {
    const kind = kindAt(i, k, n, at);
    const made = unit(kind === "sink" ? "doors" : kind, [w, tall, d], foot, L, { rows: use === "wardrobe" ? 4 : use === "shelves" ? Math.max(2, Math.round(tall / 36)) : 2, hinge: i });
    if (kind === "sink") return [...made, ...tapAndBasin(w, d, h)];
    if (kind === "hob") {
      hobs.push([k, at]);
      return [...made, box(["Hob", "موقد"], [Math.min(w - 4, 58), 0.8, d * 0.8], [0, h, d * 0.52], "darkglass", { colour: "#101215" }), ...(r.uppers ? [box(["Hood", "شفاط"], [Math.min(w, 60), 10, 44], [0, h + 64, 22], "steel"), box(["Hood", "شفاط"], [26, 62, 26], [0, h + 74, 14], "steel")] : [])];
    }
    return made;
  });
  parts.push(...corners(legs, d - 2, closed, (o) => [(use === "shelves" ? frame : front)(plate(["Corner", "زاوية"], o, foot, tall, "white"))]));

  if (r.uppers && use === "kitchen") {
    const deep = 35;
    const from = h + 58;
    const high = 72;
    // The same places along the wall as the units below, so the doors line up.
    const cut = trims(legs, d, closed);
    legs.forEach((leg, k) => {
      const long = leg.long - cut[k][0] - cut[k][1];
      if (long < 8) return;
      const n = smooth ? 1 : Math.max(1, Math.round(long / r.wide));
      for (let i = 0; i < n; i += 1) {
        if (hobs.some(([a, b]) => a === k && b === i)) continue;
        parts.push(...place(unit("doors", [long / n, high, deep], from, L, { hinge: i }), leg, cut[k][0] + (long / n) * (i + 0.5)));
      }
      // Beside a corner the cupboards run on, as they are less deep than the units below.
      const own = trims(legs, deep, closed)[k];
      [[cut[k][0] - own[0], (cut[k][0] + own[0]) / 2], [cut[k][1] - own[1], leg.long - (cut[k][1] + own[1]) / 2]].forEach(([w, at], hinge) => {
        if (w > 18) parts.push(...place(unit("doors", [w, high, deep], from, L, { hinge }), leg, at));
        else if (w > 0.5) parts.push(...place([front(box("panel", [w, high, deep - 2], [0, from, deep / 2 - 1], "white"))], leg, at));
      });
    });
    parts.push(...corners(legs, deep - 2, closed, (o) => [front(plate(["Corner", "زاوية"], o, from, high, "white"))]));
    parts.push(top(plate("wall", stripOf(fine, 0, 1.2), h, from - h, "marble")));
    parts.push(plate("light", stripOf(fine, deep - 6, deep - 4), from - 1.2, 1.2, "light"));
  }
  return parts;
};

/** The outline of a board, in centimetres. */
export function outlineOf({ shape, a, b, c, side, sweep, points, depth }) {
  if (shape === "own") return points;
  const d = Math.min(depth, a);
  if (shape === "straight") return [[-a / 2, -d / 2], [a / 2, -d / 2], [a / 2, d / 2], [-a / 2, d / 2]];
  if (shape === "round") {
    const arc = (sweep * Math.PI) / 180;
    const n = Math.max(12, Math.round(sweep / 5));
    const rim = Array.from({ length: n + (sweep < 360 ? 1 : 0) }, (_, i) => { const q = Math.PI / 2 - arc / 2 + (arc * i) / n; return [(-a / 2) * Math.cos(q), (-a / 2) * Math.sin(q)]; });
    return sweep < 180 || (sweep > 180 && sweep < 360) ? [...rim, [0, 0]] : rim;
  }
  const strip = stripOf(lineOf({ shape, a, b, c, side }), 0, Math.min(d, a / 2 - 1, b - 1));
  return strip;
}

/* ── Making and changing one ──────────────────────────────── */

const turned = ([x, y, z], turn) => { const a = (turn * Math.PI) / 180; return [x * Math.cos(a) + z * Math.sin(a), y, z * Math.cos(a) - x * Math.sin(a)]; };
const middle = (parts) => { const [min, max] = boundsOfAll(parts); return [(min[0] + max[0]) / 2, 0, (min[2] + max[2]) / 2]; };
const bare = (r) => { const parts = build(r); if (!parts.length) return parts; const by = middle(parts); return parts.map((p) => ({ ...p, at: p.at.map((n, i) => n - by[i]) })); };

const nameOf = (r) => { const shape = shapes.find(([k]) => k === r.shape)[1]; const use = usualOf(r.use)[1]; return isBoard(r.use) ? use : [`${use[0]}, ${shape[0].toLowerCase()}`, `${use[1]}، ${shape[1]}`]; };

/** The parts of a recipe as one product, with the recipe kept on its first part. */
export const makeRun = (recipe) => {
  const group = newId("g");
  const of = nameOf(recipe);
  return bare(recipe).map((p, i) => ({ ...newPart(p.kind, p.size, p.at, p), group, of, ...(i === 0 && { recipe }) }));
};
/** The recipe of what is chosen, when that is one whole fitted product; its colours as they are now. */
export const recipeOf = (chosen, parts) => {
  const first = chosen.find((p) => p.recipe);
  if (!first?.group || chosen.some((p) => p.group !== first.group) || parts.filter((p) => p.group === first.group).length !== chosen.length) return null;
  const look = (role) => { const p = chosen.find((one) => one.role === role); return p ? [p.look, p.colour] : first.recipe.looks[role]; };
  return { ...first.recipe, looks: Object.fromEntries(["frame", "front", "top", "metal"].map((role) => [role, look(role)])) };
};
/** The product again after its recipe changed, in the same place. */
export const remakeRun = (old, recipe) => {
  const first = old.find((p) => p.recipe);
  const was = bare(first.recipe)[0];
  const turn = first.turn - was.turn;
  const home = turned(was.at, turn);
  const by = first.at.map((n, i) => n - home[i]);
  const made = makeRun(recipe);
  if (!made.length) return old;
  return made.map((p) => ({ ...p, group: first.group, turn: (((p.turn + turn) % 360) + 360) % 360, at: turned(p.at, turn).map((n, i) => n + by[i]) }));
};

/** A recipe from an opened file, or undefined when it is not usable. */
export const readRecipe = (r) => {
  if (!r || typeof r !== "object" || !uses.some(([k]) => k === r.use) || !shapes.some(([k]) => k === r.shape)) return undefined;
  const number = (n, min, max, usual) => (Number.isFinite(n) ? Math.min(Math.max(n, min), max) : usual);
  const start = recipeFor(r.use);
  const skinOf = (v, usual) => (Array.isArray(v) && lookOf(v[0])[0] === v[0] && /^#[0-9a-f]{6}$/i.test(v[1]) ? [v[0], v[1]] : usual);
  const points = Array.isArray(r.points) && r.points.length > 1 && r.points.length <= 40 && r.points.every((p) => Array.isArray(p) && p.length === 2 && p.every((n) => Number.isFinite(n) && Math.abs(n) <= 3000)) ? r.points.map((p) => [...p]) : start.points;
  return {
    use: r.use, shape: r.shape, points, legs: Boolean(r.legs), uppers: Boolean(r.uppers), side: r.side === "right" ? "right" : "left", faces: r.faces === "out" ? "out" : "in",
    fronts: frontKinds.some(([k]) => k === r.fronts) ? r.fronts : start.fronts,
    ...Object.fromEntries([["a", 40, 3000], ["b", 40, 3000], ["c", 40, 3000], ["sweep", 60, 360], ["depth", 5, 600], ["high", 0, 400], ["thick", 0.5, 60], ["wide", 25, 150]].map(([key, min, max]) => [key, number(r[key], min, max, start[key])])),
    looks: Object.fromEntries(Object.entries(start.looks).map(([role, usual]) => [role, skinOf(r.looks?.[role], usual)])),
  };
};

const ready = (key, name, use, more) => [key, name, () => makeRun(recipeFor(use, more))];
/** Ready ones to start from, like the products in modelLibrary.js: [key, name, make]. */
export const runs = [
  ready("run-kitchen-l", ["L-shaped kitchen", "مطبخ حرف L"], "kitchen", { shape: "l", looks: { front: "white", top: "marble", metal: "gold" } }),
  ready("run-kitchen-u", ["U-shaped kitchen", "مطبخ حرف U"], "kitchen", { shape: "u", a: 380, looks: { frame: "walnut", front: "walnut", top: "marble", metal: "darkmetal" } }),
  ready("run-kitchen-round", ["Half-circle kitchen", "مطبخ نصف دائري"], "kitchen", { shape: "round", a: 420, uppers: false, looks: { front: ["paint", "#1F4D43"], top: "marble", metal: "gold" } }),
  ready("run-kitchen-own", ["Kitchen in your own shape", "مطبخ بشكل خاص"], "kitchen", { shape: "own", points: [[-200, 140], [-200, -40], [-80, -140], [200, -140]], looks: { front: "ash", top: "darkmarble", metal: "darkmetal" } }),
  ready("run-wardrobe-l", ["L-shaped wardrobe", "خزانة ملابس حرف L"], "wardrobe", { shape: "l" }),
  ready("run-wardrobe-u", ["U-shaped dressing room", "غرفة ملابس حرف U"], "wardrobe", { shape: "u", a: 320, looks: { front: "walnut", frame: "walnut", top: "walnut" } }),
  ready("run-cabinet-round", ["Half-circle cabinet", "خزانة نصف دائرية"], "cabinet", { shape: "round", faces: "out", a: 200, wide: 40, looks: { front: "walnut" } }),
  ready("run-shelves-l", ["Corner shelves", "رفوف زاوية"], "shelves", { shape: "l", a: 220, b: 160 }),
  ready("run-shelves-round", ["Curved bookshelf", "رف كتب منحنٍ"], "shelves", { shape: "round", a: 340 }),
  ready("run-counter-round", ["Half-circle reception", "استقبال نصف دائري"], "counter", { shape: "round", faces: "out", a: 320 }),
  ready("run-counter-l", ["L-shaped counter", "كاونتر حرف L"], "counter", { shape: "l", a: 260, b: 160 }),
  ready("run-seat-u", ["U-shaped majlis", "مجلس حرف U"], "seat", { shape: "u", looks: { front: ["velvet", "#8A1538"], top: ["fabric", "#D8C39A"] } }),
  ready("run-seat-l", ["L-shaped majlis", "مجلس حرف L"], "seat", { shape: "l", looks: { front: ["velvet", "#24594D"], top: ["fabric", "#D8C39A"] } }),
  ready("run-seat-round", ["Half-circle sofa", "كنبة نصف دائرية"], "seat", { shape: "round", a: 380, wide: 80, looks: { front: ["fabric", "#CFC5B4"], top: ["fabric", "#8A1538"] } }),
  ready("run-kitchen-l-green", ["L kitchen, green and oak", "مطبخ L أخضر مع بلوط"], "kitchen", { shape: "l", a: 340, b: 260, looks: { front: ["paint", "#2F4A43"], top: "oak", metal: "gold" } }),
  ready("run-kitchen-l-black", ["L kitchen, black and marble", "مطبخ L أسود مع رخام"], "kitchen", { shape: "l", side: "right", a: 380, looks: { frame: "black", front: "black", top: "marble", metal: "gold" } }),
  ready("run-kitchen-u-white", ["U kitchen, shiny white", "مطبخ U أبيض لامع"], "kitchen", { shape: "u", a: 340, b: 220, c: 220, looks: { front: "gloss", top: "granite", metal: "steel" } }),
  ready("run-kitchen-line", ["Straight kitchen, five metres", "مطبخ مستقيم خمسة أمتار"], "kitchen", { shape: "straight", a: 500, looks: { front: ["paint", "#34465C"], top: "marble", metal: "gold" } }),
  ready("run-kitchen-glass", ["L kitchen with glass doors", "مطبخ L بأبواب زجاجية"], "kitchen", { shape: "l", fronts: "glass", looks: { frame: "oak", front: "oak", top: "marble", metal: "darkmetal" } }),
  ready("run-island-round", ["Half-circle kitchen island", "جزيرة مطبخ نصف دائرية"], "counter", { shape: "round", faces: "out", a: 240, high: 92, looks: { front: "walnut", top: "marble", metal: "gold" } }),
  ready("run-wardrobe-l-dark", ["L wardrobe, dark with glass", "خزانة L داكنة بزجاج"], "wardrobe", { shape: "l", fronts: "glass", looks: { frame: "walnut", front: "darkmetal", top: "walnut", metal: "gold" } }),
  ready("run-wardrobe-open", ["U dressing room, open", "غرفة ملابس U مفتوحة"], "wardrobe", { shape: "u", a: 300, b: 220, c: 220, fronts: "open", looks: { frame: "oak", front: "oak", top: "oak" } }),
  ready("run-wardrobe-line", ["Wall-to-wall wardrobe", "خزانة من الجدار إلى الجدار"], "wardrobe", { shape: "straight", a: 480, looks: { front: ["paint", "#D9C7A8"], metal: "gold" } }),
  ready("run-cabinet-l", ["Low corner cabinet", "خزانة زاوية منخفضة"], "cabinet", { shape: "l", a: 260, b: 180, looks: { frame: "white", front: "white", top: "marble", metal: "gold" } }),
  ready("run-counter-u", ["U-shaped cafe counter", "كاونتر مقهى حرف U"], "counter", { shape: "u", a: 360, b: 180, c: 180, looks: { front: "teak", top: "granite", metal: "darkmetal" } }),
  ready("run-counter-dark", ["Curved hotel reception", "استقبال فندقي منحنٍ"], "counter", { shape: "round", faces: "out", a: 460, looks: { front: "darkmarble", top: "gold", metal: "gold" } }),
  ready("run-shelves-u", ["Library, three walls", "مكتبة على ثلاثة جدران"], "shelves", { shape: "u", a: 360, b: 220, c: 220, looks: { frame: "walnut", front: "walnut", top: "walnut" } }),
  ready("run-seat-u-gold", ["U majlis, cream and gold", "مجلس U كريمي وذهبي"], "seat", { shape: "u", a: 520, b: 320, c: 320, looks: { frame: "gold", front: ["fabric", "#EFE6D8"], top: ["velvet", "#C8A464"] } }),
  ready("run-seat-restaurant", ["Restaurant corner bench", "مقعد زاوية للمطاعم"], "seat", { shape: "l", a: 340, b: 240, depth: 60, looks: { frame: "walnut", front: ["leather", "#3A2A22"], top: ["leather", "#7B4A2F"] } }),
  ready("run-seat-garden", ["Garden half-circle bench", "مقعد حديقة نصف دائري"], "seat", { shape: "round", a: 420, wide: 80, looks: { frame: "teak", front: "teak", top: ["canvas", "#F1EADB"] } }),
  ready("run-top-round", ["Half-round table", "طاولة نصف دائرية"], "plate", { shape: "round", a: 160, legs: true, looks: { top: "marble" } }),
  ready("run-top-own", ["Table in your own shape", "طاولة بشكل خاص"], "plate", { shape: "own", legs: true, looks: { top: "walnut" } }),
];
