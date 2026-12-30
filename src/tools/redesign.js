// Puts new floors, walls, doors and windows into a photo. Each area has four corners (shares
// of the photo's width and height, and they may lie outside it). The new look is bent to those
// corners and takes the light and shadow of the photo. Nothing leaves the device.

import { planeFrom } from "./measureVision";
import { jobOf, thingPicture, tilePicture, wordsPicture } from "./redesignParts";

const SMALL = 8;
const pixels = (canvas) => canvas.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, canvas.width, canvas.height);

/** A photo made ready: its pixels, and a soft small copy that shows only light and shadow. */
export const readyPhoto = (photo, most) => {
  const k = Math.min(1, most / Math.max(photo.width, photo.height));
  const [w, h] = [Math.round(photo.width * k), Math.round(photo.height * k)];
  const canvas = Object.assign(document.createElement("canvas"), { width: w, height: h });
  const c = canvas.getContext("2d", { willReadFrequently: true });
  c.imageSmoothingQuality = "high";
  c.drawImage(photo, 0, 0, w, h);
  const soft = Object.assign(document.createElement("canvas"), { width: Math.max(2, Math.round(w / SMALL)), height: Math.max(2, Math.round(h / SMALL)) });
  const s = soft.getContext("2d", { willReadFrequently: true });
  s.imageSmoothingQuality = "high";
  s.filter = "blur(1.2px)";
  s.drawImage(canvas, 0, 0, soft.width, soft.height);
  return { w, h, base: c.getImageData(0, 0, w, h), soft: pixels(soft) };
};

/** A colour from a picture between its pixels. */
const read = ({ data, width, height }, x, y, out, round) => {
  if (round) { x = ((x % width) + width) % width; y = ((y % height) + height) % height; } else { x = Math.min(Math.max(x, 0), width - 1.001); y = Math.min(Math.max(y, 0), height - 1.001); }
  const [x0, y0] = [Math.floor(x), Math.floor(y)];
  const x1 = x0 + 1 < width ? x0 + 1 : round ? 0 : x0;
  const y1 = y0 + 1 < height ? y0 + 1 : round ? 0 : y0;
  const [fx, fy] = [x - x0, y - y0];
  const [a, b, c, d] = [(y0 * width + x0) * 4, (y0 * width + x1) * 4, (y1 * width + x0) * 4, (y1 * width + x1) * 4];
  for (let i = 0; i < 4; i += 1) out[i] = (data[a + i] * (1 - fx) + data[b + i] * fx) * (1 - fy) + (data[c + i] * (1 - fx) + data[d + i] * fx) * fy;
};
const bright = (r, g, b) => r * 0.299 + g * 0.587 + b * 0.114;
const long = (a, b, w, h) => Math.hypot((a[0] - b[0]) * w, (a[1] - b[1]) * h);
/** How wide an area is for its height, as it looks in the photo. */
export const shareOf = (quad, w, h) => (long(quad[0], quad[1], w, h) + long(quad[3], quad[2], w, h)) / Math.max(1, long(quad[0], quad[3], w, h) + long(quad[1], quad[2], w, h));

/** The colour that most of an area has: the middle of the values of a few hundred of its pixels. */
const usualColour = ({ base, w }, box, hit) => {
  const found = [[], [], []];
  const step = Math.max(1, Math.round(Math.sqrt(((box[2] - box[0]) * (box[3] - box[1])) / 900)));
  for (let y = box[1]; y < box[3]; y += step) for (let x = box[0]; x < box[2]; x += step) if (hit(x, y)) { const i = (y * w + x) * 4; for (const k of [0, 1, 2]) found[k].push(base.data[i + k]); }
  return found[0].length ? found.map((n) => n.sort((a, b) => a - b)[n.length >> 1]) : [200, 200, 200];
};

/**
 * Paints the areas over the photo. An area: { quad, job, look, colour, second, size, turn, light, front, clear, picture, text, brush }.
 *   size   how large the pattern is, 1 is usual      light  how much shadow of the photo stays, 0 to 1
 *   front  how much of what stands in front is left   brush  [{ x, y, r, keep }] strokes that keep or cover, shares of the width
 */
export const repaint = (ready, areas) => {
  const { w, h, base, soft } = ready;
  const out = new ImageData(new Uint8ClampedArray(base.data), w, h);
  const now = [0, 0, 0, 0];
  const [lamp, side, other, top] = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]];
  for (const a of areas) {
    if (a.off) continue;
    const quad = a.quad.map(([x, y]) => [x * w, y * h]);
    const share = shareOf(a.quad, w, h);
    const [, , way] = jobOf(a.job);
    // Patterns need a real size: a wall or floor is taken as 4 m along its longer side.
    const cm = a.wide || 400;
    const real = share >= 1 ? [cm, cm / share] : [cm * share, cm];
    const flat = planeFrom(quad, way === "tile" ? real : [1, 1]);
    if (!flat) continue;
    const box = [Math.max(0, Math.floor(Math.min(...quad.map((p) => p[0])))), Math.max(0, Math.floor(Math.min(...quad.map((p) => p[1])))), Math.min(w, Math.ceil(Math.max(...quad.map((p) => p[0])))), Math.min(h, Math.ceil(Math.max(...quad.map((p) => p[1]))))];
    const edges = quad.map((p, i) => { const q = quad[(i + 1) % 4]; const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[1] - p[1]) / d, -(q[0] - p[0]) / d, p[0], p[1]]; });
    const turnedBack = quad.reduce((s, p, i) => { const q = quad[(i + 1) % 4]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) > 0 ? -1 : 1;
    /** How far inside the area a point is, in pixels. */
    const depth = (x, y) => { let n = 1e9; for (const [ex, ey, px, py] of edges) n = Math.min(n, ((x - px) * ex + (y - py) * ey) * turnedBack); return n; };
    const usual = usualColour(ready, box, (x, y) => depth(x, y) > 2);
    const middle = Math.max(24, bright(...usual));
    const tint = /^#[0-9a-f]{6}$/i.test(a.colour || "") ? [1, 3, 5].map((i) => parseInt(a.colour.slice(i, i + 2), 16)) : [200, 200, 200];
    const picture = way === "tile" ? pixels(tilePicture(a.job, a.look, a.colour)) : way === "thing" ? pixels(thingPicture(a.job, a.look, a.colour, a.second, share)) : way === "picture" && a.picture ? pixels(a.picture) : way === "words" ? pixels(wordsPicture(a.text, a.colour, a.second, share)) : null;
    if (way === "picture" && !picture) continue;
    const size = a.size || 1;
    const spin = ((a.turn || 0) * Math.PI) / 180;
    const [cos, sin] = [Math.cos(spin), Math.sin(spin)];
    const front = a.front || 0;
    const far = 190 - front * 165; // how different a pixel may be before it counts as standing in front
    const mask = a.brush?.length ? brushed(a.brush, w, h) : null;
    for (let y = box[1]; y < box[3]; y += 1) for (let x = box[0]; x < box[2]; x += 1) {
      const inside = depth(x + 0.5, y + 0.5);
      if (inside <= -0.5) continue;
      let cover = Math.min(1, inside + 0.5) * (1 - (a.clear || 0));
      const i = (y * w + x) * 4;
      const [r, g, b] = [base.data[i], base.data[i + 1], base.data[i + 2]];
      const light = bright(r, g, b);
      const drawn = mask ? mask[(y * w + x) * 4] : 0; // red: 255 always covered, 128 always kept, 0 not brushed
      if (drawn > 60 && drawn < 190) continue;
      if (front > 0 && drawn < 190) {
        // Shadow changes the light but not the hue, so hue counts for more.
        const k = light / middle;
        const hue = Math.abs(r - usual[0] * k) + Math.abs(g - usual[1] * k) + Math.abs(b - usual[2] * k);
        const n = hue * 1.6 + Math.abs(light - middle) * 0.75;
        cover *= Math.min(1, Math.max(0, (far + 22 - n) / 22));
      }
      if (cover <= 0.01) continue;
      read(soft, (x + 0.5) / SMALL - 0.5, (y + 0.5) / SMALL - 0.5, lamp);
      // Beside something dark the soft copy is darker than the surface itself, so the pixel decides there.
      const [round, here] = [bright(lamp[0], lamp[1], lamp[2]) / middle, light / middle];
      const shadow = Math.min(1.7, Math.max(0.12, here > round * 1.1 ? round + (here - round) * Math.min(1, (here / round - 1.1) * 6) : round));
      let keep = 1;
      const [u, v] = flat([x + 0.5, y + 0.5]);
      if (way === "clear") {
        // What is beside the area is drawn across it.
        const at = (pu, pv, into) => { const p = [0, 1].map((n) => (quad[0][n] * (1 - pu) + quad[1][n] * pu) * (1 - pv) + (quad[3][n] * (1 - pu) + quad[2][n] * pu) * pv); read(soft, p[0] / SMALL, p[1] / SMALL, into); };
        at(-0.09, v, side); at(1.09, v, other); at(u, -0.09, top);
        const grain = (Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1;
        for (let n = 0; n < 3; n += 1) now[n] = (side[n] * (1 - u) + other[n] * u) * 0.75 + top[n] * 0.25 + grain * 3;
        cover *= Math.min(1, (inside + 1) / 5);
      } else if (way === "tint") {
        const k = light / middle;
        const lift = k > 1 ? (k - 1) * 90 : 0;
        for (let n = 0; n < 3; n += 1) now[n] = tint[n] * Math.min(k, 1.25) + lift;
      } else if (way === "glass") {
        const glow = Math.max(0, 1 - Math.abs(((u * 1.4 + v * 0.8) % 1) - 0.5) * 5) * 26;
        const how = { clear: 0.22, frost: 0.78, mirror: 0.5 }[a.look] ?? 0.62;
        const from = a.look === "frost" ? lamp : [r, g, b];
        for (let n = 0; n < 3; n += 1) now[n] = (a.look === "clear" || a.look === "frost" ? from[n] * (1 - how) + tint[n] * how : ((from[n] * (1 - how) + 255 * how) * tint[n]) / 255) + glow;
      } else {
        if (way === "tile") {
          const [p, q] = [u - real[0] / 2, v - real[1] / 2];
          read(picture, ((p * cos + q * sin) / size) * 2, ((q * cos - p * sin) / size) * 2, now, true);
        } else {
          read(picture, (a.flip ? 1 - u : u) * picture.width - 0.5, v * picture.height - 0.5, now);
          keep = now[3] / 255;
        }
        const k = 1 + (shadow - 1) * (a.light ?? 0.8);
        // Above the usual light it goes towards white, below it is darkened.
        for (let n = 0; n < 3; n += 1) now[n] = k > 1 ? now[n] + (255 - now[n]) * (k - 1) * 0.55 : now[n] * k;
      }
      cover *= keep;
      for (let n = 0; n < 3; n += 1) out.data[i + n] = out.data[i + n] * (1 - cover) + now[n] * cover;
    }
  }
  return out;
};

const brushed = (strokes, w, h) => {
  const canvas = Object.assign(document.createElement("canvas"), { width: w, height: h });
  const c = canvas.getContext("2d", { willReadFrequently: true });
  for (const { x, y, r, keep } of strokes) { c.fillStyle = keep ? "rgb(128,0,0)" : "rgb(255,0,0)"; c.beginPath(); c.arc(x * w, y * h, r * w, 0, 7); c.fill(); }
  return c.getImageData(0, 0, w, h).data;
};

/** The first or chosen page of a PDF, or a photo, as a canvas. */
export const openPicture = async (file, photoToCanvas) => {
  if (file.type === "application/pdf" || /\.pdf$/i.test(file.name)) {
    const { pdfToCanvases } = await import("./files");
    return (await pdfToCanvases(file, { scale: 2, pages: [0] }))[0];
  }
  return photoToCanvas(file, 2000);
};
