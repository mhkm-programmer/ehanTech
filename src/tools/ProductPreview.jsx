import { useEffect, useMemo, useRef, useState } from "react";
import { FaPlus, FaTimes } from "react-icons/fa";
import ModelPlayer from "./ModelPlayer";
import StyleRow from "./StyleRow";
import { movesFor } from "./modelMoves";
import { restyle } from "./modelStyles";
import { wholeSize } from "./modelParts";
import { CM } from "./modelWords";
import { plainButton, primaryButton } from "./ui";
import { t } from "../i18n";

/** A product of the library playing in 3D, to look at and colour before it is added. */
const ProductPreview = ({ item, onAdd, onClose }) => {
  const dialog = useRef(null);
  const [style, setStyle] = useState(null);
  const [move, setMove] = useState("tour");
  const plain = useMemo(() => item.make(), [item]);
  const parts = useMemo(() => (style ? restyle(plain, style) : plain), [plain, style]);
  useEffect(() => { const box = dialog.current; box.showModal(); return () => box.close(); }, []);
  return (
    <dialog ref={dialog} onCancel={(e) => { e.preventDefault(); onClose(); }} aria-label={t(item.name)} className="w-[min(94vw,860px)] max-h-[94dvh] p-0 rounded bg-white text-ink backdrop:bg-ink/70">
      <div className="flex items-center justify-between gap-4 px-4 sm:px-6 py-3 border-b border-gray-200">
        <h2 className="text-xl font-bold">{t(item.name)} <bdi dir="ltr" className="inline-block whitespace-nowrap text-base font-normal text-gray-600">{wholeSize(parts).map(Math.round).join(" × ")} {t(CM)}</bdi></h2>
        <button type="button" onClick={onClose} aria-label={t(["Close", "إغلاق"])} className={`${plainButton} !px-3.5`}><FaTimes size={15} aria-hidden="true" /></button>
      </div>
      <div className="p-4 sm:p-6 flex flex-col gap-4">
        <ModelPlayer parts={parts} place={item.place || "studio"} move={move} className="h-[42dvh]" />
        <div className="flex flex-wrap gap-2">
          {movesFor(parts).filter(([key]) => key !== "colours").map(([key, name]) => <button key={key} type="button" aria-pressed={move === key} onClick={() => setMove(key)} className={`min-h-[44px] px-3.5 rounded-md border text-sm font-semibold ${move === key ? "bg-maroon border-maroon text-white" : "bg-white border-gray-300 text-gray-800 hover:border-maroon"}`}>{t(name)}</button>)}
        </div>
        <div>
          <h3 className="mb-2 font-bold">{t(["Colour style", "نمط الألوان"])}</h3>
          <StyleRow value={style} onPick={(key) => setStyle(key === style ? null : key)} />
        </div>
        <button type="button" onClick={() => { onAdd(parts); onClose(); }} className={`${primaryButton} self-start`}><FaPlus size={13} aria-hidden="true" /> {t(["Add to my design", "أضف إلى تصميمي"])}</button>
      </div>
    </dialog>
  );
};

export default ProductPreview;
