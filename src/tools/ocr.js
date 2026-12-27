// Reads the words in a picture of a page (OCR), on the visitor's own device. The program and
// the letters of English and Arabic are served from our own site (public/ocr); other
// languages are fetched from the public Tesseract library the first time they are needed.

/** [what we call it, Tesseract's name] */
const codes = { ar: "ara", en: "eng", hi: "hin", ta: "tam", tl: "fil", th: "tha", bn: "ben", ur: "urd", ml: "mal", ne: "nep", si: "sin", te: "tel", fa: "fas", id: "ind", tr: "tur", fr: "fra", es: "spa", de: "deu", ru: "rus", "zh-CN": "chi_sim" };
export const canRead = (code) => code in codes;
const OWN = "/ocr";
const own = new Set(["eng", "ara"]);
let worker = null; // { key, ready }
let tell = null;
const workerFor = (langs) => {
  const key = langs.join("+");
  if (worker?.key === key) return worker.ready;
  worker?.ready.then((w) => w.terminate(), () => {});
  const ready = (async () => {
    const at = `${window.location.origin}${OWN}`;
    const { createWorker } = await import(/* @vite-ignore */ `${at}/tesseract.esm.min.js`).then((m) => m.default || m);
    // Without a place of our own for the letters the program fetches them itself, and keeps them.
    return createWorker(langs, 1, { ...(langs.every((l) => own.has(l)) && { langPath: at }), workerPath: `${at}/worker.min.js`, corePath: `${at}/tesseract-core-simd-lstm.wasm.js`, logger: (m) => { if (m.status === "recognizing text") tell?.(m.progress); } });
  })();
  worker = { key, ready };
  ready.catch(() => { if (worker?.ready === ready) worker = null; });
  return ready;
};
export const stopReading = () => { worker?.ready.then((w) => w.terminate(), () => {}); worker = null; };

/** The languages to look for: the one asked for, and English, which is on most papers here. */
const langsFor = (code) => (code === "both" ? ["eng", "ara"] : [...new Set([codes[code] || "eng", "eng"])]);

/**
 * The picture as the reader likes it: dark words on white. Light words on a dark band are
 * turned round, and the rules of tables and forms are taken out, as they stick to the words.
 */
const plainly = (canvas) => {
  const { width: w, height: h } = canvas;
  const copy = Object.assign(document.createElement("canvas"), { width: w, height: h });
  const c = copy.getContext("2d", { willReadFrequently: true });
  c.drawImage(canvas, 0, 0);
  const picture = c.getImageData(0, 0, w, h);
  const { data } = picture;
  const grey = new Uint8Array(w * h);
  for (let i = 0; i < grey.length; i += 1) grey[i] = (data[i * 4] * 77 + data[i * 4 + 1] * 150 + data[i * 4 + 2] * 29) >> 8;
  const B = 16;
  const [bw, bh] = [Math.ceil(w / B), Math.ceil(h / B)];
  const dark = new Float32Array(bw * bh);
  for (let by = 0; by < bh; by += 1) for (let bx = 0; bx < bw; bx += 1) {
    let [sum, n] = [0, 0];
    for (let y = by * B; y < Math.min(h, (by + 1) * B); y += 3) for (let x = bx * B; x < Math.min(w, (bx + 1) * B); x += 3) { sum += grey[y * w + x] < 128 ? 1 : 0; n += 1; }
    dark[by * bw + bx] = sum / n;
  }
  // A band is dark over a good length; thick letters are not.
  const turned = new Uint8Array(bw * bh);
  for (let y = 0; y < bh; y += 1) for (let x = 0; x < bw; x += 1) {
    let [sum, n] = [0, 0];
    for (let i = Math.max(0, x - 6); i <= Math.min(bw - 1, x + 6); i += 1) { sum += dark[y * bw + i]; n += 1; }
    turned[y * bw + x] = sum / n > 0.45 && dark[y * bw + x] > 0.3 ? 1 : 0;
  }
  // Words leave holes in a band.
  for (let y = 0; y < bh; y += 1) for (let x = 0, last = -9; x < bw; x += 1) if (turned[y * bw + x]) { if (x - last > 1 && x - last < 7) turned.fill(1, y * bw + last, y * bw + x); last = x; }
  for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) if (turned[((y / B) | 0) * bw + ((x / B) | 0)]) grey[y * w + x] = 255 - grey[y * w + x];
  const ink = (i) => grey[i] < 150;
  const gone = [];
  const rules = (outer, inner, step, across, least) => {
    for (let a = 0; a < outer; a += 1) for (let b = 0, from = -1; b <= inner; b += 1) {
      const on = b < inner && ink(a * across + b * step);
      if (on && from < 0) from = b;
      if (!on && from >= 0) {
        if (b - from > least) {
          // Thin in the other direction, or it is a picture or a block of colour.
          let thin = 0;
          for (const k of [0.2, 0.5, 0.8]) { const mid = (from + Math.floor((b - from) * k)) * step; let t = 1; while (t < 9 && a - t >= 0 && ink((a - t) * across + mid)) t += 1; let u = 1; while (u < 9 && a + u < outer && ink((a + u) * across + mid)) u += 1; if (t + u - 1 < 9) thin += 1; }
          if (thin > 1) gone.push([a, from, b, step, across]);
        }
        from = -1;
      }
    }
  };
  rules(h, w, 1, w, Math.max(w * 0.05, 90));
  rules(w, h, w, 1, 90);
  for (const [a, from, to, step, across] of gone) for (let b = from; b < to; b += 1) grey[a * across + b * step] = 255;
  for (let i = 0; i < grey.length; i += 1) data[i * 4] = data[i * 4 + 1] = data[i * 4 + 2] = grey[i];
  c.putImageData(picture, 0, 0);
  return copy;
};

/**
 * The lines of words in a picture: [{ text, x, y, w, h, size, sure }], in the picture's pixels.
 * Words with a wide gap between them, as in a table, are lines of their own.
 */
export async function readPicture(canvas, code, onProgress) {
  tell = onProgress;
  const w = await workerFor(langsFor(code));
  const { data } = await w.recognize(plainly(canvas), {}, { blocks: true, text: false });
  const found = [];
  for (const line of (data.blocks || []).flatMap((b) => b.paragraphs.flatMap((p) => p.lines))) {
    const words = line.words.filter((q) => q.text.trim() && q.confidence > 30);
    if (!words.length) continue;
    const high = line.rowAttributes?.rowHeight || line.rowAttributes?.row_height || line.bbox.y1 - line.bbox.y0;
    const rtl = /[\u0590-\u08FF]/.test(words.map((q) => q.text).join("")) && words.filter((q) => /[\u0590-\u08FF]/.test(q.text)).length * 2 >= words.length;
    const order = [...words].sort((a, b) => a.bbox.x0 - b.bbox.x0);
    const groups = [[order[0]]];
    for (const q of order.slice(1)) { const last = groups.at(-1).at(-1); if (q.bbox.x0 - last.bbox.x1 > high * 1.5) groups.push([q]); else groups.at(-1).push(q); }
    for (const group of groups) {
      // The program gives words in reading order, which the group keeps.
      const read = words.filter((q) => group.includes(q));
      const [x0, y0, x1, y1] = [Math.min(...group.map((q) => q.bbox.x0)), Math.min(...group.map((q) => q.bbox.y0)), Math.max(...group.map((q) => q.bbox.x1)), Math.max(...group.map((q) => q.bbox.y1))];
      const text = read.map((q) => q.text).join(" ").replace(/[\u200E\u200F\u202A-\u202E]/g, "").trim();
      if (!/[\p{L}\p{N}]/u.test(text)) continue;
      const size = Math.min(high, (y1 - y0) * 1.5);
      found.push({ text, rtl, x: x0, y: y0, w: x1 - x0, h: y1 - y0, size, sure: read.reduce((s, q) => s + q.confidence, 0) / read.length, bold: false, italic: false });
    }
  }
  return found;
}
