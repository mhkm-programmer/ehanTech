// Finds what to keep in a photo, on the visitor's device. The answer is a mask: a
// canvas the size of the photo that is solid where the photo stays.

import { blur, clearBackground } from "./picture";

const canvasOf = (w, h) => Object.assign(document.createElement("canvas"), { width: w, height: h });
/** A cut-out without the empty space round it. */
export const trimmed = (canvas) => {
  const [w, h] = [canvas.width, canvas.height];
  const { data } = canvas.getContext("2d").getImageData(0, 0, w, h);
  let [left, top, right, bottom] = [w, h, -1, -1];
  for (let y = 0; y < h; y += 2)
    for (let x = 0; x < w; x += 2)
      if (data[(y * w + x) * 4 + 3] > 24) {
        if (x < left) left = x;
        if (x > right) right = x;
        if (y < top) top = y;
        if (y > bottom) bottom = y;
      }
  if (right < 0) return canvas;
  const out = document.createElement("canvas");
  [out.width, out.height] = [Math.min(right + 2, w) - left, Math.min(bottom + 2, h) - top];
  out.getContext("2d").drawImage(canvas, -left, -top);
  return out;
};
export const copyOf = (picture) => {
  const copy = canvasOf(picture.width, picture.height);
  copy.getContext("2d").drawImage(picture, 0, 0);
  return copy;
};
export const solidMask = ({ width, height }) => {
  const mask = canvasOf(width, height);
  const c = mask.getContext("2d");
  c.fillRect(0, 0, width, height);
  return mask;
};

/** The photo with everything outside the mask gone. */
export const cutOut = (photo, mask) => {
  const out = copyOf(photo);
  const c = out.getContext("2d");
  c.globalCompositeOperation = "destination-in";
  c.drawImage(mask, 0, 0, out.width, out.height);
  c.globalCompositeOperation = "source-over";
  return out;
};

/** For a product, logo or signature on an even background. `amount`: 0 to 1. */
export const plainMask = (photo, amount) => {
  const mask = copyOf(photo);
  const c = mask.getContext("2d");
  const pixels = c.getImageData(0, 0, mask.width, mask.height);
  clearBackground(pixels, amount);
  c.putImageData(pixels, 0, 0);
  return mask;
};

/* ── People ──────────────────────────────────────────── */

const FOLDER = "/person-cutout/";
let finder = null;
const loadFinder = () =>
  (finder ||= (async () => {
    await new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = `${FOLDER}selfie_segmentation.js`;
      script.onload = resolve;
      script.onerror = reject;
      document.head.append(script);
    });
    const found = new window.SelfieSegmentation({ locateFile: (file) => FOLDER + file });
    found.setOptions({ modelSelection: 0 });
    await found.initialize();
    return found;
  })().catch((error) => { finder = null; throw error; }));

/** Makes the rough outline follow the edges in the photo (a guided filter). */
const sharpen = (photo, rough) => {
  const scale = Math.min(1, 720 / Math.max(photo.width, photo.height));
  const [w, h] = [Math.round(photo.width * scale), Math.round(photo.height * scale)];
  const read = (picture) => {
    const c = canvasOf(w, h).getContext("2d", { willReadFrequently: true });
    c.drawImage(picture, 0, 0, w, h);
    return c.getImageData(0, 0, w, h);
  };
  const colours = read(photo).data;
  const shape = read(rough).data;
  // The outline is in the see-through part, or in the colours on some devices.
  const part = shape.some((v, i) => i % 4 === 3 && v < 250) ? 3 : 0;
  const n = w * h;
  const [grey, keep, both, squared] = [0, 1, 2, 3].map(() => new Float32Array(n));
  for (let i = 0; i < n; i++) {
    grey[i] = (colours[i * 4] * 0.3 + colours[i * 4 + 1] * 0.59 + colours[i * 4 + 2] * 0.11) / 255;
    keep[i] = shape[i * 4 + part] / 255;
    both[i] = grey[i] * keep[i];
    squared[i] = grey[i] * grey[i];
  }
  const r = Math.max(Math.round(Math.max(w, h) / 90), 3);
  const [g, k, gk, gg] = [grey, keep, both, squared].map((values) => blur(values, w, h, r));
  const a = new Float32Array(n);
  const b = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    a[i] = (gk[i] - g[i] * k[i]) / (gg[i] - g[i] * g[i] + 0.0008);
    b[i] = k[i] - a[i] * g[i];
  }
  const [slope, base] = [blur(a, w, h, r), blur(b, w, h, r)];
  const small = canvasOf(w, h);
  const c = small.getContext("2d");
  const out = c.createImageData(w, h);
  for (let i = 0; i < n; i++) {
    const t = Math.min(Math.max((slope[i] * grey[i] + base[i] - 0.3) / 0.5, 0), 1);
    out.data[i * 4 + 3] = t * t * (3 - 2 * t) * 255;
  }
  c.putImageData(out, 0, 0);
  const mask = canvasOf(photo.width, photo.height);
  const m = mask.getContext("2d");
  m.imageSmoothingQuality = "high";
  m.drawImage(small, 0, 0, mask.width, mask.height);
  return mask;
};

/** Finds the person in a photo. The first use downloads about 6 MB from this site. */
export async function personMask(photo) {
  const found = await loadFinder();
  // The model answers in a fixed small size, so a large photo only slows it down.
  const scale = Math.min(1, 640 / Math.max(photo.width, photo.height));
  const small = canvasOf(Math.round(photo.width * scale), Math.round(photo.height * scale));
  small.getContext("2d").drawImage(photo, 0, 0, small.width, small.height);
  const rough = await new Promise((resolve, reject) => {
    found.onResults(({ segmentationMask }) => resolve(copyOf(Object.assign(segmentationMask, {}))));
    found.send({ image: small }).catch(reject);
  });
  return sharpen(photo, rough);
}

/** Where the head is, from a person's mask: its top, middle and height in pixels. */
export const headOf = (mask) => {
  const w = 160;
  const h = Math.max(Math.round((mask.height / mask.width) * w), 1);
  const c = canvasOf(w, h).getContext("2d", { willReadFrequently: true });
  c.drawImage(mask, 0, 0, w, h);
  const { data } = c.getImageData(0, 0, w, h);
  const rows = [];
  for (let y = 0; y < h; y++) {
    let [l, r] = [w, -1];
    for (let x = 0; x < w; x++) if (data[(y * w + x) * 4 + 3] > 128) [l, r] = [Math.min(l, x), x];
    rows.push(r < 0 ? null : [l, r]);
  }
  const top = rows.findIndex((row) => row && row[1] - row[0] > 3);
  if (top < 0) return null;
  // Half way down a head its width is about 1.44 times the distance from the top.
  const size = (y) => (rows[y] ? rows[y][1] - rows[y][0] : 0);
  let at = top + 3;
  while (at < h - 1 && size(at) > (at - top) * 1.44) at++;
  const guess = (at - top) * 2;
  // The jaw is where the head has clearly narrowed; hair, a beard or a scarf can hide it.
  const jaw = rows.findIndex((row, y) => y > at && size(y) < size(at) * 0.8);
  const height = jaw < 0 ? guess * 1.1 : Math.min(Math.max((jaw - top) * 1.08, guess * 0.9), guess * 1.28);
  const scale = mask.width / w;
  return { top: top * scale, middle: ((rows[at][0] + rows[at][1]) / 2) * scale, height: height * scale };
};
