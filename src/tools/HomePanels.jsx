// The side panels of the home designer: rooms, doors, what is chosen, and the outside.

import { useState } from "react";
import { FaArrowLeft, FaClone, FaCouch, FaCut, FaExchangeAlt, FaMinus, FaObjectGroup, FaPlus, FaRedoAlt, FaTrash, FaUndoAlt } from "react-icons/fa";
import ModelEdit from "./ModelEdit";
import ModelLayers from "./ModelLayers";
import { Slider, Stepper } from "./controls";
import { addCorner, besideHole, besideRoom, buildingParts, copyHole, copyRoom, dropCorner, growRoom, holeIn, mergeHoles, mergeRooms, mirrorRoom, pushWall, splitHole, splitRoom, turnRoom } from "./homeOps";
import ShapeBuilder from "./ShapeBuilder";
import StyleRow from "./StyleRow";
import { LateField } from "./controls";
import { boundsOfAll, kinds, lines, looks, lookOf } from "./modelParts";
import { partName, small } from "./modelWords";
import { SelectField, TextField } from "./ui";
import { areaOf, facades, grounds, holeKind, holeKinds, isRect, partsOf, roofs, roomKind, roomKinds, spanOf, wallKinds } from "./homes";
import { M2, square } from "./homeSheet";
import { times } from "./homeStage";
import { t } from "../i18n";

const chip = (on) => `min-h-[44px] px-3 rounded-md border text-sm font-semibold transition-colors ${on ? "bg-maroon border-maroon text-white" : "bg-white border-gray-300 text-gray-800 hover:border-maroon hover:text-maroon"}`;
const heading = "font-bold text-ink";
const Fold = ({ title, children, open }) => (
  <details open={open} className="border-t border-gray-200 pt-1">
    <summary className="min-h-[44px] flex items-center cursor-pointer font-semibold text-ink">{t(title)}</summary>
    <div className="pb-2 flex flex-col gap-3">{children}</div>
  </details>
);
const between = [["door", ["A door", "باب"]], ["double", ["A double door", "باب مزدوج"]], ["passage", ["An open passage", "فتحة مفتوحة"]], ["", ["Nothing", "لا شيء"]]];

/** Splits a room in equal rooms, or in two where the visitor wants. */
const RoomCut = ({ size, onCut }) => {
  const [axis, setAxis] = useState(0);
  const [count, setCount] = useState(2);
  const [share, setShare] = useState(0.5);
  const [door, setDoor] = useState("door");
  const metre = (n) => (Math.round(n) / 100).toFixed(2);
  return (
    <>
      <div className="flex flex-wrap gap-2">
        {[["Side by side", "يمين ويسار"], ["Front and back", "أمام وخلف"]].map((name, k) => <button key={k} type="button" aria-pressed={axis === k} onClick={() => setAxis(k)} className={chip(axis === k)}>{t(name)}</button>)}
      </div>
      <div className="flex flex-wrap items-end gap-4">
        <Stepper label={["Rooms", "الغرف"]} value={count} min={2} max={10} onChange={setCount} />
        <div className="flex-1 min-w-[9rem]"><SelectField label={["In the new wall", "في الجدار الجديد"]} value={door} options={between} onChange={setDoor} /></div>
      </div>
      {count === 2 && <Slider label={[`${metre(size[axis] * share)} m and ${metre(size[axis] * (1 - share))} m`, `${metre(size[axis] * share)} م و${metre(size[axis] * (1 - share))} م`]} min={0.1} max={0.9} step={0.01} value={share} onChange={setShare} />}
      <button type="button" onClick={() => onCut({ axis, count, between: door, ...(count === 2 && { at: Math.round(size[axis] * share) }) })} className={`${small} self-start`}><FaCut size={13} aria-hidden="true" /> {t(["Split the room", "قسّم الغرفة"])}</button>
    </>
  );
};

/** One wall of a room: what it is, its colour, where it stands and what is in it. */
const WallEdit = ({ room, side, onSide, onChange, onFloor, onHole }) => {
  const long = (i) => { const [p, q] = [room.points[i], room.points[(i + 1) % room.points.length]]; return Math.hypot(p[0] - q[0], p[1] - q[1]); };
  const own = room.sides?.[side] || {};
  const set = (values, key) => onChange({ sides: { ...room.sides, [side]: { ...own, ...values } } }, key);
  return (
    <>
      <div className="flex flex-wrap gap-1.5">
        {room.points.map((_, i) => <button key={i} type="button" aria-pressed={side === i} onClick={() => onSide(i)} className={chip(side === i)}>{t([`Wall ${i + 1}`, `جدار ${i + 1}`])} <bdi className="font-normal">{(long(i) / 100).toFixed(2)}</bdi></button>)}
      </div>
      {room.points[side] ? (
        <>
          <SelectField label={["This wall is", "هذا الجدار"]} value={own.as || ""} options={wallKinds} onChange={(as) => set({ as: as || undefined })} />
          <div className="flex flex-wrap gap-2">
            {[[10, "10"], [50, "50"]].flatMap(([n, text]) => [[n, [`Out ${text} cm`, `للخارج ${text} سم`]], [-n, [`In ${text} cm`, `للداخل ${text} سم`]]]).map(([by, name]) => <button key={by} type="button" onClick={() => onFloor((f) => pushWall(f, room.id, side, by))} className={small}>{t(name)}</button>)}
          </div>
          <div className="flex flex-wrap gap-2">
            {["door", "double", "sliding", "passage", "window", "glasswall"].map((kind) => <button key={kind} type="button" disabled={long(side) < 70 || own.as === "none"} onClick={() => onHole(holeIn({ rooms: [room] }, room.id, side, kind))} className={small}><FaPlus size={10} aria-hidden="true" /> {t(holeKind(kind)[1])}</button>)}
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => onChange(addCorner(room, side))} className={small}><FaCut size={13} aria-hidden="true" /> {t(["Split this wall in two", "قسّم الجدار إلى اثنين"])}</button>
            {room.points.length > 3 && <button type="button" onClick={() => onChange(dropCorner(room, side))} className={small}>{t(["Join it to the wall before", "ادمجه مع الجدار السابق"])}</button>}
          </div>
          <LookPicker label={["Colour of this wall", "لون هذا الجدار"]} value={own.look || room.wall} only={wallLooks} onChange={(look, key) => set({ look }, key && `side ${side}`)} />
          {own.look && <button type="button" onClick={() => set({ look: undefined })} className={`${small} self-start`}>{t(["Same as the other walls", "مثل بقية الجدران"])}</button>}
        </>
      ) : <p className="text-sm text-gray-700">{t(["Choose a wall here, or tap it on the plan or in 3D.", "اختر جداراً من هنا، أو اضغط عليه في المخطط أو العرض ثلاثي الأبعاد."])}</p>}
    </>
  );
};

/** Chooses a material and its colour. */
export const LookPicker = ({ label, value, only, swatches = [], onChange }) => (
  <fieldset>
    <legend className="text-sm font-medium text-gray-700">{t(label)}: <span className="text-ink">{t(lookOf(value[0])[1])}</span></legend>
    <div className="mt-2 flex flex-wrap gap-1.5">
      {swatches.map(([look, colour]) => <button key={look + colour} type="button" aria-label={`${t(lookOf(look)[1])} ${colour}`} title={t(lookOf(look)[1])} aria-pressed={value[0] === look && value[1] === colour} onClick={() => onChange([look, colour])} className={`w-10 h-10 rounded-full border-4 ${value[0] === look && value[1] === colour ? "border-maroon" : "border-white ring-1 ring-gray-300"}`} style={{ backgroundColor: colour }} />)}
      {looks.filter(([k]) => only.includes(k)).map(([key, name, colour]) => (
        <button key={key} type="button" aria-pressed={value[0] === key} onClick={() => onChange([key, colour])} className={`min-h-[38px] inline-flex items-center gap-2 px-2 rounded-md border text-sm ${value[0] === key ? "border-maroon ring-1 ring-maroon font-semibold" : "border-gray-300 hover:border-maroon"}`}>
          <span aria-hidden="true" className="w-5 h-5 rounded ring-1 ring-black/15" style={{ backgroundColor: colour }} /> {t(name)}
        </button>
      ))}
      <label className="inline-flex items-center gap-2 min-h-[38px] px-2 rounded-md border border-gray-300 text-sm">{t(["Colour", "اللون"])}<input type="color" value={value[1]} onChange={(e) => onChange([value[0], e.target.value], "colour")} className="w-8 h-7 border-0 bg-transparent" /></label>
    </div>
  </fieldset>
);
const floorLooks = ["oak", "walnut", "teak", "ash", "tile", "marble", "darkmarble", "granite", "stone", "fabric", "grass"];
const wallLooks = ["white", "paint", "tile", "marble", "brick", "stone", "oak", "walnut", "fabric", "gloss"];

/** Ways to add rooms, doors and windows. */
export const RoomsPanel = ({ kind, onKind, tool, onTool, onRoom, floor, onSelect }) => (
  <div className="flex flex-col gap-5">
    <div>
      <h3 className={heading}>{t(["Add a room", "أضف غرفة"])}</h3>
      <div className="mt-3"><SelectField label={["Kind of room", "نوع الغرفة"]} value={kind} options={roomKinds.map(([k, name]) => [k, name])} onChange={onKind} /></div>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={onRoom} className={small}><FaPlus size={12} aria-hidden="true" /> {t(["Add it beside the others", "أضفها بجانب الغرف"])}</button>
        <button type="button" aria-pressed={tool === "room"} onClick={() => onTool(tool === "room" ? "" : "room")} className={chip(tool === "room")}>{t(["Draw it on the plan", "ارسمها على المخطط"])}</button>
        <button type="button" aria-pressed={tool === "own"} onClick={() => onTool(tool === "own" ? "" : "own")} className={chip(tool === "own")}>{t(["Draw any shape", "ارسم أي شكل"])}</button>
      </div>
      {["room", "own"].includes(tool) && <p role="status" className="mt-2 text-sm text-gray-700">{tool === "room" ? t(["Drag on the plan from one corner to the other.", "اسحب على المخطط من زاوية إلى الزاوية المقابلة."]) : t(["Tap each corner. Tap the first one again to finish.", "اضغط على كل زاوية، ثم على الزاوية الأولى للإنهاء."])}</p>}
    </div>
    <div>
      <h3 className={heading}>{t(["Doors and windows", "الأبواب والنوافذ"])}</h3>
      <p className="mt-1 text-sm text-gray-700">{t(["Choose one, then tap a wall on the plan.", "اختر واحداً ثم اضغط على جدار في المخطط."])}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {holeKinds.map(([key, name]) => <button key={key} type="button" aria-pressed={tool === key} onClick={() => onTool(tool === key ? "" : key)} className={chip(tool === key)}>{t(name)}</button>)}
      </div>
    </div>
    {floor.rooms.length > 0 && (
      <div>
        <h3 className={heading}>{t(["Rooms on this floor", "غرف هذا الطابق"])}</h3>
        <ul className="mt-2">
          {floor.rooms.map((r) => <li key={r.id}><button type="button" onClick={() => onSelect({ kind: "room", id: r.id })} className="w-full py-2 flex items-center gap-3 text-start text-sm border-b border-gray-100 hover:text-maroon"><span className="w-4 h-4 rounded-sm border border-gray-300" style={{ backgroundColor: roomKind(r.kind)[5] }} aria-hidden="true" /><span className="flex-1">{t(r.name)}</span><span>{square(areaOf(r.points))} {t(M2)}</span></button></li>)}
        </ul>
      </div>
    )}
  </div>
);

const RoomEdit = ({ room, side, floor, onSide, onFloor, onHole, onFail, onSelect, onChange, onFurnish, onEmpty, onRemove }) => {
  const [x0, z0, x1, z1] = spanOf(room.points);
  const plain = isRect(room.points);
  const near = besideRoom(floor, room.id);
  const cut = (how) => { const made = splitRoom(floor, room.id, how); if (made) onFloor(() => made.floor); else onFail(["The rooms would be too small. Use fewer.", "ستكون الغرف صغيرة جداً. قلّل العدد."]); };
  const copy = () => { const made = copyRoom(floor, room.id); onFloor(() => made.floor); onSelect({ kind: "room", id: made.id }); };
  return (
    <div className="flex flex-col gap-5">
      <h3 className={heading}>{t(room.name)} <span className="font-normal text-gray-600">{square(areaOf(room.points))} {t(M2)}</span></h3>
      <div className="grid grid-cols-2 gap-3">
        <SelectField label={["Kind", "النوع"]} value={room.kind} options={roomKinds.map(([k, name]) => [k, name])} onChange={(kind) => { const [, name, , , walls] = roomKind(kind); onChange({ kind, name, walls }); }} />
        <TextField label={["Name", "الاسم"]} maxLength={30} value={t(room.name)} onChange={(v) => onChange({ name: [v, v] }, "name")} />
        {plain && <LateField key={`w${room.id}`} label={["Width", "العرض"]} value={Math.round(x1 - x0)} min={60} max={5000} onChange={(n) => onFloor((f) => pushWall(f, room.id, room.points.findIndex((p, i) => { const q = room.points[(i + 1) % 4]; return Math.abs(p[0] - x1) < 1 && Math.abs(q[0] - x1) < 1; }), n - (x1 - x0)))} />}
        {plain && <LateField key={`d${room.id}`} label={["Length", "الطول"]} value={Math.round(z1 - z0)} min={60} max={5000} onChange={(n) => onFloor((f) => pushWall(f, room.id, room.points.findIndex((p, i) => { const q = room.points[(i + 1) % 4]; return Math.abs(p[1] - z1) < 1 && Math.abs(q[1] - z1) < 1; }), n - (z1 - z0)))} />}
        <SelectField label={["Walls", "الجدران"]} value={room.walls} options={[["full", ["Full height", "بارتفاع كامل"]], ["rail", ["Glass railing", "درابزين زجاجي"]], ["none", ["Open, no walls", "مفتوحة بدون جدران"]]]} onChange={(walls) => onChange({ walls })} />
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={onFurnish} className={small}><FaCouch size={14} aria-hidden="true" /> {t(["Furnish it for me", "افرشها تلقائياً"])}</button>
        <button type="button" onClick={onEmpty} className={small}>{t(["Take out the furniture", "أزل الأثاث"])}</button>
        <button type="button" onClick={copy} className={small}><FaClone size={13} aria-hidden="true" /> {t(["Copy the room", "انسخ الغرفة"])}</button>
        <button type="button" onClick={() => onFloor((f) => growRoom(f, room.id, 1.1))} className={small}><FaPlus size={11} aria-hidden="true" /> {t(["Bigger", "أكبر"])}</button>
        <button type="button" onClick={() => onFloor((f) => growRoom(f, room.id, 1 / 1.1))} className={small}><FaMinus size={11} aria-hidden="true" /> {t(["Smaller", "أصغر"])}</button>
        <button type="button" onClick={() => onFloor((f) => turnRoom(f, room.id))} className={small}><FaRedoAlt size={12} aria-hidden="true" /> 90°</button>
        <button type="button" onClick={() => onFloor((f) => mirrorRoom(f, room.id))} className={small}><FaExchangeAlt size={13} aria-hidden="true" /> {t(["Mirror", "عكس"])}</button>
        <button type="button" onClick={onRemove} className={small}><FaTrash size={12} aria-hidden="true" /> {t(["Remove the room", "احذف الغرفة"])}</button>
      </div>
      <div>
        <Fold title={["Walls, one by one", "الجدران، واحداً واحداً"]} open={side !== undefined}><WallEdit room={room} side={side} onSide={onSide} onChange={onChange} onFloor={onFloor} onHole={onHole} /></Fold>
        <Fold title={["Split into rooms", "تقسيم إلى غرف"]}><RoomCut size={[x1 - x0, z1 - z0]} onCut={cut} /></Fold>
        <Fold title={["Merge with another room", "دمج مع غرفة أخرى"]}>
          {near.length ? <div className="flex flex-wrap gap-2">{near.map((r) => <button key={r.id} type="button" onClick={() => onFloor((f) => mergeRooms(f, room.id, r.id) || f)} className={small}><FaObjectGroup size={13} aria-hidden="true" /> {t(r.name)}</button>)}</div> : <p className="text-sm text-gray-700">{t(["No room shares a wall with this one. Put one against it first.", "لا توجد غرفة تشترك معها في جدار. ضع غرفة ملاصقة لها أولاً."])}</p>}
        </Fold>
      </div>
      <LookPicker label={["Floor", "الأرضية"]} value={room.floor} only={floorLooks} onChange={(floor, key) => onChange({ floor }, key && "floor")} />
      <LookPicker label={["Walls", "الجدران"]} value={room.wall} only={wallLooks} swatches={[["white", "#F1ECE2"], ["white", "#E8ECEB"], ["paint", "#D9C7A8"], ["paint", "#8FA3B0"], ["paint", "#7C8F6B"], ["paint", "#C98B7A"], ["paint", "#1F4D43"], ["paint", "#8A1538"]]} onChange={(wall, key) => onChange({ wall }, key && "wall")} />
    </div>
  );
};

const HoleEdit = ({ hole, floor, onFloor, onSelect, onFail, onChange, onRemove }) => {
  const near = besideHole(floor, hole.id);
  const noRoom = ["There is no room for this in the wall.", "لا توجد مساحة كافية لذلك في الجدار."];
  const split = (n) => { const made = splitHole(floor, hole.id, n); if (made) onFloor(() => made); else onFail(noRoom); };
  const copy = () => { const made = copyHole(floor, hole.id); if (made) { onFloor(() => made.floor); onSelect({ kind: "hole", id: made.id }); } else onFail(noRoom); };
  return (
  <div className="flex flex-col gap-5">
    <h3 className={heading}>{t(holeKind(hole.kind)[1])}</h3>
    <div className="grid grid-cols-2 gap-3">
      <div className="col-span-2"><SelectField label={["Kind", "النوع"]} value={hole.kind} options={holeKinds.map(([k, name]) => [k, name])} onChange={(kind) => { const [, , w, h, y] = holeKind(kind); onChange({ kind, w, h, y }); }} /></div>
      <LateField key={`w${hole.id}`} label={["Width", "العرض"]} value={hole.w} min={30} max={1200} onChange={(w) => onChange({ w })} />
      <LateField key={`h${hole.id}`} label={["Height", "الارتفاع"]} value={hole.h} min={30} max={700} onChange={(h) => onChange({ h })} />
      <LateField key={`y${hole.id}`} label={["Above the floor", "عن الأرض"]} value={hole.y} min={0} max={500} onChange={(y) => onChange({ y })} />
    </div>
    <p className="text-sm text-gray-700">{t(["Drag it along the walls on the plan.", "اسحبه على الجدران في المخطط."])}</p>
    <div className="flex flex-wrap gap-2">
      <button type="button" onClick={copy} className={small}><FaClone size={13} aria-hidden="true" /> {t(["Copy beside it", "انسخه بجانبه"])}</button>
      {[2, 3].map((n) => <button key={n} type="button" onClick={() => split(n)} className={small}><FaCut size={13} aria-hidden="true" /> {t([`Split into ${n}`, `قسّمه إلى ${n}`])}</button>)}
      {near && <button type="button" onClick={() => onFloor((f) => mergeHoles(f, hole.id) || f)} className={small}><FaObjectGroup size={13} aria-hidden="true" /> {t(["Merge with the next one", "ادمجه مع المجاور"])}</button>}
      <button type="button" onClick={onRemove} className={small}><FaTrash size={12} aria-hidden="true" /> {t(["Remove", "احذف"])}</button>
    </div>
    <LookPicker label={["Colour", "اللون"]} value={hole.look || ["darkmetal", "#2E3033"]} only={["darkmetal", "white", "steel", "gold", "walnut", "oak", "teak", "paint"]} onChange={(look, key) => onChange({ look }, key && "look")} />
  </div>
  );
};

/** A piece of furniture, or with `partIds` some of its parts. `actions` are those of partTools.js. */
const ThingEdit = ({ thing, partIds, actions, onParts, onChange, onCopy, onRemove }) => {
  const parts = partsOf(thing);
  const [origin] = boundsOfAll(parts);
  const rows = new Map();
  for (const p of parts) { const key = p.group || p.id; if (rows.has(key)) rows.get(key).push(p); else rows.set(key, [p]); }
  const { chosen, free, unit, things } = actions;
  const layer = {
    onSet: (some, values) => { const at = new Set(some.map((p) => p.id)); actions.setAll(parts.map((p) => (at.has(p.id) ? { ...p, ...values } : p))); },
    onDrop: (gone) => { const at = new Set(gone.map((p) => p.id)); actions.setAll(parts.filter((p) => !at.has(p.id)), partIds?.filter((id) => !at.has(id))); },
  };
  return (
    <div className="flex flex-col gap-5">
      {partIds
        ? <div><button type="button" onClick={() => onParts(null)} className={small}><FaArrowLeft size={12} aria-hidden="true" className="rtl:rotate-180" /> {t(["Back to the whole of it", "العودة إلى القطعة كاملة"])}</button><h3 className={`${heading} mt-3`}>{t(thing.name)}: {chosen.length === 1 ? partName(chosen[0]) : t([`${chosen.length} parts`, `${chosen.length} قطع`])}</h3></div>
        : <TextField label={["Name", "الاسم"]} maxLength={40} value={t(thing.name)} onChange={(v) => onChange({ name: [v, v] }, "name")} />}
      <div className="flex flex-wrap gap-2">
        {!partIds && <button type="button" aria-label={t(["Turn left", "تدوير لليسار"])} onClick={() => onChange({ turn: (thing.turn + 45) % 360 })} className={small}><FaUndoAlt size={13} aria-hidden="true" /> 45°</button>}
        {!partIds && <button type="button" aria-label={t(["Turn right", "تدوير لليمين"])} onClick={() => onChange({ turn: (thing.turn + 315) % 360 })} className={small}><FaRedoAlt size={13} aria-hidden="true" /> 45°</button>}
        <button type="button" onClick={partIds ? actions.onCopy : onCopy} className={small}><FaClone size={13} aria-hidden="true" /> {t(["Copy", "نسخ"])}</button>
        <button type="button" onClick={partIds ? () => layer.onDrop(free) : onRemove} className={small}><FaTrash size={12} aria-hidden="true" /> {t(["Delete", "حذف"])}</button>
      </div>
      {!partIds && <div className="grid grid-cols-2 gap-3"><LateField key={`${thing.id}y`} label={["Above the floor", "عن الأرض"]} value={Math.round(thing.y)} min={0} max={900} onChange={(y) => onChange({ y })} /></div>}
      {thing.recipe && !partIds && <ShapeBuilder value={thing.recipe} onChange={(recipe, key) => onChange({ recipe }, key)} />}
      {parts.length > 1 && (
        <Fold title={["Its parts: change each one", "قطعها: غيّر كل واحدة"]} open>
          <div className="max-h-80 overflow-y-auto relative"><ModelLayers things={[...rows.entries()]} ids={partIds || []} onChoose={(ids) => onParts(ids.length ? ids : null)} {...layer} onCopy={actions.onCopy} onMerge={actions.onMerge} onSplit={actions.onSplit} onLine={actions.onLine || (() => {})} /></div>
        </Fold>
      )}
      <ModelEdit
        key={partIds ? partIds.join() : "whole"} {...actions} chosen={free} unit={unit} things={partIds ? things.length : 1} whole={!partIds} origin={partIds ? origin : undefined}
        locked={!free.length} onUnlock={() => layer.onSet(chosen, { locked: undefined })}
      />
    </div>
  );
};

/** Several pieces of furniture together. */
const SeveralEdit = ({ things, on }) => (
  <div className="flex flex-col gap-4">
    <h3 className={heading}>{t([`${things.length} pieces chosen`, `${things.length} قطع مختارة`])}</h3>
    <p className="text-sm text-gray-700">{things.map((q) => t(q.name)).join(t([", ", "، "]))}</p>
    <div className="flex flex-wrap gap-2">
      <button type="button" onClick={on.merge} className={small}><FaObjectGroup size={13} aria-hidden="true" /> {t(["Merge into one", "دمج في واحد"])}</button>
      <button type="button" onClick={on.copy} className={small}><FaClone size={13} aria-hidden="true" /> {t(["Copy", "نسخ"])}</button>
      <button type="button" onClick={on.remove} className={small}><FaTrash size={12} aria-hidden="true" /> {t(["Delete", "حذف"])}</button>
    </div>
    <div>
      <h4 className="mb-2 text-sm font-semibold text-ink">{t(["Line them up", "محاذاة المنتجات"])}</h4>
      <div className="flex flex-wrap gap-1.5">
        {lines.map(([key, name]) => <button key={key} type="button" onClick={() => on.line(key)} className={`${small} !min-h-[38px]`}>{t(name)}</button>)}
        {things.length > 2 && <button type="button" onClick={on.space} className={`${small} !min-h-[38px]`}>{t(["Equal spaces", "مسافات متساوية"])}</button>}
      </div>
    </div>
    <div>
      <h4 className="mb-2 text-sm font-semibold text-ink">{t(["Ready colour styles", "أنماط ألوان جاهزة"])}</h4>
      <StyleRow onPick={on.style} />
    </div>
  </div>
);

/** Walls, columns, stairs and plain forms to build with. */
export const BuildingShelf = ({ onAdd }) => (
  <div className="flex flex-col gap-4">
    <div>
      <h3 className={heading}>{t(["Building parts", "عناصر البناء"])}</h3>
      <div className="mt-2 flex flex-wrap gap-1.5">{buildingParts.map(([key, name]) => <button key={key} type="button" onClick={() => onAdd(key)} className={`${small} !min-h-[38px]`}><FaPlus size={10} aria-hidden="true" /> {t(name)}</button>)}</div>
    </div>
    <details className="border-t border-gray-200 pt-1">
      <summary className={`min-h-[44px] flex items-center cursor-pointer ${heading}`}>{t(["Your own component, any shape", "قطعة خاصة بك بأي شكل"])}</summary>
      <p className="text-sm text-gray-700">{t(["Add a shape, then set its size, material and place. Merge several to make one piece.", "أضف شكلاً ثم حدد مقاسه وخامته ومكانه. ادمج عدة أشكال لصنع قطعة واحدة."])}</p>
      <div className="mt-2 flex flex-wrap gap-1.5">{kinds.map(([key, name]) => <button key={key} type="button" onClick={() => onAdd(`own:${key}`)} className={`${small} !min-h-[38px]`}>{t(name)}</button>)}</div>
    </details>
  </div>
);

export const ChangePanel = ({ room, side, hole, thing, several, partIds, actions, floor, onFloor, onSide, onAddHole, onFail, onSelect, onParts, onSeveral, onRoom, onHole, onThing, onFurnish, onEmpty, onCopy, onRemove, onStyle, onAdd }) => {
  if (room) return <RoomEdit room={room} side={side} floor={floor} onSide={onSide} onFloor={onFloor} onHole={onAddHole} onFail={onFail} onSelect={onSelect} onChange={onRoom} onFurnish={onFurnish} onEmpty={onEmpty} onRemove={onRemove} />;
  if (hole) return <HoleEdit hole={hole} floor={floor} onFloor={onFloor} onSelect={onSelect} onFail={onFail} onChange={onHole} onRemove={onRemove} />;
  if (several.length > 1) return <SeveralEdit things={several} on={onSeveral} />;
  if (thing) return <ThingEdit thing={thing} partIds={partIds} actions={actions} onParts={onParts} onChange={onThing} onCopy={onCopy} onRemove={onRemove} />;
  return (
    <div className="flex flex-col gap-4">
      <p className="text-gray-700">{t(["Tap a room, a wall, a door or a piece of furniture, on the plan or in 3D, to change it. Tap furniture again in 3D to choose one part of it.", "اضغط على غرفة أو جدار أو باب أو قطعة أثاث في المخطط أو العرض ثلاثي الأبعاد لتعديلها. اضغط على الأثاث مرة أخرى في العرض لاختيار جزء منه."])}</p>
      <button type="button" onClick={onAdd} className={`${small} self-start`}><FaPlus size={12} aria-hidden="true" /> {t(["Add furniture or a building part", "أضف أثاثاً أو عنصر بناء"])}</button>
      {[[["Furniture on this floor", "أثاث هذا الطابق"], floor.things.map((q) => ["thing", q.id, q.name])], [["Rooms", "الغرف"], floor.rooms.map((r) => ["room", r.id, r.name])], [["Doors and windows", "الأبواب والنوافذ"], floor.holes.map((q) => ["hole", q.id, holeKind(q.kind)[1]])]].map(([title, list], i) => list.length > 0 && (
        <Fold key={title[0]} title={title} open={!i}>
          <ul className="max-h-64 overflow-y-auto relative">{list.map(([kind, id, name]) => <li key={id}><button type="button" onClick={() => onSelect({ kind, id })} className="w-full min-h-[42px] px-2 flex items-center justify-between gap-2 text-start text-sm border-b border-gray-100 hover:text-maroon">{t(name)} <span className="text-maroon font-semibold">{t(["Change", "تعديل"])}</span></button></li>)}</ul>
        </Fold>
      ))}
      <div>
        <h4 className="mb-2 text-sm font-semibold text-ink">{t(["Colours of all the furniture", "ألوان الأثاث كله"])}</h4>
        <StyleRow onPick={onStyle} />
      </div>
    </div>
  );
};

export const OutsidePanel = ({ home, onChange, time, onTime }) => {
  const look = (role) => (value, key) => onChange({ look: { ...home.look, [role]: value } }, key && `outside ${role}`);
  return (
    <div className="flex flex-col gap-5">
      <LookPicker label={["Outside walls", "الجدران الخارجية"]} value={home.look.outside} only={["white", "paint", "stone", "marble", "brick", "tile", "granite", "walnut", "darkmetal"]} swatches={facades} onChange={look("outside")} />
      <LookPicker label={["Window and door frames", "إطارات الأبواب والنوافذ"]} value={home.look.frame} only={["darkmetal", "white", "steel", "gold", "walnut", "oak"]} onChange={look("frame")} />
      <SelectField label={["Roof", "السقف"]} value={home.roof} options={roofs} onChange={(roof) => onChange({ roof })} />
      {home.roof !== "none" && <LookPicker label={["Roof material", "خامة السقف"]} value={home.look.roof} only={["stone", "tile", "brick", "darkmetal", "walnut", "grass"]} onChange={look("roof")} />}
      <div className="grid grid-cols-2 gap-3">
        <SelectField label={["Ground", "الأرض حول المبنى"]} value={home.ground} options={grounds} onChange={(ground) => onChange({ ground })} />
        <LateField label={["Wall height", "ارتفاع الجدران"]} value={home.height} min={200} max={700} onChange={(height) => onChange({ height })} />
        <SelectField label={["Light", "الإضاءة"]} value={time} options={times} onChange={onTime} />
      </div>
    </div>
  );
};
