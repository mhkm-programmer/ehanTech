// PDF, Word and picture conversions done in the browser: nothing is uploaded.
// The libraries are large, so each is loaded only when a conversion needs it.

export const pdfLib = () => import("pdf-lib");
let pdfjsReady;
export const pdfjs = () => {
  // The "legacy" build also runs on phones and browsers that are a few years old.
  pdfjsReady ||= Promise.all([import("pdfjs-dist/legacy/build/pdf.min.mjs"), import("pdfjs-dist/legacy/build/pdf.worker.min.mjs?url")]).then(([lib, worker]) => {
    lib.GlobalWorkerOptions.workerSrc = worker.default;
    return lib;
  });
  return pdfjsReady;
};

/** What pdf.js needs for scans and for letters that are not in the file (vite.config.js puts them there). */
export const pdfExtras = () => { const at = `${window.location.origin}/pdfjs`; return { cMapUrl: `${at}/cmaps/`, cMapPacked: true, standardFontDataUrl: `${at}/standard_fonts/`, wasmUrl: `${at}/wasm/`, iccUrl: `${at}/iccs/` }; };

export const bytesOf = (file) => file.arrayBuffer();
const pdfBlob = (bytes) => new Blob([bytes], { type: "application/pdf" });
export const baseName = (name) => name.replace(/\.[^.]+$/, "");

/** "1-3, 5, 8-" → [0, 1, 2, 4, 7, ... last] (zero-based), within `count` pages. */
export function parsePages(text, count) {
  const out = [];
  for (const part of text.split(/[,،\s]+/).filter(Boolean)) {
    const m = part.match(/^(\d*)\s*-\s*(\d*)$/);
    const [a, b] = m ? [Number(m[1] || 1), Number(m[2] || count)] : [Number(part), Number(part)];
    if (!a || !b) continue;
    for (let p = Math.max(1, Math.min(a, b)); p <= Math.min(count, Math.max(a, b)); p++) out.push(p - 1);
  }
  return out;
}

export async function pageCount(file) {
  const { PDFDocument } = await pdfLib();
  return (await PDFDocument.load(await bytesOf(file), { ignoreEncryption: true })).getPageCount();
}

/** One PDF from several, in order. */
export async function mergePdfs(files) {
  const { PDFDocument } = await pdfLib();
  const out = await PDFDocument.create();
  for (const file of files) {
    const doc = await PDFDocument.load(await bytesOf(file), { ignoreEncryption: true });
    (await out.copyPages(doc, doc.getPageIndices())).forEach((p) => out.addPage(p));
  }
  return pdfBlob(await out.save());
}

/** A new PDF with only `pages` (zero-based, in that order), each turned by `turn` degrees. */
export async function pickPages(file, pages, turn = 0) {
  const { PDFDocument, degrees } = await pdfLib();
  const doc = await PDFDocument.load(await bytesOf(file), { ignoreEncryption: true });
  const out = await PDFDocument.create();
  (await out.copyPages(doc, pages)).forEach((p) => {
    if (turn) p.setRotation(degrees((p.getRotation().angle + turn) % 360));
    out.addPage(p);
  });
  return pdfBlob(await out.save());
}

/** Every page as its own PDF. */
export async function splitAll(file) {
  const n = await pageCount(file);
  const parts = [];
  for (let i = 0; i < n; i++) parts.push(await pickPages(file, [i]));
  return parts;
}

/** Each page drawn as a picture. `scale` 2 is about 150 dpi for A4. */
export async function pdfToCanvases(file, { scale = 2, pages, onPage } = {}) {
  const lib = await pdfjs();
  const task = lib.getDocument({ ...pdfExtras(), data: new Uint8Array(await bytesOf(file)) });
  const doc = await task.promise;
  const list = pages || [...Array(doc.numPages).keys()];
  const out = [];
  for (const i of list) {
    const page = await doc.getPage(i + 1);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement("canvas");
    canvas.width = Math.floor(viewport.width);
    canvas.height = Math.floor(viewport.height);
    const c = canvas.getContext("2d");
    c.fillStyle = "#FFFFFF";
    c.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: c, viewport }).promise;
    out.push(canvas);
    onPage?.(out.length, list.length);
  }
  await task.destroy();
  return out;
}

/** The words of each page, joined into lines and paragraphs by their position. */
export async function pdfText(file) {
  const lib = await pdfjs();
  const task = lib.getDocument({ ...pdfExtras(), data: new Uint8Array(await bytesOf(file)) });
  const doc = await task.promise;
  const pages = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const { items } = await page.getTextContent();
    const rows = [];
    for (const it of items) {
      if (!("str" in it) || !it.str.trim()) continue;
      const [, , , size, x, y] = it.transform;
      const row = rows.find((r) => Math.abs(r.y - y) < Math.max(2, Math.abs(size) * 0.4));
      if (row) row.parts.push([x, it.str]);
      else rows.push({ y, size: Math.abs(size), parts: [[x, it.str]] });
    }
    rows.sort((a, b) => b.y - a.y);
    const lines = rows.map((r) => ({ size: r.size, y: r.y, text: r.parts.sort((a, b) => a[0] - b[0]).map(([, s]) => s).join(" ").replace(/\s+/g, " ").trim() }));
    // Lines far apart start a new paragraph.
    const paragraphs = [];
    lines.forEach((l, k) => {
      const gap = k ? lines[k - 1].y - l.y : 0;
      const last = paragraphs[paragraphs.length - 1];
      if (last && gap < l.size * 1.8 && Math.abs(last.size - l.size) < 1.5) last.text += ` ${l.text}`;
      else paragraphs.push({ ...l });
    });
    pages.push(paragraphs);
  }
  await task.destroy();
  return pages;
}

/** A Word file from the PDF: its text as paragraphs, or each page as a picture. */
export async function pdfToWord(file, { pictures = false } = {}) {
  const { Document, Packer, Paragraph, TextRun, HeadingLevel, ImageRun, PageBreak } = await import("docx");
  const children = [];
  if (pictures) {
    const canvases = await pdfToCanvases(file, { scale: 1.6 });
    for (const [i, canvas] of canvases.entries()) {
      const data = new Uint8Array(await (await new Promise((r) => canvas.toBlob(r, "image/jpeg", 0.85))).arrayBuffer());
      const width = 600;
      children.push(new Paragraph({ children: [new ImageRun({ type: "jpg", data, transformation: { width, height: Math.round((canvas.height / canvas.width) * width) } })] }));
      if (i < canvases.length - 1) children.push(new Paragraph({ children: [new PageBreak()] }));
    }
  } else {
    const pages = await pdfText(file);
    // The body text size is the one most of the words are written in.
    const weight = {};
    for (const p of pages.flat()) weight[Math.round(p.size)] = (weight[Math.round(p.size)] || 0) + p.text.length;
    const normal = Number(Object.entries(weight).sort((a, b) => b[1] - a[1])[0]?.[0]) || 11;
    pages.forEach((paragraphs, i) => {
      for (const p of paragraphs) {
        const heading = p.size > normal * 1.3;
        const rtl = /[\u0600-\u06FF]/.test(p.text);
        children.push(new Paragraph({ bidirectional: rtl, heading: heading ? (p.size > normal * 1.7 ? HeadingLevel.HEADING_1 : HeadingLevel.HEADING_2) : undefined, children: [new TextRun({ text: p.text, rightToLeft: rtl })] }));
      }
      if (i < pages.length - 1) children.push(new Paragraph({ children: [new PageBreak()] }));
    });
    if (!children.length) throw new Error("no-text");
  }
  return Packer.toBlob(new Document({ sections: [{ children }] }));
}

/** A Word file as HTML, for printing to PDF or reading. */
export async function wordToHtml(file) {
  const mammoth = await import("mammoth");
  const { value } = await (mammoth.default || mammoth).convertToHtml({ arrayBuffer: await bytesOf(file) });
  return value;
}

/** Opens the page in a print view: the phone or computer's "Save as PDF" makes the file. */
export function printHtml(html, title) {
  const frame = document.createElement("iframe");
  frame.style.cssText = "position:fixed;width:0;height:0;border:0;left:-9999px";
  document.body.appendChild(frame);
  const doc = frame.contentDocument;
  doc.open();
  doc.write(`<!doctype html><html><head><meta charset="utf-8"><title>${title.replace(/</g, "")}</title><style>
    @page { size: A4; margin: 18mm; }
    body { font: 11pt/1.5 Calibri, "Segoe UI", Tahoma, Arial, sans-serif; color: #111; }
    img { max-width: 100%; height: auto; }
    table { border-collapse: collapse; width: 100%; } td, th { border: 1px solid #999; padding: 4px 6px; vertical-align: top; }
    h1, h2, h3 { line-height: 1.25; }
  </style></head><body dir="auto">${html}</body></html>`);
  doc.close();
  const go = () => {
    frame.contentWindow.focus();
    frame.contentWindow.print();
    setTimeout(() => frame.remove(), 60000);
  };
  if (doc.readyState === "complete") setTimeout(go, 300);
  else frame.onload = go;
}

/** A PDF from pictures: on A4 pages, or each page the size of its picture. */
export async function imagesToPdf(canvases, { a4 = true, margin = 24 } = {}) {
  const { PDFDocument } = await pdfLib();
  const out = await PDFDocument.create();
  for (const canvas of canvases) {
    const bytes = new Uint8Array(await (await new Promise((r) => canvas.toBlob(r, "image/jpeg", 0.88))).arrayBuffer());
    const img = await out.embedJpg(bytes);
    if (!a4) {
      const page = out.addPage([img.width * 0.75, img.height * 0.75]);
      page.drawImage(img, { x: 0, y: 0, width: page.getWidth(), height: page.getHeight() });
      continue;
    }
    const land = img.width > img.height;
    const [W, H] = land ? [841.89, 595.28] : [595.28, 841.89];
    const page = out.addPage([W, H]);
    const k = Math.min((W - margin * 2) / img.width, (H - margin * 2) / img.height);
    page.drawImage(img, { x: (W - img.width * k) / 2, y: (H - img.height * k) / 2, width: img.width * k, height: img.height * k });
  }
  return pdfBlob(await out.save());
}

/** A smaller PDF: each page redrawn as a JPEG picture. Text stops being selectable. */
export async function shrinkPdf(file, quality = 0.6, scale = 1.4) {
  const canvases = await pdfToCanvases(file, { scale });
  const { PDFDocument } = await pdfLib();
  const out = await PDFDocument.create();
  for (const canvas of canvases) {
    const bytes = new Uint8Array(await (await new Promise((r) => canvas.toBlob(r, "image/jpeg", quality))).arrayBuffer());
    const img = await out.embedJpg(bytes);
    const page = out.addPage([canvas.width / scale, canvas.height / scale]);
    page.drawImage(img, { x: 0, y: 0, width: page.getWidth(), height: page.getHeight() });
  }
  return pdfBlob(await out.save());
}

/* ── Pictures ────────────────────────────────────────── */

/** Any picture the browser can open, drawn on a canvas. */
export async function canvasOf(file) {
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = [bitmap.width, bitmap.height];
  canvas.getContext("2d").drawImage(bitmap, 0, 0);
  bitmap.close?.();
  return canvas;
}

const le = (view, at, value, bytes) => (bytes === 2 ? view.setUint16(at, value, true) : view.setUint32(at, value, true));

/** A 24-bit BMP file. */
function bmpOf(canvas) {
  const { width: w, height: h } = canvas;
  const { data } = canvas.getContext("2d").getImageData(0, 0, w, h);
  const row = Math.ceil((w * 3) / 4) * 4;
  const buf = new ArrayBuffer(54 + row * h);
  const v = new DataView(buf);
  v.setUint8(0, 0x42);
  v.setUint8(1, 0x4d);
  le(v, 2, buf.byteLength, 4);
  le(v, 10, 54, 4);
  le(v, 14, 40, 4);
  le(v, 18, w, 4);
  le(v, 22, h, 4);
  le(v, 26, 1, 2);
  le(v, 28, 24, 2);
  le(v, 34, row * h, 4);
  const out = new Uint8Array(buf);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const s = ((h - 1 - y) * w + x) * 4;
      const d = 54 + y * row + x * 3;
      [out[d], out[d + 1], out[d + 2]] = [data[s + 2], data[s + 1], data[s]];
    }
  return new Blob([buf], { type: "image/bmp" });
}

/** An ICO file holding the picture at 16, 32, 48 and 256 pixels (PNG inside). */
async function icoOf(canvas) {
  const sizes = [16, 32, 48, 256];
  const pngs = [];
  for (const s of sizes) {
    const c = document.createElement("canvas");
    c.width = c.height = s;
    const k = Math.min(s / canvas.width, s / canvas.height);
    c.getContext("2d").drawImage(canvas, (s - canvas.width * k) / 2, (s - canvas.height * k) / 2, canvas.width * k, canvas.height * k);
    pngs.push(new Uint8Array(await (await new Promise((r) => c.toBlob(r, "image/png"))).arrayBuffer()));
  }
  const head = new ArrayBuffer(6 + 16 * sizes.length);
  const v = new DataView(head);
  le(v, 2, 1, 2);
  le(v, 4, sizes.length, 2);
  let at = head.byteLength;
  sizes.forEach((s, i) => {
    const o = 6 + i * 16;
    v.setUint8(o, s === 256 ? 0 : s);
    v.setUint8(o + 1, s === 256 ? 0 : s);
    le(v, o + 4, 1, 2);
    le(v, o + 6, 32, 2);
    le(v, o + 8, pngs[i].length, 4);
    le(v, o + 12, at, 4);
    at += pngs[i].length;
  });
  return new Blob([head, ...pngs], { type: "image/x-icon" });
}

export const imageFormats = [
  ["jpg", "JPG", "image/jpeg"],
  ["png", "PNG", "image/png"],
  ["webp", "WebP", "image/webp"],
  ["bmp", "BMP", "image/bmp"],
  ["ico", ["ICO (website icon)", "ICO (أيقونة موقع)"], "image/x-icon"],
  ["pdf", "PDF", "application/pdf"],
];

/** The picture in another format. `quality` is for JPG and WebP. */
export async function convertImage(canvas, format, quality = 0.9) {
  if (format === "bmp") return bmpOf(canvas);
  if (format === "ico") return icoOf(canvas);
  if (format === "pdf") return imagesToPdf([canvas], { a4: false });
  const type = imageFormats.find(([k]) => k === format)[2];
  let source = canvas;
  if (format === "jpg") {
    // JPG has no transparency: put the picture on white.
    source = document.createElement("canvas");
    [source.width, source.height] = [canvas.width, canvas.height];
    const c = source.getContext("2d");
    c.fillStyle = "#FFFFFF";
    c.fillRect(0, 0, source.width, source.height);
    c.drawImage(canvas, 0, 0);
  }
  return new Promise((r) => source.toBlob(r, type, quality));
}

/** A file size people can read. */
export const kb = (bytes) => (bytes > 1048576 ? `${(bytes / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`);
