import { FaRedo, FaSearchMinus, FaSearchPlus, FaTrashAlt, FaUndo } from "react-icons/fa";
import { FONT, itemBox, onColor, textColors } from "./mapItems";
import { TextField, plainButton } from "./ui";
import { t } from "../i18n";

/** The words, photos and stickers on the map. The chosen one has a frame and a corner to pull. */
export const ItemsLayer = ({ items, chosen, px }) => items.map((o) => {
  const [w, h] = itemBox(o), on = chosen === o.id, pad = px * 5;
  return (
    <g key={o.id} data-item={o.id} transform={`translate(${o.x} ${o.y}) rotate(${o.turn || 0})`} className="cursor-move">
      <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="transparent" />
      {o.type === "photo" && (
        <>
          <clipPath id={`cut-${o.id}`}>{o.round ? <circle r={w / 2} /> : <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={o.size * 0.06} />}</clipPath>
          {o.round ? <circle r={w / 2 + o.size * 0.045} fill="#fff" /> : <rect x={-w / 2 - o.size * 0.045} y={-h / 2 - o.size * 0.045} width={w + o.size * 0.09} height={h + o.size * 0.09} rx={o.size * 0.09} fill="#fff" />}
          <image href={o.image} x={-w / 2} y={-h / 2} width={w} height={h} preserveAspectRatio="xMidYMid slice" clipPath={`url(#cut-${o.id})`} />
        </>
      )}
      {o.type === "sticker" && <text y={o.size * 0.35} fontSize={o.size} textAnchor="middle" style={{ fontFamily: "system-ui, sans-serif", userSelect: "none" }}>{o.text}</text>}
      {o.type === "text" && (
        <>
          {o.box && <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={o.size * 0.35} fill={o.color} />}
          <text y={o.size * 0.35} fontSize={o.size} fontWeight="700" textAnchor="middle" fill={o.box ? onColor(o.color) : o.color} stroke={o.box ? "none" : o.color === "#FFFFFF" ? "#1F1D24" : "#fff"} strokeWidth={o.box ? 0 : o.size * 0.22} strokeLinejoin="round" paintOrder="stroke" style={{ fontFamily: FONT, userSelect: "none" }}>{o.text}</text>
        </>
      )}
      {on && (
        <>
          <rect x={-w / 2 - pad} y={-h / 2 - pad} width={w + pad * 2} height={h + pad * 2} fill="none" stroke="#1F1D24" strokeWidth={px * 1.5} strokeDasharray={`${px * 5} ${px * 4}`} />
          <circle cx={w / 2 + pad} cy={h / 2 + pad} r={px * 9} fill="#1F1D24" stroke="#fff" strokeWidth={px * 2} />
          <circle data-handle={o.id} cx={w / 2 + pad * 2} cy={h / 2 + pad * 2} r={px * 18} fill="transparent" className="cursor-nwse-resize" />
        </>
      )}
    </g>
  );
});

/** What can be changed on the chosen word, photo or sticker. */
export const ItemPanel = ({ item, set, remove, done }) => {
  const names = { text: ["Your text", "نصك"], photo: ["Your photo", "صورتك"], sticker: ["Your sticker", "ملصقك"] };
  const step = `${plainButton} !px-3`;
  return (
    <div className="mt-3 p-4 rounded-md border-2 border-ink">
      <p className="font-bold text-ink">{t(names[item.type])} <span className="font-normal text-gray-700">{t(["Drag it to move it.", "اسحبه لتحريكه."])}</span></p>
      {item.type === "text" && (
        <div className="mt-3">
          <TextField label={["Write here", "اكتب هنا"]} value={item.text} maxLength={40} onChange={(text) => set({ text })} />
          <div role="group" aria-label={t(["Colour", "اللون"])} className="mt-3 flex flex-wrap items-center gap-2">
            {textColors.map((c) => <button key={c} type="button" aria-label={c} aria-pressed={item.color === c} onClick={() => set({ color: c })} style={{ background: c }} className={`w-11 h-11 rounded-full border border-gray-300 ${item.color === c ? "ring-2 ring-offset-2 ring-ink" : ""}`} />)}
            <button type="button" aria-pressed={!!item.box} onClick={() => set({ box: !item.box })} className={`${step} ${item.box ? "!bg-maroon !text-white !border-maroon" : ""}`}>{t(["Label", "خلفية"])}</button>
          </div>
        </div>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={() => set({ size: item.size / 1.2 })} className={step}><FaSearchMinus size={14} aria-hidden="true" /> {t(["Smaller", "أصغر"])}</button>
        <button type="button" onClick={() => set({ size: item.size * 1.2 })} className={step}><FaSearchPlus size={14} aria-hidden="true" /> {t(["Larger", "أكبر"])}</button>
        <button type="button" onClick={() => set({ turn: ((item.turn || 0) - 15) % 360 })} className={step}><FaUndo size={12} aria-hidden="true" /> {t(["Turn left", "لليسار"])}</button>
        <button type="button" onClick={() => set({ turn: ((item.turn || 0) + 15) % 360 })} className={step}><FaRedo size={12} aria-hidden="true" /> {t(["Turn right", "لليمين"])}</button>
        {item.type === "photo" && <button type="button" aria-pressed={item.round} onClick={() => set({ round: !item.round })} className={step}>{item.round ? t(["Square photo", "صورة مربعة"]) : t(["Round photo", "صورة دائرية"])}</button>}
        <button type="button" onClick={remove} className={`${step} !text-maroon`}><FaTrashAlt size={13} aria-hidden="true" /> {t(["Delete", "حذف"])}</button>
        <button type="button" onClick={done} className={`${step} ms-auto`}>{t(["Done", "تم"])}</button>
      </div>
    </div>
  );
};
