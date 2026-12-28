// The customer's own texts, pictures, shapes and codes on a product, each placed freely.
// Places and sizes are in the 400 × 400 units of the product drawing (shopPreview.js).
//
// A layer: { id, type, x, y, size, turn, fade, ... } with x, y its middle.
//   text     text, colour, font, bold, back (a colour behind it, or "")
//   picture  image, ratio (height / width), mask: none | round | circle; qr: the code's text
//   shape    shape, colour, ratio, hollow
//   arc      text, colour, font, bold, letter (height of the letters), low (along the bottom): words round a circle `size` wide
// `role` says which of the customer's details a layer shows (printTemplates.js), `side` "left" or
// "right" that a text keeps that edge when its words change, `slot` that a picture keeps its shape.

export const fonts = [
  ["plain", ["Modern", "عصري"], '"Readex Pro", system-ui, sans-serif'],
  ["serif", ["Classic", "كلاسيكي"], 'Georgia, "Times New Roman", "Traditional Arabic", serif'],
  ["script", ["Handwriting", "خط اليد"], '"Segoe Script", "Brush Script MT", "Snell Roundhand", cursive'],
  ["poster", ["Poster", "عريض"], 'Impact, "Arial Narrow Bold", "Arial Black", sans-serif'],
  ["typed", ["Typewriter", "آلة كاتبة"], '"Courier New", Courier, monospace'],
];
export const shapeKinds = [
  ["box", ["Rectangle", "مستطيل"]], ["round", ["Rounded box", "مربع بزوايا دائرية"]], ["circle", ["Circle", "دائرة"]], ["line", ["Line", "خط"]],
  ["star", ["Star", "نجمة"]], ["heart", ["Heart", "قلب"]], ["badge", ["Badge", "شارة"]], ["arrow", ["Arrow", "سهم"]],
];
export const stickers = ["⭐", "❤️", "🎉", "🎂", "💍", "🌹", "👑", "⚽", "🐪", "🕌", "🌙", "🇶🇦", "📞", "📍", "✉️", "🌐", "✅", "🔥", "☕", "🚗"];

let made = 0;
export const newLayer = (type, more) => ({ type, x: 200, y: 200, size: 60, turn: 0, fade: 1, ...more, id: `${Date.now()}-${(made += 1)}` });

let ruler = null;
const measure = () => (ruler ||= document.createElement("canvas").getContext("2d"));
const fontOf = (l) => `${l.bold ? 700 : 400} ${l.size}px ${fonts.find(([k]) => k === l.font)?.[2] || fonts[0][2]}`;
const linesOf = (l) => (l.text || " ").split("\n");

/** Width and height of a layer before it is turned. */
export const extent = (l) => {
  if (l.type === "arc") return [l.size, l.size];
  if (l.type !== "text") return [l.size, l.size * l.ratio];
  const c = measure();
  c.font = fontOf(l);
  const pad = l.back ? l.size * 0.5 : l.size * 0.1;
  return [Math.max(...linesOf(l).map((line) => c.measureText(line).width), l.size * 0.4) + pad, linesOf(l).length * l.size * 1.25 + (l.back ? l.size * 0.2 : 0)];
};

/** A text layer with other words; one that is lined up at a side stays there. `sx` as in `spread`. */
export const retext = (l, text, sx = 1) => {
  const next = { ...l, text };
  if (l.type !== "text" || !l.side) return next;
  const by = (extent(next)[0] - extent(l)[0]) / 2;
  return { ...next, x: l.x + (l.side === "left" ? by : -by) / sx };
};
/** A picture cut to a shape: `ratio` is height over width. */
export const covered = (image, ratio) => {
  const [w, h] = [image.width, image.height];
  const [cw, ch] = h / w > ratio ? [w, w * ratio] : [h / ratio, h];
  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = [Math.max(Math.round(cw), 1), Math.max(Math.round(ch), 1)];
  canvas.getContext("2d").drawImage(image, (w - cw) / 2, (h - ch) / 2, cw, ch, 0, 0, canvas.width, canvas.height);
  return canvas;
};

/**
 * The units of a picture `aspect` wide for each one high: its shorter side is 400. Places
 * are kept as if both sides were 400, so a design moves along to a picture of another shape.
 */
export const spread = (aspect = 1) => [Math.max(1, aspect), Math.max(1, 1 / aspect)];
/** Draws the layers over a finished picture of any shape. */
export const drawLayers = (c, layers, w, h) => {
  const [sx, sy] = spread(w / h);
  const k = Math.min(w, h) / 400;
  c.save();
  c.scale(k, k);
  for (const l of layers) drawLayer(c, { ...l, x: l.x * sx, y: l.y * sy });
  c.restore();
};
/** A picture as a layer, `share` of the shorter side long. `i` shifts it a little from the ones before. */
export const pictureLayer = (image, i = 0, share = 0.42) => {
  const long = 400 * share;
  // Each goes to another side of the middle, so what was there before can still be seen.
  const [sx, sy] = [[1, 1], [-1, 1], [1, -1], [-1, -1], [0, 0]][i % 5];
  const out = Math.min(80, 190 - long / 2) - Math.floor(i / 5) * 8;
  return newLayer("picture", { image, ratio: image.height / image.width, size: Math.min(long, (long * image.width) / image.height), mask: "none", x: 200 + sx * out, y: 200 + sy * out });
};

/** The topmost layer at a point, or null. A little room is allowed round small ones. */
export const layerAt = (layers, x, y) => {
  for (let i = layers.length - 1; i >= 0; i--) {
    const l = layers[i];
    const a = (-l.turn * Math.PI) / 180;
    const [dx, dy] = [x - l.x, y - l.y];
    const [w, h] = extent(l);
    if (Math.abs(dx * Math.cos(a) - dy * Math.sin(a)) <= w / 2 + 6 && Math.abs(dx * Math.sin(a) + dy * Math.cos(a)) <= h / 2 + 6) return l;
  }
  return null;
};

const outline = (c, kind, w, h) => {
  const [x, y] = [-w / 2, -h / 2];
  c.beginPath();
  if (kind === "circle") c.ellipse(0, 0, w / 2, h / 2, 0, 0, Math.PI * 2);
  else if (kind === "round") c.roundRect(x, y, w, h, Math.min(w, h) * 0.22);
  else if (kind === "star" || kind === "badge") {
    const [points, inner] = kind === "star" ? [5, 0.42] : [16, 0.86];
    for (let i = 0; i < points * 2; i++) {
      const a = (i * Math.PI) / points - Math.PI / 2;
      const r = i % 2 ? inner : 1;
      c.lineTo((Math.cos(a) * r * w) / 2, (Math.sin(a) * r * h) / 2);
    }
    c.closePath();
  } else if (kind === "heart") {
    c.moveTo(0, h * 0.5);
    c.bezierCurveTo(-w * 0.75, h * 0.02, -w * 0.45, -h * 0.68, 0, -h * 0.24);
    c.bezierCurveTo(w * 0.45, -h * 0.68, w * 0.75, h * 0.02, 0, h * 0.5);
    c.closePath();
  } else if (kind === "arrow") {
    for (const [px, py] of [[-0.5, -0.16], [0.1, -0.16], [0.1, -0.5], [0.5, 0], [0.1, 0.5], [0.1, 0.16], [-0.5, 0.16]]) c.lineTo(px * w, py * h);
    c.closePath();
  } else c.rect(x, y, w, h);
};

export const drawLayer = (c, l) => {
  const [w, h] = extent(l);
  c.save();
  c.translate(l.x, l.y);
  c.rotate((l.turn * Math.PI) / 180);
  c.globalAlpha = l.fade;
  if (l.type === "text") {
    if (l.back) {
      c.fillStyle = l.back;
      c.beginPath();
      c.roundRect(-w / 2, -h / 2, w, h, l.size * 0.2);
      c.fill();
    }
    c.font = fontOf(l);
    c.fillStyle = l.colour;
    c.textAlign = "center";
    c.textBaseline = "middle";
    const lines = linesOf(l);
    lines.forEach((line, i) => c.fillText(line, 0, (i - (lines.length - 1) / 2) * l.size * 1.25));
  } else if (l.type === "arc") {
    c.font = `${l.bold ? 700 : 400} ${l.letter}px ${fonts.find(([k]) => k === l.font)?.[2] || fonts[0][2]}`;
    c.fillStyle = l.colour;
    c.textAlign = "center";
    c.textBaseline = "middle";
    // Joined writing keeps its words whole; other letters turn one by one.
    const pieces = /[\u0600-\u06FF]/.test(l.text) ? l.text.split(/(\s+)/).filter(Boolean).reverse() : [...l.text];
    const r = l.size / 2 - l.letter / 2;
    const wide = pieces.map((p) => c.measureText(p).width + l.letter * 0.1);
    let angle = -wide.reduce((a, b) => a + b, 0) / r / 2;
    pieces.forEach((p, i) => {
      const a = angle + wide[i] / r / 2;
      angle += wide[i] / r;
      c.save();
      if (l.low) { c.rotate(-a); c.translate(0, r); } else { c.rotate(a); c.translate(0, -r); }
      c.fillText(p, 0, 0);
      c.restore();
    });
  } else if (l.type === "picture") {
    if (l.mask && l.mask !== "none") {
      outline(c, l.mask, w, h);
      c.clip();
    }
    c.imageSmoothingQuality = "high";
    c.drawImage(l.image, -w / 2, -h / 2, w, h);
  } else {
    outline(c, l.shape, w, h);
    c.fillStyle = c.strokeStyle = l.colour;
    c.lineWidth = Math.max(2, l.size * 0.035);
    if (l.hollow) c.stroke();
    else c.fill();
  }
  c.restore();
};

/** The code for a link, a phone number or any text, as a picture. */
export const qrPicture = async (text) => {
  const { default: QRCode } = await import("qrcode");
  const canvas = document.createElement("canvas");
  await QRCode.toCanvas(canvas, text || " ", { width: 600, margin: 2 });
  return canvas;
};
