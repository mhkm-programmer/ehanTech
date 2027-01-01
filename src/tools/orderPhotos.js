// The pictures that go with an order: the design preview and the customer's own
// photos, as files ready to share, attach or upload.
//
// WhatsApp and email links carry text only. So the pictures are stored in the company's
// Firebase project and the message carries their link: they arrive with the order, from
// any device. Firestore is used when it is set up (README, "Order photos"); the page asks
// once whether it is. VITE_ORDER_UPLOADS=on uses Firebase Storage instead, "off" neither.
// Without a store the customer shares the order and its pictures into the chat together.

import { toBlob } from "./ui";

const env = import.meta.env || {};
const mode = env.VITE_ORDER_UPLOADS || "free";
const free = mode === "free" && !!env.VITE_PROJECTID && !!env.VITE_APIKEY;
const stored = mode === "on" && !!env.VITE_STORAGEBUCKET;

let asked;
/** True when the message can carry a link to the pictures. Asks the store once per visit. */
export const uploadsReady = () => {
  // A ready store answers that this picture is missing; one that was never set up says so or refuses.
  asked ||= !free ? Promise.resolve(stored) : fetch(`${store()}/none/pictures/0?key=${env.VITE_APIKEY}`, { signal: AbortSignal.timeout?.(8000) })
    .then(async (answer) => answer.status === 404 && /^Document /.test((await answer.json()).error?.message || ""), () => false);
  return asked;
};

export const orderNumber = () => {
  const d = new Date();
  const two = (n) => String(n).padStart(2, "0");
  return `ET-${String(d.getFullYear()).slice(2)}${two(d.getMonth() + 1)}${two(d.getDate())}-${Math.floor(100 + Math.random() * 900)}`;
};

/** True when some of the picture is see-through, as in most logos. */
const seeThrough = (canvas) => {
  const small = document.createElement("canvas");
  small.width = small.height = 32;
  const c = small.getContext("2d");
  c.drawImage(canvas, 0, 0, 32, 32);
  return c.getImageData(0, 0, 32, 32).data.some((v, i) => i % 4 === 3 && v < 250);
};

/** A copy of a canvas that later drawing does not change. */
export const copyCanvas = (canvas) => {
  const copy = document.createElement("canvas");
  copy.width = canvas.width;
  copy.height = canvas.height;
  copy.getContext("2d").drawImage(canvas, 0, 0);
  return copy;
};

/** [{ canvas, name }] as files. Logos keep their clear background. */
export const toFiles = (pictures) =>
  Promise.all(
    pictures.map(async ({ canvas, name }) => {
      const png = seeThrough(canvas);
      const blob = await toBlob(canvas, png ? "image/png" : "image/jpeg", 0.88);
      return new File([blob], `${name}.${png ? "png" : "jpg"}`, { type: blob.type });
    }),
  );

export const canShare = (files) => !!files?.length && !!navigator.canShare?.({ files });

const store = () => `https://firestore.googleapis.com/v1/projects/${env.VITE_PROJECTID}/databases/(default)/documents/orders`;
const MOST = 900 * 1024; // a Firestore document holds 1 MB

/** The file itself when small enough, or a smaller JPEG of it. */
async function shrink(file) {
  if (file.size <= MOST) return file;
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  let blob = file;
  for (let side = 2000; blob.size > MOST; side *= 0.75) {
    const scale = Math.min(1, side / Math.max(bitmap.width, bitmap.height));
    [canvas.width, canvas.height] = [Math.round(bitmap.width * scale), Math.round(bitmap.height * scale)];
    const c = canvas.getContext("2d");
    c.fillStyle = "#fff";
    c.fillRect(0, 0, canvas.width, canvas.height);
    c.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    blob = await toBlob(canvas, "image/jpeg", 0.82);
  }
  bitmap.close();
  return new File([blob], file.name.replace(/\.\w+$/, ".jpg"), { type: "image/jpeg" });
}

const base64 = (file) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(reader.result.split(",")[1]);
  reader.onerror = reject;
  reader.readAsDataURL(file);
});

/** Stores the files in Firestore and gives back the one page that shows them all. */
async function uploadFree(number, files) {
  const order = `${number}-${crypto.randomUUID()}`;
  const send = async (whole, i) => {
    const file = await shrink(whole);
    const answer = await fetch(`${store()}/${order}/pictures?documentId=${i}&key=${env.VITE_APIKEY}&mask.fieldPaths=name`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout?.(60000),
      body: JSON.stringify({ fields: {
        name: { stringValue: file.name },
        type: { stringValue: file.type },
        picture: { bytesValue: await base64(file) },
        at: { timestampValue: new Date().toISOString() },
      } }),
    });
    if (!answer.ok) throw new Error(`upload ${answer.status}`);
  };
  // A few at a time: a Memory Book has many pages, and a phone line is narrow.
  const waiting = files.map((file, i) => [file, i]);
  await Promise.all(Array.from({ length: 4 }, async () => { while (waiting.length) await send(...waiting.shift()); }));
  return [`${window.location.origin}/order-pictures?o=${order}&n=${files.length}`];
}

/** One stored picture as { name, src }, or null when it is not there. */
export async function storedPicture(order, i) {
  const answer = await fetch(`${store()}/${encodeURIComponent(order)}/pictures/${i}?key=${env.VITE_APIKEY}`);
  if (!answer.ok) return null;
  const { name, type, picture } = (await answer.json()).fields;
  const kind = /^image\/(png|jpeg)$/.test(type.stringValue) ? type.stringValue : "image/jpeg";
  return { name: name.stringValue, src: `data:${kind};base64,${picture.bytesValue}` };
}

/** Stores the files and gives back the links for the message. Throws when any of them fails. */
export async function uploadFiles(number, files) {
  if (free) return uploadFree(number, files);
  const [{ getApps, initializeApp }, { getDownloadURL, getStorage, ref, uploadBytes }] = await Promise.all([import("firebase/app"), import("firebase/storage")]);
  const app = getApps()[0] || initializeApp({ apiKey: env.VITE_APIKEY, projectId: env.VITE_PROJECTID, appId: env.VITE_APPID, storageBucket: env.VITE_STORAGEBUCKET });
  const storage = getStorage(app);
  storage.maxUploadRetryTime = 20000;
  const folder = `orders/${number}-${crypto.randomUUID()}`;
  return Promise.all(
    files.map(async (file) => {
      const place = ref(storage, `${folder}/${file.name}`);
      await uploadBytes(place, file, { contentType: file.type });
      return getDownloadURL(place);
    }),
  );
}
