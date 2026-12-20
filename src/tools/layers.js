// Layers of a design. Every layer except a cut-out is a flat picture fitted to
// four corners (`quad`, as fractions of the photo: top left, top right, bottom
// right, bottom left). The order of the list is the order on screen: the last
// layer is at the front.

import { products } from "./products";
import { FONT } from "./paint";
import { clearBackground, imageCanvas, isPlainLook, tune } from "./picture";
import { drawFlat, fullSize, groundShadow, isValidQuad, startQuad, warp } from "./render";

export const fonts = {
  site: { label: ["Modern", "حديث"], css: FONT },
  serif: { label: ["Classic", "كلاسيكي"], css: 'Georgia, "Times New Roman", serif' },
  hand: { label: ["Handwriting", "خط اليد"], css: '"Segoe Script", "Bradley Hand", cursive' },
  block: { label: ["Bold block", "عريض"], css: 'Impact, "Arial Black", sans-serif' },
};

let last = 0;
export const newId = () => `layer-${++last}`;
export const centre = (quad) => quad.reduce((s, [x, y]) => [s[0] + x / 4, s[1] + y / 4], [0, 0]);

/** A box `share` of the photo's width across, in the middle. */
const boxQuad = (ratio, base, share, [cx, cy] = [0.5, 0.45]) => {
  let w = share;
  let h = (w * base.width) / ratio / base.height;
  if (h > 0.7) [w, h] = [(w * 0.7) / h, 0.7];
  return [[cx - w / 2, cy - h / 2], [cx + w / 2, cy - h / 2], [cx + w / 2, cy + h / 2], [cx - w / 2, cy + h / 2]];
};

const common = { opacity: 1, flip: false, hidden: false, locked: false };

/** A product with its own starting size, depth and colour for a style. */
export const styleDefaults = (name, style) => {
  const p = products[name];
  return { size: p.styleSize?.[style] || p.size, depth: p.styleDepth?.[style] ?? p.depth, color: p.styleColor?.[style] || p.colors[0][0] };
};
export const productLayer = (name, style, base) => {
  const p = products[name];
  const s = p.styles.some(([key]) => key === style) ? style : p.styles[0][0];
  const start = styleDefaults(name, s);
  return {
    ...common, id: newId(), type: "product", name, style: s, ...start, color2: p.second?.colors[0][0],
    ...Object.fromEntries((p.choices || []).map(({ key, options }) => [key, options[0][0]])),
    text: "", art: null, qty: 1, light: p.kind === "surface" ? 0.8 : 0,
    quad: startQuad(p, ...start.size, base.width, base.height, s), free: p.kind === "surface",
  };
};
export const textLayer = (text, base) =>
  editText({ ...common, id: newId(), type: "text", text, font: "site", bold: true, color: "#FFFFFF", back: "#8A1538", free: false, quad: null }, {}, base);
export const imageLayer = (image, base, share = 0.35) => ({
  ...common, id: newId(), type: "image", image, free: false, quad: boxQuad(image.width / image.height, base, share),
});
/** The photo itself as a layer that can be moved, filling the whole picture. */
export const photoLayer = (image) => ({ ...imageLayer(image, image), quad: wholeQuad });
export const wholeQuad = [[0, 0], [1, 0], [1, 1], [0, 1]];
export const shapeLayer = (kind, base) => ({
  ...common, id: newId(), type: "shape", kind, color: "#C8A464", opacity: 0.9, free: false, quad: boxQuad(kind === "line" ? 14 : kind === "arrow" ? 3 : 1.4, base, 0.25),
});
/** A piece of the photo itself. strokes: { mode: "outline" | "add" | "erase", size, points }. */
export const cutoutLayer = () => ({ ...common, id: newId(), type: "cutout", strokes: [] });

/* ── Flat pictures ────────────────────────────────────────── */

const textCanvas = ({ text, font, bold, color, back }) => {
  const canvas = document.createElement("canvas");
  const c = canvas.getContext("2d", { willReadFrequently: true });
  const lines = (text.trim() || " ").split("\n");
  const css = `${bold ? 700 : 400} 100px ${fonts[font].css}`;
  c.font = css;
  const pad = back ? 46 : 12;
  canvas.width = Math.ceil(Math.max(...lines.map((l) => c.measureText(l).width), 40)) + pad * 2;
  canvas.height = lines.length * 128 + pad;
  if (back) {
    c.fillStyle = back;
    c.beginPath();
    c.roundRect(0, 0, canvas.width, canvas.height, 18);
    c.fill();
  }
  c.font = css;
  c.fillStyle = color;
  c.textAlign = "center";
  c.textBaseline = "middle";
  lines.forEach((l, i) => c.fillText(l, canvas.width / 2, pad / 2 + 128 * (i + 0.5)));
  return canvas;
};
/** Changes a text layer, keeping its letter height, place and angle. */
export const editText = (layer, changes, base) => {
  const next = { ...layer, ...changes };
  const aspect = base.width / base.height;
  const rows = (l) => l.text.trim().split("\n").length;
  const flat = textCanvas(next);
  let [row, angle, [cx, cy]] = [0.085, 0, [0.5, 0.2]];
  if (layer.quad) {
    const [a, , , d] = layer.quad;
    row = Math.hypot((d[0] - a[0]) * aspect, d[1] - a[1]) / rows(layer);
    angle = angleOf(layer.quad, aspect);
    [cx, cy] = centre(layer.quad);
  }
  const h = row * rows(next);
  const w = (h * flat.width) / flat.height / aspect;
  return { ...next, quad: rotateQuad([[cx - w / 2, cy - h / 2], [cx + w / 2, cy - h / 2], [cx + w / 2, cy + h / 2], [cx - w / 2, cy + h / 2]], angle, aspect) };
};

const shapeCanvas = ({ kind, color }) => {
  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = kind === "line" ? [840, 60] : kind === "arrow" ? [840, 280] : [840, 600];
  const c = canvas.getContext("2d", { willReadFrequently: true });
  const [w, h] = [canvas.width, canvas.height];
  c.fillStyle = color;
  c.beginPath();
  if (kind === "circle") c.ellipse(w / 2, h / 2, w / 2 - 2, h / 2 - 2, 0, 0, Math.PI * 2);
  else if (kind === "arrow") [[0, h * 0.36], [w * 0.68, h * 0.36], [w * 0.68, 4], [w - 4, h / 2], [w * 0.68, h - 4], [w * 0.68, h * 0.64], [0, h * 0.64]].forEach(([x, y]) => c.lineTo(x, y));
  else c.roundRect(0, 0, w, h, kind === "line" ? 30 : 16);
  c.fill();
  return canvas;
};

// Fields that place a product or describe the order, but do not change how it looks.
const placing = new Set(["id", "type", "title", "quad", "free", "opacity", "flip", "hidden", "locked", "light", "look", "shadow", "qty"]);
/** What a layer's flat picture depends on. It is redrawn only when one changes. */
export const flatKey = (l) => {
  if (l.type === "product") return Object.entries(l).flatMap(([key, value]) => (placing.has(key) || value === undefined ? [] : [key, ...(key === "size" ? value : [value])]));
  if (l.type === "text") return [l.text, l.font, l.bold, l.color, l.back];
  if (l.type === "shape") return [l.kind, l.color];
  return [l.image, l.crop, l.mask, l.clear];
};
const pixels = (canvas) => canvas.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, canvas.width, canvas.height);
const makeFlat = (l) => {
  if (l.type === "product") return pixels(drawFlat(products[l.name], ...l.size, l));
  if (l.type === "text") return pixels(textCanvas(l));
  if (l.type === "shape") return pixels(shapeCanvas(l));
  const flat = pixels(imageCanvas(l));
  if (l.clear) clearBackground(flat, l.clear);
  return flat;
};

/** The painted area of a cut-out, as a canvas the size of the photo. */
const maskCanvas = (strokes, base) => {
  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = [base.width, base.height];
  const c = canvas.getContext("2d", { willReadFrequently: true });
  c.lineCap = c.lineJoin = "round";
  for (const { mode, size, points } of strokes) {
    c.globalCompositeOperation = mode === "erase" ? "destination-out" : "source-over";
    c.beginPath();
    points.forEach(([x, y]) => c.lineTo(x * base.width, y * base.height));
    if (mode === "outline") c.fill();
    else {
      if (points.length === 1) c.lineTo(points[0][0] * base.width + 0.1, points[0][1] * base.height);
      c.lineWidth = size * base.width;
      c.stroke();
    }
  }
  return canvas;
};

export const same = (a, b) => a && a.length === b.length && a.every((v, i) => v === b[i]);
const orderQuad = ({ quad, flip }) => (flip ? [quad[1], quad[0], quad[3], quad[2]] : quad);

/**
 * Draws the design on a canvas the size of the photo. `cache` (a Map) keeps each
 * layer's picture, so moving one layer does not redraw the rest.
 * draft:   rougher edges, for while something is being dragged.
 * cutting: fades everything but the cut-outs, so the photo behind can be traced.
 */
export function paintDesign(c, base, layers, cache, { draft, fontsReady, cutting } = {}) {
  c.drawImage(base, 0, 0);
  for (const id of cache.keys()) if (id !== "photo" && !layers.some((l) => l.id === id)) cache.delete(id);
  if (cache.get("photo")?.base !== base) cache.set("photo", { base, data: pixels(base) });
  for (const layer of layers) {
    if (layer.hidden) continue;
    const entry = cache.get(layer.id) || {};
    cache.set(layer.id, entry);
    if (layer.type === "cutout") {
      if (!same(entry.key, [layer.strokes, base])) {
        const mask = maskCanvas(layer.strokes, base);
        const m = mask.getContext("2d");
        m.globalCompositeOperation = "source-in";
        m.drawImage(base, 0, 0);
        Object.assign(entry, { key: [layer.strokes, base], picture: { canvas: mask, x: 0, y: 0 } });
      }
    } else {
      const key = [...flatKey(layer), fontsReady];
      if (!same(entry.flatKey, key)) Object.assign(entry, { flatKey: key, plain: makeFlat(layer), flat: null });
      if (!entry.flat || entry.look !== layer.look) Object.assign(entry, { look: layer.look, flat: isPlainLook(layer.look) ? entry.plain : tune(entry.plain, layer.look), key: null });
      const placed = [layer.quad, layer.flip, layer.light, base];
      if (!same(entry.key, placed) || (entry.draft && !draft)) {
        const quad = orderQuad(layer).map(([x, y]) => [x * base.width, y * base.height]);
        const picture = warp(entry.flat, quad, base.width, base.height, { light: layer.light, photo: cache.get("photo").data, fine: !draft });
        Object.assign(entry, { key: placed, draft, picture });
      }
      if (layer.type === "product" && products[layer.name].ground)
        groundShadow(c, layer.quad.map(([x, y]) => [x * base.width, y * base.height]), layer.opacity * (cutting ? 0.3 : 1));
    }
    if (!entry.picture || (cutting && layer.type === "cutout")) continue;
    c.save();
    c.globalAlpha = layer.opacity * (cutting ? 0.3 : 1);
    if (layer.shadow) {
      c.shadowColor = `rgba(15,10,5,${0.75 * layer.shadow})`;
      c.shadowBlur = base.width * 0.018;
      c.shadowOffsetX = base.width * 0.004;
      c.shadowOffsetY = base.width * 0.008;
    }
    c.drawImage(entry.picture.canvas, entry.picture.x, entry.picture.y);
    c.restore();
  }
  if (!cutting) return;
  c.fillStyle = "rgba(255,255,255,.45)";
  c.fillRect(0, 0, base.width, base.height);
  for (const l of layers) if (l.type === "cutout" && !l.hidden) c.drawImage(cache.get(l.id).picture.canvas, 0, 0);
}

/* ── Moving and resizing. Points are fractions of the photo. ─ */

const insideQuad = (quad, [px, py]) => {
  let side = 0;
  return quad.every(([x, y], i) => {
    const [nx, ny] = quad[(i + 1) % 4];
    const turn = Math.sign((nx - x) * (py - y) - (ny - y) * (px - x));
    if (!turn || turn === side) return true;
    if (side) return false;
    side = turn;
    return true;
  });
};
export const touches = (layer, point, cache, base) => {
  if (layer.hidden) return false;
  if (layer.type !== "cutout") return insideQuad(layer.quad, point);
  const picture = cache.get(layer.id)?.picture;
  if (!picture || point.some((n) => n < 0 || n >= 1)) return false;
  return picture.canvas.getContext("2d", { willReadFrequently: true }).getImageData(Math.floor(point[0] * base.width), Math.floor(point[1] * base.height), 1, 1).data[3] > 60;
};

const usable = (quad) => {
  const [x, y] = centre(quad);
  return isValidQuad(quad) && x > 0 && x < 1 && y > 0 && y < 1;
};
/** The corners for another picture in the same place: as wide as before, in its own proportions. */
export const refitQuad = (quad, was, will) => {
  const k = will.height / will.width / (was.height / was.width) / 2;
  const mid = (i, j) => [(quad[i][0] + quad[j][0]) / 2, (quad[i][1] + quad[j][1]) / 2];
  const move = ([mx, my], i, j) => [mx + (quad[i][0] - quad[j][0]) * k, my + (quad[i][1] - quad[j][1]) * k];
  const [left, right] = [mid(0, 3), mid(1, 2)];
  return [move(left, 0, 3), move(right, 1, 2), move(right, 2, 1), move(left, 3, 0)];
};
/** Moves a layer against a side of the picture, or to its middle. */
export const alignQuad = (quad, where) => {
  const [xs, ys] = [0, 1].map((k) => quad.map((p) => p[k]));
  const [l, r, t, b] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const [dx, dy] = { left: [-l, 0], centre: [0.5 - (l + r) / 2, 0], right: [1 - r, 0], top: [0, -t], middle: [0, 0.5 - (t + b) / 2], bottom: [0, 1 - b] }[where];
  return quad.map(([x, y]) => [x + dx, y + dy]);
};
/** Moves a layer. Its middle snaps to the middle of the photo when close. */
export const moveQuad = (quad, dx, dy, snap) => {
  const [cx, cy] = centre(quad);
  if (snap && Math.abs(cx + dx - 0.5) < 0.012) dx = 0.5 - cx;
  if (snap && Math.abs(cy + dy - 0.5) < 0.012) dy = 0.5 - cy;
  const next = quad.map(([x, y]) => [x + dx, y + dy]);
  return usable(next) ? next : quad;
};
export const moveCorner = (quad, i, dx, dy) => {
  const next = quad.map((p, j) => (i === j ? [p[0] + dx, p[1] + dy] : p));
  return usable(next) ? next : quad;
};
/** Grows or shrinks from the opposite corner. */
export const scaleQuad = (quad, i, dx, dy, aspect) => {
  const [a, p] = [quad[(i + 2) % 4], quad[i]];
  const [vx, vy] = [(p[0] - a[0]) * aspect, p[1] - a[1]];
  const s = 1 + (dx * aspect * vx + dy * vy) / (vx * vx + vy * vy);
  const next = quad.map(([x, y]) => [a[0] + (x - a[0]) * s, a[1] + (y - a[1]) * s]);
  return s > 0.05 && usable(next) ? next : quad;
};
/** Stretches one side (0 top, 1 right, 2 bottom, 3 left). Returns [quad, ratio]. */
export const stretchQuad = (quad, side, dx, dy, aspect) => {
  const mid = (i) => [(quad[i][0] + quad[(i + 1) % 4][0]) / 2, (quad[i][1] + quad[(i + 1) % 4][1]) / 2];
  const [from, to] = [mid((side + 2) % 4), mid(side)];
  const [vx, vy] = [(to[0] - from[0]) * aspect, to[1] - from[1]];
  const ratio = 1 + (dx * aspect * vx + dy * vy) / (vx * vx + vy * vy);
  const moved = [side, (side + 1) % 4];
  const [mx, my] = [((ratio - 1) * vx) / aspect, (ratio - 1) * vy];
  const next = quad.map(([x, y], i) => (moved.includes(i) ? [x + mx, y + my] : [x, y]));
  return ratio > 0.05 && usable(next) ? [next, ratio] : [quad, 1];
};
export const rotateQuad = (quad, angle, aspect) => {
  const [cx, cy] = centre(quad);
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  return quad.map(([x, y]) => {
    const [dx, dy] = [(x - cx) * aspect, y - cy];
    return [cx + (dx * cos - dy * sin) / aspect, cy + dx * sin + dy * cos];
  });
};
export const angleOf = (quad, aspect) => {
  const [a, b] = quad;
  return Math.atan2(b[1] - a[1], (b[0] - a[0]) * aspect);
};
/** Keeps a design when the photo behind it changes. Cut-outs belong to the old photo. */
export const onNewPhoto = (layers, from, to) =>
  layers.filter((l) => l.type !== "cutout").map((l) => {
    if (from.width === to.width && from.height === to.height) return l;
    if (l.type === "product") return { ...l, quad: startQuad(products[l.name], ...fullSize(l), to.width, to.height, l.style) };
    const cy = centre(l.quad)[1];
    const k = (from.height / from.width) * (to.width / to.height);
    return { ...l, quad: l.quad.map(([x, y]) => [x, cy + (y - cy) * k]) };
  });

/** A layer's name for the list. */
export const layerName = (l) => {
  if (l.title) return [l.title, l.title];
  return kindName(l);
};
/** What a layer is, whatever the customer called it. */
export const kindName = (l) => {
  if (l.type === "product") return products[l.name].styles.find(([key]) => key === l.style)[1];
  if (l.type === "text") return [l.text, l.text];
  if (l.type === "image") return ["Picture", "صورة"];
  if (l.type === "shape") return ["Shape", "شكل"];
  return ["Piece of the photo", "جزء من الصورة"];
};
