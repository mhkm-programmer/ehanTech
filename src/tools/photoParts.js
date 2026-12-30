// The parts of a photo: a wall, a floor, a sofa, a door. The photo is cut into small pieces of
// one colour once, and a tap joins the pieces round it that belong together. A chosen part is a
// mask { w, h, data } with 1 where it is. Used by PhotoRedesign.jsx and redesign.js.

import { planeFrom } from "./measureVision";

const labOf = (r, g, b) => {
  const [x, y, z] = [r, g, b].map((n) => { n /= 255; return n > 0.04045 ? ((n + 0.055) / 1.055) ** 2.4 : n / 12.92; });
  const f = (n) => (n > 0.008856 ? Math.cbrt(n) : 7.787 * n + 16 / 116);
  const [a, c, d] = [f((x * 0.4124 + y * 0.3576 + z * 0.1805) / 0.95047), f(x * 0.2126 + y * 0.7152 + z * 0.0722), f((x * 0.0193 + y * 0.1192 + z * 0.9505) / 1.08883)];
  return [(116 * c - 16) * 0.75, 500 * (a - c), 200 * (c - d)]; // light counts for less: a shadow is still the same wall
};

/** Cuts a photo into pieces: { w, h, label, mean, size, near } with near[i] = Map(piece beside it, how strong the edge between them is). */
export const piecesOf = (photo) => {
  const k = Math.min(1, 460 / Math.max(photo.width, photo.height));
  const [w, h] = [Math.max(2, Math.round(photo.width * k)), Math.max(2, Math.round(photo.height * k))];
  const canvas = Object.assign(document.createElement("canvas"), { width: w, height: h });
  const c = canvas.getContext("2d", { willReadFrequently: true });
  c.imageSmoothingQuality = "high";
  c.filter = "blur(0.7px)";
  c.drawImage(photo, 0, 0, w, h);
  const { data } = c.getImageData(0, 0, w, h);
  const n = w * h;
  const lab = new Float32Array(n * 3);
  for (let i = 0; i < n; i += 1) lab.set(labOf(data[i * 4], data[i * 4 + 1], data[i * 4 + 2]), i * 3);
  const apart = (a, b) => Math.hypot(lab[a * 3] - lab[b * 3], lab[a * 3 + 1] - lab[b * 3 + 1], lab[a * 3 + 2] - lab[b * 3 + 2]);
  // How much the colour changes across each pixel, looked at over a few of them: an edge in a photo is never sharp.
  const slope = new Float32Array(n);
  for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) { const [l, r2, t, b] = [Math.max(0, x - 2), Math.min(w - 1, x + 2), Math.max(0, y - 2), Math.min(h - 1, y + 2)]; slope[y * w + x] = Math.max(apart(y * w + l, y * w + r2), apart(t * w + x, b * w + x)); }
  const gap = (a, b) => apart(a, b) * 0.5 + Math.max(slope[a], slope[b]) * 0.8;

  // Neighbours are joined from the most alike to the least, as long as the step is small for the piece.
  const [from, to, step] = [new Uint32Array(n * 2), new Uint32Array(n * 2), new Float32Array(n * 2)];
  let edges = 0;
  const link = (a, b) => { from[edges] = a; to[edges] = b; step[edges] = gap(a, b); edges += 1; };
  for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) { const i = y * w + x; if (x + 1 < w) link(i, i + 1); if (y + 1 < h) link(i, i + w); }
  const order = new Uint32Array(edges).map((_, i) => i).sort((a, b) => step[a] - step[b]);
  const parent = new Int32Array(n).map((_, i) => i);
  const count = new Int32Array(n).fill(1);
  const inner = new Float32Array(n);
  const root = (i) => { while (parent[i] !== i) { parent[i] = parent[parent[i]]; i = parent[i]; } return i; };
  const join = (a, b, s) => { const [p, q] = count[a] > count[b] ? [a, b] : [b, a]; parent[q] = p; count[p] += count[q]; inner[p] = Math.max(inner[p], inner[q], s); };
  const LOOSE = 90;
  for (const e of order) { const [a, b] = [root(from[e]), root(to[e])]; if (a !== b && step[e] <= Math.min(inner[a] + LOOSE / count[a], inner[b] + LOOSE / count[b])) join(a, b, step[e]); }
  const least = Math.max(12, Math.round(n / 7000));
  for (const e of order) { const [a, b] = [root(from[e]), root(to[e])]; if (a !== b && (count[a] < least || count[b] < least)) join(a, b, 0); }

  const names = new Map();
  const label = new Int32Array(n);
  const [mean, size, near] = [[], [], []];
  for (let i = 0; i < n; i += 1) {
    const r = root(i);
    if (!names.has(r)) { names.set(r, names.size); mean.push([0, 0, 0]); size.push(0); near.push(new Map()); }
    const p = names.get(r);
    label[i] = p; size[p] += 1;
    for (let q = 0; q < 3; q += 1) mean[p][q] += lab[i * 3 + q];
  }
  mean.forEach((m, p) => m.forEach((_, q) => { m[q] /= size[p]; }));
  for (let e = 0; e < edges; e += 1) {
    const [a, b] = [label[from[e]], label[to[e]]];
    if (a === b) continue;
    for (const [p, q] of [[a, b], [b, a]]) { const was = near[p].get(q) || [0, 0]; near[p].set(q, [was[0] + step[e], was[1] + 1]); }
  }
  // A soft edge has only small steps, so the colours on both sides of it count too.
  near.forEach((m, p) => { for (const [q, [sum, times]] of m) m.set(q, Math.max(sum / times, 0.85 * Math.hypot(...mean[p].map((v, i) => v - mean[q][i])))); });
  return { w, h, label, mean, size, near };
};

/** The part that a point (shares of the photo) belongs to. `reach` from 0 to 1: how much round it is taken along. */
export const partAt = (pieces, [x, y], reach) => {
  const { w, h, label, mean, size, near } = pieces;
  const [px, py] = [Math.min(Math.max(Math.floor(x * w), 0), w - 1), Math.min(Math.max(Math.floor(y * h), 0), h - 1)];
  const first = label[py * w + px];
  const [far, edge] = [3 + reach * 42, 1.2 + reach * 17];
  const inPart = new Set([first]);
  const heart = [...mean[first]];
  let total = size[first];
  const waiting = new Map(near[first]);
  const away = (p) => Math.hypot(...mean[p].map((v, i) => v - heart[i]));
  for (;;) {
    let best = [1, null];
    for (const [p, strong] of waiting) { const s = Math.max(away(p) / far, strong / edge); if (s < best[0]) best = [s, p]; }
    const p = best[1];
    if (p === null) break;
    waiting.delete(p); inPart.add(p);
    for (let i = 0; i < 3; i += 1) heart[i] = (heart[i] * total + mean[p][i] * size[p]) / (total + size[p]);
    total += size[p];
    // A sliver along an edge is taken in, but nothing is reached across it.
    if (size[p] < (w * h) / 500) continue;
    for (const [q, strong] of near[p]) if (!inPart.has(q)) waiting.set(q, Math.min(strong, waiting.get(q) ?? Infinity));
  }
  const data = new Uint8Array(w * h);
  for (let i = 0; i < data.length; i += 1) if (inPart.has(label[i])) data[i] = 1;
  return tidy({ w, h, data });
};

const only = ({ w, h, label }, take) => ({ w, h, data: new Uint8Array(w * h).map((_, i) => (take(label[i], i) ? 1 : 0)) });
/** One piece alone. */
export const pieceAt = (pieces, piece) => only(pieces, (p) => p === piece);
/** What lies inside a loop drawn round it: the pieces that are mostly inside. */
export const insideLoop = (pieces, loop) => {
  const drawn = maskOf(loop, pieces.w, pieces.h);
  const held = new Float64Array(pieces.size.length);
  drawn.data.forEach((v, i) => { held[pieces.label[i]] += v; });
  const mask = tidy(only(pieces, (p) => held[p] > pieces.size[p] * 0.6));
  // Something of one colour with its background cannot be told from it: then the loop itself is the part.
  if (amount(mask) < amount(drawn) * 0.12) return drawn;
  // Long pieces that run on past the line are cut a little outside it.
  const mid = [0, 1].map((n) => loop.reduce((s, p) => s + p[n], 0) / loop.length);
  const round = maskOf(loop.map((p) => p.map((v, n) => mid[n] + (v - mid[n]) * 1.06)), pieces.w, pieces.h);
  mask.data.forEach((v, i) => { if (!round.data[i]) mask.data[i] = 0; });
  return mask;
};

/** Closes small holes, such as a lamp switch on a wall. */
const tidy = (mask) => {
  const { w, h, data } = mask;
  const seen = new Uint8Array(data);
  const most = (w * h) / 900;
  for (let i = 0; i < data.length; i += 1) {
    if (seen[i]) continue;
    const list = [i]; seen[i] = 1; let open = false;
    for (let n = 0; n < list.length; n += 1) {
      const p = list[n]; const x = p % w;
      if (x === 0 || x === w - 1 || p < w || p >= w * (h - 1)) open = true;
      for (const q of [x > 0 && p - 1, x < w - 1 && p + 1, p >= w && p - w, p < w * (h - 1) && p + w]) if (q !== false && !seen[q]) { seen[q] = 1; list.push(q); }
    }
    if (!open && list.length < most) for (const p of list) data[p] = 1;
  }
  return mask;
};

export const both = (a, b, add = true) => { if (!a) return add ? b : null; return { ...a, data: a.data.map((v, i) => (add ? v | b.data[i] : v & (b.data[i] ^ 1))) }; };
export const amount = (mask) => { let n = 0; for (const v of mask.data) n += v; return n; };
export const has = (mask, [x, y]) => x >= 0 && y >= 0 && x < 1 && y < 1 && mask.data[Math.floor(y * mask.h) * mask.w + Math.floor(x * mask.w)] === 1;
/** Four corners as a mask of the same size as the pieces. */
export const maskOf = (quad, w, h) => {
  const canvas = Object.assign(document.createElement("canvas"), { width: w, height: h });
  const c = canvas.getContext("2d", { willReadFrequently: true });
  c.beginPath(); quad.forEach(([x, y]) => c.lineTo(x * w, y * h)); c.closePath(); c.fill();
  const { data } = c.getImageData(0, 0, w, h);
  return { w, h, data: new Uint8Array(w * h).map((_, i) => (data[i * 4 + 3] > 127 ? 1 : 0)) };
};
/** [left, top, right, bottom] in shares. */
export const boxOf = ({ w, h, data }) => { let [a, b, c, d] = [w, h, 0, 0]; for (let i = 0; i < data.length; i += 1) if (data[i]) { const [x, y] = [i % w, (i / w) | 0]; a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x + 1); d = Math.max(d, y + 1); } return [a / w, b / h, c / w, d / h]; };

/** Four corners for a part: those of a door or wall as it is seen, or a plane that runs away for a floor or ceiling. */
export const cornersOf = (mask, job) => {
  const [a, b, c, d] = boxOf(mask);
  if (job === "floor") return [[a - 0.05, b], [c + 0.05, b], [c + 0.4, d + 0.04], [a - 0.4, d + 0.04]];
  if (job === "ceiling") return [[a - 0.4, b - 0.04], [c + 0.4, b - 0.04], [c + 0.05, d], [a - 0.05, d]];
  const best = [[1e9], [1e9], [1e9], [1e9]];
  const { w, h, data } = mask;
  for (let i = 0; i < data.length; i += 1) {
    if (!data[i]) continue;
    const [x, y] = [(i % w) / w, ((i / w) | 0) / h];
    const [p, q] = [(x - a) / (c - a), (y - b) / (d - b)];
    [p + q, 1 - p + q, 2 - p - q, p + 1 - q].forEach((s, n) => { if (s < best[n][0]) best[n] = [s, x + (n === 1 || n === 2 ? 1 / w : 0), y + (n > 1 ? 1 / h : 0)]; });
  }
  const quad = best.map(([, x, y]) => [x, y]);
  // A round or ragged part has no clear corners: its frame is used.
  const area = Math.abs(quad.reduce((s, p, i) => { const q = quad[(i + 1) % 4]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
  const wide = (c - a) * (d - b);
  return area > wide * 0.45 && planeFrom(quad.map(([x, y]) => [x * w, y * h]), [1, 1]) ? quad : [[a, b], [c, b], [c, d], [a, d]];
};

/** Cuts a mask in two: "across" (left and right), "down" (above and below), or into the pieces that do not touch. */
export const cutMask = (mask, quad, how) => {
  const { w, h, data } = mask;
  if (how === "pieces") {
    const seen = new Uint8Array(data.length);
    const all = [];
    for (let i = 0; i < data.length; i += 1) {
      if (!data[i] || seen[i]) continue;
      const list = [i]; seen[i] = 1;
      for (let n = 0; n < list.length; n += 1) { const p = list[n]; const x = p % w; for (const q of [x > 0 && p - 1, x < w - 1 && p + 1, p >= w && p - w, p < w * (h - 1) && p + w]) if (q !== false && data[q] && !seen[q]) { seen[q] = 1; list.push(q); } }
      all.push(list);
    }
    const big = all.filter((l) => l.length > Math.max(20, (w * h) / 4000)).sort((a, b) => b.length - a.length).slice(0, 8);
    return big.map((l) => { const next = new Uint8Array(data.length); for (const p of l) next[p] = 1; return { w, h, data: next }; });
  }
  const flat = planeFrom(quad.map(([x, y]) => [x * w, y * h]), [1, 1]);
  const [a, b, c, d] = boxOf(mask);
  const first = new Uint8Array(data.length);
  const second = new Uint8Array(data.length);
  for (let i = 0; i < data.length; i += 1) if (data[i]) { const [x, y] = [i % w, (i / w) | 0]; const [u, v] = flat ? flat([x, y]) : [(x / w - a) / (c - a), (y / h - b) / (d - b)]; ((how === "across" ? u : v) < 0.5 ? first : second)[i] = 1; }
  return [first, second].map((next) => ({ w, h, data: next })).filter((m) => amount(m) > 8);
};

const lines = new WeakMap();
/** The outline of a mask as an SVG path, in a drawing `wide` by `high`. */
export const outlineOf = (mask, wide, high) => {
  if (lines.has(mask)) return lines.get(mask);
  const { w, h, data } = mask;
  const at = (x, y) => (x >= 0 && y >= 0 && x < w && y < h ? data[y * w + x] : 0);
  // Every side between inside and outside, with the inside on the right hand.
  const next = new Map();
  const put = (a, b, c, d) => { const key = b * (w + 1) + a; if (next.has(key)) next.get(key).push([c, d]); else next.set(key, [[c, d]]); };
  for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) if (at(x, y)) {
    if (!at(x, y - 1)) put(x, y, x + 1, y);
    if (!at(x + 1, y)) put(x + 1, y, x + 1, y + 1);
    if (!at(x, y + 1)) put(x + 1, y + 1, x, y + 1);
    if (!at(x - 1, y)) put(x, y + 1, x, y);
  }
  let path = "";
  for (const [key, ends] of next) while (ends.length) {
    const loop = [[key % (w + 1), Math.floor(key / (w + 1))]];
    let to = ends.pop();
    while (to && !(to[0] === loop[0][0] && to[1] === loop[0][1])) { loop.push(to); to = next.get(to[1] * (w + 1) + to[0])?.pop(); }
    if (loop.length < 8) continue;
    // The middle of every few steps, so the line is smooth and not a staircase.
    const every = loop.length > 60 ? 3 : 2;
    const soft = [];
    for (let i = 0; i < loop.length; i += every) { const some = [0, 1, 2, 3].map((n) => loop[(i + n) % loop.length]); soft.push([some.reduce((s, p) => s + p[0], 0) / 4, some.reduce((s, p) => s + p[1], 0) / 4]); }
    path += `M${soft.map(([x, y]) => `${((x / w) * wide).toFixed(1)} ${((y / h) * high).toFixed(1)}`).join("L")}Z`;
  }
  lines.set(mask, path);
  return path;
};

const edges = new WeakMap();
/** A mask with a soft edge, 0 to 1, read between its pixels: soft(x, y) in shares. */
export const softly = (mask) => {
  if (!edges.has(mask)) {
    const { w, h, data } = mask;
    const out = new Float32Array(w * h);
    for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) { let [sum, n] = [0, 0]; for (let j = -1; j < 2; j += 1) for (let i = -1; i < 2; i += 1) { const [p, q] = [Math.min(Math.max(x + i, 0), w - 1), Math.min(Math.max(y + j, 0), h - 1)]; const k = i && j ? 1 : i || j ? 2 : 4; sum += data[q * w + p] * k; n += k; } out[y * w + x] = sum / n; }
    edges.set(mask, out);
  }
  const { w, h } = mask;
  const field = edges.get(mask);
  return (x, y) => {
    const [px, py] = [Math.min(Math.max(x * w - 0.5, 0), w - 1.001), Math.min(Math.max(y * h - 0.5, 0), h - 1.001)];
    const [x0, y0] = [px | 0, py | 0];
    const [fx, fy] = [px - x0, py - y0];
    const i = y0 * w + x0;
    return (field[i] * (1 - fx) + field[i + 1] * fx) * (1 - fy) + (field[i + w] * (1 - fx) + field[i + w + 1] * fx) * fy;
  };
};
