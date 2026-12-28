// Paper documents drawn on canvases: text that wraps and runs on to new pages, in
// English or Arabic, then saved as a PDF or pictures. Sizes are millimetres, letters
// are in points. Everything happens on the visitor's device.

import { FONT } from "./paint";

export const A4 = [210, 297];
export const INK = "#1F1D24";
export const GREY = "#5B6168";
const POINT = 0.3528; // millimetres

/** The page font, in both scripts, has to be there before anything is drawn. */
export const paperFonts = () =>
  Promise.all([400, 600, 700].flatMap((w) => ["Aa", "أب"].map((letters) => document.fonts.load(`${w} 16px ${FONT}`, letters)))).catch(() => {});

/**
 * size:   page width and height.
 * k:      pixels per millimetre (about 4 to look at, 8 to print).
 * margin: [top, sides, bottom].
 * onPage: called with the paper on every new page, to draw what repeats.
 */
export function createPaper({ size = A4, k = 4, rtl = false, margin = [16, 16, 16], onPage } = {}) {
  const [W, H] = size;
  const pages = [];
  let c = null;
  let words = null;
  /** Places are measured from the side reading starts at. */
  const left = (x, w = 0) => (rtl ? W - x - w : x);
  const font = (pt, weight) => { c.font = `${weight} ${pt * POINT}px ${FONT}`; };

  const paper = {
    width: W, height: H, rtl, pages, y: margin[0],
    top: margin[0], side: margin[1], bottom: H - margin[2], inner: W - margin[1] * 2,
    newPage() {
      const canvas = document.createElement("canvas");
      [canvas.width, canvas.height] = [Math.round(W * k), Math.round(H * k)];
      c = canvas.getContext("2d", { alpha: false });
      c.scale(k, k);
      c.fillStyle = "#FFFFFF";
      c.fillRect(0, 0, W, H);
      c.textBaseline = "alphabetic";
      words = [];
      pages.push({ canvas, size, words });
      paper.y = paper.top;
      onPage?.(paper, pages.length);
      return paper;
    },
    /** Goes back to draw on an earlier page, counted from 0, then returns the paper. */
    onSheet(i, job) {
      const now = [c, words, paper.y];
      words = pages[i].words;
      c = pages[i].canvas.getContext("2d");
      job(paper);
      [c, words, paper.y] = now;
      return paper;
    },
    /** Starts a new page when `h` millimetres no longer fit. */
    need(h) {
      if (paper.y + h > paper.bottom && paper.y > paper.top + 1) paper.newPage();
      return paper;
    },
    /** Splits text into the lines it needs at a width. */
    lines(text, w, pt = 10, weight = 400) {
      font(pt, weight);
      const rows = [];
      for (const part of String(text ?? "").split("\n")) {
        let row = "";
        for (let word of part.split(/\s+/).filter(Boolean)) {
          const longer = row ? `${row} ${word}` : word;
          if (c.measureText(longer).width <= w) { row = longer; continue; }
          if (row) rows.push(row);
          // A single word wider than the line, such as a long address, is cut.
          while (c.measureText(word).width > w && word.length > 1) {
            let n = word.length - 1;
            while (n > 1 && c.measureText(word.slice(0, n)).width > w) n--;
            rows.push(word.slice(0, n));
            word = word.slice(n);
          }
          row = word;
        }
        rows.push(row);
      }
      return rows;
    },
    /**
     * Writes text and returns the height used. Without `y` it goes at the current
     * place, moves that down and runs on to a new page when needed.
     */
    text(text, { x = margin[1], w = W - margin[1] - x, y, pt = 10, weight = 400, color = INK, align = "start", line = 1.5, max, ltr } = {}) {
      let rows = paper.lines(text, w, pt, weight);
      if (max && rows.length > max) rows = [...rows.slice(0, max - 1), `${rows[max - 1]}…`];
      const step = pt * POINT * line;
      let at = y ?? paper.y;
      for (const row of rows) {
        if (y === undefined) { paper.need(step); at = paper.y; }
        font(pt, weight);
        c.fillStyle = color;
        c.direction = rtl && !ltr ? "rtl" : "ltr";
        const l = left(x, w);
        const toRight = align === "center" ? null : (align === "end") !== rtl;
        c.textAlign = toRight === null ? "center" : toRight ? "right" : "left";
        const base = at + step / 2 + pt * POINT * 0.35;
        c.fillText(row, toRight === null ? l + w / 2 : toRight ? l + w : l, base, w);
        const wide = Math.min(c.measureText(row).width, w);
        if (row) words.push({ text: row, pt, w: wide, y: base, x: toRight === null ? l + (w - wide) / 2 : toRight ? l + w - wide : l });
        at += step;
        if (y === undefined) paper.y = at;
      }
      return rows.length * step;
    },
    rect(color, x, y, w, h, round = 0) {
      c.fillStyle = color;
      c.beginPath();
      if (round) c.roundRect(left(x, w), y, w, h, round);
      else c.rect(left(x, w), y, w, h);
      c.fill();
      return paper;
    },
    frame(color, x, y, w, h, thick = 0.2) {
      c.strokeStyle = color;
      c.lineWidth = thick;
      c.strokeRect(left(x, w), y, w, h);
      return paper;
    },
    rule(color = "#D9D4CB", { x = margin[1], w = W - margin[1] - x, y = paper.y, thick = 0.25 } = {}) {
      return paper.rect(color, x, y - thick / 2, w, thick);
    },
    /** Puts a picture in a box: whole, or filling it with `cover`. `round` 1 makes a circle. */
    image(picture, x, y, w, h, { cover, round = 0 } = {}) {
      const [pw, ph] = [picture.naturalWidth || picture.width, picture.naturalHeight || picture.height];
      const scale = (cover ? Math.max : Math.min)(w / pw, h / ph);
      const l = left(x, w);
      c.save();
      c.beginPath();
      if (round) c.roundRect(l, y, w, h, (Math.min(w, h) / 2) * round);
      else c.rect(l, y, w, h);
      c.clip();
      c.imageSmoothingQuality = "high";
      // A whole picture, such as a logo, sits at the side reading starts from.
      const px = cover ? l + (w - pw * scale) / 2 : rtl ? l + w - pw * scale : l;
      c.drawImage(picture, px, y + (h - ph * scale) / 2, pw * scale, ph * scale);
      c.restore();
      return paper;
    },
  };
  return paper.newPage();
}

/* ── PDF ─────────────────────────────────────────────── */

// Letters outside Latin-1 that the standard PDF fonts have, with their codes.
const special = { "–": 150, "—": 151, "‘": 145, "’": 146, "“": 147, "”": 148, "•": 149, "…": 133, "€": 128 };
const encode = (text) => {
  let out = "";
  for (const letter of text.replace(/[\u2066-\u2069\u200e\u200f]/g, "")) {
    const code = special[letter] || letter.charCodeAt(0);
    if (code > 255 || (code > 126 && code < 133)) return null;
    out += code < 32 || code > 126 || "()\\".includes(letter) ? `\\${code.toString(8).padStart(3, "0")}` : letter;
  }
  return out;
};

/** Invisible words over the picture of a page, so it can be searched and copied. */
const textLayer = (words, height) => {
  const c = document.createElement("canvas").getContext("2d");
  const u = 72 / 25.4;
  const rows = words.map(({ text, pt, w, x, y }) => {
    const safe = encode(text);
    if (!safe) return "";
    c.font = "100px Arial"; // as wide as the Helvetica named below
    const natural = (c.measureText(text).width / 100) * pt;
    return `/F ${pt.toFixed(1)} Tf ${((w * u * 100) / Math.max(natural, 0.1)).toFixed(1)} Tz 1 0 0 1 ${(x * u).toFixed(2)} ${((height - y) * u).toFixed(2)} Tm (${safe}) Tj`;
  });
  return `BT 3 Tr ${rows.filter(Boolean).join("\n")} ET`;
};

/** One PDF of all pages. Each is { canvas, size: [width, height], words? }. */
export async function makePdf(pages, title = "") {
  const encoder = new TextEncoder();
  const parts = [];
  const places = [];
  let length = 0;
  const put = (part) => {
    const bytes = typeof part === "string" ? encoder.encode(part) : part;
    parts.push(bytes);
    length += bytes.length;
  };
  const object = (number, ...body) => {
    places[number] = length;
    put(`${number} 0 obj\n`);
    body.forEach(put);
    put("\nendobj\n");
  };
  const u = 72 / 25.4;
  put("%PDF-1.4\n");
  put(new Uint8Array([37, 226, 227, 207, 211, 10]));
  const first = (i) => 5 + i * 3;
  object(1, "<< /Type /Catalog /Pages 2 0 R >>");
  object(2, `<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, i) => `${first(i)} 0 R`).join(" ")}] >>`);
  object(3, "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
  const name = [...title].map((letter) => letter.charCodeAt(0).toString(16).padStart(4, "0")).join("");
  object(4, `<< /Title <feff${name}> /Producer (Ehan Tech tools) >>`);
  for (const [i, { canvas, size: [w, h], words = [] }] of pages.entries()) {
    const jpeg = new Uint8Array(await (await new Promise((done) => canvas.toBlob(done, "image/jpeg", 0.93))).arrayBuffer());
    const [pw, ph] = [(w * u).toFixed(2), (h * u).toFixed(2)];
    const content = `q ${pw} 0 0 ${ph} 0 0 cm /I Do Q\n${words.length ? textLayer(words, h) : ""}`;
    const n = first(i);
    object(n, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Contents ${n + 1} 0 R /Resources << /XObject << /I ${n + 2} 0 R >> /Font << /F 3 0 R >> >> >>`);
    object(n + 1, `<< /Length ${encoder.encode(content).length} >>\nstream\n`, content, "\nendstream");
    object(n + 2, `<< /Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`, jpeg, "\nendstream");
  }
  const start = length;
  put(`xref\n0 ${places.length}\n0000000000 65535 f \n${places.slice(1).map((at) => `${String(at).padStart(10, "0")} 00000 n \n`).join("")}`);
  put(`trailer\n<< /Size ${places.length} /Root 1 0 R /Info 4 0 R >>\nstartxref\n${start}\n%%EOF`);
  return new Blob(parts, { type: "application/pdf" });
}

/** Sends pages to the printer at their true size. */
export function printPages(pages) {
  const [w, h] = pages[0].size;
  const frame = document.createElement("iframe");
  frame.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0";
  document.body.append(frame);
  const page = frame.contentDocument;
  page.open();
  page.write(`<style>@page{size:${w}mm ${h}mm;margin:0}body{margin:0}div{width:${w}mm;height:${h - 0.5}mm;overflow:hidden;break-after:page}div:last-child{break-after:auto}img{display:block;width:${w}mm;height:${h}mm}</style>`);
  page.close();
  const pictures = pages.map(({ canvas }) => {
    const img = page.createElement("img");
    img.src = canvas.toDataURL("image/jpeg", 0.95);
    const sheet = page.createElement("div"); // a little shorter than the page, so no empty page follows; the picture keeps its true size
    sheet.append(img);
    page.body.append(sheet);
    return img.decode();
  });
  Promise.all(pictures).then(() => {
    frame.contentWindow.onafterprint = () => frame.remove();
    frame.contentWindow.focus();
    frame.contentWindow.print();
  });
}
