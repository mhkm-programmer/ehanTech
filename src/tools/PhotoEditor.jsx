import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { FaArrowsAltH, FaCheck, FaRedo, FaUndo } from "react-icons/fa";
import { lookParts, tune } from "./picture";
import { plainButton, primaryButton } from "./ui";
import { t } from "../i18n";

// A small editor that opens after a picture is chosen anywhere on the site:
// crop, turn, flip and correct the light and colour, then use it.

const shapes = [
  ["free", ["Free", "حر"], 0],
  ["square", ["Square", "مربع"], 1],
  ["wide", ["4:3", "4:3"], 4 / 3],
  ["tall", ["3:4", "3:4"], 3 / 4],
];
const clamp = (v, a, b) => Math.min(Math.max(v, a), b);
const MIN = 0.08;

/** The picture turned `quarter` times to the right and mirrored when `flip`. */
function turned(source, quarter, flip) {
  const side = quarter % 2;
  const c = document.createElement("canvas");
  [c.width, c.height] = side ? [source.height, source.width] : [source.width, source.height];
  const x = c.getContext("2d");
  x.translate(c.width / 2, c.height / 2);
  x.rotate((quarter * Math.PI) / 2);
  if (flip) x.scale(-1, 1);
  x.drawImage(source, -source.width / 2, -source.height / 2);
  return c;
}

/** A crop box of `ratio` (width / height, 0 for free) as large as fits, centred. */
const fullBox = (ratio, w, h) => {
  if (!ratio) return { x: 0, y: 0, w: 1, h: 1 };
  const boxW = Math.min(1, (h * ratio) / w);
  const boxH = Math.min(1, (w / ratio) / h);
  return { x: (1 - boxW) / 2, y: (1 - boxH) / 2, w: boxW, h: boxH };
};

const PhotoEditor = ({ image, onDone, onCancel }) => {
  const [quarter, setQuarter] = useState(0);
  const [flip, setFlip] = useState(false);
  const [shape, setShape] = useState("free");
  const [look, setLook] = useState({ brightness: 0, contrast: 0, colour: 0, warmth: 0 });
  const base = useMemo(() => turned(image, quarter, flip), [image, quarter, flip]);
  const ratio = shapes.find(([k]) => k === shape)[2];
  const [box, setBox] = useState(() => fullBox(0, image.width, image.height));
  const view = useRef(null);
  const frame = useRef(null);
  const drag = useRef(null);

  useEffect(() => setBox(fullBox(ratio, base.width, base.height)), [ratio, base]);

  // The view shows the picture with the corrections, kept small so sliders stay quick.
  const small = useMemo(() => {
    const k = Math.min(1, 900 / Math.max(base.width, base.height));
    const c = document.createElement("canvas");
    c.width = Math.round(base.width * k);
    c.height = Math.round(base.height * k);
    c.getContext("2d").drawImage(base, 0, 0, c.width, c.height);
    return c;
  }, [base]);
  useEffect(() => {
    const c = view.current;
    c.width = small.width;
    c.height = small.height;
    const x = c.getContext("2d");
    const flat = small.getContext("2d").getImageData(0, 0, small.width, small.height);
    const done = tune(flat, look);
    x.putImageData(new ImageData(done.data, done.width, done.height), 0, 0);
  }, [small, look]);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onCancel();
    document.addEventListener("keydown", onKey);
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = before;
    };
  }, [onCancel]);

  const start = (mode) => (e) => {
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { mode, x: e.clientX, y: e.clientY, box };
  };
  const move = (e) => {
    const d = drag.current;
    if (!d) return;
    const r = frame.current.getBoundingClientRect();
    const dx = (e.clientX - d.x) / r.width;
    const dy = (e.clientY - d.y) / r.height;
    const b = d.box;
    if (d.mode === "move") {
      setBox({ ...b, x: clamp(b.x + dx, 0, 1 - b.w), y: clamp(b.y + dy, 0, 1 - b.h) });
      return;
    }
    let w = clamp(b.w + dx, MIN, 1 - b.x);
    let h = clamp(b.h + dy, MIN, 1 - b.y);
    if (ratio) {
      // Keep the shape: the height follows the width, within the picture.
      h = (w * r.width) / ratio / r.height;
      if (b.y + h > 1) {
        h = 1 - b.y;
        w = (h * r.height * ratio) / r.width;
      }
    }
    setBox({ ...b, w, h });
  };
  const end = () => { drag.current = null; };

  const finish = () => {
    const sx = Math.round(box.x * base.width);
    const sy = Math.round(box.y * base.height);
    const sw = Math.max(1, Math.round(box.w * base.width));
    const sh = Math.max(1, Math.round(box.h * base.height));
    const out = document.createElement("canvas");
    out.width = sw;
    out.height = sh;
    const x = out.getContext("2d");
    x.drawImage(base, sx, sy, sw, sh, 0, 0, sw, sh);
    if (Object.values(look).some(Boolean)) {
      const done = tune(x.getImageData(0, 0, sw, sh), look);
      x.putImageData(new ImageData(done.data, sw, sh), 0, 0);
    }
    onDone(out);
  };

  const round = "w-11 h-11 inline-flex items-center justify-center rounded-full border border-gray-300 bg-white text-gray-700 hover:border-maroon hover:text-maroon";

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={t(["Edit the photo", "تعديل الصورة"])} className="fixed inset-0 z-[1100] bg-black/80 flex items-stretch sm:items-center justify-center">
      <div className="w-full sm:max-w-3xl bg-white sm:rounded-xl flex flex-col max-h-[100dvh] overflow-hidden">
        <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-gray-200">
          <button type="button" onClick={onCancel} className="min-h-[44px] px-3 font-semibold text-gray-600 hover:text-maroon">{t(["Cancel", "إلغاء"])}</button>
          <h2 className="font-bold text-gray-900">{t(["Edit the photo", "تعديل الصورة"])}</h2>
          <button type="button" onClick={finish} className={`${primaryButton} !min-h-[40px] !px-4`}><FaCheck size={13} aria-hidden="true" /> {t(["Use it", "استخدام"])}</button>
        </div>

        <div className="flex-1 min-h-0 bg-gray-900 flex items-center justify-center p-4 touch-none select-none">
          <div ref={frame} className="relative" style={{ aspectRatio: `${small.width} / ${small.height}`, width: `min(100%, calc(min(55dvh, 520px) * ${small.width / small.height}))` }}>
            <canvas ref={view} className="block w-full h-full" />
            <div
              className="absolute border-2 border-white shadow-[0_0_0_9999px_rgba(0,0,0,0.55)] cursor-move"
              style={{ left: `${box.x * 100}%`, top: `${box.y * 100}%`, width: `${box.w * 100}%`, height: `${box.h * 100}%` }}
              onPointerDown={start("move")}
              onPointerMove={move}
              onPointerUp={end}
              onPointerCancel={end}
            >
              <span aria-hidden="true" className="absolute inset-0 grid grid-cols-3 grid-rows-3 pointer-events-none">
                {Array.from({ length: 9 }, (_, i) => <span key={i} className="border border-white/25" />)}
              </span>
              <span
                aria-label={t(["Resize the crop", "تغيير حجم القص"])}
                className="absolute -right-3 -bottom-3 w-7 h-7 rounded-full bg-white border-2 border-maroon cursor-nwse-resize"
                onPointerDown={start("size")}
                onPointerMove={move}
                onPointerUp={end}
                onPointerCancel={end}
              />
            </div>
          </div>
        </div>

        <div className="p-4 flex flex-col gap-4 overflow-y-auto">
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" aria-label={t(["Turn left", "تدوير لليسار"])} onClick={() => setQuarter((q) => (q + 3) % 4)} className={round}><FaUndo size={14} aria-hidden="true" /></button>
            <button type="button" aria-label={t(["Turn right", "تدوير لليمين"])} onClick={() => setQuarter((q) => (q + 1) % 4)} className={round}><FaRedo size={14} aria-hidden="true" /></button>
            <button type="button" aria-label={t(["Mirror", "عكس"])} aria-pressed={flip} onClick={() => setFlip((f) => !f)} className={round}><FaArrowsAltH size={15} aria-hidden="true" /></button>
            <span className="w-px h-8 bg-gray-200 mx-1" aria-hidden="true" />
            {shapes.map(([key, label]) => (
              <button key={key} type="button" aria-pressed={shape === key} onClick={() => setShape(key)} className={`min-h-[40px] px-3 rounded-full border text-sm font-semibold ${shape === key ? "bg-maroon border-maroon text-white" : "bg-white border-gray-300 text-gray-700"}`}>{t(label)}</button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-x-5 gap-y-3">
            {lookParts.map(([key, label]) => (
              <label key={key} className="block text-sm font-medium text-gray-700">
                {t(label)}
                <input type="range" min={-1} max={1} step={0.05} value={look[key]} onChange={(e) => setLook({ ...look, [key]: Number(e.target.value) })} className="mt-1 w-full accent-maroon" />
              </label>
            ))}
          </div>
          <button type="button" onClick={() => { setQuarter(0); setFlip(false); setShape("free"); setLook({ brightness: 0, contrast: 0, colour: 0, warmth: 0 }); }} className={`${plainButton} self-start`}>{t(["Start again", "البدء من جديد"])}</button>
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default PhotoEditor;
