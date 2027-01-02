import { useState } from "react";
import { FaArrowsAlt, FaCube, FaImage } from "react-icons/fa";
import { LateField, Section, Stepper, Swatches } from "./controls";
import GridEditor from "./GridEditor";
import { styleDefaults } from "./layers";
import { forms, fronts, makeTypes, newMake, pictureOf } from "./ownProduct";
import { countsOf, howMany, products } from "./products";
import { FileButton, SelectField, TextField, plainButton } from "./ui";
import { t } from "../i18n";

const chip = (on) => `min-h-[40px] px-3 rounded-full border text-sm font-semibold ${on ? "bg-maroon border-maroon text-white" : "bg-white border-gray-300 text-gray-700 hover:border-maroon hover:text-maroon"}`;
const Chips = ({ label, list, value, onChange }) => (
  <div role="group" aria-label={t(label)}>
    <p className="text-sm font-medium text-gray-700">{t(label)}</p>
    <div className="mt-2 flex flex-wrap gap-1.5">{list.map(([key, name]) => <button key={key || "none"} type="button" aria-pressed={value === key} onClick={() => onChange(key)} className={chip(value === key)}>{t(name)}</button>)}</div>
  </div>
);
/* What can be put on a product and moved about: [symbol from the front, symbol from above, name]. */
const extras = [
  ["f-sink", "sink", ["Kitchen sink", "حوض مطبخ"]], ["f-basin", "basin", ["Wash basin", "مغسلة"]], ["f-hob", "cooker", ["Cooker", "موقد"]],
  ["f-oven", "", ["Oven", "فرن"]], ["f-hood", "", ["Cooker hood", "شفاط"]], ["f-shelves", "", ["Shelves", "رفوف"]], ["f-drawers", "", ["Drawers", "أدراج"]],
  ["f-door", "", ["Door", "درفة"]], ["f-mirror", "", ["Mirror", "مرآة"]], ["f-rail", "", ["Hanging rail", "علاقة ملابس"]], ["f-tv", "", ["TV", "تلفزيون"]], ["f-light", "", ["LED light", "إضاءة LED"]],
];
const canStand = ["kitchen", "wardrobe", "cabinet", "tv", "desk", "booth"];

/**
 * Makes a product in steps, beside the drawing.
 *   make             the product that is chosen on the drawing, or null
 *   onNew(make)      a new one
 *   onChange(changes, key)
 *   onAbove(on)      shows or hides the view from above; `above` says if it is there
 *   onExtra(symbol, on top), onPicture(file), onText()
 */
const ProductMaker = ({ make, above, onNew, onChange, onAbove, onExtra, onPicture, onText }) => {
  const [cell, setCell] = useState(null);
  const [fresh, setFresh] = useState(false);
  const types = (pick, value) => (
    <div role="group" aria-label={t(["Type of product", "نوع المنتج"])} className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-2 max-h-[340px] overflow-y-auto p-0.5">
      {makeTypes.map((name) => (
        <button key={name} type="button" aria-pressed={value === name} onClick={() => pick(name)} className={`p-2 rounded-md border bg-white text-sm leading-tight font-semibold hover:border-maroon ${value === name ? "border-maroon ring-1 ring-maroon text-maroon" : "border-gray-200 text-ink"}`}>
          <img src={pictureOf(newMake(name))} alt="" className="mx-auto h-16 w-full object-contain" />
          <span className="mt-1.5 block">{t(products[name].label)}</span>
        </button>
      ))}
    </div>
  );
  if (!make || fresh) {
    return (
      <div className="flex flex-col gap-3">
        <p className="font-semibold text-ink">{t(["1. Choose what to make", "1. اختر ما تريد صنعه"])}</p>
        {types((name) => { setFresh(false); setCell(null); onNew(newMake(name)); })}
        {fresh && <button type="button" onClick={() => setFresh(false)} className={plainButton}>{t(["Back to my product", "العودة إلى منتجي"])}</button>}
      </div>
    );
  }
  const product = products[make.name];
  const counts = countsOf(make.name, make.style);
  const size = (i) => (n) => onChange({ size: i ? [make.size[0], n] : [n, make.size[1]] });
  return (
    <div className="flex flex-col gap-1" data-maker="">
      <Section title={["1. Type", "1. النوع"]} open>
        <p className="font-semibold text-maroon">{t(product.label)}</p>
        <Chips label={["Design", "التصميم"]} list={product.styles} value={make.style} onChange={(style) => { setCell(null); onChange({ style, ...styleDefaults(make.name, style), color: make.color, grid: undefined }); }} />
        <button type="button" onClick={() => setFresh(true)} className={plainButton}><FaCube size={13} aria-hidden="true" /> {t(["Make another product", "اصنع منتجاً آخر"])}</button>
      </Section>
      <Section title={["2. Shape", "2. الشكل"]} open>
        <Chips label={["Seen from the front", "من الأمام"]} list={fronts} value={make.front} onChange={(front) => onChange({ front })} />
        {canStand.includes(make.name) && (
          <>
            <Chips label={["Seen from above", "من الأعلى"]} list={forms} value={make.form} onChange={(form) => onChange({ form })} />
            {!make.form && <button type="button" aria-pressed={above} onClick={() => onAbove(!above)} className={plainButton}>{above ? t(["Hide the view from above", "إخفاء المنظر من الأعلى"]) : t(["Show it from above too", "أظهره من الأعلى أيضاً"])}</button>}
          </>
        )}
      </Section>
      <Section title={["3. Size", "3. المقاس"]} open>
        <div className="grid grid-cols-2 gap-3">
          <LateField label={["Width", "العرض"]} min={5} max={4800} value={Math.round(make.size[0])} onChange={size(0)} />
          <LateField label={["Height", "الارتفاع"]} min={5} max={3000} value={Math.round(make.size[1])} onChange={size(1)} />
          {make.depth !== undefined && <LateField label={["Depth", "العمق"]} min={1} max={2000} value={make.depth} onChange={(depth) => onChange({ depth })} />}
          {["l", "u"].includes(make.form) && <LateField label={["Side length", "طول الجانب"]} min={20} max={3000} value={make.side} onChange={(side) => onChange({ side })} />}
        </div>
      </Section>
      {product.grid && (
        <Section title={["4. Rows, columns, shelves, sink", "4. الصفوف والأعمدة والرفوف والحوض"]} open>
          <GridEditor layer={make} picked={cell} onPicked={setCell} change={(changes, key) => onChange(changes.grid === null ? { grid: undefined } : changes, key)} />
        </Section>
      )}
      {counts.length > 0 && (
        <Section title={["How many parts", "عدد الأجزاء"]} open>
          <div className="flex flex-wrap gap-x-6 gap-y-4">{counts.map(({ key, label, min, max }) => <Stepper key={key} label={label} min={min} max={max} value={Math.min(howMany(make, key, ...make.size), max)} onChange={(n) => onChange({ [key]: n })} />)}</div>
        </Section>
      )}
      <Section title={[product.grid ? "5. Colours and materials" : "4. Colours and materials", product.grid ? "5. الألوان والمواد" : "4. الألوان والمواد"]} open>
        <Swatches label={["Main colour", "اللون الأساسي"]} colors={product.colors} value={make.color} onChange={(color) => onChange({ color }, "make colour")} />
        {product.second && <Swatches label={product.second.label} colors={product.second.colors} value={make.color2} onChange={(color2) => onChange({ color2 }, "make colour 2")} />}
        <div className="grid grid-cols-2 gap-3">{(product.choices || []).filter((c) => !["inside", "opening", "hinge"].includes(c.key)).map((c) => <SelectField key={c.key} label={c.label} options={c.options} value={make[c.key]} onChange={(v) => onChange({ [c.key]: v })} />)}</div>
      </Section>
      <Section title={[product.grid ? "6. Put things on it" : "5. Put things on it", product.grid ? "6. أضف أشياء عليه" : "5. أضف أشياء عليه"]} open>
        <p className="text-sm text-gray-700 flex gap-2"><FaArrowsAlt size={13} aria-hidden="true" className="mt-1 shrink-0" /> {t(["Each thing can be dragged on the drawing, turned and made bigger. It moves together with the product.", "يمكن سحب كل شيء على الرسم وتدويره وتكبيره، ويتحرك مع المنتج."])}</p>
        <div className="flex flex-wrap gap-1.5">
          {extras.map(([front, top, name]) => <button key={front} type="button" onClick={() => onExtra(above && top ? top : front, Boolean(above && top))} className={chip(false)}>{t(name)}</button>)}
        </div>
        <div className="flex flex-wrap gap-2">
          <FileButton onFile={onPicture} className={plainButton}><FaImage size={14} aria-hidden="true" /> {t(["Add a picture", "أضف صورة"])}</FileButton>
          <button type="button" onClick={onText} className={plainButton}>{t(["Add text", "أضف نصاً"])}</button>
        </div>
        {["print", "booth"].includes(make.name) && <TextField label={["Text printed on it", "النص المطبوع عليه"]} value={make.text} maxLength={60} onChange={(text) => onChange({ text }, "make text")} />}
      </Section>
    </div>
  );
};

export default ProductMaker;
