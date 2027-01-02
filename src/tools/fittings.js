// Flat pictures of air conditioners, lights and stairs. The 3D models in
// fittings3d.js use the same measurements.

import { across, dark, down, ellipse, fade, light, line, rect, round, shape } from "./paint";

/* ── Air conditioning ─────────────────────────────────────── */

export const drawAC = (c, w, h, { style, color }) => {
  const body = across(c, 0, w, light(color, 0.3), color, dark(color, 0.08));
  if (style === "standing") {
    round(c, body, 0, 0, w, h, w * 0.06);
    round(c, "#25272C", w * 0.12, h * 0.05, w * 0.76, h * 0.2, 2);
    for (let y = h * 0.07; y < h * 0.235; y += 3.2) rect(c, "#3D4048", w * 0.15, y, w * 0.7, 1.3);
    round(c, "#15161A", w * 0.34, h * 0.29, w * 0.32, h * 0.035, 1);
    rect(c, "#7FE0D0", w * 0.44, h * 0.303, w * 0.12, h * 0.01);
    for (let y = h * 0.62; y < h * 0.92; y += 3.4) rect(c, dark(color, 0.22), w * 0.14, y, w * 0.72, 1.2);
    rect(c, dark(color, 0.2), 0, h * 0.6, w, 0.5);
    rect(c, dark(color, 0.4), 0, h - 2, w, 2);
    return;
  }
  if (style === "cassette") {
    round(c, body, 0, 0, w, h, w * 0.05);
    const [x, y, iw, ih] = [w * 0.27, h * 0.27, w * 0.46, h * 0.46];
    for (const slot of [[x, h * 0.09, iw, h * 0.09], [x, h * 0.82, iw, h * 0.09], [w * 0.09, y, w * 0.09, ih], [w * 0.82, y, w * 0.09, ih]]) round(c, "#2B2D32", ...slot, 1.5);
    rect(c, dark(color, 0.14), x, y, iw, ih);
    for (let i = 0; i < iw; i += 2.6) rect(c, dark(color, 0.36), x + i, y, 1.1, ih);
    return;
  }
  if (style === "ducted") {
    rect(c, body, 0, 0, w, h);
    const t = Math.min(h * 0.14, 3);
    rect(c, "#24262B", t, t, w - 2 * t, h - 2 * t);
    const n = Math.max(Math.round((h - 2 * t) / 4), 2);
    for (let i = 0; i < n; i++) rect(c, down(c, t + (i * (h - 2 * t)) / n, t + ((i + 1) * (h - 2 * t)) / n, light(color, 0.2), dark(color, 0.35)), t, t + (i * (h - 2 * t)) / n, w - 2 * t, ((h - 2 * t) / n) * 0.55);
    return;
  }
  round(c, body, 0, 0, w, h, [h * 0.12, h * 0.12, h * 0.28, h * 0.28]);
  rect(c, dark(color, 0.16), w * 0.02, h * 0.66, w * 0.96, h * 0.018);
  round(c, "#2A2C31", w * 0.05, h * 0.78, w * 0.9, h * 0.13, h * 0.05);
  round(c, light(color, 0.1), w * 0.05, h * 0.76, w * 0.9, h * 0.08, h * 0.04);
  rect(c, "#6FD6C6", w * 0.87, h * 0.54, w * 0.05, h * 0.05);
};

/* ── Lights ───────────────────────────────────────────────── */

const shine = (c, x, y, r, lit) => {
  if (!lit) return;
  const g = c.createRadialGradient(x, y, r * 0.06, x, y, r);
  g.addColorStop(0, "rgba(255,236,190,.85)");
  g.addColorStop(0.3, "rgba(255,226,165,.35)");
  g.addColorStop(1, "rgba(255,226,165,0)");
  rect(c, g, x - r, y - r, 2 * r, 2 * r);
};
const bulb = (c, x, y, r, lit) => ellipse(c, lit ? "#FFF6DC" : "#D9DADB", x, y, r, r);

/** Where the heads of a light go: [x, y] as fractions of its size. */
export const lampHeads = (style, n) =>
  Array.from({ length: n }, (_, i) => [(i + 0.5) / n, style === "pendant" && n > 1 ? [0.8, 0.62, 0.72][i % 3] : 0.8]);

export const drawLights = (c, w, h, o) => {
  const { style, color } = o;
  const lit = o.lit !== "off";
  const n = o.heads ?? lampCount(w, h, style);
  if (style === "profile") {
    const m = Math.min(w, h) * 0.12;
    if (lit) {
      c.save();
      c.shadowColor = "rgba(255,224,160,.95)";
      c.shadowBlur = 60;
      c.strokeStyle = "#FFE9BE";
      c.lineWidth = 5;
      c.strokeRect(m, m, w - 2 * m, h - 2 * m);
      c.restore();
    }
    c.strokeStyle = color;
    c.lineWidth = 7;
    c.strokeRect(m, m, w - 2 * m, h - 2 * m);
    c.strokeStyle = lit ? "#FFFBEF" : "#DADBDC";
    c.lineWidth = 4;
    c.strokeRect(m, m, w - 2 * m, h - 2 * m);
    return;
  }
  if (style === "floor") {
    ellipse(c, dark(color, 0.2), w / 2, h - 2, w * 0.32, 2);
    rect(c, across(c, w / 2 - 1.2, w / 2 + 1.2, light(color, 0.3), color, dark(color, 0.3)), w / 2 - 1.2, h * 0.2, 2.4, h * 0.79);
    shine(c, w / 2, h * 0.16, w * 0.5, lit);
    shape(c, down(c, 0, h * 0.22, lit ? "#FFF3D4" : "#EFEAE0", lit ? "#FFE2A5" : "#DDD6C8"), [[w * 0.3, h * 0.02], [w * 0.7, h * 0.02], [w * 0.9, h * 0.23], [w * 0.1, h * 0.23]]);
    return;
  }
  if (style === "wall") {
    shine(c, w / 2, h * 0.1, w * 0.5, lit);
    shine(c, w / 2, h * 0.9, w * 0.5, lit);
    round(c, across(c, w * 0.3, w * 0.7, light(color, 0.3), color, dark(color, 0.3)), w * 0.3, h * 0.2, w * 0.4, h * 0.6, 2);
    for (const y of [0.2, 0.78]) rect(c, lit ? "#FFF6DC" : "#D9DADB", w * 0.32, h * y, w * 0.36, h * 0.025);
    return;
  }
  if (style === "track") {
    rect(c, color, 0, 0, w, 4);
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) * w) / n;
      const lean = i % 2 ? 1 : -1;
      rect(c, color, x - 0.8, 4, 1.6, h * 0.2);
      c.save();
      c.translate(x, h * 0.42);
      c.rotate(lean * 0.35);
      round(c, across(c, -5, 5, light(color, 0.25), color, dark(color, 0.3)), -5, -h * 0.16, 10, h * 0.34, 2);
      rect(c, lit ? "#FFF6DC" : "#D9DADB", -4, h * 0.17, 8, 1.6);
      if (lit) shape(c, down(c, h * 0.18, h * 0.6, "rgba(255,230,175,.55)", "rgba(255,230,175,0)"), [[-4, h * 0.185], [4, h * 0.185], [w * 0.07, h * 0.6], [-w * 0.07, h * 0.6]]);
      c.restore();
    }
    return;
  }
  if (style === "chandelier") {
    rect(c, color, w / 2 - 0.8, 0, 1.6, h * 0.5);
    round(c, color, w / 2 - 6, 0, 12, 3, 1);
    ellipse(c, across(c, w / 2 - 6, w / 2 + 6, light(color, 0.4), color, dark(color, 0.3)), w / 2, h * 0.62, 6, h * 0.12);
    for (let i = 0; i < n; i++) {
      const x = w * (0.08 + (0.84 * (i + 0.5)) / n);
      const y = h * 0.52;
      c.strokeStyle = color;
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(w / 2, h * 0.66);
      c.quadraticCurveTo((x + w / 2) / 2, h * 0.86, x, y);
      c.stroke();
      rect(c, "#F3EEE2", x - 1.3, y - h * 0.1, 2.6, h * 0.1);
      shine(c, x, y - h * 0.13, w * 0.13, lit);
      bulb(c, x, y - h * 0.13, 2.2, lit);
      ellipse(c, color, x, y, 3.4, 1.2);
      for (let k = 0; k < 4; k++) ellipse(c, "rgba(225,238,245,.9)", x, y + h * (0.04 + k * 0.05), 1.1, 1.6);
    }
    for (let k = 0; k < 7; k++) ellipse(c, "rgba(225,238,245,.95)", w / 2, h * (0.77 + k * 0.032), 2.6 - k * 0.25, 1.6);
    return;
  }
  // Pendant lamps
  round(c, color, w * (n > 1 ? 0.1 : 0.4), 0, w * (n > 1 ? 0.8 : 0.2), 3, 1);
  const r = Math.min((w / n) * 0.42, h * 0.2, 26);
  for (const [fx, fy] of lampHeads(style, n)) {
    const [x, y] = [fx * w, fy * h];
    line(c, "#2B2C30", 0.7, [x, 2], [x, y - r]);
    shine(c, x, y + r * 0.2, r * 1.9, lit);
    c.fillStyle = across(c, x - r, x + r, light(color, 0.35), color, dark(color, 0.35));
    c.beginPath();
    c.ellipse(x, y, r, r, 0, Math.PI, 0);
    c.closePath();
    c.fill();
    ellipse(c, lit ? "#FFF3D0" : "#CFCFCB", x, y, r, r * 0.16);
  }
};
export const lampCount = (w, h, style) => {
  if (style === "chandelier") return 6;
  if (style === "track") return Math.max(Math.round(w / 45), 2);
  return Math.max(Math.round(w / 55), 1);
};

/* ── Stairs ───────────────────────────────────────────────── */

const RAIL = 95; // a railing's height above the steps
/** The steps of a stair `h` high including its railing. */
export const stairSize = (w, h, { rail, steps }) => {
  const over = rail === "none" ? 0 : Math.min(RAIL, h * 0.35);
  const high = h - over;
  const n = Math.max(steps ?? Math.round(high / 17), 2);
  return { n, high, over, rise: high / n, run: w / n };
};

const railing = (c, o, from, to, over, posts) => {
  const metal = o.color2;
  const at = (p) => [from[0] + (to[0] - from[0]) * p, from[1] + (to[1] - from[1]) * p];
  if (o.rail === "glass") shape(c, "rgba(190,218,226,.45)", [from, to, [to[0], to[1] - over + 4], [from[0], from[1] - over + 4]]);
  const n = o.rail === "glass" ? Math.max(Math.round(posts / 5), 2) : posts;
  for (let i = 0; i <= n; i++) {
    const [x, y] = at(i / n);
    line(c, metal, o.rail === "glass" || i === 0 || i === n ? 3 : 1.6, [x, y], [x, y - over]);
  }
  line(c, dark(metal, 0.1), 5, [from[0], from[1] - over + 2.5], [to[0], to[1] - over + 2.5]);
};

export const drawStairs = (c, w, h, o) => {
  const { style, color, color2 } = o;
  const { n, high, over, rise, run } = stairSize(w, h, o);
  const tread = (x, y, tw, t = 5) => {
    rect(c, down(c, y, y + t, light(color, 0.25), color, dark(color, 0.25)), x, y, tw, t);
  };
  if (style === "spiral") {
    const [mid, r] = [w / 2, w * 0.47];
    const step = (Math.PI * 2 * 1.1) / n;
    const order = Array.from({ length: n }, (_, i) => [i, Math.sin(i * step - Math.PI / 2)]);
    const spot = (i) => [mid + Math.cos(i * step - Math.PI / 2) * r, h - (i + 1) * rise];
    const paint = ([i]) => {
      const [x, y] = spot(i);
      const next = Math.cos((i + 1) * step - Math.PI / 2) * r + mid;
      const [lo, hi] = [Math.min(x, next, mid), Math.max(x, next, mid)];
      shape(c, across(c, lo, hi, light(color, 0.15), dark(color, 0.12)), [[mid, y], [x, y], [next, y + 5], [mid, y + 5]]);
      rect(c, color, lo, y, hi - lo, 4.5);
      if (o.rail !== "none") line(c, color2, 1.6, [x, y], [x, y - over]);
    };
    order.filter(([, z]) => z < 0).forEach(paint);
    rect(c, across(c, mid - 6, mid + 6, light(color2, 0.35), color2, dark(color2, 0.4)), mid - 6, 0, 12, h);
    order.filter(([, z]) => z >= 0).forEach(paint);
    if (o.rail !== "none") {
      c.strokeStyle = color2;
      c.lineWidth = 4;
      c.beginPath();
      for (let i = 0; i < n; i++) {
        const [x, y] = spot(i);
        if (i) c.lineTo(x, y - over);
        else c.moveTo(x, y - over);
      }
      c.stroke();
    }
    return;
  }
  // From the side, going up to the right.
  if (style === "closed") {
    const points = [[0, h]];
    for (let i = 0; i < n; i++) points.push([i * run, h - (i + 1) * rise], [(i + 1) * run, h - (i + 1) * rise]);
    points.push([w, h]);
    shape(c, down(c, over, h, light(color2, 0.5), light(color2, 0.35)), points);
    for (let i = 0; i < n; i++) line(c, fade("#000000", 0.2), 0.8, [i * run, h - i * rise], [i * run, h - (i + 1) * rise]);
  } else if (style === "beam") shape(c, down(c, over, h, light(color2, 0.1), dark(color2, 0.2)), [[0, h], [run * 1.6, h], [w, over + 14], [w, over + 6], [w - run * 0.4, over + 6]]);
  for (let i = 0; i < n; i++) tread(i * run - 1.5, h - (i + 1) * rise, run + 3, style === "closed" ? 4 : 6);
  if (o.rail !== "none") railing(c, o, [run * 0.4, h - rise], [w - run * 0.4, h - high], over, Math.min(n * 2, 60));
};
