// Cabinets, TV units, kitchens and wardrobes. One list of parts describes each
// piece; the flat picture and the 3D model are both made from it, so they match.
//
// Sizes are in centimetres. x runs from the left, y from the top, and z from the
// wall towards the viewer. A part is { k, x, y, w, h, z, d } plus:
//   body    an open box the fronts sit on
//   front   a door or drawer. `opens`: left, right, up, down, drawer or slide
//           `look`: plain, shaker, fluted, glass, mirror
//   block   a solid piece of `color` (worktop, plinth, shelf, back panel)
//   tv, sink, hob, tap, oven   fittings
//   run     parts turned a quarter, along the side wall
//
// `joinery` then gives every front the customer's material, handle type, glass
// and hinges, marks the fronts that stay shut ("What opens"), and takes the
// things on the shelves away when the customer wants the cabinet empty.
//
// A piece with its own rows and columns (`o.grid`, see grid.js) is put together
// cell by cell in `gridded`; the functions before it make the standard layouts.

import { boxes, gridArea, kitchenHeights, usualCount } from "./grid";
import { across, dark, ellipse, fade, frame, grain, light, line, pane, random, rect, round, shape } from "./paint";

const columns = (w, target, min = 1) => Math.max(Math.round(w / target), min);
const block = (color, x, y, w, h, z, d, extra) => ({ k: "block", color, x, y, w, h, z, d, ...extra });

const STUFF = ["#E9E3D6", "#8A1538", "#42566B", "#B9A78E", "#FFFFFF", "#6F7752", "#C8A464"];
/** Folded clothes, boxes and jars standing on a shelf, seen behind glass or an open door. */
const things = (parts, x, floor, w, room, z, d, next) => {
  if (room < 8 || w < 14) return;
  let at = x + 3 + next() * 3;
  while (at < x + w - 10) {
    const [iw, ih] = [6 + next() * 10, Math.min(room - 3, 6 + next() * Math.min(room * 0.7, 22))];
    if (at + iw > x + w - 3) break;
    const color = STUFF[Math.floor(next() * STUFF.length)];
    parts.push(next() < 0.3 ? { k: "vase", color, x: at, y: floor - ih, w: iw, h: ih, z: z + d * 0.25, d: iw, prop: true } : block(color, at, floor - ih, iw, ih, z + d * 0.2, d * 0.55, { prop: true }));
    at += iw + 1.5 + next() * 5;
  }
};

/** A carcass with shelves behind a row of fronts. */
const cupboard = (parts, o, x, y, w, h, z, d, { n, opens, look, shelves = 0, double = true, bare }) => {
  parts.push({ k: "body", color: o.color, x, y, w, h, z, d: d - 2 });
  for (let i = 1; i <= shelves; i++) parts.push(block(light(o.color, 0.12), x + 2, y + (i * h) / (shelves + 1) - 1, w - 4, 2, z + 1, d - 6));
  const next = random(Math.round(x * 13 + y * 7 + w));
  if (!bare) for (let i = 0; i <= shelves; i++) things(parts, x + 2, y + ((i + 1) * h) / (shelves + 1) - (i < shelves ? 1 : 2), w - 4, h / (shelves + 1) - 2, z + 1, d - 6, next);
  const cw = w / n;
  for (let i = 0; i < n; i++)
    parts.push({
      k: "front", color: o.color, look: look || o.fronts, handle: o.handle, x: x + i * cw, y, w: cw, h, z: z + d - 2, d: 2,
      opens: opens || (double && n > 1 ? (i % 2 ? "right" : "left") : "left"), track: i % 2,
    });
};
const drawers = (parts, o, x, y, w, h, z, d, rows) => {
  parts.push({ k: "body", color: o.color, x, y, w, h, z, d: d - 2 });
  for (let i = 0; i < rows; i++)
    parts.push({ k: "front", opens: "drawer", deep: d - 8, color: o.color, look: o.fronts, handle: o.handle, x, y: y + (i * h) / rows, w, h: h / rows, z: z + d - 2, d: 2 });
};
/** Open shelves, with a few things on them. */
const niche = (parts, o, x, y, w, h, z, d, rows, next) => {
  parts.push({ k: "body", color: o.color, x, y, w, h, z, d });
  const rh = h / rows;
  for (let i = 0; i < rows; i++) {
    const floor = y + (i + 1) * rh;
    if (i < rows - 1) parts.push(block(o.color, x + 2, floor - 1, w - 4, 2, z + 1, d - 2));
    let at = x + 5;
    const kind = next();
    const room = rh - 8;
    if (kind < 0.55)
      for (let b = 0; b < 7 && at < x + w - 12; b++) {
        const [bw, bh] = [2.5 + next() * 2, Math.min(room, 18 + next() * 8)];
        parts.push(block(["#8A1538", "#D9BE86", "#42566B", "#E9E3D6", "#6F7752"][Math.floor(next() * 5)], at, floor - 1 - bh, bw, bh, z + d * 0.3, 16, { prop: true }));
        at += bw + 0.3;
      }
    else parts.push({ k: "vase", color: kind < 0.8 ? "#E9E3D6" : "#B08A5B", x: x + w / 2 - 7, y: floor - 1 - Math.min(room, 24), w: 14, h: Math.min(room, 24), z: z + d / 2 - 7, d: 14, prop: true });
  }
};
const screen = (parts, cx, cy, maxW, maxH, z) => {
  const w = Math.min(maxW, (maxH * 16) / 9);
  parts.push({ k: "tv", x: cx - w / 2, y: cy - (w * 9) / 32, w, h: (w * 9) / 16, z, d: 4 });
};

const wardrobe = (w, h, d, o) => {
  const parts = [block(dark(o.color, 0.5), 2, h - 7, w - 4, 7, 2, d - 8)];
  const body = h - 7;
  const sliding = o.style === "sliding";
  const n = columns(w, sliding ? 100 : 50, 2);
  const cw = w / n;
  const open = o.style === "open" ? Math.floor(n / 2) : -1;
  const next = random(5);
  for (let i = 0; i < n; i++) {
    if (i === open) {
      niche(parts, o, i * cw, 0, cw, body, 0, d, 6, next);
      continue;
    }
    parts.push({ k: "body", color: o.color, x: i * cw, y: 0, w: cw, h: body, z: 0, d: d - 4 });
    parts.push(block(light(o.color, 0.12), i * cw + 2, 38, cw - 4, 2, 1, d - 10));
    if (i % 2) for (let s = 1; s < 4; s++) parts.push(block(light(o.color, 0.12), i * cw + 2, 38 + (s * (body - 40)) / 4, cw - 4, 2, 1, d - 10));
    else parts.push(block("#B4B9BE", i * cw + 2, 48, cw - 4, 2.5, d / 2 - 1, 2.5));
    parts.push({
      k: "front", color: o.color, look: sliding && i % 2 ? "mirror" : o.fronts, handle: sliding ? "none" : o.handle, opens: sliding ? "slide" : i % 2 ? "right" : "left",
      track: i % 2, x: i * cw, y: 0, w: cw, h: body, z: d - (sliding && !(i % 2) ? 4 : 2), d: 2, tall: true,
    });
  }
  return parts;
};

const cabinet = (w, h, d, o) => {
  const parts = [];
  const next = random(21);
  const plinth = (p) => parts.push(block(dark(o.color, 0.5), 3, h - p, w - 6, p, 3, d - 10));
  if (o.style === "bookcase") {
    plinth(6);
    const n = columns(w, 60);
    for (let i = 0; i < n; i++) niche(parts, o, (i * w) / n, 0, w / n, h - 6, 0, d, columns(h, 34, 2), next);
  } else if (o.style === "storage") {
    plinth(8);
    const n = columns(w, 50);
    const upper = (h - 8) * 0.62;
    cupboard(parts, o, 0, 0, w, upper, 0, d, { n, shelves: 3 });
    cupboard(parts, o, 0, upper, w, h - 8 - upper, 0, d, { n, shelves: 1 });
  } else if (o.style === "display") {
    plinth(8);
    const n = columns(w, 50);
    const glass = (h - 8) * 0.74;
    cupboard(parts, o, 0, 0, w, glass, 0, d, { n, look: "glass", shelves: 4, bare: true });
    for (let i = 0; i < n; i++)
      for (let s = 1; s < 6; s++) {
        const size = Math.min(12, glass / 8);
        parts.push({ k: "vase", color: ["#E9E3D6", "#B08A5B", "#8A1538"][(i + s) % 3], x: ((i + 0.5) * w) / n - size / 2, y: (s * glass) / 5 - size - (s < 5 ? 1 : 2), w: size, h: size, z: d / 2 - size / 2, d: size, prop: true });
      }
    for (let i = 0; i < n; i++) drawers(parts, o, (i * w) / n, glass, w / n, h - 8 - glass, 0, d, 2);
  } else if (o.style === "shoe") {
    plinth(6);
    parts.push(block(o.color2, -0.5, 0, w + 1, 2.5, 0, d + 0.5));
    const n = columns(w, 80);
    const rows = columns(h - 8.5, 38);
    for (let i = 0; i < n; i++) for (let r = 0; r < rows; r++) cupboard(parts, o, (i * w) / n, 2.5 + (r * (h - 8.5)) / rows, w / n, (h - 8.5) / rows, 0, d, { n: 1, opens: "down", shelves: 1 });
  } else if (o.style === "vanity") {
    // The tap and basin stand above the counter, which is hung on the wall.
    const top = Math.min(26, h * 0.35);
    parts.push(block(o.color2, 0, top, w, 4, 0, d + 1, { stone: true }));
    parts.push({ k: "sink", round: true, x: w / 2 - Math.min(22, w * 0.3), y: top - 11, w: Math.min(44, w * 0.6), h: 11, z: d / 2 - 14, d: 32 });
    parts.push({ k: "tap", x: w / 2 - 1.5, y: top - 25, w: 3, h: 25, z: 4, d: 3 });
    const n = columns(w, 70);
    for (let i = 0; i < n; i++) drawers(parts, o, (i * w) / n, top + 4, w / n, (h - top - 4) * 0.75, 0, d, 2);
  } else {
    for (const x of [4, w - 8]) for (const z of [3, d - 8]) parts.push(block(o.handle === "gold" ? "#B8965A" : "#2A2B2E", x, h - 14, 4, 14, z, 4));
    parts.push(block(o.color2, -1, 0, w + 2, 3, 0, d + 1));
    const n = columns(w, 45, 2);
    const cw = w / n;
    const middle = n >= 3 ? Math.floor(n / 2) : -1;
    for (let i = 0; i < n; i++)
      if (i === middle) drawers(parts, o, i * cw, 3, cw, h - 17, 0, d, 3);
      else cupboard(parts, o, i * cw, 3, cw, h - 17, 0, d, { n: 1, opens: i < middle || (middle < 0 && i % 2 === 0) ? "left" : "right", shelves: 1 });
  }
  return parts;
};

const tvUnit = (w, h, d, o) => {
  const parts = [];
  const n = columns(w, 70, 2);
  if (o.style === "stand") {
    for (const x of [6, w - 10]) for (const z of [3, d - 7]) parts.push(block("#2A2B2E", x, h - 12, 4, 12, z, 4));
    parts.push(block(o.color2, -1, 0, w + 2, 3, 0, d + 1));
    const cw = w / n;
    for (let i = 0; i < n; i++)
      if (n > 2 && i === Math.floor(n / 2)) niche(parts, o, i * cw, 3, cw, h - 15, 0, d, 1, () => 0.9);
      else drawers(parts, o, i * cw, 3, cw, h - 15, 0, d, h > 60 ? 2 : 1);
    return parts;
  }
  const low = Math.min(h * 0.2, 45);
  if (o.style === "floating") {
    parts.push({ k: "panel", color: o.color2, x: 0, y: 0, w, h: h - 8, z: 0, d: 4 });
    screen(parts, w / 2, h * 0.38, w * 0.62, h * 0.5, 4);
    parts.push({ k: "glow", x: 6, y: h - 8, w: w - 12, h: 2, z: 5, d: d - 12 });
    for (let i = 0; i < n; i++) drawers(parts, o, (i * w) / n, h - 8 - low, w / n, low, 4, d - 4, 1);
    return parts;
  }
  // Full wall: towers either side, drawers below, a bridge above.
  const tower = Math.min(w * 0.18, 60);
  const bridge = Math.min(h * 0.16, 40);
  const mid = w - 2 * tower;
  const next = random(33);
  parts.push({ k: "panel", color: o.color2, x: tower, y: bridge, w: mid, h: h - bridge - low, z: 0, d: 4 });
  screen(parts, w / 2, bridge + (h - bridge - low) / 2, mid * 0.8, (h - bridge - low) * 0.8, 4);
  parts.push({ k: "glow", x: tower + 2, y: bridge, w: mid - 4, h: 1.5, z: 6, d: d * 0.4 });
  cupboard(parts, o, tower, 0, mid, bridge, 0, d * 0.8, { n: columns(mid, 70), opens: "up" });
  const m = columns(mid, 80, 2);
  for (let i = 0; i < m; i++) drawers(parts, o, tower + (i * mid) / m, h - low, mid / m, low, 0, d, 1);
  for (const [x, opens] of [[0, "left"], [w - tower, "right"]]) {
    niche(parts, o, x, 0, tower, h * 0.55, 0, d * 0.8, 3, next);
    cupboard(parts, o, x, h * 0.55, tower, h * 0.45, 0, d, { n: 1, opens, shelves: 1 });
  }
  return parts;
};

/** Base units with a worktop. `fixtures` puts the sink and hob in. */
const baseRun = (o, w, d, top, height, fixtures) => {
  const parts = [];
  const body = height - 14;
  parts.push(block(dark(o.color, 0.55), 0, top + height - 10, w, 10, 2, d - 9));
  parts.push(block(o.color2, 0, top, w, 4, 0, d + 2, { stone: true }));
  const n = columns(w, 60);
  const cw = w / n;
  const [sink, hob] = fixtures ? [Math.floor(n * 0.3), n > 2 ? Math.floor(n * 0.75) : -1] : [-1, -1];
  for (let i = 0; i < n; i++) {
    const x = i * cw;
    if (i === hob) {
      parts.push({ k: "oven", x, y: top + 4, w: cw, h: body, z: 0, d });
      parts.push({ k: "hob", x: x + cw * 0.08, y: top - 0.6, w: cw * 0.84, h: 0.6, z: d * 0.12, d: d * 0.76 });
    } else if (i % 2 && i !== sink) drawers(parts, o, x, top + 4, cw, body, 0, d, 3);
    else cupboard(parts, o, x, top + 4, cw, body, 0, d, { n: cw > 55 ? 2 : 1, shelves: 1 });
    if (i === sink) {
      parts.push({ k: "sink", x: x + cw * 0.12, y: top - 0.4, w: cw * 0.76, h: 0.8, z: d * 0.22, d: d * 0.55 });
      parts.push({ k: "tap", x: x + cw / 2 - 1.5, y: top - 30, w: 3, h: 30, z: d * 0.1, d: 3 });
    }
  }
  return { parts, hob: hob < 0 ? null : [hob * cw, cw] };
};

const kitchen = (w, h, depth, o) => {
  const corner = o.style === "corner";
  const d = corner ? 60 : depth;
  const parts = [];
  const { base, upper: upperH } = kitchenHeights(h);
  const tall = o.style === "tall" ? Math.min(w * 0.3, 120) : 0;
  const run = w - tall;
  parts.push(block(light(o.color2, 0.45), tall, upperH, run, h - base - upperH, 0, 1.5, { stone: true }));
  if (tall) {
    const n = columns(tall, 60);
    for (let i = 0; i < n; i++) {
      const [x, cw] = [(i * tall) / n, tall / n];
      parts.push(block(dark(o.color, 0.55), x, h - 10, cw, 10, 2, d - 9));
      if (i === n - 1 && n > 1) {
        cupboard(parts, o, x, 0, cw, h * 0.36, 0, d, { n: 1, shelves: 2 });
        parts.push({ k: "oven", x, y: h * 0.36, w: cw, h: 60, z: 0, d });
        drawers(parts, o, x, h * 0.36 + 60, cw, h * 0.64 - 70, 0, d, 2);
      } else cupboard(parts, o, x, 0, cw, h - 10, 0, d, { n: 1, shelves: 5 });
    }
  }
  const main = baseRun(o, run, d, h - base, base, true);
  parts.push(...main.parts.map((p) => ({ ...p, x: p.x + tall })));
  // Wall units, leaving room for the hood.
  const ud = 35;
  const side = corner ? ud : 0;
  const [hx, hw] = main.hob || [run, 0];
  for (const [x, uw] of [[0, hx], [hx + hw, run - hx - hw - side]])
    if (uw > 20) cupboard(parts, o, tall + x, 0, uw, upperH, 0, ud, { n: columns(uw, 45), shelves: 1 });
  if (hw) {
    parts.push(block("#B4B9BE", tall + hx, upperH - 8, hw, 8, 0, 48, { metal: true }));
    parts.push(block("#C3C7CB", tall + hx + hw * 0.32, 0, hw * 0.36, upperH - 8, 0, 28, { metal: true }));
  }
  parts.push({ k: "glow", x: tall + 4, y: upperH, w: hx - 8, h: 0.8, z: 6, d: 3 });
  beyondTheWall(parts, w, h, d, depth, o);
  return parts;
};

/** The side run of an L-shaped kitchen, or the island. */
const beyondTheWall = (parts, w, h, d, depth, o) => {
  const { base, upper: upperH } = kitchenHeights(h);
  const ud = 35;
  if (o.style === "corner") {
    const long = Math.max(depth - d, 40);
    const along = baseRun(o, long, d, h - base, base, false).parts;
    cupboard(along, o, 0, 0, long + d - ud, upperH, 0, ud, { n: columns(long, 45), shelves: 1 });
    // The wall units start nearer the corner than the base units do.
    const from = along.findIndex((p) => p.k === "body" && p.y === 0);
    along.forEach((p, i) => { if (i >= from) p.x -= d - ud; });
    parts.push(block(light(o.color2, 0.45), w - 1.5, upperH, 1.5, h - base - upperH, 0, depth, { stone: true }));
    parts.push({ k: "run", x: w, z: d, parts: along, y: 0, w: 0, h: 0, d: 0 });
  }
  if (o.style === "island") {
    const iw = Math.min(w * 0.6, 240);
    const x = (w - iw) / 2;
    const z = d + 110;
    const top = h - base;
    parts.push(block(dark(o.color, 0.55), x + 6, h - 10, iw - 12, 10, z + 6, 70));
    parts.push({ k: "panel", color: o.color, x: x + 4, y: top + 4, w: iw - 8, h: base - 14, z: z + 4, d: 60, solid: true });
    parts.push(block(o.color2, x, top, iw, 4, z, 95, { stone: true }));
    for (let i = 0; i < 3; i++) parts.push({ k: "stool", x: x + iw * (0.2 + i * 0.3) - 18, y: h - 66, w: 36, h: 66, z: z + 78, d: 36, color: "#2A2B2E" });
  }
};

/* ── Rows and columns chosen by the customer ──────────────── */

const CLOTHES = ["#8A1538", "#42566B", "#E9E3D6", "#2E2D31", "#B9A78E", "#6F7752"];

/** Fills one cell with a door, drawers, shelves and so on. */
const fillCell = (parts, o, q, z, d, next) => {
  const { x, y, w, h, type } = q;
  const p = { ...o, color: q.color || o.color };
  const n = q.n ?? usualCount(type, w, h);
  const first = parts.length;
  const doors = {
    left: { n: 1, opens: "left" }, right: { n: 1, opens: "right" }, doors: { n: 2 }, flap: { n: 1, opens: "up" }, tilt: { n: 1, opens: "down" },
    glass: { n: w > 70 ? 2 : 1, look: "glass" }, mirror: { n: w > 90 ? 2 : 1, look: "mirror" },
  }[type];
  if (doors) cupboard(parts, p, x, y, w, h, z, d, { ...doors, shelves: type === "tilt" ? 1 : n });
  else if (type === "drawers") drawers(parts, p, x, y, w, h, z, d, Math.max(n, 1));
  else if (type === "shelves") niche(parts, p, x, y, w, h, z, d, Math.max(n, 1), next);
  else if (type === "slide") {
    const m = Math.max(n, 2);
    parts.push({ k: "body", color: p.color, x, y, w, h, z, d: d - 4 });
    for (let i = 1; i < 4; i++) parts.push(block(light(p.color, 0.12), x + 2, y + (i * h) / 4, w - 4, 2, z + 1, d - 10));
    for (let i = 0; i < m; i++)
      parts.push({
        k: "front", color: p.color, look: i % 2 ? "mirror" : p.fronts, handle: "none", opens: "slide", track: i % 2, way: i + 1 < m ? 1 : -1,
        x: x + (i * w) / m, y, w: w / m, h, z: z + d - (i % 2 ? 2 : 4), d: 2,
      });
  } else if (type === "rail") {
    parts.push({ k: "body", color: p.color, x, y, w, h, z, d });
    parts.push(block("#B4B9BE", x + 2, y + 7, w - 4, 2.5, z + d / 2 - 1, 2.5));
    for (let at = x + 8; at < x + w - 12; at += 6 + next() * 4)
      parts.push(block(CLOTHES[Math.floor(next() * 6)], at, y + 11, 3.5, Math.max(Math.min(h - 18, 60 + next() * 40), 4), z + d * 0.15, d * 0.7, { prop: true }));
  } else if (type === "panel" || type === "tv") {
    parts.push({ k: "panel", color: q.color || o.color2, x, y, w, h, z, d: 4 });
    if (type === "tv") screen(parts, x + w / 2, y + h / 2, w * 0.86, h * 0.86, z + 4);
  } else if (type === "splash") {
    const top = Math.max(h - 4, 0);
    parts.push(block(q.color || light(o.color2, 0.45), x, y, w, top, 0, 1.5, { stone: true }));
    parts.push(block(o.color2, x, y + top, w, 4, 0, d + 2, { stone: true }));
    parts.push({ k: "glow", x: x + 4, y, w: w - 8, h: 0.8, z: 6, d: 3 });
  } else if (type === "sink") {
    cupboard(parts, p, x, y, w, h, z, d, { n: w > 55 ? 2 : 1 });
    parts.push({ k: "sink", x: x + w * 0.12, y: y - 4.4, w: w * 0.76, h: 0.8, z: d * 0.22, d: d * 0.55 });
    parts.push({ k: "tap", x: x + w / 2 - 1.5, y: y - 34, w: 3, h: 30, z: d * 0.1, d: 3 });
  } else if (type === "hob") {
    parts.push({ k: "oven", x, y, w, h, z, d });
    parts.push({ k: "hob", x: x + w * 0.08, y: y - 4.6, w: w * 0.84, h: 0.6, z: d * 0.12, d: d * 0.76 });
  } else if (type === "hood") {
    parts.push(block("#B4B9BE", x, y + h - 8, w, 8, 0, 48, { metal: true }));
    parts.push(block("#C3C7CB", x + w * 0.32, y, w * 0.36, Math.max(h - 8, 1), 0, 28, { metal: true }));
  } else if (type === "tower") {
    const [above, below] = [h * 0.38, h * 0.62 - 60];
    if (below < 15) parts.push({ k: "oven", x, y, w, h, z, d });
    else {
      cupboard(parts, p, x, y, w, above, z, d, { n: 1, shelves: 2 });
      parts.push({ k: "oven", x, y: y + above, w, h: 60, z, d });
      drawers(parts, p, x, y + above + 60, w, below, z, d, 2);
    }
  }
  if (h > 150) for (const part of parts.slice(first)) if (part.k === "front") part.tall = true;
};

const gridded = (name, w, h, d, o) => {
  const parts = [];
  const { style } = o;
  const area = gridArea(name, style, w, h);
  const bottom = area[1] + area[3];
  const cells = boxes(o.grid, area);
  const next = random(21);
  const legs = (tall, color) => {
    for (const x of [4, w - 8]) for (const z of [3, d - 8]) parts.push(block(color, x, h - tall, 4, tall, z, 4));
    parts.push(block(o.color2, -1, 0, w + 2, 3, 0, d + 1));
  };
  // What the cells stand on, hang from or carry.
  let plinth = name !== "tv";
  if (name === "tv" && style === "stand") legs(12, "#2A2B2E");
  else if (name === "tv" && style === "floating") parts.push({ k: "glow", x: 6, y: bottom, w: w - 12, h: 2, z: 5, d: d - 12 });
  else if (name === "cabinet" && style === "shoe") parts.push(block(o.color2, -0.5, 0, w + 1, 2.5, 0, d + 0.5));
  else if (name === "cabinet" && style === "sideboard") {
    plinth = false;
    legs(14, o.handle === "gold" ? "#B8965A" : "#2A2B2E");
  } else if (name === "cabinet" && style === "vanity") {
    plinth = false;
    const top = area[1] - 4;
    parts.push(block(o.color2, 0, top, w, 4, 0, d + 1, { stone: true }));
    parts.push({ k: "sink", round: true, x: w / 2 - Math.min(22, w * 0.3), y: top - 11, w: Math.min(44, w * 0.6), h: 11, z: d / 2 - 14, d: 32 });
    parts.push({ k: "tap", x: w / 2 - 1.5, y: top - 25, w: 3, h: 25, z: 4, d: 3 });
  }
  const deep = name === "kitchen" && style === "corner" ? 60 : d;
  for (const q of cells) {
    // Units above a worktop are shallower than those below it.
    const overWorktop = name === "kitchen" && cells.some((s) => s.type === "splash" && s.r >= q.r + q.rs && s.c < q.c + q.cs && q.c < s.c + s.cs);
    fillCell(parts, o, q, 0, overWorktop ? 35 : deep, next);
    if (plinth && q.type !== "space" && q.r + q.rs === o.grid.rows.length) parts.push(block(dark(o.color, 0.55), q.x, bottom, q.w, h - bottom, 2, deep - 9));
  }
  if (name === "kitchen") beyondTheWall(parts, w, h, deep, d, o);
  return parts;
};

/** Which fronts stay shut when the customer opens the piece. */
const staysShut = (opening, opens) => (opening === "doors" ? opens === "drawer" : opening === "drawers" ? opens !== "drawer" : false);

/**
 * Every part of a piece. `o` holds style, color, color2, fronts, handle, grid and
 * the fittings: material, grip, glass, hinge, inside and opening.
 */
export const joinery = (name, w, h, d, o) => {
  const parts = o.grid ? gridded(name, w, h, d, o) : { wardrobe, cabinet, tv: tvUnit, kitchen }[name](w, h, d, o);
  const { material = "melamine", grip = "bar", glass = "clear", hinge = "soft", inside = "filled", opening = "all" } = o;
  return parts
    .filter((p) => inside !== "empty" || !(p.prop || p.k === "vase"))
    .map((p) => {
      if (p.k === "front") return { ...p, material, grip, glass, hinge, stays: staysShut(opening, p.opens) };
      return p.k === "body" || (p.k === "block" && !p.prop && !p.stone && !p.metal) ? { ...p, material } : p;
    });
};

export const handleColors = { gold: "#C8A464", black: "#232427", steel: "#B4B9BE" };

/** Where a front's handle goes: [x, y, w, h], or null. `grip` is the handle type. */
export const handleOf = ({ x, y, w, h, opens, handle, tall, grip = "bar" }) => {
  if (!handleColors[handle] || opens === "slide" || grip === "push") return null;
  const upright = opens === "left" || opens === "right";
  const side = opens === "left" ? x + w - 5 : x + 3.6;
  if (grip === "knob") {
    const k = 3;
    if (upright) return [side - 0.8, tall ? y + h * 0.45 : y + (h - k) / 2, k, k];
    return [x + (w - k) / 2, opens === "up" ? y + h - 5.5 : y + Math.min(h * 0.22, 7) - 0.8, k, k];
  }
  if (grip === "edge") {
    // An aluminium pull along the edge the front is opened from.
    if (upright) return [opens === "left" ? x + w - 1.6 : x + 0.2, y + 0.4, 1.4, h - 0.8];
    return [x + 0.4, opens === "up" ? y + h - 1.6 : y + 0.2, w - 0.8, 1.4];
  }
  if (upright) {
    const long = grip === "long" ? h * 0.72 : Math.min(h * 0.3, 32);
    return [side, grip === "long" ? y + (h - long) / 2 : tall ? y + h * 0.42 : y + (h - long) / 2, 1.4, long];
  }
  const long = grip === "long" ? w * 0.8 : Math.min(w * 0.4, 34);
  return [x + (w - long) / 2, opens === "up" ? y + h - 5 : y + Math.min(h * 0.22, 7), long, 1.4];
};

/** How each glass looks in the flat picture: a tint over what is behind it. */
export const glassTones = { clear: "rgba(25,24,28,.12)", frosted: "rgba(236,240,242,.72)", tinted: "rgba(28,30,34,.58)", bronze: "rgba(122,82,42,.46)", fluted: "rgba(236,240,242,.5)" };

/* ── The flat picture ─────────────────────────────────────── */

const ALUMINIUM = "#B9BEC3";
const paintGlass = (c, p) => {
  const { x, y, w, h } = p;
  rect(c, glassTones[p.glass] || glassTones.clear, x, y, w, h);
  if (p.glass === "fluted") for (let i = x + 1; i < x + w - 1; i += 1.6) rect(c, "rgba(255,255,255,.35)", i, y, 0.5, h);
};
const paintFront = (c, p, next) => {
  const { x, y, w, h, color, look, material } = p;
  rect(c, dark(color, 0.55), x, y, w, h);
  const [fx, fy, fw, fh] = [x + 0.25, y + 0.25, w - 0.5, h - 0.5];
  if (look === "glass") {
    paintGlass(c, p);
    return;
  }
  rect(c, across(c, x, x + w, light(color, 0.1), color, dark(color, 0.06)), fx, fy, fw, fh);
  if (look === "mirror") {
    rect(c, "#C9D5DA", x + 3, y + 3, w - 6, h - 6);
    pane(c, x + 3, y + 3, w - 6, h - 6, 0.6);
    return;
  }
  // Painted MDF is smooth; melamine and plywood show their grain.
  if (material !== "mdf" && material !== "aluminium") grain(c, fx, fy, fw, fh, color, next, true);
  else rect(c, fade("#FFFFFF", 0.06), fx, fy, fw, fh * 0.35);
  if (material === "plywood") frame(c, light("#D9BE86", 0.2), x, y, w, h, 0.7);
  if (look === "shaker") {
    const t = Math.min(w, h) * 0.14;
    rect(c, dark(color, 0.1), x + t, y + t, w - 2 * t, h - 2 * t);
    line(c, dark(color, 0.38), 0.6, [x + t, y + h - t], [x + t, y + t], [x + w - t, y + t]);
    line(c, light(color, 0.35), 0.5, [x + t, y + h - t], [x + w - t, y + h - t], [x + w - t, y + t]);
  }
  if (look === "fluted") for (let i = fx; i < fx + fw - 0.5; i += 2.6) rect(c, across(c, i, i + 2.2, light(color, 0.2), color, dark(color, 0.35)), i, fy, Math.min(2.2, fx + fw - i), fh);
};

/** Small round hinge cups on the side a door turns on. */
const hinges = (c, { x, y, w, h, opens }) => {
  const at = opens === "left" ? x + 2.4 : x + w - 2.4;
  for (const t of h > 120 ? [0.1, 0.5, 0.9] : [0.14, 0.86]) ellipse(c, "#9BA1A7", at, y + h * t, 1.3, 1.3);
};

/** The same front standing open, so the inside shows. */
const paintOpen = (c, p, next) => {
  const { x, y, w, h, color, opens } = p;
  if (opens === "left" || opens === "right") hinges(c, p);
  if (opens === "slide") {
    if (p.track) paintFront(c, p, next);
    return;
  }
  if (opens === "drawer") {
    const back = Math.min(h * 0.34, 12);
    rect(c, dark(color, 0.62), x + 1, y, w - 2, back);
    rect(c, light(color, 0.25), x + 3, y + back * 0.35, w - 6, back * 0.65);
    paintFront(c, { ...p, y: y + back }, next);
    const at = handleOf({ ...p, y: y + back });
    if (at) round(c, handleColors[p.handle], ...at, 0.7);
    return;
  }
  const upright = opens === "left" || opens === "right";
  // A wide-opening hinge swings the door further round, so less of it shows.
  const thin = (upright ? w : h) * (upright && p.hinge === "wide" ? 0.12 : 0.24);
  const grow = (upright ? h : w) * 0.02;
  const edge = {
    left: [[x, y], [x + thin, y - grow], [x + thin, y + h + grow], [x, y + h]],
    right: [[x + w, y], [x + w - thin, y - grow], [x + w - thin, y + h + grow], [x + w, y + h]],
    up: [[x, y], [x + w, y], [x + w + grow, y + thin], [x - grow, y + thin]],
    down: [[x, y + h], [x + w, y + h], [x + w + grow, y + h - thin], [x - grow, y + h - thin]],
  }[opens];
  shape(c, p.look === "glass" ? "rgba(190,215,225,.45)" : p.material === "aluminium" ? ALUMINIUM : across(c, x, x + w, light(color, 0.16), dark(color, 0.1)), edge);
  line(c, dark(color, 0.35), 0.7, ...edge, edge[0]);
};

export const drawJoinery = (name) => (c, w, h, o) => {
  const next = random(5);
  const deep = o.depth || 60;
  const paint = (p) => {
    const { x, y, w: pw, h: ph, color } = p;
    if (p.k === "body") {
      rect(c, dark(color, 0.12), x, y, pw, ph);
      rect(c, dark(color, 0.45), x + 2, y + 2, pw - 4, ph - 4);
    } else if (p.k === "block") {
      rect(c, p.prop || p.metal || ph > 6 ? across(c, x, x + pw, light(color, 0.15), color, dark(color, 0.15)) : color, x, y, pw, ph);
      if (!p.prop) rect(c, fade("#000000", 0.2), x, y + ph - Math.min(ph * 0.2, 0.6), pw, Math.min(ph * 0.2, 0.6));
    } else if (p.k === "panel") {
      rect(c, across(c, x, x + pw, light(color, 0.06), color, dark(color, 0.08)), x, y, pw, ph);
      for (let i = x; !p.solid && i < x + pw - 1; i += 6) rect(c, fade(dark(color, 0.6), 0.45), i, y, 1.4, ph);
    } else if (p.k === "front" && o.opened && !p.stays) paintOpen(c, p, next);
    else if (p.k === "front") {
      paintFront(c, p, next);
      if (p.look === "glass") {
        pane(c, x, y, pw, ph, 0.18);
        frame(c, p.material === "aluminium" ? ALUMINIUM : color, x, y, pw, ph, p.material === "aluminium" ? 2 : 3);
      } else if (p.material === "aluminium") frame(c, ALUMINIUM, x, y, pw, ph, 1.6);
      const at = handleOf(p);
      if (at) round(c, handleColors[p.handle], ...at, 0.7);
    } else if (p.k === "tv") {
      rect(c, "#0E0F12", x, y, pw, ph);
      const g = c.createLinearGradient(x, y, x + pw, y + ph);
      g.addColorStop(0, "#39465A");
      g.addColorStop(0.5, "#171B23");
      g.addColorStop(1, "#262D3A");
      rect(c, g, x + 1, y + 1, pw - 2, ph - 2.4);
    } else if (p.k === "glow") {
      const g = c.createLinearGradient(0, y, 0, y + 16);
      g.addColorStop(0, "rgba(255,226,165,.75)");
      g.addColorStop(1, "rgba(255,226,165,0)");
      rect(c, g, x, y, pw, 16);
    } else if (p.k === "vase") {
      ellipse(c, across(c, x, x + pw, light(color, 0.3), color, dark(color, 0.35)), x + pw / 2, y + ph * 0.6, pw / 2, ph * 0.4);
      rect(c, color, x + pw * 0.36, y, pw * 0.28, ph * 0.35);
    } else if (p.k === "sink" && p.round) round(c, across(c, x, x + pw, "#DADCDE", "#FFFFFF", "#CFD2D5"), x, y, pw, ph, [1, 1, ph * 0.8, ph * 0.8]);
    else if (p.k === "tap") {
      c.lineCap = "round";
      line(c, "#9BA1A7", 2.2, [x + 1.5, y + ph], [x + 1.5, y + 2], [x + 1.5, y + 1]);
    } else if (p.k === "oven") {
      rect(c, "#2B2D32", x + 0.4, y, pw - 0.8, ph);
      const eh = Math.min(ph, 60);
      rect(c, "#8E949B", x + 0.8, y + 0.6, pw - 1.6, eh * 0.16);
      for (const t of [0.2, 0.35, 0.65, 0.8]) ellipse(c, "#24262A", x + pw * t, y + eh * 0.085, 1.6, 1.6);
      rect(c, "#111216", x + 3, y + eh * 0.26, pw - 6, eh * 0.62);
      pane(c, x + 3, y + eh * 0.26, pw - 6, eh * 0.62, 0.08);
      round(c, "#C9CDD1", x + pw * 0.14, y + eh * 0.2, pw * 0.72, 1.6, 0.8);
    } else if (p.k === "hob") rect(c, "#15161A", x, y - 0.6, pw, 1.2);
    else if (p.k === "stool") {
      for (const lx of [x + 5, x + pw - 7]) rect(c, color, lx, y + 4, 2, ph - 4);
      round(c, dark("#8A5A3A", 0.1), x, y, pw, 5, 2.5);
    } else if (p.k === "run") {
      // Seen end-on: the last unit's side panel and the worktop's edge.
      const ends = p.parts.filter((q) => q.k === "body" || q.stone);
      for (const q of ends) {
        const qd = q.d + (q.k === "body" ? 2 : 0);
        rect(c, across(c, x - qd, x, light(q.color, 0.06), q.color, dark(q.color, 0.1)), x - qd, q.y, qd, q.h);
      }
    }
  };
  // Nearest parts last. A front is painted after the body it belongs to.
  joinery(name, w, h, deep, o)
    .map((p, i) => [p, p.k === "run" ? 1e4 : p.z + (p.k === "body" ? 0 : p.d), i])
    .sort((a, b) => a[1] - b[1] || a[2] - b[2])
    .forEach(([p]) => paint(p));
};
