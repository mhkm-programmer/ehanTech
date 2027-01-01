import { useRef, useState } from "react";
import { FaArrowDown, FaArrowUp, FaClone, FaExpand, FaFont, FaImage, FaPlus, FaQrcode, FaRegSmile, FaShapes, FaTh, FaTrash } from "react-icons/fa";
import GridLayer, { LayoutTray } from "./GridLayer";
import { cover } from "./grid";
import { Slider, Swatches, Tick, classes } from "./controls";
import { cellOfLayer, covered, extent, fonts, layerAt, newLayer, pictureLayer, qrPicture, retext, shapeKinds, spread, stickers } from "./designLayers";
import { FileButton, SelectField, TextField, photoError, photoToCanvas, plainButton } from "./ui";
import { t } from "../i18n";

export const layerColours = [
  ["#1F1D24", ["Black", "أسود"]], ["#FFFFFF", ["White", "أبيض"]], ["#8A1538", ["Maroon", "عنابي"]], ["#1F3F77", ["Blue", "أزرق"]],
  ["#C8A464", ["Gold", "ذهبي"]], ["#C21A2A", ["Red", "أحمر"]], ["#2F6B4F", ["Green", "أخضر"]], ["#E58A1F", ["Orange", "برتقالي"]],
];
const clamp = (n, min, max) => Math.min(Math.max(n, min), max);

/** Lies over the product picture: tap a part to choose it, drag to move, pull the corner to size and turn. `aspect` is the picture's width over its height. */
export const LayerStage = ({ layers: kept, chosen, onChoose, onChange, aspect = 1, children }) => {
  const [sx, sy] = spread(aspect);
  const layers = kept.map((l) => ({ ...l, x: l.x * sx, y: l.y * sy }));
  const box = useRef(null);
  const drag = useRef(null);
  const at = (e) => {
    const r = box.current.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * 400 * sx, ((e.clientY - r.top) / r.height) * 400 * sy];
  };
  const layer = layers.find((l) => l.id === chosen);
  const change = (id, { x, y, ...more }) =>
    onChange(kept.map((l) => (l.id === id ? { ...l, ...more, ...(x !== undefined && { x: x / sx }), ...(y !== undefined && { y: y / sy }) } : l)));
  const down = (e) => {
    const [x, y] = at(e);
    const hit = layerAt(layers, x, y);
    onChoose(hit?.id || null);
    if (!hit) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    // Inside a photo grid: a tap takes a part. Once one is taken, sliding takes several.
    const cell = hit.type === "grid" && hit.id === chosen && cellOfLayer(hit, x, y);
    if (cell && hit.pick) { drag.current = { id: hit.id, cells: cell }; change(hit.id, { pick: cover(hit.grid, cell, cell) }); return; }
    drag.current = { id: hit.id, dx: hit.x - x, dy: hit.y - y, tap: cell, from: [e.clientX, e.clientY] };
  };
  const pull = (e) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    const [x, y] = at(e);
    drag.current = { id: layer.id, pull: true, far: Math.hypot(x - layer.x, y - layer.y), angle: Math.atan2(y - layer.y, x - layer.x), size: layer.size, turn: layer.turn };
  };
  const move = (e) => {
    const d = drag.current;
    if (!d) return;
    const [x, y] = at(e);
    if (d.cells) { const l = layers.find(({ id }) => id === d.id), to = cellOfLayer(l, x, y, true); if (to) change(d.id, { pick: cover(l.grid, d.cells, to) }); return; }
    if (d.tap && Math.hypot(e.clientX - d.from[0], e.clientY - d.from[1]) < 6) return;
    d.tap = null;
    if (!d.pull) {
      // It catches on the middle lines, so centring is easy.
      const snap = (n, long) => (Math.abs(n - long / 2) < 4 ? long / 2 : clamp(n, 0, long));
      change(d.id, { x: snap(x + d.dx, 400 * sx), y: snap(y + d.dy, 400 * sy) });
      return;
    }
    const l = layers.find(({ id }) => id === d.id);
    let turn = d.turn + ((Math.atan2(y - l.y, x - l.x) - d.angle) * 180) / Math.PI;
    turn = Math.round((((turn + 180) % 360) + 360) % 360 - 180);
    if (Math.abs(turn) < 5) turn = 0;
    change(d.id, { size: clamp((d.size * Math.hypot(x - l.x, y - l.y)) / Math.max(d.far, 4), 6, 900), turn });
  };
  const up = () => { const d = drag.current; drag.current = null; if (d?.tap) { const l = layers.find(({ id }) => id === d.id); change(d.id, { pick: cover(l.grid, d.tap, d.tap) }); } };
  const keys = (e) => {
    if (!layer) return;
    const step = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2] }[e.key];
    if (step) {
      e.preventDefault();
      change(layer.id, { x: clamp(layer.x + step[0], 0, 400 * sx), y: clamp(layer.y + step[1], 0, 400 * sy) });
    } else if (e.key === "Delete" || e.key === "Backspace") {
      e.preventDefault();
      onChange(kept.filter((l) => l.id !== layer.id));
      onChoose(null);
    }
  };
  const [w, h] = layer ? extent(layer) : [0, 0];
  return (
    <div
      ref={box}
      dir="ltr"
      tabIndex={layers.length ? 0 : -1}
      role="group"
      aria-label={t(["Your design. Arrow keys move the chosen part.", "تصميمك. حرّك الجزء المختار بأسهم لوحة المفاتيح."])}
      onPointerDown={layers.length ? down : undefined}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onKeyDown={keys}
      className={`relative overflow-hidden rounded-md ${classes.focus} ${layers.length ? "touch-none cursor-move select-none" : ""}`}
    >
      {children}
      {layer && (
        <div className="absolute border-2 border-dashed border-maroon pointer-events-none" style={{ left: `${layer.x / 4 / sx}%`, top: `${layer.y / 4 / sy}%`, width: `${w / 4 / sx}%`, height: `${h / 4 / sy}%`, transform: `translate(-50%, -50%) rotate(${layer.turn}deg)` }}>
          {layer.type === "grid" && layer.pick && layer.pick.c + layer.pick.cs <= layer.grid.cols.length && layer.pick.r + layer.pick.rs <= layer.grid.rows.length && (() => {
            const part = (list, from, n) => (list.slice(from, from + n).reduce((a, b) => a + b, 0) / list.reduce((a, b) => a + b, 0)) * 100, { cols, rows } = layer.grid, { c, r, cs, rs } = layer.pick;
            return <span className="absolute border-[3px] border-maroon bg-maroon/25" style={{ left: `${part(cols, 0, c)}%`, top: `${part(rows, 0, r)}%`, width: `${part(cols, c, cs)}%`, height: `${part(rows, r, rs)}%` }} />;
          })()}
          <span onPointerDown={pull} onPointerMove={move} onPointerUp={up} onPointerCancel={up} className="absolute -right-4 -bottom-4 w-8 h-8 flex items-center justify-center pointer-events-auto cursor-nwse-resize touch-none">
            <span className="w-4 h-4 rounded-full bg-white border-2 border-maroon shadow" />
          </span>
        </div>
      )}
    </div>
  );
};

const nameOf = (l) => {
  if (["text", "arc"].includes(l.type)) return l.text.trim().split("\n")[0] || t(["Text", "نص"]);
  if (l.type === "grid") return t(["Photo grid", "شبكة صور"]);
  if (l.type === "shape") return t(shapeKinds.find(([k]) => k === l.shape)[1]);
  return l.qr !== undefined ? t(["QR code", "رمز QR"]) : t(["Picture", "صورة"]);
};
const typeIcon = (l) => (["text", "arc"].includes(l.type) ? FaFont : l.type === "shape" ? FaShapes : l.type === "grid" ? FaTh : l.qr !== undefined ? FaQrcode : FaImage);
const tool = `min-h-[52px] px-2 flex flex-col items-center justify-center gap-1 rounded-md border border-gray-300 bg-white text-xs sm:text-sm font-medium text-ink cursor-pointer hover:border-maroon hover:text-maroon ${classes.focus}`;

/** Every text of the design in one list, a box for each: change, colour, resize or remove it, or add lines. */
export const TextRows = ({ layers, chosen, onChoose, onChange, ink, aspect = 1 }) => {
  const texts = layers.filter((l) => ["text", "arc"].includes(l.type));
  const [sx, sy] = spread(aspect);
  const set = (l, next) => onChange(layers.map((q) => (q.id === l.id ? next : q)));
  const add = () => {
    const last = texts.filter((l) => l.type === "text").at(-1);
    const size = last?.size || 30;
    const y = Math.min((last?.y ?? 180) + (((last ? extent(last)[1] : 0) / 2 + size * 0.75) / sy), 385);
    const l = newLayer("text", { text: t(["New line", "سطر جديد"]), size, colour: last?.colour || ink, font: last?.font || "plain", bold: last?.bold ?? true, back: "", x: last?.x ?? 200, y });
    onChange([...layers, l]);
    onChoose(l.id);
  };
  /** One text of several lines becomes a text for each line, so each can have its own colour and size. */
  const apart = (l) => {
    const lines = l.text.split("\n");
    const gap = (l.size * (l.gap || 1.25)) / sy;
    const made = lines.map((text, i) => ({ ...retext(l, text, sx), role: undefined, y: l.y + (i - (lines.length - 1) / 2) * gap, id: newLayer("text").id })).filter((q) => q.text.trim());
    onChange(layers.flatMap((q) => (q.id === l.id ? made : [q])));
    onChoose(made[0]?.id || null);
  };
  return (
    <div>
      <h4 className="font-bold text-ink">{t(["All the words", "كل الكلمات"])}</h4>
      <p className="mt-0.5 text-sm text-gray-700">{t(["Press Enter in a box for another line.", "اضغط Enter داخل الخانة لإضافة سطر."])}</p>
      <ul className="mt-2 flex flex-col gap-2">
        {texts.map((l, n) => (
          <li key={l.id} className={`p-2 rounded-md border flex items-start gap-2 ${l.id === chosen ? "border-maroon bg-limestone" : "border-gray-200"}`}>
            <textarea aria-label={t([`Text ${n + 1}`, `النص ${n + 1}`])} dir="auto" rows={Math.min(l.text.split("\n").length, 8)} maxLength={600} value={l.text} onFocus={() => onChoose(l.id)} onChange={(e) => set(l, l.type === "arc" ? { ...l, text: e.target.value.replace(/\n/g, " ") } : retext(l, e.target.value, sx))} className="flex-1 min-w-0 px-2.5 py-2 rounded-md border border-gray-300 bg-white text-ink leading-relaxed resize-y focus:outline-none focus:border-maroon focus:ring-2 focus:ring-maroon/20" />
            <div className="shrink-0 grid grid-cols-2 gap-1">
              <input type="color" aria-label={t(["Colour", "اللون"])} value={l.colour} onChange={(e) => set(l, { ...l, colour: e.target.value })} className="w-9 h-9 rounded border border-gray-300 bg-white" />
              <button type="button" aria-label={t(["Remove", "إزالة"])} onClick={() => { onChange(layers.filter((q) => q.id !== l.id)); onChoose(null); }} className={classes.iconButton}><FaTrash size={12} aria-hidden="true" /></button>
              <button type="button" aria-label={t(["Smaller", "أصغر"])} onClick={() => set(l, l.type === "arc" ? { ...l, letter: Math.max(l.letter * 0.92, 6) } : { ...l, size: Math.max(l.size * 0.92, 6) })} className={`${classes.iconButton} font-bold text-sm`}>A−</button>
              <button type="button" aria-label={t(["Bigger", "أكبر"])} onClick={() => set(l, l.type === "arc" ? { ...l, letter: Math.min(l.letter * 1.08, 90) } : { ...l, size: Math.min(l.size * 1.08, 240) })} className={`${classes.iconButton} font-bold text-sm`}>A+</button>
              {l.type === "text" && l.text.includes("\n") && <button type="button" onClick={() => apart(l)} className="col-span-2 min-h-[36px] text-xs font-semibold text-maroon underline underline-offset-2">{t(["Split lines", "فصل الأسطر"])}</button>}
            </div>
          </li>
        ))}
      </ul>
      <button type="button" onClick={add} className={`${plainButton} mt-2`}><FaPlus size={12} aria-hidden="true" /> {t(["Add a line", "أضف سطراً"])}</button>
    </div>
  );
};

/** Adds texts, pictures, shapes, stickers and codes, and changes the chosen one. */
export const LayerPanel = ({ layers, chosen, onChoose, onChange, ink, aspect = 1, whole = ["Cover the product", "تغطية المنتج"] }) => {
  const [tray, setTray] = useState(null);
  const [problem, setProblem] = useState(false);
  const layer = layers.find((l) => l.id === chosen);
  const i = layers.indexOf(layer);
  const add = (type, more) => {
    const l = newLayer(type, more);
    onChange([...layers, l]);
    onChoose(l.id);
    setTray(null);
  };
  const change = (more) => onChange(layers.map((l) => (l.id === chosen ? { ...l, ...more } : l)));
  const shift = (by) => {
    const next = [...layers];
    [next[i], next[i + by]] = [next[i + by], next[i]];
    onChange(next);
  };
  const addPictures = async (files) => {
    setProblem(false);
    const added = [];
    for (const file of files) {
      try {
        const image = await photoToCanvas(file, 1800);
        added.push(pictureLayer(image, layers.length + added.length));
      } catch {
        setProblem(true);
      }
    }
    if (!added.length) return;
    onChange([...layers, ...added]);
    onChoose(added[added.length - 1].id);
  };
  const setCode = async (qr) => {
    const id = chosen;
    const image = await qrPicture(qr);
    onChange((now) => now.map((l) => (l.id === id ? { ...l, qr, image } : l)));
  };

  return (
    <div className="flex flex-col gap-4">
      <div role="group" aria-label={t(["Add to the design", "أضف إلى التصميم"])} className="grid grid-cols-3 sm:grid-cols-6 gap-2">
        <button type="button" onClick={() => add("text", { text: t(["Your text", "نصك هنا"]), size: 34, colour: ink, font: "plain", bold: true, back: "" })} className={tool}><FaFont size={15} aria-hidden="true" /> {t(["Text", "نص"])}</button>
        <FileButton multiple onFile={addPictures} className={tool}><FaImage size={15} aria-hidden="true" /> {t(["Picture", "صورة"])}</FileButton>
        <button type="button" aria-expanded={tray === "layouts"} onClick={() => setTray(tray === "layouts" ? null : "layouts")} className={tool}><FaTh size={15} aria-hidden="true" /> {t(["Photo grid", "شبكة صور"])}</button>
        <button type="button" aria-expanded={tray === "shapes"} onClick={() => setTray(tray === "shapes" ? null : "shapes")} className={tool}><FaShapes size={15} aria-hidden="true" /> {t(["Shape", "شكل"])}</button>
        <button type="button" aria-expanded={tray === "stickers"} onClick={() => setTray(tray === "stickers" ? null : "stickers")} className={tool}><FaRegSmile size={15} aria-hidden="true" /> {t(["Sticker", "ملصق"])}</button>
        <button type="button" onClick={async () => add("picture", { qr: "https://", image: await qrPicture("https://"), ratio: 1, size: 100, mask: "none" })} className={tool}><FaQrcode size={15} aria-hidden="true" /> {t(["QR code", "رمز QR"])}</button>
      </div>
      {problem && <p role="alert" className="text-red-700">{t(photoError)}</p>}
      {tray === "layouts" && <LayoutTray onPick={(grid) => { const ratio = grid.rows.length / grid.cols.length; add("grid", { grid, ratio: Math.min(ratio, 2), size: Math.min(240, 260 / ratio), gap: 4, corner: 0, pick: null }); }} />}
      {tray === "shapes" && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {shapeKinds.map(([shape, label]) => (
            <button key={shape} type="button" onClick={() => add("shape", { shape, colour: "#8A1538", size: ["line", "wave", "ribbon"].includes(shape) ? 200 : 110, ratio: { line: 0.025, box: 0.6, round: 0.6, arrow: 0.6, wave: 0.35, ribbon: 0.22, half: 0.5, teeth: 3, drop: 1.4 }[shape] || 1 })} className={plainButton}>{t(label)}</button>
          ))}
        </div>
      )}
      {tray === "stickers" && (
        <div className="grid grid-cols-7 sm:grid-cols-10 gap-1">
          {stickers.map((s) => (
            <button key={s} type="button" aria-label={s} onClick={() => add("text", { text: s, size: 60, colour: ink, font: "plain", bold: false, back: "" })} className={`h-11 text-2xl rounded-md hover:bg-limestone ${classes.focus}`}>{s}</button>
          ))}
        </div>
      )}

      {layers.length > 0 && (
        <ul aria-label={t(["Parts of the design", "أجزاء التصميم"])} className="flex gap-2 relative overflow-x-auto no-scrollbar">
          {layers.map((l) => {
            const Icon = typeIcon(l);
            return (
              <li key={l.id} className="shrink-0">
                <button type="button" aria-pressed={l.id === chosen} onClick={() => onChoose(l.id === chosen ? null : l.id)} className={`min-h-[44px] max-w-[10rem] px-3 inline-flex items-center gap-2 rounded-full border text-sm ${classes.focus} ${l.id === chosen ? "bg-maroon border-maroon text-white" : "bg-white border-gray-300 text-gray-700"}`}>
                  <Icon size={12} className="shrink-0" aria-hidden="true" /> <span dir="auto" className="truncate">{nameOf(l)}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {layers.some((l) => ["text", "arc"].includes(l.type)) && <TextRows layers={layers} chosen={chosen} onChoose={onChoose} onChange={onChange} ink={ink} aspect={aspect} />}
      {layer && (
        <div className="rounded-md bg-limestone p-4 flex flex-col gap-4">
          {layer.type === "text" && (
            <>
              <TextField label={["Text", "النص"]} rows={2} maxLength={600} value={layer.text} onChange={(text) => change(retext(layer, text, spread(aspect)[0]))} />
              <div className="grid grid-cols-2 gap-4 items-end">
                <SelectField label={["Letters", "الخط"]} value={layer.font} options={fonts} onChange={(font) => change({ font })} />
                <Tick label={["Bold", "عريض"]} checked={layer.bold} onChange={(bold) => change({ bold })} />
              </div>
              <Swatches label={["Text colour", "لون النص"]} colors={layerColours} value={layer.colour} onChange={(colour) => change({ colour })} />
              <div className="grid grid-cols-2 gap-4 items-end">
                <SelectField label={["Lines start at", "محاذاة الأسطر"]} value={layer.align || (layer.text.includes("\n") && layer.side) || "center"} options={[["left", ["Left", "يسار"]], ["center", ["Middle", "وسط"]], ["right", ["Right", "يمين"]]]} onChange={(align) => change({ align })} />
                <Slider label={["Space between lines", "المسافة بين الأسطر"]} min={0.9} max={2.4} step={0.05} value={layer.gap || 1.25} onChange={(gap) => change({ gap })} />
              </div>
              <Tick label={["Edge round the letters", "إطار حول الحروف"]} checked={!!layer.edge} onChange={(on) => change({ edge: on ? "#FFFFFF" : "" })} />
              {layer.edge && <Swatches label={["Edge", "الإطار"]} colors={layerColours} value={layer.edge} onChange={(edge) => change({ edge })} />}
              <Tick label={["Colour behind the text", "لون خلف النص"]} checked={!!layer.back} onChange={(on) => change({ back: on ? "#C8A464" : "" })} />
              {layer.back && <Swatches label={["Behind", "الخلفية"]} colors={layerColours} value={layer.back} onChange={(back) => change({ back })} />}
            </>
          )}
          {layer.type === "arc" && (
            <>
              <TextField label={["Words round the circle", "الكلمات حول الدائرة"]} rows={1} maxLength={80} value={layer.text} onChange={(text) => change({ text })} />
              <div className="grid grid-cols-2 gap-4 items-end">
                <SelectField label={["Letters", "الخط"]} value={layer.font} options={fonts} onChange={(font) => change({ font })} />
                <Tick label={["Along the bottom", "في الأسفل"]} checked={!!layer.low} onChange={(low) => change({ low })} />
              </div>
              <Slider label={["Letter size", "حجم الحروف"]} min={6} max={80} step={1} value={layer.letter} onChange={(letter) => change({ letter })} />
              <Swatches label={["Colour", "اللون"]} colors={layerColours} value={layer.colour} onChange={(colour) => change({ colour })} />
            </>
          )}
          {layer.type === "grid" && <GridLayer key={layer.id} layer={layer} colours={layerColours} onProblem={setProblem} update={(make) => onChange((now) => now.map((l) => (l.id === layer.id ? make(l) : l)))} />}
          {layer.type === "shape" && (
            <>
              <Swatches label={["Colour", "اللون"]} colors={layerColours} value={layer.colour} onChange={(colour) => change({ colour })} />
              <Slider label={["Height", "الارتفاع"]} min={0.01} max={2} step={0.01} value={layer.ratio} onChange={(ratio) => change({ ratio })} />
              <Tick label={["Outline only", "إطار فقط"]} checked={!!layer.hollow} onChange={(hollow) => change({ hollow })} />
            </>
          )}
          {layer.qr !== undefined && <TextField label={["Link, phone number or text in the code", "الرابط أو الرقم أو النص داخل الرمز"]} maxLength={300} value={layer.qr} onChange={setCode} />}
          {layer.type === "picture" && layer.qr === undefined && (
            <div className="flex flex-wrap items-end gap-3">
              <FileButton onFile={async (file) => { try { const image = await photoToCanvas(file, 1800); setProblem(false); change(layer.slot ? { image: covered(image, layer.ratio), sample: false } : { image, ratio: image.height / image.width, sample: false }); } catch { setProblem(true); } }} className={plainButton}><FaImage size={13} aria-hidden="true" /> {t(["Change the picture", "تغيير الصورة"])}</FileButton>
              <div className="flex-1 min-w-[9rem]"><SelectField label={["Corners", "الزوايا"]} value={layer.mask} options={[["none", ["Square", "حادة"]], ["round", ["Rounded", "دائرية"]], ["circle", ["Circle", "دائرة"]]]} onChange={(mask) => change({ mask })} /></div>
              <button type="button" onClick={() => { const fill = { ...layer, x: 200, y: 200, turn: 0, size: Math.max(400 * spread(aspect)[0], (400 * spread(aspect)[1]) / layer.ratio) }; onChange([fill, ...layers.filter((l) => l.id !== chosen)]); }} className={plainButton}><FaExpand size={13} aria-hidden="true" /> {t(whole)}</button>
            </div>
          )}
          <div className="grid grid-cols-1 min-[400px]:grid-cols-3 gap-4">
            <Slider label={["Size", "الحجم"]} min={6} max={layer.type === "text" ? 160 : 600} step={1} value={layer.size} onChange={(size) => change({ size })} />
            <Slider label={["Turn", "الدوران"]} min={-180} max={180} step={1} value={layer.turn} onChange={(turn) => change({ turn })} />
            <Slider label={["Strength", "الوضوح"]} min={0.1} max={1} value={layer.fade} onChange={(fade) => change({ fade })} />
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={i === layers.length - 1} onClick={() => shift(1)} className={plainButton}><FaArrowUp size={12} aria-hidden="true" /> {t(["Forward", "للأمام"])}</button>
            <button type="button" disabled={i === 0} onClick={() => shift(-1)} className={plainButton}><FaArrowDown size={12} aria-hidden="true" /> {t(["Back", "للخلف"])}</button>
            <button type="button" onClick={() => add(layer.type, { ...layer, x: layer.x + 14, y: layer.y + 14 })} className={plainButton}><FaClone size={12} aria-hidden="true" /> {t(["Copy", "نسخ"])}</button>
            <button type="button" onClick={() => { onChange(layers.filter((l) => l.id !== chosen)); onChoose(null); }} className={plainButton}><FaTrash size={12} aria-hidden="true" /> {t(["Remove", "إزالة"])}</button>
          </div>
        </div>
      )}
    </div>
  );
};
