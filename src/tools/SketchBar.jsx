import { useState } from "react";
import { FaArrowsAlt, FaArrowsAltV, FaChevronLeft, FaChevronRight, FaDoorOpen, FaDrawPolygon, FaEraser, FaExpandArrowsAlt, FaFillDrip, FaRegCircle, FaRegSquare, FaRulerHorizontal, FaSync, FaThLarge } from "react-icons/fa";
import { looks } from "./modelParts";
import { partName, small } from "./modelWords";
import { t } from "../i18n";

const on = (yes) => `min-h-[44px] inline-flex items-center gap-2 px-3.5 rounded-md border text-sm font-semibold transition-colors ${yes ? "bg-maroon border-maroon text-white" : "bg-white border-gray-300 text-gray-800 hover:border-maroon hover:text-maroon"}`;

/** [key, name, icon, how it is used, the letter that takes it] */
export const sketchTools = [
  ["move", ["Move", "تحريك"], FaArrowsAlt, ["Drag a product over the floor. Tap it again to choose one part of it.", "اسحب المنتج على الأرض، واضغط عليه مرة أخرى لاختيار قطعة منه."], "m"],
  ["parts", ["Columns and rows", "الأعمدة والصفوف"], FaThLarge, ["Tap a door, drawer or shelf to change it. Slide over several to merge them, or drag the line between two.", "اضغط على باب أو درج أو رف لتغييره. مرّر فوق عدة أجزاء لدمجها، أو اسحب الخط بينها."], "g"],
  ["pull", ["Push and pull", "دفع وسحب"], FaExpandArrowsAlt, ["Drag any side to make it longer, wider or higher.", "اسحب أي جانب لتطويله أو توسيعه أو رفعه."], "p"],
  ["rect", ["Rectangle", "مستطيل"], FaRegSquare, ["Drag on the floor or on any side to draw a board, then pull it up.", "اسحب على الأرض أو على أي جانب لرسم لوح، ثم اسحبه للأعلى."], "r"],
  ["circle", ["Circle", "دائرة"], FaRegCircle, ["Drag from the middle to draw a circle, then pull it up.", "اسحب من المركز لرسم دائرة، ثم اسحبها للأعلى."], "c"],
  ["line", ["Line", "خط"], FaDrawPolygon, ["Tap the corners of any shape. Tap the first corner again to close it.", "اضغط على زوايا أي شكل، ثم اضغط الزاوية الأولى لإغلاقه."], "l"],
  ["turn", ["Rotate", "تدوير"], FaSync, ["Drag a product round. It stops at every 15 degrees.", "اسحب المنتج حول نفسه. يتوقف عند كل 15 درجة."], "q"],
  ["lift", ["Raise", "رفع"], FaArrowsAltV, ["Drag it up or down.", "اسحبه للأعلى أو للأسفل."], "u"],
  ["open", ["Open", "فتح"], FaDoorOpen, ["Tap a door, drawer or lid to open or close it.", "اضغط على باب أو درج أو غطاء لفتحه أو إغلاقه."], "o"],
  ["tape", ["Measure", "قياس"], FaRulerHorizontal, ["Tap two points to measure between them.", "اضغط على نقطتين لقياس المسافة بينهما."], "t"],
  ["paint", ["Paint", "تلوين"], FaFillDrip, ["Choose a material, then tap the parts to cover with it.", "اختر خامة ثم اضغط على القطع لتغطيتها بها."], "b"],
  ["erase", ["Erase", "ممحاة"], FaEraser, ["Tap a part to remove it.", "اضغط على قطعة لإزالتها."], "e"],
];

export const ToolRow = ({ tool, onTool }) => sketchTools.map(([key, label, Icon, , letter]) => (
  <button key={key} type="button" aria-pressed={tool === key} title={`${t(label)} (${letter.toUpperCase()})`} onClick={() => onTool(key)} className={on(tool === key)}><Icon size={13} aria-hidden="true" /> {t(label)}</button>
));

/** The materials to paint with. */
export const PaintRow = ({ paint, onPaint }) => (
  <div role="group" aria-label={t(["Material to paint with", "خامة التلوين"])} className="mb-2 p-2 rounded-md bg-white border border-gray-200 flex items-center gap-1.5 relative overflow-x-auto no-scrollbar">
    <label className="shrink-0 inline-flex items-center gap-2 pe-2 text-sm font-medium text-gray-700">{t(["Colour", "اللون"])}<input type="color" value={paint.colour} onChange={(e) => onPaint({ ...paint, colour: e.target.value })} className="w-11 h-9 rounded border border-gray-300 bg-white" /></label>
    {looks.map(([key, label, colour]) => <button key={key} type="button" aria-pressed={paint.look === key} onClick={() => onPaint({ look: key, colour })} className={`shrink-0 min-h-[40px] inline-flex items-center gap-2 px-2.5 rounded-md border text-sm ${paint.look === key ? "border-maroon ring-1 ring-maroon font-semibold" : "border-gray-300 hover:border-maroon"}`}><span aria-hidden="true" className="w-5 h-5 rounded ring-1 ring-black/15" style={{ backgroundColor: paint.look === key ? paint.colour : colour }} />{t(label)}</button>)}
  </div>
);

/** Sizes typed in one go, as in a drawing program. */
export const SizeBox = ({ hint, onSizes }) => {
  const [text, setText] = useState("");
  const [bad, setBad] = useState(false);
  const send = (e) => { e.preventDefault(); if (!text.trim()) return; const good = onSizes(text); setBad(!good); if (good) setText(""); };
  return (
    <form onSubmit={send} className="flex items-center gap-2">
      <label className="flex items-center gap-2 text-sm font-medium text-gray-700"><span className="whitespace-nowrap">{t(["Type sizes", "اكتب المقاسات"])}</span>
        <input dir="ltr" value={text} onChange={(e) => { setText(e.target.value); setBad(false); }} placeholder={hint} aria-invalid={bad} className={`w-36 min-h-[44px] px-3 rounded-md border bg-white text-ink focus:outline-none focus:border-maroon focus:ring-2 focus:ring-maroon/20 ${bad ? "border-red-600" : "border-gray-300"}`} />
      </label>
      <button type="submit" className={small}>{t(["Set", "تطبيق"])}</button>
    </form>
  );
};

/** Which part of the product is worked on, the ones before and after it, and what happens to the rest. */
export const PartBar = ({ parts, part, rest, onRest, onPart, onWhole }) => {
  const at = parts.findIndex((p) => p.id === part?.id);
  const go = (by) => onPart(parts[(at + by + parts.length) % parts.length].id);
  return (
    <div className="mb-2 p-2 rounded-md bg-white border border-maroon/40 flex flex-wrap items-center gap-2">
      <div className="flex items-center gap-1 min-w-0">
        <button type="button" aria-label={t(["Part before", "القطعة السابقة"])} onClick={() => go(-1)} className={`${small} !px-2.5`}><FaChevronLeft size={12} aria-hidden="true" className="rtl:rotate-180" /></button>
        <p className="min-w-0 px-1.5 text-sm"><strong className="block truncate max-w-[11rem] text-ink">{part ? partName(part) : t(["Several parts", "عدة قطع"])}</strong>{at >= 0 && <span className="text-gray-600">{t([`Part ${at + 1} of ${parts.length}`, `القطعة ${at + 1} من ${parts.length}`])}</span>}</p>
        <button type="button" aria-label={t(["Next part", "القطعة التالية"])} onClick={() => go(1)} className={`${small} !px-2.5`}><FaChevronRight size={12} aria-hidden="true" className="rtl:rotate-180" /></button>
      </div>
      <div role="group" aria-label={t(["The other parts", "القطع الأخرى"])} className="flex gap-1.5">
        {[["faint", ["Others pale", "الباقي باهت"]], ["alone", ["Only this part", "هذه القطعة فقط"]], ["all", ["Show all", "إظهار الكل"]]].map(([key, label]) => <button key={key} type="button" aria-pressed={rest === key} onClick={() => onRest(key)} className={`${on(rest === key)} !min-h-[40px] !px-2.5`}>{t(label)}</button>)}
      </div>
      <button type="button" onClick={onWhole} className={`${small} ms-auto`}>{t(["Whole product", "المنتج كاملاً"])}</button>
    </div>
  );
};

/** Every part of the product as a list to choose from. */
export const PartList = ({ parts, chosen, onPart }) => (
  <div className="mb-5 pb-4 border-b border-gray-200">
    <h3 className="font-bold text-ink">{t(["Parts of this product", "قطع هذا المنتج"])} ({parts.length})</h3>
    <p className="mt-1 text-sm text-gray-700">{t(["Choose one to change it by itself.", "اختر قطعة لتعديلها وحدها."])}</p>
    <div className="mt-2 max-h-44 overflow-y-auto relative flex flex-wrap gap-1.5">
      {parts.map((p, i) => <button key={p.id} type="button" aria-pressed={chosen.includes(p.id)} onClick={() => onPart(p.id)} className={`min-h-[40px] inline-flex items-center gap-2 px-2.5 rounded-md border text-sm ${chosen.length < parts.length && chosen.includes(p.id) ? "border-maroon ring-1 ring-maroon font-semibold" : "border-gray-300 hover:border-maroon"}`}><span aria-hidden="true" className="w-4 h-4 rounded-sm ring-1 ring-black/15" style={{ backgroundColor: p.colour }} />{i + 1}. {partName(p)}</button>)}
    </div>
  </div>
);
