import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaCube, FaDownload, FaUndo } from "react-icons/fa";
import { createModelStage, places } from "./modelStage";
import { looks, lookOf } from "./modelParts";
import { makeTawla, tawlaKinds, tawlaLegs, tawlaShapes, usualTawla } from "./modelLibraryTables";
import { LateField, Section, Stepper, Swatches, Tick } from "./controls";
import SendOrder from "./SendOrder";
import { orderNumber } from "./orderPhotos";
import { SelectField, TextField, download, plainButton, remember, toBlob } from "./ui";
import { t } from "../i18n";

const chip = (on) => `min-h-[44px] px-3.5 rounded-md border text-sm font-semibold transition-colors ${on ? "bg-maroon border-maroon text-white" : "bg-white border-gray-300 text-gray-800 hover:border-maroon hover:text-maroon"}`;
const Choice = ({ label, value, options, onChange }) => (
  <div role="group" aria-label={t(label)}>
    <p className="mb-1.5 text-sm font-medium text-gray-700">{t(label)}</p>
    <div className="flex flex-wrap gap-2">{options.map(([key, name]) => <button key={key} type="button" aria-pressed={value === key} onClick={() => onChange(key)} className={chip(value === key)}>{t(name)}</button>)}</div>
  </div>
);
const pick = (keys) => keys.map((key) => looks.find(([k]) => k === key)).filter(Boolean).map(([k, name]) => [k, name]);
const tops = pick(["walnut", "oak", "teak", "ash", "marble", "granite", "glass", "steel", "white", "black", "paint"]);
const frames = pick(["darkmetal", "steel", "gold", "paint", "walnut", "oak", "teak"]);
const woods = [["#77543A", ["Walnut", "جوز"]], ["#C7A57C", ["Oak", "بلوط"]], ["#A4703F", ["Teak", "ساج"]], ["#5A3A25", ["Dark brown", "بني داكن"]], ["#A9A198", ["Grey", "رمادي"]], ["#E4D3B8", ["Light", "فاتح"]], ["#F3F2EE", ["White", "أبيض"]], ["#26262A", ["Black", "أسود"]]];
const metals = [["#2E3033", ["Black", "أسود"]], ["#CDD1D5", ["Silver", "فضي"]], ["#D6AE5C", ["Gold", "ذهبي"]], ["#F3F2EE", ["White", "أبيض"]], ["#6B4A32", ["Brown", "بني"]], ["#8A1538", ["Maroon", "عنابي"]], ["#34465C", ["Blue grey", "أزرق رمادي"]], ["#1F5A44", ["Green", "أخضر"]]];
const angles = [["corner", ["Corner", "زاوية"], [0.6, 0.42, 1]], ["front", ["Front", "أمام"], [0, 0.08, 1]], ["side", ["Side", "جانب"], [1, 0.08, 0.02]], ["top", ["Top", "أعلى"], [0, 1, 0.02]]];
/** Steel, wood or both: what people first ask for. */
const made = [
  ["both", ["Steel and wood", "حديد وخشب"], { top: "walnut", frame: "darkmetal" }], ["wood", ["All wood (khashab)", "خشب كامل"], { top: "oak", frame: "oak" }],
  ["steel", ["All steel (hadid)", "حديد كامل"], { top: "steel", frame: "steel" }], ["stone", ["Marble and steel", "رخام وحديد"], { top: "marble", frame: "gold" }], ["glass", ["Glass and steel", "زجاج وحديد"], { top: "glass", frame: "darkmetal" }],
];
const coloured = (values) => ({ ...values, ...(values.top && { topColour: lookOf(values.top)[2] }), ...(values.frame && { frameColour: lookOf(values.frame)[2] }) });

/** The customer puts a table together and sees it at once: kind, shape, size, top, legs and extras. */
const TawlaMaker = () => {
  const [o, setO] = useState(() => ({ ...usualTawla, seats: 0, ...remember.get("tawla", {}) }));
  const [chairs, setChairs] = useState(false);
  const [place, setPlace] = useState("room");
  const [count, setCount] = useState(1);
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [number] = useState(orderNumber);
  const [lost, setLost] = useState(false);
  const host = useRef(null);
  const stage = useRef(null);
  const framed = useRef("");
  const view = useRef(angles[0][2]);
  const go = useNavigate();
  const set = (values) => setO((now) => ({ ...now, ...values }));
  useEffect(() => remember.set("tawla", o), [o]);

  const kind = tawlaKinds.find(([k]) => k === o.kind) || tawlaKinds[0];
  const square = ["square", "round"].includes(o.shape);
  const seats = Math.min(Math.max(square ? (o.shape === "round" ? Math.floor((o.w * Math.PI) / 62) : 4) : Math.floor(o.w / 60) * 2 + (o.d >= 75 ? 2 : 0), 1), 14);
  const parts = useMemo(() => makeTawla({ ...o, seats: chairs ? seats : 0 }), [o, chairs, seats]);

  useEffect(() => {
    let s;
    try { s = createModelStage(host.current); } catch { setLost(true); return undefined; }
    stage.current = s;
    framed.current = "";
    s.resize();
    const watch = new ResizeObserver(() => s.resize());
    watch.observe(host.current);
    return () => { watch.disconnect(); stage.current = null; s.dispose(); };
  }, []);
  useEffect(() => { stage.current?.setPlace(place); }, [place]);
  // The table is framed again when its size changes, not when only its colour does.
  const size = [o.w, square ? 0 : o.d, o.h, o.shape, chairs].join();
  useEffect(() => {
    const s = stage.current;
    if (!s) return;
    s.show(parts);
    if (framed.current !== size) { framed.current = size; s.look(view.current, false, 1); }
  }, [parts, size]);

  const nameOf = (list, key) => t((list.find(([k]) => k === key) || ["", ["", ""]])[1]);
  const measure = `${o.w} × ${square ? o.w : o.d} × ${o.h} ${t(["cm", "سم"])}`;
  const lines = [
    [t(["Table", "الطاولة"]), t(kind[1])], [t(["Shape", "الشكل"]), nameOf(tawlaShapes, o.shape)], [t(["Length × width × height", "الطول × العرض × الارتفاع"]), measure],
    [t(["Top", "السطح"]), `${nameOf(looks, o.top)} ${o.topColour}, ${o.thick} ${t(["cm", "سم"])}`], [t(["Legs", "الأرجل"]), `${nameOf(tawlaLegs, o.legs)}, ${nameOf(looks, o.frame)} ${o.frameColour}, ${o.bar} ${t(["cm", "سم"])}`],
    ...(o.shelf ? [[t(["Shelf", "رف"]), t(["Yes", "نعم"])]] : []), ...(o.drawers ? [[t(["Drawers", "الأدراج"]), o.drawers]] : []), ...(o.slats ? [[t(["Slatted top", "سطح بشرائح"]), t(["Yes", "نعم"])]] : []),
    [t(["Quantity", "العدد"]), count], ...(phone.trim() ? [[t(["Phone", "الهاتف"]), phone.trim()]] : []), ...(note.trim() ? [[t(["Notes", "ملاحظات"]), note.trim()]] : []),
  ];
  const message = (links) => [t([`Hello Ehan Tech, please send me a price for this tawla (${number}):`, `مرحباً إيهان تيك، أرجو إرسال سعر هذه الطاولة (${number}):`]), "", ...lines.map(([a, b]) => `${a}: ${b}`), ...(links ? ["", ...links] : [])].join("\n");
  const picture = (dir) => stage.current.picture(dir);
  const pictures = () => { if (!stage.current) return []; const list = [angles[0], angles[1], angles[3]].map(([key, , dir]) => ({ canvas: picture(dir), name: `${number}-tawla-${key}` })); return list; };
  const save = async () => stage.current && download(await toBlob(picture(), "image/jpeg", 0.93), "tawla.jpg");
  const open = () => { remember.set("model", { ehanModel: 1, parts }); go("/3d-model-maker-qatar"); };
  const turn = (dir) => { view.current = dir; stage.current?.look(dir, false, 1); };

  return (
    <div className="grid lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] gap-6 lg:gap-10 items-start">
      <div className="min-w-0 lg:sticky lg:top-24 max-lg:sticky max-lg:top-16 max-lg:z-20 max-lg:bg-white max-lg:pb-3 max-lg:-mx-5 max-lg:px-5">
        <div ref={host} role="img" aria-label={`${t(kind[1])}, ${measure}`} className="relative w-full h-[34vh] min-h-[210px] lg:h-[520px] rounded-md overflow-hidden bg-limestone">
          {lost && <p className="absolute inset-0 grid place-items-center p-6 text-center text-gray-700">{t(["This browser cannot show 3D. You can still choose everything and send it to us.", "لا يدعم هذا المتصفح العرض ثلاثي الأبعاد، لكن يمكنك اختيار كل شيء وإرساله إلينا."])}</p>}
          <p className="absolute bottom-3 start-3 z-10 px-3 py-1.5 rounded bg-white/90 text-sm font-semibold text-ink">{measure}</p>
        </div>
        <div className="mt-3 flex gap-2 overflow-x-auto no-scrollbar">
          {angles.map(([key, name, dir]) => <button key={key} type="button" onClick={() => turn(dir)} className={`${chip(false)} shrink-0`}>{t(name)}</button>)}
          <button type="button" aria-pressed={chairs} onClick={() => setChairs(!chairs)} className={`${chip(chairs)} shrink-0`}>{t([`With chairs (${seats})`, `مع كراسي (${seats})`])}</button>
        </div>
      </div>

      <div className="min-w-0 flex flex-col gap-5">
        <Choice label={["What is it for?", "ما استخدامها؟"]} value={o.kind} options={tawlaKinds} onChange={(key) => { const [, , given] = tawlaKinds.find(([k]) => k === key); setO((now) => ({ ...usualTawla, top: now.top, topColour: now.topColour, frame: now.frame, frameColour: now.frameColour, ...coloured(given), seats: 0, kind: key })); }} />
        <Choice label={["Made of", "الخامة"]} value={made.find(([, , v]) => v.top === o.top && v.frame === o.frame)?.[0]} options={made} onChange={(key) => set(coloured(made.find(([k]) => k === key)[2]))} />
        <Choice label={["Shape", "الشكل"]} value={o.shape} options={tawlaShapes} onChange={(shape) => set({ shape, slats: o.slats && ["rect", "square"].includes(shape) })} />
        <div className="grid grid-cols-3 gap-3">
          <LateField label={square ? ["Width, cm", "العرض، سم"] : ["Length, cm", "الطول، سم"]} value={o.w} min={30} max={600} onChange={(w) => set({ w })} />
          {!square && <LateField label={["Width, cm", "العرض، سم"]} value={o.d} min={25} max={200} onChange={(d) => set({ d })} />}
          <LateField label={["Height, cm", "الارتفاع، سم"]} value={o.h} min={20} max={125} onChange={(h) => set({ h })} />
        </div>
        {!square && o.w > 260 && ["u", "four", "x", "a", "panel"].includes(o.legs) && <p className="text-sm text-gray-700">{t(["A tawla this long may need a middle leg or a stronger frame. We check it and tell you with the price.", "قد تحتاج طاولة بهذا الطول إلى رجل وسطى أو إطار أقوى. نراجع ذلك ونخبرك مع السعر."])}</p>}
        <Section title={["Top", "السطح"]} open>
          <SelectField label={["Material", "الخامة"]} value={o.top} options={tops} onChange={(top) => set(coloured({ top }))} />
          <Swatches label={["Colour", "اللون"]} colors={woods} value={o.topColour} onChange={(topColour) => set({ topColour })} />
          <LateField label={["Thickness, cm", "السماكة، سم"]} value={o.thick} min={1} max={12} onChange={(thick) => set({ thick })} />
          {["rect", "square"].includes(o.shape) && <Tick label={["Slats with gaps, for outdoors", "شرائح بفراغات للخارج"]} checked={o.slats} onChange={(slats) => set({ slats })} />}
        </Section>
        <Section title={["Legs and frame", "الأرجل والإطار"]} open>
          <Choice label={["Legs", "الأرجل"]} value={o.legs} options={tawlaLegs} onChange={(legs) => set({ legs })} />
          <SelectField label={["Material", "الخامة"]} value={o.frame} options={frames} onChange={(frame) => set(coloured({ frame }))} />
          <Swatches label={["Colour", "اللون"]} colors={metals} value={o.frameColour} onChange={(frameColour) => set({ frameColour })} />
          <LateField label={["Leg thickness, cm", "سماكة الرجل، سم"]} value={o.bar} min={2} max={20} onChange={(bar) => set({ bar })} />
        </Section>
        <Section title={["Shelf and drawers", "الرف والأدراج"]}>
          <Tick label={["Shelf below", "رف سفلي"]} checked={o.shelf} onChange={(shelf) => set({ shelf })} />
          <Stepper label={["Drawers", "الأدراج"]} value={o.drawers} min={0} max={4} onChange={(drawers) => set({ drawers })} />
        </Section>
        <Section title={["Where it stands", "مكان الطاولة"]}>
          <Choice label={["Background", "الخلفية"]} value={place} options={places.filter(([k]) => ["room", "tiles", "garden", "white"].includes(k))} onChange={setPlace} />
        </Section>
        <div className="p-4 sm:p-5 rounded-md bg-limestone flex flex-col gap-4">
          <h3 className="text-xl font-bold text-ink">{t(["Send it for a price", "أرسلها لمعرفة السعر"])}</h3>
          <div className="grid grid-cols-2 gap-3"><LateField label={["How many", "العدد"]} unit="" value={count} min={1} max={999} onChange={(n) => setCount(Math.round(n))} /><TextField label={["Your phone", "هاتفك"]} value={phone} maxLength={20} onChange={setPhone} /></div>
          <TextField label={["Notes, such as your area or a deadline", "ملاحظات مثل المنطقة أو الموعد"]} rows={2} maxLength={400} value={note} onChange={setNote} />
          <SendOrder number={number} message={message} pictures={pictures} subject={t([`Tawla ${number}`, `طاولة ${number}`])} whatsappLabel={["Ask the price on WhatsApp", "اسأل عن السعر على واتساب"]} emailLabel={["Send by email", "أرسل بالبريد"]} />
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={open} className={plainButton}><FaCube size={14} aria-hidden="true" /> {t(["Change every part in 3D", "عدّل كل قطعة بعرض ثلاثي الأبعاد"])}</button>
          <button type="button" onClick={save} disabled={lost} className={plainButton}><FaDownload size={13} aria-hidden="true" /> {t(["Save picture", "حفظ الصورة"])}</button>
          <button type="button" onClick={() => setO({ ...usualTawla, seats: 0 })} className={plainButton}><FaUndo size={12} aria-hidden="true" /> {t(["Start again", "ابدأ من جديد"])}</button>
        </div>
      </div>
    </div>
  );
};

export default TawlaMaker;
