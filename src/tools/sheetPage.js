// The printed page both designers use: A4 landscape with a title, the company and page number.

import { FONT } from "./paint";
import { site } from "../data/site";
import { isArabic, t } from "../i18n";

/** Keeps sums and sizes in reading order inside Arabic text. */
export const ltr = (text) => `\u2066${text}\u2069`;

export const PAGE = [1754, 1240]; // A4 at 150 dots per inch
export const [W, H] = PAGE;
export const M = 70;
export const MAROON = "#8A1538";
export const INK = "#1F1D24";
export const GREY = "#5B6168";
export const LINE = "#D9D4CB";

export const font = (size, weight = 400) => `${weight} ${size}px ${FONT}`;
/** Boxes are laid out from the left and mirrored for Arabic. */
export const place = (x, w) => (isArabic ? W - x - w : x);

/** Text inside a box `w` wide, over several lines when needed. Returns the y below it. */
export const write = (c, text, x, y, w, { size = 24, weight, color = INK, end, lines = 1 } = {}) => {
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

export const contain = (c, picture, x, y, w, h) => {
  const k = Math.min(w / picture.width, h / picture.height);
  const [pw, ph] = [picture.width * k, picture.height * k];
  const box = [x + (w - pw) / 2, y + (h - ph) / 2, pw, ph];
  c.drawImage(picture, ...box);
  return box;
};

/** A measured line from a to b (one of them along each way), with its length. */
export const dimension = (c, [x0, y0], [x1, y1], cm, { small, inside } = {}) => {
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

export const newPage = (title, name, number, count) => {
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
  write(c, `${ltr(site.phoneDisplay)}   ${ltr(site.email)}   ${ltr(site.domain)}`, M, H - 50, 1000, { size: 19, color: GREY });
  write(c, ltr(`${number} / ${count}`), 1400, H - 66, W - 1400 - M, { size: 20, color: GREY, end: true });
  return { canvas, c };
};

export const heading = (c, text, x, y, w) => write(c, text, x, y, w, { size: 24, weight: 700, color: MAROON });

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
