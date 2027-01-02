// Rows and columns inside a product. A grid is
//   { cols: [share, ...], rows: [share, ...], cells: [{ c, r, cs, rs, type, n, color }] }
// cols and rows are relative sizes. A cell starts at column c and row r and
// covers cs columns and rs rows. `type` is what fills it, `n` how many (shelves,
// drawers, panels) and `color` its own colour; both are optional.
// Every function here returns a new grid and leaves the old one as it was.

export const MOST = 12;
const total = (list) => list.reduce((a, b) => a + b, 0);
const fit = (size, target, min = 1) => Math.min(Math.max(Math.round(size / target), min), MOST);

/** Each cell with its place and size inside `area` ([x, y, w, h]). */
export const boxes = ({ cols, rows, cells }, [x, y, w, h]) => {
  const [kx, ky] = [w / total(cols), h / total(rows)];
  return cells.map((cell) => ({
    ...cell,
    x: x + total(cols.slice(0, cell.c)) * kx,
    y: y + total(rows.slice(0, cell.r)) * ky,
    w: total(cols.slice(cell.c, cell.c + cell.cs)) * kx,
    h: total(rows.slice(cell.r, cell.r + cell.rs)) * ky,
  }));
};

const meets = (a, b) => a.c < b.c + b.cs && b.c < a.c + a.cs && a.r < b.r + b.rs && b.r < a.r + a.rs;
/** The smallest rectangle round two cells that cuts through no other cell. */
export const cover = ({ cells }, a, b) => {
  let rect = { c: a.c, r: a.r, cs: a.cs, rs: a.rs };
  for (let next = b; next; next = cells.find((q) => meets(q, rect) && (q.c < rect.c || q.r < rect.r || q.c + q.cs > rect.c + rect.cs || q.r + q.rs > rect.r + rect.rs))) {
    const [c, r] = [Math.min(rect.c, next.c), Math.min(rect.r, next.r)];
    rect = { c, r, cs: Math.max(rect.c + rect.cs, next.c + next.cs) - c, rs: Math.max(rect.r + rect.rs, next.r + next.rs) - r };
  }
  return rect;
};
export const cellsIn = ({ cells }, rect) => (rect ? cells.filter((q) => meets(q, rect)) : []);

// Columns and rows work the same way: `at` and `span` name the fields to use.
const ways = { cols: { at: "c", span: "cs", other: "r" }, rows: { at: "r", span: "rs", other: "c" } };

/** Adds a column or row after number `i`, filled like the one beside it. */
export const insert = (grid, way, i) => {
  const { at, span } = ways[way];
  if (grid[way].length >= MOST) return grid;
  const sizes = [...grid[way]];
  sizes.splice(i + 1, 0, sizes[i]);
  const cells = grid.cells.flatMap((q) => {
    if (q[at] > i) return [{ ...q, [at]: q[at] + 1 }];
    if (q[at] + q[span] - 1 > i) return [{ ...q, [span]: q[span] + 1 }];
    return q[at] + q[span] - 1 === i ? [q, { ...q, [at]: i + 1, [span]: 1 }] : [q];
  });
  return { ...grid, [way]: sizes, cells };
};
export const remove = (grid, way, i) => {
  const { at, span } = ways[way];
  if (grid[way].length < 2) return grid;
  const cells = grid.cells.flatMap((q) => {
    if (q[at] > i) return [{ ...q, [at]: q[at] - 1 }];
    if (q[at] + q[span] <= i) return [q];
    return q[span] > 1 ? [{ ...q, [span]: q[span] - 1 }] : [];
  });
  return { ...grid, [way]: grid[way].filter((_, k) => k !== i), cells };
};
/** Joins everything in the rectangle into one cell, filled like its first cell. */
export const merge = (grid, rect) => {
  const inside = cellsIn(grid, rect);
  const first = inside.reduce((a, b) => (b.r < a.r || (b.r === a.r && b.c < a.c) ? b : a));
  // How many shelves or drawers there are follows the new size, so `n` goes.
  const { n, ...kept } = first; // eslint-disable-line no-unused-vars
  return { ...grid, cells: [...grid.cells.filter((q) => !inside.includes(q)), { ...kept, ...rect }] };
};
/** Cuts one cell in two. A cell that covers one column gets a new column of its own. */
export const split = (grid, cell, way) => {
  const { at, span } = ways[way];
  let next = grid;
  let wide = cell;
  if (cell[span] === 1) {
    if (grid[way].length >= MOST) return grid;
    const i = cell[at];
    const sizes = grid[way].flatMap((s, k) => (k === i ? [s / 2, s / 2] : [s]));
    const cells = grid.cells.map((q) => {
      if (q[at] > i) return { ...q, [at]: q[at] + 1 };
      return q[at] + q[span] > i ? { ...q, [span]: q[span] + 1 } : q;
    });
    next = { ...grid, [way]: sizes, cells };
    wide = cells[grid.cells.indexOf(cell)];
  }
  const half = Math.ceil(wide[span] / 2);
  const parts = [{ ...wide, [span]: half }, { ...wide, [at]: wide[at] + half, [span]: wide[span] - half }];
  return { ...next, cells: next.cells.flatMap((q) => (q === wide ? parts : [q])) };
};
/** Back to one cell for each row and column it covers. */
export const unmerge = (grid, cell) => {
  const parts = [];
  for (let r = 0; r < cell.rs; r++) for (let c = 0; c < cell.cs; c++) parts.push({ ...cell, c: cell.c + c, r: cell.r + r, cs: 1, rs: 1 });
  return { ...grid, cells: grid.cells.flatMap((q) => (q === cell ? parts : [q])) };
};
/** Changes the cells in a rectangle. */
export const fill = (grid, rect, values) => {
  const inside = cellsIn(grid, rect);
  return { ...grid, cells: grid.cells.map((q) => (inside.includes(q) ? { ...q, ...values } : q)) };
};
/** Gives columns (or rows) `from` to `from + span` a share of the whole, 0 to 1. The others keep their proportions. */
export const resizeTo = (grid, way, from, span, share) => {
  const sizes = grid[way];
  const inside = (i) => i >= from && i < from + span;
  const [was, rest] = [total(sizes.filter((_, i) => inside(i))), total(sizes.filter((_, i) => !inside(i)))];
  if (!rest) return grid;
  const s = Math.min(Math.max(share, 0.03), 0.97);
  return { ...grid, [way]: sizes.map((v, i) => (inside(i) ? (v / was) * s : (v / rest) * (1 - s))) };
};
/** Moves the line after column (or row) `i - 1` to a share of the whole, 0 to 1. Only the two beside it change. */
export const moveLine = (grid, way, i, share) => {
  const sizes = grid[way];
  const all = total(sizes);
  const [from, to] = [total(sizes.slice(0, i - 1)), total(sizes.slice(0, i + 1))];
  const least = Math.min(all * 0.03, (to - from) / 4);
  const at = Math.min(Math.max(share * all, from + least), to - least);
  return { ...grid, [way]: sizes.map((v, k) => (k === i - 1 ? at - from : k === i ? to - at : v)) };
};
/** The stretches of the line before column (or row) `i` that no merged cell covers: [[from, to], ...] in numbers of rows (or columns). */
export const openLine = ({ cols, rows, cells }, way, i) => {
  const [count, at, span, other, wide] = way === "cols" ? [rows.length, "c", "cs", "r", "rs"] : [cols.length, "r", "rs", "c", "cs"];
  const made = [];
  for (let k = 0; k < count; k++) {
    if (cells.some((q) => q[at] < i && q[at] + q[span] > i && q[other] <= k && q[other] + q[wide] > k)) continue;
    if (made.length && made.at(-1)[1] === k) made.at(-1)[1] = k + 1; else made.push([k, k + 1]);
  }
  return made;
};
export const even = (grid) => ({ ...grid, cols: grid.cols.map(() => 1), rows: grid.rows.map(() => 1) });
/** Left becomes right, and hinges change side. */
export const mirrored = (grid) => ({
  ...grid,
  cols: [...grid.cols].reverse(),
  cells: grid.cells.map((q) => ({ ...q, c: grid.cols.length - q.c - q.cs, type: { left: "right", right: "left" }[q.type] || q.type })),
});

/** True for a usable grid: every place covered once. Used on opened files. */
export const isGrid = (grid, types) => {
  if (!grid || ![grid.cols, grid.rows, grid.cells].every(Array.isArray)) return false;
  const [w, h] = [grid.cols.length, grid.rows.length];
  if (!w || !h || w > MOST || h > MOST || ![...grid.cols, ...grid.rows].every((s) => Number.isFinite(s) && s > 0)) return false;
  const whole = (n, min, max) => Number.isInteger(n) && n >= min && n <= max;
  const seen = new Set();
  for (const q of grid.cells) {
    if (!whole(q.c, 0, w - 1) || !whole(q.r, 0, h - 1) || !whole(q.cs, 1, w - q.c) || !whole(q.rs, 1, h - q.r) || !types.includes(q.type)) return false;
    if (q.n !== undefined && !whole(q.n, 0, MOST)) return false;
    if (q.color !== undefined && !/^#[0-9a-f]{6}$/i.test(q.color)) return false;
    for (let r = 0; r < q.rs; r++)
      for (let c = 0; c < q.cs; c++) {
        const key = (q.r + r) * MOST + q.c + c;
        if (seen.has(key)) return false;
        seen.add(key);
      }
  }
  return seen.size === w * h;
};

/* ── What can fill a cell ─────────────────────────────────── */

const names = {
  left: ["Door, hinges on the left", "باب بمفصل يسار"],
  right: ["Door, hinges on the right", "باب بمفصل يمين"],
  doors: ["Two doors", "بابان"],
  slide: ["Sliding doors", "أبواب منزلقة"],
  mirror: ["Mirror door", "باب مرآة"],
  glass: ["Glass door", "باب زجاجي"],
  flap: ["Lift-up door", "باب يفتح للأعلى"],
  tilt: ["Tilt-out door", "باب قلاب"],
  drawers: ["Drawers", "أدراج"],
  shelves: ["Open shelves", "رفوف مفتوحة"],
  rail: ["Hanging space", "مساحة تعليق"],
  panel: ["Slatted panel", "لوح شرائح"],
  tv: ["Television", "تلفزيون"],
  splash: ["Worktop and wall", "سطح عمل وجدار"],
  sink: ["Sink unit", "وحدة مغسلة"],
  hob: ["Oven and hob", "فرن وموقد"],
  hood: ["Cooker hood", "شفاط"],
  tower: ["Tall oven unit", "وحدة فرن طويلة"],
  space: ["Empty space", "فراغ"],
};
const kinds = (...keys) => keys.map((key) => [key, names[key]]);
const pane = [
  ["fixed", ["Fixed glass", "زجاج ثابت"]],
  ["left", ["Opens, hinges on the left", "يفتح بمفصل يسار"]],
  ["right", ["Opens, hinges on the right", "يفتح بمفصل يمين"]],
  ["top", ["Tilts open at the top", "يميل من الأعلى"]],
  ["slide", ["Sliding", "منزلق"]],
  ["panes", ["Small panes", "زجاج مقسم"]],
  ["frosted", ["Frosted glass", "زجاج مثلج"]],
  ["solid", ["Solid panel", "لوح مصمت"]],
  ["louvre", ["Louvre", "شرائح تهوية"]],
  ["mirror", ["Mirror", "مرآة"]],
  ["space", names.space],
];
/** Types for each product. Products that are not here use their own styles. */
export const cellKinds = {
  wardrobe: kinds("left", "right", "doors", "slide", "mirror", "glass", "flap", "drawers", "shelves", "rail", "space"),
  cabinet: kinds("left", "right", "doors", "slide", "glass", "mirror", "flap", "tilt", "drawers", "shelves", "panel", "space"),
  tv: kinds("tv", "left", "right", "doors", "flap", "glass", "drawers", "shelves", "panel", "space"),
  kitchen: kinds("left", "right", "doors", "glass", "flap", "drawers", "shelves", "splash", "sink", "hob", "hood", "tower", "space"),
  door: pane,
  glass: pane,
};

const inner = ["Shelves inside", "الرفوف الداخلية"];
/** What `n` counts for a type: [label, least], or undefined when it has no count. */
export const countFor = (name, type) => {
  if (["door", "glass"].includes(name)) return type === "panes" ? [["Panes across", "عدد الألواح عرضاً"], 1] : undefined;
  return {
    drawers: [["Drawers", "الأدراج"], 1], shelves: [["Shelf spaces", "عدد الرفوف"], 1], slide: [["Sliding panels", "الألواح المنزلقة"], 2],
    left: [inner, 0], right: [inner, 0], doors: [inner, 0], mirror: [inner, 0], glass: [inner, 0], flap: [inner, 0],
  }[type];
};
/** How many there are when the customer has not said. */
export const usualCount = (type, w, h) => {
  if (type === "drawers") return fit(h, 28);
  if (type === "shelves") return fit(h, 36);
  if (type === "slide") return fit(w, 90, 2);
  if (type === "panes") return fit(w, 30, 2);
  return type === "flap" ? 0 : fit(h, 38) - 1;
};

/* ── Where the grid sits, and what it starts as ───────────── */

const vanityTop = (h) => Math.min(26, h * 0.35);
const lowUnit = (h) => Math.min(h * 0.2, 45);
/** Heights in a kitchen: the top of the worktop from the floor, and the wall units. */
export const kitchenHeights = (h) => {
  const base = Math.min(90, h * 0.45);
  return { base, upper: Math.max(h - base - 55, h * 0.18) };
};

/** The part of the front that rows and columns divide: [x, y, w, h]. */
export const gridArea = (name, style, w, h) => {
  const part = (top, height) => [0, top, w, Math.max(height, h * 0.2)];
  if (name === "wardrobe") return part(0, h - 7);
  if (name === "kitchen") return part(0, h - 10);
  if (name === "tv") return { stand: part(3, h - 15), floating: part(0, h - 8) }[style] || part(0, h);
  if (name === "cabinet") {
    const top = vanityTop(h) + 4;
    return { bookcase: part(0, h - 6), storage: part(0, h - 8), display: part(0, h - 8), shoe: part(2.5, h - 8.5), vanity: part(top, (h - top) * 0.75) }[style] || part(3, h - 17);
  }
  return [0, 0, w, h];
};

/** cols and rows are sizes, or a number of equal ones. `make(c, r)` gives { type, ... }, or null where a wider cell covers it. */
const table = (cols, rows, make) => {
  const list = (v) => (Array.isArray(v) ? v : Array(v).fill(1));
  const [cs, rs] = [list(cols), list(rows)];
  const cells = rs.flatMap((_, r) => cs.map((__, c) => make(c, r)).flatMap((q, c) => (q ? [{ c, r, cs: 1, rs: 1, ...q }] : [])));
  return { cols: cs, rows: rs, cells };
};
const side = (i) => (i % 2 ? "right" : "left");

const starts = {
  wardrobe(style, w) {
    if (style === "sliding") return table(1, 1, () => ({ type: "slide", n: fit(w, 100, 2) }));
    const n = fit(w, 50, 2);
    const open = style === "open" ? Math.floor(n / 2) : -1;
    return table(n, 1, (c) => (c === open ? { type: "shelves", n: 6 } : { type: side(c), n: c % 2 ? 4 : 1 }));
  },
  cabinet(style, w, h) {
    if (style === "bookcase") return table(fit(w, 60), 1, () => ({ type: "shelves", n: fit(h, 34, 2) }));
    if (style === "storage") return table(fit(w, 50), [0.62, 0.38], (c, r) => ({ type: side(c), n: r ? 1 : 3 }));
    if (style === "display") return table(fit(w, 50), [0.74, 0.26], (c, r) => (r ? { type: "drawers", n: 2 } : { type: "glass", n: 4 }));
    if (style === "shoe") return table(fit(w, 80), fit(h - 8.5, 38), () => ({ type: "tilt" }));
    if (style === "vanity") return table(fit(w, 70), 1, () => ({ type: "drawers", n: 2 }));
    const n = fit(w, 45, 2);
    const middle = n >= 3 ? Math.floor(n / 2) : -1;
    return table(n, 1, (c) => (c === middle ? { type: "drawers", n: 3 } : { type: middle < 0 ? side(c) : c < middle ? "left" : "right", n: 1 }));
  },
  tv(style, w, h) {
    const n = fit(w, 70, 2);
    if (style === "stand") return table(n, 1, (c) => (n > 2 && c === Math.floor(n / 2) ? { type: "shelves", n: 1 } : { type: "drawers", n: h > 60 ? 2 : 1 }));
    const low = lowUnit(h);
    if (style === "floating") return table(n, [h - 8 - low, low], (c, r) => (r ? { type: "drawers", n: 1 } : c ? null : { type: "tv", cs: n }));
    const tower = Math.min(w * 0.18, 60);
    const mid = w - 2 * tower;
    const m = fit(mid, 80, 2);
    const bridge = Math.min(h * 0.16, 40);
    const last = m + 1;
    return table([tower, ...Array(m).fill(mid / m), tower], [bridge, h * 0.55 - bridge, h * 0.45 - low, low], (c, r) => {
      if (c === 0 || c === last) {
        if (r === 0) return { type: "shelves", n: 3, rs: 2 };
        return r === 2 ? { type: c ? "right" : "left", n: 1, rs: 2 } : null;
      }
      if (r === 0) return { type: "flap" };
      if (r === 3) return { type: "drawers", n: 1 };
      return r === 1 && c === 1 ? { type: "tv", cs: m, rs: 2 } : null;
    });
  },
  kitchen(style, w, h) {
    const { base, upper } = kitchenHeights(h);
    const wide = style === "tall" ? Math.min(w * 0.3, 120) : 0;
    const tall = wide ? fit(wide, 60) : 0;
    const n = Math.min(fit(w - wide, 60), MOST - tall);
    const [sink, hob] = [Math.floor(n * 0.3), n > 2 ? Math.floor(n * 0.75) : -1];
    return table([...Array(tall).fill(wide / tall), ...Array(n).fill((w - wide) / n)], [upper, h - base + 4 - upper, base - 14], (c, r) => {
      const i = c - tall;
      if (i < 0) return r ? null : { type: tall > 1 && c === tall - 1 ? "tower" : "left", rs: 3 };
      if (r === 0) return { type: i === hob ? "hood" : side(i), ...(i !== hob && { n: 1 }) };
      if (r === 1) return i ? null : { type: "splash", cs: n };
      if (i === hob || i === sink) return { type: i === hob ? "hob" : "sink" };
      return i % 2 ? { type: "drawers", n: 3 } : { type: "doors", n: 1 };
    });
  },
  door(style, w) {
    if (style === "solid" || style === "louvre") return table(w > 130 ? 2 : 1, 1, () => ({ type: style }));
    const n = fit(w, style === "window" ? 75 : 95);
    return table(n, 1, () => ({ type: n > 1 ? "slide" : "left" }));
  },
  glass(style, w) {
    if (style === "mirror") return table(1, 1, () => ({ type: "mirror" }));
    const n = fit(w, 100);
    if (style !== "framed") return table(n, 1, (c) => ({ type: c ? (style === "frosted" ? "frosted" : "fixed") : "left" }));
    const door = Math.floor((n - 1) / 2);
    return table(n, 3, (c, r) => (c === door ? (r ? null : { type: "left", rs: 3 }) : { type: "fixed" }));
  },
  gate: (style, w) => table(w > 220 ? 2 : 1, 1, () => ({ type: style })),
  railing: (style, w) => table(fit(w, 110), 1, () => ({ type: style })),
};
/** The grid that matches a product's standard layout. */
export const startGrid = (name, style, w, h) => (starts[name] ? starts[name](style, w, h) : table(1, 1, () => ({ type: style })));
