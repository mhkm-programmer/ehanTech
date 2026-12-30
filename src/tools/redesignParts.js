// What Redesign a Photo can put into a photo: floors, walls, doors, windows, glass and more.
// A surface is a tile that repeats; a thing is drawn once, front on, to fill its area.
// redesign.js bends both into the photo.

import { tileOf } from "./surfaces";

const canvasOf = (w, h) => Object.assign(document.createElement("canvas"), { width: Math.max(2, Math.round(w)), height: Math.max(2, Math.round(h)) });
/** A colour lighter (above 0) or darker (below 0). */
export const shade = (hex, by) => { const n = parseInt(hex.slice(1), 16); return `rgb(${[16, 8, 0].map((s) => { const v = (n >> s) & 255; return Math.round(by > 0 ? v + (255 - v) * by : v * (1 + by)); }).join(",")})`; };

/** A piece of a painted surface in a colour, on any canvas. */
const skin = (c, name, colour, x, y, w, h, k = 1, turned = false) => {
  c.save();
  c.beginPath(); c.rect(x, y, w, h); c.clip();
  c.fillStyle = colour; c.fillRect(x, y, w, h);
  const tile = tileOf(name);
  if (tile) {
    c.globalCompositeOperation = "multiply";
    const s = tile.cm * 2 * k; // 2 pixels for each centimetre
    c.translate(x, y);
    if (turned) { c.rotate(Math.PI / 2); c.translate(0, -w); [w, h] = [h, w]; }
    for (let p = -((x * 1.7 + y) % s); p < w; p += s) for (let q = -((x + y * 2.3) % s); q < h; q += s) c.drawImage(tile.canvas, p, q, s + 0.5, s + 0.5);
  }
  c.restore();
};
const vary = (i, j) => { const n = Math.sin(i * 12.9 + j * 78.2) * 43758.5; return (n - Math.floor(n) - 0.5) * 2; };

/** Repeating tiles: 2 pixels are one centimetre. [key, name, colour, width, height in cm, draw(c, w, h, colour)] */
const plain = (name, cm) => [cm, cm, (c, w, h, colour) => skin(c, name, colour, 0, 0, w, h)];
const planks = (long, wide, name = "wood") => [long * 2, wide * 6, (c, w, h, colour) => {
  for (let r = 0; r < 6; r += 1) for (let i = -1; i < 2; i += 1) {
    const [x, y, pw, ph] = [i * long * 2 + ((r * 0.37) % 1) * long * 2, r * wide * 2, long * 2, wide * 2];
    for (const px of [x, x + w]) { skin(c, name, shade(colour, vary(r, i & 1) * 0.12), px, y, pw, ph, 1); c.fillStyle = "rgba(0,0,0,.38)"; c.fillRect(px, y, 1.2, ph); c.fillRect(px, y, pw, 1.2); }
  }
}];
const tiles = (tw, th, name, gap, shift = 0, joint = "rgba(120,116,108,.75)") => [tw * 2, th * 2, (c, w, h, colour) => {
  for (let r = 0; r < 2; r += 1) for (let i = -1; i < 3; i += 1) {
    const x = (i + (r % 2) * shift) * tw * 2;
    skin(c, name, shade(colour, vary(i & 1, r) * 0.05), x, r * th * 2, tw * 2, th * 2);
    c.fillStyle = joint; c.fillRect(x, r * th * 2, gap, th * 2); c.fillRect(x, r * th * 2, tw * 2, gap);
  }
}];
/** [key, name, usual colour, width cm, height cm, draw] */
const list = {
  floor: [
    ["planks", ["Wood planks", "ألواح خشب"], "#B98A5A", ...planks(110, 16)],
    ["wide", ["Wide grey planks", "ألواح رمادية عريضة"], "#A9A198", ...planks(150, 24)],
    ["blocks", ["Wood blocks", "باركيه مربعات"], "#A4703F", 60, 60, (c, w, h, colour) => { for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1]]) for (let i = 0; i < 4; i += 1) { const up = (x + y) % 2; const s = w / 2; const [px, py, pw, ph] = up ? [x * s + (i * s) / 4, y * s, s / 4, s] : [x * s, y * s + (i * s) / 4, s, s / 4]; skin(c, "wood", shade(colour, vary(x + i, y) * 0.12), px, py, pw, ph, 1, Boolean(up)); c.strokeStyle = "rgba(0,0,0,.3)"; c.strokeRect(px, py, pw, ph); } }],
    ["marble", ["Marble slabs", "رخام"], "#F1EEEA", ...tiles(90, 90, "marble", 1)],
    ["darkmarble", ["Dark marble", "رخام داكن"], "#4A4744", ...tiles(90, 90, "marble", 1)],
    ["porcelain", ["Large tiles", "بلاط كبير"], "#DAD5CB", ...tiles(60, 60, "stone", 2)],
    ["longtile", ["Long tiles", "بلاط طولي"], "#CFC8BC", ...tiles(120, 60, "stone", 2, 0.5)],
    ["check", ["Black and white", "أبيض وأسود"], "#F1EEEA", 60, 60, (c, w, h, colour) => { for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1]]) skin(c, "marble", (x + y) % 2 ? "#2B2A2C" : colour, (x * w) / 2, (y * h) / 2, w / 2, h / 2); }],
    ["terrazzo", ["Granite", "جرانيت"], "#B7B1A8", ...plain("chips", 40)],
    ["concrete", ["Smooth concrete", "خرسانة ناعمة"], "#AEABA5", ...plain("stone", 120)],
    ["epoxy", ["Epoxy, one colour", "إيبوكسي لون واحد"], "#8FA0A8", 50, 50, (c, w, h, colour) => { c.fillStyle = colour; c.fillRect(0, 0, w, h); }],
    ["carpet", ["Carpet", "سجاد موكيت"], "#8A8278", ...plain("weave", 24)],
    ["grass", ["Artificial grass", "عشب صناعي"], "#5E8C45", ...plain("grass", 70)],
    ["paving", ["Interlock paving", "إنترلوك"], "#B0A596", ...tiles(20, 10, "stone", 2, 0.5)],
  ],
  wall: [
    ["paint", ["Paint", "دهان"], "#E8DFCF", 50, 50, (c, w, h, colour) => { c.fillStyle = colour; c.fillRect(0, 0, w, h); }],
    ["stripes", ["Striped wallpaper", "ورق جدران مخطط"], "#DCE3E0", 24, 24, (c, w, h, colour) => { c.fillStyle = colour; c.fillRect(0, 0, w, h); c.fillStyle = shade(colour, 0.35); c.fillRect(0, 0, w / 2, h); c.fillStyle = shade(colour, -0.15); c.fillRect(w / 2, 0, 1.4, h); c.fillRect(0, 0, 1.4, h); }],
    ["leaves", ["Leaf wallpaper", "ورق جدران أوراق"], "#DDE3D3", 60, 60, (c, w, h, colour) => { c.fillStyle = colour; c.fillRect(0, 0, w, h); for (let i = 0; i < 16; i += 1) { const [x, y] = [((i % 4) + ((i >> 2) % 2) / 2) * (w / 4) + 6, (i >> 2) * (h / 4) + 12]; for (const [dx, dy] of [[0, 0], [-w, 0]]) { c.save(); c.translate(x + dx, y + dy); c.rotate((i % 3) - 0.9); c.fillStyle = shade(colour, i % 2 ? -0.28 : -0.42); c.beginPath(); c.moveTo(0, -11); c.quadraticCurveTo(9, 0, 0, 11); c.quadraticCurveTo(-9, 0, 0, -11); c.fill(); c.restore(); } } }],
    ["stars", ["Star pattern", "نقش نجوم إسلامي"], "#EFE6D2", 40, 40, (c, w, h, colour) => { c.fillStyle = colour; c.fillRect(0, 0, w, h); c.strokeStyle = shade(colour, -0.3); c.lineWidth = 1.6; for (const [x, y] of [[w / 2, h / 2], [0, 0], [w, 0], [0, h], [w, h]]) for (const turn of [0, Math.PI / 4]) { c.save(); c.translate(x, y); c.rotate(turn); c.strokeRect(-w * 0.24, -w * 0.24, w * 0.48, w * 0.48); c.restore(); } }],
    ["flute", ["Fluted wood panels", "ألواح خشب مضلعة"], "#A4703F", 24, 120, (c, w, h, colour) => { skin(c, "wood", colour, 0, 0, w, h, 1, true); for (let x = 0; x < w; x += 8) { const g = c.createLinearGradient(x, 0, x + 8, 0); g.addColorStop(0, "rgba(0,0,0,.55)"); g.addColorStop(0.3, "rgba(255,255,255,.16)"); g.addColorStop(1, "rgba(0,0,0,.28)"); c.fillStyle = g; c.fillRect(x, 0, 8, h); } }],
    ["panels", ["Wall panels", "ألواح جدارية بإطارات"], "#E9E4DA", 80, 120, (c, w, h, colour) => { c.fillStyle = colour; c.fillRect(0, 0, w, h); for (const [a, b] of [[10, 0], [13, 1]]) { c.lineWidth = 2; c.strokeStyle = b ? shade(colour, 0.6) : shade(colour, -0.28); c.strokeRect(a, a, w - a * 2, h - a * 2); } }],
    ["wood", ["Wood boards", "ألواح خشب"], "#B98A5A", 80, 120, (c, w, h, colour) => { for (let i = 0; i < 5; i += 1) { skin(c, "wood", shade(colour, vary(i, 3) * 0.1), (i * w) / 5, 0, w / 5, h, 1, true); c.fillStyle = "rgba(0,0,0,.4)"; c.fillRect((i * w) / 5, 0, 1.6, h); } }],
    ["brick", ["Brick", "طوب"], "#B26A4F", ...plain("brick", 64)],
    ["whitebrick", ["White brick", "طوب أبيض"], "#EFECE6", ...plain("brick", 64)],
    ["stone", ["Natural stone", "حجر طبيعي"], "#CDBFA6", ...tiles(40, 20, "stone", 2.4, 0.5, "rgba(90,82,70,.7)")],
    ["marblewall", ["Marble", "رخام"], "#F1EEEA", ...tiles(120, 120, "marble", 0.8)],
    ["subway", ["Kitchen tiles", "بلاط مطبخ"], "#F4F3EF", ...tiles(20, 10, "", 2, 0.5)],
    ["mosaic", ["Mosaic", "موزاييك"], "#7FA3AE", 20, 20, (c, w, h, colour) => { c.fillStyle = "#E8E6E0"; c.fillRect(0, 0, w, h); for (let i = 0; i < 8; i += 1) for (let j = 0; j < 8; j += 1) { c.fillStyle = shade(colour, vary(i, j) * 0.3); c.fillRect((i * w) / 8 + 0.6, (j * h) / 8 + 0.6, w / 8 - 1.2, h / 8 - 1.2); } }],
    ["cement", ["Concrete look", "مظهر الخرسانة"], "#B5B2AC", ...plain("stone", 120)],
  ],
  glass: [
    ["clear", ["Clear glass", "زجاج شفاف"], "#BFDDE2", 50, 50, null],
    ["frost", ["Frosted glass", "زجاج مصنفر"], "#E6EFF1", 50, 50, null],
    ["grey", ["Grey glass", "زجاج رمادي"], "#5C656B", 50, 50, null],
    ["bronze", ["Bronze glass", "زجاج برونزي"], "#8A6A4A", 50, 50, null],
    ["blue", ["Blue glass", "زجاج أزرق"], "#3E7FA6", 50, 50, null],
    ["green", ["Green glass", "زجاج أخضر"], "#5F9C84", 50, 50, null],
    ["mirror", ["Mirror", "مرآة"], "#D5DEE1", 50, 50, null],
  ],
};

/* ── Things drawn front on ───────────────────────────── */

const sky = (c, x, y, w, h, tint) => { const g = c.createLinearGradient(x, y, x + w * 0.4, y + h); g.addColorStop(0, shade(tint, 0.45)); g.addColorStop(0.5, shade(tint, 0.1)); g.addColorStop(1, shade(tint, -0.15)); c.fillStyle = g; c.fillRect(x, y, w, h); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = "rgba(255,255,255,.22)"; for (const [a, b] of [[0.12, 0.16], [0.36, 0.05]]) { c.beginPath(); c.moveTo(x + w * a + h * 0.25, y); c.lineTo(x + w * (a + b) + h * 0.25, y); c.lineTo(x + w * (a + b) - h * 0.1, y + h); c.lineTo(x + w * a - h * 0.1, y + h); c.fill(); } c.restore(); };
const raised = (c, x, y, w, h, colour, d = 4) => { c.fillStyle = shade(colour, -0.32); c.fillRect(x, y, w, h); c.fillStyle = shade(colour, 0.35); c.fillRect(x + d * 0.5, y + d * 0.5, w - d * 0.5, h - d * 0.5); c.fillStyle = colour; c.fillRect(x + d, y + d, w - d * 2, h - d * 2); };
const bar = (c, x, y, w, h) => { const g = c.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, "#EDEFF0"); g.addColorStop(0.5, "#9DA2A6"); g.addColorStop(1, "#D5D8DA"); c.fillStyle = g; c.fillRect(x, y, w, h); };
const frameOf = (c, w, h, colour, f) => { raised(c, 0, 0, w, h, shade2(colour, -0.08), 3); return [f, f, w - f * 2, h - f]; };
const shade2 = (hex, by) => { const m = shade(hex, by).match(/\d+/g).map(Number); return `#${m.map((n) => n.toString(16).padStart(2, "0")).join("")}`; };
const leaf = (style, wood) => (c, w, h, { colour, second }) => {
  const f = Math.min(w, h) * 0.05;
  const [x, y, lw, lh] = frameOf(c, w, h, second || colour, f);
  const double = w > h * 0.72;
  const wide = double ? lw / 2 : lw;
  for (let i = 0; i < (double ? 2 : 1); i += 1) {
    const px = x + i * wide;
    if (wood) skin(c, "wood", colour, px, y, wide, lh, 1, true); else { c.fillStyle = colour; c.fillRect(px, y, wide, lh); }
    const m = wide * 0.13;
    if (style === "panel") for (const [a, b] of [[0.06, 0.44], [0.54, 0.4]]) { c.save(); c.globalAlpha = wood ? 0.45 : 1; raised(c, px + m, y + lh * a, wide - m * 2, lh * b, colour, 5); c.restore(); if (wood) skin(c, "wood", colour, px + m + 7, y + lh * a + 7, wide - m * 2 - 14, lh * b - 14, 1, true); }
    if (style === "lines") for (let n = 1; n < 5; n += 1) { c.fillStyle = "rgba(0,0,0,.35)"; c.fillRect(px + 4, y + (lh * n) / 5, wide - 8, 2.4); c.fillStyle = "rgba(255,255,255,.3)"; c.fillRect(px + 4, y + (lh * n) / 5 + 2.4, wide - 8, 1.4); }
    if (style === "slats") for (let n = 0; n * 9 < wide; n += 1) { c.fillStyle = "rgba(0,0,0,.28)"; c.fillRect(px + n * 9, y, 2.2, lh); }
    if (style === "glass" || style === "glassgrid") { sky(c, px + m, y + lh * 0.05, wide - m * 2, lh * 0.8, "#A9C9D2"); c.lineWidth = 3; c.strokeStyle = shade(colour, -0.35); c.strokeRect(px + m, y + lh * 0.05, wide - m * 2, lh * 0.8); if (style === "glassgrid") { c.fillStyle = colour; c.fillRect(px + wide / 2 - 3, y + lh * 0.05, 6, lh * 0.8); for (const n of [1, 2, 3]) c.fillRect(px + m, y + lh * (0.05 + n * 0.2) - 3, wide - m * 2, 6); } }
    if (style === "slit") sky(c, px + wide * 0.68, y + lh * 0.08, wide * 0.12, lh * 0.72, "#A9C9D2");
    if (style === "all") { sky(c, px, y, wide, lh, "#B9D3DA"); c.lineWidth = 2; c.strokeStyle = "rgba(60,80,86,.7)"; c.strokeRect(px + 1, y + 1, wide - 2, lh - 2); }
    if (style === "carved") { c.strokeStyle = shade(colour, -0.45); c.lineWidth = 2.4; const s = wide * 0.22; for (let yy = y + lh * 0.12; yy < y + lh * 0.9; yy += s * 1.6) for (const turn of [0, Math.PI / 4]) { c.save(); c.translate(px + wide / 2, yy + s * 0.4); c.rotate(turn); c.strokeRect(-s, -s, s * 2, s * 2); c.restore(); } }
    c.fillStyle = "rgba(0,0,0,.45)"; c.fillRect(px, y, 1.6, lh);
    const side = double && i === 0 ? px + wide - m * 0.5 - 4 : double ? px + m * 0.5 - 2 : px + wide - m * 0.6;
    if (["all", "glass", "glassgrid", "lines", "slats"].includes(style)) bar(c, side - 2, y + lh * 0.36, 6, lh * 0.28); else { bar(c, side - 4, y + lh * 0.5, 9, 26); bar(c, side - (double && i === 0 ? 20 : double ? -5 : 20), y + lh * 0.505, 20, 6); }
  }
};
const panes = (across, down, arch) => (c, w, h, { colour, second }) => {
  const f = Math.min(w, h) * 0.06;
  if (arch) { c.beginPath(); c.moveTo(0, h); c.lineTo(0, w / 2); c.arc(w / 2, Math.min(w / 2, h / 2), w / 2, Math.PI, 0); c.lineTo(w, h); c.closePath(); c.clip(); }
  raised(c, 0, 0, w, h, colour, 3);
  const [n, m] = [across(w, h), down(w, h)];
  const [pw, ph] = [(w - f * (n + 1)) / n, (h - f * (m + 1)) / m];
  for (let i = 0; i < n; i += 1) for (let j = 0; j < m; j += 1) sky(c, f + i * (pw + f), f + j * (ph + f), pw, ph, second || "#A9C9D2");
  if (arch) { c.lineWidth = f * 2; c.strokeStyle = colour; c.stroke(); }
};
const cabinets = (style) => (c, w, h, { colour, second }) => {
  const n = Math.max(1, Math.round(w / Math.max(h * (h > w ? 0.4 : 0.55), 40)));
  c.fillStyle = shade(colour, -0.3); c.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i += 1) {
    const [x, pw] = [(i * w) / n + 1.5, w / n - 3];
    const rows = style === "drawers" ? 3 : 1;
    for (let r = 0; r < rows; r += 1) {
      const [y, ph] = [(r * h) / rows + 1.5, h / rows - 3];
      if (style === "wood") skin(c, "wood", colour, x, y, pw, ph, 1, true); else { c.fillStyle = colour; c.fillRect(x, y, pw, ph); }
      if (style === "frame") { raised(c, x + pw * 0.12, y + pw * 0.12, pw * 0.76, ph - pw * 0.24, colour, 3.5); }
      if (style === "glassy") { sky(c, x + pw * 0.1, y + pw * 0.1, pw * 0.8, ph - pw * 0.2, second || "#A9C9D2"); }
      if (style === "gloss") { const g = c.createLinearGradient(x, y, x + pw, y + ph); g.addColorStop(0, "rgba(255,255,255,.38)"); g.addColorStop(0.45, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(255,255,255,.12)"); c.fillStyle = g; c.fillRect(x, y, pw, ph); }
      if (style === "drawers") bar(c, x + pw * 0.3, y + ph * 0.16, pw * 0.4, 5); else bar(c, i % 2 ? x + pw * 0.05 : x + pw * 0.91, y + ph * 0.38, Math.max(4, pw * 0.035), ph * 0.24);
    }
  }
};
const curtain = (style) => (c, w, h, { colour, second }) => {
  if (style === "blind") { for (let y = 0; y < h; y += 14) { const g = c.createLinearGradient(0, y, 0, y + 14); g.addColorStop(0, shade(colour, 0.3)); g.addColorStop(0.75, colour); g.addColorStop(1, shade(colour, -0.4)); c.fillStyle = g; c.fillRect(0, y, w, 14); } return; }
  if (style === "roller") { skin(c, "weave", colour, 0, 0, w, h); const g = c.createLinearGradient(0, 0, 0, 24); g.addColorStop(0, "rgba(0,0,0,.4)"); g.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = g; c.fillRect(0, 0, w, 24); bar(c, 0, h - 7, w, 7); return; }
  const cloth = (x, cw, hex, clear = 1) => { c.save(); c.globalAlpha = clear; const n = Math.max(3, Math.round(cw / 26)); for (let i = 0; i < n; i += 1) { const g = c.createLinearGradient(x + (i * cw) / n, 0, x + ((i + 1) * cw) / n, 0); g.addColorStop(0, shade(hex, -0.32)); g.addColorStop(0.4, shade(hex, 0.18)); g.addColorStop(0.75, hex); g.addColorStop(1, shade(hex, -0.32)); c.fillStyle = g; c.fillRect(x + (i * cw) / n, 0, cw / n + 0.6, h); } c.restore(); };
  if (style === "sheer") cloth(0, w, second || "#FFFFFF", 0.72);
  else cloth(w * 0.24, w * 0.52, second || "#FFFFFF", 0.6);
  if (style !== "sheer") { cloth(0, w * (style === "full" ? 0.5 : 0.27), colour); cloth(w * (style === "full" ? 0.5 : 0.73), w * (style === "full" ? 0.5 : 0.27), colour); }
  if (style === "wave") { c.fillStyle = shade(colour, -0.12); for (let i = 0; i < 4; i += 1) { c.beginPath(); c.moveTo((i * w) / 4, 0); c.lineTo(((i + 1) * w) / 4, 0); c.quadraticCurveTo(((i + 0.5) * w) / 4, h * 0.26, (i * w) / 4, 0); c.fill(); } }
  bar(c, 0, 0, w, 8);
};
const slats = (c, w, h, { colour }) => { for (let y = 0; y < h; y += h / 16) { const g = c.createLinearGradient(0, y, 0, y + h / 16); g.addColorStop(0, shade(colour, 0.25)); g.addColorStop(0.8, colour); g.addColorStop(1, shade(colour, -0.45)); c.fillStyle = g; c.fillRect(0, y, w, h / 16 + 0.5); } };
const things = {
  door: [
    ["d-panel", ["Classic wood", "خشب كلاسيكي"], "#8A5A34", leaf("panel", true)], ["d-white", ["White panels", "أبيض بألواح"], "#F1EFEA", leaf("panel")], ["d-flat", ["Plain wood", "خشب سادة"], "#B98A5A", leaf("", true)], ["d-lines", ["Modern lines", "حديث بخطوط"], "#5B5F66", leaf("lines")],
    ["d-slats", ["Wood slats", "شرائح خشب"], "#77543A", leaf("slats", true)], ["d-slit", ["Narrow glass", "زجاج ضيق"], "#6B4A33", leaf("slit", true)], ["d-glass", ["Glass door", "باب زجاج"], "#2E3033", leaf("glass")], ["d-grid", ["Glass with bars", "زجاج بقضبان"], "#26262A", leaf("glassgrid")],
    ["d-all", ["Full glass", "زجاج كامل"], "#9DA2A6", leaf("all")], ["d-carved", ["Arabic carved", "نقش عربي"], "#77543A", leaf("carved", true)], ["d-steel", ["Steel door", "باب فولاذ"], "#7D8790", leaf("lines")], ["d-garage", ["Roller shutter", "باب رول"], "#C9CDD0", slats],
  ],
  window: [
    ["w-1", ["One pane", "لوح واحد"], "#F3F2EE", panes(() => 1, () => 1)], ["w-2", ["Sliding, 2 panes", "سحب، لوحان"], "#2E3033", panes(() => 2, () => 1)], ["w-3", ["3 panes", "3 ألواح"], "#F3F2EE", panes(() => 3, () => 1)], ["w-grid", ["Small panes", "ألواح صغيرة"], "#F3F2EE", panes((w, h) => Math.max(2, Math.round((w / h) * 3)), () => 3)],
    ["w-black", ["Black grid", "شبكة سوداء"], "#26262A", panes((w, h) => Math.max(2, Math.round((w / h) * 3)), () => 3)], ["w-wall", ["Glass wall", "واجهة زجاجية"], "#3A3D42", panes((w) => Math.max(2, Math.round(w / 180)), () => 2)], ["w-wood", ["Wood frame", "إطار خشب"], "#8A5A34", panes(() => 2, () => 1)], ["w-arch", ["Arched", "مقوسة"], "#EFE6D2", panes(() => 2, () => 2, true)],
  ],
  curtain: [
    ["c-full", ["Closed curtain", "ستارة مغلقة"], "#8C7B6B", curtain("full")], ["c-side", ["Curtain at the sides", "ستارة على الجانبين"], "#6E7F78", curtain("side")], ["c-sheer", ["Sheer", "شيفون"], "#FFFFFF", curtain("sheer")], ["c-wave", ["Classic with waves", "كلاسيكية بتموجات"], "#7A2A3C", curtain("wave")], ["c-roller", ["Roller blind", "ستارة رول"], "#CFC8BC", curtain("roller")], ["c-blind", ["Slats", "ستائر معدنية"], "#E3DFD6", curtain("blind")],
  ],
  cabinet: [
    ["k-gloss", ["Shiny doors", "درف لامعة"], "#F1EFEA", cabinets("gloss")], ["k-frame", ["Framed doors", "درف بإطار"], "#7C8F83", cabinets("frame")], ["k-wood", ["Wood doors", "درف خشب"], "#A4703F", cabinets("wood")], ["k-glass", ["Glass doors", "درف زجاج"], "#2E3033", cabinets("glassy")], ["k-drawers", ["Drawers", "أدراج"], "#D9D5CC", cabinets("drawers")],
  ],
};

/** The jobs: [key, name, what its looks are made as, light kept from the photo, leave out what stands in front] */
export const jobs = [
  ["floor", ["Floor", "الأرضية"], "tile", 0.85, 0.5], ["wall", ["Wall", "الجدار"], "tile", 0.85, 0.62], ["door", ["Door", "الباب"], "thing", 0.35, 0], ["window", ["Window", "النافذة"], "thing", 0.15, 0], ["glass", ["Glass", "الزجاج"], "glass", 1, 0],
  ["curtain", ["Curtain", "الستارة"], "thing", 0.2, 0], ["cabinet", ["Cabinet doors", "درف الخزائن"], "thing", 0.4, 0], ["ceiling", ["Ceiling", "السقف"], "tile", 0.85, 0.4], ["colour", ["Change its colour", "تغيير اللون"], "tint", 1, 0.5], ["cloth", ["Fabric or material", "قماش أو خامة"], "tile", 1, 0.3], ["own", ["Your own picture", "صورتك"], "picture", 0.25, 0], ["sign", ["Words or sign", "كلمات أو لوحة"], "words", 0.25, 0], ["move", ["Move or resize it", "نقل أو تغيير الحجم"], "move", 0, 0], ["clear", ["Take it away", "إزالة"], "clear", 0, 0],
];
export const jobOf = (key) => jobs.find(([k]) => k === key) || jobs[0];
const ceilings = [["paint", ["Paint", "دهان"]], ["panels", ["Panels", "ألواح"]], ["wood", ["Wood boards", "ألواح خشب"]], ["flute", ["Fluted wood", "خشب مضلع"]], ["stars", ["Star pattern", "نقش نجوم"]]].map(([key, name]) => { const found = list.wall.find(([k]) => k === key); return [key, name, key === "paint" ? "#FAF9F6" : found[2], ...found.slice(3)]; });
const cloths = [["weave", ["Fabric", "قماش"], "#8A8278", 24, 24, (c, w, h, colour) => skin(c, "weave", colour, 0, 0, w, h)], ...[["stripes", ["Striped fabric", "قماش مخطط"]], ["leaves", ["Leaf fabric", "قماش بأوراق"]], ["stars", ["Star pattern", "نقش نجوم"]], ["wood", ["Wood", "خشب"]], ["marblewall", ["Marble", "رخام"]], ["cement", ["Stone", "حجر"]]].map(([key, name]) => [key, name, ...list.wall.find(([k]) => k === key).slice(2)])];
/** The looks of a job: [key, name, usual colour, …]. */
export const looksOf = (job) => (job === "ceiling" ? ceilings : job === "cloth" ? cloths : things[job] || list[job] || []);

const made = new Map();
const keep = (key, make) => { if (!made.has(key)) { if (made.size > 60) made.clear(); made.set(key, make()); } return made.get(key); };
/** A repeating tile as a canvas with 2 pixels for each centimetre. */
export const tilePicture = (job, look, colour) => keep(`${job} ${look} ${colour}`, () => {
  const [, , usual, w, h, draw] = looksOf(job).find(([k]) => k === look) || looksOf(job)[0];
  const canvas = canvasOf(w * 2, h * 2);
  if (draw) draw(canvas.getContext("2d"), canvas.width, canvas.height, colour || usual); 
  return canvas;
});
/** A thing drawn front on, `share` times as wide as high. */
export const thingPicture = (job, look, colour, second, share) => { const s = Math.min(Math.max(Math.round(share * 20) / 20, 0.15), 6); return keep(`${job} ${look} ${colour} ${second} ${s}`, () => {
  const [, , usual, draw] = looksOf(job).find(([k]) => k === look) || looksOf(job)[0];
  const canvas = canvasOf(s >= 1 ? 640 : 640 * s, s >= 1 ? 640 / s : 640);
  draw(canvas.getContext("2d"), canvas.width, canvas.height, { colour: colour || usual, second });
  return canvas;
}); };
export const wordsPicture = (text, colour, back, share) => {
  const s = Math.min(Math.max(share, 0.2), 10);
  const canvas = canvasOf(s >= 1 ? 1000 : 1000 * s, s >= 1 ? 1000 / s : 1000);
  const c = canvas.getContext("2d");
  if (back) { c.fillStyle = back; c.fillRect(0, 0, canvas.width, canvas.height); }
  const rows = (text || " ").split("\n");
  let size = (canvas.height * 0.8) / rows.length / 1.15;
  c.font = `700 100px "Readex Pro", Arial, sans-serif`;
  size = Math.min(size, (canvas.width * 0.9 * 100) / Math.max(1, ...rows.map((r) => c.measureText(r).width)));
  c.font = `700 ${size}px "Readex Pro", Arial, sans-serif`;
  c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = colour;
  rows.forEach((r, i) => c.fillText(r, canvas.width / 2, canvas.height / 2 + (i - (rows.length - 1) / 2) * size * 1.15));
  return canvas;
};
