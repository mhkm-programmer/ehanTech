// Fits a flat product drawing onto a photo in perspective. Corners are always
// in the order top left, top right, bottom right, bottom left.

import { boxes } from "./grid";
import { inside } from "./paint";

const clamp = (n, min, max) => Math.min(Math.max(n, min), max);

/** Draws one product, cell by cell when it has rows and columns of its own. */
const drawOne = (product, c, w, h, o) => {
  if (!o.grid || product.cellsInside) {
    product.draw(c, w, h, o);
    return;
  }
  for (const q of boxes(o.grid, [0, 0, w, h]))
    if (q.type !== "space")
      inside(c, q.x, q.y, q.w, q.h, 0, () => {
        c.translate(q.x, q.y);
        (product.cell || product.draw)(c, q.w, q.h, { ...o, grid: null, cell: q, layout: o.style, style: q.type, n: q.n, color: q.color || o.color });
      });
};

/** Copies side by side (`across`) and on top of each other (`up`), `gap` centimetres apart. */
export const copiesOf = ({ across = 1, up = 1, gap = 0 }) => ({ across, up, gap });
export const fullSize = (layer) => {
  const { across, up, gap } = copiesOf(layer);
  const [w, h] = layer.size;
  return [w * across + gap * (across - 1), h * up + gap * (up - 1)];
};

/** Paints a product flat, on a canvas of its own. Sizes are in centimetres. */
export function drawFlat(product, oneW, oneH, options, detail = 1300) {
  const { across, up, gap } = copiesOf(options);
  const [w, h] = fullSize({ ...options, size: [oneW, oneH] });
  const scale = detail / Math.max(w, h);
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(Math.round(w * scale), 2);
  canvas.height = Math.max(Math.round(h * scale), 2);
  const c = canvas.getContext("2d", { willReadFrequently: true });
  c.scale(canvas.width / w, canvas.height / h);
  for (let r = 0; r < up; r++)
    for (let i = 0; i < across; i++) {
      c.save();
      c.translate(i * (oneW + gap), r * (oneH + gap));
      drawOne(product, c, oneW, oneH, options);
      c.restore();
    }
  return canvas;
}

/** Where a product starts, as fractions of the picture. */
export function startQuad(product, w, h, picW, picH, style) {
  if (product.kind === "surface") return product.quad.map((p) => [...p]);
  const [cx, bottom] = product.styleAt?.[style] || product.at;
  const biggest = product.fill || 0.94;
  let k = product.fill ? Infinity : (product.k * picW) / 1200;
  k = Math.min(k, (picW * biggest) / w, (picH * Math.min(biggest, bottom - 0.02)) / h);
  const [fw, fh] = [(w * k) / picW, (h * k) / picH];
  return [[cx - fw / 2, bottom - fh], [cx + fw / 2, bottom - fh], [cx + fw / 2, bottom], [cx - fw / 2, bottom]];
}

/** Stretches a placed product when its size changes, keeping its bottom edge in place. */
export function resizeQuad(quad, byWidth, byHeight) {
  const x = (quad[2][0] + quad[3][0]) / 2;
  const y = (quad[2][1] + quad[3][1]) / 2;
  return quad.map(([px, py]) => [x + (px - x) * byWidth, y + (py - y) * byHeight]);
}

/** True when the four corners make a proper, un-crossed shape. */
export function isValidQuad(quad) {
  return quad.every((p, i) => {
    const [q, r] = [quad[(i + 1) % 4], quad[(i + 2) % 4]];
    return (q[0] - p[0]) * (r[1] - q[1]) - (q[1] - p[1]) * (r[0] - q[0]) > 0.0004;
  });
}

// Matrix that turns a picture pixel into a position (0 to 1) on the product.
function inverseProjection([[x0, y0], [x1, y1], [x2, y2], [x3, y3]]) {
  const [dx1, dx2, sx] = [x1 - x2, x3 - x2, x0 - x1 + x2 - x3];
  const [dy1, dy2, sy] = [y1 - y2, y3 - y2, y0 - y1 + y2 - y3];
  const det = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / det;
  const h = (dx1 * sy - sx * dy1) / det;
  const [a, b, c] = [x1 - x0 + g * x1, x3 - x0 + h * x3, x0];
  const [d, e, f] = [y1 - y0 + g * y1, y3 - y0 + h * y3, y0];
  return [e - f * h, c * h - b, b * f - c * e, f * g - d, a - c * g, c * d - a * f, d * h - e * g, b * g - a * h, a * e - b * d];
}

/**
 * Fits `flat` (pixels) to `quad`, given in pixels of a W x H photo.
 * Returns { canvas, x, y }: the picture and where it goes, or null if it is out of view.
 * light: 0 to 1, how much of the photo's own light a surface keeps.
 * photo: the photo's pixels, read when `light` is used.
 * fine:  smoother edges, four times slower. Left off while dragging.
 */
export function warp(flat, quad, W, H, { light = 0, photo, fine }) {
  const { width: fw, height: fh, data: src } = flat;
  const m = inverseProjection(quad);
  const xs = quad.map((p) => p[0]);
  const ys = quad.map((p) => p[1]);
  const left = clamp(Math.floor(Math.min(...xs)), 0, W);
  const right = clamp(Math.ceil(Math.max(...xs)), 0, W);
  const top = clamp(Math.floor(Math.min(...ys)), 0, H);
  const bottom = clamp(Math.ceil(Math.max(...ys)), 0, H);
  if (right <= left || bottom <= top) return null;
  const canvas = document.createElement("canvas");
  canvas.width = right - left;
  canvas.height = bottom - top;
  const c = canvas.getContext("2d", { willReadFrequently: true });
  const out = c.createImageData(canvas.width, canvas.height);
  const { data } = out;
  const offsets = fine ? [[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]] : [[0.5, 0.5]];
  const brightness = (i) => photo.data[i] * 0.3 + photo.data[i + 1] * 0.59 + photo.data[i + 2] * 0.11;

  let average = 0;
  if (light) {
    let [sum, n] = [0, 0];
    for (let y = top; y < bottom; y += 6)
      for (let x = left; x < right; x += 6) {
        const w = m[6] * x + m[7] * y + m[8];
        const u = (m[0] * x + m[1] * y + m[2]) / w;
        const v = (m[3] * x + m[4] * y + m[5]) / w;
        if (u >= 0 && u < 1 && v >= 0 && v < 1) {
          sum += brightness((y * W + x) * 4);
          n++;
        }
      }
    average = Math.max(n ? sum / n : 128, 20);
  }

  for (let y = top; y < bottom; y++)
    for (let x = left; x < right; x++) {
      let [r, g, b, a] = [0, 0, 0, 0];
      for (const [ox, oy] of offsets) {
        const [px, py] = [x + ox, y + oy];
        const w = m[6] * px + m[7] * py + m[8];
        const u = (m[0] * px + m[1] * py + m[2]) / w;
        const v = (m[3] * px + m[4] * py + m[5]) / w;
        if (u < 0 || u >= 1 || v < 0 || v >= 1) continue;
        const i = (((v * fh) | 0) * fw + ((u * fw) | 0)) * 4;
        const alpha = src[i + 3];
        r += src[i] * alpha;
        g += src[i + 1] * alpha;
        b += src[i + 2] * alpha;
        a += alpha;
      }
      if (!a) continue;
      const i = ((y - top) * canvas.width + x - left) * 4;
      const shade = light ? 1 + (clamp(brightness((y * W + x) * 4) / average, 0.35, 1.35) - 1) * light : 1;
      data[i] = (r / a) * shade;
      data[i + 1] = (g / a) * shade;
      data[i + 2] = (b / a) * shade;
      data[i + 3] = a / offsets.length;
    }
  c.putImageData(out, 0, 0);
  return { canvas, x: left, y: top };
}

/** A soft shadow on the ground under a standing product. */
export function groundShadow(c, quad, opacity = 1) {
  const [br, bl] = [quad[2], quad[3]];
  const width = Math.hypot(br[0] - bl[0], br[1] - bl[1]);
  c.save();
  c.globalAlpha = opacity;
  c.translate((br[0] + bl[0]) / 2, (br[1] + bl[1]) / 2);
  c.rotate(Math.atan2(br[1] - bl[1], br[0] - bl[0]));
  c.scale(1, 0.09);
  const g = c.createRadialGradient(0, 0, width * 0.25, 0, 0, width * 0.56);
  g.addColorStop(0, "rgba(20,15,10,.5)");
  g.addColorStop(1, "rgba(20,15,10,0)");
  c.fillStyle = g;
  c.fillRect(-width, -width, width * 2, width * 2);
  c.restore();
}
