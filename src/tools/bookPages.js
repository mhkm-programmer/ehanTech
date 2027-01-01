// The Memory Book: photos and words laid out on pages. `place` says where everything of a page
// goes, in units of a page 1000 wide; the screen (MemoryBook.jsx, as SVG) and the printed
// picture (drawPage, on a canvas) both use it, so they are the same.

import { t } from "../i18n";

/** [key, name, width, height in cm] */
export const sizes = [
  ["square20", ["Square 20 × 20 cm", "مربع 20 × 20 سم"], 20, 20], ["square30", ["Large square 30 × 30 cm", "مربع كبير 30 × 30 سم"], 30, 30],
  ["a4", ["A4 standing 21 × 30 cm", "A4 طولي 21 × 30 سم"], 21, 29.7], ["a4wide", ["A4 lying 30 × 21 cm", "A4 عرضي 30 × 21 سم"], 29.7, 21], ["a5", ["Small A5 15 × 21 cm", "صغير A5 15 × 21 سم"], 14.8, 21],
];
/** [key, name, paper, ink, accent, cover, cover ink, letters] */
export const styles = [
  ["classic", ["Classic maroon", "عنابي كلاسيكي"], "#FFFFFF", "#2A2226", "#8A1538", "#8A1538", "#FFFFFF", "serif"],
  ["clean", ["Clean white", "أبيض ناعم"], "#FFFFFF", "#1F1D24", "#5B6168", "#F4F1EC", "#1F1D24", "sans"],
  ["sand", ["Desert sand", "رمال الصحراء"], "#FBF3E4", "#4A3423", "#B0762F", "#D9B98A", "#3B2716", "serif"],
  ["night", ["Night and gold", "ليلي وذهبي"], "#1D1C20", "#F3ECDD", "#D6AE5C", "#131216", "#D6AE5C", "serif"],
  ["rose", ["Soft rose", "وردي ناعم"], "#FDF3F3", "#5A2D3A", "#C2677F", "#E9B9C1", "#4A1F2C", "serif"],
  ["sky", ["Sky blue", "أزرق سماوي"], "#F2F8FB", "#1E3A4C", "#2F7FA8", "#9CCBE0", "#12303F", "sans"],
  ["green", ["Garden green", "أخضر الحديقة"], "#F5F8F1", "#24392B", "#4C7A3C", "#2F5D50", "#FFFFFF", "sans"],
];
export const styleOf = (key) => { const [, name, paper, ink, accent, cover, coverInk, letters] = styles.find(([k]) => k === key) || styles[0]; return { name, paper, ink, accent, cover, coverInk, font: letters === "serif" ? 'Georgia, "Times New Roman", "Readex Pro", serif' : '"Readex Pro", system-ui, sans-serif' }; };

/** What the book is about: [key, name, title, line under it]. */
export const occasions = [
  ["family", ["Family", "العائلة"], ["Our Family", "عائلتنا"], ["The days we never forget", "أيام لا تُنسى"]],
  ["wedding", ["Wedding", "زفاف"], ["Our Wedding", "زفافنا"], ["The day we said yes", "يوم بدأت حكايتنا"]],
  ["baby", ["Baby", "مولود"], ["My First Year", "عامي الأول"], ["From the first day", "منذ اليوم الأول"]],
  ["travel", ["Trip", "رحلة"], ["Our Trip", "رحلتنا"], ["Places and people we met", "أماكن وأناس التقيناهم"]],
  ["school", ["Graduation", "تخرج"], ["Class of 2027", "دفعة 2027"], ["Friends for life", "أصدقاء العمر"]],
  ["birthday", ["Birthday", "عيد ميلاد"], ["Happy Birthday", "عيد ميلاد سعيد"], ["With love from all of us", "مع حب من الجميع"]],
  ["qatar", ["Years in Qatar", "سنواتي في قطر"], ["My Years in Qatar", "سنواتي في قطر"], ["Work, friends and sunsets", "عمل وأصدقاء وغروب"]],
  ["team", ["Company or team", "شركة أو فريق"], ["Our Team", "فريقنا"], ["What we built together", "ما بنيناه معاً"]],
];

/** Page layouts: [key, name, how many photos]. */
export const layouts = [
  ["full", ["Whole page", "صفحة كاملة"], 1], ["one", ["One photo", "صورة واحدة"], 1], ["story", ["Photo and story", "صورة وقصة"], 1], ["two", ["Two", "صورتان"], 2], ["three", ["One and two", "واحدة واثنتان"], 3],
  ["four", ["Four", "أربع"], 4], ["six", ["Six", "ست"], 6], ["words", ["Only words", "كلمات فقط"], 0],
];
export const photosIn = (layout) => layouts.find(([k]) => k === layout)?.[2] ?? 1;
export const newPage = (layout, slots = []) => ({ id: `p${Math.random().toString(36).slice(2, 9)}`, layout, title: "", text: "", slots: Array.from({ length: photosIn(layout) }, (_, i) => slots[i] || null) });
export const newSlot = (id) => ({ id, zoom: 1, x: 0, y: 0, caption: "" });
export const MOST_PHOTOS = 80, MOST_PAGES = 60;

/** Pages for photos, in their order. `per` is how many go on a page, or 0 for a mix. */
export const layOut = (ids, per = 0) => {
  const pages = [], rest = [...ids], mix = ["one", "two", "story", "three", "four", "full"], by = { 1: "one", 2: "two", 4: "four", 6: "six" };
  for (let i = 0; rest.length; i += 1) {
    let kind = per ? by[per] : mix[i % mix.length];
    if (photosIn(kind) > rest.length) kind = { 1: "one", 2: "two", 3: "three", 4: "four", 5: "four" }[rest.length];
    pages.push(newPage(kind, rest.splice(0, photosIn(kind)).map(newSlot)));
  }
  return pages;
};

const grid = ([x, y, w, h], cols, rows, gap) => Array.from({ length: cols * rows }, (_, i) => [x + (i % cols) * ((w + gap) / cols), y + Math.floor(i / cols) * ((h + gap) / rows), (w + gap) / cols - gap, (h + gap) / rows - gap]);
/** How high a page 1000 wide is. */
export const highOf = (size) => { const [, , w, h] = sizes.find(([k]) => k === size) || sizes[0]; return (1000 * h) / w; };

let ruler;
/** Breaks words into lines that fit. Line breaks that were typed stay. */
export const wrap = (text, size, font, wide, weight = 400) => {
  ruler ||= document.createElement("canvas").getContext("2d");
  ruler.font = `${weight} ${size}px ${font}`;
  return text.split("\n").flatMap((line) => {
    const out = [""];
    for (const word of line.split(/\s+/)) {
      const next = out.at(-1) ? `${out.at(-1)} ${word}` : word;
      if (!out.at(-1) || ruler.measureText(next).width <= wide) out[out.length - 1] = next; else out.push(word);
    }
    return out;
  });
};
const arabic = (text) => /[\u0600-\u06FF]/.test(text);

/** A block of words in a box: lines made smaller until all of them fit. */
const words = (key, text, [x, y, w, h], { size, font, color, weight = 400, align = "middle", up = "middle", least = 14, hint }) => {
  let pt = size, lines;
  do { lines = wrap(text || hint || "", pt, font, w, weight); if (lines.length * pt * 1.42 <= h) break; pt *= 0.93; } while (pt > least);
  const high = lines.length * pt * 1.42, top = up === "top" ? y : up === "bottom" ? y + h - high : y + (h - high) / 2;
  const rtl = arabic(text || t(["", "ا"]));
  const at = align === "middle" ? x + w / 2 : rtl ? x + w : x;
  return { key, box: [x, y, w, h], lines, pt, color, font, weight, anchor: align === "middle" ? "middle" : "start", rtl, x: at, y: top + pt * 1.05, step: pt * 1.42, empty: !text };
};

/** Everything on a page: { back, photos: [{ i, box, slot }], words: [...], lines: [...] }. */
export const place = (book, page) => {
  const look = styleOf(book.style), H = highOf(book.size), M = 70, font = look.font;
  const out = { H, back: look.paper, photos: [], words: [], rules: [] };
  let top = M;
  const wide = 1000 - M * 2;
  if (page.layout === "full") {
    const slot = page.slots[0];
    out.photos.push({ i: 0, slot, box: [0, 0, 1000, H] });
    const words0 = [page.title, slot?.caption].filter(Boolean).join("\n");
    if (words0) { out.shade = [0, H - 190, 1000, 190]; out.words.push({ ...words("caption", words0, [M, H - 160, wide, 130], { size: 40, font, color: "#FFFFFF", weight: 700 }), slot: 0 }); }
    return out;
  }
  if (page.title) { out.words.push(words("title", page.title, [M, top - 14, wide, 92], { size: 56, font, color: look.accent, weight: 700 })); top += 104; }
  const area = [M, top, wide, H - top - M];
  if (page.layout === "words") { out.words.push(words("text", page.text, [M + 40, top, wide - 80, H - top - M], { size: 40, font, color: look.ink, hint: t(["Tap to write your words", "اضغط لكتابة كلماتك"]) })); return out; }
  let boxes;
  const flat = area[2] > area[3] * 1.15;
  if (page.layout === "one") boxes = [area];
  else if (page.layout === "story") {
    if (flat) { boxes = [[M, top, wide * 0.56, area[3]]]; out.words.push(words("text", page.text, [M + wide * 0.6, top, wide * 0.4, area[3]], { size: 34, font, color: look.ink, align: "start", hint: t(["Tap to write the story", "اضغط لكتابة القصة"]) })); }
    else { boxes = [[M, top, wide, area[3] * 0.6]]; out.words.push(words("text", page.text, [M + 10, top + area[3] * 0.64, wide - 20, area[3] * 0.36], { size: 34, font, color: look.ink, hint: t(["Tap to write the story", "اضغط لكتابة القصة"]) })); }
  } else if (page.layout === "two") boxes = grid(area, flat ? 2 : 1, flat ? 1 : 2, 28);
  else if (page.layout === "three") {
    const [x, y, w, h] = area, g = 28;
    boxes = flat ? [[x, y, w * 0.6 - g / 2, h], ...grid([x + w * 0.6 + g / 2, y, w * 0.4 - g / 2, h], 1, 2, g)] : [[x, y, w, h * 0.58 - g / 2], ...grid([x, y + h * 0.58 + g / 2, w, h * 0.42 - g / 2], 2, 1, g)];
  } else if (page.layout === "four") boxes = grid(area, 2, 2, 28);
  else boxes = grid(area, flat ? 3 : 2, flat ? 2 : 3, 24);
  boxes.forEach(([x, y, w, h], i) => {
    const slot = page.slots[i], said = slot?.caption;
    const under = said ? Math.min(h * 0.24, 78) : 0;
    out.photos.push({ i, slot, box: [x, y, w, h - under] });
    if (said) out.words.push({ ...words("caption", said, [x + 6, y + h - under + 8, w - 12, under - 8], { size: boxes.length > 2 ? 25 : 30, font, color: look.ink, up: "top", least: 12 }), slot: i });
  });
  return out;
};
/** The cover: a photo with a label, or a plain cover with words. */
export const placeCover = (book) => {
  const look = styleOf(book.style), H = highOf(book.size), { title, line, date, slot, layout } = book.cover;
  const out = { H, back: look.cover, photos: [], words: [], rules: [] }, font = look.font;
  const put = (key, text, box, size, weight, color = look.coverInk, hint) => { if (text || hint) out.words.push(words(key, text, box, { size, font, color, weight, hint })); };
  if (layout === "photo") {
    out.photos.push({ i: 0, slot, box: [0, 0, 1000, H] });
    const y = H * 0.66;
    out.label = [0, y, 1000, H - y];
    put("title", title, [70, y + H * 0.03, 860, H * 0.14], 92, 700, undefined, t(["Title", "العنوان"]));
    put("line", line, [100, y + H * 0.175, 800, H * 0.06], 38, 400);
    put("date", date, [100, y + H * 0.24, 800, H * 0.05], 30, 400);
  } else {
    const h = H * 0.5;
    out.rules.push([38, 38, 924, H - 76]);
    out.photos.push({ i: 0, slot, box: [190, H * 0.1, 620, h] });
    put("title", title, [90, H * 0.64, 820, H * 0.15], 88, 700, undefined, t(["Title", "العنوان"]));
    put("line", line, [110, H * 0.795, 780, H * 0.06], 38, 400);
    put("date", date, [110, H * 0.86, 780, H * 0.05], 30, 400);
  }
  return out;
};

/** Where a photo lies so that it fills its box: zoomed and moved inside it. */
export const fitIn = ([x, y, w, h], photo, { zoom = 1, x: dx = 0, y: dy = 0 }) => {
  const s = Math.max(w / photo.w, h / photo.h) * zoom, [pw, ph] = [photo.w * s, photo.h * s];
  return [x + (w - pw) / 2 + (dx * (pw - w)) / 2, y + (h - ph) / 2 + (dy * (ph - h)) / 2, pw, ph];
};

/** One page as a canvas, `wide` pixels across. */
export async function drawPage(book, made, wide) {
  const k = wide / 1000, canvas = Object.assign(document.createElement("canvas"), { width: Math.round(wide), height: Math.round(made.H * k) }), c = canvas.getContext("2d");
  const look = styleOf(book.style);
  c.scale(k, k);
  c.fillStyle = made.back; c.fillRect(0, 0, 1000, made.H);
  for (const { slot, box } of made.photos) {
    const photo = slot && book.photos[slot.id];
    if (!photo) continue;
    const bitmap = await createImageBitmap(photo.blob);
    c.save(); c.beginPath(); c.rect(...box); c.clip(); c.imageSmoothingQuality = "high";
    c.drawImage(bitmap, ...fitIn(box, photo, slot)); c.restore();
    bitmap.close();
  }
  if (made.label) { c.globalAlpha = 0.92; c.fillStyle = look.cover; c.fillRect(...made.label); c.globalAlpha = 1; }
  if (made.shade) { const g = c.createLinearGradient(0, made.shade[1], 0, made.H); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,.72)"); c.fillStyle = g; c.fillRect(...made.shade); }
  c.strokeStyle = look.coverInk; c.lineWidth = 3;
  for (const r of made.rules) c.strokeRect(...r);
  for (const q of made.words) {
    if (q.empty) continue;
    c.font = `${q.weight} ${q.pt}px ${q.font}`; c.fillStyle = q.color; c.textAlign = q.anchor === "middle" ? "center" : "start"; c.direction = q.rtl ? "rtl" : "ltr";
    q.lines.forEach((l, n) => c.fillText(l, q.x, q.y + n * q.step));
  }
  return canvas;
}

/** A photo of the customer, small enough to keep and large enough to print. */
export async function readPhoto(file) {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const s = Math.min(1, 2000 / Math.max(bitmap.width, bitmap.height));
  const canvas = Object.assign(document.createElement("canvas"), { width: Math.round(bitmap.width * s), height: Math.round(bitmap.height * s) });
  const c = canvas.getContext("2d");
  c.fillStyle = "#fff"; c.fillRect(0, 0, canvas.width, canvas.height);
  c.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const small = bitmap.width < 900 && bitmap.height < 900;
  bitmap.close();
  const blob = await new Promise((done) => canvas.toBlob(done, "image/jpeg", 0.88));
  const made = { blob, w: canvas.width, h: canvas.height, small };
  canvas.width = canvas.height = 0;
  return made;
}
export const emptyBook = () => ({ size: "square20", style: "classic", cover: { layout: "photo", title: "", line: "", date: "", slot: null }, pages: [], photos: {}, binding: "hard", paper: "gloss", count: 1, box: false, note: "" });
