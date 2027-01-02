// Ways to cut, open up and add to the parts of a 3D design; see partTools.js.

import { useState } from "react";
import { FaCut, FaPlus } from "react-icons/fa";
import { components, fills } from "./partTools";
import { kinds } from "./modelParts";
import { round, small } from "./modelWords";
import { Slider, Stepper, LateField } from "./controls";
import { SelectField } from "./ui";
import { t } from "../i18n";

const chip = (on) => `min-h-[40px] px-3 rounded-md border text-sm font-semibold transition-colors ${on ? "bg-maroon border-maroon text-white" : "bg-white border-gray-300 text-gray-800 hover:border-maroon hover:text-maroon"}`;
const axes = [[0, ["Side by side", "يمين ويسار"]], [1, ["Top and bottom", "أعلى وأسفل"]], [2, ["Front and back", "أمام وخلف"]]];

/** Cuts what is chosen: into equal pieces, or in two at any place. `size` is its width, height and depth. */
export const CutBox = ({ size, onCut }) => {
  const [axis, setAxis] = useState(0);
  const [way, setWay] = useState("equal");
  const [count, setCount] = useState(2);
  const [gap, setGap] = useState(0);
  const [share, setShare] = useState(0.5);
  return (
    <div className="flex flex-col gap-3">
      <div role="group" aria-label={t(["Which way to cut", "اتجاه التقسيم"])} className="flex flex-wrap gap-2">
        {axes.map(([k, name]) => <button key={k} type="button" aria-pressed={axis === k} onClick={() => setAxis(k)} className={chip(axis === k)}>{t(name)}</button>)}
      </div>
      <div role="group" aria-label={t(["Pieces", "الأجزاء"])} className="flex flex-wrap gap-2">
        <button type="button" aria-pressed={way === "equal"} onClick={() => setWay("equal")} className={chip(way === "equal")}>{t(["Equal pieces", "أجزاء متساوية"])}</button>
        <button type="button" aria-pressed={way === "place"} onClick={() => setWay("place")} className={chip(way === "place")}>{t(["Two pieces, anywhere", "جزآن من أي مكان"])}</button>
      </div>
      {way === "equal"
        ? <div className="flex flex-wrap items-end gap-4"><Stepper label={["Pieces", "الأجزاء"]} value={count} min={2} max={20} onChange={setCount} /><div className="w-32"><LateField label={["Gap", "الفراغ"]} value={gap} min={0} max={500} onChange={setGap} /></div></div>
        : <Slider label={[`${round(size[axis] * share)} cm and ${round(size[axis] * (1 - share))} cm`, `${round(size[axis] * share)} سم و${round(size[axis] * (1 - share))} سم`]} min={0.05} max={0.95} step={0.01} value={share} onChange={setShare} />}
      <button type="button" onClick={() => onCut(way === "equal" ? { axis, count, gap } : { axis, share })} className={`${small} self-start`}><FaCut size={13} aria-hidden="true" /> {t(["Cut it", "قسّمها"])}</button>
    </div>
  );
};

/** Cuts an opening in a board. */
export const OpeningBox = ({ size: [w, h], onOpening }) => {
  const [hole, setHole] = useState({ w: round(w / 2), h: round(h / 2), x: round(w / 4), y: round(h / 4), fill: "" });
  const field = (key, label, max) => <LateField label={label} value={hole[key]} min={key === "x" || key === "y" ? 0 : 0.5} max={round(max)} onChange={(n) => setHole({ ...hole, [key]: n })} />;
  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-2">
        {field("w", ["Width", "العرض"], w)}{field("h", ["Height", "الارتفاع"], h)}
        {field("x", ["From the left", "من اليسار"], w)}{field("y", ["From the bottom", "من الأسفل"], h)}
      </div>
      <SelectField label={["Close it with", "تُغلق بـ"]} value={hole.fill} options={fills} onChange={(fill) => setHole({ ...hole, fill })} />
      <button type="button" onClick={() => onOpening(hole)} className={`${small} self-start`}><FaCut size={13} aria-hidden="true" /> {t(["Make the opening", "افتحها"])}</button>
    </div>
  );
};

/** Ready components that are put on what is chosen. */
export const ComponentShelf = ({ onAdd }) => (
  <div className="flex flex-col gap-3">
  <div className="flex flex-wrap gap-1.5">
    {components.map(([key, name]) => <button key={key} type="button" onClick={() => onAdd(key)} className={`${small} !min-h-[38px]`}><FaPlus size={10} aria-hidden="true" /> {t(name)}</button>)}
  </div>
  <p className="text-sm font-medium text-gray-700">{t(["Or any shape, put on top of it", "أو أي شكل يوضع فوقه"])}</p>
  <div className="flex flex-wrap gap-1.5">
    {kinds.map(([key, name]) => <button key={key} type="button" onClick={() => onAdd(`own:${key}`)} className={`${small} !min-h-[38px]`}>{t(name)}</button>)}
  </div>
  </div>
);
