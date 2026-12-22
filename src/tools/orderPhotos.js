// The pictures that go with an order: the design preview and the customer's own
// photos, as files ready to share, attach or upload.
//
// WhatsApp and email links carry text only. With VITE_ORDER_UPLOADS=on (see README,
// "Order photos") the pictures are stored in the company's Firebase Storage and the
// message carries their links, so they arrive with the order from any device.
// Without it the order goes first and the pictures are shared right after it.

import { toBlob } from "./ui";

export const uploadsOn = import.meta.env.VITE_ORDER_UPLOADS === "on" && !!import.meta.env.VITE_STORAGEBUCKET;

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

/** Stores the files and gives back a link to each. Throws when any of them fails. */
export async function uploadFiles(number, files) {
  const env = import.meta.env;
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
