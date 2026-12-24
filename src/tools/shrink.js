// Makes picture files smaller, in pixels or in kilobytes, and sets their print size.

/** The picture drawn at another size, on white when `white` is set. */
export const onPage = (picture, w, h, white) => {
  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = [Math.max(Math.round(w), 1), Math.max(Math.round(h), 1)];
  const c = canvas.getContext("2d");
  if (white) {
    c.fillStyle = "#FFFFFF";
    c.fillRect(0, 0, canvas.width, canvas.height);
  }
  c.imageSmoothingQuality = "high";
  c.drawImage(picture, 0, 0, canvas.width, canvas.height);
  return canvas;
};
const blobOf = (canvas, type, quality) => new Promise((resolve) => canvas.toBlob(resolve, type, quality));

/** Makes a picture smaller: first by quality, then by size, until it is under the limit. */
export async function shrink(picture, { type, side, limit }) {
  let scale = side ? Math.min(1, side / Math.max(picture.width, picture.height)) : 1;
  for (let turn = 0; ; turn++) {
    const canvas = onPage(picture, picture.width * scale, picture.height * scale, type === "image/jpeg");
    let best = await blobOf(canvas, type, 0.9);
    if (!limit || best.size <= limit) return { blob: best, size: [canvas.width, canvas.height] };
    if (type !== "image/png") {
      let [low, high] = [0.35, 0.9];
      for (let i = 0; i < 5; i++) {
        const middle = (low + high) / 2;
        const tried = await blobOf(canvas, type, middle);
        if (tried.size <= limit) { best = tried; low = middle; } else high = middle;
      }
      if (best.size <= limit) return { blob: best, size: [canvas.width, canvas.height] };
    }
    if (turn > 14 || Math.min(canvas.width, canvas.height) < 60) return { blob: best, size: [canvas.width, canvas.height], over: true };
    scale *= 0.8;
  }
}

/* ── Dots per inch, written into the file ────────────── */

const crc = (bytes) => {
  let c = ~0;
  for (const b of bytes) {
    c ^= b;
    for (let i = 0; i < 8; i++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1;
  }
  return ~c >>> 0;
};

/** The same JPG or PNG with its dots per inch set, so it prints at the right size. */
export async function withDpi(blob, dpi) {
  if (!dpi) return blob;
  const bytes = new Uint8Array(await blob.arrayBuffer());
  if (blob.type === "image/jpeg" && bytes[2] === 0xff && bytes[3] === 0xe0) {
    bytes[13] = 1;
    bytes[14] = bytes[16] = dpi >> 8;
    bytes[15] = bytes[17] = dpi & 255;
    return new Blob([bytes], { type: blob.type });
  }
  if (blob.type === "image/png") {
    const chunk = new Uint8Array(21);
    const v = new DataView(chunk.buffer);
    v.setUint32(0, 9);
    chunk.set([112, 72, 89, 115], 4); // pHYs
    v.setUint32(8, Math.round(dpi / 0.0254));
    v.setUint32(12, Math.round(dpi / 0.0254));
    chunk[16] = 1;
    v.setUint32(17, crc(chunk.subarray(4, 17)));
    return new Blob([bytes.subarray(0, 33), chunk, bytes.subarray(33)], { type: blob.type });
  }
  return blob;
}

/** A JPG made heavier, for forms that ask for at least so many KB: a note of blanks is added inside. */
export async function heavier(blob, least) {
  let short = least - blob.size;
  if (short <= 0 || blob.type !== "image/jpeg") return blob;
  const notes = [];
  while (short > 0) {
    const size = Math.min(Math.max(short, 4), 65000);
    const note = new Uint8Array(size).fill(32);
    note.set([0xff, 0xfe, (size - 2) >> 8, (size - 2) & 255]);
    notes.push(note);
    short -= size;
  }
  const bytes = new Uint8Array(await blob.arrayBuffer());
  const head = 4 + ((bytes[4] << 8) | bytes[5]); // the end of the file's first part
  return new Blob([bytes.subarray(0, head), ...notes, bytes.subarray(head)], { type: blob.type });
}

/** What a picture file says about itself: { type, dpi, camera, taken, place }. */
export async function aboutFile(file) {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const v = new DataView(bytes.buffer);
  const out = { type: file.type.replace("image/", "").toUpperCase(), dpi: null, camera: "", taken: "", place: false };
  if (bytes[0] === 0x89) {
    for (let at = 8; at + 12 < bytes.length; at += 12 + v.getUint32(at)) {
      const name = String.fromCharCode(...bytes.subarray(at + 4, at + 8));
      if (name === "pHYs" && bytes[at + 16] === 1) out.dpi = Math.round(v.getUint32(at + 8) * 0.0254);
      if (name === "IDAT") break;
    }
    return out;
  }
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) return out;
  try {
    for (let at = 2; at + 4 < bytes.length && bytes[at] === 0xff && bytes[at + 1] !== 0xda; at += 2 + v.getUint16(at + 2)) {
      if (bytes[at + 1] === 0xe0 && bytes[at + 11] === 1) out.dpi = v.getUint16(at + 12);
      if (bytes[at + 1] !== 0xe1 || v.getUint32(at + 4) !== 0x45786966) continue;
      const base = at + 10;
      const little = v.getUint16(base) === 0x4949;
      const [short, long] = [(p) => v.getUint16(p, little), (p) => v.getUint32(p, little)];
      const words = (p, n) => String.fromCharCode(...bytes.subarray(p, p + n)).replace(/\0.*$/, "").trim();
      const list = base + long(base + 4);
      for (let i = 0; i < short(list); i++) {
        const p = list + 2 + i * 12;
        const [tag, count] = [short(p), long(p + 4)];
        const text = () => words(count > 4 ? base + long(p + 8) : p + 8, count);
        if (tag === 0x010f || tag === 0x0110) out.camera = `${out.camera} ${text()}`.trim();
        if (tag === 0x0132) out.taken = text();
        if (tag === 0x8825) out.place = true;
      }
    }
  } catch {
    // A damaged note: what was read so far is still right.
  }
  return out;
}
