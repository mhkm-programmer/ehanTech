// Fits a design to the customer's photo: finds where the floor meets the wall,
// sets products on it at a believable size, and matches the light of the photo.

import { products } from "./products";
import { indoor } from "./scenes";
import { fullSize } from "./render";

const clamp = (n, min, max) => Math.min(Math.max(n, min), max);
const BANDS = 16;

/** The photo made small, as grey values from 0 to 1. */
const shrink = (photo) => {
  const w = 160;
  const h = Math.max(Math.round((photo.height / photo.width) * w), 40);
  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = [w, h];
  const c = canvas.getContext("2d", { willReadFrequently: true });
  c.drawImage(photo, 0, 0, w, h);
  const { data } = c.getImageData(0, 0, w, h);
  return { w, h, data };
};

/**
 * The strongest near-level line between `from` and `to` (shares of the height).
 * Returns its height at the left and right edge, or null when none is clear.
 */
const levelLine = ({ w, h, data }, from, to) => {
  const bandW = w / BANDS;
  const points = [];
  for (let b = 0; b < BANDS; b++) {
    const means = [];
    for (let y = 0; y < h; y++) {
      let sum = [0, 0, 0];
      for (let x = Math.floor(b * bandW); x < (b + 1) * bandW; x++) {
        const i = (y * w + x) * 4;
        sum = sum.map((v, k) => v + data[i + k]);
      }
      means.push(sum.map((v) => v / bandW / 255));
    }
    const found = [];
    for (let y = Math.max(Math.round(from * h), 2); y < Math.min(to * h, h - 2); y++) {
      const step = [0, 1, 2].reduce((s, k) => s + Math.abs(means[y + 1][k] + means[y + 2][k] - means[y - 1][k] - means[y - 2][k]), 0) / 6;
      found.push([step, y / h]);
    }
    found.sort((p, q) => q[0] - p[0]);
    for (const [strong, y] of found.slice(0, 5)) if (strong > 0.035) points.push([(b + 0.5) / BANDS, y, strong]);
  }
  // Try the line through every two points; the one most bands agree with wins.
  let best = null;
  for (const [x0, y0] of points)
    for (const [x1, y1] of points) {
      if (x1 - x0 < 0.25) continue;
      const slope = (y1 - y0) / (x1 - x0);
      if (Math.abs(slope) > 0.22) continue;
      const near = new Map();
      for (const [x, y, strong] of points) if (Math.abs(y0 + slope * (x - x0) - y) < 0.018) near.set(x, Math.max(near.get(x) || 0, Math.min(strong, 0.25)));
      const score = [...near.values()].reduce((a, v) => a + 0.05 + v, 0);
      if (!best || score > best.score) best = { score, bands: near.size, line: [y0 - slope * x0, y0 + slope * (1 - x0)] };
    }
  return best && best.bands >= BANDS * 0.45 ? best.line : null;
};

/** { floor, ceiling }: each [left, right] as shares of the height, or null. */
export const readRoom = (photo) => {
  const small = shrink(photo);
  return { floor: levelLine(small, 0.5, 0.93), ceiling: levelLine(small, 0.03, 0.36) };
};

/** Corrections that bring a product to the light and warmth of the photo round it. */
export const matchLight = (photo, quad) => {
  const { w, h, data } = shrink(photo);
  const [xs, ys] = [0, 1].map((k) => quad.map((p) => p[k]));
  const [l, r] = [clamp(Math.min(...xs) - 0.08, 0, 0.9), clamp(Math.max(...xs) + 0.08, 0.1, 1)];
  const [t, b] = [clamp(Math.min(...ys) - 0.08, 0, 0.9), clamp(Math.max(...ys) + 0.08, 0.1, 1)];
  let [red, green, blue, n] = [0, 0, 0, 0];
  for (let y = Math.floor(t * h); y < b * h; y++)
    for (let x = Math.floor(l * w); x < r * w; x++) {
      const i = (Math.min(y, h - 1) * w + Math.min(x, w - 1)) * 4;
      [red, green, blue, n] = [red + data[i], green + data[i + 1], blue + data[i + 2], n + 1];
    }
  const bright = (red * 0.3 + green * 0.59 + blue * 0.11) / n / 255;
  const round = (v) => Math.round(v * 20) / 20;
  return { brightness: round(clamp((bright - 0.68) * 0.55, -0.35, 0.1)), contrast: 0, colour: round(clamp((bright - 0.6) * 0.3, -0.15, 0)), warmth: round(clamp(((red - blue) / n / 255) * 1.1, -0.3, 0.35)) };
};

const mix = ([a, b], x) => a + (b - a) * x;

/** Where one product goes in the photo, given its room lines. */
const placeIn = (l, photo, { floor, ceiling }) => {
  const p = products[l.name];
  const line = floor || [0.74, 0.74];
  if (p.kind === "surface") {
    if (l.name === "floor") return [[0, line[0]], [1, line[1]], [1.35, 1.02], [-0.35, 1.02]];
    if (l.name === "ceiling") return ceiling ? [[-0.35, -0.02], [1.35, -0.02], [1, ceiling[1]], [0, ceiling[0]]] : l.quad;
    const top = ceiling || [0, 0];
    return [[0, top[0]], [1, top[1]], [1, line[1]], [0, line[0]]];
  }
  if (!indoor.includes(p.scene)) return l.quad;
  const [w, h] = fullSize(l);
  const cx = clamp((l.quad[0][0] + l.quad[1][0] + l.quad[2][0] + l.quad[3][0]) / 4, 0.1, 0.9);
  const wall = mix(line, cx);
  // Pixels per centimetre at the wall: from a room height of 2.8 m when both lines
  // are seen, otherwise from a camera held at 1.5 m with the horizon half way up.
  let k = ceiling ? ((wall - mix(ceiling, cx)) * photo.height) / 280 : (Math.max(wall - 0.5, 0.12) * photo.height) / 150;
  const stands = (p.styleAt?.[l.style] || p.at)[1] > 0.7;
  let bottom = (l.quad[2][1] + l.quad[3][1]) / 2;
  if (stands) {
    const out = (l.depth || 0) >= 35 ? clamp((l.depth / 260) * (1 - wall), 0.03, 0.2) : 0.005;
    bottom = Math.min(wall + out, 0.985);
    k *= Math.max((bottom - 0.35) / (wall - 0.35), 1);
  } else if (ceiling) bottom = Math.max(mix(ceiling, cx), 0) + ((l.name === "lights" ? h : h + 20) * k) / photo.height;
  k = Math.min(k, (photo.width * 0.94) / w, (photo.height * (bottom - 0.015)) / h);
  const [fw, fh] = [(w * k) / photo.width, (h * k) / photo.height];
  const x = clamp(cx, fw / 2 + 0.01, 0.99 - fw / 2);
  // Kept level even where the wall runs away at an angle: tilted furniture looks wrong.
  return [[x - fw / 2, bottom - fh], [x + fw / 2, bottom - fh], [x + fw / 2, bottom], [x - fw / 2, bottom]];
};

/** Every product of a design, fitted to the photo. Locked ones stay as they are. */
export const fitToPhoto = (layers, photo) => {
  const room = readRoom(photo);
  return layers.map((l) => {
    if (l.type !== "product" || l.locked) return l;
    const quad = placeIn(l, photo, room);
    const look = products[l.name].kind === "surface" ? l.look : matchLight(photo, quad);
    return { ...l, quad, look, shadow: products[l.name].kind === "surface" || l.shadow ? l.shadow : 0.25 };
  });
};
