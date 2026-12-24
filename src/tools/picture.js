// Corrections for pictures. Everything happens on this device.

const clamp = (n, min, max) => Math.min(Math.max(n, min), max);

/** Each from -1 to 1; 0 leaves the picture as it is. */
export const lookParts = [
  ["brightness", ["Brightness", "السطوع"]],
  ["contrast", ["Contrast", "التباين"]],
  ["colour", ["Colour strength", "قوة الألوان"]],
  ["warmth", ["Warmth", "الدفء"]],
];
export const isPlainLook = (look) => !look || lookParts.every(([key]) => !look[key]);

/** A corrected copy of `flat` ({ width, height, data }). */
export function tune(flat, { brightness = 0, contrast = 0, colour = 0, warmth = 0 }) {
  const data = new Uint8ClampedArray(flat.data);
  const gain = 1 + contrast * (contrast > 0 ? 1.2 : 0.8);
  const curve = Array.from({ length: 256 }, (_, v) => (v - 128) * gain + 128 + brightness * 110);
  const strong = 1 + colour * (colour > 0 ? 1.4 : 1);
  for (let i = 0; i < data.length; i += 4) {
    const [r, g, b] = [curve[data[i]], curve[data[i + 1]], curve[data[i + 2]]];
    const grey = r * 0.3 + g * 0.59 + b * 0.11;
    data[i] = grey + (r - grey) * strong + warmth * 32;
    data[i + 1] = grey + (g - grey) * strong + warmth * 6;
    data[i + 2] = grey + (b - grey) * strong - warmth * 32;
  }
  return { width: flat.width, height: flat.height, data };
}

/** Clears an even background, working inwards from the edges. `amount`: 0 to 1. */
export function clearBackground({ width, height, data }, amount) {
  // The background colour is the average of the four corners' surroundings.
  const samples = [];
  const reach = Math.max(Math.round(Math.min(width, height) * 0.03), 1);
  for (let y = 0; y < reach; y++)
    for (let x = 0; x < reach; x++)
      for (const at of [y * width + x, y * width + width - 1 - x, (height - 1 - y) * width + x, (height - 1 - y) * width + width - 1 - x])
        if (data[at * 4 + 3] > 200) samples.push(at * 4);
  if (!samples.length) return;
  const back = [0, 1, 2].map((k) => samples.reduce((sum, at) => sum + data[at + k], 0) / samples.length);
  const limit = 12 + amount * 150;
  const far = (at) => Math.hypot(data[at * 4] - back[0], data[at * 4 + 1] - back[1], data[at * 4 + 2] - back[2]);
  const seen = new Uint8Array(width * height);
  const queue = [];
  const visit = (at) => {
    if (seen[at]) return;
    seen[at] = 1;
    const d = data[at * 4 + 3] < 10 ? 0 : far(at);
    if (d > limit) {
      // A soft edge where the subject starts.
      if (d < limit * 1.4) data[at * 4 + 3] *= clamp((d - limit) / (limit * 0.4), 0.25, 1);
      return;
    }
    data[at * 4 + 3] = 0;
    queue.push(at);
  };
  for (let x = 0; x < width; x++) { visit(x); visit((height - 1) * width + x); }
  for (let y = 0; y < height; y++) { visit(y * width); visit(y * width + width - 1); }
  while (queue.length) {
    const at = queue.pop();
    const x = at % width;
    if (x) visit(at - 1);
    if (x < width - 1) visit(at + 1);
    if (at >= width) visit(at - width);
    if (at < width * (height - 1)) visit(at + width);
  }
}

export const masks = [["none", ["Square corners", "زوايا حادة"]], ["round", ["Round corners", "زوايا دائرية"]], ["circle", ["Oval", "بيضاوي"]]];
/** The kept part of a picture: how much is cut from the left, top, right and bottom, 0 to 1. */
export const noCrop = [0, 0, 0, 0];

/** A picture layer's pixels, cropped and shaped. */
export function imageCanvas({ image, crop = noCrop, mask = "none" }) {
  const [l, t, r, b] = crop;
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(Math.round(image.width * (1 - l - r)), 2);
  canvas.height = Math.max(Math.round(image.height * (1 - t - b)), 2);
  const { width: w, height: h } = canvas;
  const c = canvas.getContext("2d", { willReadFrequently: true });
  if (mask !== "none") {
    c.beginPath();
    if (mask === "circle") c.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
    else c.roundRect(0, 0, w, h, Math.min(w, h) * 0.1);
    c.clip();
  }
  c.drawImage(image, -l * image.width, -t * image.height);
  return canvas;
}

/** Keeps the rest of the picture where it is when the crop changes. */
export function cropQuad(quad, from = noCrop, to = noCrop) {
  const [l0, t0, r0, b0] = from;
  const [l, t, r, b] = to;
  const place = (u, v) => {
    const [x, y] = [(u - l0) / (1 - l0 - r0), (v - t0) / (1 - t0 - b0)];
    return [0, 1].map((k) => (quad[0][k] * (1 - x) + quad[1][k] * x) * (1 - y) + (quad[3][k] * (1 - x) + quad[2][k] * x) * y);
  };
  return [place(l, t), place(1 - r, t), place(1 - r, 1 - b), place(l, 1 - b)];
}

const tuned = new WeakMap();
/** The photo with its own corrections. The same ones always give the same canvas. */
export function correctedPhoto(photo, look) {
  if (isPlainLook(look)) return photo;
  const made = tuned.get(look);
  if (made?.photo === photo) return made.canvas;
  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = [photo.width, photo.height];
  const c = canvas.getContext("2d");
  c.drawImage(photo, 0, 0);
  const pixels = c.getImageData(0, 0, canvas.width, canvas.height);
  pixels.data.set(tune(pixels, look).data);
  c.putImageData(pixels, 0, 0);
  tuned.set(look, { photo, canvas });
  return canvas;
}

/** Averages `values` over a square, quickly: once along the rows and once down the columns. */
export const blur = (values, w, h, r) => {
  const along = (from, count, length, next, step) => {
    const out = new Float32Array(from.length);
    for (let i = 0; i < count; i++) {
      const start = i * next;
      const at = (k) => from[start + clamp(k, 0, length - 1) * step];
      let sum = 0;
      for (let k = -r; k <= r; k++) sum += at(k);
      for (let k = 0; k < length; k++) {
        out[start + k * step] = sum / (2 * r + 1);
        sum += at(k + r + 1) - at(k - r);
      }
    }
    return out;
  };
  return along(along(values, h, w, w, 1), w, h, 1, w);
};

/** Redraws a canvas as a pencil sketch on paper. */
export function pencilSketch(canvas) {
  const { width: w, height: h } = canvas;
  const c = canvas.getContext("2d");
  const pixels = c.getImageData(0, 0, w, h);
  const { data } = pixels;
  const grey = new Float32Array(w * h);
  for (let i = 0; i < grey.length; i++) grey[i] = data[i * 4] * 0.3 + data[i * 4 + 1] * 0.59 + data[i * 4 + 2] * 0.11;
  const fine = blur(grey, w, h, 1);
  const soft = blur(blur(grey, w, h, 9), w, h, 9);
  for (let y = 0, i = 0; y < h; y++)
    for (let x = 0; x < w; x++, i++) {
      // Lines where a spot is darker than what surrounds it, then light shading.
      let tone = Math.min(fine[i] / Math.max(soft[i], 1), 1) ** 5;
      const shade = 1 - soft[i] / 255;
      const stroke = (x + y) % 7 < 2 ? 0.34 : (x - y + 7700) % 11 < 2 && shade > 0.55 ? 0.26 : 0.1;
      tone *= 1 - shade * stroke;
      data[i * 4] = 46 + tone * 206;
      data[i * 4 + 1] = 46 + tone * 204;
      data[i * 4 + 2] = 52 + tone * 194;
    }
  c.putImageData(pixels, 0, 0);
}
