// The PDF editor without its page (PdfEditor.jsx): opening files, finding the words on a page,
// painting what was added, and writing the new file. Everything happens on the visitor's device.
//
// A page  { id, doc, index, turn, w, h }   doc is null for an empty page; w and h are its size
//                                          as it is seen, in points (72 to the inch)
// An item { id, page, type, x, y, w, h, angle, … }   its box on the page as seen, from the top
//          left, turned clockwise round its middle. Types: text, cover, mark, box, circle,
//          line, arrow, pen, tick, cross, image

import { pdfExtras, pdfLib, pdfjs } from "./files";
import { FONT } from "./paint";

/** [key, name, families, the PDF's own font when the words allow it] */
export const fonts = [
  ["arial", ["Arial", "Arial"], 'Arial, Helvetica, "Noto Sans", sans-serif', "Helvetica"],
  ["times", ["Times", "Times"], '"Times New Roman", Times, "Noto Serif", serif', "Times"],
  ["courier", ["Courier", "Courier"], '"Courier New", Courier, monospace', "Courier"],
  ["site", ["Readex (Arabic and English)", "Readex (عربي وإنجليزي)"], FONT],
  ["naskh", ["Naskh Arabic", "نسخ"], '"Traditional Arabic", "Noto Naskh Arabic", "Geeza Pro", "Times New Roman", serif'],
  ["hand", ["Handwriting", "خط اليد"], '"Segoe Script", "Snell Roundhand", "Dancing Script", "Brush Script MT", cursive'],
];
export const fontOf = (key) => fonts.find(([k]) => k === key) || fonts[0];
const LINE = 1.3;
const RISE = 0.98; // where the letters stand in a line, as a share of their size
let count = 0;
export const newId = () => `i${Date.now().toString(36)}${(count += 1)}`;

/* ── Opening ──────────────────────────────────────────────── */

const docs = new Map(); // id → { bytes, pdf, locked }

/** Opens a PDF and gives its pages. A locked file asks for `password` with a PasswordException. */
export async function openPdf(file, password) {
  const lib = await pdfjs();
  const bytes = new Uint8Array(await file.arrayBuffer());
  // pdf.js takes the bytes it is given away, so it gets a copy.
  const pdf = await lib.getDocument({ ...pdfExtras(), data: bytes.slice(), password, isEvalSupported: false }).promise;
  const id = newId();
  docs.set(id, { bytes, pdf, locked: Boolean(password) });
  const pages = [];
  for (let i = 0; i < pdf.numPages; i += 1) {
    const page = await pdf.getPage(i + 1);
    const { width, height } = page.getViewport({ scale: 1 });
    pages.push({ id: newId(), doc: id, index: i, turn: 0, w: width, h: height });
  }
  return pages;
}
export const emptyPage = (like) => ({ id: newId(), doc: null, index: 0, turn: 0, w: like?.w || 595.28, h: like?.h || 841.89 });
export const closeAll = () => { reads.clear(); docs.forEach(({ pdf }) => pdf.destroy?.()); docs.clear(); };

const viewOf = async (page, scale) => {
  const own = await docs.get(page.doc).pdf.getPage(page.index + 1);
  return [own, own.getViewport({ scale, rotation: (own.rotate + page.turn) % 360 })];
};
/** Draws a page as it was, without what was added. Returns a function that stops it. */
export function drawPage(page, canvas, scale) {
  let task = null;
  let stopped = false;
  const done = (async () => {
    const sheet = document.createElement("canvas");
    [sheet.width, sheet.height] = [Math.max(1, Math.round(page.w * scale)), Math.max(1, Math.round(page.h * scale))];
    const c = sheet.getContext("2d");
    c.fillStyle = "#FFFFFF";
    c.fillRect(0, 0, sheet.width, sheet.height);
    if (page.doc) {
      const [own, viewport] = await viewOf(page, scale);
      if (stopped) return;
      task = own.render({ canvasContext: c, canvas: sheet, viewport });
      await task.promise;
    }
    if (stopped) return;
    [canvas.width, canvas.height] = [sheet.width, sheet.height];
    canvas.getContext("2d").drawImage(sheet, 0, 0);
  })().catch((e) => { if (e?.name !== "RenderingCancelledException") throw e; });
  return { done, stop: () => { stopped = true; task?.cancel(); } };
}

/** Many files keep Arabic as drawn letters; this gives the letters people type. */
const typed = (text) => (/[\uFB50-\uFDFF\uFE70-\uFEFC\uFB00-\uFB06]/.test(text) ? text.normalize("NFKC") : text);
/** The lines of words on a page: [{ text, x, y, w, h, size, font, bold, italic, rtl }] */
export async function linesOf(page) {
  if (!page.doc) return [];
  const lib = await pdfjs();
  const [own, viewport] = await viewOf(page, 1);
  const { items, styles } = await own.getTextContent();
  const rows = [];
  for (const it of items) {
    if (!it.str?.trim()) continue;
    const m = lib.Util.transform(viewport.transform, it.transform);
    if (Math.abs(m[1]) > Math.abs(m[0]) * 0.05) continue; // slanted or upright words are left alone
    const size = Math.hypot(m[2], m[3]);
    const w = it.width * viewport.scale;
    const piece = { x: m[4], base: m[5], w, size, text: typed(it.str), rtl: it.dir === "rtl" || isRtl(it.str), fontName: it.fontName };
    const row = rows.find((r) => Math.abs(r.base - piece.base) < size * 0.25 && Math.abs(r.size - size) < size * 0.25 && piece.x < r.right + size * 1.4 && piece.x + w > r.left - size * 1.4);
    if (row) { row.pieces.push(piece); row.left = Math.min(row.left, piece.x); row.right = Math.max(row.right, piece.x + w); } else rows.push({ base: piece.base, size, left: piece.x, right: piece.x + w, pieces: [piece] });
  }
  return rows.map((r) => {
    const rtl = r.pieces.filter((p) => p.rtl).length * 2 > r.pieces.length;
    const order = [...r.pieces].sort((a, b) => (rtl ? b.x - a.x : a.x - b.x));
    let text = "";
    order.forEach((p, i) => { const q = order[i - 1]; const gap = q ? (rtl ? q.x - (p.x + p.w) : p.x - (q.x + q.w)) : 0; text += (q && gap > r.size * 0.12 && !/\s$/.test(text) && !/^\s/.test(p.text) ? " " : "") + p.text; });
    const { fontName } = order[0];
    let name = "";
    try { name = own.commonObjs.get(fontName)?.name || ""; } catch { /* the font is not known yet */ }
    const family = `${styles[fontName]?.fontFamily || ""} ${name}`.toLowerCase();
    return {
      text: text.trim(), rtl, size: r.size, x: r.left, y: r.base - r.size * 0.95, w: r.right - r.left, h: r.size * 1.25,
      font: rtl ? "site" : /courier|mono/.test(family) ? "courier" : /times|serif(?!.*sans)|roman|georgia|garamond|cambria/.test(family) && !/sans/.test(family) ? "times" : "arial",
      bold: /bold|black|heavy|semibold|demi/i.test(name), italic: /italic|oblique/i.test(name),
    };
  });
}
/** Whether the words are real ones: some files only hold numbers of letters nobody can read. */
const readable = (lines) => {
  const all = lines.map((l) => l.text).join("");
  // eslint-disable-next-line no-control-regex
  return all.length > 0 && (all.match(/[\uE000-\uF8FF\uFFFD\u0000-\u001F]/g) || []).length < all.length * 0.2;
};
const reads = new Map(); // what was read from pictures of pages, by page and language

/**
 * The lines of a page, read from the picture of it when the file has no words of its own,
 * as with a scan. `onProgress` is called while that goes on.
 */
export async function wordsOf(page, code, onProgress) {
  const lines = await linesOf(page);
  if (readable(lines)) return { lines, scan: false };
  if (!page.doc) return { lines: [], scan: false };
  const key = `${page.id} ${page.turn} ${code}`;
  if (!reads.has(key)) {
    onProgress?.(0);
    const { readPicture } = await import("./ocr");
    const k = Math.min(3, 3200 / Math.max(page.w, page.h));
    const canvas = document.createElement("canvas");
    await drawPage(page, canvas, k).done;
    const found = await readPicture(canvas, code, onProgress);
    reads.set(key, found.map((l) => { const size = Math.round((l.size / k) * 10) / 10; return { ...l, size, x: l.x / k, y: l.y / k, w: l.w / k, h: l.h / k, font: l.rtl ? "site" : "arial", scan: true }; }));
  }
  return { lines: reads.get(key), scan: true };
}

/** The colour behind a line and the colour of its letters, read from the page as drawn. */
export function coloursAt(canvas, { x, y, w, h }, scale) {
  const [a, b, c, d] = [Math.max(0, Math.floor((x - 1) * scale)), Math.max(0, Math.floor((y - 1) * scale)), Math.ceil((w + 2) * scale), Math.ceil((h + 2) * scale)];
  const { data } = canvas.getContext("2d").getImageData(a, b, Math.max(1, Math.min(c, canvas.width - a)), Math.max(1, Math.min(d, canvas.height - b)));
  const seen = new Map();
  for (let i = 0; i < data.length; i += 4) { const key = ((data[i] >> 3) << 10) | ((data[i + 1] >> 3) << 5) | (data[i + 2] >> 3); const one = seen.get(key) || [0, data[i], data[i + 1], data[i + 2]]; one[0] += 1; seen.set(key, one); }
  const all = [...seen.values()].sort((p, q) => q[0] - p[0]);
  const back = all[0];
  const far = (p) => Math.abs(p[1] - back[1]) + Math.abs(p[2] - back[2]) + Math.abs(p[3] - back[3]);
  const ink = all.filter((p) => far(p) > 60).sort((p, q) => far(q) * Math.sqrt(q[0]) - far(p) * Math.sqrt(p[0]))[0] || [1, 0, 0, 0];
  const hex = (p) => `#${p.slice(1).map((n) => n.toString(16).padStart(2, "0")).join("")}`;
  return { back: hex(back), ink: hex(ink) };
}

/* ── Words ────────────────────────────────────────────────── */

export const isRtl = (text) => { const first = /\p{L}/u.exec(text)?.[0]; return Boolean(first && /[\p{Script=Arabic}\p{Script=Hebrew}\p{Script=Syriac}\p{Script=Thaana}\p{Script=Nko}]/u.test(first)); };
export const cssFont = (item, k = 1) => `${item.italic ? "italic " : ""}${item.bold ? 700 : 400} ${item.size * k}px ${fontOf(item.font)[2]}`;
let ruler = null;
/** A text item with the size its words need. The side it reads from stays where it is. */
export const fitText = (item) => {
  ruler ||= document.createElement("canvas").getContext("2d");
  ruler.font = cssFont(item);
  const lines = item.text.split("\n");
  const w = Math.max(...lines.map((l) => ruler.measureText(l).width), item.size * 0.6) + 4;
  const h = lines.length * item.size * LINE;
  const right = item.w && (item.align === "right" || (!item.align && isRtl(item.text)));
  return { ...item, x: right ? Math.max(item.x + item.w - w, Math.min(item.x, 4)) : item.align === "center" && item.w ? item.x + (item.w - w) / 2 : item.x, w, h };
};
/** The size at which words in one of our fonts are as wide as they were on the page. */
export const sizeFor = (line) => {
  const w = fitText({ text: line.text, size: line.size, font: line.font, bold: line.bold, italic: line.italic }).w - 4;
  return Math.round(line.size * Math.min(Math.max(line.w / Math.max(w, 1), 0.82), line.scan ? 1.25 : 1.1) * 10) / 10;
};
export const textItem = (page, x, y, more = {}) => fitText({ id: newId(), page, type: "text", x, y, angle: 0, text: "", font: "arial", size: 14, colour: "#1F1D24", ...more });

/* ── Painting ─────────────────────────────────────────────── */

const inside = (c, item, k) => {
  const { type, colour, width = 2, w, h } = item;
  const [W, H] = [w * k, h * k];
  c.strokeStyle = c.fillStyle = colour;
  c.lineWidth = width * k;
  c.lineCap = c.lineJoin = "round";
  if (type === "text") {
    const rtl = isRtl(item.text);
    const align = item.align || (rtl ? "right" : "left");
    c.font = cssFont(item, k);
    c.direction = rtl ? "rtl" : "ltr";
    c.textAlign = align;
    c.textBaseline = "alphabetic";
    if (item.back) { c.fillStyle = item.back; c.fillRect(-3 * k, 0, W + 6 * k, H); c.fillStyle = colour; }
    const x = align === "left" ? 2 * k : align === "right" ? W - 2 * k : W / 2;
    item.text.split("\n").forEach((line, i) => {
      const y = (i * LINE + RISE) * item.size * k;
      c.fillText(line, x, y);
      if (item.underline && line) { const long = c.measureText(line).width; const from = align === "left" ? x : align === "right" ? x - long : x - long / 2; c.fillRect(from, y + item.size * k * 0.12, long, Math.max(item.size * k * 0.06, 1)); }
    });
  } else if (type === "cover") c.fillRect(0, 0, W, H);
  else if (type === "mark") { c.globalAlpha = 0.42; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
  else if (type === "image") { if (item.image) c.drawImage(item.image, 0, 0, W, H); }
  else if (type === "pen") { c.beginPath(); item.points.forEach(([x, y], i) => (i ? c.lineTo(x * W, y * H) : c.moveTo(x * W, y * H))); if (item.points.length === 1) c.lineTo(item.points[0][0] * W + 0.1, item.points[0][1] * H); c.stroke(); }
  else if (type === "tick") { c.lineWidth = Math.min(W, H) * 0.14; c.beginPath(); c.moveTo(W * 0.12, H * 0.55); c.lineTo(W * 0.4, H * 0.84); c.lineTo(W * 0.9, H * 0.16); c.stroke(); }
  else if (type === "cross") { c.lineWidth = Math.min(W, H) * 0.14; c.beginPath(); c.moveTo(W * 0.15, H * 0.15); c.lineTo(W * 0.85, H * 0.85); c.moveTo(W * 0.85, H * 0.15); c.lineTo(W * 0.15, H * 0.85); c.stroke(); }
  else {
    const e = (width * k) / 2;
    c.beginPath();
    if (type === "box") c.rect(e, e, W - e * 2, H - e * 2);
    else if (type === "circle") c.ellipse(W / 2, H / 2, Math.max(W / 2 - e, 0.1), Math.max(H / 2 - e, 0.1), 0, 0, Math.PI * 2);
    else {
      // A line runs from one corner of its box to the other; `down` says which.
      const [a, b] = item.points.map(([x, y]) => [x * W, y * H]);
      c.moveTo(...a);
      c.lineTo(...b);
      if (type === "arrow") { const turn = Math.atan2(b[1] - a[1], b[0] - a[0]); const long = (6 + width * 3) * k; for (const s of [-1, 1]) { c.moveTo(...b); c.lineTo(b[0] - Math.cos(turn + s * 0.5) * long, b[1] - Math.sin(turn + s * 0.5) * long); } }
    }
    if (item.fill && ["box", "circle"].includes(type)) { c.fillStyle = item.fill; c.fill(); }
    c.stroke();
  }
};
/** Paints an item where it stands on the page, `k` pixels to the point. */
export function paintItem(c, item, k) {
  c.save();
  c.translate((item.x + item.w / 2) * k, (item.y + item.h / 2) * k);
  c.rotate((item.angle * Math.PI) / 180);
  c.translate((-item.w / 2) * k, (-item.h / 2) * k);
  inside(c, item, k);
  c.restore();
}

/** The page and its items after a quarter turn to the right. */
export const turnPage = (page, items) => [
  { ...page, turn: (page.turn + 90) % 360, w: page.h, h: page.w },
  items.map((i) => { if (i.page !== page.id) return i; const [cx, cy] = [i.x + i.w / 2, i.y + i.h / 2]; const [nx, ny] = [page.h - cy, cx]; return { ...i, x: nx - i.w / 2, y: ny - i.h / 2, angle: (i.angle + 90) % 360 }; }),
];

/* ── Writing the file ─────────────────────────────────────── */

const blobOf = (canvas, type, quality) => new Promise((resolve) => { canvas.toBlob(async (b) => resolve(new Uint8Array(await b.arrayBuffer())), type, quality); });
const hexOf = (colour) => [1, 3, 5].map((i) => parseInt(colour.slice(i, i + 2), 16) / 255);
// The letters every PDF reader has fonts for.
const simple = /^[\n\x20-\x7E\u00A0-\u00FF\u2013\u2014\u2018\u2019\u201C\u201D\u2022\u2026\u20AC]*$/;

/**
 * Writes the new PDF. Pages keep their own words and pictures, with the new items on top.
 * With `safe`, pages where something was covered become pictures, so what is under the cover
 * cannot be found in the file.
 */
export async function savePdf({ pages, items, safe, onProgress }) {
  const { PDFDocument, StandardFonts, degrees, rgb, BlendMode } = await pdfLib();
  const used = [...new Set(pages.map((p) => p.doc).filter(Boolean))];
  const only = docs.get(used[0]);
  // A file whose pages are all still there, in order, is changed itself: its links and forms stay.
  const whole = used.length === 1 && !only.locked && pages.length === only.pdf.numPages && pages.every((p, i) => p.doc && p.index === i);
  const picture = (page) => docs.get(page.doc)?.locked || (safe && items.some((i) => i.page === page.id && i.type === "cover"));
  const sources = new Map();
  for (const id of used) {
    if (docs.get(id).locked) continue;
    try { sources.set(id, await PDFDocument.load(docs.get(id).bytes)); } catch { docs.get(id).locked = true; }
  }
  const same = whole && sources.has(used[0]) && !pages.some(picture);
  const out = same ? sources.get(used[0]) : await PDFDocument.create();
  const embedded = new Map();
  const face = async (item) => {
    const base = fontOf(item.font)[3];
    const name = { Helvetica: ["Helvetica", "HelveticaBold", "HelveticaOblique", "HelveticaBoldOblique"], Times: ["TimesRoman", "TimesRomanBold", "TimesRomanItalic", "TimesRomanBoldItalic"], Courier: ["Courier", "CourierBold", "CourierOblique", "CourierBoldOblique"] }[base][(item.bold ? 1 : 0) + (item.italic ? 2 : 0)];
    if (!embedded.has(name)) embedded.set(name, await out.embedFont(StandardFonts[name]));
    return embedded.get(name);
  };
  for (const [n, page] of pages.entries()) {
    const mine = items.filter((i) => i.page === page.id);
    if (picture(page)) {
      const canvas = document.createElement("canvas");
      const k = Math.min(3, 4200 / Math.max(page.w, page.h));
      await drawPage(page, canvas, k).done;
      const c = canvas.getContext("2d");
      for (const item of mine) paintItem(c, item, k);
      const image = await out.embedJpg(await blobOf(canvas, "image/jpeg", 0.93));
      out.addPage([page.w, page.h]).drawImage(image, { x: 0, y: 0, width: page.w, height: page.h });
      onProgress?.((n + 1) / pages.length);
      continue;
    }
    let sheet;
    if (!page.doc) sheet = out.addPage([page.w, page.h]);
    else if (same) sheet = out.getPage(n);
    else { [sheet] = await out.copyPages(sources.get(page.doc), [page.index]); out.addPage(sheet); }
    const r = page.doc ? (((sheet.getRotation().angle + page.turn) % 360) + 360) % 360 : 0;
    if (page.doc) sheet.setRotation(degrees(r));
    const { x: cx, y: cy, width: W, height: H } = sheet.getCropBox();
    // From the page as seen to the page as written.
    const at = (x, y) => ({ 0: [cx + x, cy + H - y], 90: [cx + y, cy + x], 180: [cx + W - x, cy + y], 270: [cx + W - y, cy + H - x] })[r];
    for (const item of mine) {
      if (item.type === "text" && !item.angle && !item.back && fontOf(item.font)[3] && simple.test(item.text) && !isRtl(item.text)) {
        const font = await face(item);
        const [red, green, blue] = hexOf(item.colour);
        for (const [i, line] of item.text.split("\n").entries()) {
          if (!line) continue;
          const long = font.widthOfTextAtSize(line, item.size);
          const x = item.x + (item.align === "center" ? (item.w - long) / 2 : item.align === "right" ? item.w - 2 - long : 2);
          const y = item.y + (i * LINE + RISE) * item.size;
          const [px, py] = at(x, y);
          sheet.drawText(line, { x: px, y: py, size: item.size, font, color: rgb(red, green, blue), rotate: degrees(r) });
          if (item.underline) { const [a, b] = [at(x, y + item.size * 0.15), at(x + long, y + item.size * 0.15)]; sheet.drawLine({ start: { x: a[0], y: a[1] }, end: { x: b[0], y: b[1] }, thickness: item.size * 0.06, color: rgb(red, green, blue) }); }
        }
        continue;
      }
      if (["cover", "mark"].includes(item.type) && !item.angle) {
        const [red, green, blue] = hexOf(item.colour);
        const [a, b] = [at(item.x, item.y), at(item.x + item.w, item.y + item.h)];
        sheet.drawRectangle({ x: Math.min(a[0], b[0]), y: Math.min(a[1], b[1]), width: Math.abs(a[0] - b[0]), height: Math.abs(a[1] - b[1]), color: rgb(red, green, blue), ...(item.type === "mark" && { opacity: 0.42, blendMode: BlendMode.Multiply }) });
        continue;
      }
      // Anything else, and words in every other script, is laid on as a sharp picture.
      const room = 8 + (item.width || 0);
      const k = Math.min(item.type === "text" ? 5 : 4, 4000 / Math.max(item.w + room * 2, item.h + room * 2));
      const canvas = document.createElement("canvas");
      const [bw, bh] = [item.w + room * 2, item.h + room * 2];
      [canvas.width, canvas.height] = [Math.ceil(bw * k), Math.ceil(bh * k)];
      paintItem(canvas.getContext("2d"), { ...item, x: room, y: room, angle: 0 }, k);
      const image = await out.embedPng(await blobOf(canvas, "image/png"));
      const a = (item.angle * Math.PI) / 180;
      const [mx, my] = [item.x + item.w / 2, item.y + item.h / 2];
      const [px, py] = at(mx + (-bw / 2) * Math.cos(a) - (bh / 2) * Math.sin(a), my + (-bw / 2) * Math.sin(a) + (bh / 2) * Math.cos(a));
      sheet.drawImage(image, { x: px, y: py, width: bw, height: bh, rotate: degrees(r - item.angle) });
    }
    onProgress?.((n + 1) / pages.length);
  }
  return new Blob([await out.save()], { type: "application/pdf" });
}
