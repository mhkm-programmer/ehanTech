// What people put on their map of Qatar besides colours: words, photos and stickers.
// Positions and sizes are in the units of the map (see data/qatarMap.js), so they stay in place at every zoom.

import { MAP } from "../data/qatarMap";
import { photoToCanvas } from "./ui";

export const FONT = '"Readex Pro", system-ui, sans-serif';
export const stickers = ["😀", "😂", "😍", "😎", "🤩", "🥳", "😜", "🤔", "😴", "🥵", "🤣", "🙈", "🐪", "🌴", "🏜️", "🏖️", "🌊", "🕌", "⛵", "🎣", "🏕️", "🦅", "🐬", "🚗", "✈️", "🚶", "📸", "🏠", "💼", "🛍️", "☕", "🍔", "🍽️", "⚽", "🎂", "🎉", "👑", "🔥", "💯", "❤️", "⭐", "📍", "👣", "👋"];
export const textColors = ["#1F1D24", "#8A1538", "#1D6FA8", "#1E7B4B", "#D97E00", "#C2477F", "#FFFFFF"];
/** Colours for one place: [colour, name]. */
export const inks = [["#8A1538", ["Maroon", "عنابي"]], ["#D64545", ["Red", "أحمر"]], ["#D97E00", ["Orange", "برتقالي"]], ["#B8930B", ["Gold", "ذهبي"]], ["#1E7B4B", ["Green", "أخضر"]], ["#0F8C8C", ["Turquoise", "فيروزي"]], ["#1D6FA8", ["Blue", "أزرق"]], ["#6A4BA3", ["Purple", "بنفسجي"]], ["#C2477F", ["Pink", "وردي"]], ["#4A4E55", ["Grey", "رمادي"]]];
export const MOST_PHOTOS = 10;
export const MOST_TRIPS = 30; // photos that belong to a place
const MOST = 60;

let ruler;
/** Width and height of an item, before it is turned. */
export function itemBox(o) {
  if (o.type === "photo") return [o.size, o.size * (o.round ? 1 : o.ratio)];
  if (o.type === "sticker") return [o.size * 1.25, o.size * 1.25];
  ruler ||= document.createElement("canvas").getContext("2d");
  ruler.font = `700 100px ${FONT}`;
  return [(ruler.measureText(o.text || " ").width / 100) * o.size + o.size * 0.9, o.size * 1.6];
}

/** A photo made small enough to stay in the browser. */
export async function photoItem(file, most = 480) {
  const c = await photoToCanvas(file, most);
  const paper = document.createElement("canvas");
  paper.width = c.width; paper.height = c.height;
  const p = paper.getContext("2d");
  p.fillStyle = "#fff"; p.fillRect(0, 0, c.width, c.height); p.drawImage(c, 0, 0);
  return { type: "photo", image: paper.toDataURL("image/jpeg", 0.82), ratio: c.height / c.width, round: false };
}

const kept = new Map();
const load = (src) => { if (!kept.has(src)) kept.set(src, new Promise((done) => { const i = new Image(); i.onload = () => done(i); i.onerror = () => done(null); i.src = src; })); return kept.get(src); };
/** A trip photo of one place. */
export const tripPhoto = async (file) => { const { image } = await photoItem(file, 360); return { image, fill: false }; };
export const loadPhotos = async (items) => Object.fromEntries(await Promise.all(items.filter((o) => o.type === "photo").map(async (o) => [o.image, await load(o.image)])));

/**
 * Draws the items on the picture, inside the map's own scale `k`. Small ones are made large enough to
 * see, but only where that part of the map is shown closest (`closer` is the part another map shows).
 */
export function drawItems(c, items, photos, k, wide, u, part, closer) {
  for (const o of items) {
    const least = (o.type === "photo" ? 74 : o.type === "sticker" ? 34 : 21) * u, px = o.size * k;
    if (closer && px < least && o.x > closer[0] && o.x < closer[0] + closer[2] && o.y > closer[1] && o.y < closer[1] + closer[3]) continue;
    if (!closer && (px > wide * 0.5 || o.x < part[0] || o.x > part[0] + part[2] || o.y < part[1] || o.y > part[1] + part[3])) continue; // not in this part, or too large for it
    const big = Math.max(1, least / px);
    const [w, h] = itemBox(o);
    c.save(); c.translate(o.x, o.y); c.rotate(((o.turn || 0) * Math.PI) / 180); c.scale(big, big);
    if (o.type === "photo") {
      const img = photos[o.image], edge = o.size * 0.045;
      c.beginPath(); if (o.round) c.arc(0, 0, w / 2, 0, 7); else c.roundRect(-w / 2, -h / 2, w, h, o.size * 0.06);
      c.fillStyle = "#fff"; c.strokeStyle = "#fff"; c.lineWidth = edge * 2; c.stroke(); c.fill();
      if (img) { c.clip(); const s = Math.max(w / img.width, h / img.height); c.drawImage(img, (-img.width * s) / 2, (-img.height * s) / 2, img.width * s, img.height * s); }
    } else {
      c.font = o.type === "sticker" ? `${o.size}px system-ui, sans-serif` : `700 ${o.size}px ${FONT}`;
      c.textAlign = "center"; c.lineJoin = "round";
      if (o.type === "text" && o.box) { c.fillStyle = o.color; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, o.size * 0.35); c.fill(); c.fillStyle = onColor(o.color); } else if (o.type === "text") { c.strokeStyle = o.color === "#FFFFFF" ? "#1F1D24" : "#fff"; c.lineWidth = o.size * 0.22; c.strokeText(o.text, 0, o.size * 0.35); c.fillStyle = o.color; } else c.fillStyle = "#000";
      c.fillText(o.text, 0, o.size * 0.35);
    }
    c.restore();
  }
}
/** Words that can be read on a colour. */
export const onColor = (hex) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)); return r * 0.3 + g * 0.59 + b * 0.11 > 165 ? "#1F1D24" : "#FFFFFF"; };

/** For a link. Photos are too large for one, so they stay out. */
export const packItems = (items) => items.filter((o) => o.type !== "photo").map((o) => [o.type === "sticker" ? 1 : 0, Math.round(o.x * 10) / 10, Math.round(o.y * 10) / 10, Math.round(o.size * 10) / 10, o.turn || 0, o.text, ...(o.type === "text" ? [o.color, o.box ? 1 : 0] : [])]);
export const openItems = (list) => (Array.isArray(list) ? list : []).slice(0, MOST)
  .filter((o) => Array.isArray(o) && [o[1], o[2], o[3], o[4]].every(Number.isFinite) && o[1] >= 0 && o[1] <= MAP.w && o[2] >= 0 && o[2] <= MAP.h && o[3] > 0 && o[3] < MAP.w && (o[0] !== 1 || stickers.includes(o[5])))
  .map(([kind, x, y, size, turn, text, color, box], i) => ({ id: `s${i}`, type: kind === 1 ? "sticker" : "text", x, y, size, turn, text: String(text ?? "").slice(0, 40), ...(kind === 1 ? {} : { color: /^#[0-9a-f]{6}$/i.test(color) ? color : textColors[0], box: !!box }) }));
