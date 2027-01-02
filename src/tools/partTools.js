// Changing the parts of a 3D design one by one: cutting, openings, growing, mirroring, and
// adding ready components. Used by the 3D Model Maker and by the home designer.
// Nothing here needs a browser. Parts are described in modelParts.js.

import { MOST, kinds, boundsOf, boundsOfAll, copyParts, innerBoards, joinParts, lineUp, lookOf, newId, newPart, repeatParts, restOn, spaceOut, splitPart, stretch, turnAll } from "./modelParts";
import { rebuild, resizeUnit, unitFrom, unitOf } from "./modelUnit";
import { restyle } from "./modelStyles";

const rad = (n) => (n * Math.PI) / 180;
/** Turns parts round one upright line. */
export const spin = (parts, by, [cx, cz]) => {
  if (!by) return parts;
  const [c, s] = [Math.cos(rad(by)), Math.sin(rad(by))];
  return parts.map((p) => {
    const [x, z] = [p.at[0] - cx, p.at[2] - cz];
    return { ...p, turn: (((p.turn + by) % 360) + 360) % 360, at: [cx + x * c + z * s, p.at[1], cz - x * s + z * c] };
  });
};
const volume = (p) => p.size[0] * p.size[1] * p.size[2];
const biggest = (parts) => parts.reduce((a, b) => (volume(b) > volume(a) ? b : a));
const middleOf = (parts) => { const [min, max] = boundsOfAll(parts); return [(min[0] + max[0]) / 2, (min[2] + max[2]) / 2]; };
/** Does something to parts as if they stood straight, then turns them back. */
const straight = (parts, work) => {
  const turn = biggest(parts).turn % 90;
  if (!turn) return work(parts, (made) => made);
  const at = middleOf(parts);
  return work(spin(parts, -turn, at), (made) => spin(made, turn, at));
};
/** A part that is no longer in a unit or on a line, so that it can take any size. */
const loose = ({ unit, slot, plan, recipe, role, ...p }) => p; // eslint-disable-line no-unused-vars

/* ── Cutting ──────────────────────────────────────────────── */

const round = Array.from({ length: 48 }, (_, i) => [0.5 + Math.cos((i * Math.PI) / 24) / 2, 0.5 + Math.sin((i * Math.PI) / 24) / 2]);
const seenFrom = {
  cylinder: round, disc: round,
  hexagon: Array.from({ length: 6 }, (_, i) => [0.5 + Math.sin((i * Math.PI) / 3) / 2, 0.5 + Math.cos((i * Math.PI) / 3) / 2]),
  half: Array.from({ length: 25 }, (_, i) => [0.5 + Math.cos((i * Math.PI) / 24) / 2, Math.sin((i * Math.PI) / 24)]),
};
const clip = (points, axis, at, side) => {
  const made = [];
  const keep = (p) => (p[axis] - at) * side >= 0;
  points.forEach((p, i) => {
    const q = points[(i + 1) % points.length];
    if (keep(p)) made.push(p);
    if (keep(p) !== keep(q)) { const k = (at - p[axis]) / (q[axis] - p[axis]); made.push([p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]); }
  });
  return made;
};
/** The piece of a part before (`side` -1) or behind (1) a share of its own width, height or depth; null when its form cannot be cut that way. */
const piece = (p, axis, share, side) => {
  const [from, to] = side < 0 ? [0, share] : [share, 1];
  const size = p.size.map((n, i) => (i === axis ? n * (to - from) : n));
  const move = p.size[axis] * ((from + to) / 2 - 0.5);
  const at = axis === 1 ? [p.at[0], p.at[1] + p.size[1] * from, p.at[2]] : axis === 0
    ? [p.at[0] + move * Math.cos(rad(p.turn)), p.at[1], p.at[2] - move * Math.sin(rad(p.turn))]
    : [p.at[0] + move * Math.sin(rad(p.turn)), p.at[1], p.at[2] + move * Math.cos(rad(p.turn))];
  const made = { ...loose(p), id: newId(), size, at };
  // Flat boards have an outline from above, upright ones from the front.
  const flat = p.kind === "plate" || (axis !== 1 && ["cylinder", "hexagon", "half"].includes(p.kind));
  const upright = p.kind === "cutout" || (axis !== 2 && p.kind === "disc");
  if ((flat && axis !== 1) || (upright && axis !== 2)) {
    const outline = clip(p.outline || seenFrom[p.kind] || [[0, 0], [1, 0], [1, 1], [0, 1]], axis === 0 ? 0 : 1, share, side);
    if (outline.length < 3) return null;
    const [a, b] = [0, 1].map((i) => [Math.min(...outline.map((o) => o[i])), Math.max(...outline.map((o) => o[i]))]);
    const second = flat ? 2 : 1;
    const sizes = [...p.size];
    sizes[0] = p.size[0] * (a[1] - a[0]);
    sizes[second] = p.size[second] * (b[1] - b[0]);
    if (sizes[0] < 0.1 || sizes[second] < 0.1) return null;
    const dx = p.size[0] * ((a[0] + a[1]) / 2 - 0.5);
    const dz = flat ? p.size[2] * ((b[0] + b[1]) / 2 - 0.5) : 0;
    const [c, s] = [Math.cos(rad(p.turn)), Math.sin(rad(p.turn))];
    return {
      ...made, kind: flat ? "plate" : "cutout", size: sizes, outline: outline.map((o) => [(o[0] - a[0]) / (a[1] - a[0]), (o[1] - b[0]) / (b[1] - b[0])].map((n) => Math.min(Math.max(n, 0), 1))),
      at: [p.at[0] + dx * c + dz * s, p.at[1] + (flat ? 0 : p.size[1] * b[0]), p.at[2] - dx * s + dz * c],
    };
  }
  if (["box", "soft", "curtain", "frame"].includes(p.kind) || (axis === 1 && ["cylinder", "tube", "half", "hexagon", "plate"].includes(p.kind)) || (axis === 2 && ["cutout", "disc", "wedge", "roof", "steps", "arch", "ring", "heart", "star", "shirt"].includes(p.kind))) return made;
  return null;
};
/** Cuts parts in two at a share of their whole width (axis 0), height (1) or depth (2): [before, behind], or null. */
export const cutAt = (parts, axis, share) => straight(parts, (all, back) => {
  const [min, max] = boundsOfAll(all).map((c) => c[axis]);
  const line = min + (max - min) * share;
  const sides = [[], []];
  for (const p of all) {
    const [a, b] = boundsOf(p).map((c) => c[axis]);
    const quarter = Math.round(p.turn / 90) % 2 !== 0;
    const own = axis === 1 || !quarter ? axis : 2 - axis;
    let two = null;
    if (a < line - 0.05 && b > line + 0.05 && (axis === 1 || Math.abs(p.turn % 90) < 0.01)) {
      // Along its own side the part may run the other way.
      const turned = ((Math.round(p.turn / 90) % 4) + 4) % 4;
      const against = axis !== 1 && (axis === 0 ? turned === 2 || turned === 3 : turned === 1 || turned === 2);
      const at = against ? (b - line) / (b - a) : (line - a) / (b - a);
      two = [piece(p, own, at, -1), piece(p, own, at, 1)];
      if (against) two.reverse();
      if (!two[0] || !two[1]) two = null;
    }
    if (two) two.forEach((one, i) => sides[i].push(one));
    else sides[(a + b) / 2 < line ? 0 : 1].push({ ...loose(p) });
  }
  if (!sides[0].length || !sides[1].length) return null;
  return sides.map((side) => {
    const leaves = new Map();
    return back(side).map((p) => { if (!p.leaf) return p; if (!leaves.has(p.leaf)) leaves.set(p.leaf, newId("l")); return { ...p, leaf: leaves.get(p.leaf) }; });
  });
});
/** Cuts parts into `count` equal pieces, moved apart by a gap: a list of lists, or null. */
export const cutInto = (parts, axis, count, gap = 0) => {
  const made = [];
  let left = parts;
  for (let n = count; n > 1; n -= 1) {
    const two = cutAt(left, axis, 1 / n);
    if (!two) return null;
    made.push(two[0]);
    [, left] = two;
  }
  const turn = axis === 1 ? 0 : biggest(parts).turn % 90;
  const way = axis === 1 ? [0, 1, 0] : axis === 0 ? [Math.cos(rad(turn)), 0, -Math.sin(rad(turn))] : [Math.sin(rad(turn)), 0, Math.cos(rad(turn))];
  return [...made, left].map((one, i) => one.map((p) => ({ ...p, at: p.at.map((n, k) => n + way[k] * gap * i) })));
};

/** What an opening can be closed with. */
export const fills = [["", ["Leave it open", "اتركها مفتوحة"]], ["glass", ["Glass", "زجاج"]], ["door", ["A door", "باب"]], ["shelf", ["A shelf in it", "رف داخلها"]]];
/** Cuts an opening through a board, seen from its front: w and h, x from its left and y from its bottom. Null when it does not fit. */
export const openIn = (p, { w, h, x, y, fill }) => {
  const [W, H, D] = p.size;
  if (p.kind !== "box" || w < 0.5 || h < 0.5 || x < 0 || y < 0 || x + w > W + 0.01 || y + h > H + 0.01 || (w >= W && h >= H)) return null;
  const flat = D > H * 2 && D > 0; // lying down: the opening goes through from above
  if (flat) return null;
  const [c, s] = [Math.cos(rad(p.turn)), Math.sin(rad(p.turn))];
  const group = p.group || newId("g");
  const part = (left, low, pw, ph, more = {}, deep = D) => { const dx = left + pw / 2 - W / 2; return newPart("box", [pw, ph, deep], [p.at[0] + dx * c, p.at[1] + low, p.at[2] - dx * s], { ...loose(p), text: undefined, art: undefined, opens: undefined, leaf: undefined, group, ...more }); };
  const made = [[0, 0, x, H], [x + w, 0, W - x - w, H], [x, 0, w, y], [x, y + h, w, H - y - h]].filter(([, , a, b]) => a > 0.05 && b > 0.05).map((q) => part(...q));
  const thin = Math.min(D, 2);
  if (fill === "glass") made.push(part(x, y, w, h, { name: ["Glass", "زجاج"], look: "glass", colour: lookOf("glass")[2] }, Math.min(D, 1)));
  if (fill === "door") { const leaf = newId("l"); made.push(part(x + 0.2, y + 0.2, w - 0.4, h - 0.4, { name: ["Door", "باب"], opens: "left", leaf }, Math.max(thin, D * 0.8))); }
  if (fill === "shelf") made.push(part(x, y + h / 2 - thin / 2, w, thin, { name: ["Shelf", "رف"] }));
  return made;
};

/* ── Sizes and sides ──────────────────────────────────────── */

/** Makes parts larger or smaller all together, standing where they stand. */
export const grow = (parts, by) => {
  const [min] = boundsOfAll(parts);
  const [cx, cz] = middleOf(parts);
  if (parts.some((p) => p.size.some((n) => n * by > 3000 || n * by < 0.05))) return parts;
  return parts.map((p) => ({ ...loose(p), size: p.size.map((n) => n * by), at: [cx + (p.at[0] - cx) * by, min[1] + (p.at[1] - min[1]) * by, cz + (p.at[2] - cz) * by] }));
};
const other = { left: "right", right: "left", slideleft: "slideright", slideright: "slideleft" };
/** Left becomes right. */
export const mirror = (parts) => {
  const [cx] = middleOf(parts);
  return parts.map((p) => ({
    ...loose(p), at: [2 * cx - p.at[0], p.at[1], p.at[2]], turn: ((["wedge", "steps"].includes(p.kind) ? 540 : 360) - p.turn) % 360,
    ...(p.outline && { outline: p.outline.map(([x, y]) => [1 - x, y]).reverse() }), ...(other[p.opens] && { opens: other[p.opens] }),
  }));
};
/** The parts like one of them: the other legs, the other handles. */
export const alike = (p, parts) => parts.filter((q) => q.kind === p.kind && q.group === p.group && !q.locked && (q.name?.[0] || "") === (p.name?.[0] || "") && [...q.size].sort((a, b) => a - b).every((n, i) => Math.abs(n - [...p.size].sort((a, b) => a - b)[i]) < 0.3));

/* ── Components to add ────────────────────────────────────── */

const skin = (look, colour) => ({ look, colour: colour || lookOf(look)[2] });
/** [key, name, (space, colours) => [raise the rest by, [[name, kind, size, at, more], …]]]. `space` has x, z (middle), y (bottom), w, h, d and f (front). */
const made = [
  ["shelf", ["Shelf", "رف"], (s, like) => [0, [["box", [s.w - 3.6, 1.8, s.d - 2], [s.x, s.y + s.h / 2, s.z], like]]]],
  ["upright", ["Upright board", "لوح قائم"], (s, like) => [0, [["box", [1.8, Math.max(s.h - 3.6, 1), s.d - 2], [s.x, s.y + 1.8, s.z], like]]]],
  ["top", ["Worktop", "سطح علوي"], (s) => [0, [["box", [s.w + 4, 3, s.d + 3], [s.x, s.y + s.h, s.z + 0.5], skin("marble")]]]],
  ["back", ["Back panel", "لوح خلفي"], (s, like) => [0, [["box", [s.w, s.h, 1], [s.x, s.y, s.z - s.d / 2 - 0.5], like]]]],
  ["door", ["Door", "باب"], (s, like) => { const leaf = newId("l"); return [0, [["box", [s.w - 0.6, s.h - 0.6, 1.8], [s.x, s.y + 0.3, s.f + 0.9], { ...like, opens: "left", leaf }], ["box", [1.2, Math.min(16, s.h / 3), 2.6], [s.x + s.w / 2 - 5, s.y + s.h / 2 - Math.min(16, s.h / 3) / 2, s.f + 3], { ...skin("darkmetal"), name: ["Handle", "مقبض"], leaf }]]]; }],
  ["doors", ["Two doors", "بابان"], (s, like) => [0, [-1, 1].flatMap((k) => { const leaf = newId("l"); return [["box", [s.w / 2 - 0.5, s.h - 0.6, 1.8], [s.x + (k * s.w) / 4, s.y + 0.3, s.f + 0.9], { ...like, opens: k < 0 ? "left" : "right", leaf, name: ["Door", "باب"] }], ["box", [1.2, Math.min(16, s.h / 3), 2.6], [s.x + k * 3, s.y + s.h / 2 - Math.min(16, s.h / 3) / 2, s.f + 3], { ...skin("darkmetal"), name: ["Handle", "مقبض"], leaf }]]; })]],
  ["glassdoor", ["Glass door", "باب زجاجي"], (s) => { const leaf = newId("l"); return [0, [["box", [s.w - 0.6, s.h - 0.6, 0.8], [s.x, s.y + 0.3, s.f + 0.6], { ...skin("glass"), opens: "left", leaf }], ["box", [1.2, 10, 2.4], [s.x + s.w / 2 - 4, s.y + s.h / 2 - 5, s.f + 2], { ...skin("steel"), name: ["Handle", "مقبض"], leaf }]]]; }],
  ["drawer", ["Drawer", "درج"], (s, like) => { const leaf = newId("l"); const h = Math.min(20, s.h); return [0, [["box", [s.w - 0.6, h - 0.6, 1.8], [s.x, s.y + 0.3, s.f + 0.9], { ...like, opens: "out", leaf }], ["box", [Math.min(16, s.w / 3), 1.2, 2.6], [s.x, s.y + h / 2, s.f + 3], { ...skin("darkmetal"), name: ["Handle", "مقبض"], leaf }]]]; }],
  ["handle", ["Bar handle", "مقبض طويل"], (s) => [0, [["box", [1.2, Math.min(16, s.h / 2), 2.6], [s.x + s.w / 2 - 4, s.y + s.h / 2 - Math.min(16, s.h / 2) / 2, s.f + 1.3], skin("darkmetal")]]]],
  ["knob", ["Round knob", "مقبض دائري"], (s) => [0, [["sphere", [3, 3, 3], [s.x + s.w / 2 - 4, s.y + s.h / 2 - 1.5, s.f + 1.5], skin("gold")]]]],
  ["legs", ["Four legs", "أربع أرجل"], (s) => [15, corners(s, 4).map(([x, z]) => ["cylinder", [4, 15, 4], [x, s.y, z], { ...skin("oak"), name: ["Leg", "رجل"] }])]],
  ["metallegs", ["Metal legs", "أرجل معدنية"], (s) => [20, corners(s, 2).map(([x, z]) => ["box", [3, 20, 3], [x, s.y, z], { ...skin("darkmetal"), name: ["Leg", "رجل"] }])]],
  ["wheels", ["Wheels", "عجلات"], (s) => [8, corners(s, 4).map(([x, z]) => ["disc", [7, 7, 3], [x, s.y, z], { ...skin("black"), name: ["Wheel", "عجلة"] }])]],
  ["plinth", ["Plinth", "قاعدة"], (s, like) => [10, [["box", [Math.max(s.w - 4, 1), 10, Math.max(s.d - 6, 1)], [s.x, s.y, s.z - 1], like]]]],
  ["frame", ["Frame round it", "إطار حوله"], (s) => [0, [["frame", [s.w + 6, s.h + 6, 4], [s.x, Math.max(s.y - 3, 0), s.f], skin("gold")]]]],
  ["mirror", ["Mirror", "مرآة"], (s) => [0, [["box", [s.w * 0.8, s.h * 0.8, 0.8], [s.x, s.y + s.h * 0.1, s.f + 0.4], skin("mirror")]]]],
  ["light", ["Light strip", "شريط إضاءة"], (s) => [0, [["box", [Math.max(s.w - 4, 1), 1.2, 1.6], [s.x, s.y + s.h, s.f - 2], skin("light")]]]],
  ["lamp", ["Lamp on top", "مصباح فوقه"], (s) => [0, [["cylinder", [12, 2, 12], [s.x, s.y + s.h, s.z], { ...skin("gold"), name: ["Lamp foot", "قاعدة المصباح"] }], ["cylinder", [2, 24, 2], [s.x, s.y + s.h + 2, s.z], { ...skin("gold"), name: ["Lamp post", "عمود المصباح"] }], ["cup", [26, 18, 26], [s.x, s.y + s.h + 24, s.z], { ...skin("light"), name: ["Shade", "غطاء المصباح"] }]]]],
  ["cushion", ["Cushion", "وسادة"], (s) => [0, [["soft", [Math.max(s.w - 4, 4), 12, Math.max(s.d - 4, 4)], [s.x, s.y + s.h, s.z], skin("fabric")]]]],
  ["armrests", ["Two arms", "ذراعان"], (s, like) => [0, [-1, 1].map((k) => ["box", [10, s.h + 20, s.d], [s.x + k * (s.w / 2 + 5), s.y, s.z], { ...like, name: ["Arm", "ذراع"] }])]],
  ["backrest", ["Backrest", "مسند ظهر"], (s, like) => [0, [["soft", [s.w, 45, 12], [s.x, s.y + s.h, s.z - s.d / 2 + 6], like]]]],
  ["rail", ["Hanging rail", "قضيب تعليق"], (s) => [0, [["box", [Math.max(s.w - 4, 2), 2.4, 2.4], [s.x, s.y + s.h * 0.85, s.z], skin("steel")]]]],
  ["side", ["Box beside it", "صندوق بجانبه"], (s, like) => [0, [["box", [Math.max(s.w / 2, 5), s.h, s.d], [s.x + s.w / 2 + Math.max(s.w / 2, 5) / 2, s.y, s.z], like]]]],
  ["above", ["Box on top", "صندوق فوقه"], (s, like) => [0, [["box", [s.w, Math.max(s.h / 3, 5), s.d], [s.x, s.y + s.h, s.z], like]]]],
  ["plant", ["Plant on top", "نبتة فوقه"], (s) => [0, [["cup", [16, 14, 16], [s.x, s.y + s.h, s.z], { ...skin("white"), name: ["Pot", "إناء"] }], ["bush", [28, 28, 28], [s.x, s.y + s.h + 10, s.z], skin("leaves")]]]],
  ["sign", ["Name board", "لوحة اسم"], (s) => [0, [["box", [Math.max(s.w * 0.7, 10), Math.max(s.w * 0.16, 6), 1.5], [s.x, s.y + s.h * 0.7, s.f + 0.8], { ...skin("gold"), text: "EHAN", ink: "#1F1D24" }]]]],
];
const corners = (s, inn) => [-1, 1].flatMap((a) => [-1, 1].map((b) => [s.x + a * Math.max(s.w / 2 - inn, 0), s.z + b * Math.max(s.d / 2 - inn, 0)]));
export const components = made.map(([key, name]) => [key, name]);
/** Puts a component on some parts of a product: `rest` are the other parts of it. Gives all of them, with the ids of the new ones. */
export const addComponent = (parts, key, chosen) => straight(chosen, (all, back) => {
  const [min, max] = boundsOfAll(all);
  const s = { x: (min[0] + max[0]) / 2, z: (min[2] + max[2]) / 2, y: min[1], f: max[2], w: max[0] - min[0], h: max[1] - min[1], d: max[2] - min[2] };
  const big = biggest(all);
  const like = { look: big.look, colour: big.colour };
  const form = key.startsWith("own:") && kinds.find(([k]) => k === key.slice(4));
  // A plain form is made to suit what it stands on.
  const fit = form && Math.min(1, Math.max(s.w, 10) / form[2][0], Math.max(s.d, 10) / form[2][2]);
  const [, name, make] = form ? [key, form[1], () => [0, [[form[0], form[2].map((n) => n * fit), [s.x, s.y + s.h, s.z], like]]]] : made.find(([k]) => k === key);
  const [raise, list] = make(s, like);
  const group = chosen[0].group || newId("g");
  const of = chosen[0].of || chosen[0].name;
  const fresh = back(list.map(([kind, size, at, more]) => newPart(kind, size.map((n) => Math.max(n, 0.2)), at, { name, ...more, group, of })));
  const mine = new Set(chosen.map((p) => p.id));
  // Something under a product lifts it, unless it already hangs high enough.
  const next = parts.map((p) => (mine.has(p.id) || (p.group && p.group === chosen[0].group) ? { ...p, group, of: p.of || of, ...(raise && { at: [p.at[0], p.at[1] + raise, p.at[2]] }) } : p));
  return { parts: [...next, ...fresh], ids: fresh.map((p) => p.id) };
});

/* ── Everything the Change panel can do ───────────────────── */

const small = ["The pieces would be too small. Use fewer, or a smaller gap.", "ستكون الأجزاء صغيرة جداً. قلّل العدد أو الفراغ."];
const uncut = ["This shape cannot be cut this way. Give it another shape first, such as a box.", "لا يمكن تقسيم هذا الشكل بهذه الطريقة. اختر له شكلاً آخر أولاً، مثل الصندوق."];
const noHole = ["The opening must fit inside an upright board.", "يجب أن تكون الفتحة داخل لوح قائم."];
export const tooMany = ["This design has too many parts. Save it and start another.", "عدد القطع كبير جداً. احفظ التصميم وابدأ تصميماً آخر."];
const thingsOf = (parts) => { const all = new Map(); for (const p of parts) { const key = p.group || p.id; if (all.has(key)) all.get(key).push(p); else all.set(key, [p]); } return [...all.values()]; };

/**
 * What can be done with the parts whose ids are in `ids`. `commit(parts, ids, key)` puts the
 * new list in place and chooses `ids`, when given; `fail(text)` says why something did not work.
 * `onOpened(leaf)` hears which door was just made. The names match the props of ModelEdit.jsx.
 */
export const partActions = ({ parts, ids, commit, fail, onOpened, step = 1 }) => {
  const chosen = parts.filter((p) => ids.includes(p.id));
  const free = chosen.filter((p) => !p.locked);
  const seen = parts.filter((p) => !p.hidden);
  const unit = unitOf(free, parts);
  const things = thingsOf(free);
  const own = (key) => key && `${ids.join()} ${key}`;
  const put = (next, chooses, key) => { if (next.length > MOST && next.length > parts.length) fail(tooMany); else commit(next, chooses, key); };
  /** Other parts in the place of the chosen ones, each with the same id. */
  const swap = (next, key) => { const at = new Map(next.map((p) => [p.id, p])); put(parts.map((p) => at.get(p.id) || p), undefined, own(key)); };
  /** New parts in the place of some old ones. */
  const renew = (old, next, key) => {
    const gone = new Set(old.map((p) => p.id));
    const at = Math.max(parts.findIndex((p) => gone.has(p.id)), 0);
    put([...parts.slice(0, at), ...next, ...parts.slice(at).filter((p) => !gone.has(p.id))], next.map((p) => p.id), key);
  };
  const change = (make, key) => swap(free.map(make), key);
  const size = (axis, long, key) => (unit ? renew(unit, resizeUnit(unit, axis, long), key && `unit ${unit[0].unit} ${key}`) : swap(stretch(free, axis, long), key));
  return {
    chosen, free, unit, things, swap, renew,
    onChange: change,
    onStretch: (axis, long) => size(axis, long, `size ${axis}`),
    onSize: (axis, by) => { const [min, max] = boundsOfAll(free); size(axis, Math.max((max[axis] - min[axis]) * by, step)); },
    onGrow: (by) => swap(grow(free, by)),
    onMirror: () => swap(mirror(free)),
    onTurn: (by) => swap(turnAll(free, by)),
    onStyle: (key) => swap(restyle(free, key)),
    onDrop: () => { const y = restOn(free, seen.filter((p) => !ids.includes(p.id))) - boundsOfAll(free)[0][1]; change((p) => ({ ...p, at: [p.at[0], p.at[1] + y, p.at[2]] })); },
    onMerge: () => { const [group, of] = [newId("g"), free.find((p) => p.of)?.of || ["Merged product", "منتج مدمج"]]; change((p) => ({ ...p, group, of })); },
    onSplit: () => put(parts.map((p) => { if (!ids.includes(p.id) || p.locked) return p; const { group, ...rest } = p; return rest; }), []), // eslint-disable-line no-unused-vars
    onJoin: () => renew(free, [joinParts(free)]),
    onOpens: (opens) => {
      const main = free.find((p) => p.opens) || biggest(free);
      const leaf = main.leaf || newId("l");
      put(parts.map((p) => {
        if (ids.includes(p.id)) return { ...p, leaf: opens ? leaf : undefined, opens: opens && p.id === main.id ? opens : undefined };
        return p.leaf === leaf ? { ...p, opens: undefined } : p;
      }));
      if (opens) onOpened?.(leaf);
    },
    onRepeat: ({ way, ...by }) => {
      if (way === "copy") put([...parts, ...repeatParts(free, by)]);
      else if (way === "boards") put([...parts, ...innerBoards(free, by)]);
      else { const next = splitPart(free[0], by); if (next) renew(free, next); else fail(small); }
    },
    onUnit: (values, key) => renew(unit, rebuild(unit, values), key && `unit ${unit[0].unit} ${key}`),
    onMakeUnit: () => renew(free, unitFrom(free)),
    onSpace: () => swap(spaceOut(things)),
    /** Lines products up with each other, or one with all the rest. `past` puts it in front of or behind them. */
    onLine: (key, past) => {
      const rest = seen.filter((p) => !ids.includes(p.id));
      const space = boundsOfAll(things.length > 1 && !past ? free : rest.length ? rest : free);
      if (past && rest.length) {
        const deep = boundsOfAll(free).map((c) => c[2]);
        const by = key === "front" ? space[1][2] + 2 - deep[0] : space[0][2] - 2 - deep[1];
        change((p) => ({ ...p, at: [p.at[0], p.at[1], p.at[2] + by] }));
      } else swap(lineUp(things, space, key));
    },
    onCopy: () => { const [min, max] = boundsOfAll(chosen); const w = max[0] - min[0]; const next = copyParts(chosen, [w + Math.min(Math.max(w * 0.1, 1), 20), 0, 0]); put([...parts, ...next], next.map((p) => p.id)); },
    onStack: () => { const [min, max] = boundsOfAll(chosen); const next = copyParts(chosen, [0, max[1] - min[1], 0]); put([...parts, ...next], next.map((p) => p.id)); },
    /** Cuts what is chosen into equal pieces, or in two at a share of its size. */
    onCut: ({ axis, count = 2, gap = 0, share }) => {
      const pieces = share ? cutAt(free, axis, share) : cutInto(free, axis, count, gap);
      if (!pieces) { fail(uncut); return; }
      // The pieces of a whole product come apart; those of one of its parts stay in it.
      const whole = free[0].group && free.length > 1 && !parts.some((p) => p.group === free[0].group && !ids.includes(p.id));
      renew(free, whole ? pieces.flatMap((one) => { const group = newId("g"); return one.map((p) => ({ ...p, group })); }) : pieces.flat());
    },
    onOpening: (hole) => { const next = openIn(free[0], hole); if (next) renew(free, next); else fail(noHole); },
    onAdd: (key) => { const next = addComponent(parts, key, free); put(next.parts, next.ids); },
    onAlike: () => { const all = [...new Set(free.flatMap((p) => alike(p, parts).map((q) => q.id)))]; put(parts, all); },
  };
};
