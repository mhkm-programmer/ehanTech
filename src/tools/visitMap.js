// The map of places visited: what is kept, how it goes into a link and how it becomes a picture.

import { MAP, areas, kindColors, kinds, land, places, toMap, townColors } from "../data/qatarMap";
import { regions } from "../data/qatarRegions";
import { drawItems, loadPhotos, openItems, packItems } from "./mapItems";
import { paperFonts } from "./paper";
import { isArabic, t } from "../i18n";

export const placeOf = Object.fromEntries(places.map((p) => [p.key, p]));
export const marks = [
  { key: "b", label: ["I have been here", "زرته"], color: "#1E7B4B" },
  { key: "w", label: ["I want to go", "أريد زيارته"], color: "#D97E00" },
  { key: "n", label: ["Next trip", "الرحلة القادمة"], color: "#1D6FA8" },
  { key: "f", label: ["My favourite", "المفضل"], color: "#8A1538" },
];
/** What the colours stand for: the type of place, the municipality, or the person's own plan. */
export const colouring = [
  ["kind", ["Type of place", "نوع المكان"]],
  ["town", ["Area", "المنطقة"]],
  ["plan", ["My plan", "خطتي"]],
];
export const emptyMap = () => ({ by: "kind", name: "", title: "", places: {}, own: [], items: [], colors: {}, labels: {} });
export const markOf = (map, key) => { const m = marks.find((x) => x.key === key) || marks[0]; return { ...m, color: map.colors[key] || m.color, label: map.labels[key] ? [map.labels[key], map.labels[key]] : m.label }; };

const MINE = { key: "mine", label: ["My own places", "أماكني الخاصة"], color: "#1F1D24" };

/** Every chosen place, the person's own included. */
export const markedPlaces = (map) => [
  ...Object.entries(map.places).filter(([k]) => placeOf[k]).map(([k, mark]) => ({ id: k, name: placeOf[k].name, at: placeOf[k].at, lat: placeOf[k].lat, lon: placeOf[k].lon, kind: placeOf[k].kind, town: regions[k][0], mark })),
  ...map.own.map((o, i) => ({ id: `own${i}`, own: i, name: [o.name, o.name], at: toMap(o.lon, o.lat), lat: o.lat, lon: o.lon, kind: "mine", town: "mine", mark: o.mark })),
];
/** The line of the legend a place belongs to: { key, label, color }. The colour comes by itself. */
export const groupOf = (map, p) => {
  if (map.by === "plan") return markOf(map, p.mark);
  const key = p[map.by];
  if (key === "mine") return { ...MINE, color: map.colors.mine || MINE.color };
  const [label, own] = map.by === "kind" ? [kinds[key], kindColors[key]] : [areas.find((a) => a[0] === key)[1], townColors[key]];
  return { key, label, color: map.colors[key] || own };
};
export const colorOf = (map, key) => groupOf(map, { kind: placeOf[key].kind, town: regions[key][0], mark: map.places[key] || "b" }).color;
export const legendOf = (map) => { const seen = {}; for (const p of markedPlaces(map)) { const g = groupOf(map, p); seen[g.key] ||= { ...g, count: 0 }; seen[g.key].count += 1; } return Object.values(seen).sort((a, b) => b.count - a.count); };

const color = /^#[0-9a-f]{6}$/i;
/** The places that stand in a municipality, or all of them. */
export const placesIn = (town) => places.filter((p) => !town || regions[p.key][0] === town).map((p) => p.key);
/** A drop with its point at 0,0: for a place of the person's own. */
export const PIN = "M0 0C-.35-.75-.95-1.15-.95-1.9A.95.95 0 1 1 .95-1.9C.95-1.15.35-.75 0 0Z";

/** The whole map as a short text for a link: only what was chosen. */
export function packMap(map) {
  const groups = {};
  for (const [k, m] of Object.entries(map.places)) (groups[m] ||= []).push(k);
  const small = [map.name, map.title, groups, map.own.map((o) => [o.name, +o.lat.toFixed(4), +o.lon.toFixed(4), o.mark]), map.by, map.colors, map.labels, packItems(map.items)];
  const bytes = new TextEncoder().encode(JSON.stringify(small));
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/** Reads a map from a link. Anything that is not as expected is left out. */
export function openMap(text) {
  try {
    const bytes = Uint8Array.from(atob(text.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
    const [name, title, groups, own, by, colors, labels, items] = JSON.parse(new TextDecoder().decode(bytes));
    const known = (m) => marks.some((x) => x.key === m);
    const words = (s, n) => String(s || "").slice(0, n);
    const map = emptyMap();
    map.by = colouring.some(([k]) => k === by) ? by : "plan"; // older links had only the plan
    map.name = words(name, 40);
    map.title = words(title, 60);
    for (const [m, keys] of Object.entries(groups || {})) if (known(m)) for (const k of keys) if (placeOf[k]) map.places[k] = m;
    map.own = (own || []).slice(0, 60).filter((o) => Number.isFinite(o[1]) && Number.isFinite(o[2]) && known(o[3])).map((o) => ({ name: words(o[0], 40), lat: o[1], lon: o[2], mark: o[3] }));
    for (const [k, c] of Object.entries(colors || {})) if ((known(k) || k in kinds || k in townColors || k === "mine") && color.test(c)) map.colors[k] = c;
    for (const [k, l] of Object.entries(labels || {})) if (known(k)) map.labels[k] = words(l, 24);
    map.items = openItems(items);
    return map;
  } catch {
    return null;
  }
}

export const sizes = {
  square: [["Square: Instagram, Facebook, LinkedIn", "مربع: إنستغرام وفيسبوك ولينكدإن"], 1080, 1080],
  story: [["Tall: stories, WhatsApp status, TikTok", "طولي: القصص وحالة واتساب وتيك توك"], 1080, 1920],
  post: [["Portrait post: Instagram", "منشور عمودي: إنستغرام"], 1080, 1350],
  wide: [["Wide: X, Facebook link, WhatsApp", "عريض: إكس وفيسبوك وواتساب"], 1600, 900],
};

const SEA = "#D5E4EA", SAND = "#F3EBDC", LINE = "#CDBFA6";

function drawMap(c, map, [x, y, w, h], [vx, vy, vw, vh], dot, photos, u, closer) {
  const k = Math.min(w / vw, h / vh);
  c.save();
  c.beginPath(); c.roundRect(x, y, w, h, 18); c.clip();
  c.fillStyle = SEA; c.fillRect(x, y, w, h);
  c.translate(x + (w - vw * k) / 2 - vx * k, y + (h - vh * k) / 2 - vy * k);
  c.scale(k, k);
  c.fillStyle = SAND; c.fill(new Path2D(land));
  for (const key of Object.keys(map.places)) {
    const part = new Path2D(regions[key][1]);
    c.fillStyle = c.strokeStyle = colorOf(map, key);
    c.fill(part); c.lineWidth = 0.8 / k; c.stroke(part);
  }
  // Thin lines between the places, stronger ones between the municipalities.
  c.lineJoin = "round"; c.strokeStyle = "rgba(255,255,255,.75)"; c.lineWidth = 1.1 / k;
  for (const p of places) c.stroke(new Path2D(regions[p.key][1]));
  c.strokeStyle = LINE; c.lineWidth = 1.8 / k;
  for (const [, , d] of areas) c.stroke(new Path2D(d));
  for (const o of map.own) {
    const [px, py] = toMap(o.lon, o.lat), z = (dot * 1.5) / k;
    c.save(); c.translate(px, py); c.scale(z, z);
    c.fillStyle = groupOf(map, { kind: "mine", town: "mine", mark: o.mark }).color; c.strokeStyle = "#fff"; c.lineWidth = 0.3;
    const pin = new Path2D(PIN); c.stroke(pin); c.fill(pin); c.restore();
  }
  drawItems(c, map.items, photos, k, w, u, [vx, vy, vw, vh], closer);
  c.restore();
}

export const DOHA = [632, 760, 236, 270];

/** Draws the picture that is shared, in one of `sizes`. */
export async function drawVisitMap(map, size) {
  const [, W, H] = sizes[size];
  await paperFonts();
  const photos = await loadPhotos(map.items);
  const canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = H;
  const c = canvas.getContext("2d");
  const u = Math.min(W, H) / 1080, m = 54 * u;
  const font = (pt, weight = 400) => { c.font = `${weight} ${pt * u}px "Readex Pro", system-ui, sans-serif`; };
  c.direction = isArabic ? "rtl" : "ltr";
  c.textAlign = "start";
  const start = isArabic ? W - m : m;
  const write = (text, x, y, w) => { let s = text; while (s.length > 2 && c.measureText(s).width > w) s = `${s.slice(0, -2)}…`; c.fillText(s, x, y); };
  c.fillStyle = "#FBF8F2"; c.fillRect(0, 0, W, H);
  const head = 172 * u;
  c.fillStyle = "#8A1538"; c.fillRect(0, 0, W, head);
  const all = markedPlaces(map).sort((a, b) => groupOf(map, a).key.localeCompare(groupOf(map, b).key));
  c.fillStyle = "#fff"; font(50, 700); write(map.title || t(["My map of Qatar", "خريطتي في قطر"]), start, 84 * u, W - 2 * m);
  const done = Object.keys(map.places).length;
  font(27, 500); write([map.name, done === places.length ? t(["All of Qatar", "قطر كلها"]) : t([`${done} of ${places.length} places`, `${done} من ${places.length} مكاناً`])].filter(Boolean).join("  ·  "), start, 134 * u, W - 2 * m);
  const top = head + 50 * u, foot = H - 146 * u, high = foot - top;
  const mapW = Math.min(high * (MAP.w / MAP.h), (W - 2 * m) * (H > W * 1.5 ? 0.66 : 0.62)), side = W - 2 * m - mapW - 30 * u;
  const mapH = Math.min(high, mapW * (MAP.h / MAP.w) * 1.04);
  drawMap(c, map, [isArabic ? W - m - mapW : m, top, mapW, mapH], [0, 0, MAP.w, MAP.h], 11 * u, photos, u, DOHA);
  const beside = side > 760 * u, insetW = beside ? Math.min(high * 0.92, side * 0.52) : side;
  const insetH = beside ? high : Math.min(insetW * 1.12, mapH * 0.6);
  const sx = isArabic ? m + (side - insetW) : m + mapW + 30 * u;
  drawMap(c, map, [sx, top, insetW, insetH], DOHA, 13 * u, photos, u);
  font(22, 700);
  const closer = t(["Doha and Lusail, closer", "الدوحة ولوسيل عن قرب"]), wideTag = c.measureText(closer).width + 28 * u;
  c.fillStyle = "#1F1D24"; c.beginPath(); c.roundRect(isArabic ? sx + insetW - 14 * u - wideTag : sx + 14 * u, top + 14 * u, wideTag, 40 * u, 8 * u); c.fill();
  c.fillStyle = "#fff"; c.fillText(closer, isArabic ? sx + insetW - 28 * u : sx + 28 * u, top + 41 * u);
  // The names of the places: beside the map, then in two columns under it where the picture is tall.
  const step = 37 * u, dir = isArabic ? -1 : 1, lines = (y, end) => Math.max(0, Math.floor((end - y) / step) + 1);
  const listX = beside ? (isArabic ? m : sx + insetW + 30 * u) : sx, listW = beside ? side - insetW - 30 * u : side;
  const firstY = beside ? top + 26 * u : top + insetH + 44 * u, half = (W - 2 * m - 30 * u) / 2, underY = top + mapH + 48 * u;
  const column = (x, w, y, end) => Array.from({ length: lines(y, end) }, (_, i) => [isArabic ? x + w : x, y + i * step, w]);
  const spots = [...column(listX, listW, firstY, top + mapH), ...(mapH < high ? [0, 1].flatMap((i) => column(isArabic ? W - m - half - i * (half + 30 * u) : m + i * (half + 30 * u), half, underY, foot)) : [])];
  const cut = all.length > spots.length ? spots.length - 1 : all.length;
  font(23, 500);
  spots.slice(0, Math.min(all.length, spots.length)).forEach(([nx, y, w], i) => {
    if (i === cut) { c.fillStyle = "#5C5764"; write(t([`and ${all.length - cut} more`, `و${all.length - cut} غيرها`]), nx, y, w); return; }
    c.fillStyle = groupOf(map, all[i]).color; c.beginPath(); c.roundRect(nx + (isArabic ? -18 : 0) * u, y - 17 * u, 18 * u, 18 * u, 4 * u); c.fill();
    c.fillStyle = "#1F1D24"; write(t(all[i].name), nx + dir * 30 * u, y, w - 32 * u);
  });
  // What the colours mean, on one line or two.
  const keys = legendOf(map); let pt = 23, rows;
  do { font(pt, 600); rows = [[]]; let used = 0; for (const g of keys) { const wide = c.measureText(t(g.label)).width + 56 * u; if (used + wide > W - 2 * m && used) { rows.push([]); used = 0; } rows.at(-1).push([g, wide]); used += wide; } pt -= 1.5; } while (rows.length > 2 && pt > 13);
  rows.forEach((row, n) => { let x = start; const y = H - (rows.length > 1 ? 100 - n * 34 : 78) * u; for (const [g, wide] of row) { c.fillStyle = g.color; c.beginPath(); c.roundRect(x + (isArabic ? -20 : 0) * u, y - 18 * u, 20 * u, 20 * u, 4 * u); c.fill(); c.fillStyle = "#1F1D24"; c.fillText(t(g.label), x + dir * 28 * u, y); x += dir * wide; } });
  c.fillStyle = "#5C5764"; font(20, 500); c.fillText(t(["Make your own free at ehantechs.com", "اصنع خريطتك مجاناً على ehantechs.com"]), start, H - 26 * u);
  c.textAlign = "end"; font(15, 400); c.fillText(t(["Map: © OpenStreetMap contributors", "الخريطة: © مساهمو OpenStreetMap"]), isArabic ? m : W - m, H - 26 * u);
  return canvas;
}
