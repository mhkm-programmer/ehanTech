// The printed pages of a design made in the 3D maker: the picture, the three views and
// the list of parts.

import { GREY, H, INK, LINE, M, MAROON, W, contain, heading, newPage, place, write } from "./sheetPage";
import { t } from "../i18n";

const EACH = 48; // lines on a page, in two columns

/**
 * picture: the large one. views: [[name, canvas, size text], …]. products, parts:
 * [[name, detail], …]. Returns canvases.
 */
export const makeModelSheets = ({ picture, views, size, products, parts, name }) => {
  const count = 2 + Math.ceil(parts.length / EACH);
  const first = newPage(t(["Design proposal", "مقترح تصميم"]), name, 1, count);
  const wide = 1120;
  contain(first.c, picture, place(M, wide), 175, wide, 945);
  const side = M + wide + 40;
  const rest = W - side - M;
  let y = heading(first.c, t(["Whole size", "المقاس الكامل"]), side, 175, rest);
  y = write(first.c, size, side, y, rest, { size: 24, weight: 600 }) + 24;
  y = heading(first.c, t(["In this design", "في هذا التصميم"]), side, y, rest);
  const each = Math.min((H - 110 - y) / products.length, 76);
  const px = Math.min(each * 0.3, 22);
  products.forEach(([label, detail], i) => {
    const below = write(first.c, `${i + 1}. ${label}`, side, y + i * each, rest, { size: px, weight: 600 });
    write(first.c, detail, side, below - px * 0.2, rest, { size: px * 0.88, color: GREY });
  });

  const second = newPage(t(["Views and sizes", "المناظر والمقاسات"]), name, 2, count);
  const [bw, bh] = [(W - 2 * M - 40) / 2, 440];
  views.forEach(([label, canvas, text], i) => {
    const [x, top] = [M + (i % 2) * (bw + 40), 168 + Math.floor(i / 2) * (bh + 30)];
    write(second.c, label, x, top, bw / 2, { size: 24, weight: 700, color: MAROON });
    write(second.c, text, x + bw / 2, top, bw / 2, { size: 22, color: INK, end: true });
    contain(second.c, canvas, place(x, bw), top + 42, bw, bh - 46);
  });

  const lists = Array.from({ length: count - 2 }, (_, n) => {
    const { canvas, c } = newPage(t(["List of parts, in cm", "قائمة القطع، بالسنتيمتر"]), name, n + 3, count);
    parts.slice(n * EACH, (n + 1) * EACH).forEach(([label, detail], i) => {
      const [x, top] = [M + (i >= EACH / 2 ? bw + 40 : 0), 170 + (i % (EACH / 2)) * 39];
      write(c, label, x, top, bw * 0.5, { size: 21, weight: 600 });
      write(c, detail, x + bw * 0.5, top, bw * 0.5, { size: 20, color: GREY, end: true });
      c.fillStyle = LINE;
      c.fillRect(place(x, bw), top + 34, bw, 1);
    });
    return canvas;
  });
  return [first.canvas, second.canvas, ...lists];
};
