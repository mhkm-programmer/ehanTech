// The floor plan as a drawing sheet, with sizes, a scale bar and a title block, on a canvas.

import { FONT } from "./paint";
import { lookOf } from "./modelParts";
import { THICK, areaOf, heartOf, holeKind, isRect, partsOf, roomKind, spanOf, wallsOf } from "./homes";
import { site } from "../data/site";
import { isArabic, t } from "../i18n";

const round = new Set(["cylinder", "tube", "sphere", "dome", "cone", "cup", "bowl", "vase", "bottle", "bush", "ring", "disc"]);
const drawn = new WeakMap();
/** What a thing looks like from above: its larger parts, the lowest first. */
export const topOf = (thing) => {
  const parts = partsOf(thing);
  if (!drawn.has(parts)) {
    const big = parts.filter((p) => !p.hidden && Math.max(p.size[0], p.size[2]) > 6 && p.kind !== "disc").sort((a, b) => b.size[0] * b.size[2] - a.size[0] * a.size[2]).slice(0, 60);
    drawn.set(parts, big.sort((a, b) => a.at[1] + a.size[1] - b.at[1] - b.size[1]).map((p) => ({
      x: p.at[0], z: p.at[2], w: p.size[0], d: p.size[2], turn: p.turn, round: round.has(p.kind), colour: p.colour, clear: lookOf(p.look)[5] < 1,
      ...(p.kind === "plate" && p.outline && { points: p.outline.map(([a, b]) => [(a - 0.5) * p.size[0], (b - 0.5) * p.size[2]]) }),
    })));
  }
  return drawn.get(parts);
};
export const metres = (cm) => (cm / 100).toFixed(2);
export const square = (cm2) => (cm2 / 10000).toFixed(1);
export const floorName = (k) => (k ? t([`Floor ${k}`, `الطابق ${k}`]) : t(["Ground floor", "الطابق الأرضي"]));
export const M2 = ["m²", "م²"];
/** Everything under a roof on a storey, in square centimetres. */
export const floorArea = (floor) => floor.rooms.filter((r) => r.walls === "full").reduce((s, r) => s + areaOf(r.points), 0);

/** Draws one storey on a landscape sheet, 2000 by 1414 (the shape of A4). */
export const planSheet = (home, k, number = "") => {
  const [W, H] = [2000, 1414];
  const canvas = Object.assign(document.createElement("canvas"), { width: W, height: H });
  const c = canvas.getContext("2d");
  const floor = home.floors[k];
  c.fillStyle = "#FFFFFF";
  c.fillRect(0, 0, W, H);
  c.strokeStyle = "#1F1D24";
  c.lineWidth = 3;
  c.strokeRect(30, 30, W - 60, H - 60);
  const strip = 130;
  const box = [30, 30, W - 60, H - 60 - strip];
  const spans = floor.rooms.map((r) => spanOf(r.points));
  const [x0, z0, x1, z1] = spans.length ? [0, 1, 2, 3].map((i) => Math[i < 2 ? "min" : "max"](...spans.map((s) => s[i]))) : [0, 0, 500, 400];
  const scale = Math.min((box[2] - 260) / (x1 - x0), (box[3] - 220) / (z1 - z0));
  const [ox, oy] = [box[0] + (box[2] - (x1 - x0) * scale) / 2 - x0 * scale + 20, box[1] + (box[3] - (z1 - z0) * scale) / 2 - z0 * scale + 20];
  const at = ([x, z]) => [ox + x * scale, oy + z * scale];
  const trace = (points) => { c.beginPath(); points.map(at).forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.closePath(); };
  const write = (text, x, y, size, { weight = 500, color = "#1F1D24", align = "center", most, turn = 0 } = {}) => {
    c.save();
    c.translate(x, y);
    c.rotate(turn);
    c.font = `${weight} ${size}px ${FONT}`;
    c.fillStyle = color;
    c.textAlign = align;
    c.textBaseline = "middle";
    c.direction = isArabic ? "rtl" : "ltr";
    c.fillText(text, 0, 0, most);
    c.restore();
  };

  for (const r of floor.rooms) { trace(r.points); c.fillStyle = roomKind(r.kind)[5]; c.fill(); if (r.walls === "none") { c.strokeStyle = "#8A8A8A"; c.lineWidth = 2; c.setLineDash([10, 8]); c.stroke(); c.setLineDash([]); } }
  // Furniture, lightly
  for (const q of floor.things) {
    c.save();
    c.translate(...at([q.x, q.z]));
    c.rotate((-q.turn * Math.PI) / 180);
    c.globalAlpha = 0.62;
    c.lineWidth = 0.8;
    c.strokeStyle = "#55514B";
    for (const p of topOf(q)) {
      c.save();
      c.translate(p.x * scale, p.z * scale);
      c.rotate((-p.turn * Math.PI) / 180);
      c.beginPath();
      if (p.points) p.points.forEach(([x, z], i) => (i ? c.lineTo(x * scale, z * scale) : c.moveTo(x * scale, z * scale)));
      else if (p.round) c.ellipse(0, 0, (p.w / 2) * scale, (p.d / 2) * scale, 0, 0, Math.PI * 2);
      else c.rect((-p.w / 2) * scale, (-p.d / 2) * scale, p.w * scale, p.d * scale);
      c.closePath();
      c.fillStyle = p.clear ? "#FFFFFF55" : p.colour;
      c.fill();
      c.stroke();
      c.restore();
    }
    c.restore();
  }
  // Walls
  const walls = wallsOf(floor, home.height, home.look.outside);
  c.fillStyle = "#1F1D24";
  const bar = (p, thick) => { c.save(); c.translate(...at(p.at)); c.rotate((-p.turn * Math.PI) / 180); c.fillRect((-p.long / 2) * scale, (-thick / 2) * scale, p.long * scale, thick * scale); c.restore(); };
  for (const p of walls.pieces) bar(p, p.rail ? 5 : p.thick + 0.6);
  for (const p of walls.posts) bar({ ...p, turn: 0, long: THICK }, THICK);
  for (const h of walls.doors) {
    c.save();
    c.translate(...at(h.at));
    c.rotate((-h.turn * Math.PI) / 180);
    const [w, d] = [h.w * scale, (THICK + 1) * scale];
    c.fillStyle = "#FFFFFF";
    c.fillRect(-w / 2, -d / 2, w, d);
    c.strokeStyle = "#1F1D24";
    c.lineWidth = 2;
    const type = holeKind(h.kind)[5];
    if (type === "window" || type === "sliding") { c.strokeRect(-w / 2, -d / 2, w, d); c.beginPath(); c.moveTo(-w / 2, 0); c.lineTo(w / 2, 0); c.stroke(); }
    else if (type === "garage") { c.setLineDash([8, 6]); c.strokeRect(-w / 2, -d / 2, w, d); c.setLineDash([]); }
    else if (type !== "none") for (const [s, lw] of type === "double" ? [[-1, w / 2], [1, w / 2]] : [[-1, w]]) {
      c.beginPath(); c.moveTo((s * w) / 2, 0); c.lineTo((s * w) / 2, lw); c.arc((s * w) / 2, 0, lw, Math.PI / 2, s < 0 ? 0 : Math.PI, s < 0); c.stroke();
    }
    c.restore();
  }
  // Names and sizes
  for (const r of floor.rooms) {
    const [x, y] = at(heartOf(r.points));
    const [a, b, d, e] = spanOf(r.points);
    const wide = (d - a) * scale;
    const size = Math.max(13, Math.min(26, wide / 9));
    const lines = [[t(r.name), size, 700], [`${square(areaOf(r.points))} ${t(M2)}`, size * 0.82, 500], ...(isRect(r.points) ? [[`${metres(d - a)} × ${metres(e - b)}`, size * 0.75, 400]] : [])];
    const most = Math.max(...lines.map(([text, s, w]) => { c.font = `${w} ${s}px ${FONT}`; return c.measureText(text).width; })) + 18;
    c.fillStyle = "rgba(255,255,255,.82)";
    c.fillRect(x - Math.min(most, wide) / 2, y - size * 1.9, Math.min(most, wide), size * 3.7);
    lines.forEach(([text, s, weight], i) => write(text, x, y + (i - (lines.length - 1) / 2) * size * 1.12, s, { weight, most: wide - 14 }));
  }
  // Sizes round the outside
  if (spans.length) {
    c.strokeStyle = "#5B6168";
    c.fillStyle = "#5B6168";
    c.lineWidth = 2;
    const line = (p, q, text, turn) => {
      c.beginPath(); c.moveTo(...p); c.lineTo(...q); c.stroke();
      for (const [x, y] of [p, q]) { c.beginPath(); c.moveTo(x - 7, y + 7); c.lineTo(x + 7, y - 7); c.stroke(); }
      const [mx, my] = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      write(text, mx - (turn ? 20 : 0), my - (turn ? 0 : 18), 22, { color: "#5B6168", turn: turn ? -Math.PI / 2 : 0 });
    };
    const steps = (list) => [...new Set(list)].sort((a, b) => a - b).filter((n, i, all) => !i || n - all[i - 1] > 20);
    const main = floor.rooms.filter((r) => r.walls === "full");
    const xs = steps((main.length ? main : floor.rooms).flatMap((r) => r.points.map((p) => p[0])));
    const zs = steps((main.length ? main : floor.rooms).flatMap((r) => r.points.map((p) => p[1])));
    const [top] = [at([0, z0])[1] - 42];
    const left = at([x0, 0])[0] - 42;
    for (let i = 1; i < xs.length; i += 1) if ((xs[i] - xs[i - 1]) * scale > 40) line([at([xs[i - 1], 0])[0], top], [at([xs[i], 0])[0], top], metres(xs[i] - xs[i - 1]));
    for (let i = 1; i < zs.length; i += 1) if ((zs[i] - zs[i - 1]) * scale > 40) line([left, at([0, zs[i - 1]])[1]], [left, at([0, zs[i]])[1]], metres(zs[i] - zs[i - 1]), true);
    line([at([xs[0], 0])[0], top - 48], [at([xs.at(-1), 0])[0], top - 48], `${metres(xs.at(-1) - xs[0])} ${t(["m", "م"])}`);
    line([left - 48, at([0, zs[0]])[1]], [left - 48, at([0, zs.at(-1)])[1]], `${metres(zs.at(-1) - zs[0])} ${t(["m", "م"])}`, true);
  }
  // Title block
  const y = H - 30 - strip;
  c.strokeStyle = "#1F1D24";
  c.lineWidth = 3;
  c.beginPath(); c.moveTo(30, y); c.lineTo(W - 30, y); c.stroke();
  c.fillStyle = "#8A1538";
  c.fillRect(30, y, 14, strip);
  write(t(home.name), 74, y + 42, 34, { weight: 700, align: "left", most: 640 });
  write(`${floorName(k)}   ${square(floorArea(floor))} ${t(M2)}`, 74, y + 90, 25, { align: "left", most: 640, color: "#5B6168" });
  // Scale bar: 1, 2 or 5 metres
  const metre = [100, 200, 500].find((n) => n * scale > 110) || 500;
  c.fillStyle = "#1F1D24";
  c.fillRect(W / 2 - 100, y + 74, (metre / 2) * scale, 12);
  c.strokeRect(W / 2 - 100, y + 74, metre * scale, 12);
  write(`${metre / 100} ${t(["m", "م"])}`, W / 2 - 100 + (metre * scale) / 2, y + 48, 24);
  write(site.name, W - 60, y + 40, 26, { weight: 700, align: "right", most: 640, color: "#8A1538" });
  write(`\u2066${site.domain}   ${site.phoneDisplay}\u2069`, W - 60, y + 78, 22, { align: "right", most: 640 });
  write(`${number ? `${number}   ` : ""}${t(["Sizes to wall centres, checked on site before work", "المقاسات بين محاور الجدران وتُراجع في الموقع قبل العمل"])}`, W - 60, y + 108, 17, { align: "right", most: 640, color: "#5B6168" });
  return canvas;
};
