import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { FaCamera, FaDownload, FaMagic, FaUndo } from "react-icons/fa";
import { repair, repairDefaults } from "./restore";
import { Slider, Tick } from "./controls";
import { FileButton, ShareButton, download, photoError, photoToCanvas, plainButton, primaryButton, toBlob } from "./ui";
import { t } from "../i18n";

const parts = [
  ["dust", ["Dust and scratches", "الغبار والخدوش"]],
  ["colour", ["Bring back colour", "استعادة الألوان"]],
  ["contrast", ["Contrast", "التباين"]],
  ["smooth", ["Smooth the grain", "تنعيم الحبيبات"]],
  ["sharpen", ["Sharpen", "زيادة الحدة"]],
];

const PhotoRestore = () => {
  const [photo, setPhoto] = useState(null);
  const [settings, setSettings] = useState(repairDefaults);
  const [result, setResult] = useState(null);
  const [split, setSplit] = useState(50);
  const [blob, setBlob] = useState(null);
  const [problem, setProblem] = useState(false);
  const before = useRef(null);
  const after = useRef(null);

  const open = async (file) => {
    try {
      setPhoto(await photoToCanvas(file, 1800));
      setSettings(repairDefaults);
      setProblem(false);
    } catch {
      setProblem(true);
    }
  };

  // The view uses a smaller copy so the sliders stay quick on phones;
  // the saved photo is repaired at full size once the sliders rest.
  const small = useMemo(() => {
    if (!photo) return null;
    const k = Math.min(1, 900 / Math.max(photo.width, photo.height));
    if (k === 1) return photo;
    const c = document.createElement("canvas");
    c.width = Math.round(photo.width * k);
    c.height = Math.round(photo.height * k);
    c.getContext("2d").drawImage(photo, 0, 0, c.width, c.height);
    return c;
  }, [photo]);
  useEffect(() => {
    if (!small) return undefined;
    const job = setTimeout(() => setResult(repair(small, settings)), 80);
    return () => clearTimeout(job);
  }, [small, settings]);
  useEffect(() => {
    if (!photo) return undefined;
    setBlob(null);
    let live = true;
    const job = setTimeout(() => toBlob(repair(photo, settings), "image/jpeg", 0.92).then((b) => live && setBlob(b)), 900);
    return () => { live = false; clearTimeout(job); };
  }, [photo, settings]);

  useEffect(() => {
    if (!small || !result) return;
    for (const [ref, source] of [[before, small], [after, result]]) {
      const c = ref.current;
      c.width = source.width;
      c.height = source.height;
      c.getContext("2d").drawImage(source, 0, 0);
    }
  }, [small, result]);

  const set = (key) => (v) => setSettings({ ...settings, [key]: v });

  return (
    <div className="flex flex-col lg:grid lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] gap-6 lg:gap-12 lg:items-start">
      <div className={`${photo ? "stay p-3" : "p-4"} lg:p-6 bg-limestone rounded-md flex flex-col items-center gap-2 lg:gap-4`}>
        {photo ? (
          <>
            <div className="relative w-full max-w-[calc(34dvh*var(--shape))] lg:max-w-none select-none" style={{ aspectRatio: `${photo.width} / ${photo.height}`, "--shape": photo.width / photo.height }}>
              <canvas ref={after} className="absolute inset-0 w-full h-full" role="img" aria-label={t(["The repaired photo", "الصورة بعد الإصلاح"])} />
              <canvas ref={before} className="absolute inset-0 w-full h-full" style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }} aria-hidden="true" />
              <span className="absolute top-0 bottom-0 w-0.5 bg-white shadow" style={{ left: `${split}%` }} aria-hidden="true" />
              <span className="absolute top-2 start-2 rounded bg-black/60 text-white text-xs font-semibold px-2 py-1">{t(["Before", "قبل"])}</span>
              <span className="absolute top-2 end-2 rounded bg-maroon text-white text-xs font-semibold px-2 py-1">{t(["After", "بعد"])}</span>
            </div>
            <label className="w-full text-sm font-medium text-gray-700">
              {t(["Slide to compare", "اسحب للمقارنة"])}
              <input type="range" min="0" max="100" value={split} onChange={(e) => setSplit(Number(e.target.value))} className="mt-1 w-full accent-maroon" dir="ltr" />
            </label>
          </>
        ) : (
          <div className="min-h-[320px] flex flex-col items-center justify-center gap-4 text-center">
            <p className="text-lg text-gray-700 max-w-md">{t(["Take a photo of the old print in daylight, straight on and without flash, or choose a scan.", "صوّر الصورة القديمة في ضوء النهار بشكل مستقيم ودون فلاش، أو اختر صورة ممسوحة."])}</p>
            <FileButton onFile={open} className={primaryButton}><FaCamera size={16} aria-hidden="true" /> {t(["Choose the old photo", "اختر الصورة القديمة"])}</FileButton>
          </div>
        )}
        {problem && <p role="alert" className="text-red-700">{t(photoError)}</p>}
      </div>

      <div className="flex flex-col gap-5">
        {photo && (
          <>
            <div className="grid sm:grid-cols-2 gap-4">
              {parts.map(([key, label]) => <Slider key={key} label={label} value={settings[key]} onChange={set(key)} />)}
              <Slider label={["Cooler or warmer", "أبرد أو أدفأ"]} min={-1} max={1} value={settings.warmth} onChange={set("warmth")} />
            </div>
            <Tick label={["Black and white (soft sepia)", "أبيض وأسود (بني خفيف)"]} checked={settings.mono} onChange={set("mono")} />
            <div className="flex flex-wrap gap-3">
              <button type="button" onClick={() => setSettings({ ...repairDefaults, dust: 0.8, colour: 1, contrast: 0.5, smooth: 0.45, sharpen: 0.5 })} className={plainButton}><FaMagic size={14} aria-hidden="true" /> {t(["Strong repair", "إصلاح قوي"])}</button>
              <button type="button" onClick={() => setSettings(repairDefaults)} className={plainButton}><FaUndo size={13} aria-hidden="true" /> {t(["Start again", "البدء من جديد"])}</button>
              <FileButton onFile={open}><FaCamera size={14} aria-hidden="true" /> {t(["Another photo", "صورة أخرى"])}</FileButton>
            </div>
            <div className="border-t border-gray-200 pt-5 flex flex-wrap gap-3">
              <button type="button" disabled={!blob} onClick={() => download(blob, "restored-photo.jpg")} className={primaryButton}><FaDownload size={14} aria-hidden="true" /> {t(["Save the photo", "حفظ الصورة"])}</button>
              {blob && <ShareButton blob={blob} name="restored-photo.jpg" />}
            </div>
          </>
        )}
        <div className="rounded-md bg-gray-50 border border-gray-200 p-4 text-gray-700">
          <p>{t(["This tool cleans dust, fixes faded colour and sharpens. Torn corners, missing pieces and faces need careful hand work: our studio does that and prints it on photo paper.", "تنظف هذه الأداة الغبار وتصلح الألوان الباهتة وتزيد الحدة. أما الزوايا الممزقة والأجزاء المفقودة والوجوه فتحتاج إلى عمل يدوي دقيق يقوم به الاستوديو لدينا مع الطباعة على ورق الصور."])}</p>
          <Link to="/photo-studio-qatar?item=restoration#order" className="mt-3 inline-block font-semibold text-maroon underline underline-offset-4 hover:no-underline">{t(["Ask our studio to restore it", "اطلب الترميم من الاستوديو"])}</Link>
        </div>
      </div>
    </div>
  );
};

export default PhotoRestore;
