import { Link } from "react-router-dom";
import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { FaArrowDown, FaArrowUp, FaEye, FaEyeSlash, FaFont, FaGripVertical, FaLock, FaLockOpen, FaShapes } from "react-icons/fa";
import { countsOf, howMany, products, sampleScene } from "./products";
import { fonts, kindName, layerName, productLayer, refitQuad, styleDefaults, wholeQuad } from "./layers";
import { cropQuad, isPlainLook, lookParts, masks, noCrop } from "./picture";
import { LateField, PictureButton, Section, SizeField, Slider, Stepper, Swatches, Tick, classes } from "./controls";
import { PictureThumb, Thumb } from "./thumbs";
import { DRAG, rooms } from "./rooms";
import GridEditor from "./GridEditor";
import ReadyDesigns from "./ReadyDesigns";
import ReplaceChoice from "./ReplaceChoice";
import StyleRow from "./StyleRow";
import { restyle } from "./modelStyles";
import { SelectField, TextField, plainButton, remember } from "./ui";
import { t } from "../i18n";

const ProductShelf = lazy(() => import("./ProductShelf"));
const { focus, tile, iconButton } = classes;
const basicColors = [["#FFFFFF", ["White", "أبيض"]], ["#1B1C20", ["Black", "أسود"]], ["#8A1538", ["Maroon", "عنابي"]], ["#C8A464", ["Gold", "ذهبي"]], ["#1F2A44", ["Navy", "كحلي"]], ["#1F7A5C", ["Green", "أخضر"]]];

/* ── Edit ─────────────────────────────────────────────────── */

const EditProduct = ({ layer, change, resize, onProduct, beside, one, onBeside, placing, onPlacing }) => {
  const { name, style, size: [w, h] } = layer;
  const product = products[name];
  const flat = name === "floor" || name === "ceiling";
  const counts = countsOf(name, style);
  const heightLabel = Array.isArray(product.heightLabel) ? product.heightLabel : product.heightLabel?.[style];
  return (
    <div>
      <Section title={["Product and colour", "المنتج واللون"]} open>
        <SelectField label={["Product", "المنتج"]} value={name} options={Object.entries(products).map(([key, p]) => [key, p.label])} onChange={(next) => onProduct(next)} />
        <ReplaceChoice beside={beside} onChange={onBeside} one={one} />
        <div>
          <h4 className="mb-2 text-sm font-medium text-gray-700">{t(["Ready designs", "تصاميم جاهزة"])}</h4>
          <ReadyDesigns key={name} name={name} style={style} color={layer.color} onPick={(next, values) => resize({ style: next, ...(next !== style && { grid: undefined }), ...values })} />
        </div>
        <fieldset>
          <legend className="text-sm font-medium text-gray-700">{t(["Style", "النوع"])}</legend>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {product.styles.map(([key, label]) => (
              <button key={key} type="button" aria-pressed={key === style} onClick={() => resize({ style: key, grid: undefined })} className={`${tile} ${key === style ? "border-maroon ring-1 ring-maroon" : "border-gray-300"}`}>
                <Thumb standard layer={{ ...layer, style: key, color: key === style ? layer.color : styleDefaults(name, key).color }} />
                {t(label)}
              </button>
            ))}
          </div>
        </fieldset>
        <Swatches label={["Colour", "اللون"]} colors={product.colors} value={layer.color} onChange={(color) => change({ color }, "color")} />
        {product.second && <Swatches label={product.second.label} colors={product.second.colors} value={layer.color2} onChange={(color2) => change({ color2 }, "color2")} />}
        {product.choices && !(product.grid && product.choices.length > 2) && (
          <div className="grid grid-cols-2 gap-4">
            {product.choices.map(({ key, label, options }) => (
              <SelectField key={key} label={label} value={layer[key]} options={options} onChange={(value) => change({ [key]: value })} />
            ))}
          </div>
        )}
        {product.art && (
          <div className="space-y-4">
            <TextField label={["Text on the product", "النص على المنتج"]} value={layer.text} maxLength={40} onChange={(text) => change({ text }, "text")} />
            <div className="flex flex-wrap gap-3">
              <PictureButton onPicture={(art) => change({ art })}>{t(["Add logo or picture", "أضف شعاراً أو صورة"])}</PictureButton>
              {layer.art && <button type="button" onClick={() => change({ art: null })} className={plainButton}>{t(["Remove", "إزالة"])}</button>}
            </div>
            <Tick label={["Drag the text or logo to its place on the picture", "اسحب النص أو الشعار إلى مكانه على الصورة"]} checked={placing} onChange={onPlacing} />
            <Slider label={["Size of the text or logo", "حجم النص أو الشعار"]} min={0.3} max={2.5} value={layer.place?.[2] ?? 1} onChange={(k) => change({ place: [...(layer.place || [0, 0]).slice(0, 2), k] }, "logo size")} />
            {layer.place && <button type="button" onClick={() => change({ place: undefined })} className={`${plainButton} self-start`}>{t(["Put it back", "إعادته إلى مكانه"])}</button>}
          </div>
        )}
      </Section>

      {product.choices && product.grid && product.choices.length > 2 && (
        <Section title={["Material, handles, glass and hinges", "المادة والمقابض والزجاج والمفصلات"]} open>
          <div className="grid grid-cols-2 gap-4">
            {product.choices.map(({ key, label, options }) => (
              <SelectField key={key} label={label} value={layer[key]} options={options} onChange={(value) => change({ [key]: value })} />
            ))}
          </div>
        </Section>
      )}

      {product.grid && (
        <Section id="rows-and-columns" title={["Rows and columns", "الصفوف والأعمدة"]} open>
          <GridEditor layer={layer} change={change} />
        </Section>
      )}

      <Section title={["Size and quantity", "المقاس والكمية"]} open>
        <div className="grid grid-cols-2 gap-4">
          <SizeField key={`w${style}`} label={["Width", "العرض"]} value={w} onChange={(n) => resize({ size: [n, h] }, "width")} />
          <SizeField key={`h${style}`} label={flat ? ["Length", "الطول"] : heightLabel || ["Height", "الارتفاع"]} value={h} onChange={(n) => resize({ size: [w, n] }, "height")} />
          {layer.depth >= 20 || styleDefaults(name, style).depth >= 20 ? (
            <SizeField key={`d${style}`} label={product.depthLabel?.[style] || ["Depth", "العمق"]} value={layer.depth} onChange={(depth) => change({ depth }, "depth")} />
          ) : null}
          <SizeField key="qty" label={["Quantity", "الكمية"]} unit={null} whole value={layer.qty} onChange={(qty) => change({ qty }, "qty")} />
        </div>
      </Section>

      {(counts.length > 0 || product.kind === "object") && (
        <Section title={["Parts and copies", "الأجزاء والنسخ"]} open={counts.length > 0}>
          <div className="flex flex-wrap gap-x-6 gap-y-4">
            {counts.map(({ key, label, min, max }) => (
              <Stepper key={key} label={label} min={min} max={max} value={Math.min(howMany(layer, key, w, h), max)} onChange={(n) => change({ [key]: n }, key)} onAuto={layer[key] === undefined ? null : () => change({ [key]: undefined })} />
            ))}
            {product.kind === "object" && <Stepper label={["Side by side", "جنباً إلى جنب"]} min={1} max={12} value={layer.across || 1} onChange={(across) => resize({ across }, "across")} />}
            {product.stack && <Stepper label={["On top of each other", "فوق بعضها"]} min={1} max={8} value={layer.up || 1} onChange={(up) => resize({ up }, "up")} />}
          </div>
          {(layer.across || 1) * (layer.up || 1) > 1 && (
            <div className="w-1/2 pe-2"><LateField label={["Gap between them", "المسافة بينها"]} max={500} value={layer.gap || 0} onChange={(gap) => resize({ gap })} /></div>
          )}
        </Section>
      )}
    </div>
  );
};

const EditText = ({ layer, change, changeText }) => (
  <>
    <label className="block text-sm font-medium text-gray-700">
      {t(["Text", "النص"])}
      <textarea dir="auto" rows="2" maxLength={160} value={layer.text} onChange={(e) => changeText({ text: e.target.value }, "words")} className="mt-1.5 w-full px-3 py-2 bg-white border border-gray-300 rounded-md text-base text-ink focus:outline-none focus:border-maroon focus:ring-2 focus:ring-maroon/20" />
    </label>
    <SelectField label={["Font", "الخط"]} value={layer.font} options={Object.entries(fonts).map(([key, f]) => [key, f.label])} onChange={(font) => changeText({ font })} />
    <Tick label={["Bold", "عريض"]} checked={layer.bold} onChange={(bold) => changeText({ bold })} />
    <Swatches label={["Text colour", "لون النص"]} colors={basicColors} value={layer.color} onChange={(color) => change({ color }, "color")} />
    <Tick label={["Background", "خلفية"]} checked={Boolean(layer.back)} onChange={(on) => changeText({ back: on ? "#8A1538" : null })} />
    {layer.back && <Swatches label={["Background colour", "لون الخلفية"]} colors={basicColors} value={layer.back} onChange={(back) => change({ back }, "back")} />}
  </>
);

const edges = [["Left", "اليسار"], ["Top", "الأعلى"], ["Right", "اليمين"], ["Bottom", "الأسفل"]];
/** Turning and colouring a product that came from the 3D library. */
const EditModel = ({ model, onModel }) => {
  const { turn, high, parts } = model;
  return (
    <Section title={["3D product", "المنتج ثلاثي الأبعاد"]} open>
      <Slider label={["Turn it round", "أدره"]} min={-180} max={180} step={5} value={turn} onChange={(n) => onModel({ turn: n }, "turn 3d")} />
      <Slider label={["Look from higher or lower", "انظر من أعلى أو أسفل"]} min={0} max={80} step={2} value={high} onChange={(n) => onModel({ high: n }, "high 3d")} />
      <div><p className="mb-2 text-sm font-medium text-gray-700">{t(["Colour style", "نمط الألوان"])}</p><StyleRow onPick={(key) => onModel({ parts: restyle(parts, key) })} /></div>
      <Link to="/3d-model-maker-qatar" onClick={() => remember.set("model", { ehanModel: 1, parts })} className={`${plainButton} self-start`}>{t(["Change its parts in the 3D maker", "عدّل أجزاءه في الصانع ثلاثي الأبعاد"])}</Link>
    </Section>
  );
};

const EditPicture = ({ layer, change, cropTo, onBackground, onModel }) => {
  const crop = layer.crop || noCrop;
  return (
    <div>
      {layer.model && <EditModel model={layer.model} onModel={onModel} />}
      <div className="flex flex-wrap gap-2 pb-4">
        <PictureButton onPicture={(image) => change((l) => ({ image, crop: undefined, quad: refitQuad(cropQuad(l.quad, l.crop), l.image, image) }))}>{t(["Replace picture", "استبدال الصورة"])}</PictureButton>
        <button type="button" onClick={onBackground} className={plainButton}>{t(["Use as background", "استخدمها كخلفية"])}</button>
      </div>
      <Section title={["Background of the picture", "خلفية الصورة"]} open>
        <Tick label={["Remove a plain background", "إزالة الخلفية السادة"]} checked={Boolean(layer.clear)} onChange={(on) => change({ clear: on ? 0.2 : undefined })} />
        {layer.clear && <Slider label={["How much to remove", "مقدار الإزالة"]} min={0.05} value={layer.clear} onChange={(clear) => change({ clear }, "clear")} />}
      </Section>
      <Section title={["Crop and shape", "القص والشكل"]}>
        <div className="grid grid-cols-2 gap-4">
          {edges.map((label, i) => (
            <Slider key={label[0]} label={label} max={0.9} step={0.01} value={crop[i]} onChange={(n) => cropTo(crop.map((v, k) => (k === i ? Math.min(n, 0.92 - crop[(i + 2) % 4]) : v)))} />
          ))}
        </div>
        <SelectField label={["Shape", "الشكل"]} value={layer.mask || "none"} options={masks} onChange={(mask) => change({ mask })} />
      </Section>
    </div>
  );
};

const Look = ({ look, onLook }) => (
  <>
    {lookParts.map(([key, label]) => (
      <Slider key={key} label={label} min={-1} value={look?.[key] || 0} onChange={(n) => onLook({ ...look, [key]: n })} />
    ))}
    {!isPlainLook(look) && <button type="button" onClick={() => onLook(undefined)} className={`${plainButton} self-start`}>{t(["Reset", "إعادة ضبط"])}</button>}
  </>
);

const places = [["left", ["Left", "يسار"]], ["centre", ["Centre", "وسط"]], ["right", ["Right", "يمين"]], ["top", ["Top", "أعلى"]], ["middle", ["Middle", "منتصف"]], ["bottom", ["Bottom", "أسفل"]]];

export const EditPanel = ({ layer, change, changeText, resize, onProduct, beside, one, onBeside, onModel, cropTo, onAlign, onBackground, onCutMore, placing, onPlacing }) => {
  if (!layer) return <p className="text-gray-600">{t(["Choose an item on the picture or in the Layers tab, or add a new one.", "اختر عنصراً من الصورة أو من تبويب الطبقات، أو أضف عنصراً جديداً."])}</p>;
  return (
    <>
      {layer.type === "product" && <EditProduct key={`${layer.id} ${layer.name}`} {...{ layer, change, resize, onProduct, beside, one, onBeside, placing, onPlacing }} />}
      {layer.type === "text" && <EditText key={layer.id} {...{ layer, change, changeText }} />}
      {layer.type === "image" && <EditPicture key={layer.id} {...{ layer, change, cropTo, onBackground, onModel }} />}
      {layer.type === "shape" && <Swatches label={["Colour", "اللون"]} colors={basicColors} value={layer.color} onChange={(color) => change({ color }, "color")} />}
      {layer.type === "cutout" && <button type="button" onClick={onCutMore} className={plainButton}>{t(["Add to or erase this piece", "أضف إلى هذا الجزء أو امسح منه"])}</button>}
      {layer.type !== "cutout" && (
        <div key={`${layer.id} more`} className="border-t border-gray-200">
          <Section title={["Light, colour and shadow", "الإضاءة والألوان والظل"]}>
            <Look look={layer.look} onLook={(look) => change({ look }, "look")} />
            <Slider label={["Shadow", "الظل"]} value={layer.shadow || 0} onChange={(shadow) => change({ shadow }, "shadow")} />
            <Slider label={["See-through", "الشفافية"]} min={0.1} value={layer.opacity} onChange={(opacity) => change({ opacity }, "opacity")} />
            {products[layer.name]?.kind === "surface" && <Slider label={["Light and shadow from the photo", "الإضاءة والظل من الصورة"]} value={layer.light} onChange={(light) => change({ light }, "light")} />}
          </Section>
          <Section title={["Position", "الموضع"]}>
            <div className="grid grid-cols-3 gap-2">
              {places.map(([key, label]) => (
                <button key={key} type="button" disabled={layer.locked} onClick={() => onAlign(key)} className={`${plainButton} !px-2 text-sm`}>{t(label)}</button>
              ))}
            </div>
            {layer.type === "image" && <button type="button" disabled={layer.locked} onClick={() => change({ quad: wholeQuad })} className={plainButton}>{t(["Fill the whole picture", "ملء الصورة كاملة"])}</button>}
            <Tick label={["Move each corner freely, to match the angle of the photo", "تحريك كل زاوية بحرية لتطابق زاوية الصورة"]} checked={layer.free} onChange={(free) => change({ free })} />
          </Section>
        </div>
      )}
    </>
  );
};

/* ── Add ──────────────────────────────────────────────────── */

const blank = { width: 1200, height: 800 };
const shapes = [["box", ["Box", "مربع"]], ["circle", ["Circle", "دائرة"]], ["line", ["Line", "خط"]], ["arrow", ["Arrow", "سهم"]]];

/** The whole 3D library, fetched when it is opened. */
const MoreModels = ({ onModel }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-t border-gray-200 pt-4">
      <h3 className="text-sm font-semibold text-ink">{t(["More products in 3D", "منتجات أخرى ثلاثية الأبعاد"])}</h3>
      <p className="mt-1 mb-3 text-sm text-gray-700">{t(["Furniture, kitchens, doors, tents, shop fittings, signs and gifts. Put one on your photo, turn it and change its colours.", "أثاث ومطابخ وأبواب وخيام وتجهيزات محلات ولافتات وهدايا. ضعها على صورتك وأدرها وغيّر ألوانها."])}</p>
      {open ? <Suspense fallback={<p className="text-gray-600">{t(["Loading…", "جارٍ التحميل…"])}</p>}><ProductShelf start="living" onPick={onModel} /></Suspense> : <button type="button" onClick={() => setOpen(true)} className={plainButton}>{t(["Show the 3D products", "اعرض المنتجات ثلاثية الأبعاد"])}</button>}
    </div>
  );
};

/** Lets an item be dragged onto the picture with a mouse. Touch screens tap it instead. */
const draggable = (item) => ({ draggable: true, onDragStart: (e) => { e.dataTransfer.setData(DRAG, item); e.dataTransfer.effectAllowed = "copy"; } });

export const AddPanel = ({ onProduct, onModel, beside, one, onBeside, onText, onPicture, onShape, onRoom }) => (
  <>
    <div>
      <ReplaceChoice beside={beside} onChange={onBeside} one={one} />
      <p className="mt-2 text-sm text-gray-600">{beside ? t(["Click a product to add it to the picture.", "انقر على المنتج لإضافته إلى الصورة."]) : t(["Click a product and it takes the place of the last one. Drag it onto the picture to add it.", "انقر على المنتج ليحل محل السابق، أو اسحبه إلى الصورة لإضافته."])}</p>
    </div>
    <div>
      <h3 className="text-sm font-medium text-gray-700">{t(["Ready rooms, with everything in them", "غرف جاهزة بكل محتوياتها"])}</h3>
      <div className="mt-2 flex flex-wrap gap-2">
        {rooms.map(({ key, label }) => <button key={key} type="button" onClick={() => onRoom(key)} className={`${plainButton} !px-3 text-sm`}>{t(label)}</button>)}
      </div>
    </div>
    <div className="flex flex-wrap gap-2">
      <button type="button" {...draggable("text")} onClick={onText} className={plainButton}><FaFont size={14} aria-hidden="true" /> {t(["Text", "نص"])}</button>
      <PictureButton onPicture={onPicture}>{t(["Picture", "صورة"])}</PictureButton>
      {shapes.map(([kind, label]) => (
        <button key={kind} type="button" {...draggable(`shape ${kind}`)} onClick={() => onShape(kind)} className={`${plainButton} !px-3`}>{t(label)}</button>
      ))}
    </div>
    <div className="rounded-md bg-limestone p-3">
      <h3 className="text-sm font-semibold text-ink">{t(["L, U, half circle or your own shape", "حرف L أو U أو نصف دائرة أو شكل خاص"])}</h3>
      <p className="mt-1 text-sm text-gray-700">{t(["Kitchens and cabinets in special shapes are made in the 3D maker. There you can also put them in your photo.", "المطابخ والخزائن بالأشكال الخاصة تُصمم في الصانع ثلاثي الأبعاد، ويمكنك هناك وضعها في صورتك."])}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {[["run-kitchen-l", ["L kitchen", "مطبخ L"]], ["run-kitchen-u", ["U kitchen", "مطبخ U"]], ["run-cabinet-round", ["Half circle", "نصف دائرة"]], ["run-kitchen-own", ["Own shape", "شكل خاص"]]].map(([key, label]) => (
          <Link key={key} to={`/3d-model-maker-qatar?design=${key}`} className={`${plainButton} !px-3 text-sm`}>{t(label)}</Link>
        ))}
      </div>
    </div>
    <div>
      <h3 className="text-sm font-medium text-gray-700">{t(["Products", "المنتجات"])}</h3>
      <div className="mt-2 grid grid-cols-2 gap-2">
        {Object.entries(products).map(([name, p]) => (
          <button key={name} type="button" {...draggable(`product ${name}`)} onClick={() => onProduct(name)} className={`${tile} border-gray-300 cursor-grab`}>
            <Thumb standard layer={productLayer(name, null, blank)} />
            {t(p.label)}
          </button>
        ))}
      </div>
    </div>
    <MoreModels onModel={onModel} />
  </>
);

/* ── Layers ───────────────────────────────────────────────── */

const small = "w-14 h-auto shrink-0 bg-white border border-gray-200 rounded-sm";
const icon = "w-14 h-10 shrink-0 inline-flex items-center justify-center bg-white border border-gray-200 rounded-sm text-gray-600";
const LayerThumb = ({ layer }) => {
  if (layer.type === "product") return <Thumb layer={layer} className={small} />;
  if (layer.type === "image") return <PictureThumb image={layer.image} className={small} />;
  const Icon = layer.type === "text" ? FaFont : FaShapes;
  return <span className={icon}><Icon size={15} aria-hidden="true" style={{ color: layer.type === "shape" ? layer.color : undefined }} /></span>;
};

/** The order of the items. Each can be moved with its arrows or dragged by its handle. */
export const LayersPanel = ({ layers, selected, photo, plain, onSelect, onMove, onChange, onLift }) => {
  const held = useRef(null);
  const chosen = layers.find((l) => l.id === selected);
  const drag = (e, id) => {
    const h = held.current;
    if (!h) return;
    const steps = Math.trunc((e.clientY - h.y) / h.row);
    if (!steps) return;
    h.y += steps * h.row;
    onMove(id, -steps, h.key);
  };
  return (
    <div>
      <p className="text-sm text-gray-600">{t(["The first item in the list is at the front. Use the arrows, or drag the handle, to move pictures and products up or down.", "العنصر الأول في القائمة هو الأقرب للأمام. استخدم الأسهم أو اسحب المقبض لتحريك الصور والمنتجات للأعلى أو للأسفل."])}</p>
      <ol className="mt-3 divide-y divide-gray-200 border-y border-gray-200">
        {[...layers].reverse().map((l, i) => (
          <li key={l.id} className={`py-1 ${l.id === selected ? "bg-limestone" : ""}`}>
            <div className="flex items-center">
              <span
                aria-hidden="true"
                className="w-8 h-11 shrink-0 flex items-center justify-center text-gray-400 cursor-grab touch-none"
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  held.current = { y: e.clientY, row: e.currentTarget.closest("li").offsetHeight, key: `order ${e.timeStamp}` };
                  onSelect(l.id);
                }}
                onPointerMove={(e) => drag(e, l.id)}
                onPointerUp={() => { held.current = null; }}
                onPointerCancel={() => { held.current = null; }}
              >
                <FaGripVertical size={13} />
              </span>
              <button type="button" aria-pressed={l.id === selected} onClick={() => onSelect(l.id)} className={`flex-1 min-w-0 min-h-[48px] flex items-center gap-2 text-start ${l.hidden ? "opacity-50" : ""} ${l.id === selected ? "font-semibold" : ""} ${focus}`}>
                <LayerThumb layer={l} />
                <span className="min-w-0 text-sm leading-snug line-clamp-2 break-words">{t(layerName(l))}</span>
              </button>
              <button type="button" aria-label={t(["Move up, to the front", "للأعلى، نحو الأمام"])} title={t(["Move up", "للأعلى"])} disabled={i === 0} onClick={() => onMove(l.id, 1)} className={iconButton}><FaArrowUp size={13} aria-hidden="true" /></button>
              <button type="button" aria-label={t(["Move down, to the back", "للأسفل، نحو الخلف"])} title={t(["Move down", "للأسفل"])} disabled={i === layers.length - 1} onClick={() => onMove(l.id, -1)} className={iconButton}><FaArrowDown size={13} aria-hidden="true" /></button>
            </div>
          </li>
        ))}
        <li className="py-1 flex items-center">
          <span className="w-8 shrink-0" />
          <PictureThumb image={photo} className={small} />
          <span className="flex-1 min-w-0 px-2 text-sm leading-snug text-gray-600">{plain ? t(["Plain background", "خلفية سادة"]) : t(["Background photo", "صورة الخلفية"])}</span>
          <button type="button" aria-label={t(["Move the background photo up, as a picture of its own", "رفع صورة الخلفية لتصبح صورة مستقلة"])} title={t(["Move up", "للأعلى"])} disabled={plain} onClick={onLift} className={iconButton}><FaArrowUp size={13} aria-hidden="true" /></button>
          <span className="w-10 shrink-0" />
        </li>
      </ol>
      {chosen && (
        <div className="mt-5 flex flex-col gap-4">
          <TextField key={chosen.id} label={["Name in the list", "الاسم في القائمة"]} value={chosen.title ?? t(kindName(chosen))} maxLength={40} onChange={(title) => onChange(chosen.id, { title }, "title")} />
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => onChange(chosen.id, { hidden: !chosen.hidden })} className={plainButton}>
              {chosen.hidden ? <FaEye size={15} aria-hidden="true" /> : <FaEyeSlash size={15} aria-hidden="true" />} {chosen.hidden ? t(["Show", "إظهار"]) : t(["Hide", "إخفاء"])}
            </button>
            <button type="button" onClick={() => onChange(chosen.id, { locked: !chosen.locked })} className={plainButton}>
              {chosen.locked ? <FaLockOpen size={13} aria-hidden="true" /> : <FaLock size={13} aria-hidden="true" />} {chosen.locked ? t(["Unlock", "إلغاء القفل"]) : t(["Lock", "قفل"])}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

/* ── Background ───────────────────────────────────────────── */

const scenes = [["room", ["Room", "غرفة"]], ["window", ["Window", "نافذة"]], ["ceiling", ["Ceiling", "سقف"]], ["yard", ["Yard", "فناء"]], ["gate", ["Entrance", "مدخل"]], ["hall", ["Event hall", "قاعة"]], ["studio", ["Plain", "سادة"]]];
const pictures = {};
export const sceneCanvas = (name) => (pictures[name] ||= sampleScene(name));

const SceneThumb = ({ name }) => {
  const ref = useRef(null);
  useEffect(() => { ref.current.getContext("2d").drawImage(sceneCanvas(name), 0, 0, 180, 120); }, [name]);
  return <canvas ref={ref} width="180" height="120" aria-hidden="true" className="w-full h-auto rounded-sm" />;
};

export const ScenePanel = ({ scene, photo, look, onScene, onLook }) => (
  <div>
    <Section title={["Sample pictures", "صور نموذجية"]} open>
      <p className="text-sm text-gray-600">{t(["Upload your own photo with the button above the picture, or use a sample.", "ارفع صورتك من الزر أعلى الصورة أو استخدم نموذجاً."])}</p>
      <div className="grid grid-cols-2 gap-2">
        {scenes.map(([name, label]) => (
          <button key={name} type="button" aria-pressed={!photo && name === scene} onClick={() => onScene(name)} className={`${tile} ${!photo && name === scene ? "border-maroon ring-1 ring-maroon" : "border-gray-300"}`}>
            <SceneThumb name={name} />
            {t(label)}
          </button>
        ))}
      </div>
    </Section>
    <Section title={["Light and colour of the photo", "إضاءة وألوان الصورة"]} open>
      <Look look={look} onLook={onLook} />
    </Section>
  </div>
);
