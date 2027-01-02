// The live preview of a personalised shop item: the product drawn in the chosen
// colour with the customer's logo or photo and name on it. Drawn on a 400 × 400
// canvas, at twice that many pixels, so the customer can save it and send it with the
// order. Their own texts and pictures (designLayers.js) are laid over the product.

import { drawLayer } from "./designLayers";
import { printShapes } from "./printPreview";
import { realPictures, realShapes } from "./realShapes";

const SIZE = 400;

const isLight = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return (n >> 16) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 > 150;
};

const roundRect = (c, x, y, w, h, r) => {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
};

/** The logo or photo, fitted inside [x, y, w, h], with the name under it. */
const art = (c, { image, text, colour }, x, y, w, h, fill) => {
  const ink = isLight(colour) ? "#1F1D24" : "#FFFFFF";
  const words = text?.trim();
  const room = words ? h * 0.74 : h;
  if (image) {
    c.save();
    roundRect(c, x, y, w, room, 6);
    c.clip();
    const k = fill ? Math.max(w / image.width, room / image.height) : Math.min(w / image.width, room / image.height);
    const [iw, ih] = [image.width * k, image.height * k];
    c.drawImage(image, x + (w - iw) / 2, y + (room - ih) / 2, iw, ih);
    c.restore();
  }
  if (words) {
    let px = Math.min(h * (image ? 0.18 : 0.3), 46);
    c.font = `700 ${px}px "Readex Pro", system-ui, sans-serif`;
    while (c.measureText(words).width > w && px > 10) {
      px -= 1;
      c.font = `700 ${px}px "Readex Pro", system-ui, sans-serif`;
    }
    c.fillStyle = ink;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(words, x + w / 2, image ? y + room + (h - room) / 2 : y + h / 2);
  }
};

const shapes = {
  card: (c, o) => {
    c.fillStyle = "rgba(0,0,0,.18)";
    roundRect(c, 58, 128, 300, 175, 10);
    c.fill();
    c.fillStyle = o.colour;
    roundRect(c, 50, 120, 300, 175, 10);
    c.fill();
    art(c, o, 75, 140, 250, 135);
  },
  paper: (c, o) => {
    c.fillStyle = "rgba(0,0,0,.15)";
    c.fillRect(102, 32, 212, 300);
    c.fillStyle = "#FFFFFF";
    c.fillRect(94, 24, 212, 300);
    c.fillStyle = o.colour;
    c.fillRect(94, 24, 212, 60);
    art(c, { ...o, colour: "#FFFFFF" }, 114, 100, 172, 200);
  },
  // Repairs, typing and parts have no product to print on: the preview is the job slip.
  slip: (c, o) => {
    const font = (px, weight) => { c.font = `${weight} ${px}px "Readex Pro", system-ui, sans-serif`; };
    const cut = (words, width) => {
      let out = String(words).replace(/\s+/g, " ");
      if (c.measureText(out).width <= width) return out;
      while (out && c.measureText(`${out}…`).width > width) out = out.slice(0, -1);
      return `${out}…`;
    };
    c.fillStyle = "rgba(0,0,0,.12)";
    roundRect(c, 46, 26, 316, 346, 10);
    c.fill();
    c.fillStyle = "#FFFFFF";
    roundRect(c, 40, 20, 320, 346, 10);
    c.fill();
    c.fillStyle = "#8A1538";
    roundRect(c, 40, 20, 320, 58, [10, 10, 0, 0]);
    c.fill();
    c.textBaseline = "middle";
    c.textAlign = "center";
    c.fillStyle = "#FFFFFF";
    font(21, 700);
    c.fillText(cut(o.title || "", 290), 200, 50);
    const list = (o.images || []).slice(0, 3);
    if (list.length) {
      const w = (288 - (list.length - 1) * 8) / list.length;
      list.forEach((image, i) => art(c, { image, colour: "#FFFFFF" }, 56 + i * (w + 8), 92, w, 132, true));
    }
    const top = list.length ? 250 : 112;
    const step = list.length ? 27 : 36;
    (o.rows || []).slice(0, list.length ? 4 : 7).forEach(([label, value], i) => {
      const y = top + i * step;
      font(15, 500);
      c.fillStyle = "#6B7280";
      const side = cut(label, 130);
      const rtl = document.documentElement.dir === "rtl";
      c.textAlign = rtl ? "right" : "left";
      c.fillText(side, rtl ? 344 : 56, y);
      font(15, 700);
      c.fillStyle = "#1F1D24";
      c.textAlign = rtl ? "left" : "right";
      c.fillText(cut(value, 150), rtl ? 56 : 344, y);
    });
  },
  box: (c, o) => {
    c.fillStyle = o.colour;
    roundRect(c, 90, 90, 220, 220, 36);
    c.fill();
    art(c, o, 115, 115, 170, 170);
  },
};

/** A product as a studio picture: the colour and the design take its light and its shadows. */
const drawReal = (c, name, o, colour) => {
  const [photo, mask] = realPictures(name);
  const { art: place, turn, over, ink } = realShapes[name];
  const sheet = () => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = SIZE * 2;
    const p = canvas.getContext("2d");
    p.scale(2, 2);
    return [canvas, p];
  };
  /** The design made in the studio, or the name and logo, in its place; then the parts laid out by hand. */
  const design = (p) => {
    const [x, y, w, h] = place;
    p.save();
    if (turn) { p.translate(x + w / 2, y + h / 2); p.rotate((turn * Math.PI) / 180); p.translate(-x - w / 2, -y - h / 2); }
    if (o.print) {
      const k = Math.min(w / o.print.width, h / o.print.height);
      p.drawImage(o.print, x + (w - o.print.width * k) / 2, y + (h - o.print.height * k) / 2, o.print.width * k, o.print.height * k);
    } else if (!o.plain) {
      const list = name === "frame" ? o.images || [] : [];
      if (list.length > 1) {
        const high = o.text?.trim() ? h * 0.8 : h;
        const rows = Math.ceil(list.length / 2);
        list.forEach((image, i) => { const alone = i === list.length - 1 && list.length % 2; art(p, { image, colour: "#FFFFFF" }, x + (i % 2) * (w / 2), y + Math.floor(i / 2) * (high / rows), (alone ? w : w / 2) - 4, high / rows - 4, true); });
        if (o.text?.trim()) art(p, { text: o.text, colour: "#FFFFFF" }, x, y + h * 0.82, w, h * 0.18);
      } else art(p, { ...o, colour: ink ? (ink === "#FFFFFF" ? "#000000" : "#FFFFFF") : colour }, x, y, w, h, ["frame", "case", "cushion", "magnet"].includes(name));
    }
    p.restore();
    for (const layer of o.layers || []) drawLayer(p, layer);
  };
  const [body, p] = sheet();
  p.drawImage(mask, 0, 0, SIZE, SIZE);
  p.globalCompositeOperation = "source-in";
  p.fillStyle = colour;
  p.fillRect(0, 0, SIZE, SIZE);
  if (!over) { p.globalCompositeOperation = "source-atop"; design(p); }
  p.globalCompositeOperation = "multiply";
  p.drawImage(photo, 0, 0, SIZE, SIZE);
  p.globalCompositeOperation = "destination-in";
  p.drawImage(mask, 0, 0, SIZE, SIZE);
  p.globalCompositeOperation = "screen";
  p.drawImage(mask, 0, 0, SIZE, SIZE);
  c.drawImage(photo, 0, 0, SIZE, SIZE);
  c.drawImage(body, 0, 0, SIZE, SIZE);
  if (over) {
    const [top, q] = sheet();
    design(q);
    c.globalCompositeOperation = over;
    c.drawImage(top, 0, 0, SIZE, SIZE);
    c.globalCompositeOperation = "source-over";
  }
};

Object.assign(shapes, printShapes);
/** Shapes that print words, so the form also asks for a second line. */
export const wordy = new Set(Object.keys(printShapes));

/** Printed products without their sample wording: one flat face, [x, y, w, h, corner]. */
const faces = {
  stamp: [40, 40, 320, 320, 4], billbook: [70, 25, 260, 340, 2], businesscard: [30, 105, 340, 193, 4], letterhead: [82, 18, 236, 334, 0], envelope: [25, 105, 350, 180, 2],
  idcard: [92, 40, 216, 320, 14], invitation: [80, 25, 240, 340, 2], sticker: [60, 60, 280, 280, 12], rollup: [122, 14, 156, 350, 0], signboard: [15, 130, 370, 125, 4],
  certificate: [22, 65, 356, 252, 2], flyer: [82, 18, 236, 334, 0], notebook: [95, 25, 220, 325, 12], calendar: [82, 25, 236, 334, 4], paper: [82, 18, 236, 334, 0],
  slip: [25, 25, 350, 340, 6],
};
/** Products whose face takes the chosen colour; the others are white paper. */
const coloured = new Set(["sticker", "signboard", "notebook", "rollup", "billbook"]);

/** True when text on the product should be white. */
export const darkFace = (shape, colour, plain) => realShapes[shape]?.ink ? realShapes[shape].ink === "#FFFFFF" : !isLight(faces[shape] && !(plain && coloured.has(shape)) ? "#FFFFFF" : colour);

/**
 * Draws `shape` on the canvas. o = { colour, text, line2, image, images, choices, title,
 * rows, layers, plain, print, picture }. `plain` leaves out the sample design, for the
 * customer's own; `print` is a finished design to put on it; `picture` a photo of the product
 * for something that is not printed on.
 */
export function drawItem(canvas, shape, o) {
  canvas.width = canvas.height = SIZE * 2;
  const c = canvas.getContext("2d");
  c.scale(2, 2);
  const back = c.createLinearGradient(0, 0, 0, SIZE);
  back.addColorStop(0, "#F4F4F2");
  back.addColorStop(1, "#E4E5E7");
  c.fillStyle = back;
  c.fillRect(0, 0, SIZE, SIZE);
  const colour = /^#[0-9a-f]{6}$/i.test(o.colour) ? o.colour : "#2E2D31";
  if (shape === "picture") { if (o.picture) c.drawImage(o.picture, 0, 0, SIZE, SIZE); return; }
  if (realShapes[shape]) {
    // Until the pictures are here the ground stays empty: whoever draws calls again after loadReal.
    if (realPictures(shape)) drawReal(c, shape, o, colour);
    return;
  }
  c.fillStyle = "rgba(0,0,0,.08)";
  c.beginPath();
  c.ellipse(200, 372, 150, 14, 0, 0, Math.PI * 2);
  c.fill();
  // The product is drawn apart, so the customer's parts are cut to its shape.
  const product = document.createElement("canvas");
  product.width = product.height = SIZE * 2;
  const p = product.getContext("2d");
  p.scale(2, 2);
  if (o.plain && faces[shape]) {
    p.fillStyle = coloured.has(shape) ? colour : "#FFFFFF";
    roundRect(p, ...faces[shape]);
    p.fill();
    if (shape === "sticker" && /Round/.test(o.choices?.shape || "Round")) {
      p.clearRect(0, 0, SIZE, SIZE);
      p.beginPath();
      p.arc(200, 200, 150, 0, Math.PI * 2);
      p.fill();
    }
    c.shadowColor = "rgba(0,0,0,.22)";
    c.shadowBlur = 20;
    c.shadowOffsetY = 8;
  } else (shapes[shape] || shapes.box)(p, { choices: {}, ...o, ...(o.plain && { text: "", line2: "", image: null, images: [] }), colour });
  p.globalCompositeOperation = "source-atop";
  for (const layer of o.layers || []) drawLayer(p, layer);
  c.drawImage(product, 0, 0, SIZE, SIZE);
}

export const previewColours = [
  ["#1F1D24", ["Black", "أسود"]],
  ["#FFFFFF", ["White", "أبيض"]],
  ["#8A1538", ["Maroon", "عنابي"]],
  ["#1F2A44", ["Navy", "كحلي"]],
  ["#C8A464", ["Gold", "ذهبي"]],
  ["#B4B9BE", ["Silver", "فضي"]],
  ["#6B3F2A", ["Brown", "بني"]],
  ["#2F5D50", ["Green", "أخضر"]],
  ["#E7A9B8", ["Pink", "وردي"]],
  ["#C8102E", ["Red", "أحمر"]],
  ["#2F6FB5", ["Blue", "أزرق"]],
  ["#F2C230", ["Yellow", "أصفر"]],
  ["#F28C28", ["Orange", "برتقالي"]],
  ["#8A8D92", ["Grey", "رمادي"]],
  ["#EDE3CF", ["Beige", "بيج"]],
];
