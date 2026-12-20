// Small drawing helpers shared by the product pictures. Sizes are in centimetres.

export const FONT = '"Readex Pro", sans-serif';

export const hex = (color) => [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));
export const mix = (a, b, p) => {
  const [x, y] = [hex(a), hex(b)];
  return `#${x.map((v, i) => Math.round(v + (y[i] - v) * p).toString(16).padStart(2, "0")).join("")}`;
};
export const dark = (c, p) => mix(c, "#000000", p);
export const light = (c, p) => mix(c, "#ffffff", p);
export const fade = (c, a) => `rgba(${hex(c).join(",")},${a})`;

/** Repeatable "random" numbers, so a pattern does not change between redraws. */
export const random = (seed = 7) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};

export const rect = (c, fill, x, y, w, h) => {
  c.fillStyle = fill;
  c.fillRect(x, y, w, h);
};
export const round = (c, fill, x, y, w, h, r) => {
  c.fillStyle = fill;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
};
export const shape = (c, fill, points) => {
  c.fillStyle = fill;
  c.beginPath();
  points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  c.fill();
};
export const line = (c, color, width, ...points) => {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.beginPath();
  points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.stroke();
};
export const ellipse = (c, fill, x, y, rx, ry) => {
  c.fillStyle = fill;
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  c.fill();
};
export const ring = (c, color, width, x, y, rx, ry = rx) => {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  c.stroke();
};
export const across = (c, x0, x1, ...stops) => {
  const g = c.createLinearGradient(x0, 0, x1, 0);
  stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s));
  return g;
};
export const down = (c, y0, y1, ...stops) => {
  const g = c.createLinearGradient(0, y0, 0, y1);
  stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s));
  return g;
};
export const inside = (c, x, y, w, h, r, paint) => {
  c.save();
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.clip();
  paint();
  c.restore();
};

/** One line of text, shrunk to fit. */
export const write = (c, text, x, y, maxWidth, size, color, weight = 600) => {
  if (!text) return;
  c.font = `${weight} ${size}px ${FONT}`;
  const fitted = Math.min(size, (size * maxWidth) / c.measureText(text).width);
  c.font = `${weight} ${fitted}px ${FONT}`;
  c.fillStyle = color;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillText(text, x, y);
};
export const ink = (color) => {
  const [r, g, b] = hex(color);
  return r * 0.3 + g * 0.59 + b * 0.11 > 150 ? "#1F1D24" : "#FFFFFF";
};

/** The customer's picture, filling the box (cover) or kept whole (contain). */
export const picture = (c, art, x, y, w, h, cover) => {
  const scale = (cover ? Math.max : Math.min)(w / art.width, h / art.height);
  const [pw, ph] = [art.width * scale, art.height * scale];
  inside(c, x, y, w, h, 0, () => c.drawImage(art, x + (w - pw) / 2, y + (h - ph) / 2, pw, ph));
};
/** Logo above text, or whichever of the two was given. */
export const brand = (c, o, x, y, w, h, color) => {
  if (o.place) {
    // Moved or resized by the customer: shares of the product's own size.
    const [dx, dy, k] = o.place;
    const [pw, ph] = o.size;
    [x, y, w, h] = [x + (w * (1 - k)) / 2 + dx * pw, y + (h * (1 - k)) / 2 + dy * ph, w * k, h * k];
  }
  if (o.art) picture(c, o.art, x, y, w, o.text ? h * 0.66 : h, false);
  if (o.text) write(c, o.text, x + w / 2, o.art ? y + h * 0.85 : y + h / 2, w, o.art ? h * 0.24 : h * 0.5, color);
};

export const grain = (c, x, y, w, h, color, next, vertical) => {
  for (let i = 0; i < 5; i++) {
    const p = next();
    const shade = fade(dark(color, 0.35), 0.1 + next() * 0.15);
    if (vertical) rect(c, shade, x + p * w, y, 0.25, h);
    else rect(c, shade, x, y + p * h, w, 0.25);
  }
};

export const pane = (c, x, y, w, h, alpha = 0.34) => {
  rect(c, `rgba(190,215,225,${alpha})`, x, y, w, h);
  inside(c, x, y, w, h, 0, () => {
    shape(c, "rgba(255,255,255,.22)", [[x + w * 0.1, y + h], [x + w * 0.55, y], [x + w * 0.75, y], [x + w * 0.3, y + h]]);
    shape(c, "rgba(255,255,255,.14)", [[x + w * 0.4, y + h], [x + w * 0.85, y], [x + w * 0.9, y], [x + w * 0.45, y + h]]);
  });
};
export const frame = (c, color, x, y, w, h, t) => {
  c.strokeStyle = color;
  c.lineWidth = t;
  c.strokeRect(x + t / 2, y + t / 2, w - t, h - t);
  c.strokeStyle = light(color, 0.3);
  c.lineWidth = t * 0.12;
  c.strokeRect(x + t * 0.2, y + t * 0.2, w - t * 0.4, h - t * 0.4);
};
