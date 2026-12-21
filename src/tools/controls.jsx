// Form controls shared by the designer's panels.

import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { FaChevronDown, FaImage, FaMinus, FaPlus } from "react-icons/fa";
import { products } from "./products";
import { drawFlat } from "./render";
import { styleDefaults } from "./layers";
import { useShape } from "./useShape";
import { FileButton, NumberField, photoError, photoToCanvas, plainButton } from "./ui";
import { t } from "../i18n";

const PhotoEditor = lazy(() => import("./PhotoEditor"));
const CM = ["cm", "سم"];
const focus = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-maroon";
const tile = `flex flex-col items-center gap-1.5 p-2 rounded-md border bg-white text-sm leading-snug text-ink hover:border-maroon transition-colors ${focus}`;
const iconButton = `w-10 h-10 shrink-0 inline-flex items-center justify-center rounded-md text-gray-600 hover:text-maroon disabled:opacity-30 ${focus}`;
export const classes = { focus, tile, iconButton };

/** A part of a panel that opens and closes. */
export const Section = ({ id, title, open, children }) => (
  <details id={id} open={open} className="group border-t border-gray-200 pt-1 first:border-t-0 first:pt-0">
    <summary className={`flex items-center justify-between min-h-[44px] cursor-pointer list-none [&::-webkit-details-marker]:hidden font-semibold text-ink hover:text-maroon ${focus}`}>
      {t(title)}
      <FaChevronDown size={12} aria-hidden="true" className="transition-transform group-open:rotate-180" />
    </summary>
    <div className="pt-2 pb-4 flex flex-col gap-5">{children}</div>
  </details>
);

const contain = (canvas, picture) => {
  const c = canvas.getContext("2d");
  const k = Math.min(canvas.width / picture.width, canvas.height / picture.height);
  c.clearRect(0, 0, canvas.width, canvas.height);
  c.drawImage(picture, (canvas.width - picture.width * k) / 2, (canvas.height - picture.height * k) / 2, picture.width * k, picture.height * k);
};
/** A small drawing of a product, kept in proportion. `standard` shows its style at the usual size. */
export const Thumb = ({ layer, standard, className = "w-full h-auto" }) => {
  const ref = useRef(null);
  const shape = useShape(layer);
  useEffect(() => {
    const { name, style } = shape;
    const usual = standard && { ...styleDefaults(name, style), color: shape.color, grid: null, across: 1, up: 1, text: "", art: null };
    const l = { ...shape, ...usual };
    contain(ref.current, drawFlat(products[name], ...l.size, l, 260));
  }, [shape, standard]);
  return <canvas ref={ref} width="192" height="128" aria-hidden="true" className={className} />;
};
export const PictureThumb = ({ image, className }) => {
  const ref = useRef(null);
  useEffect(() => contain(ref.current, image), [image]);
  return <canvas ref={ref} width="192" height="128" aria-hidden="true" className={className} />;
};

export const Swatches = ({ label, colors, value, onChange }) => {
  const name = colors.find(([c]) => c.toLowerCase() === value.toLowerCase())?.[1];
  return (
    <fieldset>
      <legend className="text-sm font-medium text-gray-700">
        {t(label)}: <span className="text-ink">{name ? t(name) : value}</span>
      </legend>
      <div className="mt-2 flex flex-wrap gap-2 items-center">
        {colors.map(([c, text]) => (
          <button
            key={c}
            type="button"
            title={t(text)}
            aria-label={t(text)}
            aria-pressed={c === value}
            onClick={() => onChange(c)}
            className={`w-10 h-10 rounded-full border border-gray-400 ${focus} ${c === value ? "ring-2 ring-offset-2 ring-maroon" : ""}`}
            style={{ backgroundColor: c }}
          />
        ))}
        <label className={`${plainButton} cursor-pointer !px-3 text-sm`}>
          {t(["Other", "آخر"])}
          <input type="color" value={value} onChange={(e) => onChange(e.target.value)} className="w-6 h-6 p-0 border-0 bg-transparent cursor-pointer" />
        </label>
      </div>
    </fieldset>
  );
};

export const Slider = ({ label, value, onChange, min = 0, max = 1, step = 0.05 }) => (
  <label className="block text-sm font-medium text-gray-700">
    {t(label)}
    <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="mt-2 w-full accent-maroon" />
  </label>
);

export const Tick = ({ label, checked, onChange }) => (
  <label className="flex items-center gap-2 min-h-[44px] text-sm font-medium text-gray-700">
    <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="w-5 h-5 shrink-0 accent-maroon" /> {t(label)}
  </label>
);

/** A number the visitor can clear and retype; only usable values are passed on. */
export const SizeField = ({ label, value, unit = CM, whole, onChange }) => {
  const [typed, setTyped] = useState(String(value));
  const n = whole ? parseInt(typed, 10) : parseFloat(typed);
  const good = n > 0 && n <= 5000;
  return (
    <NumberField
      label={label}
      unit={unit}
      value={good && n !== value ? String(value) : typed}
      invalid={!good}
      onChange={(text) => {
        setTyped(text);
        const next = whole ? parseInt(text, 10) : parseFloat(text);
        if (next > 0 && next <= 5000) onChange(next);
      }}
    />
  );
};

/** A size passed on when the visitor leaves the field or presses Enter. */
export const LateField = ({ label, value, min = 0, max = 5000, onChange }) => {
  const [typed, setTyped] = useState(null);
  const n = parseFloat(typed);
  return (
    <NumberField
      label={label}
      unit={CM}
      value={typed ?? String(value)}
      invalid={typed !== null && !(n >= min && n <= max)}
      onChange={setTyped}
      onDone={() => {
        if (n >= min && n <= max && n !== value) onChange(n);
        setTyped(null);
      }}
    />
  );
};

/** Less and more buttons round a number. */
export const Stepper = ({ label, value, min = 0, max, onChange, onAuto }) => (
  <div role="group" aria-label={t(label)} className="min-w-0">
    <span className="block text-sm font-medium text-gray-700">{t(label)}</span>
    <div className="mt-1.5 inline-flex items-center rounded-md border border-gray-300 bg-white">
      <button type="button" aria-label={t(["Less", "أقل"])} disabled={value <= min} onClick={() => onChange(value - 1)} className={`${iconButton} !h-[42px]`}><FaMinus size={11} aria-hidden="true" /></button>
      <output aria-live="polite" className="w-8 text-center font-semibold text-ink">{value}</output>
      <button type="button" aria-label={t(["More", "أكثر"])} disabled={value >= max} onClick={() => onChange(value + 1)} className={`${iconButton} !h-[42px]`}><FaPlus size={11} aria-hidden="true" /></button>
    </div>
    {onAuto && <button type="button" onClick={onAuto} className={`block min-h-[32px] text-sm text-maroon underline underline-offset-2 ${focus}`}>{t(["Automatic", "تلقائي"])}</button>}
  </div>
);

/** Chooses a picture, then opens the photo editor before handing it on. */
export const PictureButton = ({ onPicture, children, className, max = 900 }) => {
  const [problem, setProblem] = useState(false);
  const [editing, setEditing] = useState(null);
  return (
    <>
      <FileButton className={className} onFile={(file) => photoToCanvas(file, max).then((image) => { setEditing(image); setProblem(false); }, () => setProblem(true))}>
        <FaImage size={15} aria-hidden="true" /> {children}
      </FileButton>
      {problem && <p role="alert" className="w-full text-red-700">{t(photoError)}</p>}
      {editing && (
        <Suspense fallback={null}>
          <PhotoEditor image={editing} onCancel={() => setEditing(null)} onDone={(image) => { setEditing(null); onPicture(image); }} />
        </Suspense>
      )}
    </>
  );
};
