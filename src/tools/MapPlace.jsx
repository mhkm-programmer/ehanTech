import { useState } from "react";
import { FaCamera, FaCheck, FaPalette, FaPen, FaPlus, FaTrashAlt } from "react-icons/fa";
import { inks } from "./mapItems";
import { MOST_OWN, marksOf } from "./visitMap";
import { FileButton, TextField, plainButton } from "./ui";
import { t } from "../i18n";

/**
 * The colours with a meaning: "I went", "I am preparing", "I plan to go" and those of the person's own.
 * With `onEdit` each can get another name and colour, and more can be added.
 */
export const MarkPicker = ({ map, value, onPick, onEdit, onAdd, onRemove, label }) => {
  const [open, setOpen] = useState(false);
  const all = marksOf(map), now = all.find((m) => m.key === value), own = map.extra?.some((m) => m.key === value);
  return (
    <div>
      <div role="group" aria-label={t(label)} className="grid grid-cols-2 gap-2">
        {all.map((m) => {
          const on = m.key === value;
          return <button key={m.key} type="button" aria-pressed={on} onClick={() => onPick(m.key)} style={on ? { background: m.color, borderColor: m.color } : { borderColor: m.color }} className={`min-h-[48px] px-3 flex items-center gap-2.5 rounded-md border-2 text-start text-[15px] font-semibold leading-tight focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${on ? "text-white" : "bg-white text-ink"}`}><span aria-hidden="true" className="w-6 h-6 shrink-0 rounded-full border-2 border-white grid place-items-center" style={{ background: m.color }}>{on && <FaCheck size={10} />}</span><span className="min-w-0 break-words">{t(m.label)}</span></button>;
        })}
        {onAdd && (map.extra || []).length < MOST_OWN && <button type="button" onClick={() => { onAdd(); setOpen(true); }} className="min-h-[48px] px-3 flex items-center gap-2.5 rounded-md border-2 border-dashed border-gray-400 text-start text-[15px] font-semibold text-gray-800 hover:border-ink"><FaPlus size={13} aria-hidden="true" /> {t(["Add my own colour", "أضف لوناً خاصاً"])}</button>}
      </div>
      {onEdit && now && (open ? (
        <div className="mt-3 p-3 rounded-md border border-gray-300 space-y-3">
          <TextField label={["Name of this colour", "اسم هذا اللون"]} value={t(now.label)} maxLength={24} onChange={(name) => onEdit(value, { label: name })} />
          <Inks value={now.color} onPick={(c) => onEdit(value, { color: c })} />
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setOpen(false)} className={plainButton}>{t(["Done", "تم"])}</button>
            {own && <button type="button" onClick={() => { setOpen(false); onRemove(value); }} className={`${plainButton} !text-maroon`}><FaTrashAlt size={13} aria-hidden="true" /> {t(["Delete this colour", "احذف هذا اللون"])}</button>}
          </div>
        </div>
      ) : <button type="button" onClick={() => setOpen(true)} className="mt-2 min-h-[44px] inline-flex items-center gap-2 font-semibold text-maroon underline underline-offset-4"><FaPen size={12} aria-hidden="true" /> {t([`Change the name or colour of “${t(now.label)}”`, `غيّر اسم أو لون «${t(now.label)}»`])}</button>)}
    </div>
  );
};

/** A row of colours: one for each place, or the colour the next places get. `value` is "" when it comes by itself. */
export const Inks = ({ value, onPick, auto }) => (
  <div role="group" aria-label={t(["Colour", "اللون"])} className="flex flex-wrap items-center gap-2">
    {auto && <button type="button" aria-pressed={!value} onClick={() => onPick("")} className={`min-h-[40px] px-3 rounded-full border text-sm font-semibold ${value ? "border-gray-300 text-ink hover:border-ink" : "border-ink bg-ink text-white"}`}>{t(["Automatic", "تلقائي"])}</button>}
    {inks.map(([c, name]) => <button key={c} type="button" title={t(name)} aria-label={t(name)} aria-pressed={value === c} onClick={() => onPick(c)} style={{ background: c }} className={`w-10 h-10 grid place-items-center rounded-full text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${value === c ? "ring-2 ring-offset-2 ring-ink" : ""}`}>{value === c && <FaCheck size={13} aria-hidden="true" />}</button>)}
    <label className="relative w-10 h-10 grid place-items-center rounded-full border-2 border-dashed border-gray-400 text-gray-700 cursor-pointer hover:border-ink hover:text-ink" style={value && !inks.some(([c]) => c === value) ? { background: value, color: "#fff", borderStyle: "solid" } : undefined}>
      <FaPalette size={15} aria-hidden="true" /><input type="color" aria-label={t(["Any other colour", "أي لون آخر"])} value={value || "#8A1538"} onChange={(e) => onPick(e.target.value)} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
    </label>
  </div>
);

/** The trip photos on the map: round at the place, or filling the whole area. */
export const PhotoPins = ({ pins, r }) => pins.map(({ id, at, color, photo }) => (
  <g key={id} pointerEvents="none" transform={`translate(${at[0]} ${at[1]})`}>
    <clipPath id={`trip-${id}`}><circle r={r} /></clipPath>
    <circle r={r * 1.16} fill="#fff" /><image href={photo.image} x={-r} y={-r} width={r * 2} height={r * 2} preserveAspectRatio="xMidYMid slice" clipPath={`url(#trip-${id})`} /><circle r={r * 1.08} fill="none" stroke={color} strokeWidth={r * 0.16} />
  </g>
));
export const PhotoFills = ({ pins, shapes }) => pins.map(({ id, photo }) => (
  <g key={id} pointerEvents="none">
    <pattern id={`fill-${id}`} width="1" height="1" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice"><image href={photo.image} width="100" height="100" preserveAspectRatio="xMidYMid slice" /></pattern>
    <path d={shapes[id]} fill={`url(#fill-${id})`} />
  </g>
));

/** Colour and photo of one place. */
export const PlaceLook = ({ map, place, onMark, onColor, onPhoto, onFill, onDrop, own }) => (
  <div className="mt-4 space-y-3">
    {map.by === "plan" && <MarkPicker map={map} value={place.paint ? "" : place.mark} onPick={onMark} label={["This place", "هذا المكان"]} />}
    <details>
      <summary className="min-h-[40px] flex items-center cursor-pointer font-semibold text-maroon">{t(["Another colour, only for this place", "لون آخر لهذا المكان فقط"])}</summary>
      <div className="mt-2"><Inks auto value={place.paint || ""} onPick={onColor} /></div>
    </details>
    <div className="flex flex-wrap items-center gap-2">
      {place.photo && <img src={place.photo.image} alt="" className="w-14 h-14 rounded-md object-cover" />}
      <FileButton onFile={onPhoto} className={plainButton}><FaCamera size={15} aria-hidden="true" /> {place.photo ? t(["Another photo", "صورة أخرى"]) : t(["Add a trip photo", "أضف صورة الرحلة"])}</FileButton>
      {place.photo && !own && <button type="button" aria-pressed={!!place.photo.fill} onClick={onFill} className={plainButton}>{place.photo.fill ? t(["Small round photo", "صورة دائرية صغيرة"]) : t(["Fill the whole area", "املأ المنطقة كلها"])}</button>}
      {place.photo && <button type="button" onClick={onDrop} aria-label={t(["Delete the photo", "حذف الصورة"])} className={`${plainButton} !px-3 !text-maroon`}><FaTrashAlt size={14} aria-hidden="true" /></button>}
    </div>
  </div>
);

/** Every chosen place with its colour and photo, to change one by one. */
export const PlaceList = ({ map, places, colorFor, onOpen, onMark, onColor, onPhoto }) => (
  <ul className="mt-3 max-h-80 overflow-y-auto divide-y divide-gray-200 border-y border-gray-200" tabIndex={0} aria-label={t(["Your places", "أماكنك"])}>
    {places.map((p) => (
      <li key={p.id} className="flex items-center gap-2 py-1.5">
        <label className="relative w-10 h-10 shrink-0 rounded-md cursor-pointer focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-ink" style={{ background: colorFor(p) }}><input type="color" aria-label={`${t(["Colour", "اللون"])}: ${t(p.name)}`} value={colorFor(p)} onChange={(e) => onColor(p, e.target.value)} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" /></label>
        <button type="button" onClick={() => onOpen(p)} className="flex-1 min-w-0 min-h-[44px] px-1 text-start font-medium text-ink truncate hover:text-maroon">{t(p.name)}</button>
        {map.by === "plan" && <select aria-label={`${t(["Plan", "الخطة"])}: ${t(p.name)}`} value={p.paint ? "" : p.mark} onChange={(e) => onMark(p, e.target.value)} className="shrink-0 w-[7.5rem] min-h-[44px] px-2 rounded-md border border-gray-300 bg-white text-sm text-ink focus:outline-none focus:border-maroon">{p.paint && <option value="">{t(["Own colour", "لون خاص"])}</option>}{marksOf(map).map((m) => <option key={m.key} value={m.key}>{t(m.label)}</option>)}</select>}
        <FileButton onFile={(file) => onPhoto(p, file)} className="w-11 h-11 shrink-0 grid place-items-center rounded-md border border-gray-300 text-gray-700 overflow-hidden hover:border-maroon hover:text-maroon">{p.photo ? <img src={p.photo.image} alt="" className="w-full h-full object-cover" /> : <FaCamera size={16} aria-hidden="true" />}<span className="sr-only">{t(["Photo", "صورة"])}: {t(p.name)}</span></FileButton>
      </li>
    ))}
  </ul>
);
