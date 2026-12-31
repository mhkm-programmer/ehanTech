// Products for the designer. Texts are [english, arabic] pairs.
//
// draw(c, w, h, o) paints the product flat, in centimetres, on a canvas
// context; render.js then fits it onto the photo in perspective.
//   o = { style, color, color2, text, art } and one value per entry in `choices`
//       and `counts` (undefined: worked out from the size)
//
// Products marked `grid` can be divided into rows and columns (see grid.js).
// `cell` draws one cell, with the cell's type as its style; without it `draw` does.
// `cellsInside` means `draw` handles the cells itself.
// `stack` means copies can also go on top of each other, not only side by side.
//
// size is [width, height]; `depth` (front to back) is used by the 3D model.
// `second` is a second colour, and `choices` are extra options.
//
// kind "surface": covers a wall, floor or ceiling and takes on the photo's own
//                 light and shadow. `quad` is its starting place.
// kind "object":  stands in the photo. `at` is the middle of its bottom edge
//                 (`styleAt` for styles that go elsewhere), `k` the pixels per centimetre on a 1200 px wide picture.

import { across, brand, dark, down, ellipse, fade, frame, grain, ink, inside, light, line, pane, picture, random, rect, ring, round, shape, write } from "./paint";
import { drawJoinery } from "./joinery";
import { cellKinds, usualCount } from "./grid";
import { drawAC, drawLights, drawStairs, lampCount, stairSize } from "./fittings";

const atLeast = (least, n) => Math.max(Math.round(n), least);
/** Numbers of parts worked out from the size, used until the customer sets their own. */
export const usual = {
  seats: (w, h, style) => (style === "majlis" ? atLeast(1, w / 80) : atLeast(1, (w - 2 * Math.min(w * 0.09, 22)) / 70)),
  cushions: (w, h, style) => (style === "majlis" ? Math.max(usual.seats(w, h, style) - 1, 0) : 2),
  headCols: () => 4,
  headRows: (w, h, style) => (style === "tufted" ? 4 : 1),
  pillows: () => 2,
  drawers: () => 3,
  units: () => 1,
  legs: () => 2,
  bays: (w, h, style) => atLeast(1, w / (style === "canopy" ? 250 : 300)),
  beams: (w) => atLeast(3, w / 40),
  shelves: (w, h, style) => (style === "kiosk" ? 2 : 3),
  lights: () => 5,
  heads: lampCount,
  steps: (w, h, style, o) => stairSize(w, h, o).n,
};
/** How many of something a product has: the customer's number, or the usual one. */
export const howMany = (o, key, w, h) => o[key] ?? usual[key](w, h, o.style, o);

/** Products looked at from below. */
export const facesDown = ({ name, style }) => name === "ceiling" || (name === "ac" && style === "cassette") || (name === "lights" && style === "profile");

const joined = ["wardrobe", "cabinet", "tv", "kitchen"];
/** Whether a product has doors, drawers or curtains to open on the photo. */
export const canOpen = ({ name, style, grid }) =>
  name === "curtain" ? !grid : joined.includes(name) ? Boolean(grid) || style !== "bookcase" : name === "gate" ? !grid : name === "door" || (name === "glass" && style !== "mirror");
export const isOpen = (l) => (l.name === "curtain" ? l.open === "half" : Boolean(l.opened));
/** What to change to open or close it. */
export const openOrClose = (l) => (l.name === "curtain" ? { open: l.open === "half" ? "closed" : "half" } : { opened: !l.opened });

/** Paints a door leaf, or the same leaf standing open with `behind` showing through. */
const swing = (c, opened, x, y, w, h, right, behind, paint) => {
  if (!opened) {
    paint();
    return;
  }
  if (behind) rect(c, behind, x, y, w, h);
  const hinge = right ? x + w : x;
  c.save();
  c.translate(hinge, 0);
  c.scale(0.3, 1);
  c.translate(-hinge, 0);
  paint();
  rect(c, "rgba(0,0,0,.16)", x, y, w, h);
  c.restore();
};
const DOORWAY = "rgba(34,29,26,.88)";

/* ── Surfaces ─────────────────────────────────────────────── */

const drawFloor = (c, w, h, { style, color }) => {
  const next = random();
  rect(c, dark(color, style === "tiles" || style === "marble" ? 0.22 : 0.4), 0, 0, w, h);
  if (style === "planks") {
    const [pw, pl] = [18, 122];
    for (let r = 0; r * pw < h; r++)
      for (let x = -next() * pl; x < w; x += pl) {
        const tone = next() > 0.5 ? light(color, next() * 0.14) : dark(color, next() * 0.14);
        rect(c, tone, x + 0.2, r * pw + 0.2, pl - 0.4, pw - 0.4);
        grain(c, x, r * pw, pl, pw, color, next);
      }
  } else if (style === "herringbone") {
    const [a, b] = [12, 60];
    c.save();
    c.rotate(Math.PI / 4);
    const reach = w + h;
    // Two boards at right angles make an L that repeats every `a` diagonally.
    for (let i = -Math.ceil(reach / a); i < reach / a; i++)
      for (let j = -Math.ceil(reach / (2 * b)) - 1; j < reach / (2 * b) + 1; j++) {
        const [x, y] = [i * a + j * 2 * b, i * a];
        if (y > reach || y < -reach) continue;
        const tone = () => (next() > 0.5 ? light(color, next() * 0.12) : dark(color, next() * 0.14));
        rect(c, tone(), x + 0.2, y + 0.2, b - 0.4, a - 0.4);
        rect(c, tone(), x + b + 0.2, y + 0.2 - b + a, a - 0.4, b - 0.4);
      }
    c.restore();
  } else if (style === "tiles" || style === "marble") {
    const s = style === "marble" ? 120 : 60;
    for (let y = 0; y < h; y += s)
      for (let x = 0; x < w; x += s)
        inside(c, x + 0.25, y + 0.25, s - 0.5, s - 0.5, 0, () => {
          rect(c, light(color, next() * 0.08), x, y, s, s);
          if (style === "marble")
            for (let i = 0; i < 4; i++) {
              const [px, py] = [x + next() * s, y];
              line(c, fade(dark(color, 0.45), 0.12 + next() * 0.25), 0.3 + next(),
                [px, py], [px + next() * 30 - 10, py + s * 0.35], [px + next() * 60 - 20, py + s * 0.7], [px + next() * 90 - 30, py + s]);
            }
        });
  } else {
    rect(c, color, 0, 0, w, h);
    const dots = Math.min((w * h) / 12, 16000);
    for (let i = 0; i < dots; i++)
      rect(c, fade(next() > 0.5 ? light(color, 0.35) : dark(color, 0.4), 0.35), next() * w, next() * h, style === "grass" ? 0.5 : 1, style === "grass" ? 3 : 1);
    if (style === "carpet") {
      c.strokeStyle = light(color, 0.45);
      c.lineWidth = 3;
      c.strokeRect(14, 14, w - 28, h - 28);
    }
  }
};

const drawWall = (c, w, h, { style, color }) => {
  rect(c, color, 0, 0, w, h);
  if (style === "stripes") for (let x = 0; x < w; x += 24) rect(c, dark(color, 0.12), x, 0, 12, h);
  if (style === "damask")
    for (let r = 0; r * 32 < h + 32; r++)
      for (let x = r % 2 ? 22 : 0; x < w + 22; x += 44) {
        const [y, tone] = [r * 32, light(color, 0.35)];
        for (const s of [-1, 1]) {
          c.fillStyle = tone;
          c.beginPath();
          c.moveTo(x, y - 18);
          c.bezierCurveTo(x + s * 16, y - 8, x + s * 14, y + 6, x, y + 18);
          c.bezierCurveTo(x + s * 4, y + 4, x + s * 5, y - 8, x, y - 18);
          c.fill();
          ellipse(c, tone, x + s * 14, y + 12, 3, 5);
        }
        ellipse(c, tone, x, y, 2.4, 6);
      }
  if (style === "slats")
    for (let x = 0; x < w; x += 8) {
      rect(c, dark(color, 0.7), x, 0, 8, h);
      rect(c, across(c, x, x + 5.6, light(color, 0.14), color, dark(color, 0.25)), x, 0, 5.6, h);
    }
  if (style === "panels") {
    const n = Math.max(Math.round(w / 90), 1);
    const pw = w / n;
    for (let i = 0; i < n; i++)
      for (const [y, ph] of [[14, h * 0.62], [h * 0.62 + 28, h * 0.38 - 48]]) {
        c.strokeStyle = dark(color, 0.22);
        c.lineWidth = 2.4;
        c.strokeRect(i * pw + 11, y, pw - 22, ph);
        c.strokeStyle = light(color, 0.45);
        c.lineWidth = 1;
        c.strokeRect(i * pw + 12.6, y + 1.6, pw - 22, ph);
      }
  }
  if (style === "brick") {
    const next = random();
    rect(c, light(color, 0.55), 0, 0, w, h);
    for (let r = 0; r * 8 < h; r++)
      for (let x = r % 2 ? -12 : 0; x < w; x += 24) rect(c, next() > 0.5 ? light(color, next() * 0.16) : dark(color, next() * 0.2), x + 0.5, r * 8 + 0.5, 23, 7);
  }
};

const drawCeiling = (c, w, h, { style, color }) => {
  rect(c, color, 0, 0, w, h);
  const spot = (x, y) => {
    const g = c.createRadialGradient(x, y, 2, x, y, 26);
    g.addColorStop(0, "rgba(255,244,214,.95)");
    g.addColorStop(0.25, "rgba(255,244,214,.5)");
    g.addColorStop(1, "rgba(255,244,214,0)");
    rect(c, g, x - 26, y - 26, 52, 52);
    ellipse(c, "#FFFDF4", x, y, 5, 5);
  };
  if (style === "plain" || style === "spots") {
    const [wide, along] = [atLeast(1, w / 130), atLeast(1, h / 130)];
    if (style === "spots") for (let i = 0; i < wide; i++) for (let j = 0; j < along; j++) spot(((i + 0.5) * w) / wide, ((j + 0.5) * h) / along);
    return;
  }
  if (style === "grid") {
    const next = random(11);
    for (let x = 0; x < w; x += 60) for (let y = 0; y < h; y += 60) if (Math.round(x / 60) % 3 === 1 && Math.round(y / 60) % 3 === 1) rect(c, "#FFFBEA", x + 4, y + 4, 52, 52);
    for (let i = 0; i < 2500; i++) rect(c, dark(color, 0.18), next() * w, next() * h, 0.8, 0.8);
    for (let x = 0; x <= w; x += 60) rect(c, dark(color, 0.28), x - 1.2, 0, 2.4, h);
    for (let y = 0; y <= h; y += 60) rect(c, dark(color, 0.28), 0, y - 1.2, w, 2.4);
    return;
  }
  const edge = Math.min(w, h) * 0.17;
  const [iw, ih] = [w - 2 * edge, h - 2 * edge];
  if (style === "cove") {
    for (let i = 0; i < 8; i++) {
      c.strokeStyle = `rgba(255,214,140,${0.1 + i * 0.07})`;
      c.lineWidth = (8 - i) * 4;
      c.strokeRect(edge, edge, iw, ih);
    }
    rect(c, light(color, 0.35), edge + 4, edge + 4, iw - 8, ih - 8);
  } else {
    for (const [d, tone] of [[0, dark(color, 0.14)], [12, light(color, 0.2)], [26, dark(color, 0.08)], [34, light(color, 0.35)]])
      rect(c, tone, edge + d, edge + d, iw - 2 * d, ih - 2 * d);
  }
  const n = Math.max(Math.round(w / 130), 2);
  for (let i = 0; i < n; i++) for (const y of [edge / 2, h - edge / 2]) spot(((i + 0.5) * w) / n, y);
};

/* ── Windows, glass and metal ─────────────────────────────── */

const folds = (c, x, y, w, h, color, alpha = 1) => {
  const n = Math.max(Math.round(w / 11), 2);
  const fw = w / n;
  for (let i = 0; i < n; i++) {
    const g = across(c, x + i * fw, x + (i + 1) * fw, fade(dark(color, 0.34), Math.min(alpha * 1.25, 1)), fade(color, alpha), fade(light(color, 0.26), alpha), fade(color, alpha), fade(dark(color, 0.34), Math.min(alpha * 1.25, 1)));
    rect(c, g, x + i * fw, y, fw + 0.2, h);
  }
};

const drawCurtain = (c, w, h, { style, color, open }) => {
  if (["wave", "sheer", "tied"].includes(style)) {
    const cover = open === "half" ? 0.27 : 0.5;
    if (style === "sheer") folds(c, 0, 5, w, h - 5, "#FFFFFF", 0.42);
    for (const left of [true, false]) {
      const pw = w * (style === "sheer" ? 0.2 : cover) * (style === "tied" ? 0.8 : 1);
      const x = left ? 0 : w - pw;
      c.save();
      if (style === "tied") {
        // Gathered by a band two thirds of the way down.
        const [tie, s, edge] = [h * 0.62, left ? 1 : -1, left ? 0 : w];
        c.beginPath();
        c.moveTo(edge, 4);
        c.lineTo(edge + s * pw, 4);
        c.bezierCurveTo(edge + s * pw, h * 0.4, edge + s * pw * 0.7, h * 0.55, edge + s * pw * 0.32, tie);
        c.quadraticCurveTo(edge + s * pw * 0.5, h * 0.8, edge + s * pw * 0.55, h);
        c.lineTo(edge, h);
        c.closePath();
        c.clip();
      }
      folds(c, x, 4, pw, h - 4, color);
      c.restore();
      if (style === "tied") rect(c, dark(color, 0.45), left ? 0 : w - pw * 0.36, h * 0.62 - 3, pw * 0.36, 6);
    }
    round(c, "#4A4A4E", 0, 0, w, 5, 2);
    return;
  }
  const shut = open === "half" ? 0.5 : 1;
  if (style === "roller") {
    const drop = (h - 8) * shut;
    rect(c, down(c, 8, drop + 8, dark(color, 0.14), color, color), 1, 8, w - 2, drop);
    rect(c, dark(color, 0.3), 1, drop + 5, w - 2, 3);
    round(c, light(color, 0.3), 0, 0, w, 9, 2);
  } else if (style === "venetian") {
    const gap = open === "half" ? 1.8 : 4.2;
    for (let y = 8; y < h - 4; y += 5) rect(c, down(c, y, y + gap, light(color, 0.35), color, dark(color, 0.3)), 0, y, w, gap);
    for (const x of [w * 0.15, w * 0.85]) rect(c, dark(color, 0.35), x, 6, 0.8, h - 10);
    round(c, light(color, 0.2), 0, 0, w, 8, 1);
    rect(c, dark(color, 0.15), 0, h - 4, w, 4);
  } else {
    const gap = open === "half" ? 4.5 : 8.6;
    for (let x = 0; x < w - 2; x += 9) rect(c, across(c, x, x + gap, dark(color, 0.22), color, light(color, 0.22)), x, 6, gap, h - 7);
    round(c, "#D9D9DB", 0, 0, w, 7, 1);
  }
};

const drawDoor = (c, w, h, { style, color, opened }) => {
  if (style === "window" || style === "glazed") {
    const n = Math.max(Math.round(w / (style === "window" ? 75 : 95)), 1);
    const pw = w / n;
    const leaf = (i) => {
      pane(c, i * pw, 0, pw, h, 0.5);
      frame(c, color, i * pw, 0, pw, h, 6);
      if (style === "glazed") round(c, "#D5D7DA", i % 2 ? i * pw + 9 : (i + 1) * pw - 12, h * 0.42, 3, h * 0.2, 1.5);
    };
    for (let i = 0; i < n; i++)
      if (n === 1) swing(c, opened, 0, 0, w, h, false, null, () => leaf(0));
      // Sliding panes: every second one moves behind its neighbour.
      else if (!opened || i % 2 || i === n - 1) leaf(i);
    frame(c, color, 0, 0, w, h, 8);
    return;
  }
  const n = w > 130 ? 2 : 1;
  const dw = w / n;
  for (let i = 0; i < n; i++) {
    const x = i * dw;
    swing(c, opened, x, 0, dw, h, i === 1, DOORWAY, () => {
      rect(c, across(c, x, x + dw, light(color, 0.06), color, dark(color, 0.08)), x, 0, dw, h);
      if (style === "louvre") for (let y = 22; y < h - 22; y += 6) rect(c, down(c, y, y + 5, light(color, 0.22), dark(color, 0.4)), x + 14, y, dw - 28, 5);
      else
        for (const [y, ph] of [[18, h * 0.36], [h * 0.36 + 32, h * 0.64 - 50]]) {
          rect(c, dark(color, 0.3), x + 15, y, dw - 30, ph);
          rect(c, light(color, 0.08), x + 17, y + 2, dw - 34, ph - 4);
          rect(c, color, x + 21, y + 6, dw - 42, ph - 12);
        }
      frame(c, dark(color, 0.2), x, 0, dw, h, 5);
      round(c, "#C9A45C", n === 2 && i === 0 ? x + dw - 12 : n === 2 ? x + 8 : x + dw - 12, h * 0.5, 4, 16, 2);
    });
  }
};

/** One pane or panel of a door, window or glass wall. */
const drawOpening = (c, w, h, o) => {
  const { style, color, n, frame: t } = o;
  if (o.opened && ["left", "right", "solid", "louvre"].includes(style)) {
    const whole = { ...o, opened: false };
    swing(c, true, 0, 0, w, h, style === "right", ["left", "right"].includes(style) ? null : DOORWAY, () => drawOpening(c, w, h, whole));
    return;
  }
  const steel = "#D5D7DA";
  if (style === "solid" || style === "louvre") {
    rect(c, across(c, 0, w, light(color, 0.06), color, dark(color, 0.08)), 0, 0, w, h);
    const m = Math.min(14, w * 0.16, h * 0.16);
    if (style === "louvre") for (let y = m; y < h - m - 1; y += 6) rect(c, down(c, y, y + 5, light(color, 0.22), dark(color, 0.4)), m, y, w - 2 * m, Math.min(5, h - m - y));
    else
      for (const [y, ph] of h > 150 ? [[m, h * 0.4 - m * 1.5], [h * 0.4 + m / 2, h * 0.6 - m * 1.5]] : [[m, h - 2 * m]]) {
        rect(c, dark(color, 0.3), m, y, w - 2 * m, ph);
        rect(c, color, m + 1.5, y + 1.5, w - 2 * m - 3, ph - 3);
      }
    frame(c, dark(color, 0.2), 0, 0, w, h, Math.min(5, m * 0.6));
    if (h > 150) round(c, "#C9A45C", w - 12, h * 0.5, 4, 16, 2);
    return;
  }
  if (style === "mirror") {
    rect(c, down(c, 0, h, "#EDF3F5", "#B9C8CF"), 0, 0, w, h);
    pane(c, 0, 0, w, h, 0);
  } else pane(c, 0, 0, w, h, t > 3 ? 0.5 : 0.32);
  if (style === "frosted") rect(c, "rgba(255,255,255,.72)", 0, 0, w, h);
  if (style === "panes") {
    const cols = n || usualCount("panes", w, h);
    const rows = atLeast(1, h / (w / cols) / 1.2);
    for (let i = 1; i < cols; i++) rect(c, color, (i * w) / cols - 1.2, 0, 2.4, h);
    for (let i = 1; i < rows; i++) rect(c, color, 0, (i * h) / rows - 1.2, w, 2.4);
  }
  frame(c, color, 0, 0, w, h, t);
  const long = Math.min(h * 0.22, 40);
  if (style === "left" || style === "right") {
    round(c, steel, style === "left" ? w - t - 5 : t + 2, (h - long) / 2, 3, long, 1.5);
    for (const y of [h * 0.12, h * 0.84]) rect(c, dark(color, 0.35), style === "left" ? 0 : w - 3, y, 3, Math.min(10, h * 0.06));
  }
  if (style === "slide") round(c, steel, t + 2, (h - long) / 2, 3, long, 1.5);
  if (style === "top") round(c, steel, (w - Math.min(w * 0.3, 14)) / 2, t + 2, Math.min(w * 0.3, 14), 3, 1.5);
};

const drawGlass = (c, w, h, { style, color, opened }) => {
  if (style === "mirror") {
    rect(c, "#DCE6EA", 0, 0, w, h);
    inside(c, 0, 0, w, h, 0, () => {
      rect(c, down(c, 0, h, "#EDF3F5", "#B9C8CF"), 0, 0, w, h);
      shape(c, "rgba(255,255,255,.55)", [[w * 0.05, h], [w * 0.5, 0], [w * 0.72, 0], [w * 0.27, h]]);
      shape(c, "rgba(255,255,255,.35)", [[w * 0.45, h], [w * 0.9, 0], [w * 0.95, 0], [w * 0.5, h]]);
    });
    frame(c, color, 0, 0, w, h, 4);
    return;
  }
  const n = Math.max(Math.round(w / 100), 1);
  const pw = w / n;
  for (let i = 0; i < n; i++) pane(c, i * pw, 0, pw, h, style === "shower" ? 0.26 : 0.32);
  if (style === "framed") {
    for (let i = 0; i < n; i++) frame(c, color, i * pw, 0, pw, h, 5);
    for (const y of [h * 0.34, h * 0.67]) rect(c, color, 0, y, w, 3);
  } else {
    for (let i = 1; i < n; i++) rect(c, "rgba(90,120,130,.7)", i * pw - 0.5, 0, 1, h);
    rect(c, color, 0, 0, w, 4);
    rect(c, color, 0, h - 3, w, 3);
    if (style === "frosted") rect(c, "rgba(255,255,255,.72)", 0, h * 0.28, w, h * 0.44);
    round(c, color, pw - 14, h * 0.4, 3.5, h * 0.2, 1.7);
    for (const y of [h * 0.14, h * 0.8]) rect(c, color, 0, y, 8, 9);
  }
  if (!opened) return;
  const door = style === "framed" ? Math.floor((n - 1) / 2) : 0;
  c.clearRect(door * pw, 0, pw, h);
  swing(c, true, door * pw, 0, pw, h, false, null, () => {
    pane(c, door * pw, 0, pw, h, 0.5);
    frame(c, color, door * pw, 0, pw, h, style === "framed" ? 5 : 1.5);
  });
};

const bar = (c, color, x, y, w, h) => rect(c, w < h ? across(c, x, x + w, light(color, 0.35), color, dark(color, 0.35)) : down(c, y, y + h, light(color, 0.3), color, dark(color, 0.35)), x, y, w, h);

/** Crossed wires, between x and x + w. */
const mesh = (c, color, x, y, w, h) =>
  inside(c, x, y, w, h, 0, () => {
    for (let i = -h; i < w; i += 9) {
      line(c, color, 0.8, [x + i, y], [x + i + h, y + h]);
      line(c, color, 0.8, [x + i + h, y], [x + i, y + h]);
    }
  });

const gateLeaf = (c, x, iw, h, { style, color }) => {
  if (style === "bars") {
    const n = Math.round(iw / 13);
    for (let i = 1; i < n; i++) {
      const bx = x + (i * iw) / n;
      bar(c, color, bx - 1.2, 8, 2.4, h - 14);
      shape(c, color, [[bx - 3, 9], [bx, 0], [bx + 3, 9]]);
      ring(c, color, 1, bx, h * 0.5, 4);
    }
  } else if (style === "slats") for (let y = 10; y < h - 8; y += 14) bar(c, color, x, y, iw, 11.5);
  else if (style === "mesh") mesh(c, color, x, 8, iw, h - 10);
  else {
    rect(c, down(c, 0, h, light(color, 0.1), color, dark(color, 0.12)), x, 8, iw, h - 10);
    for (const [py, ph] of [[20, h * 0.4 - 20], [h * 0.4 + 12, h * 0.6 - 30]]) {
      frame(c, dark(color, 0.25), x + 14, py, iw - 28, ph, 2);
      ring(c, "#C9A45C", 1.6, x + iw / 2, py + ph / 2, Math.min(iw, ph) * 0.22);
    }
  }
  for (const [bx, by, bw, bh] of [[x, 8, 5, h - 8], [x + iw - 5, 8, 5, h - 8], [x, 8, iw, 5], [x, h - 8, iw, 5]]) bar(c, color, bx, by, bw, bh);
};

const drawGate = (c, w, h, o) => {
  const { cell } = o;
  const leaves = !cell && w > 220 ? 2 : 1;
  const lw = w / leaves;
  for (let l = 0; l < leaves; l++) swing(c, o.opened && !cell, l * lw + 1, 0, lw - 2, h, l === 1, null, () => gateLeaf(c, l * lw + 1, lw - 2, h, o));
};

const drawRailing = (c, w, h, { style, color, cell }) => {
  const posts = cell ? 1 : Math.max(Math.round(w / 110), 1);
  if (style === "glass") for (let i = 0; i < posts; i++) pane(c, (i * w) / posts + 4, 8, w / posts - 5, h - 12, 0.4);
  else if (style === "slats") for (let y = 9; y < h - 12; y += 13) bar(c, color, 0, y, w, 9);
  else if (style === "solid") rect(c, down(c, 0, h, light(color, 0.1), dark(color, 0.1)), 0, 5, w, h - 9);
  else if (style === "mesh") mesh(c, color, 0, 5, w, h - 9);
  else if (style === "cable") for (let y = 16; y < h - 6; y += 11) bar(c, "#AEB3B8", 0, y, w, 1);
  else for (let x = 10; x < w - 4; x += 11) bar(c, color, x, 5, 1.8, h - 9);
  if (style === "bars") bar(c, color, 0, h - 8, w, 3);
  for (let i = 0; i <= posts; i++) bar(c, color, Math.min((i * w) / posts, w - 5), 3, 5, h - 3);
  bar(c, color, 0, 0, w, 5);
};

/* ── Outdoor ──────────────────────────────────────────────── */

const drawShade = (c, w, h, o) => {
  const { style, color } = o;
  const wood = "#8A6140";
  if (style === "pergola") {
    const inset = w * 0.12;
    for (const x of [inset, w - inset - 9]) bar(c, dark(color, 0.35), x, h * 0.17, 9, h * 0.68);
    const beams = Math.max(howMany(o, "beams", w, h), 1);
    for (let i = 0; i <= beams; i++) {
      const p = i / beams;
      shape(c, i % 2 ? dark(color, 0.12) : color, [[inset + p * (w - 2 * inset) - 5, h * 0.155], [inset + p * (w - 2 * inset) + 5, h * 0.155], [p * w + 8, h * 0.06], [p * w - 8, h * 0.06]]);
    }
    bar(c, color, 0, h * 0.03, w, h * 0.05);
    bar(c, dark(color, 0.2), inset, h * 0.14, w - 2 * inset, h * 0.03);
    for (const x of [6, w - 20]) bar(c, color, x, h * 0.08, 14, h * 0.92);
  } else if (style === "canopy") {
    const n = howMany(o, "bays", w, h);
    const cw = w / n;
    for (let i = 0; i <= n; i++) bar(c, "#8F959B", Math.min(Math.max(i * cw - 4, 0), w - 8), h * 0.14, 8, h * 0.86);
    for (let i = 0; i < n; i++) {
      c.fillStyle = down(c, 0, h * 0.3, light(color, 0.25), color, dark(color, 0.3));
      c.beginPath();
      c.moveTo(i * cw, h * 0.12);
      c.quadraticCurveTo((i + 0.5) * cw, -h * 0.08, (i + 1) * cw, h * 0.12);
      c.lineTo((i + 1) * cw, h * 0.22);
      c.quadraticCurveTo((i + 0.5) * cw, h * 0.08, i * cw, h * 0.22);
      c.fill();
      line(c, fade(dark(color, 0.4), 0.5), 1.2, [(i + 0.5) * cw, h * 0.02], [(i + 0.5) * cw, h * 0.15]);
    }
  } else {
    const n = style === "event" ? howMany(o, "bays", w, h) : 1;
    const tw = w / n;
    for (let i = 0; i < n; i++) {
      const x = i * tw;
      // Back wall, seating and the open front
      rect(c, down(c, h * 0.35, h, dark(color, 0.5), dark(color, 0.35)), x + 6, h * 0.35, tw - 12, h * 0.65);
      if (style === "majlis") {
        for (let s = 0; s < 10; s++) rect(c, s % 2 ? "#F2E8D5" : color, x + 6 + (s * (tw - 12)) / 10, h * 0.35, (tw - 12) / 10, h * 0.4);
        round(c, dark(color, 0.1), x + tw * 0.12, h * 0.72, tw * 0.76, h * 0.1, 4);
        round(c, color, x + tw * 0.1, h * 0.8, tw * 0.8, h * 0.12, 4);
        for (let s = 0; s < 5; s++) round(c, "#C9A45C", x + tw * (0.16 + s * 0.15), h * 0.71, tw * 0.08, h * 0.09, 3);
        rect(c, "#6B2231", x + 6, h * 0.92, tw - 12, h * 0.08);
      } else {
        rect(c, "#FFF4D8", x + tw * 0.15, h * 0.5, tw * 0.7, 2);
        for (const t of [0.25, 0.5, 0.75]) ellipse(c, "#F5F1E8", x + tw * t, h * 0.86, tw * 0.09, h * 0.05);
      }
      for (const left of [true, false]) folds(c, left ? x : x + tw - tw * 0.13, h * 0.35, tw * 0.13, h * 0.65, light(color, style === "majlis" ? 0.55 : 0.25));
      c.fillStyle = across(c, x, x + tw, light(color, 0.28), color, dark(color, 0.22));
      c.beginPath();
      c.moveTo(x + tw / 2, 0);
      c.quadraticCurveTo(x + tw * 0.62, h * 0.24, x + tw, h * 0.33);
      c.lineTo(x, h * 0.33);
      c.quadraticCurveTo(x + tw * 0.38, h * 0.24, x + tw / 2, 0);
      c.fill();
      const flaps = Math.round(tw / 25);
      for (let s = 0; s < flaps; s++) {
        c.fillStyle = s % 2 ? light(color, 0.5) : dark(color, 0.1);
        c.beginPath();
        c.ellipse(x + ((s + 0.5) * tw) / flaps, h * 0.33, tw / flaps / 2, h * 0.05, 0, 0, Math.PI);
        c.fill();
      }
    }
    for (let i = 0; i <= n; i++) bar(c, wood, Math.min(Math.max(i * tw - 3, 0), w - 6), h * 0.33, 6, h * 0.67);
  }
};

/* ── Furniture ────────────────────────────────────────────── */

const cushion = (c, color, x, y, w, h, r = 6) => {
  round(c, dark(color, 0.3), x, y, w, h, r);
  round(c, down(c, y, y + h, light(color, 0.2), color, dark(color, 0.14)), x + 0.6, y + 0.6, w - 1.2, h - 1.8, r);
};

const drawSofa = (c, w, h, o) => {
  const { style, color } = o;
  const loose = howMany(o, "cushions", w, h);
  if (style === "majlis") {
    const n = howMany(o, "seats", w, h);
    const pw = w / n;
    for (let i = 0; i < n; i++) cushion(c, color, i * pw, 0, pw, h * 0.62, 5);
    rect(c, "#C9A45C", 0, h * 0.08, w, 1.2);
    cushion(c, light(color, 0.08), 0, h * 0.54, w, h * 0.3, 4);
    cushion(c, dark(color, 0.18), 0, h * 0.8, w, h * 0.2, 3);
    for (let i = 1; i <= loose; i++) cushion(c, "#D9BE86", (i * w) / (loose + 1) - 11, h * 0.3, 22, h * 0.26, 4);
    return;
  }
  const arm = Math.min(w * 0.09, 22);
  const seats = howMany(o, "seats", w, h);
  const sw = (w - 2 * arm) / seats;
  const chaise = style === "corner" ? 1 : 0;
  for (const x of [8, w - 13]) rect(c, "#3A2A20", x, h - 8, 5, 8);
  cushion(c, dark(color, 0.1), arm * 0.5, 0, w - arm, h * 0.7, 9);
  for (let i = 0; i < seats; i++) cushion(c, color, arm + i * sw, h * 0.08, sw, h * 0.5, 8);
  rect(c, dark(color, 0.22), arm, h * 0.68, w - 2 * arm, h * 0.23);
  for (let i = 0; i < seats - chaise; i++) cushion(c, light(color, 0.07), arm + i * sw, h * 0.5, sw, h * 0.23, 5);
  if (chaise) cushion(c, light(color, 0.09), arm + (seats - 1) * sw, h * 0.5, sw + arm, h * 0.44, 8);
  cushion(c, color, 0, h * 0.3, arm, h * 0.63, 8);
  if (!chaise) cushion(c, color, w - arm, h * 0.3, arm, h * 0.63, 8);
  for (let i = 0; i < loose; i++) cushion(c, light(color, 0.45), loose > 1 ? arm + 5 + (i * (w - 2 * arm - 36)) / (loose - 1) : arm + 5, h * 0.26, 26, 26, 4);
};

const drawBed = (c, w, h, o) => {
  const { style, color } = o;
  const [cols, rows, pillows] = ["headCols", "headRows", "pillows"].map((key) => howMany(o, key, w, h));
  const head = h * 0.62;
  cushion(c, color, 0, 0, w, head + 20, 6);
  if (style === "tufted") {
    for (let r = 0; r < rows; r++)
      for (let x = r % 2 ? 22 : 11; x < w - 5; x += 22) {
        line(c, fade(dark(color, 0.4), 0.35), 0.8, [x - 11, r * 13 + 22], [x, r * 13 + 9], [x + 11, r * 13 + 22]);
        ellipse(c, dark(color, 0.45), x, r * 13 + 9, 1.5, 1.5);
      }
  } else if (style === "panel") {
    for (let i = 1; i < cols; i++) rect(c, dark(color, 0.35), (i * w) / cols - 0.6, 2, 1.2, head);
    for (let i = 1; i < rows; i++) rect(c, dark(color, 0.35), 2, (i * head * 0.62) / rows, w - 4, 1.2);
  } else rect(c, light(color, 0.12), 6, 6, w - 12, head * 0.35);
  const room = (w * 0.94) / Math.max(pillows, 1);
  const pw = Math.min(room * 0.9, w * 0.45);
  for (let i = 0; i < pillows; i++) cushion(c, "#F4F1EA", w * 0.03 + (i + 0.5) * room - pw / 2, h * 0.34, pw, h * 0.2, 9);
  for (let i = 0; i < pillows; i++) cushion(c, light(color, 0.35), w * 0.03 + (i + 0.5) * room - pw * 0.3, h * 0.4, pw * 0.6, h * 0.16, 7);
  cushion(c, "#F7F5F0", 2, h * 0.52, w - 4, h * 0.28, 8);
  cushion(c, light(color, 0.28), 0, h * 0.62, w, h * 0.22, 5);
  rect(c, dark(color, 0.2), 2, h * 0.83, w - 4, h * 0.12);
  for (const x of [8, w - 14]) rect(c, "#2F231B", x, h * 0.94, 6, h * 0.06);
};

const drawDesk = (c, w, h, o) => {
  const { style, color } = o;
  if (style === "chair") {
    const metal = "#55585D";
    for (const x of [0.18, 0.5, 0.82]) {
      line(c, metal, 3, [w / 2, h * 0.84], [w * x, h * 0.95]);
      ellipse(c, "#222", w * x, h * 0.97, 3, 3);
    }
    bar(c, metal, w / 2 - 2.5, h * 0.62, 5, h * 0.24);
    cushion(c, color, w * 0.17, 0, w * 0.66, h * 0.5, 10);
    for (let y = h * 0.08; y < h * 0.44; y += 6) rect(c, fade(dark(color, 0.4), 0.3), w * 0.22, y, w * 0.56, 0.8);
    for (const x of [0.04, 0.84]) {
      round(c, metal, w * x, h * 0.38, w * 0.12, 4, 2);
      rect(c, metal, w * (x + 0.045), h * 0.38, 3, h * 0.2);
    }
    cushion(c, color, w * 0.1, h * 0.52, w * 0.8, h * 0.12, 6);
    return;
  }
  const next = random(3);
  const top = h * 0.13;
  shape(c, light(color, 0.12), [[w * 0.06, 0], [w * 0.94, 0], [w, top], [0, top]]);
  rect(c, dark(color, 0.12), 0, top, w, 4);
  grain(c, w * 0.06, 0, w * 0.88, top, color, next);
  if (style === "meeting") {
    const legs = Math.max(howMany(o, "legs", w, h), 2);
    for (let i = 0; i < legs; i++) {
      const x = w * (0.14 + (i * 0.64) / (legs - 1));
      rect(c, across(c, x, x + w * 0.08, color, dark(color, 0.35)), x, top + 4, w * 0.08, h - top - 4);
    }
    rect(c, dark(color, 0.45), w * 0.22, h * 0.45, w * 0.56, 5);
    return;
  }
  for (const x of [w * 0.03, w * 0.95]) bar(c, "#3C3F44", x, top + 4, w * 0.02, h - top - 4);
  rect(c, dark(color, 0.3), w * 0.05, top + 4, w * 0.62, h * 0.4);
  const rows = howMany(o, "drawers", w, h);
  if (!rows) return;
  for (const x of [0.67, 0.06].slice(0, howMany(o, "units", w, h))) {
    rect(c, color, w * x, top + 4, w * 0.27, h * 0.72);
    for (let i = 0; i < rows; i++) {
      const dh = (h * 0.705) / rows;
      frame(c, dark(color, 0.25), w * (x + 0.01), top + 6 + i * dh, w * 0.25, dh * 0.94, 1.2);
      round(c, "#C9CCD0", w * (x + 0.1), top + 6 + (i + 0.45) * dh, w * 0.07, 1.6, 0.8);
    }
  }
};

/* ── Events ───────────────────────────────────────────────── */

const drawBooth = (c, w, h, o) => {
  const { style, color } = o;
  const paper = light(color, 0.9);
  if (style === "stage" || style === "wedding") {
    rect(c, paper, w * 0.06, 0, w * 0.88, h * 0.78);
    folds(c, w * 0.06, 0, w * 0.88, h * 0.78, style === "wedding" ? light(color, 0.75) : color);
    if (style === "wedding") {
      const next = random(9);
      ring(c, "#C8A464", 4, w / 2, h * 0.44, h * 0.31);
      for (let i = 0; i < 90; i++) {
        const a = Math.PI * (0.65 + (i / 90) * 1.7);
        const r = h * 0.31 + (next() - 0.5) * 16;
        ellipse(c, [color, light(color, 0.5), "#FFFFFF", "#7F9A72"][i % 4], w / 2 + Math.cos(a) * r, h * 0.44 + Math.sin(a) * r, 4 + next() * 5, 4 + next() * 5);
      }
      cushion(c, "#FBF8F2", w * 0.36, h * 0.52, w * 0.28, h * 0.2, 9);
      cushion(c, "#FFFFFF", w * 0.34, h * 0.64, w * 0.32, h * 0.12, 6);
      if (o.art || o.text) brand(c, o, w * 0.38, h * 0.2, w * 0.24, h * 0.24, dark(color, 0.35));
    } else {
      rect(c, "#14151A", w * 0.24, h * 0.1, w * 0.52, h * 0.5);
      if (o.art) picture(c, o.art, w * 0.25, h * 0.115, w * 0.5, h * 0.47, true);
      write(c, o.text, w / 2, h * 0.35, w * 0.46, h * 0.12, "#FFFFFF");
      for (const x of [0.12, 0.84]) rect(c, "#22242A", w * x, h * 0.3, w * 0.05, h * 0.45);
      const lights = howMany(o, "lights", w, h);
      for (let i = 0; i < lights; i++) round(c, "#22242A", w * (0.1 + ((i + 0.5) * 0.8) / lights) - 7, 0, 14, 15, 2);
    }
    shape(c, light(color, 0.2), [[w * 0.06, h * 0.76], [w * 0.94, h * 0.76], [w, h * 0.88], [0, h * 0.88]]);
    rect(c, down(c, h * 0.88, h, dark(color, 0.1), dark(color, 0.5)), 0, h * 0.88, w, h * 0.12);
    return;
  }
  const kiosk = style === "kiosk";
  const wall = kiosk ? 0.12 : 0.05;
  if (!kiosk) {
    rect(c, down(c, 0, h, paper, light(color, 0.72)), w * wall, h * 0.1, w * (1 - 2 * wall), h * 0.82);
    rect(c, dark(color, 0.2), w * wall, h * 0.1, w * 0.18, h * 0.82);
    rect(c, "#15171C", w * 0.66, h * 0.3, w * 0.24, h * 0.22);
    if (o.art) picture(c, o.art, w * 0.665, h * 0.305, w * 0.23, h * 0.21, true);
    const shelves = howMany(o, "shelves", w, h);
    for (let i = 0; i < shelves; i++) rect(c, light(color, 0.3), w * 0.27, h * (0.28 + ((i + 1) * 0.42) / (shelves + 1)), w * 0.3, 3);
  } else {
    for (const x of [wall, 1 - wall - 0.04]) rect(c, dark(color, 0.35), w * x, h * 0.2, w * 0.04, h * 0.5);
    rect(c, "rgba(30,32,38,.82)", w * 0.16, h * 0.2, w * 0.68, h * 0.42);
    const shelves = howMany(o, "shelves", w, h);
    for (let i = 0; i < shelves; i++) rect(c, "#C9A97C", w * 0.18, h * (0.22 + ((i + 1) * 0.38) / (shelves + 1)), w * 0.64, 3);
  }
  round(c, across(c, 0, w, light(color, 0.1), color, dark(color, 0.15)), 0, 0, w, h * 0.2, 3);
  brand(c, { ...o, text: o.text || (o.art ? "" : "Your brand") }, w * 0.1, h * 0.025, w * 0.8, h * 0.15, ink(color));
  const [cx, cw] = kiosk ? [0.06, 0.88] : [0.28, 0.36];
  rect(c, across(c, w * cx, w * (cx + cw), light(color, 0.15), color, dark(color, 0.25)), w * cx, h * 0.64, w * cw, h * 0.36);
  rect(c, "#F3EFE7", w * cx - 4, h * 0.62, w * cw + 8, h * 0.035);
  brand(c, { art: o.art, text: o.art ? "" : o.text }, w * (cx + 0.06), h * 0.72, w * (cw - 0.12), h * 0.2, ink(color));
};

/* ── Printing, screens and gifts ──────────────────────────── */

const drawPrint = (c, w, h, o) => {
  const { style, color } = o;
  const on = ink(color);
  if (style === "banner" || style === "card") {
    rect(c, color, 0, 0, w, h);
    if (o.art) picture(c, o.art, w * 0.04, h * 0.1, w * 0.34, h * 0.8, false);
    else rect(c, light(color, 0.18), 0, 0, w * 0.05, h);
    write(c, o.text || "Your business name", o.art ? w * 0.69 : w * 0.53, h * 0.42, w * (o.art ? 0.54 : 0.8), h * 0.26, on, 700);
    rect(c, fade(on, 0.5), o.art ? w * 0.46 : w * 0.3, h * 0.62, w * 0.46, h * 0.008);
    write(c, style === "card" ? "+974 0000 0000" : "Doha, Qatar", o.art ? w * 0.69 : w * 0.53, h * 0.74, w * 0.4, h * 0.11, on, 400);
    if (style === "banner") for (const [x, y] of [[3, 3], [w - 3, 3], [3, h - 3], [w - 3, h - 3]]) ring(c, "#C9CCD0", 0.7, x, y, 1.4);
  } else if (style === "frame") {
    rect(c, color, 0, 0, w, h);
    const t = Math.min(w, h) * 0.07;
    frame(c, color, 0, 0, w, h, t);
    rect(c, "#FBFAF6", t, t, w - 2 * t, h - 2 * t);
    const m = t * 2.1;
    rect(c, "#D7DBDE", m, m, w - 2 * m, h - 2 * m);
    if (o.art) picture(c, o.art, m, m, w - 2 * m, h - 2 * m, true);
    else write(c, o.text || "Your photo", w / 2, h / 2, w * 0.5, h * 0.09, "#5B6168");
  } else if (style === "mug") {
    c.lineCap = "round";
    ring(c, dark(color, 0.12), w * 0.085, w * 0.8, h * 0.5, w * 0.13, h * 0.24);
    const body = across(c, 0, w * 0.8, dark(color, 0.2), light(color, 0.25), color, dark(color, 0.28));
    round(c, body, 0, h * 0.06, w * 0.8, h * 0.92, [0, 0, w * 0.1, w * 0.1]);
    ellipse(c, light(color, 0.2), w * 0.4, h * 0.07, w * 0.4, h * 0.06);
    ellipse(c, dark(color, 0.35), w * 0.4, h * 0.075, w * 0.36, h * 0.045);
    brand(c, { ...o, text: o.text || (o.art ? "" : "Your logo") }, w * 0.14, h * 0.24, w * 0.52, h * 0.56, on);
  } else {
    // T-shirt
    c.fillStyle = across(c, 0, w, dark(color, 0.12), color, light(color, 0.08), color, dark(color, 0.14));
    c.beginPath();
    c.moveTo(w * 0.36, h * 0.02);
    c.quadraticCurveTo(w * 0.5, h * 0.12, w * 0.64, h * 0.02);
    c.lineTo(w * 0.79, h * 0.07);
    c.lineTo(w, h * 0.3);
    c.lineTo(w * 0.86, h * 0.4);
    c.lineTo(w * 0.79, h * 0.33);
    c.lineTo(w * 0.8, h * 0.98);
    c.quadraticCurveTo(w * 0.5, h * 1.01, w * 0.2, h * 0.98);
    c.lineTo(w * 0.21, h * 0.33);
    c.lineTo(w * 0.14, h * 0.4);
    c.lineTo(0, h * 0.3);
    c.lineTo(w * 0.21, h * 0.07);
    c.closePath();
    c.fill();
    c.strokeStyle = fade(dark(color, 0.5), 0.5);
    c.lineWidth = 0.5;
    c.stroke();
    c.beginPath();
    c.moveTo(w * 0.36, h * 0.02);
    c.quadraticCurveTo(w * 0.5, h * 0.16, w * 0.64, h * 0.02);
    c.stroke();
    brand(c, { ...o, text: o.text || (o.art ? "" : "Your logo") }, w * 0.31, h * 0.22, w * 0.38, h * 0.34, on);
  }
};

const drawDigital = (c, w, h, o) => {
  const { style, color } = o;
  if (style === "website") {
    round(c, "#23252B", w * 0.08, 0, w * 0.84, h * 0.9, 1.2);
    rect(c, "#FFFFFF", w * 0.1, h * 0.035, w * 0.8, h * 0.82);
    rect(c, color, w * 0.1, h * 0.035, w * 0.8, h * 0.08);
    brand(c, { ...o, text: o.text || "Your business" }, w * 0.12, h * 0.045, w * 0.2, h * 0.06, ink(color));
    for (let i = 0; i < 4; i++) rect(c, fade(ink(color), 0.6), w * (0.6 + i * 0.07), h * 0.07, w * 0.045, h * 0.012);
    rect(c, light(color, 0.75), w * 0.1, h * 0.115, w * 0.8, h * 0.4);
    if (o.art) picture(c, o.art, w * 0.5, h * 0.115, w * 0.4, h * 0.4, true);
    write(c, o.text || "Your business", w * 0.3, h * 0.25, w * 0.34, h * 0.08, dark(color, 0.4), 700);
    round(c, color, w * 0.2, h * 0.36, w * 0.2, h * 0.07, 0.4);
    for (let i = 0; i < 3; i++) {
      rect(c, light(color, 0.6), w * (0.14 + i * 0.25), h * 0.56, w * 0.22, h * 0.15);
      rect(c, "#C9CDD2", w * (0.14 + i * 0.25), h * 0.74, w * 0.16, h * 0.015);
      rect(c, "#DDE0E4", w * (0.14 + i * 0.25), h * 0.775, w * 0.2, h * 0.012);
    }
    round(c, down(c, h * 0.9, h, "#C5C9CE", "#8D9299"), 0, h * 0.9, w, h * 0.1, [0, 0, 2, 2]);
  } else if (style === "post") {
    round(c, "#FFFFFF", 0, 0, w, h, w * 0.04);
    ellipse(c, color, w * 0.11, h * 0.07, w * 0.055, w * 0.055);
    write(c, o.text || "Your business", w * 0.42, h * 0.07, w * 0.46, h * 0.035, "#1F1D24");
    rect(c, down(c, h * 0.13, h * 0.85, light(color, 0.15), dark(color, 0.25)), 0, h * 0.13, w, h * 0.72);
    if (o.art) picture(c, o.art, 0, h * 0.13, w, h * 0.72, true);
    else write(c, o.text || "Your offer", w / 2, h * 0.48, w * 0.8, h * 0.1, ink(color), 700);
    for (let i = 0; i < 3; i++) ring(c, "#1F1D24", w * 0.008, w * (0.09 + i * 0.11), h * 0.92, w * 0.03);
  } else {
    round(c, dark(color, 0.35), 0, 0, w, h, w * 0.15);
    const body = [w * 0.025, w * 0.025, w * 0.95, h - w * 0.05, w * 0.13];
    round(c, across(c, 0, w, light(color, 0.12), color, dark(color, 0.1)), ...body);
    inside(c, ...body, () => {
      if (o.art) picture(c, o.art, 0, 0, w, h, true);
      write(c, o.text || (o.art ? "" : "Your photo"), w / 2, h * 0.8, w * 0.8, h * 0.07, o.art ? "#FFFFFF" : ink(color));
    });
    round(c, "#1B1C20", w * 0.08, h * 0.035, w * 0.42, w * 0.42, w * 0.1);
    for (const [x, y] of [[0.19, 0.075], [0.19, 0.155], [0.38, 0.115]]) {
      ellipse(c, "#3B3E45", w * x, h * y, w * 0.075, w * 0.075);
      ellipse(c, "#0B0C0F", w * x, h * y, w * 0.045, w * 0.045);
    }
  }
};

const drawGift = (c, w, h, o) => {
  const { style, color } = o;
  if (style === "perfume") {
    round(c, down(c, 0, h * 0.2, "#E7C988", "#A9823F"), w * 0.32, 0, w * 0.36, h * 0.2, 0.3);
    rect(c, "#B9BDC1", w * 0.4, h * 0.19, w * 0.2, h * 0.07);
    round(c, "rgba(225,232,236,.75)", 0, h * 0.25, w, h * 0.75, 0.8);
    round(c, across(c, 0, w, fade(dark(color, 0.2), 0.85), fade(light(color, 0.35), 0.85), fade(color, 0.9)), w * 0.07, h * 0.36, w * 0.86, h * 0.58, 0.5);
    rect(c, "rgba(255,255,255,.4)", w * 0.12, h * 0.3, w * 0.07, h * 0.6);
    rect(c, "#FBF8F0", w * 0.25, h * 0.5, w * 0.5, h * 0.28);
    brand(c, { ...o, text: o.text || (o.art ? "" : "Your name") }, w * 0.28, h * 0.53, w * 0.44, h * 0.22, "#1F1D24");
  } else if (style === "watch") {
    rect(c, across(c, w * 0.22, w * 0.78, dark(color, 0.25), color, light(color, 0.12), dark(color, 0.3)), w * 0.24, 0, w * 0.52, h);
    for (const x of [0.28, 0.71]) for (let y = 0.02; y < 1; y += 0.04) rect(c, light(color, 0.5), w * x, h * y, w * 0.012, h * 0.018);
    const r = w * 0.47;
    const g = c.createLinearGradient(0, h / 2 - r, w, h / 2 + r);
    g.addColorStop(0, "#F3DFA8");
    g.addColorStop(1, "#8E6B30");
    ellipse(c, g, w / 2, h / 2, r, r);
    rect(c, "#A98443", w * 0.95, h * 0.485, w * 0.05, h * 0.03);
    ellipse(c, "#FBFAF5", w / 2, h / 2, r * 0.86, r * 0.86);
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      line(c, "#1F1D24", i % 3 ? w * 0.012 : w * 0.026, [w / 2 + Math.cos(a) * r * 0.7, h / 2 + Math.sin(a) * r * 0.7], [w / 2 + Math.cos(a) * r * 0.8, h / 2 + Math.sin(a) * r * 0.8]);
    }
    brand(c, o, w * 0.38, h / 2 - r * 0.5, w * 0.24, r * 0.3, "#1F1D24");
    line(c, "#1F1D24", w * 0.028, [w / 2, h / 2], [w / 2 - r * 0.36, h / 2 - r * 0.24]);
    line(c, "#1F1D24", w * 0.02, [w / 2, h / 2], [w / 2 + r * 0.5, h / 2 - r * 0.34]);
    ellipse(c, "#8E6B30", w / 2, h / 2, w * 0.025, w * 0.025);
  } else if (style === "wallet") {
    round(c, dark(color, 0.4), 0, 0, w, h, 0.7);
    round(c, down(c, 0, h, light(color, 0.12), color, dark(color, 0.15)), 0.06, 0.06, w - 0.12, h - 0.2, 0.7);
    c.setLineDash([0.28, 0.18]);
    c.strokeStyle = light(color, 0.5);
    c.lineWidth = 0.06;
    c.strokeRect(0.4, 0.4, w - 0.8, h - 0.8);
    c.setLineDash([]);
    brand(c, { ...o, text: o.text || (o.art ? "" : "Your name") }, w * 0.5, h * 0.58, w * 0.4, h * 0.26, light(color, 0.6));
  } else {
    const ry = h * 0.42;
    for (const x of [0.25, 0.75]) {
      ellipse(c, color, w * x, h * 0.52, w * 0.23, ry + h * 0.05);
      ellipse(c, down(c, h * 0.1, h * 0.95, "#15181D", "#6C7680"), w * x, h * 0.54, w * 0.2, ry - h * 0.04);
      shape(c, "rgba(255,255,255,.16)", [[w * (x - 0.1), h * 0.8], [w * (x + 0.04), h * 0.2], [w * (x + 0.09), h * 0.2], [w * (x - 0.05), h * 0.8]]);
    }
    round(c, color, w * 0.42, h * 0.26, w * 0.16, h * 0.13, h * 0.05);
    for (const x of [0, 0.95]) rect(c, dark(color, 0.2), w * x, h * 0.22, w * 0.05, h * 0.16);
  }
};

/* ── The list ─────────────────────────────────────────────── */

const colors = {
  wood: [["#C19A6B", ["Oak", "بلوط"]], ["#6B4A32", ["Walnut", "جوز"]], ["#9A958C", ["Grey oak", "بلوط رمادي"]], ["#D8C3A1", ["Light beige", "بيج فاتح"]], ["#3E2C22", ["Dark brown", "بني داكن"]], ["#EDEAE4", ["White", "أبيض"]], ["#5C7F3D", ["Green", "أخضر"]]],
  paint: [["#A9B49A", ["Sage", "أخضر هادئ"]], ["#F1EEE6", ["Off white", "أبيض مطفي"]], ["#D9C7A8", ["Sand", "رملي"]], ["#A9C3D1", ["Sky", "سماوي"]], ["#DDB6AC", ["Blush", "وردي هادئ"]], ["#4A4D52", ["Charcoal", "فحمي"]], ["#8A1538", ["Maroon", "عنابي"]], ["#B98B5E", ["Oak", "بلوط"]], ["#A65E46", ["Brick red", "أحمر طوبي"]]],
  fabric: [["#B9A78E", ["Beige", "بيج"]], ["#EFE9DC", ["Ivory", "عاجي"]], ["#8B8F94", ["Grey", "رمادي"]], ["#8A1538", ["Maroon", "عنابي"]], ["#2C3E5C", ["Navy", "كحلي"]], ["#6F7752", ["Olive", "زيتي"]], ["#2B2C30", ["Black", "أسود"]]],
  metal: [["#2A2B2E", ["Black", "أسود"]], ["#EDEDEB", ["White", "أبيض"]], ["#6E5138", ["Bronze", "برونزي"]], ["#B4B9BE", ["Silver", "فضي"]], ["#B8965A", ["Gold", "ذهبي"]], ["#4C5A4C", ["Green", "أخضر"]]],
  ceiling: [["#F4F2ED", ["White", "أبيض"]], ["#E6DCCA", ["Cream", "كريمي"]], ["#CFD3D6", ["Light grey", "رمادي فاتح"]], ["#3C3F44", ["Charcoal", "فحمي"]]],
  bright: [["#8A1538", ["Maroon", "عنابي"]], ["#FFFFFF", ["White", "أبيض"]], ["#1F2A44", ["Navy", "كحلي"]], ["#1B1C20", ["Black", "أسود"]], ["#C8A464", ["Gold", "ذهبي"]], ["#1F7A5C", ["Green", "أخضر"]], ["#2F6DB5", ["Blue", "أزرق"]]],
};

const none = ["space", ["Empty space", "فراغ"]];
const count = (key, label, min, max, styles) => ({ key, label, min, max, styles });
const metalwork = [["bars", ["Steel bars", "قضبان حديد"]], ["slats", ["Horizontal slats", "شرائح أفقية"]], ["mesh", ["Wire mesh", "شبك"]], ["solid", ["Solid panel", "لوح مصمت"]]];

const wallQuad = [[0.125, 0.1375], [0.875, 0.1375], [0.875, 0.75], [0.125, 0.75]];
const openChoice = {
  key: "open",
  label: ["Position", "الوضع"],
  options: [["half", ["Half open", "نصف مفتوحة"]], ["closed", ["Closed", "مغلقة"]]],
};
// Cabinets, TV units, kitchens and wardrobes. The first option of each is the usual one.
const joineryChoices = [
  { key: "material", label: ["Material", "المادة"], options: [["melamine", ["Melamine, wood look", "ميلامين بنقشة خشب"]], ["mdf", ["MDF, painted", "إم دي إف مدهون"]], ["plywood", ["Plywood", "خشب أبلكاش"]], ["aluminium", ["Aluminium frame", "إطار ألمنيوم"]]] },
  { key: "fronts", label: ["Door design", "تصميم الأبواب"], options: [["plain", ["Plain", "سادة"]], ["shaker", ["Framed", "بإطار"]], ["fluted", ["Fluted", "مضلعة"]]] },
  { key: "grip", label: ["Handle type", "نوع المقبض"], options: [["bar", ["Bar handle", "مقبض مستقيم"]], ["long", ["Long bar", "مقبض طويل"]], ["knob", ["Knob", "مقبض دائري"]], ["edge", ["Edge profile", "بروفايل على الحافة"]], ["push", ["Push to open, no handle", "فتح بالضغط بدون مقبض"]]] },
  { key: "handle", label: ["Handle colour", "لون المقبض"], options: [["gold", ["Gold", "ذهبي"]], ["black", ["Black", "أسود"]], ["steel", ["Steel", "فضي"]], ["none", ["No handles", "بدون مقابض"]]] },
  { key: "glass", label: ["Glass", "الزجاج"], options: [["clear", ["Clear", "شفاف"]], ["frosted", ["Frosted", "مثلج"]], ["tinted", ["Smoked grey", "رمادي مدخن"]], ["bronze", ["Bronze", "برونزي"]], ["fluted", ["Fluted", "مضلع"]]] },
  { key: "hinge", label: ["Hinges", "المفصلات"], options: [["soft", ["Soft-close", "إغلاق هادئ"]], ["standard", ["Standard", "عادية"]], ["wide", ["Wide opening, 165°", "فتح واسع 165°"]]] },
  { key: "inside", label: ["Inside", "من الداخل"], options: [["filled", ["With things inside", "مع أغراض بالداخل"]], ["empty", ["Empty", "فارغة"]]] },
  { key: "opening", label: ["Open button opens", "زر الفتح يفتح"], options: [["all", ["Doors and drawers", "الأبواب والأدراج"]], ["doors", ["Doors only", "الأبواب فقط"]], ["drawers", ["Drawers only", "الأدراج فقط"]]] },
];
const stone = [["#F1EFEA", ["White marble", "رخام أبيض"]], ["#2B2C30", ["Black granite", "جرانيت أسود"]], ["#B9B2A6", ["Grey stone", "حجر رمادي"]], ["#D8C3A1", ["Beige stone", "حجر بيج"]], ["#A97C50", ["Wood", "خشب"]]];
const joineryColors = [["#EDEAE4", ["White", "أبيض"]], ["#C19A6B", ["Oak", "بلوط"]], ["#6B4A32", ["Walnut", "جوز"]], ["#8E9A86", ["Sage green", "أخضر هادئ"]], ["#2F4A43", ["Dark green", "أخضر داكن"]], ["#34465C", ["Navy", "كحلي"]], ["#9A958C", ["Grey", "رمادي"]], ["#2E2D31", ["Black", "أسود"]]];

export const products = {
  curtain: {
    label: ["Curtains and blinds", "الستائر والبلايند"], kind: "object", scene: "window", size: [270, 250], at: [0.5, 0.75], k: 1.8, colors: colors.fabric, choices: [openChoice], depth: 14, draw: drawCurtain, stack: true,
    styles: [["wave", ["Wave curtains", "ستائر ويفي"]], ["sheer", ["Sheer with side panels", "شيفون مع جوانب"]], ["tied", ["Tied back", "ستائر مربوطة"]], ["roller", ["Roller blind", "رول"]], ["venetian", ["Venetian blind", "ستائر معدنية"]], ["vertical", ["Vertical blind", "ستائر عمودية"]]],
  },
  wardrobe: {
    label: ["Wardrobes", "خزائن الملابس"], kind: "object", scene: "bedroom", size: [300, 240], depth: 60, at: [0.5, 0.79], k: 1.8, colors: colors.wood, ground: true, choices: joineryChoices, draw: drawJoinery("wardrobe"), grid: cellKinds.wardrobe, cellsInside: true, stack: true,
    styles: [["hinged", ["Hinged doors", "أبواب مفصلية"]], ["sliding", ["Sliding with mirror", "أبواب منزلقة مع مرآة"]], ["open", ["With open shelves", "مع رفوف مفتوحة"]]],
  },
  cabinet: {
    label: ["Cabinets", "الخزائن والكبائن"], kind: "object", scene: "room", size: [160, 85], depth: 42, at: [0.5, 0.82], k: 2.2, colors: joineryColors, ground: true, choices: joineryChoices, draw: drawJoinery("cabinet"), grid: cellKinds.cabinet, cellsInside: true, stack: true,
    second: { label: ["Top colour", "لون السطح"], colors: stone },
    styles: [["sideboard", ["Sideboard", "بوفيه"]], ["storage", ["Storage cabinet", "خزانة تخزين"]], ["display", ["Glass display cabinet", "خزانة عرض زجاجية"]], ["shoe", ["Shoe cabinet", "خزانة أحذية"]], ["vanity", ["Bathroom vanity", "خزانة مغسلة"]], ["bookcase", ["Bookcase", "مكتبة كتب"]]],
    styleSize: { storage: [100, 210], display: [100, 200], shoe: [80, 120], vanity: [120, 95], bookcase: [120, 210] },
    styleDepth: { shoe: 26, vanity: 50, bookcase: 32 },
    styleColor: { sideboard: "#C19A6B", bookcase: "#6B4A32" },
  },
  tv: {
    label: ["TV cabinets", "خزائن التلفزيون"], kind: "object", scene: "room", size: [320, 240], depth: 45, at: [0.5, 0.79], k: 1.9, colors: joineryColors, ground: true, choices: joineryChoices, draw: drawJoinery("tv"), grid: cellKinds.tv, cellsInside: true, stack: true,
    second: { label: ["Back panel colour", "لون اللوح الخلفي"], colors: [["#A97C50", ["Wood", "خشب"]], ["#5B4030", ["Walnut", "جوز"]], ["#2B2C30", ["Black", "أسود"]], ["#B9B2A6", ["Grey stone", "حجر رمادي"]], ["#F1EFEA", ["White marble", "رخام أبيض"]]] },
    styles: [["wall", ["Full wall unit", "وحدة جدار كاملة"]], ["floating", ["Floating unit with panel", "وحدة معلقة مع لوح"]], ["stand", ["Low TV stand", "طاولة تلفزيون منخفضة"]]],
    styleSize: { floating: [260, 210], stand: [200, 52] }, styleDepth: { floating: 40, stand: 42 },
  },
  kitchen: {
    label: ["Kitchen cabinets", "خزائن المطبخ"], kind: "object", scene: "kitchen", size: [420, 240], depth: 60, at: [0.5, 0.79], k: 1.9, colors: joineryColors, ground: true, choices: joineryChoices, draw: drawJoinery("kitchen"), grid: cellKinds.kitchen, cellsInside: true, stack: true,
    second: { label: ["Worktop colour", "لون سطح العمل"], colors: stone },
    styles: [["straight", ["One wall", "جدار واحد"]], ["tall", ["With tall units and oven", "مع خزائن طويلة وفرن"]], ["corner", ["L-shaped", "على شكل L"]], ["island", ["With island", "مع جزيرة"]]],
    styleDepth: { corner: 240 }, depthLabel: { corner: ["Side length", "طول الجانب"] },
    styleColor: { corner: "#8E9A86", island: "#34465C" },
  },
  wall: {
    label: ["Wall paint, paper and panels", "دهان وورق وألواح الجدران"], kind: "surface", scene: "room", size: [500, 272], quad: wallQuad, colors: colors.paint, draw: drawWall,
    styles: [["paint", ["Paint", "دهان"]], ["damask", ["Patterned wallpaper", "ورق جدران مزخرف"]], ["stripes", ["Striped wallpaper", "ورق جدران مخطط"]], ["slats", ["Wood slat panels", "ألواح خشبية"]], ["panels", ["Classic mouldings", "إطارات كلاسيكية"]], ["brick", ["Brick", "طوب"]]],
    styleColor: { slats: "#B98B5E", brick: "#A65E46" },
  },
  floor: {
    label: ["Flooring", "الأرضيات"], kind: "surface", scene: "room", size: [500, 400], quad: [[0.125, 0.75], [0.875, 0.75], [1, 1], [0, 1]], colors: colors.wood, draw: drawFloor,
    styles: [["planks", ["Planks", "ألواح"]], ["herringbone", ["Herringbone", "متعرج"]], ["tiles", ["Tiles, 60 x 60", "بلاط 60 × 60"]], ["marble", ["Marble, 120 x 120", "رخام 120 × 120"]], ["carpet", ["Carpet", "سجاد"]], ["grass", ["Artificial grass", "عشب صناعي"]]],
    styleColor: { grass: "#5C7F3D", marble: "#EDEAE4", tiles: "#D8C3A1", carpet: "#9A958C" },
  },
  ceiling: {
    label: ["Ceilings", "الأسقف"], kind: "surface", scene: "ceiling", size: [500, 400], quad: [[0, 0], [1, 0], [0.875, 0.3875], [0.125, 0.3875]], colors: colors.ceiling, draw: drawCeiling,
    styles: [["cove", ["Cove with hidden light", "جبس مع إضاءة مخفية"]], ["stepped", ["Stepped gypsum", "جبس متدرج"]], ["grid", ["Office grid tiles", "بلاطات مكاتب"]]],
  },
  door: {
    label: ["Doors and windows", "الأبواب والنوافذ"], kind: "object", scene: "marblehall", size: [180, 220], depth: 10, at: [0.5, 0.75], k: 1.8, colors: colors.metal, draw: drawDoor, grid: cellKinds.door, cell: (c, w, h, o) => drawOpening(c, w, h, { ...o, frame: 5 }), stack: true,
    styles: [["glazed", ["Glass door", "باب زجاجي"]], ["window", ["Window", "نافذة"]], ["solid", ["Panel door", "باب مصمت"]], ["louvre", ["Louvre door", "باب شرائح"]]],
  },
  glass: {
    label: ["Glass partitions and mirrors", "القواطع الزجاجية والمرايا"], kind: "object", scene: "office", size: [400, 260], depth: 4, at: [0.5, 0.75], k: 1.8, colors: colors.metal, draw: drawGlass, grid: cellKinds.glass, cell: (c, w, h, o) => drawOpening(c, w, h, { ...o, frame: o.layout === "framed" || o.layout === "mirror" ? 4 : 1 }), stack: true,
    styles: [["framed", ["Framed partition", "قاطع بإطار"]], ["frameless", ["Frameless partition", "قاطع بدون إطار"]], ["frosted", ["Frosted band", "زجاج مثلج"]], ["shower", ["Shower glass", "زجاج شاور"]], ["mirror", ["Mirror", "مرآة"]]],
    styleSize: { shower: [160, 200], mirror: [120, 160] },
  },
  gate: {
    label: ["Gates", "البوابات"], kind: "object", scene: "gate", size: [400, 220], depth: 6, at: [0.5, 0.8], k: 1.5, colors: colors.metal, draw: drawGate, grid: [...metalwork, none],
    styles: [["bars", ["Steel bars", "قضبان حديد"]], ["slats", ["Horizontal slats", "شرائح أفقية"]], ["solid", ["Solid panel", "مصمتة"]]],
  },
  railing: {
    label: ["Railings and balustrades", "الدرابزين"], kind: "object", scene: "room", size: [400, 105], depth: 5, at: [0.5, 0.88], k: 2.1, colors: colors.metal, draw: drawRailing, grid: [metalwork[0], ["glass", ["Glass", "زجاج"]], ["cable", ["Steel cable", "أسلاك فولاذية"]], ...metalwork.slice(1), none], stack: true,
    styles: [["bars", ["Steel bars", "قضبان حديد"]], ["glass", ["Glass", "زجاج"]], ["cable", ["Steel cable", "أسلاك فولاذية"]]],
  },
  shade: {
    label: ["Tents, pergolas and shades", "الخيام والبرجولات والمظلات"], kind: "object", scene: "yard", size: [600, 320], depth: 400, at: [0.5, 0.9], k: 1.4, colors: [["#B08A5B", ["Sand", "رملي"]], ["#8A1538", ["Maroon", "عنابي"]], ["#EDE6D6", ["Cream", "كريمي"]], ["#3F4347", ["Charcoal", "فحمي"]], ["#2F5D50", ["Green", "أخضر"]], ["#34527A", ["Blue", "أزرق"]]], ground: true, draw: drawShade,
    counts: [count("beams", ["Roof beams", "عوارض السقف"], 2, 40, ["pergola"]), count("bays", ["Bays", "عدد الأقسام"], 1, 8, ["canopy", "event"])],
    styles: [["pergola", ["Pergola", "برجولة"]], ["canopy", ["Parking shade", "مظلة سيارات"]], ["majlis", ["Majlis tent", "خيمة مجلس"]], ["event", ["Event tent", "خيمة فعاليات"]]],
  },
  sofa: {
    label: ["Sofas and majlis seating", "الكنب وجلسات المجلس"], kind: "object", scene: "marblehall", size: [240, 88], depth: 90, styleDepth: { corner: 160 }, at: [0.5, 0.89], k: 2.4, colors: colors.fabric, ground: true, draw: drawSofa,
    counts: [count("seats", ["Seats", "عدد المقاعد"], 1, 12), count("cushions", ["Loose cushions", "الوسائد"], 0, 12)],
    styles: [["straight", ["Straight sofa", "كنبة مستقيمة"]], ["corner", ["With chaise", "مع شيزلونج"]], ["majlis", ["Majlis seating", "جلسة مجلس"]]],
  },
  bed: {
    label: ["Beds", "الأسرّة"], kind: "object", scene: "bedroom", size: [190, 125], depth: 210, at: [0.5, 0.92], k: 2.6, colors: colors.fabric, ground: true, draw: drawBed,
    counts: [count("headCols", ["Headboard columns", "أعمدة الظهر"], 1, 12, ["panel"]), count("headRows", ["Headboard rows", "صفوف الظهر"], 1, 6, ["panel", "tufted"]), count("pillows", ["Pillows", "المخدات"], 0, 4)],
    styles: [["panel", ["Panel headboard", "ظهر مقسم"]], ["tufted", ["Tufted headboard", "ظهر كابتونيه"]], ["plain", ["Plain headboard", "ظهر سادة"]]],
  },
  desk: {
    label: ["Office furniture", "الأثاث المكتبي"], kind: "object", scene: "office", size: [160, 76], depth: 75, styleDepth: { meeting: 110, chair: 66 }, at: [0.5, 0.9], k: 3, colors: [...colors.wood, ["#2B2C30", ["Black", "أسود"]]], ground: true, draw: drawDesk,
    counts: [count("drawers", ["Drawers in each unit", "الأدراج في كل وحدة"], 0, 6, ["desk"]), count("units", ["Drawer units", "وحدات الأدراج"], 1, 2, ["desk"]), count("legs", ["Legs", "الأرجل"], 2, 6, ["meeting"])],
    styles: [["desk", ["Desk", "مكتب"]], ["meeting", ["Meeting table", "طاولة اجتماعات"]], ["chair", ["Office chair", "كرسي مكتب"]]],
    styleSize: { meeting: [260, 76], chair: [66, 115] }, styleColor: { chair: "#2B2C30" },
  },
  ac: {
    label: ["Air conditioning", "التكييف"], kind: "object", scene: "room", size: [95, 32], depth: 22, at: [0.5, 0.29], styleAt: { standing: [0.8, 0.8], cassette: [0.5, 0.13], ducted: [0.5, 0.24] }, k: 2.1, colors: [["#F7F7F5", ["White", "أبيض"]], ["#C9CCCF", ["Silver", "فضي"]], ["#2B2C30", ["Black", "أسود"]], ["#C8A464", ["Gold", "ذهبي"]]], draw: drawAC,
    styles: [["split", ["Wall split unit", "سبليت جداري"]], ["cassette", ["Ceiling cassette", "كاسيت سقفي"]], ["ducted", ["Ducted grille", "فتحة تكييف مخفي"]], ["standing", ["Floor standing", "وحدة أرضية"]]],
    styleSize: { cassette: [84, 84], ducted: [120, 20], standing: [55, 185] }, styleDepth: { standing: 38 },
    heightLabel: { cassette: ["Length", "الطول"], ducted: ["Grille height", "ارتفاع الفتحة"] },
  },
  lights: {
    label: ["Lighting", "الإضاءة"], kind: "object", scene: "room", size: [60, 110], depth: 40, at: [0.5, 0.37], styleAt: { floor: [0.8, 0.84], wall: [0.28, 0.42], profile: [0.5, 0.12] }, k: 2, colors: [["#C8A464", ["Gold", "ذهبي"]], ["#232427", ["Black", "أسود"]], ["#F1F1EF", ["White", "أبيض"]], ["#B4B9BE", ["Chrome", "كروم"]], ["#8A5A3A", ["Copper", "نحاسي"]]], draw: drawLights,
    choices: [{ key: "lit", label: ["Light", "الإنارة"], options: [["on", ["On", "مضاءة"]], ["off", ["Off", "مطفأة"]]] }],
    counts: [count("heads", ["Lamps", "عدد اللمبات"], 1, 16, ["pendant", "chandelier", "track"])],
    styles: [["pendant", ["Pendant", "إضاءة معلقة"]], ["chandelier", ["Chandelier", "ثريا"]], ["track", ["Track lights", "إضاءة على سكة"]], ["profile", ["LED profile", "بروفايل LED"]], ["wall", ["Wall light", "إضاءة جدارية"]], ["floor", ["Floor lamp", "مصباح أرضي"]]],
    styleSize: { chandelier: [90, 110], track: [200, 45], profile: [200, 120], wall: [20, 34], floor: [45, 165] }, styleDepth: { chandelier: 90, track: 12, wall: 12, floor: 45 },
    styleColor: { track: "#232427", profile: "#F1F1EF" },
    heightLabel: { profile: ["Length", "الطول"] },
  },
  stairs: {
    label: ["Stairs", "السلالم والدرج"], kind: "object", scene: "marblehall", size: [420, 400], depth: 110, at: [0.5, 0.9], k: 1.55, colors: [["#A97C50", ["Oak", "بلوط"]], ["#6B4A32", ["Walnut", "جوز"]], ["#F1EFEA", ["White marble", "رخام أبيض"]], ["#2B2C30", ["Black granite", "جرانيت أسود"]], ["#B9B2A6", ["Grey stone", "حجر رمادي"]], ["#D8C3A1", ["Beige marble", "رخام بيج"]]], draw: drawStairs, ground: true,
    second: { label: ["Structure and railing colour", "لون الهيكل والدرابزين"], colors: colors.metal },
    choices: [{ key: "rail", label: ["Railing", "الدرابزين"], options: [["glass", ["Glass", "زجاج"]], ["bars", ["Steel bars", "قضبان حديد"]], ["none", ["No railing", "بدون درابزين"]]] }],
    counts: [count("steps", ["Steps", "عدد الدرجات"], 2, 40)],
    styles: [["beam", ["Open steps on steel", "درج مفتوح على هيكل حديد"]], ["floating", ["Floating steps", "درج معلق"]], ["closed", ["Closed steps", "درج مغلق"]], ["spiral", ["Spiral", "درج حلزوني"]]],
    styleSize: { spiral: [180, 400] }, styleDepth: { spiral: 180 },
    heightLabel: ["Height with railing", "الارتفاع مع الدرابزين"], depthLabel: { beam: ["Stair width", "عرض الدرج"], floating: ["Stair width", "عرض الدرج"], closed: ["Stair width", "عرض الدرج"] },
  },
  booth: {
    label: ["Booths, stages and kiosks", "الأجنحة والمسارح والأكشاك"], kind: "object", scene: "hall", size: [400, 280], depth: 300, styleDepth: { kiosk: 180 }, at: [0.5, 0.9], k: 2, colors: colors.bright, art: true, ground: true, draw: drawBooth,
    counts: [count("shelves", ["Shelves", "الرفوف"], 0, 6, ["booth", "kiosk"]), count("lights", ["Stage lights", "أضواء المسرح"], 0, 12, ["stage"])],
    styles: [["booth", ["Exhibition booth", "جناح معرض"]], ["kiosk", ["Kiosk", "كشك"]], ["stage", ["Stage", "مسرح"]], ["wedding", ["Wedding stage", "كوشة أفراح"]]],
    styleSize: { kiosk: [250, 260], stage: [600, 360], wedding: [500, 320] }, styleColor: { wedding: "#DDB6AC" },
  },
  print: {
    label: ["Printing", "الطباعة"], kind: "object", scene: "studio", size: [300, 100], at: [0.5, 0.72], k: 3, fill: 0.72, colors: colors.bright, art: true, stack: true, draw: drawPrint,
    styles: [["banner", ["Banner", "بنر"]], ["card", ["Business card", "بطاقة عمل"]], ["tshirt", ["T-shirt", "تيشيرت"]], ["mug", ["Mug", "كوب"]], ["frame", ["Framed photo", "صورة بإطار"]]],
    styleSize: { card: [9, 5.5], tshirt: [56, 72], mug: [12, 9.5], frame: [40, 50] }, styleColor: { tshirt: "#FFFFFF", mug: "#FFFFFF", frame: "#1B1C20" },
  },
  digital: {
    label: ["Websites, posts and phone cases", "المواقع والمنشورات وأغطية الهواتف"], kind: "object", scene: "studio", size: [34, 22], at: [0.5, 0.86], k: 20, fill: 0.72, colors: colors.bright, art: true, stack: true, draw: drawDigital,
    styles: [["website", ["Website", "موقع إلكتروني"]], ["post", ["Social post", "منشور"]], ["case", ["Phone case", "غطاء هاتف"]]],
    styleSize: { post: [10.8, 14.5], case: [7.6, 15.8] },
  },
  gift: {
    label: ["Perfume, watches and leather", "العطور والساعات والجلود"], kind: "object", scene: "studio", size: [7, 11], at: [0.5, 0.86], k: 40, fill: 0.68, colors: [["#C8A464", ["Gold", "ذهبي"]], ["#6B3F2A", ["Brown", "بني"]], ["#1B1C20", ["Black", "أسود"]], ["#8A1538", ["Maroon", "عنابي"]], ["#1F2A44", ["Navy", "كحلي"]], ["#7A8F86", ["Green", "أخضر"]]], art: true, stack: true, draw: drawGift,
    styles: [["perfume", ["Perfume bottle", "زجاجة عطر"]], ["watch", ["Watch", "ساعة"]], ["wallet", ["Wallet", "محفظة"]], ["glasses", ["Sunglasses", "نظارات شمسية"]]],
    styleSize: { watch: [4.2, 12], wallet: [11, 9], glasses: [14.5, 5] }, styleColor: { watch: "#6B3F2A", wallet: "#6B3F2A", glasses: "#1B1C20" },
  },
};

// These are divided into areas that each have one of the product's own styles.
products.curtain.grid = [...products.curtain.styles, none];
products.wall.grid = products.wall.styles;
products.floor.grid = products.floor.styles;
products.ceiling.grid = [...products.ceiling.styles, ["plain", ["Flat", "مسطح"]], ["spots", ["Flat with spotlights", "مسطح مع إنارة سبوت"]]];

/** The counts a customer can set for a style. */
export const countsOf = (name, style) => (products[name].counts || []).filter(({ styles }) => !styles || styles.includes(style));

/* ── Sample pictures, used until a photo is chosen ────────── */

export function sampleScene(name) {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 800;
  const c = canvas.getContext("2d");
  const [L, R, T, B] = name === "ceiling" ? [150, 1050, 310, 680] : [150, 1050, 110, 600];
  if (["room", "window", "ceiling"].includes(name)) {
    shape(c, "#F7F5F1", [[0, 0], [1200, 0], [R, T], [L, T]]);
    shape(c, across(c, 0, L, "#D3CDC3", "#DED9D0"), [[0, 0], [L, T], [L, B], [0, 800]]);
    shape(c, across(c, R, 1200, "#DAD4CA", "#CBC4B9"), [[1200, 0], [R, T], [R, B], [1200, 800]]);
    rect(c, down(c, T, B, "#E9E5DD", "#E2DDD3"), L, T, R - L, B - T);
    shape(c, down(c, B, 800, "#BDB2A2", "#D0C6B7"), [[L, B], [R, B], [1200, 800], [0, 800]]);
    rect(c, "#F7F5F1", L, B - 14, R - L, 14);
    if (name === "window") {
      rect(c, down(c, 190, 500, "#BFDCEC", "#EAF3F3"), 390, 190, 420, 320);
      for (const [x, h] of [[430, 120], [470, 170], [540, 95], [600, 200], [660, 130], [720, 160]]) rect(c, "#A9BFCB", x, 510 - h, 42, h);
      for (const r of [[380, 180, 440, 12], [380, 508, 440, 12], [380, 180, 12, 340], [808, 180, 12, 340], [594, 180, 12, 340]]) rect(c, "#FBFAF7", ...r);
      shape(c, "rgba(255,255,255,.2)", [[390, 610], [810, 610], [900, 800], [300, 800]]);
    }
  } else if (name === "yard" || name === "gate") {
    rect(c, down(c, 0, 540, "#8EC0DD", "#E3EEF1"), 0, 0, 1200, 540);
    rect(c, "#E2D5BF", 120, 150, 960, 400);
    rect(c, "#D2C3AA", 120, 150, 960, 18);
    for (const x of [220, 420, 720, 920]) {
      rect(c, "#F3ECDF", x - 8, 232, 116, 136);
      rect(c, "#6F8794", x, 240, 100, 120);
    }
    rect(c, down(c, 540, 800, "#C2B69F", "#D9CFBC"), 0, 540, 1200, 260);
    for (let i = -8; i < 20; i++) line(c, "rgba(120,105,80,.25)", 2, [600 + (i - 6) * 70, 540], [600 + (i - 6) * 170, 800]);
    for (const y of [575, 625, 695]) line(c, "rgba(120,105,80,.25)", 2, [0, y], [1200, y]);
    if (name === "gate") {
      for (const [x, w] of [[0, 290], [910, 290]]) {
        rect(c, down(c, 330, 640, "#EDE3D0", "#D8CAB0"), x, 330, w, 310);
        rect(c, "#C9B997", x, 318, w, 18);
      }
      for (const x of [262, 900]) {
        rect(c, "#E6D9C0", x, 285, 38, 355);
        rect(c, "#C9B997", x - 6, 275, 50, 16);
      }
    }
  } else if (name === "hall") {
    rect(c, down(c, 0, 580, "#B9BEC5", "#E4E6E9"), 0, 0, 1200, 580);
    rect(c, down(c, 580, 800, "#8E949C", "#B4B9BF"), 0, 580, 1200, 220);
    for (let i = 0; i < 7; i++) ellipse(c, "rgba(255,255,255,.85)", 90 + i * 170, 60, 36, 9);
  } else {
    rect(c, down(c, 0, 620, "#E9EBEE", "#D5D9DD"), 0, 0, 1200, 620);
    rect(c, down(c, 620, 800, "#C6CBD0", "#E1E4E7"), 0, 620, 1200, 180);
  }
  return canvas;
}
