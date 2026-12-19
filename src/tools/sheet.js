// Presentation sheets: A4 landscape pages with the finished picture, a measured
// drawing, the 3D view and the details of each product.

import { products } from "./products";
import { drawFlat } from "./render";
import { gridArea } from "./grid";
import { FONT } from "./paint";
import { gridToMeasure, ltr, nameOf, specsOf } from "./describe";
import { site } from "../data/site";
import { isArabic, t } from "../i18n";

export const PAGE = [1754, 1240]; // A4 at 150 dots per inch
const [W, H] = PAGE;
const M = 70;
const MAROON = "#8A1538";
const INK = "#1F1D24";
const GREY = "#5B6168";
const LINE = "#D9D4CB";

const font = (size, weight = 400) => `${weight} ${size}px ${FONT}`;
/** Boxes are laid out from the left and mirrored for Arabic. */
const place = (x, w) => (isArabic ? W - x - w : x);

/** Text inside a box `w` wide, over several lines when needed. Returns the y below it. */
const write = (c, text, x, y, w, { size = 24, weight, color = INK, end, lines = 1 } = {}) => {
  c.font = font(size, weight);
  c.fillStyle = color;
  c.direction = isArabic ? "rtl" : "ltr";
  c.textAlign = end ? "end" : "start";
  c.textBaseline = "alphabetic";
  const left = place(x, w);
  const at = isArabic === Boolean(end) ? left : left + w;
  const rows = [""];
  for (const word of String(text).split(/\s+/)) {
    const longer = rows.at(-1) ? `${rows.at(-1)} ${word}` : word;
    if (rows.at(-1) && c.measureText(longer).width > w && rows.length < lines) rows.push(word);
    else rows[rows.length - 1] = longer;
  }
  rows.forEach((row, i) => c.fillText(row, at, y + size + i * size * 1.35, w));
  return y + rows.length * size * 1.35 + size * 0.3;
};

const contain = (c, picture, x, y, w, h) => {
  const k = Math.min(w / picture.width, h / picture.height);
  const [pw, ph] = [picture.width * k, picture.height * k];
  const box = [x + (w - pw) / 2, y + (h - ph) / 2, pw, ph];
  c.drawImage(picture, ...box);
  return box;
};

/** A measured line from a to b (one of them along each way), with its length. */
const dimension = (c, [x0, y0], [x1, y1], cm, { small, inside } = {}) => {
  const upright = x0 === x1;
  c.strokeStyle = MAROON;
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(x0, y0);
  c.lineTo(x1, y1);
  for (const [x, y] of [[x0, y0], [x1, y1]]) {
    c.moveTo(x - 7, y + 7);
    c.lineTo(x + 7, y - 7);
  }
  c.stroke();
  const text = String(Math.round(cm * 10) / 10);
  let size = small ? 18 : 24;
  c.save();
  c.translate((x0 + x1) / 2, (y0 + y1) / 2);
  if (upright) c.rotate(-Math.PI / 2);
  c.font = font(size, 600);
  const long = Math.hypot(x1 - x0, y1 - y0);
  if (c.measureText(text).width > long - 6) size = Math.max((size * (long - 6)) / c.measureText(text).width, 9);
  c.font = font(size, 600);
  c.fillStyle = MAROON;
  c.direction = "ltr";
  c.textAlign = "center";
  c.textBaseline = inside ? "top" : "bottom";
  c.fillText(text, 0, inside ? 8 : -6);
  c.restore();
};

/** The front of a product with its sizes, inside a box. */
const elevation = (c, l, x, y, w, h) => {
  const [cmW, cmH] = l.size;
  const grid = gridToMeasure(l);
  const room = { left: grid?.rows.length > 1 ? 60 : 10, top: grid?.cols.length > 1 ? 55 : 10, right: 60, bottom: 60 };
  const picture = drawFlat(products[l.name], cmW, cmH, { ...l, across: 1, up: 1 }, 1600);
  const [px, py, pw, ph] = contain(c, picture, x + room.left, y + room.top, w - room.left - room.right, h - room.top - room.bottom);
  dimension(c, [px, py + ph + 25], [px + pw, py + ph + 25], cmW, { inside: true });
  dimension(c, [px + pw + 25, py + ph], [px + pw + 25, py], cmH, { inside: true });
  if (!grid) return;
  const k = pw / cmW;
  const area = gridArea(l.name, l.style, cmW, cmH);
  const run = (sizes, from, long, draw) => {
    const sum = sizes.reduce((a, b) => a + b, 0);
    let at = from;
    for (const s of sizes) {
      const cm = (s / sum) * long;
      draw(at, at + cm, cm);
      at += cm;
    }
  };
  if (grid.cols.length > 1) run(grid.cols, area[0], area[2], (a, b, cm) => dimension(c, [px + a * k, py - 22], [px + b * k, py - 22], cm, { small: true }));
  if (grid.rows.length > 1) run(grid.rows, area[1], area[3], (a, b, cm) => dimension(c, [px - 22, py + b * k], [px - 22, py + a * k], cm, { small: true }));
};

const newPage = (title, name, number, count) => {
  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = PAGE;
  const c = canvas.getContext("2d");
  c.fillStyle = "#FFFFFF";
  c.fillRect(0, 0, W, H);
  c.fillStyle = MAROON;
  c.fillRect(place(0, 24), 0, 24, H);
  write(c, title, M, 44, 1050, { size: 38, weight: 700 });
  if (name) write(c, name, M, 98, 1050, { size: 24, color: GREY });
  write(c, site.shortName, 1150, 44, W - 1150 - M, { size: 34, weight: 700, color: MAROON, end: true });
  write(c, new Intl.DateTimeFormat(isArabic ? "ar-QA-u-nu-latn" : "en-GB", { dateStyle: "long" }).format(new Date()), 1150, 98, W - 1150 - M, { size: 22, color: GREY, end: true });
  c.fillStyle = LINE;
  c.fillRect(M, 148, W - 2 * M, 2);
  c.fillRect(M, H - 92, W - 2 * M, 2);
  write(c, t(["Approximate preview. Sizes and colours are confirmed with you before anything is made.", "معاينة تقريبية. نؤكد المقاسات والألوان معك قبل التنفيذ."]), M, H - 80, 1000, { size: 19, color: GREY });
  write(c, `${ltr(site.phoneDisplay)}   ${ltr(site.email)}`, M, H - 50, 1000, { size: 19, color: GREY });
  write(c, ltr(`${number} / ${count}`), 1400, H - 66, W - 1400 - M, { size: 20, color: GREY, end: true });
  return { canvas, c };
};

const heading = (c, text, x, y, w) => write(c, text, x, y, w, { size: 24, weight: 700, color: MAROON });

/**
 * One page for the whole design and one for each product.
 * before, after: canvases. items: product layers. views: their 3D pictures, or null.
 */
export function makeSheets({ before, after, items, views, name }) {
  const count = items.length + 1;
  const first = newPage(t(["Design proposal", "مقترح تصميم"]), name, 1, count);
  const wide = 1120;
  contain(first.c, after, place(M, wide), 175, wide, 945);
  const side = M + wide + 40;
  const rest = W - side - M;
  let y = heading(first.c, t(["Before", "قبل"]), side, 170, rest);
  const small = Math.min((rest * before.height) / before.width, 300);
  contain(first.c, before, place(side, rest), y + 4, rest, small);
  y = heading(first.c, t(["In this design", "في هذا التصميم"]), side, y + small + 26, rest);
  const each = Math.min((H - 110 - y) / Math.max(items.length, 1), 112);
  items.forEach((l, i) => {
    const specs = specsOf(l);
    const top = y + i * each;
    const size = each > 90 ? 21 : Math.max(each * 0.22, 8);
    const below = write(first.c, `${i + 1}. ${nameOf(l)}`, side, top, rest, { size, weight: 600, lines: each > 90 ? 2 : 1 });
    write(first.c, `${specs[0][1]}   ${ltr(`x ${specs.find(([label]) => label === t(["Quantity", "الكمية"]))[1]}`)}`, side, below - 4, rest, { size: size * 0.9, color: GREY });
  });

  const pages = items.map((l, i) => {
    const { canvas, c } = newPage(`${i + 1}. ${nameOf(l)}`, name, i + 2, count);
    heading(c, t(["Front view, sizes in cm", "الواجهة الأمامية، المقاسات بالسنتيمتر"]), M, 170, 900);
    elevation(c, l, place(M, 980), 215, 980, 900);
    const x = M + 1020;
    const w = W - x - M;
    let at = 170;
    if (views[i]) {
      at = heading(c, t(["3D view", "عرض ثلاثي الأبعاد"]), x, at, w);
      const high = Math.min((w * views[i].height) / views[i].width, 400);
      contain(c, views[i], place(x, w), at + 4, w, high);
      at += high + 26;
    }
    at = heading(c, t(["Details", "التفاصيل"]), x, at, w);
    const specs = specsOf(l);
    const size = specs.length > 10 ? 18 : 21;
    for (const [label, value] of specs) {
      const label_ = write(c, label, x, at, w * 0.42, { size, color: GREY, lines: 2 });
      const value_ = write(c, value, x + w * 0.44, at, w * 0.56, { size, weight: 600, lines: 5 });
      at = Math.max(label_, value_) + 3;
      c.fillStyle = LINE;
      c.fillRect(place(x, w), at, w, 1);
      at += 5;
    }
    return canvas;
  });
  return [first.canvas, ...pages];
}

/** Opens the print window, where the pages can also be kept as a PDF. */
export async function printSheets(urls) {
  const page = document.createElement("iframe");
  page.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0";
  page.title = "Print";
  document.body.append(page);
  const doc = page.contentDocument;
  const style = doc.createElement("style");
  style.textContent = "@page{size:A4 landscape;margin:0}body{margin:0}img{display:block;width:297mm;height:209.5mm;break-after:page}img:last-child{break-after:auto}";
  doc.head.append(style);
  await Promise.all(urls.map((url) => {
    const img = doc.createElement("img");
    img.src = url;
    doc.body.append(img);
    return img.decode();
  }));
  page.contentWindow.addEventListener("afterprint", () => setTimeout(() => page.remove(), 500));
  page.contentWindow.focus();
  page.contentWindow.print();
}
