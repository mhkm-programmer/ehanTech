import { useId, useState } from "react";
import { FaShareAlt, FaWhatsapp } from "react-icons/fa";
import { site } from "../data/site";
import { t } from "../i18n";

const ring =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-maroon";
export const primaryButton = `inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-md bg-maroon text-white font-semibold hover:bg-maroon-deep disabled:opacity-50 disabled:pointer-events-none transition-colors ${ring}`;
export const plainButton = `inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-md border border-gray-300 bg-white text-ink font-medium hover:border-maroon hover:text-maroon disabled:opacity-40 disabled:pointer-events-none transition-colors ${ring}`;
const input =
  "mt-1.5 w-full min-h-[44px] px-3 bg-white border border-gray-300 rounded-md text-ink focus:outline-none focus:border-maroon focus:ring-2 focus:ring-maroon/20";

/** `onDone`, when given, is called on leaving the field and on Enter. */
export const NumberField = ({ label, unit, value, onChange, onDone, invalid, placeholder }) => {
  const id = useId();
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="block text-sm font-medium text-gray-700">{t(label)}</label>
      <div className="relative">
        <input
          id={id}
          type="number"
          inputMode="decimal"
          min="0"
          step="any"
          dir="ltr"
          value={value}
          placeholder={placeholder}
          aria-invalid={invalid || undefined}
          onBlur={onDone}
          onKeyDown={onDone && ((e) => { if (e.key === "Enter") onDone(); })}
          onChange={(e) => onChange(e.target.value)}
          className={`${input} pr-16 text-left ${invalid ? "border-red-600" : ""}`}
        />
        {unit && (
          <span className="absolute right-3 top-1.5 h-[44px] flex items-center text-sm text-gray-500 pointer-events-none">{t(unit)}</span>
        )}
      </div>
    </div>
  );
};

export const SelectField = ({ label, value, onChange, options }) => {
  const id = useId();
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="block text-sm font-medium text-gray-700">{t(label)}</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={input}>
        {options.map(([v, text]) => (
          <option key={v} value={v}>{t(text)}</option>
        ))}
      </select>
    </div>
  );
};

/** One line, or with `rows` a box that takes several lines and grows as you type. */
export const TextField = ({ label, value, onChange, maxLength = 60, rows, placeholder }) => {
  const id = useId();
  const grow = (el) => {
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight + 2}px`;
  };
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="block text-sm font-medium text-gray-700">{t(label)}</label>
      {rows ? (
        <textarea id={id} dir="auto" rows={rows} value={value} maxLength={maxLength} placeholder={placeholder} ref={grow} onChange={(e) => { onChange(e.target.value); grow(e.target); }} className={`${input} py-2 resize-y leading-relaxed`} />
      ) : (
        <input id={id} type="text" dir="auto" value={value} maxLength={maxLength} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={input} />
      )}
    </div>
  );
};

/** A button that opens the file picker. With `multiple`, onFile gets a list; `capture` opens a phone's camera. */
export const FileButton = ({ children, onFile, multiple, capture, accept = "image/*", className = plainButton }) => (
  <label className={`${className} cursor-pointer focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-maroon`}>
    {children}
    <input
      type="file"
      accept={accept}
      multiple={multiple}
      capture={capture}
      className="sr-only"
      onChange={(e) => {
        const files = [...e.target.files];
        e.target.value = ""; // so the same photo can be chosen again
        if (files.length) onFile(multiple ? files : files[0]);
      }}
    />
  </label>
);

export const whatsappLink = (text) => `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;

export const WhatsappButton = ({ text, children, className = primaryButton }) => (
  <a href={whatsappLink(text)} target="_blank" rel="noopener noreferrer" className={className}>
    <FaWhatsapp size={18} aria-hidden="true" /> {children}
  </a>
);

/** Reads a chosen photo into a canvas, turned the right way up and at most `max` px wide or tall. */
export async function photoToCanvas(file, max = 1400) {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas;
}

export const photoError = [
  "This file could not be opened. Please choose a JPG, PNG or WebP photo.",
  "تعذر فتح الملف. يرجى اختيار صورة بصيغة JPG أو PNG أو WebP.",
];

export const toBlob = (canvas, type = "image/png", quality) => new Promise((resolve) => canvas.toBlob(resolve, type, quality));

export function download(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

/** Sends a file with the device's own share menu. Not shown where there is none. */
export const ShareButton = ({ blob, name, className = plainButton }) => {
  const files = [new File([blob], name, { type: blob.type })];
  if (!navigator.canShare?.({ files })) return null;
  return (
    <button type="button" onClick={() => navigator.share({ files }).catch(() => {})} className={className}>
      <FaShareAlt size={14} aria-hidden="true" /> {t(["Share", "مشاركة"])}
    </button>
  );
};

/** Values kept in this browser only. */
export const remember = {
  get(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem(`ehan-${key}`)) ?? fallback;
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(`ehan-${key}`, JSON.stringify(value));
    } catch {
      // Storage is full or blocked: the tool still works, it just is not saved.
    }
  },
};

/** A typed answer with real names to tap: the first few, and all that match what is typed. */
export const IdeaField = ({ label, value, onChange, ideas, hint, maxLength = 200 }) => {
  const id = useId();
  const [all, setAll] = useState(false);
  const names = ideas.map((i) => t(i));
  const typed = value.trim().toLowerCase();
  const exact = names.some((n) => n.toLowerCase() === typed);
  const near = typed && !exact ? names.filter((n) => n.toLowerCase().includes(typed)) : names;
  const list = all ? near : near.slice(0, 5);
  return (
    <div className="min-w-0 min-[400px]:col-span-2">
      <label htmlFor={id} className="block text-sm font-medium text-gray-700">{t(label)}</label>
      <input id={id} type="text" dir="auto" autoComplete="off" value={value} maxLength={maxLength} onChange={(e) => onChange(e.target.value)} placeholder={names.length ? t(["Choose below or type yours", "اختر من الأسفل أو اكتب"]) : ""} className={input} />
      {list.length > 0 && (
        <div role="group" aria-label={t(label)} className="mt-2 flex flex-wrap gap-2">
          {list.map((n) => (
            <button key={n} type="button" aria-pressed={n === value} onClick={() => onChange(n === value ? "" : n)} className={`min-h-[40px] px-3 rounded-full border text-sm transition-colors ${n === value ? "bg-maroon border-maroon text-white font-semibold" : "bg-white border-gray-300 text-gray-700 hover:border-maroon hover:text-maroon"}`}><bdi>{n}</bdi></button>
          ))}
          {near.length > 5 && <button type="button" onClick={() => setAll(!all)} className="min-h-[40px] px-2 text-sm font-semibold text-maroon hover:underline">{all ? t(["Fewer", "أقل"]) : t([`${near.length - 5} more`, `${near.length - 5} أخرى`])}</button>}
        </div>
      )}
      {hint && <p className="mt-2 text-sm text-gray-600">{t(["We check that your model is available and send you the price.", "نتأكد من توفر الموديل ونرسل لك السعر."])}</p>}
    </div>
  );
};
