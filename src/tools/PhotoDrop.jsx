import { Suspense, lazy, useState } from "react";
import { FaCamera, FaCloudUploadAlt, FaPen, FaTimes } from "react-icons/fa";
import { photoError, photoToCanvas } from "./ui";
import { t } from "../i18n";

const PhotoEditor = lazy(() => import("./PhotoEditor"));

// Pictures added to an order: dropped on the box, chosen, or taken with the
// phone camera. Each can be edited or taken away. `photos` is a list of canvases.

const PhotoDrop = ({ photos, onChange, label, hint, max = 6 }) => {
  const [over, setOver] = useState(false);
  const [problem, setProblem] = useState(false);
  const [editing, setEditing] = useState(null); // index
  const add = async (files) => {
    const pictures = [...files].filter((f) => f.type.startsWith("image/")).slice(0, Math.max(0, max - photos.length));
    if (!pictures.length) return;
    try {
      const canvases = await Promise.all(pictures.map((f) => photoToCanvas(f, 1600)));
      setProblem(false);
      onChange([...photos, ...canvases]);
      // One new picture opens straight in the editor.
      setEditing(canvases.length === 1 ? photos.length : null);
    } catch {
      setProblem(true);
    }
  };
  const pick = (e) => {
    const files = [...e.target.files];
    e.target.value = ""; // so the same photo can be chosen again
    add(files);
  };
  const full = photos.length >= max;
  const ring = "focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-maroon";

  return (
    <div className="flex flex-col gap-3">
      <div>
        <p className="text-sm font-medium text-gray-700">{t(label)}</p>
        {hint && <p className="text-sm text-gray-500">{t(hint)}</p>}
      </div>
      {!full && (
        <div
          onDragOver={(e) => { e.preventDefault(); setOver(true); }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => { e.preventDefault(); setOver(false); add(e.dataTransfer.files); }}
          className={`rounded-lg border-2 border-dashed p-4 flex flex-col sm:flex-row items-center justify-center gap-3 text-center transition-colors ${over ? "border-maroon bg-maroon/5" : "border-gray-300 bg-white"}`}
        >
          <FaCloudUploadAlt size={26} className="text-maroon shrink-0" aria-hidden="true" />
          <span className="text-sm text-gray-600 hidden sm:inline">{t(["Drop photos here, or", "اسحب الصور هنا، أو"])}</span>
          <div className="flex flex-wrap justify-center gap-2">
            <label className={`inline-flex items-center gap-2 min-h-[44px] px-4 rounded-md border border-gray-300 bg-white font-semibold text-ink cursor-pointer hover:border-maroon hover:text-maroon ${ring}`}>
              <FaCloudUploadAlt size={14} aria-hidden="true" /> {t(["Choose photos", "اختر الصور"])}
              <input type="file" accept="image/*" multiple className="sr-only" onChange={pick} />
            </label>
            <label className={`sm:hidden inline-flex items-center gap-2 min-h-[44px] px-4 rounded-md border border-gray-300 bg-white font-semibold text-ink cursor-pointer hover:border-maroon hover:text-maroon ${ring}`}>
              <FaCamera size={14} aria-hidden="true" /> {t(["Take a photo", "التقط صورة"])}
              <input type="file" accept="image/*" capture="environment" className="sr-only" onChange={pick} />
            </label>
          </div>
        </div>
      )}
      {problem && <p role="alert" className="text-red-700">{t(photoError)}</p>}
      {photos.length > 0 && (
        <ul className="grid grid-cols-3 sm:grid-cols-4 gap-2">
          {photos.map((c, i) => (
            <li key={i} className="relative aspect-square rounded-md overflow-hidden ring-1 ring-black/10 bg-gray-100">
              <img src={c.toDataURL("image/jpeg", 0.6)} alt={t([`Photo ${i + 1}`, `صورة ${i + 1}`])} className="w-full h-full object-cover" />
              <div className="absolute inset-x-0 bottom-0 flex justify-between p-1 bg-gradient-to-t from-black/60 to-transparent">
                <button type="button" aria-label={t(["Edit", "تعديل"])} onClick={() => setEditing(i)} className="w-9 h-9 rounded-full bg-white/90 text-gray-800 flex items-center justify-center"><FaPen size={11} aria-hidden="true" /></button>
                <button type="button" aria-label={t(["Remove", "إزالة"])} onClick={() => onChange(photos.filter((_, n) => n !== i))} className="w-9 h-9 rounded-full bg-white/90 text-gray-800 flex items-center justify-center"><FaTimes size={12} aria-hidden="true" /></button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {editing !== null && photos[editing] && (
        <Suspense fallback={null}>
          <PhotoEditor
            image={photos[editing]}
            onCancel={() => setEditing(null)}
            onDone={(c) => { onChange(photos.map((p, n) => (n === editing ? c : p))); setEditing(null); }}
          />
        </Suspense>
      )}
    </div>
  );
};

export default PhotoDrop;
