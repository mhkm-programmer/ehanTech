// Finds flat four-sided things in a photo (a sheet of paper, a door, a window) and works
// out their real size from one of them whose size is known. Runs on the visitor's device.

const WORK = 800; // the longest side the search is done at

const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
export const areaOf = (points) => Math.abs(points.reduce((sum, [x, y], i) => { const [nx, ny] = points[(i + 1) % points.length]; return sum + x * ny - nx * y; }, 0)) / 2;
const gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

const hullOf = (points) => {
  const p = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (list) => {
    const out = [];
    for (const q of list) {
      while (out.length > 1 && cross(out[out.length - 2], out[out.length - 1], q) <= 0) out.pop();
      out.push(q);
    }
    out.pop();
    return out;
  };
  return [...half(p), ...half([...p].reverse())];
};

/** Where the lines ab and cd meet, or null when they hardly do. */
const meet = (a, b, c, d) => {
  const [r, s] = [[b[0] - a[0], b[1] - a[1]], [d[0] - c[0], d[1] - c[1]]];
  const den = r[0] * s[1] - r[1] * s[0];
  if (Math.abs(den) < 1e-6) return null;
  const u = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / den;
  return [a[0] + r[0] * u, a[1] + r[1] * u];
};

/** The four corners of an outline, found by dropping its shortest sides one by one. */
const fourOf = (hull) => {
  const p = [...hull];
  while (p.length > 4) {
    let best = [Infinity, 0, null];
    p.forEach((b, i) => {
      // Removing side b-c moves its ends to where the sides next to it meet.
      const [a, c, d] = [p[(i + p.length - 1) % p.length], p[(i + 1) % p.length], p[(i + 2) % p.length]];
      const x = meet(a, b, d, c);
      if (!x) return;
      const added = Math.abs(cross(b, c, x)) / 2;
      const outside = cross(a, b, x) >= -1e-6 && gap(x, b) < gap(a, b) * 2 + 40;
      if (outside && added < best[0]) best = [added, i, x];
    });
    if (!best[2]) return null;
    const [, i, x] = best;
    p[i] = x;
    p.splice((i + 1) % p.length, 1);
  }
  return p.length === 4 ? p : null;
};

/** Corners in reading order: top left, top right, bottom right, bottom left. */
const inOrder = (quad) => {
  const mid = quad.reduce((m, [x, y]) => [m[0] + x / 4, m[1] + y / 4], [0, 0]);
  const round = [...quad].sort((a, b) => Math.atan2(a[1] - mid[1], a[0] - mid[0]) - Math.atan2(b[1] - mid[1], b[0] - mid[0]));
  const first = round.reduce((best, p, i) => (p[0] + p[1] < round[best][0] + round[best][1] ? i : best), 0);
  return [0, 1, 2, 3].map((i) => round[(first + i) % 4]);
};

/**
 * Every clear four-sided area in a picture, best first:
 * [{ quad, light, colour, score }], corners as shares of the width and height.
 */
export function findQuads(picture) {
  const scale = Math.min(1, WORK / Math.max(picture.width, picture.height));
  const [w, h] = [Math.round(picture.width * scale), Math.round(picture.height * scale)];
  const canvas = Object.assign(document.createElement("canvas"), { width: w, height: h });
  const c = canvas.getContext("2d", { willReadFrequently: true });
  c.imageSmoothingQuality = "high";
  c.drawImage(picture, 0, 0, w, h);
  const { data } = c.getImageData(0, 0, w, h);
  const size = w * h;

  // A light blur, then how sharply the colour changes at each point.
  const soft = [0, 1, 2].map((n) => {
    const out = new Float32Array(size);
    for (let y = 1; y < h - 1; y++)
      for (let x = 1; x < w - 1; x++) {
        let sum = 0;
        for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) sum += data[((y + j) * w + x + i) * 4 + n] * (i && j ? 1 : i || j ? 2 : 4);
        out[y * w + x] = sum / 16;
      }
    return out;
  });
  const edge = new Float32Array(size).fill(255);
  for (let y = 2; y < h - 2; y++)
    for (let x = 2; x < w - 2; x++) {
      const i = y * w + x;
      let most = 0;
      for (const s of soft) most = Math.max(most, Math.hypot(s[i + 1] - s[i - 1], s[i + w] - s[i - w]));
      edge[i] = most;
    }

  const found = [];
  const seen = new Int32Array(size);
  const stack = new Int32Array(size);
  let mark = 0;
  for (const limit of [9, 15, 24, 38]) {
    const from = mark;
    for (let start = 0; start < size; start++) {
      if (seen[start] > from || edge[start] > limit) continue;
      mark++;
      let [top, count, light, colour, touches] = [0, 0, 0, 0, false];
      stack[top++] = start;
      seen[start] = mark;
      const [left, right] = [new Map(), new Map()];
      while (top) {
        const i = stack[--top];
        const [x, y] = [i % w, (i / w) | 0];
        count++;
        const [r, g, b] = [data[i * 4], data[i * 4 + 1], data[i * 4 + 2]];
        light += (r + g + b) / 3;
        colour += Math.max(r, g, b) - Math.min(r, g, b);
        if (!(left.get(y) <= x)) left.set(y, x);
        if (!(right.get(y) >= x)) right.set(y, x);
        if (x < 4 || y < 4 || x > w - 5 || y > h - 5) touches = true;
        for (const n of [i - 1, i + 1, i - w, i + w]) if (n >= 0 && n < size && seen[n] <= from && edge[n] <= limit) { seen[n] = mark; stack[top++] = n; }
      }
      if (touches || count < size * 0.0007) continue;
      const hull = hullOf([...left].flatMap(([y, x]) => [[x, y], [right.get(y), y]]));
      if (hull.length < 4) continue;
      const quad = fourOf(hull);
      if (!quad) continue;
      const [whole, shape] = [areaOf(quad), areaOf(hull)];
      const sides = quad.map((p, i) => gap(p, quad[(i + 1) % 4]));
      if (shape / whole < 0.93 || count / whole < 0.72 || Math.min(...sides) < 7) continue;
      // The blur and the edge take about two points off every side.
      const mid = quad.reduce((m, [x, y]) => [m[0] + x / 4, m[1] + y / 4], [0, 0]);
      const wider = 1 + 4.2 / Math.sqrt(whole);
      found.push({
        quad: inOrder(quad).map(([x, y]) => [(mid[0] + (x - mid[0]) * wider + 0.5) / w, (mid[1] + (y - mid[1]) * wider + 0.5) / h]),
        light: light / count, colour: colour / count, share: whole / size,
        score: (shape / whole) * Math.min(1, count / whole + 0.1),
      });
    }
  }
  // The same thing is often found at several limits: the best one stays.
  found.sort((a, b) => b.score - a.score);
  const same = (a, b) => a.quad.every((p, i) => gap(p, b.quad[i]) < 0.035);
  return found.filter((f, i) => !found.slice(0, i).some((o) => same(o, f)));
}

/**
 * Moves the sides of a marked area onto the strongest edges close to them, at the photo's
 * full sharpness. `reach` is how far to look, as a share of the photo's longest side.
 */
export function snapQuad(picture, quad, reach = 0.012) {
  const { width: w, height: h } = picture;
  const far = Math.max(3, Math.round(Math.max(w, h) * reach));
  const p = quad.map(([x, y]) => [x * w, y * h]);
  const [x0, y0] = [0, 1].map((n) => Math.max(0, Math.floor(Math.min(...p.map((q) => q[n])) - far - 3)));
  const x1 = Math.min(w, Math.ceil(Math.max(...p.map((q) => q[0])) + far + 3));
  const y1 = Math.min(h, Math.ceil(Math.max(...p.map((q) => q[1])) + far + 3));
  if (x1 - x0 < 4 || y1 - y0 < 4) return quad;
  const { data, width } = picture.getContext("2d").getImageData(x0, y0, x1 - x0, y1 - y0);
  const at = (x, y, n) => data[(Math.min(Math.max(Math.round(y) - y0, 0), y1 - y0 - 1) * width + Math.min(Math.max(Math.round(x) - x0, 0), width - 1)) * 4 + n];

  const lines = p.map((a, i) => {
    const b = p[(i + 1) % 4];
    const long = gap(a, b);
    const along = [(b[0] - a[0]) / long, (b[1] - a[1]) / long];
    const out = [along[1], -along[0]];
    // The colour change across the side, seen at many places along it.
    const seen = [];
    const steps = Math.min(120, Math.max(12, Math.round(long / 3)));
    for (let n = 0; n < steps; n++) {
      const d = long * (0.08 + (0.84 * (n + 0.5)) / steps);
      const [cx, cy] = [a[0] + along[0] * d, a[1] + along[1] * d];
      let [sum, most, where] = [0, 0, 0];
      for (let o = -far; o <= far; o++) {
        let change = 0;
        for (let c = 0; c < 3; c++) {
          let diff = 0;
          for (let e = 1; e < 4; e++) diff += at(cx + out[0] * (o + e - 0.5), cy + out[1] * (o + e - 0.5), c) - at(cx + out[0] * (o - e + 0.5), cy + out[1] * (o - e + 0.5), c);
          change = Math.max(change, Math.abs(diff) / 3);
        }
        sum += change;
        if (change > most) { most = change; where = o; }
      }
      if (most > 10 && most > (sum / (far * 2 + 1)) * 1.7) seen.push([d, where]);
    }
    if (seen.length < steps * 0.4) return [a, b];
    // The straight line most of those places agree on.
    let best = [0, 0, 0];
    for (let m = 0; m < seen.length; m += 2)
      for (let n = m + 3; n < seen.length; n += 3) {
        const slope = (seen[n][1] - seen[m][1]) / (seen[n][0] - seen[m][0]);
        const base = seen[m][1] - slope * seen[m][0];
        const good = seen.filter(([d, o]) => Math.abs(base + slope * d - o) < 1.6).length;
        if (good > best[0]) best = [good, base, slope];
      }
    if (best[0] < steps * 0.3) return [a, b];
    const near = seen.filter(([d, o]) => Math.abs(best[1] + best[2] * d - o) < 1.6);
    const [md, mo] = [0, 1].map((n) => near.reduce((t, q) => t + q[n], 0) / near.length);
    const slope = near.reduce((t, [d, o]) => t + (d - md) * (o - mo), 0) / (near.reduce((t, [d]) => t + (d - md) ** 2, 0) || 1);
    const base = mo - slope * md;
    const place = (d) => { const o = base + slope * d; return [a[0] + along[0] * d + out[0] * o, a[1] + along[1] * d + out[1] * o]; };
    return [place(0), place(long)];
  });
  return quad.map((q, i) => {
    const m = meet(...lines[(i + 3) % 4], ...lines[i]);
    return m && gap(m, p[i]) < far * 2.5 ? [m[0] / w, m[1] / h] : q;
  });
}

/* ── Real sizes ──────────────────────────────────────── */

/** Solves the plane's own view: gives a function from picture points to centimetres. */
export function planeFrom(quad, [along, down]) {
  const to = [[0, 0], [along, 0], [along, down], [0, down]];
  const rows = [];
  quad.forEach(([x, y], i) => {
    const [u, v] = to[i];
    rows.push([x, y, 1, 0, 0, 0, -u * x, -u * y, u], [0, 0, 0, x, y, 1, -v * x, -v * y, v]);
  });
  for (let i = 0; i < 8; i++) {
    let p = i;
    for (let r = i + 1; r < 8; r++) if (Math.abs(rows[r][i]) > Math.abs(rows[p][i])) p = r;
    [rows[i], rows[p]] = [rows[p], rows[i]];
    if (Math.abs(rows[i][i]) < 1e-12) return null;
    for (let r = 0; r < 8; r++) {
      if (r === i) continue;
      const f = rows[r][i] / rows[i][i];
      for (let n = i; n < 9; n++) rows[r][n] -= f * rows[i][n];
    }
  }
  const m = rows.map((r, i) => r[8] / r[i]);
  return ([x, y]) => {
    const z = m[6] * x + m[7] * y + 1;
    return [(m[0] * x + m[1] * y + m[2]) / z, (m[3] * x + m[4] * y + m[5]) / z];
  };
}

/** The known thing's sides in the order of its corners, whichever way it lies. */
export const sidesOf = (quad, [long, short], ratio) => {
  const px = quad.map(([x, y]) => [x * ratio, y]);
  const across = gap(px[0], px[1]) + gap(px[3], px[2]);
  const down = gap(px[1], px[2]) + gap(px[0], px[3]);
  return across >= down ? [long, short] : [short, long];
};

/** Width, height and area of a four-cornered part of the plane, in centimetres. */
export const measureQuad = (plane, quad) => {
  const p = quad.map(plane);
  return { w: (gap(p[0], p[1]) + gap(p[3], p[2])) / 2, h: (gap(p[1], p[2]) + gap(p[0], p[3])) / 2, area: areaOf(p) };
};
export const measureLine = (plane, [a, b]) => gap(plane(a), plane(b));

/** The most likely sheet of white paper, or bank card, among the finds. */
export function pickKnown(finds, [long, short], ratio, white) {
  let best = null;
  for (const f of finds) {
    if (f.share > 0.6) continue;
    const px = f.quad.map(([x, y]) => [x * ratio, y]);
    const a = gap(px[0], px[1]) + gap(px[3], px[2]);
    const b = gap(px[1], px[2]) + gap(px[0], px[3]);
    // Seen at an angle the shape is squeezed, so the match only has to be near.
    const off = Math.abs(Math.log(Math.max(a, b) / Math.min(a, b) / (long / short)));
    if (off > 0.45 || (white && (f.light < 120 || f.colour > 60))) continue;
    const score = f.score - off * 0.5 + (white ? f.light / 500 - f.colour / 250 : 0);
    if (!best || score > best.score) best = { f, score };
  }
  return best && best.f;
}

/**
 * The real size of a marked rectangle. Its own four corners give the camera's angle, which
 * is far steadier than judging that from a small sheet of paper; the sheet gives the scale.
 */
export function measureRect(quad, known, [along, down]) {
  const unit = planeFrom(quad, [1, 1]);
  if (!unit) return null;
  const k = known.map(unit);
  const side = (a, b) => [k[b][0] - k[a][0], k[b][1] - k[a][1]];
  const [top, right, bottom, left] = [side(0, 1), side(1, 2), side(3, 2), side(0, 3)];
  // Each side of the sheet says (dx * w)² + (dy * h)² = length²: solved for w² and h²,
  // together with the sheet's corners being square.
  const rows = [
    ...[[top, along], [bottom, along], [right, down], [left, down]].map(([[x, y], n]) => [(x / n) ** 2, (y / n) ** 2, 1]),
    ...[[top, left], [bottom, right]].map(([a, b]) => [(a[0] * b[0]) / (along * down), (a[1] * b[1]) / (along * down), 0]),
  ];
  // Every row in units near 1, whatever the size of the area.
  const [su, sv] = [0, 1].map((n) => Math.max(...rows.map((r) => Math.abs(r[n]))));
  let [aa, ab, bb, ay, by] = [0, 0, 0, 0, 0];
  for (const [u, v, y] of rows.map(([u, v, y]) => [u / su, v / sv, y])) { aa += u * u; ab += u * v; bb += v * v; ay += u * y; by += v * y; }
  const det = aa * bb - ab * ab;
  const [w2, h2] = [(ay * bb - by * ab) / det / su, (by * aa - ay * ab) / det / sv];
  if (!(w2 > 0 && h2 > 0)) return null;
  const [w, h] = [Math.sqrt(w2), Math.sqrt(h2)];
  return { w, h, area: w * h };
}
