// A product the customer makes on the Drawing Notepad. It is kept as plain words and numbers
// (name, style, size in cm, colours, grid, outline) and drawn by the product designer's own painter.

import { isGrid } from "./grid";
import { styleDefaults } from "./layers";
import { products } from "./products";
import { drawFlat } from "./render";

/** What can be made here, the most asked for first. */
export const makeTypes = ["kitchen", "wardrobe", "cabinet", "tv", "desk", "door", "glass", "gate", "railing", "sofa", "bed", "curtain", "shade", "stairs", "lights", "booth", "print"];
export const fronts = [["", ["Straight", "مستقيم"]], ["arch", ["Arched top", "أعلى مقوس"]], ["slope", ["Sloping top", "أعلى مائل"]], ["round", ["Round", "دائري"]]];
export const forms = [["", ["Straight", "مستقيم"]], ["l", ["L shape", "حرف L"]], ["u", ["U shape", "حرف U"]], ["half", ["Half circle", "نصف دائرة"]], ["round", ["Round", "دائري"]]];

export const newMake = (name, style) => {
  const p = products[name], key = p.styles.some(([k]) => k === style) ? style : p.styles[0][0];
  return {
    name, style: key, ...styleDefaults(name, key), ...(p.second && { color2: p.second.colors[0][0] }),
    ...Object.fromEntries((p.choices || []).map((c) => [c.key, c.options[0][0]])), text: "", qty: 1, front: "", form: "", side: 150,
  };
};
const hex = (v) => /^#[0-9a-f]{6}$/i.test(v);
const cm = (v, least = 1) => Number.isFinite(v) && v >= least && v <= 5000;
/** A product from an opened file, with everything unknown left out. Null when it is not one. */
export const cleanMake = (q) => {
  const p = q && Object.hasOwn(products, q.name) && products[q.name];
  if (!p || !makeTypes.includes(q.name) || !p.styles.some(([k]) => k === q.style)) return null;
  const out = newMake(q.name, q.style);
  if (Array.isArray(q.size) && q.size.length === 2 && q.size.every((v) => cm(v))) out.size = [...q.size];
  if (cm(q.depth)) out.depth = q.depth;
  if (cm(q.side)) out.side = q.side;
  if (hex(q.color)) out.color = q.color;
  if (out.color2 && hex(q.color2)) out.color2 = q.color2;
  for (const c of p.choices || []) if (c.options.some(([k]) => k === q[c.key])) out[c.key] = q[c.key];
  if (typeof q.text === "string") out.text = q.text.slice(0, 80);
  if (fronts.some(([k]) => k === q.front)) out.front = q.front;
  if (forms.some(([k]) => k === q.form)) out.form = q.form;
  if (p.grid && isGrid(q.grid, p.grid.map(([k]) => k))) out.grid = q.grid;
  return out;
};

const outline = (c, kind, w, h) => {
  c.beginPath();
  if (kind === "round") c.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
  else if (kind === "slope") [[0, h * 0.3], [w, 0], [w, h], [0, h]].forEach(([x, y]) => c.lineTo(x, y));
  else {
    const top = Math.min(w / 2, h * 0.5);
    c.moveTo(0, h);
    c.lineTo(0, top);
    c.ellipse(w / 2, top, w / 2, top, 0, Math.PI, 0);
    c.lineTo(w, h);
  }
  c.closePath();
};
const made = new Map();
/** The product as a picture, drawn once for each look. */
export const pictureOf = (make) => {
  const key = JSON.stringify(make);
  if (made.has(key)) return made.get(key);
  const flat = drawFlat(products[make.name], ...make.size, { ...make, art: null }, 1000);
  let canvas = flat;
  if (make.front) {
    canvas = document.createElement("canvas");
    [canvas.width, canvas.height] = [flat.width, flat.height];
    const c = canvas.getContext("2d");
    c.save();
    outline(c, make.front, flat.width, flat.height);
    c.clip();
    c.drawImage(flat, 0, 0);
    c.lineWidth = 16;
    c.strokeStyle = "rgba(45,35,25,.75)";
    c.stroke();
    c.restore();
  }
  const url = canvas.toDataURL("image/png");
  if (made.size > 60) made.delete(made.keys().next().value);
  made.set(key, url);
  return url;
};

/** The view from above of a product: its size in metres and the outline of its top. */
export const planFrom = (make) => {
  const [w, d, side] = [make.size[0] / 100, Math.max(make.depth || 10, 5) / 100, make.side / 100];
  const h = { l: Math.max(side, d), u: Math.max(side, d), half: w / 2, round: w }[make.form] || d;
  return { w, h, deep: Math.min(d, w / 2), form: make.form, fill: make.color2 || make.color };
};
