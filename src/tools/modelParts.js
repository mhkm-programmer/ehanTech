// The parts of a 3D design made in ModelMaker.jsx, without anything that needs a browser.
//
// A part is { id, kind, name, size: [w, h, d], at: [x, y, z], turn, look, colour }.
// Sizes and places are in centimetres. `at` is the middle of the part's underside, y is
// up from the floor, and `turn` is degrees round the upright line. It may also have
//   group   parts with the same one are merged: they are chosen and moved together
//   opens   how it opens, one of `ways`; the parts with the same `leaf` go with it
//   of      the name of the product it belongs to
//   hidden, locked   not shown and not ordered; shown but not to be changed
//   outline   for a plate (seen from above) or a cutout (seen from the front): its corners
//             as shares of the width and of the depth or height
//   recipe, role   for cabinets that follow a line, see modelRuns.js
//   unit, slot, plan   for units made of rows and columns, see modelUnit.js
//   text, ink, art, fill   words, their colour, a picture (data: address) on its front,
//                          and whether the picture covers the whole front

let count = 0;
export const newId = (letter = "p") => `${letter}${Date.now().toString(36)}${(count += 1)}`;
export const newPart = (kind, size, at = [0, 0, 0], more = {}) => ({ turn: 0, look: "oak", colour: "#C7A57C", ...more, kind, size, at, id: newId() });
export const MOST = 900;

export const kinds = [
  ["box", ["Box or board", "صندوق أو لوح"], [60, 40, 40]],
  ["soft", ["Cushion", "وسادة"], [60, 16, 60]],
  ["cylinder", ["Round post", "عمود دائري"], [10, 70, 10]],
  ["tube", ["Pipe", "أنبوب"], [20, 60, 20]],
  ["half", ["Half round", "نصف دائري"], [80, 75, 40]],
  ["hexagon", ["Six sides", "سداسي"], [50, 40, 50]],
  ["wedge", ["Sloped top", "سطح مائل"], [80, 30, 60]],
  ["roof", ["Gable roof", "سقف جملوني"], [120, 40, 100]],
  ["pyramid", ["Pyramid roof", "سقف هرمي"], [120, 60, 120]],
  ["cone", ["Cone", "مخروط"], [40, 50, 40]],
  ["sphere", ["Ball", "كرة"], [30, 30, 30]],
  ["dome", ["Dome", "قبة"], [100, 50, 100]],
  ["frame", ["Open frame", "إطار مفتوح"], [90, 200, 8]],
  ["arch", ["Arch", "قوس"], [140, 240, 20]],
  ["ring", ["Ring", "حلقة"], [60, 60, 5]],
  ["disc", ["Upright disc", "قرص قائم"], [60, 60, 2]],
  ["handle", ["Loop handle", "مقبض حلقي"], [4, 8, 2]],
  ["steps", ["Steps", "درج"], [90, 60, 90]],
  ["curtain", ["Curtain", "ستارة"], [140, 250, 12]],
  ["cup", ["Cup or pot", "كوب أو إناء"], [30, 32, 30]],
  ["bowl", ["Bowl", "وعاء"], [40, 16, 40]],
  ["vase", ["Vase", "مزهرية"], [24, 50, 24]],
  ["bottle", ["Bottle", "زجاجة"], [8, 26, 8]],
  ["bush", ["Plant", "نبات"], [50, 50, 50]],
  ["shirt", ["T-shirt", "تيشيرت"], [54, 72, 5]],
  ["heart", ["Heart", "قلب"], [40, 38, 5]],
  ["star", ["Star", "نجمة"], [40, 40, 5]],
  ["plate", ["Flat board, any outline", "لوح أفقي بأي شكل"], [120, 4, 80]],
  ["cutout", ["Upright board, any outline", "لوح قائم بأي شكل"], [120, 100, 4]],
];

/** [key, name, colour, roughness, metalness, opacity, surface (see modelTextures.js)] */
export const looks = [
  ["oak", ["Oak wood", "خشب بلوط"], "#C7A57C", 0.6, 0, 1, "wood"],
  ["walnut", ["Walnut wood", "خشب جوز"], "#77543A", 0.55, 0, 1, "wood"],
  ["teak", ["Teak wood", "خشب ساج"], "#A4703F", 0.55, 0, 1, "wood"],
  ["ash", ["Grey wood", "خشب رمادي"], "#A9A198", 0.62, 0, 1, "wood"],
  ["white", ["White paint", "دهان أبيض"], "#F3F2EE", 0.45, 0, 1, ""],
  ["black", ["Black paint", "دهان أسود"], "#26262A", 0.45, 0, 1, ""],
  ["paint", ["Any colour", "أي لون"], "#8A1538", 0.45, 0, 1, ""],
  ["gloss", ["Shiny paint", "دهان لامع"], "#F5F5F5", 0.08, 0, 1, ""],
  ["plastic", ["Plastic", "بلاستيك"], "#D9DDE2", 0.35, 0, 1, ""],
  ["steel", ["Steel", "فولاذ"], "#CDD1D5", 0.32, 0.55, 1, "brushed"],
  ["darkmetal", ["Black metal", "معدن أسود"], "#2E3033", 0.42, 0.7, 1, ""],
  ["gold", ["Gold metal", "معدن ذهبي"], "#D6AE5C", 0.24, 0.65, 1, "brushed"],
  ["copper", ["Copper", "نحاس"], "#CB8259", 0.26, 0.65, 1, "brushed"],
  ["mirror", ["Mirror", "مرآة"], "#DDE7EA", 0.02, 0.45, 1, ""],
  ["glass", ["Clear glass", "زجاج شفاف"], "#CFE6EA", 0.04, 0, 0.28, ""],
  ["frosted", ["Frosted glass", "زجاج مصنفر"], "#E6EFF1", 0.6, 0, 0.62, ""],
  ["darkglass", ["Dark glass", "زجاج داكن"], "#23292E", 0.05, 0.2, 0.72, ""],
  ["marble", ["White marble", "رخام أبيض"], "#F1EEEA", 0.14, 0, 1, "marble"],
  ["darkmarble", ["Dark marble", "رخام داكن"], "#4A4744", 0.14, 0, 1, "marble"],
  ["granite", ["Granite", "جرانيت"], "#8F8A85", 0.25, 0, 1, "chips"],
  ["stone", ["Concrete", "خرسانة"], "#AEABA5", 0.92, 0, 1, "stone"],
  ["brick", ["Brick", "طوب"], "#B26A4F", 0.92, 0, 1, "brick"],
  ["tile", ["Tiles", "بلاط"], "#E6E3DD", 0.22, 0, 1, "tile"],
  ["fabric", ["Fabric", "قماش"], "#9A9184", 0.96, 0, 1, "weave"],
  ["velvet", ["Velvet", "مخمل"], "#2F5D50", 0.8, 0, 1, "weave"],
  ["leather", ["Leather", "جلد"], "#7B4A2F", 0.5, 0, 1, "leather"],
  ["canvas", ["Tent cloth", "قماش خيام"], "#EFE6D4", 0.94, 0, 1, "weave"],
  ["rattan", ["Rattan", "راتان"], "#B78D5C", 0.8, 0, 1, "rattan"],
  ["card", ["Cardboard", "كرتون"], "#BF9A6E", 0.95, 0, 1, "stone"],
  ["paper", ["Paper", "ورق"], "#FBFAF6", 0.9, 0, 1, ""],
  ["grass", ["Artificial grass", "عشب صناعي"], "#5E8C45", 1, 0, 1, "grass"],
  ["leaves", ["Leaves", "أوراق نبات"], "#4C7A3C", 0.9, 0, 1, "grass"],
  ["light", ["Light", "إضاءة"], "#FFE7BD", 0.5, 0, 1, "glow"],
];
export const lookOf = (key) => looks.find(([k]) => k === key) || looks[0];

/** How a part can open: [key, name]. */
export const ways = [
  ["", ["It does not open", "لا تُفتح"]],
  ["left", ["Door, hinge on the left", "باب، المفصل يسار"]],
  ["right", ["Door, hinge on the right", "باب، المفصل يمين"]],
  ["out", ["Drawer, pulls out", "درج يُسحب للخارج"]],
  ["slideleft", ["Slides to the left", "ينزلق إلى اليسار"]],
  ["slideright", ["Slides to the right", "ينزلق إلى اليمين"]],
  ["up", ["Flap, lifts up", "يُفتح للأعلى"]],
  ["down", ["Flap, folds down", "يُفتح للأسفل"]],
  ["rise", ["Rolls up", "يُلف للأعلى"]],
  ["lid", ["Lid, hinge at the back", "غطاء، المفصل من الخلف"]],
];

/** The space a part takes: [min, max] corners, with its turn. */
export const boundsOf = ({ size: [w, h, d], at: [x, y, z], turn }) => {
  const a = (turn * Math.PI) / 180;
  const [c, s] = [Math.abs(Math.cos(a)), Math.abs(Math.sin(a))];
  const [hw, hd] = [(w * c + d * s) / 2, (w * s + d * c) / 2];
  return [[x - hw, y, z - hd], [x + hw, y + h, z + hd]];
};
/** The space several parts take together. */
export const boundsOfAll = (parts) => {
  const all = parts.map(boundsOf);
  return [0, 1].map((end) => [0, 1, 2].map((i) => Math[end ? "max" : "min"](...all.map((b) => b[end][i]))));
};
export const wholeSize = (parts) => {
  if (!parts.length) return [0, 0, 0];
  const [min, max] = boundsOfAll(parts);
  return max.map((n, i) => Math.round((n - min[i]) * 10) / 10);
};

/** The same parts with their own ids, so a copy opens and moves apart from the first. */
export const copyParts = (parts, by = [0, 0, 0], group) => {
  const fresh = new Map();
  const again = (old, letter) => {
    if (!old) return old;
    if (!fresh.has(old)) fresh.set(old, newId(letter));
    return fresh.get(old);
  };
  return parts.map((p) => {
    const made = newPart(p.kind, [...p.size], p.at.map((n, i) => n + by[i]), p);
    const [g, leaf, unit] = [group || again(p.group, "g"), again(p.leaf, "l"), again(p.unit, "u")];
    return { ...made, locked: undefined, ...(g && { group: g }), ...(leaf && { leaf }), ...(unit && { unit }) };
  });
};

/**
 * Pulls one face of a part in or out, like pushing and pulling a wall. `axis` is 0 for
 * width, 1 height, 2 depth; `side` is 1 or -1; the opposite face stays where it is.
 */
export const pushPull = (p, axis, side, by, step = 1) => {
  const size = [...p.size];
  const long = Math.min(Math.max(Math.round((p.size[axis] + by) / step) * step, step), 3000);
  const grown = long - p.size[axis];
  size[axis] = long;
  const at = [...p.at];
  if (axis === 1) {
    if (side < 0) at[1] = Math.max(at[1] - grown, 0);
  } else {
    const a = (p.turn * Math.PI) / 180;
    const [dx, dz] = axis === 0 ? [Math.cos(a), -Math.sin(a)] : [Math.sin(a), Math.cos(a)];
    at[0] += (dx * side * grown) / 2;
    at[2] += (dz * side * grown) / 2;
  }
  return { ...p, size, at };
};

/**
 * Makes merged parts `long` along an axis (0 width, 1 height, 2 depth), keeping the end at
 * `side` -1 or 1 in place (0: the middle). Boards, legs and handles keep their thickness.
 */
export const stretch = (parts, axis, long, side = 0) => {
  const [min, max] = boundsOfAll(parts).map((c) => c[axis]);
  const was = max - min;
  const will = Math.min(Math.max(long, 1), 3000);
  if (!was || Math.abs(was - will) < 0.01) return parts;
  const from = axis === 1 ? min : side < 0 ? min : side > 0 ? max - will : (min + max - will) / 2;
  // Near the ends everything keeps its distance to the end; between them it spreads out.
  const edge = Math.min(8, was * 0.1, will * 0.1);
  const to = (n) => {
    if (n - min <= edge) return from + (n - min);
    if (max - n <= edge) return from + will - (max - n);
    return from + edge + ((n - min - edge) * (will - edge * 2)) / (was - edge * 2);
  };
  const thin = Math.min(14, was * 0.15);
  return parts.map((p) => {
    const quarter = Math.round(p.turn / 90) % 2 !== 0;
    const straight = p.turn % 90 === 0;
    const own = axis === 1 || !quarter ? axis : 2 - axis; // the part's own side along the axis
    const at = [...p.at];
    const size = [...p.size];
    const middle = axis === 1 ? p.at[1] + p.size[1] / 2 : p.at[axis];
    if ((!straight && axis !== 1) || p.size[own] <= thin) at[axis] = to(middle) - (axis === 1 ? p.size[1] / 2 : 0);
    else {
      const [a, b] = [to(middle - p.size[own] / 2), to(middle + p.size[own] / 2)];
      size[own] = Math.max(b - a, 0.2);
      at[axis] = axis === 1 ? a : (a + b) / 2;
    }
    if (axis === 1) at[1] = Math.max(at[1], 0);
    return { ...p, at, size };
  });
};

/** Turns parts together round the middle of them. */
export const turnAll = (parts, by) => {
  const [min, max] = boundsOfAll(parts);
  const [cx, cz] = [(min[0] + max[0]) / 2, (min[2] + max[2]) / 2];
  const a = (by * Math.PI) / 180;
  const [c, s] = [Math.cos(a), Math.sin(a)];
  return parts.map((p) => {
    const [x, z] = [p.at[0] - cx, p.at[2] - cz];
    return { ...p, turn: (((p.turn + by) % 360) + 360) % 360, at: [cx + x * c + z * s, p.at[1], cz - x * s + z * c] };
  });
};

/** How far to nudge moved parts so an edge or the middle lines up with another part. */
export const snapBy = (moved, others, near) => {
  const by = [0, 0, 0];
  const [min, max] = boundsOfAll(moved);
  const all = others.map(boundsOf);
  for (const axis of [0, 2]) {
    let best = near;
    const middle = (min[axis] + max[axis]) / 2;
    for (const [omin, omax] of all) {
      for (const [mine, theirs] of [[min[axis], omin[axis]], [max[axis], omax[axis]], [min[axis], omax[axis]], [max[axis], omin[axis]], [middle, (omin[axis] + omax[axis]) / 2]]) {
        if (Math.abs(theirs - mine) < best) { best = Math.abs(theirs - mine); by[axis] = theirs - mine; }
      }
    }
  }
  return by;
};

/** The top of the highest thing under some parts, to stand them on. */
export const restOn = (parts, others) => {
  const [min, max] = boundsOfAll(parts);
  return Math.max(0, ...others.map(boundsOf).filter(([omin, omax]) =>
    omax[1] <= max[1] && omin[0] < max[0] - 0.5 && omax[0] > min[0] + 0.5 && omin[2] < max[2] - 0.5 && omax[2] > min[2] + 0.5).map(([, omax]) => omax[1]));
};

/** What lining up works on: [key, name, axis, which end: 0, 0.5 or 1]. */
export const lines = [
  ["left", ["Left", "يسار"], 0, 0], ["centre", ["Centre", "وسط"], 0, 0.5], ["right", ["Right", "يمين"], 0, 1],
  ["back", ["Back", "خلف"], 2, 0], ["front", ["Front", "أمام"], 2, 1], ["floor", ["On the floor", "على الأرض"], 1, 0], ["top", ["Same top", "أعلى متساوٍ"], 1, 1],
];
/** Moves each of `things` (lists of parts) so that they line up with the space `[min, max]`. */
export const lineUp = (things, [min, max], key) => {
  const [, , axis, end] = lines.find(([k]) => k === key);
  const edge = (a, b) => a[axis] + (b[axis] - a[axis]) * end;
  const goal = key === "floor" ? 0 : edge(min, max);
  return things.flatMap((parts) => {
    const by = goal - edge(...boundsOfAll(parts));
    return parts.map((p) => ({ ...p, at: p.at.map((n, i) => (i === axis ? n + by : n)) }));
  });
};
/** Puts things side by side with the same space between each two; the outer ones stay. */
export const spaceOut = (things) => {
  const row = things.map((parts) => [parts, ...boundsOfAll(parts)]).sort((a, b) => a[1][0] + a[2][0] - b[1][0] - b[2][0]);
  const [start, end] = [row[0][1][0], Math.max(row.at(-1)[2][0], ...row.map((r) => r[2][0]))];
  const gap = Math.max((end - start - row.reduce((sum, [, min, max]) => sum + max[0] - min[0], 0)) / (row.length - 1), 0);
  let x = start;
  return row.flatMap(([parts, min, max]) => {
    const by = x - min[0];
    x += max[0] - min[0] + gap;
    return parts.map((p) => ({ ...p, at: [p.at[0] + by, p.at[1], p.at[2]] }));
  });
};

/** Copies in columns (sideways), rows (upwards) and lines (backwards). The first one is not in the list. */
export const repeatParts = (parts, { columns = 1, rows = 1, lines = 1, gap = 0 }) => {
  const size = wholeSize(parts);
  const made = [];
  for (let k = 0; k < lines; k += 1)
    for (let j = 0; j < rows; j += 1)
      for (let i = 0; i < columns; i += 1)
        if (i || j || k) made.push(...copyParts(parts, [i * (size[0] + gap), j * (size[1] + gap), -k * (size[2] + gap)]));
  return made;
};

/** Cuts one part into columns and rows, with a gap between the pieces. */
export const splitPart = (p, { columns = 1, rows = 1, gap = 0 }) => {
  const [w, h] = [(p.size[0] - gap * (columns - 1)) / columns, (p.size[1] - gap * (rows - 1)) / rows];
  if (w < 0.5 || h < 0.5) return null;
  const a = (p.turn * Math.PI) / 180;
  const made = [];
  for (let j = 0; j < rows; j += 1)
    for (let i = 0; i < columns; i += 1) {
      const x = -p.size[0] / 2 + w / 2 + i * (w + gap);
      // Each piece opens by itself; two doors side by side open away from each other.
      const opens = ["left", "right"].includes(p.opens) && columns > 1 ? (i % 2 ? "right" : "left") : p.opens;
      made.push(newPart(p.kind, [w, h, p.size[2]], [p.at[0] + x * Math.cos(a), p.at[1] + j * (h + gap), p.at[2] - x * Math.sin(a)], { ...p, ...(p.opens && { opens, leaf: newId("l") }) }));
    }
  return made;
};

/** Shelves (rows) and upright boards (columns) inside the space of a part or merged parts. */
export const innerBoards = (parts, { columns = 1, rows = 1, thick = 1.8 }) => {
  const [min, max] = boundsOfAll(parts);
  const [w, h, d] = max.map((n, i) => n - min[i]);
  const like = parts[0];
  const [cx, cz] = [(min[0] + max[0]) / 2, (min[2] + max[2]) / 2];
  const board = (name, size, at) => newPart("box", size, at, { name, look: like.look, colour: like.colour, ...(like.group && { group: like.group }) });
  return [
    ...Array.from({ length: columns - 1 }, (_, i) => board(["Upright", "لوح قائم"], [thick, h - thick * 2, d - 4], [min[0] + (w * (i + 1)) / columns, min[1] + thick, cz])),
    ...Array.from({ length: rows - 1 }, (_, i) => board(["Shelf", "رف"], [w - thick * 2, thick, d - 4], [cx, min[1] + (h * (i + 1)) / rows, cz])),
  ];
};

/** One solid board in the place of several parts. */
export const joinParts = (parts) => {
  const [min, max] = boundsOfAll(parts);
  const big = [...parts].sort((a, b) => b.size[0] * b.size[1] * b.size[2] - a.size[0] * a.size[1] * a.size[2])[0];
  const { opens, text, art, ink, fill } = big;
  const rest = { name: big.name, look: big.look, colour: big.colour, ...(big.group && { group: big.group }) };
  return newPart(parts.every((p) => p.kind === big.kind) ? big.kind : "box", max.map((n, i) => n - min[i]), [(min[0] + max[0]) / 2, min[1], (min[2] + max[2]) / 2], {
    ...rest, ...(opens && { opens, leaf: newId("l") }), ...(text && { text, ink }), ...(art && { art, fill }),
  });
};

/** Equal parts counted together, for the maker's cutting list. */
export const cutList = (parts) => {
  const list = new Map();
  for (const p of parts) {
    const key = [p.kind, p.name?.[0], ...p.size.map((n) => Math.round(n * 10)), p.look, p.colour, p.outline].join("|");
    const row = list.get(key) || { part: p, qty: 0 };
    row.qty += 1;
    list.set(key, row);
  }
  return [...list.values()];
};

const isOutline = (o) => Array.isArray(o) && o.length > 2 && o.length <= 400 && o.every((p) => Array.isArray(p) && p.length === 2 && p.every((n) => n >= 0 && n <= 1));

/** Reads a saved design, or throws when the file is something else. `readPlan` is that of modelUnit.js, `readRecipe` of modelRuns.js. */
export const readModel = (text, readPlan, readRecipe) => {
  const { ehanModel, parts } = JSON.parse(text);
  if (ehanModel !== 1 || !Array.isArray(parts) || parts.length > MOST) throw new Error("not a model");
  const number = (n) => { if (!Number.isFinite(n) || Math.abs(n) > 10000) throw new Error("bad number"); return n; };
  const colour = (c, usual) => (/^#[0-9a-f]{6}$/i.test(c) ? c : usual);
  const id = (v) => typeof v === "string" && /^[a-z0-9]{1,40}$/i.test(v);
  return parts.map((p) => ({
    ...newPart(
      kinds.some(([k]) => k === p.kind) ? p.kind : "box",
      [0, 1, 2].map((i) => Math.max(number(p.size[i]), 0.1)),
      [0, 1, 2].map((i) => number(p.at[i])),
      { turn: number(p.turn || 0), look: lookOf(p.look)[0], colour: colour(p.colour, "#C7A57C") },
    ),
    ...(Array.isArray(p.name) && { name: p.name.slice(0, 2).map((n) => String(n).slice(0, 60)) }),
    ...(Array.isArray(p.of) && { of: p.of.slice(0, 2).map((n) => String(n).slice(0, 60)) }),
    ...(id(p.group) && { group: p.group }),
    ...(id(p.leaf) && { leaf: p.leaf }),
    ...(isOutline(p.outline) && { outline: p.outline.map((o) => [...o]) }),
    ...(["frame", "front", "top", "metal"].includes(p.role) && { role: p.role }),
    ...(p.recipe && readRecipe && { recipe: readRecipe(p.recipe) }),
    ...(p.hidden === true && { hidden: true }),
    ...(p.locked === true && { locked: true }),
    ...(id(p.unit) && typeof p.slot === "string" && /^[a-z0-9,:-]{1,30}$/.test(p.slot) && { unit: p.unit, slot: p.slot, ...(p.plan && { plan: readPlan(p.plan) }) }),
    ...(p.opens && ways.some(([k]) => k === p.opens) && id(p.leaf) && { opens: p.opens }),
    ...(typeof p.text === "string" && p.text && { text: p.text.slice(0, 200), ink: colour(p.ink, "#1F1D24") }),
    ...(typeof p.art === "string" && p.art.length < 900000 && /^data:image\/(png|jpeg|webp);base64,[a-z0-9+/=]+$/i.test(p.art) && { art: p.art, fill: Boolean(p.fill) }),
  }));
};
