import { useState } from "react";
import { FaCompressArrowsAlt, FaImage, FaObjectGroup, FaRedoAlt, FaSquare, FaUndoAlt } from "react-icons/fa";
import { boundsOfAll, kinds, lookOf, looks, ways, wholeSize } from "./modelParts";
import { FileButton, SelectField, TextField, photoError, photoToCanvas, plainButton } from "./ui";
import { Tick } from "./controls";
import { t } from "../i18n";

export const CM = ["cm", "سم"];
export const small = `${plainButton} !px-3 text-sm`;
export const round = (n) => Math.round(n * 10) / 10;
export const partName = (p) => t(p.name || kinds.find(([k]) => k === p.kind)[1]);

/** A number that is taken when it makes sense, and put back when it does not. */
const Amount = ({ label, value, onChange, min = 0.1, max = 3000, unit = CM }) => {
  const [text, setText] = useState(null); // what is being typed
  return (
    <label className="block min-w-0 text-sm font-medium text-gray-700">
      {t(label)}
      <span className="relative block mt-1">
        <input
          type="number" inputMode="decimal" dir="ltr" step="any" value={text ?? round(value)}
          onChange={(e) => { setText(e.target.value); const n = Number(e.target.value); if (e.target.value !== "" && n >= min && n <= max) onChange(n); }}
          onBlur={() => setText(null)}
          className={`w-full min-h-[44px] ps-3 ${unit ? "pe-9" : "pe-2"} rounded-md border border-gray-300 bg-white text-base text-ink focus:outline-none focus:border-maroon focus:ring-2 focus:ring-maroon/20`}
        />
        {unit && <span className="absolute end-2.5 inset-y-0 flex items-center text-xs text-gray-500 pointer-events-none">{t(unit)}</span>}
      </span>
    </label>
  );
};
const Fold = ({ title, children, open }) => (
  <details open={open} className="border-t border-gray-200 pt-1">
    <summary className="min-h-[44px] flex items-center cursor-pointer font-semibold text-ink">{t(title)}</summary>
    <div className="pb-2 flex flex-col gap-3">{children}</div>
  </details>
);
const sizeNames = [["Width", "العرض"], ["Height", "الارتفاع"], ["Depth", "العمق"]];
const spotNames = [["Left, right", "يمين ويسار"], ["From floor", "عن الأرض"], ["Front, back", "أمام وخلف"]];
const grids = [
  ["copy", ["Copies of it", "نسخ منها"]],
  ["split", ["Cut it into pieces", "تقسيمها إلى أجزاء"]],
  ["boards", ["Shelves and uprights inside", "رفوف وقواطع داخلها"]],
];

/** The materials and colours used in what is chosen; changing one changes every part that has it. */
const Colours = ({ chosen, onChange }) => {
  const [at, setAt] = useState(0);
  const used = [...new Map(chosen.map((p) => [`${p.look} ${p.colour}`, p])).values()];
  const now = used[Math.min(at, used.length - 1)];
  const set = (values, key) => onChange((p) => (p.look === now.look && p.colour === now.colour ? { ...p, ...values } : p), key);
  return (
    <div>
      <p className="text-sm font-medium text-gray-700">{t(["Material and colour", "الخامة واللون"])}</p>
      {used.length > 1 && (
        <div role="group" aria-label={t(["Colours in it", "الألوان المستخدمة"])} className="mt-2 flex flex-wrap gap-2">
          {used.map((p, i) => <button key={i} type="button" aria-pressed={p === now} aria-label={`${t(lookOf(p.look)[1])} ${p.colour}`} title={t(lookOf(p.look)[1])} onClick={() => setAt(i)} className={`w-10 h-10 rounded-full border-4 ${p === now ? "border-maroon" : "border-white ring-1 ring-gray-300"}`} style={{ backgroundColor: p.colour }} />)}
        </div>
      )}
      <div className="mt-2 flex flex-wrap gap-1.5 max-h-52 overflow-y-auto relative">
        {looks.map(([key, label, colour]) => (
          <button key={key} type="button" aria-pressed={now.look === key} onClick={() => set({ look: key, colour })} className={`min-h-[38px] inline-flex items-center gap-2 px-2 rounded-md border text-sm ${now.look === key ? "border-maroon ring-1 ring-maroon font-semibold" : "border-gray-300 hover:border-maroon"}`}>
            <span aria-hidden="true" className="w-5 h-5 rounded ring-1 ring-black/15" style={{ backgroundColor: colour }} /> {t(label)}
          </button>
        ))}
      </div>
      <label className="mt-3 inline-flex items-center gap-3 text-sm font-medium text-gray-700">{t(["Your own colour", "لون من اختيارك"])}<input type="color" value={now.colour} onChange={(e) => set({ colour: e.target.value }, `colour ${now.look}`)} className="w-14 h-10 rounded border border-gray-300 bg-white" /></label>
    </div>
  );
};

/** Changes what is chosen: one part, or several together. */
const ModelEdit = ({ chosen, onChange, onStretch, onTurn, onDrop, onGrid, onOpens, onMerge, onSplit, onJoin }) => {
  const [grid, setGrid] = useState({ way: "copy", columns: 3, rows: 1, lines: 1, gap: 5 });
  const [bad, setBad] = useState(false);
  if (!chosen.length) return <p className="text-gray-600">{t(["Tap a product in the design to change it. Tap it again to choose one of its parts.", "اضغط على منتج في التصميم لتعديله، واضغط مرة أخرى لاختيار قطعة منه."])}</p>;
  const one = chosen.length === 1 ? chosen[0] : null;
  const size = one ? one.size : wholeSize(chosen);
  const [min, max] = boundsOfAll(chosen);
  const at = one ? one.at : [(min[0] + max[0]) / 2, min[1], (min[2] + max[2]) / 2];
  const merged = chosen.every((p) => p.group && p.group === chosen[0].group);
  const opener = chosen.find((p) => p.opens);
  const set = (values, key) => onChange((p) => ({ ...p, ...values }), key);
  const addArt = async (file) => {
    try {
      const picture = await photoToCanvas(file, 640);
      let art = picture.toDataURL("image/webp", 0.86);
      if (art.length > 800000) art = picture.toDataURL("image/jpeg", 0.8);
      setBad(false);
      set({ art, fill: one.fill ?? ["frame", "paper"].includes(one.look) });
    } catch {
      setBad(true);
    }
  };
  return (
    <div className="flex flex-col gap-4">
      {one
        ? <TextField label={["Part", "القطعة"]} maxLength={40} value={partName(one)} onChange={(v) => set({ name: [v, v] }, "name")} />
        : <p className="font-bold text-ink">{merged && chosen[0].of ? t(chosen[0].of) : t([`${chosen.length} parts chosen`, `${chosen.length} قطع مختارة`])}</p>}
      {!one && (
        <div className="flex flex-wrap gap-2">
          {merged
            ? <button type="button" onClick={onSplit} className={small}><FaObjectGroup size={13} aria-hidden="true" /> {t(["Separate the parts", "افصل القطع"])}</button>
            : <button type="button" onClick={onMerge} className={small}><FaObjectGroup size={13} aria-hidden="true" /> {t(["Merge into one product", "ادمجها في منتج واحد"])}</button>}
          {chosen.length < 9 && <button type="button" onClick={onJoin} className={small}><FaSquare size={12} aria-hidden="true" /> {t(["Make one solid board", "اجعلها لوحاً واحداً"])}</button>}
        </div>
      )}
      <div className="grid grid-cols-3 gap-2">
        {sizeNames.map((label, i) => <Amount key={i} label={label} value={size[i]} onChange={(n) => (one ? onChange((p) => ({ ...p, size: p.size.map((s, k) => (k === i ? n : s)) }), `size ${i}`) : onStretch(i, n))} />)}
        {spotNames.map((label, i) => <Amount key={i} label={label} min={i === 1 ? 0 : -3000} value={at[i]} onChange={(n) => onChange((p) => ({ ...p, at: p.at.map((s, k) => (k === i ? Math.max(s + n - at[i], i === 1 ? 0 : -Infinity) : s)) }), `at ${i}`)} />)}
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => onTurn(-15)} className={small}><FaUndoAlt size={12} aria-hidden="true" /> 15°</button>
        <button type="button" onClick={() => onTurn(15)} className={small}><FaRedoAlt size={12} aria-hidden="true" /> 15°</button>
        <button type="button" onClick={() => onTurn(90)} className={small}><FaRedoAlt size={12} aria-hidden="true" /> 90°</button>
        <button type="button" onClick={onDrop} className={small}><FaCompressArrowsAlt size={13} aria-hidden="true" /> {t(["Set down on what is below", "أنزلها على ما تحتها"])}</button>
      </div>
      <Colours key={chosen[0].group || chosen[0].id} chosen={chosen} onChange={onChange} />
      {(one || (!merged && chosen.length < 9)) && <SelectField label={["How it opens", "طريقة الفتح"]} value={opener?.opens || ""} options={ways} onChange={onOpens} />}
      <Fold title={["Rows and columns", "الصفوف والأعمدة"]} open>
        <SelectField label={["Make", "أنشئ"]} value={grid.way} options={grids.filter(([k]) => k !== "split" || one)} onChange={(way) => setGrid({ ...grid, way })} />
        <div className={`grid ${grid.way === "copy" ? "grid-cols-2 min-[400px]:grid-cols-4" : grid.way === "split" ? "grid-cols-3" : "grid-cols-2"} gap-2`}>
          <Amount label={["Columns", "أعمدة"]} unit={null} min={1} max={30} value={grid.columns} onChange={(n) => setGrid({ ...grid, columns: Math.round(n) })} />
          <Amount label={["Rows", "صفوف"]} unit={null} min={1} max={30} value={grid.rows} onChange={(n) => setGrid({ ...grid, rows: Math.round(n) })} />
          {grid.way === "copy" && <Amount label={["Deep", "للخلف"]} unit={null} min={1} max={30} value={grid.lines} onChange={(n) => setGrid({ ...grid, lines: Math.round(n) })} />}
          {grid.way !== "boards" && <Amount label={["Gap", "الفراغ"]} min={0} max={1000} value={grid.gap} onChange={(gap) => setGrid({ ...grid, gap })} />}
        </div>
        <button type="button" disabled={grid.columns * grid.rows * (grid.way === "copy" ? grid.lines : 1) < 2} onClick={() => onGrid(one || grid.way !== "split" ? grid : { ...grid, way: "copy" })} className={`${small} self-start`}>{t(["Add rows and columns", "أضف الصفوف والأعمدة"])}</button>
      </Fold>
      {one && (
        <Fold title={["Words or picture on it", "كلمات أو صورة عليها"]} open={Boolean(one.text || one.art)}>
          <TextField label={["Words on the front", "الكلمات على الواجهة"]} rows={2} maxLength={120} value={one.text || ""} onChange={(text) => set({ text, ink: one.ink || "#1F1D24" }, "text")} />
          <div className="flex flex-wrap items-center gap-3">
            {one.text && <label className="inline-flex items-center gap-2 text-sm font-medium text-gray-700">{t(["Colour of the words", "لون الكلمات"])}<input type="color" value={one.ink || "#1F1D24"} onChange={(e) => set({ ink: e.target.value }, "ink")} className="w-12 h-10 rounded border border-gray-300 bg-white" /></label>}
            <FileButton onFile={addArt} className={small}><FaImage size={13} aria-hidden="true" /> {one.art ? t(["Change the picture", "تغيير الصورة"]) : t(["Add a logo or picture", "أضف شعاراً أو صورة"])}</FileButton>
            {one.art && <button type="button" onClick={() => set({ art: undefined, fill: undefined })} className={small}>{t(["Remove the picture", "إزالة الصورة"])}</button>}
          </div>
          {one.art && <Tick label={["The picture covers the whole front", "الصورة تغطي الواجهة كاملة"]} checked={Boolean(one.fill)} onChange={(fill) => set({ fill })} />}
          {bad && <p role="alert" className="text-red-700">{t(photoError)}</p>}
        </Fold>
      )}
    </div>
  );
};

export default ModelEdit;
