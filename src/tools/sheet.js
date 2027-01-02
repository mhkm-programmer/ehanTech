// Presentation sheets: the finished picture, a measured drawing, the 3D view and the
// details of each product.

import { products } from "./products";
import { drawFlat } from "./render";
import { gridArea } from "./grid";
import { gridToMeasure, nameOf, specsOf } from "./describe";
import { GREY, H, LINE, M, W, contain, dimension, heading, ltr, newPage, place, write } from "./sheetPage";
import { t } from "../i18n";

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
