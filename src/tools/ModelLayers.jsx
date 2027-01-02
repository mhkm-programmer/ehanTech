import { useState } from "react";
import { FaChevronDown, FaClone, FaEye, FaEyeSlash, FaLock, FaLockOpen, FaObjectGroup, FaTrash } from "react-icons/fa";
import { partName, sizeText, small, thingName } from "./modelWords";
import { classes } from "./controls";
import { TextField } from "./ui";
import { wholeSize } from "./modelParts";
import { t } from "../i18n";

const { iconButton: icon, focus } = classes;

/** Hide, lock and delete, for a product or one of its parts. */
const Buttons = ({ parts, name, onSet, onDrop }) => {
  const [hidden, locked] = [parts.every((p) => p.hidden), parts.every((p) => p.locked)];
  const Lock = locked ? FaLock : FaLockOpen;
  const Eye = hidden ? FaEyeSlash : FaEye;
  return (
    <>
      <button type="button" aria-label={hidden ? t([`Show ${name}`, `إظهار ${name}`]) : t([`Hide ${name}`, `إخفاء ${name}`])} onClick={() => onSet(parts, { hidden: !hidden || undefined })} className={icon}><Eye size={15} aria-hidden="true" /></button>
      <button type="button" aria-label={locked ? t([`Unlock ${name}`, `إلغاء قفل ${name}`]) : t([`Lock ${name}`, `قفل ${name}`])} onClick={() => onSet(parts, { locked: !locked || undefined })} className={`${icon} ${locked ? "!text-maroon" : ""}`}><Lock size={13} aria-hidden="true" /></button>
      <button type="button" aria-label={t([`Delete ${name}`, `حذف ${name}`])} disabled={locked} onClick={() => onDrop(parts)} className={icon}><FaTrash size={13} aria-hidden="true" /></button>
    </>
  );
};

/** Everything in the 3D design: each product, and inside it each part. `things` is a list of [key, parts]. */
const ModelLayers = ({ things, ids, onChoose, onSet, onDrop, onCopy, onMerge, onSplit, onLine, onClear }) => {
  const [open, setOpen] = useState(null);
  if (!things.length) return <p className="text-gray-700">{t(["Nothing here yet. Add a product first.", "لا يوجد شيء بعد. أضف منتجاً أولاً."])}</p>;
  const picked = things.filter(([, parts]) => parts.every((p) => ids.includes(p.id)));
  const chosen = picked.flatMap(([, parts]) => parts);
  const free = chosen.length > 0 && chosen.some((p) => !p.locked);
  const toggle = (parts) => onChoose(parts.every((p) => ids.includes(p.id)) ? ids.filter((id) => !parts.some((p) => p.id === id)) : [...new Set([...ids, ...parts.map((p) => p.id)])]);
  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-gray-700">{t(["Tick several products to work on them together. The arrow shows the parts inside.", "حدد عدة منتجات للعمل عليها معاً. السهم يعرض القطع الداخلية."])}</p>
      <ul className="border-y border-gray-200 divide-y divide-gray-200">
        {things.map(([key, parts]) => {
          const name = thingName(parts);
          const on = parts.every((p) => ids.includes(p.id));
          return (
            <li key={key} className={on ? "bg-limestone" : ""}>
              <div className="flex items-center">
                <label className="w-10 h-12 shrink-0 grid place-items-center cursor-pointer"><input type="checkbox" checked={on} onChange={() => toggle(parts)} aria-label={t([`Choose ${name}`, `اختيار ${name}`])} className="w-5 h-5 accent-maroon" /></label>
                <button type="button" aria-pressed={on} onClick={() => onChoose(parts.map((p) => p.id))} className={`flex-1 min-w-0 min-h-[48px] py-1 text-start ${parts.every((p) => p.hidden) ? "opacity-50" : ""} ${focus}`}>
                  <span className="block text-sm font-semibold text-ink truncate">{name}</span>
                  <bdi dir="ltr" className="block text-xs text-gray-600">{sizeText(wholeSize(parts))}</bdi>
                </button>
                <Buttons parts={parts} name={name} onSet={onSet} onDrop={onDrop} />
                {parts.length > 1 ? <button type="button" aria-expanded={open === key} aria-label={t([`Parts of ${name}`, `قطع ${name}`])} onClick={() => setOpen(open === key ? null : key)} className={icon}><FaChevronDown size={12} aria-hidden="true" className={open === key ? "rotate-180" : ""} /></button> : <span className="w-10 shrink-0" />}
              </div>
              {open === key && (
                <ul className="ps-6 pb-2 bg-white max-h-72 overflow-y-auto relative">
                  {parts.map((p) => (
                    <li key={p.id} className={`flex items-center ${ids.length === 1 && ids[0] === p.id ? "bg-limestone" : ""}`}>
                      <span aria-hidden="true" className="w-5 h-5 me-2 shrink-0 rounded ring-1 ring-black/15" style={{ backgroundColor: p.colour }} />
                      <button type="button" onClick={() => onChoose([p.id])} className={`flex-1 min-w-0 min-h-[40px] text-sm text-start truncate text-gray-800 hover:text-maroon ${p.hidden ? "opacity-50" : ""} ${focus}`}>{partName(p)}</button>
                      <Buttons parts={[p]} name={partName(p)} onSet={onSet} onDrop={onDrop} />
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
      {picked.length === 1 && <TextField key={picked[0][0]} label={["Name in the list", "الاسم في القائمة"]} maxLength={40} value={thingName(chosen)} onChange={(v) => onSet(chosen, chosen.length > 1 ? { of: [v, v] } : { name: [v, v] }, "name")} />}
      {picked.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={onCopy} className={small}><FaClone size={13} aria-hidden="true" /> {t(["Copy", "نسخ"])}</button>
          <button type="button" disabled={!free} onClick={() => onLine("front", true)} className={small}>{t(["To the front", "إلى الأمام"])}</button>
          <button type="button" disabled={!free} onClick={() => onLine("back", true)} className={small}>{t(["To the back", "إلى الخلف"])}</button>
          {picked.length > 1 && <button type="button" disabled={!free} onClick={onMerge} className={small}><FaObjectGroup size={13} aria-hidden="true" /> {t(["Merge into one", "دمج في واحد"])}</button>}
          {picked.length === 1 && chosen.length > 1 && <button type="button" disabled={!free} onClick={onSplit} className={small}><FaObjectGroup size={13} aria-hidden="true" /> {t(["Separate the parts", "افصل القطع"])}</button>}
        </div>
      )}
      {onClear && <button type="button" onClick={onClear} className={`${small} self-start`}>{t(["Clear all", "مسح الكل"])}</button>}
    </div>
  );
};

export default ModelLayers;
