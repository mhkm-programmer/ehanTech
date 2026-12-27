// Keeps a design in a file, to carry on later or on another device. Opened files
// are checked: anything missing, damaged or unknown falls back to a usual value.

import { countsOf, products } from "./products";
import { fonts, newId, productLayer, shapeLayer, wholeQuad } from "./layers";
import { lookParts, masks } from "./picture";
import { isGrid } from "./grid";
import { isValidQuad } from "./render";

const KIND = "ehan-tech-design";
const number = (n, min, max, usual) => (Number.isFinite(n) ? Math.min(Math.max(n, min), max) : usual);
const colour = (c, usual) => (/^#[0-9a-f]{6}$/i.test(c) ? c : usual);
const words = (text, most, usual = "") => (typeof text === "string" ? text.slice(0, most) : usual);
const maybe = (value, make) => (value === undefined || value === null ? undefined : make(value));

export function packDesign({ scene, photo, original, plain, look, sketch, layers }) {
  const picture = (canvas, type) => canvas && canvas.toDataURL(type, 0.88);
  return JSON.stringify({
    kind: KIND, version: 1, scene, plain, look, sketch, photo: picture(photo, "image/jpeg"), original: picture(original, "image/jpeg"),
    layers: layers.map((l) => ({ ...l, model: undefined, art: picture(l.art, "image/png"), image: picture(l.image, "image/png") })),
  });
}

const openPicture = async (url) => {
  if (typeof url !== "string" || !/^data:image\/(png|jpeg);base64,/.test(url)) return null;
  const img = new Image();
  img.src = url;
  await img.decode();
  const canvas = document.createElement("canvas");
  const k = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
  [canvas.width, canvas.height] = [Math.max(Math.round(img.naturalWidth * k), 2), Math.max(Math.round(img.naturalHeight * k), 2)];
  canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas;
};
const openLook = (look) => maybe(look, (l) => Object.fromEntries(lookParts.map(([key]) => [key, number(l[key], -1, 1, 0)])));
const isPoint = (p) => Array.isArray(p) && p.length === 2 && p.every((n) => Number.isFinite(n) && Math.abs(n) < 20);
const openQuad = (quad, usual) => (Array.isArray(quad) && quad.length === 4 && quad.every(isPoint) && isValidQuad(quad) ? quad : usual);

const openLayer = async (l, base) => {
  const shared = {
    id: newId(), title: maybe(l.title, (text) => words(text, 40)), opacity: number(l.opacity, 0.1, 1, 1), flip: Boolean(l.flip), hidden: Boolean(l.hidden), locked: Boolean(l.locked),
    look: openLook(l.look), shadow: maybe(l.shadow, (n) => number(n, 0, 1, 0)),
  };
  if (l.type === "product" && Object.hasOwn(products, l.name)) {
    const p = products[l.name];
    const start = productLayer(l.name, l.style, base);
    const whole = (n, min, max) => maybe(n, (v) => Math.round(number(v, min, max, min)));
    return {
      ...start, ...shared, free: Boolean(l.free), quad: openQuad(l.quad, start.quad), light: number(l.light, 0, 1, start.light),
      size: [0, 1].map((i) => number(l.size?.[i], 0.5, 5000, start.size[i])), depth: start.depth && number(l.depth, 0.5, 5000, start.depth),
      color: colour(l.color, start.color), color2: start.color2 && colour(l.color2, start.color2), text: words(l.text, 40), art: await openPicture(l.art), opened: Boolean(l.opened),
      place: Array.isArray(l.place) && l.place.length === 3 && l.place.every(Number.isFinite) ? [number(l.place[0], -1, 1, 0), number(l.place[1], -1, 1, 0), number(l.place[2], 0.2, 3, 1)] : undefined,
      qty: whole(l.qty ?? 1, 1, 5000), across: whole(l.across, 1, 12), up: whole(l.up, 1, 8), gap: maybe(l.gap, (n) => number(n, 0, 500, 0)),
      ...Object.fromEntries((p.choices || []).map(({ key, options }) => [key, options.some(([k]) => k === l[key]) ? l[key] : start[key]])),
      ...Object.fromEntries(countsOf(l.name, start.style).map(({ key, min, max }) => [key, whole(l[key], min, max)])),
      grid: p.grid && isGrid(l.grid, p.grid.map(([key]) => key)) ? l.grid : undefined,
    };
  }
  if (l.type === "text")
    return { ...shared, type: "text", text: words(l.text, 160), font: Object.hasOwn(fonts, l.font) ? l.font : "site", bold: Boolean(l.bold), color: colour(l.color, "#FFFFFF"), back: maybe(l.back, (c) => colour(c, "#8A1538")) || null, free: Boolean(l.free), quad: openQuad(l.quad, [[0.3, 0.15], [0.7, 0.15], [0.7, 0.25], [0.3, 0.25]]) };
  if (l.type === "shape" && ["box", "circle", "line", "arrow"].includes(l.kind)) {
    const start = shapeLayer(l.kind, base);
    return { ...start, ...shared, color: colour(l.color, start.color), free: Boolean(l.free), quad: openQuad(l.quad, start.quad) };
  }
  if (l.type === "image") {
    const image = await openPicture(l.image);
    const crop = Array.isArray(l.crop) && l.crop.length === 4 && l.crop.every((n) => n >= 0 && n <= 0.9) && l.crop[0] + l.crop[2] < 0.95 && l.crop[1] + l.crop[3] < 0.95 ? l.crop : undefined;
    return image && { ...shared, type: "image", image, crop, mask: masks.some(([key]) => key === l.mask) ? l.mask : undefined, clear: maybe(l.clear, (n) => number(n, 0.05, 1, 0.2)), free: Boolean(l.free), quad: openQuad(l.quad, wholeQuad) };
  }
  if (l.type === "cutout" && Array.isArray(l.strokes)) {
    const strokes = l.strokes.filter((s) => ["outline", "add", "erase"].includes(s?.mode) && Array.isArray(s.points) && s.points.length && s.points.every(isPoint));
    return strokes.length ? { ...shared, type: "cutout", strokes: strokes.map(({ mode, size, points }) => ({ mode, size: number(size, 0.005, 0.2, 0.035), points })) } : null;
  }
  return null;
};

/** The design in a file. `sceneOf(name)` gives a sample picture. Throws when it is not a design. */
export async function openDesign(file, sceneOf) {
  const saved = JSON.parse(await file.text());
  if (saved?.kind !== KIND || !Array.isArray(saved.layers)) throw new Error("Not a design file");
  const scene = ["room", "window", "ceiling", "yard", "gate", "hall", "studio"].includes(saved.scene) ? saved.scene : "room";
  const photo = await openPicture(saved.photo);
  const original = (photo && (await openPicture(saved.original))) || undefined;
  const base = photo || sceneOf(scene);
  const layers = [];
  for (const l of saved.layers.slice(0, 100)) {
    const layer = l && (await openLayer(l, base));
    if (layer) layers.push(layer);
  }
  return { scene, photo, original, plain: Boolean(photo && saved.plain), look: openLook(saved.look), sketch: Boolean(saved.sketch), layers };
}
