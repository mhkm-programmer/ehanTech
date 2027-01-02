// A cabinet, wardrobe or shelf unit in 3D that is divided into rows and columns (grid.js),
// so columns can be added, merged and split and the 3D parts follow.
//
// The parts of one unit have the same `unit`. `slot` says what each one is, and the first
// one carries the `plan` they are all made from:
//   { size: [w, h, d], grid, frame: [look, colour], front: [look, colour], grip, metal: [look, colour] }
// A cell of the grid may also have a `look` with its `color`. Changing the look of a part by
// hand is read back from the parts before the next change, so it is never lost.

import { boxes, cellKinds, isGrid, startGrid, usualCount } from "./grid";
import { boundsOfAll, lookOf, newId, turnAll } from "./modelParts";

export const unitKinds = [...cellKinds.wardrobe, ["panel", ["Closed panel", "لوح مغلق"]]];
const types = unitKinds.map(([key]) => key);
export const grips = [["bar", ["Bar handles", "مقابض طويلة"]], ["knob", ["Round knobs", "مقابض دائرية"]], ["none", ["No handles", "بدون مقابض"]]];

const open = ["shelves", "rail", "space"]; // nothing in front of these
const own = { glass: "glass", mirror: "mirror" }; // these have a material of their own
const BOARD = 1.8;
const FRONT = 1.9;
const LEAST = 10;
const paint = ([look, colour]) => ({ look, colour });
const usual = (look) => [look, lookOf(look)[2]];

/** The material of a cell: its own, else that of the frame, the doors, glass or mirror. */
export const lookOfCell = (plan, q) => {
  if (q.look) return [q.look, q.color];
  if (own[q.type]) return usual(own[q.type]);
  return open.includes(q.type) ? plan.frame : plan.front;
};

/** The parts of a unit that stands on the middle of the floor and looks forward. */
const build = ({ size: [w, h, d], grid, ...plan }) => {
  const { cols, rows } = grid;
  const cells = boxes(grid, [-w / 2, 0, w, h]);
  const t = Math.min(BOARD, w / cols.length / 6, h / rows.length / 6, d / 6);
  const front = cells.some((q) => !open.includes(q.type)) ? Math.min(FRONT, d / 6) : 0;
  const deep = d - front;
  const parts = [];
  // y comes measured down from the top, as in the grid.
  const put = (slot, name, [pw, ph, pd], [x, y, z], more, kind = "box") => parts.push({ slot, name, kind, size: [pw, ph, pd], at: [x, h - y - ph, z], turn: 0, ...more });

  const line = (sizes, long, from) => sizes.reduce((all, s) => [...all, all.at(-1) + (s / sizes.reduce((a, b) => a + b)) * long], [from]);
  const [xs, ys] = [line(cols, w, -w / 2), line(rows, h, 0)];
  const at = (c, r) => cells.findIndex((q) => c >= q.c && c < q.c + q.cs && r >= q.r && r < q.r + q.rs);
  const full = (i) => i >= 0 && cells[i].type !== "space";
  // A board stands between two different cells, unless both are empty.
  const upright = (i, r) => r >= 0 && r < rows.length && at(i - 1, r) !== at(i, r) && (full(at(i - 1, r)) || full(at(i, r)));
  const level = (c, j) => c >= 0 && c < cols.length && at(c, j - 1) !== at(c, j) && (full(at(c, j - 1)) || full(at(c, j)));
  const runs = (count, needed) => {
    const all = [];
    for (let i = 0; i < count; i += 1) if (needed(i)) { if (i && needed(i - 1)) all.at(-1)[1] = i + 1; else all.push([i, i + 1]); }
    return all;
  };
  const last = [cols.length, rows.length];
  for (let i = 0; i <= last[0]; i += 1)
    for (const [a, b] of runs(last[1], (r) => upright(i, r))) {
      // An upright ends under a level board that runs on over it, and covers the corner otherwise.
      const end = (j, way) => { const over = level(i - 1, j) && level(i, j); const edge = j === 0 || j === last[1]; return ys[j] + way * (over ? (edge ? t : t / 2) : edge ? 0 : -t / 2); };
      const x = i === 0 ? xs[0] + t / 2 : i === last[0] ? xs[i] - t / 2 : xs[i];
      const [top, bottom] = [end(a, 1), end(b, -1)];
      put(`v${i},${a}`, i === 0 || i === last[0] ? ["Side", "جانب"] : ["Upright", "لوح قائم"], [t, bottom - top, deep], [x, top, -front / 2], paint(plan.frame));
    }
  for (let j = 0; j <= last[1]; j += 1)
    for (const [a, b] of runs(last[0], (c) => level(c, j))) {
      const end = (i, way) => xs[i] + way * (upright(i, j - 1) || upright(i, j) ? (i === 0 || i === last[0] ? t : t / 2) : 0);
      const [left, right] = [end(a, 1), end(b, -1)];
      put(`h${j},${a}`, j === 0 ? ["Top", "السطح"] : j === last[1] ? ["Bottom", "القاعدة"] : ["Shelf", "رف"], [right - left, t, deep - 0.6], [(left + right) / 2, j === 0 ? 0 : j === last[1] ? h - t : ys[j] - t / 2, -front / 2], paint(plan.frame));
    }

  for (const q of cells) {
    if (q.type === "space") continue;
    const key = `${q.c},${q.r}`;
    const skin = paint(lookOfCell(plan, q));
    const lay = open.includes(q.type) ? skin : paint(plan.frame);
    const [l, r] = [q.x + (q.c ? t / 2 : t), q.x + q.w - (q.c + q.cs < last[0] ? t / 2 : t)];
    const [u, b] = [q.y + (q.r ? t / 2 : t), q.y + q.h - (q.r + q.rs < last[1] ? t / 2 : t)];
    const [iw, ih, cx] = [r - l, b - u, (l + r) / 2];
    put(`${key},b`, ["Back", "الظهر"], [iw, ih, 0.6], [cx, u, -d / 2 + 0.6], lay);
    const shelf = (y, i) => put(`${key},s${i}`, ["Shelf", "رف"], [iw, t, deep - 3], [cx, y, -front / 2 - 0.6], lay);
    const spaces = q.type === "shelves" ? q.n : ["drawers", "slide", "rail", "panel"].includes(q.type) ? 1 : q.n + 1;
    for (let i = 1; i < spaces; i += 1) shelf(u + (ih * i) / spaces - t / 2, i);
    if (q.type === "rail") {
      const low = Math.min(ih * 0.16, 9);
      put(`${key},r`, ["Hanging rail", "قضيب تعليق"], [iw, Math.min(2.5, ih / 8), Math.min(1.4, deep / 8)], [cx, u + low, -front / 2], paint(plan.metal));
    }
    if (open.includes(q.type)) continue;

    const gap = Math.min(0.3, q.w / 20, q.h / 20);
    const [fw, fh] = [q.w - gap, q.h - gap];
    const [left, top] = [q.x + gap / 2, q.y + gap / 2];
    const z = d / 2 - front / 2;
    // A door or drawer front with its handle; `side` is where the handle goes: -1, 0 or 1.
    const face = (i, [x, y, pw, ph], opens, side, name, along) => {
      const leaf = `${key},f${i}`;
      put(leaf, name, [pw, ph, front], [x + pw / 2, y, z], { ...skin, ...(opens && { opens, leaf }), ...(i === 0 && q.print) });
      if (!opens || plan.grip === "none") return;
      const long = Math.min(18, (along ? pw : ph) * 0.4);
      const inset = Math.min(4.5, pw * 0.12);
      const [gw, gh, gd] = plan.grip === "knob" ? [3, 3, 3].map((n) => Math.min(n, pw / 4, ph / 3)) : along ? [long, 1.2, 1.8] : [1.2, long, 1.8];
      const gx = along || !side ? x + pw / 2 : side > 0 ? x + pw - inset : x + inset;
      const gy = opens === "up" ? y + ph - gh - Math.min(4, ph * 0.1) : y + (ph - gh) / 2;
      put(`${leaf}:g`, ["Handle", "مقبض"], [gw, gh, gd], [gx, gy, d / 2 + gd / 2], { ...paint(plan.metal), leaf }, plan.grip === "knob" ? "sphere" : "box");
    };
    const door = ["Door", "باب"];
    if (q.type === "panel") face(0, [left, top, fw, fh], "", 0, ["Panel", "لوح"]);
    else if (q.type === "flap") face(0, [left, top, fw, fh], "up", 0, ["Lift-up door", "باب علوي"], true);
    else if (q.type === "doors") {
      const half = (fw - gap) / 2;
      face(0, [left, top, half, fh], "left", 1, door);
      face(1, [left + half + gap, top, half, fh], "right", -1, door);
    } else if (q.type === "slide") {
      const each = fw / q.n;
      for (let i = 0; i < q.n; i += 1) {
        const leaf = `${key},f${i}`;
        put(leaf, ["Sliding door", "باب منزلق"], [each + (i < q.n - 1 ? Math.min(3, each / 6) : 0), fh, front * 0.46], [left + each * (i + 0.5), top, z + (i % 2 ? -0.25 : 0.25) * front], { ...skin, opens: i % 2 ? "slideleft" : "slideright", leaf, ...(i === 0 && q.print) });
      }
    } else if (q.type === "drawers") {
      const each = fh / q.n;
      for (let i = 0; i < q.n; i += 1) {
        const leaf = `${key},f${i}`;
        const y = top + each * i;
        face(i, [left, y, fw, each - gap], "out", 0, ["Drawer", "درج"], true);
        const [bw, bh, bd] = [iw - 2, Math.max((each - gap) * 0.6, 1), deep - 4];
        const base = y + each - gap - Math.min(2, each * 0.1);
        const tray = { ...paint(plan.frame), leaf };
        put(`${leaf}:b`, ["Drawer base", "قاعدة الدرج"], [bw, 1, bd], [cx, base - 1, d / 2 - front - bd / 2], tray);
        for (const s of [-1, 1]) put(`${leaf}:${s}`, ["Drawer side", "جانب الدرج"], [1.2, bh, bd], [cx + (s * (bw - 1.2)) / 2, base - bh, d / 2 - front - bd / 2], tray);
      }
    } else {
      const right = q.type === "right" || (q.type !== "left" && q.c % 2 === 1);
      face(0, [left, top, fw, fh], right ? "right" : "left", right ? -1 : 1, door);
    }
  }
  return parts;
};

/** Every cell gets a count of its own, so a new size does not change how many shelves it has. */
const counted = (plan) => {
  const [w, h] = plan.size;
  const places = boxes(plan.grid, [0, 0, w, h]);
  return { ...plan, grid: { ...plan.grid, cells: plan.grid.cells.map((q, i) => ({ ...q, n: q.type === "slide" ? Math.max(q.n || 0, 2) : q.n ?? usualCount(q.type, places[i].w, places[i].h) })) } };
};

const round = (n) => Math.round(n * 100) / 100;
const turned = ([x, y, z], turn) => { const a = (turn * Math.PI) / 180; return [x * Math.cos(a) + z * Math.sin(a), y, z * Math.cos(a) - x * Math.sin(a)]; };

/** The unit made from a plan, with the middle of its underside at `at`. `like` are the parts it replaces. */
const place = (plan, at, turn, like = []) => {
  const whole = counted(plan);
  const was = new Map(like.map((p) => [p.slot, p]));
  const leaves = new Map(like.filter((p) => p.leaf).map((p) => [p.slot.split(":")[0], p.leaf]));
  const { group = newId("g"), unit = newId("u"), of, locked } = like[0] || {};
  const bare = { ...whole, grid: { ...whole.grid, cells: whole.grid.cells.map(({ print, ...q }) => q) } }; // eslint-disable-line no-unused-vars
  return build(whole).map((p, i) => {
    if (p.leaf && !leaves.has(p.leaf)) leaves.set(p.leaf, newId("l"));
    const spot = turned(p.at, turn);
    return {
      ...p, id: was.get(p.slot)?.id || newId(), group, unit, ...(of && { of }), ...(locked && { locked }),
      size: p.size.map((n) => Math.max(round(n), 0.1)), at: spot.map((n, k) => round(n + at[k])), turn, ...(p.leaf && { leaf: leaves.get(p.leaf) }), ...(i === 0 && { plan: bare }),
    };
  });
};

/** The unit these parts are, when they are exactly one whole unit: its parts, else null. */
export const unitOf = (chosen, parts) => {
  const { unit } = chosen[0] || {};
  if (!unit || chosen.some((p) => p.unit !== unit) || !chosen.some((p) => p.plan)) return null;
  return parts.filter((p) => p.unit === unit).length === chosen.length ? chosen : null;
};

/** The plan of a unit, with the materials, words and pictures its parts have now. */
export const planOf = (unit) => {
  const { plan } = unit.find((p) => p.plan);
  const slots = new Map(unit.map((p) => [p.slot, p]));
  const look = (p, usually) => (p ? [p.look, p.colour] : usually);
  const next = {
    ...plan,
    frame: look(unit.find((p) => /^[vh]/.test(p.slot)), plan.frame),
    metal: look(unit.find((p) => /:g$|,r$/.test(p.slot)), plan.metal),
  };
  const cells = plan.grid.cells.map((q) => {
    const key = `${q.c},${q.r}`;
    const main = slots.get(`${key},${open.includes(q.type) ? "b" : "f0"}`);
    if (!main) return q;
    const [was, colour] = lookOfCell(next, q);
    const { text, ink, art, fill } = main;
    return { ...q, ...((main.look !== was || main.colour !== colour) && { look: main.look, color: main.colour }), ...((text || art) && { print: { text, ink, art, fill } }) };
  });
  return { ...next, grid: { ...plan.grid, cells } };
};

/** The unit again after its plan changed. `shift` moves it along its own width, height and depth. */
export const rebuild = (unit, values, shift = [0, 0, 0]) => {
  const first = unit.find((p) => p.plan);
  // Where the unit stands follows from its first part, which may have been moved or turned.
  const home = turned(build(first.plan)[0].at, first.turn);
  const by = turned(shift, first.turn);
  const made = place({ ...planOf(unit), ...values }, first.at.map((n, i) => (i === 1 ? Math.max(n - home[i] + by[i], 0) : n - home[i] + by[i])), first.turn, [first, ...unit.filter((p) => p !== first)]);
  return made.length ? made : unit; // all cells emptied: keep what was there
};

/**
 * Makes a unit `long` along a side of the room (0 width, 1 height, 2 depth). `side` is the
 * end that is pulled, -1 or 1, or 0 to grow both ways.
 */
export const resizeUnit = (unit, axis, long, side = 0) => {
  const { plan, turn } = unit.find((p) => p.plan);
  const [min, max] = boundsOfAll(unit);
  const mine = axis !== 1 && Math.round(turn / 90) % 2 ? 2 - axis : axis;
  const size = [...plan.size];
  size[mine] = Math.min(Math.max(size[mine] + long - (max[axis] - min[axis]), LEAST), 3000);
  const grown = size[mine] - plan.size[mine];
  const dir = turned([0, 1, 2].map((i) => (i === mine ? 1 : 0)), turn)[axis] < 0 ? -1 : 1;
  const shift = [0, 0, 0];
  shift[mine] = axis === 1 ? (side < 0 ? -grown : 0) : (side * dir * grown) / 2;
  return rebuild(unit, { size }, shift);
};

const plans = (size, grid, frame, front = frame, metal = "darkmetal") => ({
  size, frame: usual(frame), front: usual(front), metal: usual(metal), grip: "bar",
  grid: { ...grid, cells: grid.cells.map(({ color, ...q }) => ({ ...q, type: types.includes(q.type) ? q.type : q.type === "tilt" ? "flap" : "panel" })) }, // eslint-disable-line no-unused-vars
});

const DEEPEST = 80;
/** Turns any product into a unit as wide and high, in the same place and materials. One that is
 * deeper than a cabinet can be, such as a corner kitchen, becomes 60 cm deep along its back. */
export const unitFrom = (parts) => {
  // Parts that all face one way show how the product was turned.
  const turn = parts.every((p) => p.turn === parts[0].turn) ? parts[0].turn : 0;
  const [min, max] = boundsOfAll(parts);
  const [flatMin, flatMax] = boundsOfAll(turnAll(parts, -turn));
  const [w, h, d] = flatMax.map((n, i) => Math.max(round(n - flatMin[i]), LEAST));
  const deep = d > DEEPEST ? 60 : d;
  // The part that stands for the material most of the list is made of.
  const big = (list) => {
    const sums = new Map();
    for (const p of list) {
      const key = p.look + p.colour;
      const [sum, first] = sums.get(key) || [0, p];
      sums.set(key, [sum + p.size[0] * p.size[1] * p.size[2], first]);
    }
    return [...sums.values()].sort((a, b) => b[0] - a[0])[0]?.[1];
  };
  const back = turned([0, 0, (deep - d) / 2], turn);
  const board = big(parts.filter((p) => !["glass", "mirror", "light"].includes(p.look))) || parts[0];
  const front = big(parts.filter((p) => p.opens && !own[p.look])) || board;
  const plan = plans([w, h, deep], h > 150 ? startGrid("wardrobe", "hinged", w, h) : startGrid("cabinet", "", w, h), board.look);
  const made = place({ ...plan, frame: [board.look, board.colour], front: [front.look, front.colour] }, [(min[0] + max[0]) / 2 + back[0], min[1], (min[2] + max[2]) / 2 + back[2]], turn);
  const of = parts.every((p) => p.of?.[0] === parts[0].of?.[0]) && parts[0].of;
  return made.map((p) => (of ? { ...p, of } : p));
};

const grid = (cols, rows, make) => ({ cols: Array(cols).fill(1), rows: Array(rows).fill(1), cells: Array.from({ length: cols * rows }, (_, i) => ({ c: i % cols, r: Math.floor(i / cols), cs: 1, rs: 1, ...make(i % cols, Math.floor(i / cols)) })) });
/** Units to start from, like the products in modelLibrary.js: [key, name, make]. */
export const units = [
  ["unit-blank", ["Empty shelves, 3 × 3", "رفوف فارغة 3 × 3"], [180, 180, 40], () => grid(3, 3, () => ({ type: "shelves", n: 1 })), "oak"],
  ["unit-wardrobe", ["Wardrobe", "خزانة ملابس"], [200, 240, 60], () => ({ cols: [1, 1, 1, 1], rows: [0.8, 3, 1], cells: [...[0, 1, 2, 3].map((c) => ({ c, r: 0, cs: 1, rs: 1, type: "flap", n: 0 })), { c: 0, r: 1, cs: 2, rs: 2, type: "doors", n: 3 }, { c: 2, r: 1, cs: 1, rs: 1, type: "rail" }, { c: 3, r: 1, cs: 1, rs: 1, type: "mirror", n: 2 }, { c: 2, r: 2, cs: 2, rs: 1, type: "drawers", n: 2 }] }), "oak", "white", "gold"],
  ["unit-sideboard", ["Sideboard", "بوفيه"], [180, 85, 45], () => startGrid("cabinet", "", 180, 85), "walnut", "walnut", "gold"],
  ["unit-books", ["Bookcase", "مكتبة كتب"], [200, 220, 35], () => { const g = grid(4, 5, (c, r) => (r === 4 ? { type: c % 2 ? "right" : "left", n: 0 } : { type: "shelves", n: 1 })); return g; }, "walnut"],
  ["unit-kitchen", ["Kitchen units", "خزائن مطبخ"], [300, 86, 60], () => grid(5, 1, (c) => (c % 2 ? { type: "drawers", n: 3 } : { type: "doors", n: 1 })), "white", "gloss", "steel"],
  ["unit-tv", ["TV wall", "جدار تلفزيون"], [320, 230, 42], () => startGrid("tv", "wall", 320, 230), "walnut", "white", "gold"],
  ["unit-shoes", ["Shoe cabinet", "خزانة أحذية"], [120, 120, 32], () => startGrid("cabinet", "shoe", 120, 120), "ash", "white"],
  ["unit-shop", ["Shop display", "واجهة عرض للمحل"], [240, 220, 42], () => grid(4, 2, (c, r) => (r ? { type: "drawers", n: 1 } : { type: "glass", n: 4 })), "black", "black", "gold"],
  ["unit-bedroomwall", ["Bedroom wall with TV space", "جدار غرفة نوم مع مكان تلفاز"], [360, 250, 50], () => ({ cols: [1, 1, 1.4, 1, 1], rows: [1, 2.4, 1], cells: [...[0, 1, 3, 4].flatMap((c) => [{ c, r: 0, cs: 1, rs: 1, type: "flap", n: 0 }, { c, r: 1, cs: 1, rs: 2, type: c < 2 ? "left" : "right", n: 3 }]), { c: 2, r: 0, cs: 1, rs: 1, type: "flap", n: 0 }, { c: 2, r: 1, cs: 1, rs: 1, type: "panel" }, { c: 2, r: 2, cs: 1, rs: 1, type: "drawers", n: 2 }] }), "oak", "white", "gold"],
  ["unit-sliding", ["Sliding wardrobe with mirror", "خزانة منزلقة بمرآة"], [270, 245, 65], () => ({ cols: [1, 1, 1], rows: [1], cells: [{ c: 0, r: 0, cs: 2, rs: 1, type: "slide", n: 2 }, { c: 2, r: 0, cs: 1, rs: 1, type: "mirror", n: 3 }] }), "walnut", "walnut", "gold"],
  ["unit-walkin", ["Open dressing room wall", "جدار غرفة ملابس مفتوح"], [320, 240, 50], () => ({ cols: [1, 1, 1, 1], rows: [1, 2.6, 1.4], cells: [...[0, 1, 2, 3].map((c) => ({ c, r: 0, cs: 1, rs: 1, type: "shelves", n: 1 })), ...[0, 2].map((c) => ({ c, r: 1, cs: 1, rs: 1, type: "rail" })), { c: 1, r: 1, cs: 1, rs: 1, type: "shelves", n: 5 }, { c: 3, r: 1, cs: 1, rs: 2, type: "rail" }, ...[0, 1, 2].map((c) => ({ c, r: 2, cs: 1, rs: 1, type: "drawers", n: 2 }))] }), "ash", "ash", "darkmetal"],
  ["unit-office", ["Office wall storage", "خزائن جدار مكتب"], [360, 210, 42], () => grid(6, 3, (c, r) => (r === 2 ? { type: c % 2 ? "right" : "left", n: 1 } : (c + r) % 2 ? { type: "shelves", n: 2 } : { type: "glass", n: 1 })), "walnut", "white", "darkmetal"],
  ["unit-pantry", ["Kitchen pantry wall", "خزانة مؤن للمطبخ"], [240, 230, 60], () => ({ cols: [1, 1.2, 1], rows: [1, 2, 1.2], cells: [...[0, 1, 2].map((c) => ({ c, r: 0, cs: 1, rs: 1, type: "doors", n: 0 })), { c: 0, r: 1, cs: 1, rs: 2, type: "left", n: 4 }, { c: 2, r: 1, cs: 1, rs: 2, type: "right", n: 4 }, { c: 1, r: 1, cs: 1, rs: 1, type: "shelves", n: 3 }, { c: 1, r: 2, cs: 1, rs: 1, type: "drawers", n: 3 }] }), "white", "gloss", "steel"],
  ["unit-kids", ["Toy and book unit", "وحدة ألعاب وكتب"], [180, 120, 38], () => grid(4, 3, (c, r) => (r === 2 ? { type: "drawers", n: 1 } : (c * 2 + r) % 3 ? { type: "shelves", n: 1 } : { type: c % 2 ? "right" : "left", n: 0 })), "white", "oak", "gold"],
  ["unit-laundry", ["Laundry cupboard", "خزانة غسيل"], [200, 235, 65], () => ({ cols: [1, 1, 1], rows: [1, 1.1, 1.3], cells: [{ c: 0, r: 0, cs: 2, rs: 1, type: "doors", n: 1 }, { c: 2, r: 0, cs: 1, rs: 3, type: "right", n: 1 }, { c: 0, r: 1, cs: 2, rs: 1, type: "shelves", n: 1 }, { c: 0, r: 2, cs: 1, rs: 1, type: "space" }, { c: 1, r: 2, cs: 1, rs: 1, type: "space" }] }), "white", "ash", "darkmetal"],
  ["unit-pharmacy", ["Pharmacy wall", "جدار صيدلية"], [400, 240, 40], () => ({ cols: [1, 1, 1, 1], rows: [4, 1], cells: [...[0, 1, 2, 3].map((c) => ({ c, r: 0, cs: 1, rs: 1, type: c % 3 ? "shelves" : "glass", n: 5 })), ...[0, 1, 2, 3].map((c) => ({ c, r: 1, cs: 1, rs: 1, type: "drawers", n: 2 }))] }), "white", "white", "steel"],
  ["unit-display", ["Lit display cabinet", "خزانة عرض زجاجية"], [160, 210, 40], () => ({ cols: [1, 1], rows: [3, 1], cells: [{ c: 0, r: 0, cs: 1, rs: 1, type: "glass", n: 4 }, { c: 1, r: 0, cs: 1, rs: 1, type: "glass", n: 4 }, { c: 0, r: 1, cs: 2, rs: 1, type: "drawers", n: 2 }] }), "walnut", "walnut", "gold"],
  ["unit-lockers", ["Lockers, 5 × 3", "خزائن شخصية 5 × 3"], [200, 180, 45], () => grid(5, 3, () => ({ type: "left", n: 0 })), "ash", "white", "darkmetal"],
  ["unit-chest", ["Chest of nine drawers", "خزانة بتسعة أدراج"], [150, 90, 45], () => grid(3, 1, () => ({ type: "drawers", n: 3 })), "oak", "oak", "gold"],
  ["unit-entrance", ["Entrance hall unit", "وحدة مدخل المنزل"], [200, 220, 38], () => ({ cols: [1, 1.3, 1], rows: [0.8, 2.4, 1], cells: [{ c: 0, r: 0, cs: 1, rs: 2, type: "mirror", n: 3 }, { c: 1, r: 0, cs: 1, rs: 1, type: "flap", n: 0 }, { c: 1, r: 1, cs: 1, rs: 1, type: "rail" }, { c: 2, r: 0, cs: 1, rs: 2, type: "shelves", n: 5 }, ...[0, 1, 2].map((c) => ({ c, r: 2, cs: 1, rs: 1, type: "drawers", n: 1 }))] }), "walnut", "white", "gold"],
].map(([key, name, size, make, frame, front, metal]) => {
  const start = () => { const g = make(); return key === "unit-shop" ? { ...g, rows: [4, 1] } : g; };
  return [key, name, () => place(plans(size, start(), frame, front, metal), [0, 0, 0], 0)];
});

/** A plan from an opened file, or undefined when it is not usable. */
export const readPlan = (plan) => {
  const colour = (c) => /^#[0-9a-f]{6}$/i.test(c);
  const skin = (v) => Array.isArray(v) && lookOf(v[0])[0] === v[0] && colour(v[1]);
  if (!plan || !Array.isArray(plan.size) || plan.size.length !== 3 || !plan.size.every((n) => Number.isFinite(n) && n >= 1 && n <= 3000)) return undefined;
  if (!isGrid(plan.grid, types) || ![plan.frame, plan.front, plan.metal].every(skin) || !grips.some(([k]) => k === plan.grip)) return undefined;
  const { cols, rows, cells } = plan.grid;
  return {
    size: [...plan.size], frame: plan.frame.slice(0, 2), front: plan.front.slice(0, 2), metal: plan.metal.slice(0, 2), grip: plan.grip,
    grid: { cols: [...cols], rows: [...rows], cells: cells.map(({ c, r, cs, rs, type, n, look, color }) => ({ c, r, cs, rs, type, ...(n !== undefined && { n }), ...(skin([look, color]) && { look, color }) })) },
  };
};
