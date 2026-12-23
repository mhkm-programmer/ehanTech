// Clothes for a passport photo, tailored to the person: every line is drawn from the
// base of the neck in half shoulder widths, so it follows the neck, the shoulders and
// their slope as found by body.js.

import { alongShoulder, usualHeight } from "./body";

export const outfits = [
  ["none", ["Own clothes", "ملابسي"]],
  ["suit", ["Suit and tie", "بدلة وربطة عنق"]],
  ["open", ["Suit, no tie", "بدلة بدون ربطة"]],
  ["shirt", ["Shirt", "قميص"]],
  ["polo", ["Polo shirt", "قميص بولو"]],
  ["thobe", ["Thobe", "ثوب"]],
  ["blazer", ["Women's blazer", "بليزر نسائي"]],
  ["blouse", ["Women's blouse", "بلوزة نسائية"]],
  ["abaya", ["Abaya and shayla", "عباية وشيلة"]],
  ["boy", ["Boy's shirt", "قميص ولد"]],
  ["girl", ["Girl's dress", "فستان بنت"]],
  ["baby", ["Baby top", "قميص رضيع"]],
];

const jackets = [["#1E2A44", ["Navy", "كحلي"]], ["#1B1B1D", ["Black", "أسود"]], ["#4B4F58", ["Grey", "رمادي"]], ["#5A4636", ["Brown", "بني"]]];
const shirts = [["#F6F6F4", ["White", "أبيض"]], ["#C9DCEF", ["Light blue", "أزرق فاتح"]], ["#2B3A55", ["Dark blue", "أزرق غامق"]], ["#E9C9CF", ["Pink", "وردي"]], ["#1F1F22", ["Black", "أسود"]]];
/** Colours each outfit offers; the first is used unless another is chosen. */
export const outfitColours = {
  suit: jackets,
  open: jackets,
  shirt: shirts,
  polo: [["#1E2A44", ["Navy", "كحلي"]], ["#F6F6F4", ["White", "أبيض"]], ["#7A1F35", ["Maroon", "عنابي"]], ["#2E5A3A", ["Green", "أخضر"]]],
  thobe: [["#F8F8F5", ["White", "أبيض"]], ["#E9E3D5", ["Cream", "كريمي"]], ["#B9B4A8", ["Grey", "رمادي"]]],
  blazer: [["#1B1B1D", ["Black", "أسود"]], ["#1E2A44", ["Navy", "كحلي"]], ["#7A1F35", ["Maroon", "عنابي"]], ["#CDBFA8", ["Beige", "بيج"]]],
  blouse: [["#F6F4EF", ["White", "أبيض"]], ["#E3BFC6", ["Pink", "وردي"]], ["#25404F", ["Teal", "أزرق مخضر"]], ["#1F1F22", ["Black", "أسود"]]],
  abaya: [["#141416", ["Black", "أسود"]], ["#2C2D36", ["Charcoal", "فحمي"]], ["#3A2B2B", ["Brown", "بني"]]],
  boy: [["#C9DCEF", ["Light blue", "أزرق فاتح"]], ["#F6F6F4", ["White", "أبيض"]], ["#2E5A3A", ["Green", "أخضر"]]],
  girl: [["#E2A0B4", ["Pink", "وردي"]], ["#9FB8E3", ["Blue", "أزرق"]], ["#B03048", ["Red", "أحمر"]]],
  baby: [["#F1E4C8", ["Cream", "كريمي"]], ["#CFE3F7", ["Baby blue", "أزرق فاتح"]], ["#F3CFDA", ["Baby pink", "وردي فاتح"]]],
};
export const tieColours = [["#7A1F35", ["Maroon", "عنابي"]], ["#1F3F77", ["Blue", "أزرق"]], ["#1B1B1D", ["Black", "أسود"]], ["#A33A2A", ["Red", "أحمر"]], ["#6E7783", ["Silver", "فضي"]]];

const shade = (hex, by) => {
  const n = parseInt(hex.slice(1), 16);
  const part = (v) => Math.max(0, Math.min(255, Math.round(v + by * 255)));
  return `rgb(${part(n >> 16)}, ${part((n >> 8) & 255)}, ${part(n & 255)})`;
};
const lightness = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11) / 255;
};

/** A fine weave, so cloth does not look like flat paint. */
let weave = null;
const cloth = () => {
  if (weave) return weave;
  weave = Object.assign(document.createElement("canvas"), { width: 128, height: 128 });
  const c = weave.getContext("2d");
  const img = c.createImageData(128, 128);
  let seed = 11;
  const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 128 * 128; i++) {
    const [x, y] = [i % 128, Math.floor(i / 128)];
    const v = random() * 0.6 + ((x + y) % 3 === 0 ? 0.4 : 0);
    img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v > 0.5 ? 255 : 0;
    img.data[i * 4 + 3] = Math.abs(v - 0.5) * 34;
  }
  c.putImageData(img, 0, 0);
  return weave;
};

/** The shoulder line from the neck outwards, on one side (-1 left, 1 right). */
const shoulderLine = (body, side, padded) => {
  const rise = body.rise[side < 0 ? 0 : 1];
  return [
    [body.neck + 0.05, -0.27],
    [body.neck + 0.12, -0.2],
    ...alongShoulder.map((x, i) => [x + (padded ? 0.04 : 0), usualHeight[i] + rise[i] - (padded ? 0.035 + i * 0.012 : 0.01)]),
    [padded ? 1.32 : 1.27, 0.27 + rise[3]],
    [padded ? 1.42 : 1.38, 0.6 + rise[3]],
    [1.5, 1.2],
    [1.6, 5],
  ].map(([x, y]) => [x * side, y]);
};

/** A pencil that works in the person's own measure. */
const pencil = (c, body, { lift, size }) => {
  const u = body.u * size;
  const [cos, sin] = [Math.cos(body.angle), Math.sin(body.angle)];
  const at = (x, y) => [body.o[0] + (cos * x - sin * (y + lift)) * u, body.o[1] + (sin * x + cos * (y + lift)) * u];
  const line = (points, begin = true) => {
    if (begin) c.moveTo(...at(...points[0]));
    else c.lineTo(...at(...points[0]));
    for (let i = 1; i < points.length - 1; i++) {
      const [p, q] = [points[i], points[i + 1]];
      const end = i === points.length - 2 ? q : [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      c.quadraticCurveTo(...at(...p), ...at(...end));
    }
    if (points.length === 2) c.lineTo(...at(...points[1]));
  };
  const corners = (points) => {
    c.beginPath();
    points.forEach((p, i) => (i ? c.lineTo(...at(...p)) : c.moveTo(...at(...p))));
    c.closePath();
  };
  const fill = (points, colour) => { corners(points); c.fillStyle = colour; c.fill(); };
  const stroke = (points, colour, wide) => { c.beginPath(); line(points); c.strokeStyle = colour; c.lineWidth = wide * u; c.lineCap = c.lineJoin = "round"; c.stroke(); };
  /** A soft fold or shadow: many faint strokes on top of each other. */
  const soft = (points, colour, wide, strength) => {
    c.save();
    c.globalAlpha = strength / 7;
    for (let i = 1; i <= 7; i++) stroke(points, colour, (wide * i) / 7);
    c.restore();
  };
  const down = (from, to, stops) => {
    const g = c.createLinearGradient(...at(0, from), ...at(0, to));
    stops.forEach(([s, colour]) => g.addColorStop(s, colour));
    return g;
  };
  /** A collar leaf: curved along the neck, straight on its other sides. */
  const leaf = ([top, turn, front, tip, back], colour, edge) => {
    c.beginPath();
    c.moveTo(...at(...top));
    c.quadraticCurveTo(...at(...turn), ...at(...front));
    for (const point of [tip, back]) c.lineTo(...at(...point));
    c.closePath();
    c.fillStyle = colour;
    c.fill();
    c.strokeStyle = edge;
    c.lineWidth = u * 0.008;
    c.lineJoin = "round";
    c.stroke();
  };
  const dot = (x, y, r, colour) => {
    c.beginPath();
    c.arc(...at(x, y), r * u, 0, Math.PI * 2);
    c.fillStyle = colour;
    c.fill();
  };
  return { u, at, line, corners, fill, leaf, stroke, soft, down, dot };
};
const mirror = (points) => points.map(([x, y]) => [-x, y]);

const padded = new Set(["suit", "open", "blazer"]);
const white = "#F5F5F2";

/** Shirt collar: the band round the neck and two leaves. `open` leaves the top button undone. */
const collar = (p, n, colour, { open = false, big = 1 } = {}) => {
  const edge = shade(colour, lightness(colour) > 0.5 ? -0.2 : 0.14);
  const gap = open ? 0.1 : 0.012;
  const low = open ? 0.1 : 0.02;
  for (const side of [1, -1]) {
    const s = (points) => (side > 0 ? points : mirror(points));
    const [top, turn, front, tip, back] = s([[n + 0.045, -0.3], [n * 0.84, -0.04], [gap, low], [0.2 * big + gap * 0.6, 0.27 * big], [n + 0.13, 0.03]]);
    p.soft(s([[gap + 0.02, low + 0.04], [0.2 * big + gap * 0.6, 0.29 * big], [n + 0.14, 0.05]]), "#000000", 0.055, 0.26);
    p.leaf([top, turn, front, tip, back], colour, edge);
  }
};

const lapels = (p, n, colour, deep) => {
  const lit = lightness(colour) > 0.5;
  for (const side of [1, -1]) {
    const s = (points) => (side > 0 ? points : mirror(points));
    const leaf = [[n + 0.05, -0.28], [n + 0.17, -0.1], [0.58, 0.3], [0.45, 0.35], [0.56, 0.47], [0.02, deep], [0.13, deep * 0.6]];
    p.soft(s([[0.6, 0.32], [0.57, 0.5], [0.3, deep * 0.74], [0.03, deep]]), "#000000", 0.12, 0.38);
    p.fill(s(leaf), p.down(-0.2, deep, [[0, shade(colour, lit ? 0.03 : 0.085)], [1, shade(colour, lit ? -0.04 : 0.03)]]));
    p.stroke(s([[0.58, 0.3], [0.45, 0.35]]), shade(colour, -0.12), 0.01);
    p.stroke(s([[0.45, 0.35], [0.56, 0.47]]), shade(colour, -0.12), 0.01);
    p.stroke(s([[0.56, 0.47], [0.3, deep * 0.76], [0.02, deep]]), shade(colour, lit ? -0.16 : 0.16), 0.007);
    p.soft(s([[n + 0.06, -0.25], [0.2, deep * 0.45], [0.03, deep]]), "#000000", 0.05, 0.3);
  }
};

const tie = (c, p, colour) => {
  p.soft([[0.03, 0.12], [0.06, 0.6], [0.05, 2]], "#000000", 0.24, 0.3);
  const blade = [[-0.05, 0.16], [0.05, 0.16], [0.135, 1.5], [-0.135, 1.5]];
  p.fill(blade, p.down(0.1, 1.4, [[0, shade(colour, -0.05)], [0.3, shade(colour, 0.05)], [1, shade(colour, -0.03)]]));
  c.save();
  p.corners(blade);
  c.clip();
  for (let y = 0.1; y < 1.6; y += 0.13) p.stroke([[-0.2, y + 0.12], [0.2, y - 0.08]], shade(colour, 0.13), 0.02);
  p.soft([[-0.06, 0.16], [-0.12, 1.5]], "#000000", 0.05, 0.4);
  c.restore();
  const knot = [[-0.095, 0.0], [0.095, 0.0], [0.055, 0.18], [-0.055, 0.18]];
  p.fill(knot, p.down(-0.02, 0.2, [[0, shade(colour, 0.1)], [1, shade(colour, -0.05)]]));
  p.soft([[-0.055, 0.18], [0.055, 0.18]], "#000000", 0.03, 0.5);
};

const placket = (p, colour, to = 3) => {
  const edge = shade(colour, lightness(colour) > 0.5 ? -0.17 : 0.12);
  for (const x of [-0.055, 0.055]) p.stroke([[x, 0.1], [x, to]], edge, 0.006);
  for (let y = 0.34; y < to; y += 0.36) {
    p.dot(0.004, y + 0.006, 0.024, shade(colour, -0.25));
    p.dot(0, y, 0.022, lightness(colour) > 0.5 ? "#FFFFFF" : shade(colour, 0.2));
  }
};

/** The scarf round the face. `outline` is the person's own shape, to hide all the hair. */
const shayla = (c, p, body, colour, outline) => {
  const { x, y, rx, ry, tilt = 0 } = body.face;
  const layer = Object.assign(document.createElement("canvas"), { width: c.canvas.width, height: c.canvas.height });
  const l = layer.getContext("2d");
  l.fillStyle = colour;
  l.beginPath();
  l.ellipse(x, y - ry * 0.16, rx * 1.42, ry * 1.42, tilt, 0, Math.PI * 2);
  l.fill();
  const [cx, cy] = p.at(0, 0);
  l.beginPath();
  l.moveTo(x - rx * 1.4, y);
  l.quadraticCurveTo(x - rx * 1.42, y + ry, cx - p.u * 0.78, cy + p.u * 0.06);
  l.lineTo(cx + p.u * 0.78, cy + p.u * 0.06);
  l.quadraticCurveTo(x + rx * 1.42, y + ry, x + rx * 1.4, y);
  l.fill();
  if (outline) {
    // Everything of the head outside the face is covered, however full the hair is.
    const hair = Object.assign(document.createElement("canvas"), { width: layer.width, height: layer.height });
    const g = hair.getContext("2d");
    g.drawImage(outline, 0, 0);
    g.globalCompositeOperation = "source-in";
    g.fillStyle = colour;
    g.fillRect(0, 0, hair.width, hair.height);
    l.drawImage(hair, 0, 0, hair.width, cy, 0, 0, hair.width, cy);
  }
  // Folds.
  l.lineCap = "round";
  for (const [side, bend, dark] of [[-1, 1.2, true], [1, 1.2, true], [-1, 1.32, false], [1, 1.3, false], [1, 1.1, false]]) {
    for (let i = 1; i <= 5; i++) {
      l.globalAlpha = dark ? 0.08 : 0.014;
      l.strokeStyle = dark ? "#000000" : "#FFFFFF";
      l.lineWidth = (rx * 0.22 * i) / 5;
      l.beginPath();
      l.moveTo(x + side * rx * 0.2, y - ry * 1.38);
      l.bezierCurveTo(x + side * rx * bend, y - ry * 1.2, x + side * rx * bend, y + ry * 0.7, x + side * rx * 0.35, y + ry * 1.5);
      l.stroke();
    }
  }
  l.globalAlpha = 1;
  l.globalCompositeOperation = "destination-out";
  l.filter = `blur(${Math.max(rx * 0.012, 0.5)}px)`;
  l.beginPath();
  l.ellipse(x, y + ry * 0.02, rx * 0.93, ry * 1.0, tilt, 0, Math.PI * 2);
  l.fill();
  l.filter = "none";
  l.globalCompositeOperation = "source-over";
  // The scarf's shadow on the face.
  c.save();
  c.beginPath();
  c.ellipse(x, y + ry * 0.02, rx * 0.96, ry * 1.02, tilt, 0, Math.PI * 2);
  c.clip();
  for (let i = 1; i <= 6; i++) {
    c.strokeStyle = "rgba(20,10,5,.05)";
    c.lineWidth = (rx * 0.2 * i) / 6;
    c.beginPath();
    c.ellipse(x, y + ry * 0.02, rx * 0.95, ry * 1.01, tilt, 0, Math.PI * 2);
    c.stroke();
  }
  c.restore();
  c.drawImage(layer, 0, 0);
  // The end thrown over the shoulder.
  p.soft([[0.5, -0.1], [0.1, 0.2], [-0.7, 0.32], [-1.3, 0.3]], "#FFFFFF", 0.09, 0.09);
  p.soft([[0.55, 0.0], [0.12, 0.3], [-0.65, 0.44], [-1.3, 0.44]], "#000000", 0.1, 0.5);
  p.soft([[0.62, 0.1], [0.2, 0.46], [-0.5, 0.62], [-1.3, 0.66]], "#FFFFFF", 0.09, 0.07);
};

/** Paints the neck behind the head, down into the collar, so no gap shows beside it. */
export function drawNeck(c, body, { lift = 0, size = 1 } = {}) {
  if (!body.skin) return;
  const p = pencil(c, body, { lift, size });
  const n = body.neck / size;
  const tone = (by) => `rgb(${body.skin.map((v) => Math.round(v * by)).join(",")})`;
  const top = -body.chin / size - 0.16;
  const { lean = 0 } = body;
  const side = (s) => [[lean * 1.3 + n * 0.96 * s, top], [lean * 0.7 + n * 0.97 * s, -0.36], [lean * 0.3 + (n + 0.03) * s, -0.2], [(n + 0.13) * s, 0.12]];
  c.save();
  c.beginPath();
  p.line(side(-1).reverse());
  p.line(side(1), false);
  c.closePath();
  const across = c.createLinearGradient(...p.at(-n, 0), ...p.at(n, 0));
  [[0, 0.58], [0.2, 0.76], [0.5, 0.86], [0.8, 0.76], [1, 0.58]].forEach(([at, by]) => across.addColorStop(at, tone(by)));
  c.fillStyle = across;
  c.fill();
  c.clip();
  // The chin's shadow, and the two cords that run down to the collar bones.
  p.soft([[lean - n, top + 0.1], [lean, top + 0.34], [lean + n, top + 0.1]], "#2A120A", 0.3, 0.5);
  for (const s of [-1, 1]) p.soft([[lean + n * 0.8 * s, top + 0.2], [0.05 * s, 0.08]], "#2A120A", 0.04, 0.14);
  c.restore();
}

/** Takes the person's own shoulders out of `c`, so only the new clothes show there. */
export function clearClothes(c, kind, body, { lift = 0, size = 1 } = {}) {
  const p = pencil(c, body, { lift, size });
  c.save();
  c.globalCompositeOperation = "destination-out";
  for (const side of [-1, 1]) {
    const line = shoulderLine(body, side, padded.has(kind));
    c.beginPath();
    p.line(line.slice(0, 6));
    c.lineTo(...p.at(side * 9, 0.3));
    c.lineTo(...p.at(side * 9, 9));
    c.lineTo(...p.at(side * 0.2, 9));
    c.closePath();
    c.fill();
  }
  c.restore();
}

/** Draws `kind` on `c` for a person's frame (see body.js). `lift` moves it, `size` widens it. */
export function drawOutfit(c, kind, body, { colour, tieColour = tieColours[0][0], lift = 0, size = 1, outline } = {}) {
  if (!kind || kind === "none") return;
  const main = colour || outfitColours[kind][0][0];
  const pale = lightness(main) > 0.5;
  const p = pencil(c, body, { lift, size });
  const n = body.neck / size;
  c.save();
  c.imageSmoothingQuality = "high";

  // The shadow of the chin and collar on the neck.
  if (kind !== "abaya") {
    c.save();
    p.corners([[-n, -0.32], [n, -0.32], [n, 0.2], [-n, 0.2]]);
    c.clip();
    p.soft([[-n, -0.24], [0, 0.06], [n, -0.24]], "#2A120A", 0.12, 0.3);
    c.restore();
  }

  /* The body of the garment, with light from above. */
  const neckline = { baby: 0.07, girl: 0.05, blouse: 0.03, polo: 0.03 }[kind] ?? 0.05;
  const shape = () => {
    const [left, right] = [shoulderLine(body, -1, padded.has(kind)), shoulderLine(body, 1, padded.has(kind))];
    c.beginPath();
    p.line([...left].reverse());
    c.quadraticCurveTo(...p.at(0, neckline * 2 + 0.24), ...p.at(...right[0]));
    p.line(right, false);
    c.closePath();
  };
  shape();
  c.fillStyle = p.down(-0.25, 1.8, [[0, shade(main, pale ? 0.02 : 0.055)], [0.35, main], [1, shade(main, -0.07)]]);
  c.fill();
  c.save();
  c.clip();
  for (const side of [1, -1]) {
    const s = (points) => (side > 0 ? points : mirror(points));
    p.soft(s([[1.32, 0.2], [1.42, 0.8], [1.55, 3]]), "#000000", 0.34, pale ? 0.22 : 0.4);
    // Where the sleeve is sewn on, and the folds that start there.
    p.soft(s([[1.1, 0.05], [1.0, 0.45], [1.03, 1.1], [1.06, 1.8]]), "#000000", 0.06, pale ? 0.24 : 0.42);
    if (!padded.has(kind)) {
      p.soft(s([[1.0, 0.7], [0.72, 0.95], [0.5, 1.4]]), "#000000", 0.12, pale ? 0.13 : 0.26);
      p.soft(s([[0.7, -0.02], [0.55, 0.3], [0.5, 0.7]]), "#000000", 0.1, pale ? 0.08 : 0.18);
      p.soft(s([[0.86, 0.05], [0.74, 0.4], [0.7, 0.9]]), "#FFFFFF", 0.16, pale ? 0.25 : 0.06);
    }
    p.soft(s([[n + 0.1, -0.2], [0.75, -0.02], [1.12, 0.12]]), "#FFFFFF", 0.16, pale ? 0.25 : 0.07);
  }
  c.restore();

  if (kind === "suit" || kind === "open" || kind === "blazer") {
    const inner = kind === "blazer" ? "#EFEAE2" : white;
    const deep = kind === "blazer" ? 1.25 : 1.4;
    const front = [[-n - 0.05, -0.28], [n + 0.05, -0.28], [0.42, 0.4], [0, deep], [-0.42, 0.4]];
    c.save();
    // The shirt front keeps the neck itself in view.
    c.beginPath();
    c.moveTo(...p.at(-n - 0.05, -0.28));
    c.quadraticCurveTo(...p.at(0, kind === "blazer" ? 0.2 : 0.3), ...p.at(n + 0.05, -0.28));
    for (const point of front.slice(2)) c.lineTo(...p.at(...point));
    c.closePath();
    c.fillStyle = p.down(0, 1.2, [[0, shade(inner, -0.02)], [0.4, inner], [1, shade(inner, -0.06)]]);
    c.fill();
    c.clip();
    p.soft([[-0.2, 0.3], [-0.14, 1.1]], "#000000", 0.09, 0.12);
    p.soft([[0.2, 0.3], [0.14, 1.1]], "#000000", 0.09, 0.12);
    if (kind === "open") placket(p, inner);
    c.restore();
    if (kind === "blazer") p.soft([[-n - 0.02, -0.25], [0, 0.22], [n + 0.02, -0.25]], shade(inner, -0.28), 0.03, 0.8);
    if (kind === "suit") tie(c, p, tieColour);
    if (kind !== "blazer") collar(p, n, "#FBFBF9", { open: kind === "open" });
    lapels(p, n, main, deep);
    p.stroke([[0.02, deep], [0.04, 5]], shade(main, -0.12), 0.012);
    if (kind === "blazer") p.dot(-0.03, deep + 0.14, 0.04, shade(main, pale ? -0.3 : 0.12));
  }
  if (kind === "shirt" || kind === "boy") {
    placket(p, main);
    collar(p, n, shade2(main), {});
    p.dot(0, 0.1, 0.02, pale ? "#FFFFFF" : shade(main, 0.2));
  }
  if (kind === "polo") {
    p.fill([[-0.06, 0.08], [0.06, 0.08], [0.06, 0.62], [-0.06, 0.62]], shade(main, pale ? -0.04 : 0.04));
    p.stroke([[0.06, 0.1], [0.06, 0.62]], shade(main, pale ? -0.2 : -0.1), 0.008);
    p.stroke([[-0.06, 0.62], [0.06, 0.62]], shade(main, pale ? -0.2 : -0.1), 0.008);
    for (const y of [0.28, 0.48]) p.dot(0, y, 0.02, pale ? "#FFFFFF" : shade(main, 0.25));
    collar(p, n, shade2(main), { big: 0.9 });
  }
  if (kind === "thobe") {
    p.stroke([[0.05, 0.1], [0.05, 1.5]], shade(main, -0.17), 0.007);
    p.stroke([[-0.06, 0.1], [-0.06, 1.5]], shade(main, -0.12), 0.006);
    collar(p, n, shade2(main), { big: 0.95 });
    p.dot(0, 0.09, 0.019, "#FFFFFF");
    // Chest pocket.
    p.stroke([[0.42, 0.98], [0.82, 0.98]], shade(main, -0.14), 0.008);
  }
  if (kind === "blouse") {
    // A soft stand-up collar with gathers under it.
    p.soft([[-n - 0.03, -0.26], [0, 0.22], [n + 0.03, -0.26]], "#000000", 0.09, pale ? 0.2 : 0.4);
    c.beginPath();
    p.line([[-n - 0.05, -0.32], [-n * 0.6, -0.04], [0, 0.05], [n * 0.6, -0.04], [n + 0.05, -0.32]]);
    p.line([[n + 0.08, -0.2], [n * 0.75, 0.1], [0, 0.18], [-n * 0.75, 0.1], [-n - 0.08, -0.2]], false);
    c.closePath();
    c.fillStyle = shade(main, pale ? 0.02 : 0.05);
    c.fill();
    c.strokeStyle = shade(main, pale ? -0.15 : 0.12);
    c.lineWidth = p.u * 0.007;
    c.stroke();
    for (const x of [-0.3, -0.18, -0.07, 0.07, 0.18, 0.3]) p.soft([[x * 0.8, 0.2 - Math.abs(x) * 0.25], [x * 1.2, 0.5], [x * 1.3, 0.9]], "#000000", 0.04, pale ? 0.16 : 0.3);
  }
  if (kind === "girl") {
    for (const side of [1, -1]) {
      const s = (points) => (side > 0 ? points : mirror(points));
      c.beginPath();
      p.line(s([[0.01, 0.1], [0.05, 0.36], [0.32, 0.36], [0.56, 0.1], [n + 0.12, -0.2]]));
      p.line(s([[n + 0.04, -0.27], [n * 0.7, 0], [0.01, 0.1]]), false);
      c.closePath();
      c.fillStyle = "#FBFBF9";
      c.fill();
      c.strokeStyle = "rgba(0,0,0,.18)";
      c.lineWidth = p.u * 0.007;
      c.stroke();
    }
  }
  if (kind === "baby") {
    p.stroke([[-n - 0.04, -0.27], [0, 0.34], [n + 0.04, -0.27]], shade(main, -0.1), 0.06);
    p.stroke([[-n - 0.04, -0.27], [0, 0.34], [n + 0.04, -0.27]], shade(main, 0.03), 0.03);
  }
  if (kind === "abaya") shayla(c, p, body, main, outline);

  /* The weave goes over all of it. */
  if (kind !== "abaya") {
    c.save();
    shape();
    c.clip();
    const pattern = c.createPattern(cloth(), "repeat");
    const k = Math.max(p.u / 420, 0.35);
    pattern.setTransform(new DOMMatrix().scale(k, k));
    c.fillStyle = pattern;
    c.globalAlpha = 0.5;
    c.fillRect(0, 0, c.canvas.width, c.canvas.height);
    c.restore();
  }
  c.restore();
}

/** The collar is a touch lighter than the cloth, so it stands out. */
function shade2(hex) {
  const n = parseInt(hex.slice(1), 16);
  const by = lightness(hex) > 0.5 ? 6 : 14;
  return `#${[n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.min(255, v + by).toString(16).padStart(2, "0")).join("")}`;
}

/** A small picture of the clothes on a plain figure. */
export function drawOutfitSample(canvas, kind, colour) {
  const { width: W, height: H } = canvas;
  const c = canvas.getContext("2d");
  c.clearRect(0, 0, W, H);
  c.fillStyle = "#EDEBE7";
  c.fillRect(0, 0, W, H);
  const head = { x: W / 2, y: H * 0.36, rx: W * 0.17, ry: H * 0.24 };
  const u = W * 0.31;
  const body = {
    o: [W / 2, head.y + head.ry + u * 0.34], u, angle: 0, neck: 0.33, chin: 0.34, rise: [[0, 0, 0, 0], [0, 0, 0, 0]],
    face: { x: W / 2, y: H * 0.38, rx: head.rx * 0.95, ry: head.ry * 0.86, tilt: 0 },
  };
  c.fillStyle = "#CFC6BB";
  c.fillRect(W / 2 - u * 0.33, head.y, u * 0.66, u * 1.5);
  if (kind === "none") {
    c.beginPath();
    c.ellipse(W / 2, H * 1.08, W * 0.42, H * 0.38, 0, 0, Math.PI * 2);
    c.fill();
  }
  c.fillStyle = "#DAD2C8";
  c.beginPath();
  c.ellipse(head.x, head.y, head.rx, head.ry, 0, 0, Math.PI * 2);
  c.fill();
  drawOutfit(c, kind, body, { colour });
}
