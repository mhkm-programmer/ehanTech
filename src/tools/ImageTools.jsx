import { useEffect, useState } from "react";
import { FaArrowDown, FaArrowUp, FaDownload, FaFilePdf, FaImages, FaTrash } from "react-icons/fa";
import { makePdf } from "./paper";
import { classes } from "./controls";
import { FileButton, NumberField, SelectField, download, photoError, photoToCanvas, plainButton, primaryButton } from "./ui";
import { t } from "../i18n";

const formats = [["image/jpeg", ["JPG, the smallest for photos", "JPG، الأصغر للصور"]], ["image/png", ["PNG, keeps transparent parts", "PNG، يحافظ على الشفافية"]], ["image/webp", ["WebP, for websites", "WebP للمواقع"]]];
const ending = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const pageSizes = [["a4", ["A4, upright or on its side", "A4 عمودي أو أفقي"]], ["fit", ["The same shape as each picture", "بنفس أبعاد كل صورة"]]];
const KB = ["KB", "ك.ب"];
const weigh = (bytes) => (bytes < 1024 * 1000 ? `${Math.max(Math.round(bytes / 1024), 1)} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`);

const onPage = (picture, w, h, white) => {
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
async function shrink(picture, { type, side, limit }) {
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

/** Resizes, converts and compresses pictures, or puts them into one PDF. */
const ImageTools = () => {
  const [items, setItems] = useState([]); // { id, name, picture, before, url, result }
  const [type, setType] = useState("image/jpeg");
  const [side, setSide] = useState("");
  const [limit, setLimit] = useState("");
  const [page, setPage] = useState("a4");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState(null);

  const add = async (files) => {
    setProblem(null);
    for (const file of files) {
      try {
        const picture = await photoToCanvas(file, 4000);
        const url = onPage(picture, 120, (120 * picture.height) / picture.width).toDataURL();
        setItems((all) => [...all, { id: `${Date.now()}-${Math.random()}`, name: file.name.replace(/\.[^.]+$/, ""), picture, before: file.size, url, result: null }]);
      } catch {
        setProblem(photoError);
      }
    }
  };
  // What was made no longer fits the settings once they change.
  useEffect(() => setItems((all) => all.map((item) => ({ ...item, result: null }))), [type, side, limit]);

  const convert = async () => {
    setBusy(true);
    const wanted = { type, side: parseFloat(side) || 0, limit: (parseFloat(limit) || 0) * 1024 };
    for (const { id, picture } of items) {
      const result = await shrink(picture, wanted);
      setItems((all) => all.map((item) => (item.id === id ? { ...item, result } : item)));
    }
    setBusy(false);
  };
  const toPdf = async () => {
    setBusy(true);
    setProblem(null);
    try {
      const pages = items.map(({ picture }) => {
        const wide = picture.width > picture.height;
        const small = Math.min(1, 2400 / Math.max(picture.width, picture.height));
        if (page === "fit") {
          const k = 210 / Math.min(picture.width, picture.height);
          return { canvas: onPage(picture, picture.width * small, picture.height * small, true), size: [picture.width * k, picture.height * k] };
        }
        const size = wide ? [297, 210] : [210, 297];
        const canvas = document.createElement("canvas");
        [canvas.width, canvas.height] = size.map((n) => Math.round(n * 7.87));
        const c = canvas.getContext("2d");
        c.fillStyle = "#FFFFFF";
        c.fillRect(0, 0, canvas.width, canvas.height);
        const [pad, k] = [63, Math.min((canvas.width - 126) / picture.width, (canvas.height - 126) / picture.height)];
        c.imageSmoothingQuality = "high";
        c.drawImage(picture, pad + (canvas.width - pad * 2 - picture.width * k) / 2, pad + (canvas.height - pad * 2 - picture.height * k) / 2, picture.width * k, picture.height * k);
        return { canvas, size };
      });
      download(await makePdf(pages, items[0].name), `${items[0].name}.pdf`);
    } catch {
      setProblem(["The PDF could not be made. Try fewer pictures at a time.", "تعذر إنشاء ملف PDF. جرّب عدداً أقل من الصور."]);
    }
    setBusy(false);
  };
  const move = (i, by) => setItems((all) => {
    const next = [...all];
    [next[i], next[i + by]] = [next[i + by], next[i]];
    return next;
  });
  const save = ({ name, result }) => download(result.blob, `${name}.${ending[result.blob.type] || "png"}`);
  const made = items.filter((item) => item.result);

  return (
    <div className="grid lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-7 min-w-0">
        <FileButton multiple onFile={add} className={`${primaryButton} w-full sm:w-auto`}><FaImages size={16} aria-hidden="true" /> {t(["Choose pictures", "اختر الصور"])}</FileButton>
        {problem && <p role="alert" className="mt-4 text-red-700">{t(problem)}</p>}
        {items.length === 0 && <p className="mt-6 text-lg text-gray-700">{t(["Choose one or more pictures. They stay on your device.", "اختر صورة أو أكثر. تبقى الصور على جهازك."])}</p>}
        <ul className="mt-6 border-b border-gray-200">
          {items.map((item, i) => (
            <li key={item.id} className="border-t border-gray-200 py-4 flex flex-wrap items-center gap-4">
              <img src={item.url} alt="" className="w-16 h-16 object-contain bg-limestone rounded-sm" />
              <div className="min-w-0 flex-1 basis-40">
                <p dir="auto" className="font-medium text-ink truncate">{item.name}</p>
                <p className="text-sm text-gray-600">
                  <bdi dir="ltr">{item.picture.width} x {item.picture.height}, {weigh(item.before)}</bdi>
                  {item.result && <> {t(["now", "أصبحت"])} <bdi dir="ltr" className="font-semibold text-maroon">{item.result.size.join(" x ")}, {weigh(item.result.blob.size)}</bdi></>}
                </p>
                {item.result?.over && <p className="text-sm text-red-700">{t(["It could not be made that small.", "تعذر تصغيرها إلى هذا الحد."])}</p>}
              </div>
              <div className="flex">
                {item.result && <button type="button" aria-label={`${t(["Save", "حفظ"])} ${item.name}`} onClick={() => save(item)} className={classes.iconButton}><FaDownload size={15} aria-hidden="true" /></button>}
                <button type="button" disabled={!i} aria-label={t(["Move up", "تحريك للأعلى"])} onClick={() => move(i, -1)} className={classes.iconButton}><FaArrowUp size={13} aria-hidden="true" /></button>
                <button type="button" disabled={i === items.length - 1} aria-label={t(["Move down", "تحريك للأسفل"])} onClick={() => move(i, 1)} className={classes.iconButton}><FaArrowDown size={13} aria-hidden="true" /></button>
                <button type="button" aria-label={t(["Remove", "إزالة"])} onClick={() => setItems((all) => all.filter(({ id }) => id !== item.id))} className={classes.iconButton}><FaTrash size={13} aria-hidden="true" /></button>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <div className="lg:col-span-5 flex flex-col gap-8">
        <div className="bg-limestone rounded-md p-5 sm:p-7 flex flex-col gap-4">
          <h3 className="text-xl font-semibold text-ink">{t(["Make them smaller or change the type", "تصغير الصور أو تغيير نوعها"])}</h3>
          <SelectField label={["Save as", "الحفظ بصيغة"]} value={type} options={formats} onChange={setType} />
          <div className="grid sm:grid-cols-2 gap-4">
            <NumberField label={["Longest side at most", "أقصى طول للضلع"]} unit={["px", "بكسل"]} value={side} onChange={setSide} />
            <NumberField label={["File size at most", "أقصى حجم للملف"]} unit={KB} value={limit} onChange={setLimit} />
          </div>
          <p className="text-sm text-gray-600">{t(["Leave a box empty for no limit. Online forms often ask for less than 200 KB.", "اترك الخانة فارغة بدون حد. كثير من النماذج الإلكترونية تطلب أقل من 200 ك.ب."])}</p>
          <div className="flex flex-wrap gap-3">
            <button type="button" disabled={!items.length || busy} onClick={convert} className={primaryButton}>{busy ? t(["Working...", "جارٍ العمل..."]) : t(["Convert", "تحويل"])}</button>
            {made.length > 0 && <button type="button" onClick={() => made.forEach(save)} className={plainButton}><FaDownload size={14} aria-hidden="true" /> {t(["Save all", "حفظ الكل"])}</button>}
          </div>
        </div>
        <div className="bg-limestone rounded-md p-5 sm:p-7 flex flex-col gap-4">
          <h3 className="text-xl font-semibold text-ink">{t(["Put them in one PDF", "جمعها في ملف PDF واحد"])}</h3>
          <SelectField label={["Pages", "الصفحات"]} value={page} options={pageSizes} onChange={setPage} />
          <button type="button" disabled={!items.length || busy} onClick={toPdf} className={`${primaryButton} self-start`}><FaFilePdf size={15} aria-hidden="true" /> {t(["Make the PDF", "إنشاء ملف PDF"])}</button>
        </div>
      </div>
    </div>
  );
};

export default ImageTools;
