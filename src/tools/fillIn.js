/*
 * Fills the place of something taken out of a photo with what is around it: floor
 * goes on as floor, wall as wall. Small squares of the photo are matched and
 * copied, first on a small copy of the photo and then on finer ones.
 */
const R = 3; // a square is 7 by 7 dots

/** Half the size. A dot is known only when all four of its dots are. */
const half = (big) => {
  const [w, h] = [big.w >> 1, big.h >> 1];
  const small = { w, h, data: new Float32Array(w * h * 3), hole: new Uint8Array(w * h) };
  for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) {
    const i = y * w + x;
    for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
      const j = (y * 2 + dy) * big.w + x * 2 + dx;
      if (big.hole[j]) small.hole[i] = 1;
      for (let n = 0; n < 3; n += 1) small.data[i * 3 + n] += big.data[j * 3 + n] / 4;
    }
  }
  return small;
};

const reachOf = ({ w, h, hole }) => {
  // How many missing dots each square holds, by running sums.
  const sum = new Int32Array((w + 1) * (h + 1));
  for (let y = 0; y < h; y += 1) for (let x = 0, row = 0; x < w; x += 1) { row += hole[y * w + x]; sum[(y + 1) * (w + 1) + x + 1] = sum[y * (w + 1) + x + 1] + row; }
  const near = new Uint8Array(w * h); // 1: a good square to copy from, 2: a square to fill
  for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) {
    const [a, b, c, d] = [Math.max(0, x - R), Math.max(0, y - R), Math.min(w, x + R + 1), Math.min(h, y + R + 1)];
    const missing = sum[d * (w + 1) + c] - sum[b * (w + 1) + c] - sum[d * (w + 1) + a] + sum[b * (w + 1) + a];
    near[y * w + x] = missing ? 2 : x >= R && y >= R && x < w - R && y < h - R ? 1 : 0;
  }
  return near;
};

/**
 * `image` is what getImageData gives, `hole(x, y)` tells (0 to 1) what is missing and
 * `guess(x, y, into)` a first smooth colour; nothing is copied from where `avoid(x, y)` is true. Gives (x, y, into), or null when there is
 * nothing to copy from.
 */
export const fillIn = (image, w, h, hole, guess, avoid = null) => {
  const k = Math.max(1, Math.round(Math.max(w, h) / 340));
  const top = { w: Math.floor(w / k), h: Math.floor(h / k) };
  top.data = new Float32Array(top.w * top.h * 3);
  top.hole = new Uint8Array(top.w * top.h);
  const c = [0, 0, 0, 0];
  for (let y = 0; y < top.h; y += 1) for (let x = 0; x < top.w; x += 1) {
    const i = y * top.w + x;
    if (hole(((x + 0.5) * k) / w, ((y + 0.5) * k) / h)) { top.hole[i] = 1; guess(x * k + (k - 1) / 2, y * k + (k - 1) / 2, c); for (let n = 0; n < 3; n += 1) top.data[i * 3 + n] = c[n]; continue; }
    for (let dy = 0; dy < k; dy += 1) for (let dx = 0; dx < k; dx += 1) { const j = ((y * k + dy) * w + x * k + dx) * 4; for (let n = 0; n < 3; n += 1) top.data[i * 3 + n] += image.data[j + n] / (k * k); }
  }
  const levels = [top];
  while (Math.min(levels.at(-1).w, levels.at(-1).h) > 56) levels.push(half(levels.at(-1)));
  // The same photo gives the same picture every time.
  let seed = 7;
  const any = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

  let from = null; // where every square is copied from
  let last = null;
  for (let n = levels.length - 1; n >= 0; n -= 1) {
    const level = levels[n];
    const { w: W, h: H, data, hole: gone } = level;
    const near = reachOf(level);
    if (avoid) near.forEach((v, i) => { if (v === 1 && avoid(((i % level.w) + 0.5) / level.w, (((i / level.w) | 0) + 0.5) / level.h)) near[i] = 0; });
    const good = [];
    const todo = [];
    near.forEach((v, i) => { if (v === 1) good.push(i); else if (v === 2) todo.push(i); });
    if (!todo.length) return null;
    if (good.length < 20) { if (n) continue; return null; }
    // Floor is looked for at the height of the floor and wall at the height of the wall, not far away.
    const [tall, wide] = [140000 / (H * H), 20000 / (W * W)];
    const cost = (i, j, limit) => {
      const x = i % W;
      const y = (i - x) / W;
      const u = j % W;
      const v = (j - u) / W;
      let sum = (v - y) * (v - y) * tall + (u - x) * (u - x) * wide;
      for (let dy = -R; dy <= R; dy += 1) {
        if (sum >= limit) return sum;
        const b = y + dy;
        if (b < 0 || b >= H) continue;
        for (let dx = -R; dx <= R; dx += 1) {
          const a = x + dx;
          if (a < 0 || a >= W) continue;
          const p = b * W + a;
          const q = ((v + dy) * W + u + dx) * 3;
          const r = data[p * 3] - data[q];
          const g = data[p * 3 + 1] - data[q + 1];
          const l = data[p * 3 + 2] - data[q + 2];
          sum += (r * r + g * g + l * l) * (gone[p] ? 1 : 3);
        }
      }
      return sum;
    };
    const now = new Int32Array(W * H).fill(-1);
    todo.forEach((i) => {
      if (from) {
        const [x, y] = [i % W, (i / W) | 0];
        const old = from[Math.min(last.h - 1, y >> 1) * last.w + Math.min(last.w - 1, x >> 1)];
        if (old >= 0) { const j = (((old / last.w) | 0) * 2 + (y & 1)) * W + (old % last.w) * 2 + (x & 1); if (near[j] === 1) { now[i] = j; return; } }
      }
      now[i] = good[(any() * good.length) | 0];
    });
    const paint = () => {
      const sum = new Float32Array(W * H * 4);
      todo.forEach((i) => {
        const [x, y, u, v] = [i % W, (i / W) | 0, now[i] % W, (now[i] / W) | 0];
        const s = 1 / (30 + best[i] / 49);
        for (let dy = -R; dy <= R; dy += 1) for (let dx = -R; dx <= R; dx += 1) {
          const [a, b] = [x + dx, y + dy];
          if (a < 0 || b < 0 || a >= W || b >= H || !gone[b * W + a]) continue;
          const [p, q] = [(b * W + a) * 4, ((v + dy) * W + u + dx) * 3];
          sum[p] += data[q] * s; sum[p + 1] += data[q + 1] * s; sum[p + 2] += data[q + 2] * s; sum[p + 3] += s;
        }
      });
      for (let i = 0; i < W * H; i += 1) if (gone[i] && sum[i * 4 + 3]) for (let m = 0; m < 3; m += 1) data[i * 3 + m] = sum[i * 4 + m] / sum[i * 4 + 3];
    };
    const best = new Float32Array(W * H);
    // On a finer copy the colours found on the smaller one come first.
    if (from) { todo.forEach((i) => { best[i] = 0; }); paint(); }
    const turns = n === levels.length - 1 ? 12 : n ? 4 : 2;
    for (let turn = 0; turn < turns; turn += 1) {
      todo.forEach((i) => { best[i] = cost(i, now[i], Infinity); });
      for (let pass = 0; pass < 2; pass += 1) {
        const step = pass ? -1 : 1;
        for (let t = pass ? todo.length - 1 : 0; t >= 0 && t < todo.length; t += step) {
          const i = todo[t];
          const look = (j) => { if (j < 0 || j >= near.length || near[j] !== 1 || j === now[i]) return; const s = cost(i, j, best[i]); if (s < best[i]) { best[i] = s; now[i] = j; } };
          const x = i % W;
          if (x - step >= 0 && x - step < W && now[i - step] >= 0) look(now[i - step] + step);
          const up = i - step * W;
          if (up >= 0 && up < now.length && now[up] >= 0) look(now[up] + step * W);
          for (let far = Math.max(W, H) / (n < levels.length - 1 ? 8 : 1); far > 1; far /= 2) {
            const u = Math.round((now[i] % W) + (any() * 2 - 1) * far);
            const v = Math.round(((now[i] / W) | 0) + (any() * 2 - 1) * far);
            if (u >= R && v >= R && u < W - R && v < H - R) look(v * W + u);
          }
        }
      }
      paint();
    }
    from = now; last = level;
  }
  if (!from) return null;
  // The photo's own dots are copied, so the filled place is as sharp as the rest.
  return (x, y, into) => {
    const [fx, fy] = [(x + 0.5) / k - 0.5, (y + 0.5) / k - 0.5];
    const [x0, y0] = [Math.floor(fx), Math.floor(fy)];
    let [r, g, b, s] = [0, 0, 0, 0];
    for (let dy = 0; dy < 2; dy += 1) for (let dx = 0; dx < 2; dx += 1) {
      const [a, d] = [Math.min(top.w - 1, Math.max(0, x0 + dx)), Math.min(top.h - 1, Math.max(0, y0 + dy))];
      const j = from[d * top.w + a];
      if (j < 0) continue;
      const share = Math.abs(1 - dx - (fx - x0)) * Math.abs(1 - dy - (fy - y0)) + 1e-4;
      const u = Math.min(w - 1, Math.max(0, x + ((j % top.w) - a) * k));
      const v = Math.min(h - 1, Math.max(0, y + (((j / top.w) | 0) - d) * k));
      const i = (v * w + u) * 4;
      r += image.data[i] * share; g += image.data[i + 1] * share; b += image.data[i + 2] * share; s += share;
    }
    if (!s) { guess(x, y, into); return; }
    into[0] = r / s; into[1] = g / s; into[2] = b / s;
  };
};
