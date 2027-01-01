// Keeps designs in this browser (IndexedDB), pictures and all, so that they are still there on
// another page or another day. Nothing is sent anywhere. Every function here may fail quietly:
// a private window simply forgets.

const DB = "ehan-designs";
const open = () => new Promise((resolve, reject) => {
  const ask = indexedDB.open(DB, 1);
  ask.onupgradeneeded = () => ask.result.createObjectStore("shelf");
  ask.onsuccess = () => resolve(ask.result);
  ask.onerror = () => reject(ask.error);
});
const run = async (mode, work) => {
  const db = await open();
  try {
    return await new Promise((resolve, reject) => {
      const deal = db.transaction("shelf", mode), ask = work(deal.objectStore("shelf"));
      deal.oncomplete = () => resolve(ask.result);
      deal.onerror = deal.onabort = () => reject(deal.error);
    });
  } finally { db.close(); }
};

const blobs = new WeakMap(); // each picture is packed once
const isPicture = (v) => v instanceof HTMLCanvasElement || v instanceof HTMLImageElement;
const packPicture = async (picture) => {
  if (!blobs.has(picture)) {
    let canvas = picture;
    if (!(picture instanceof HTMLCanvasElement)) {
      canvas = Object.assign(document.createElement("canvas"), { width: picture.naturalWidth, height: picture.naturalHeight });
      canvas.getContext("2d").drawImage(picture, 0, 0);
    }
    blobs.set(picture, await new Promise((resolve) => canvas.toBlob(resolve, "image/webp", 0.92)));
  }
  return { ehanPicture: blobs.get(picture) };
};
const unpackPicture = async (blob) => {
  const image = await createImageBitmap(blob);
  const canvas = Object.assign(document.createElement("canvas"), { width: image.width, height: image.height });
  canvas.getContext("2d").drawImage(image, 0, 0);
  blobs.set(canvas, blob);
  return canvas;
};
/** Copies a value with `swap` done to what it finds first. Things used twice stay one thing. */
const copy = async (value, swap, seen = new Map()) => {
  if (typeof value === "function") return undefined;
  if (!value || typeof value !== "object" || value instanceof Blob) return value;
  if (seen.has(value)) return seen.get(value);
  const swapped = swap(value);
  if (swapped) { const made = await swapped; seen.set(value, made); return made; }
  const made = Array.isArray(value) ? [] : {};
  seen.set(value, made);
  for (const key of Object.keys(value)) made[key] = await copy(value[key], swap, seen);
  return made;
};

const waiting = new Map(), busy = new Set();
/** Keeps a value under a name. When it changes faster than it can be written, only the last one is. */
export const keepShelf = async (name, value) => {
  waiting.set(name, value);
  if (busy.has(name)) return;
  busy.add(name);
  try {
    while (waiting.has(name)) {
      const next = waiting.get(name);
      waiting.delete(name);
      const packed = await copy(next, (v) => isPicture(v) && packPicture(v));
      await run("readwrite", (shelf) => shelf.put(packed, name));
    }
  } catch { /* no room, or a private window */ } finally { busy.delete(name); }
};
/** What was kept under a name, or null. */
export const openShelf = async (name) => {
  try {
    const kept = waiting.get(name) || (await run("readonly", (shelf) => shelf.get(name)));
    return kept ? await copy(kept, (v) => v.ehanPicture instanceof Blob && unpackPicture(v.ehanPicture)) : null;
  } catch { return null; }
};
/** A small picture of a canvas, as an address for an <img>. */
export const smallPicture = (canvas, long = 220) => {
  if (!canvas?.width) return "";
  const k = Math.min(1, long / Math.max(canvas.width, canvas.height));
  const small = Object.assign(document.createElement("canvas"), { width: Math.max(1, Math.round(canvas.width * k)), height: Math.max(1, Math.round(canvas.height * k)) });
  const c = small.getContext("2d");
  c.fillStyle = "#fff";
  c.fillRect(0, 0, small.width, small.height);
  c.drawImage(canvas, 0, 0, small.width, small.height);
  return small.toDataURL("image/jpeg", 0.75);
};
