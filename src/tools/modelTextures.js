// Surfaces for the 3D maker, painted once and used by every part of that material: wood
// grain, marble veins, cloth, brick. They are near white, so the part's colour tints them,
// and each repeats without a seam. No picture files are loaded.

import * as THREE from "three";

const N = 256;
/** Smooth noise from 0 to 1 that repeats every `px` and `py` cells. */
const noise = (seed) => {
  const at = (i, j) => { const n = Math.sin(i * 127.1 + j * 311.7 + seed * 74.7) * 43758.5453; return n - Math.floor(n); };
  return (x, y, px, py) => {
    const [i, j] = [Math.floor(x), Math.floor(y)];
    const [fx, fy] = [x - i, y - j].map((f) => f * f * (3 - 2 * f));
    const p = (a, b) => at(((a % px) + px) % px, ((b % py) + py) % py);
    return (p(i, j) * (1 - fx) + p(i + 1, j) * fx) * (1 - fy) + (p(i, j + 1) * (1 - fx) + p(i + 1, j + 1) * fx) * fy;
  };
};
/** Several sizes of the noise on top of each other; `u`, `v` run from 0 to 1. */
const layered = (f, u, v, px, py, times = 4) => {
  let [sum, share, all] = [0, 1, 0];
  for (let k = 0; k < times; k += 1) {
    sum += f(u * px, v * py, px, py) * share;
    all += share;
    share /= 2;
    px *= 2;
    py *= 2;
  }
  return sum / all;
};

/** Each gives brightness from 0 to 1 at u, v. The first number is how many cm one repeat covers. */
const kinds = {
  // The grain runs along u.
  wood: [70, 0.25, (u, v, f) => {
    const bend = layered(f, u, v, 2, 3, 3) * 0.5;
    const rings = 0.5 + 0.5 * Math.sin((v + bend * 0.16) * Math.PI * 2 * 9);
    return 0.72 + 0.17 * rings * layered(f, u, v, 2, 10, 2) + 0.17 * f(u * 6, v * 96, 6, 96);
  }],
  marble: [150, 0, (u, v, f) => {
    const vein = (s) => 1 - Math.abs(2 * layered(f, u + s, v, 3, 3, 5) - 1);
    return 1 - 0.42 * vein(0) ** 14 - 0.14 * vein(0.37) ** 6 - 0.05 * layered(f, u, v, 5, 5, 2);
  }],
  chips: [40, 0, (u, v, f) => 0.62 + 0.3 * f(u * 60, v * 60, 60, 60) + 0.14 * (f(u * 34, v * 34, 34, 34) > 0.72)],
  stone: [120, 0.4, (u, v, f) => 0.84 + 0.12 * layered(f, u, v, 5, 5, 4) + 0.05 * f(u * 110, v * 110, 110, 110)],
  brick: [64, 2.5, (u, v, f) => {
    const row = Math.floor(v * 8);
    const [x, y] = [(u * 3 + (row % 2) / 2) % 1, (v * 8) % 1];
    if (x < 0.035 || y < 0.1) return 1.5; // mortar, lighter than the brick
    return 0.72 + 0.26 * f(Math.floor(u * 3 + (row % 2) / 2) * 7.3 + 0.5, row * 3.1 + 0.5, 97, 97) + 0.12 * f(u * 70, v * 70, 70, 70);
  }],
  tile: [60, 1.2, (u, v, f) => (Math.min((u * 2) % 1, (v * 2) % 1) < 0.018 ? 0.62 : 0.95 + 0.05 * layered(f, u, v, 4, 4, 2))],
  weave: [6, 0.8, (u, v, f) => 0.8 + 0.1 * Math.sin(u * Math.PI * 2 * 16) * Math.sin(v * Math.PI * 2 * 16) + 0.14 * f(u * 48, v * 48, 48, 48)],
  leather: [22, 1, (u, v, f) => 0.8 + 0.26 * Math.abs(2 * layered(f, u, v, 22, 22, 2) - 1)],
  rattan: [12, 2.5, (u, v) => { const flip = (Math.floor(u * 4) + Math.floor(v * 4)) % 2; const [a, b] = flip ? [u, v] : [v, u]; return 0.55 + 0.4 * Math.abs(Math.sin(a * Math.PI * 4)) ** 0.5 - 0.1 * Math.abs(Math.sin(b * Math.PI * 16)); }],
  brushed: [50, 0, (u, v, f) => 0.93 + 0.07 * f(u * 3, v * 120, 3, 120)],
  grass: [70, 3, (u, v, f) => 0.42 + 0.62 * f(u * 100, v * 100, 100, 100) * (0.6 + 0.4 * layered(f, u, v, 6, 6, 2))],
  sand: [160, 0.8, (u, v, f) => 0.86 + 0.07 * Math.sin((v * 9 + layered(f, u, v, 3, 3, 3) * 1.6) * Math.PI * 2) + 0.08 * f(u * 120, v * 120, 120, 120)],
};

const made = new Map();
/** { map, bump, cm } for a surface, or null for a plain one. */
export const surface = (name) => {
  if (!kinds[name]) return null;
  if (!made.has(name)) {
    const [cm, bump, light] = kinds[name];
    const f = noise(name.length * 3.7);
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = N;
    const c = canvas.getContext("2d");
    const image = c.createImageData(N, N);
    for (let y = 0; y < N; y += 1)
      for (let x = 0; x < N; x += 1) {
        const n = Math.min(Math.max(light(x / N, y / N, f), 0), 1) * 255;
        image.data.set([n, n, n, 255], (y * N + x) * 4);
      }
    c.putImageData(image, 0, 0);
    const texture = (colour) => {
      const t = new THREE.CanvasTexture(canvas);
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.anisotropy = 8;
      if (colour) t.colorSpace = THREE.SRGBColorSpace;
      return t;
    };
    made.set(name, { map: texture(true), bump: bump ? texture(false) : null, bumpScale: bump, cm });
  }
  return made.get(name);
};
