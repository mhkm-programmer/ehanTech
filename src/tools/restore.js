// Repairs for old photos, all done on this device: dust and scratch removal,
// faded colour brought back, levels, gentle noise smoothing and sharpening.

const clamp = (v) => (v < 0 ? 0 : v > 255 ? 255 : v);

/**
 * Dust and scratch removal: a pixel much lighter or darker than its 3 × 3
 * neighbourhood takes the colour of the neighbour with the median brightness.
 */
function despeckleOnce(data, w, h, limit) {
  const lum = new Float32Array(w * h);
  for (let p = 0, i = 0; p < lum.length; p++, i += 4) lum[p] = data[i] * 0.3 + data[i + 1] * 0.59 + data[i + 2] * 0.11;
  const out = new Uint8ClampedArray(data);
  const order = [0, 0, 0, 0, 0, 0, 0, 0, 0];
  for (let y = 1; y < h - 1; y++)
    for (let x = 1; x < w - 1; x++) {
      const p = y * w + x;
      let n = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) order[n++] = p + dy * w + dx;
      order.sort((a, b) => lum[a] - lum[b]);
      const mid = order[4];
      if (Math.abs(lum[p] - lum[mid]) > limit) {
        out[p * 4] = data[mid * 4];
        out[p * 4 + 1] = data[mid * 4 + 1];
        out[p * 4 + 2] = data[mid * 4 + 2];
      }
    }
  return out;
}
function despeckle({ width: w, height: h, data }, strength) {
  if (!strength) return data;
  const limit = 70 - strength * 55; // how far a pixel must stand out to count as dust
  let out = despeckleOnce(data, w, h, limit);
  // Specks wider than a pixel need a second pass.
  if (strength > 0.3) out = despeckleOnce(out, w, h, limit);
  if (strength > 0.7) out = despeckleOnce(out, w, h, limit);
  return out;
}

/** Box blur of one channel set, used for smoothing and for the sharpening mask. */
function boxBlur(data, w, h, r) {
  const tmp = new Float32Array(w * h * 3);
  const out = new Float32Array(w * h * 3);
  const size = r * 2 + 1;
  for (let y = 0; y < h; y++)
    for (let ch = 0; ch < 3; ch++) {
      let sum = 0;
      for (let x = -r; x <= r; x++) sum += data[(y * w + Math.min(Math.max(x, 0), w - 1)) * 4 + ch];
      for (let x = 0; x < w; x++) {
        tmp[(y * w + x) * 3 + ch] = sum / size;
        sum += data[(y * w + Math.min(x + r + 1, w - 1)) * 4 + ch] - data[(y * w + Math.max(x - r, 0)) * 4 + ch];
      }
    }
  for (let x = 0; x < w; x++)
    for (let ch = 0; ch < 3; ch++) {
      let sum = 0;
      for (let y = -r; y <= r; y++) sum += tmp[(Math.min(Math.max(y, 0), h - 1) * w + x) * 3 + ch];
      for (let y = 0; y < h; y++) {
        out[(y * w + x) * 3 + ch] = sum / size;
        sum += tmp[(Math.min(y + r + 1, h - 1) * w + x) * 3 + ch] - tmp[(Math.max(y - r, 0) * w + x) * 3 + ch];
      }
    }
  return out;
}

/** The darkest and brightest levels per channel, ignoring the outer 0.5 %. */
function levelsOf(data) {
  const hist = [new Uint32Array(256), new Uint32Array(256), new Uint32Array(256)];
  for (let i = 0; i < data.length; i += 4) { hist[0][data[i]]++; hist[1][data[i + 1]]++; hist[2][data[i + 2]]++; }
  const total = data.length / 4;
  return hist.map((hs) => {
    let lo = 0;
    let hi = 255;
    for (let acc = 0; lo < 255 && (acc += hs[lo]) < total * 0.005; lo++);
    for (let acc = 0; hi > 0 && (acc += hs[hi]) < total * 0.005; hi--);
    return [lo, Math.max(hi, lo + 1)];
  });
}

export const repairDefaults = { dust: 0.5, colour: 0.7, contrast: 0.4, smooth: 0.3, sharpen: 0.4, warmth: 0, mono: false };

/** A repaired copy of `canvas`. Every setting runs from 0 (off) to 1. */
export function repair(canvas, s = repairDefaults) {
  const { width: w, height: h } = canvas;
  const flat = canvas.getContext("2d").getImageData(0, 0, w, h);
  let data = despeckle(flat, s.dust);

  // Levels: stretch each channel; doing it per channel also removes a yellow or red cast.
  const levels = levelsOf(data);
  const together = [Math.min(...levels.map((l) => l[0])), Math.max(...levels.map((l) => l[1]))];
  const maps = levels.map(([lo, hi]) => {
    const [a, b] = [together[0] + (lo - together[0]) * s.colour, together[1] + (hi - together[1]) * s.colour];
    const gain = 255 / Math.max(b - a, 1);
    return Array.from({ length: 256 }, (_, v) => {
      const stretched = (v - a) * gain;
      const curve = (stretched - 128) * (1 + s.contrast * 0.5) + 128; // a little extra contrast
      return clamp(v + (curve - v) * Math.min(1, s.colour + s.contrast));
    });
  });
  const out = new Uint8ClampedArray(data.length);
  for (let i = 0; i < data.length; i += 4) {
    out[i] = maps[0][data[i]] + s.warmth * 18;
    out[i + 1] = maps[1][data[i + 1]] + s.warmth * 4;
    out[i + 2] = maps[2][data[i + 2]] - s.warmth * 18;
    out[i + 3] = 255;
  }
  data = out;

  // Smooth grain, then sharpen edges with an unsharp mask.
  if (s.smooth || s.sharpen) {
    const soft = boxBlur(data, w, h, 1);
    const wide = s.sharpen ? boxBlur(data, w, h, 2) : null;
    for (let p = 0, i = 0; i < data.length; i += 4, p += 3)
      for (let ch = 0; ch < 3; ch++) {
        let v = data[i + ch] + (soft[p + ch] - data[i + ch]) * s.smooth * 0.8;
        if (wide) v += (v - wide[p + ch]) * s.sharpen * 1.4;
        data[i + ch] = clamp(v);
      }
  }

  if (s.mono)
    for (let i = 0; i < data.length; i += 4) {
      const g = data[i] * 0.3 + data[i + 1] * 0.59 + data[i + 2] * 0.11;
      data[i] = clamp(g + 14);
      data[i + 1] = clamp(g + 4);
      data[i + 2] = clamp(g - 10); // a soft sepia
    }

  const result = document.createElement("canvas");
  result.width = w;
  result.height = h;
  result.getContext("2d").putImageData(new ImageData(data, w, h), 0, 0);
  return result;
}
