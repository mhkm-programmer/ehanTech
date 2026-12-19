import { useEffect, useRef, useState } from "react";
import { FaArrowDown, FaArrowUp, FaEye, FaEyeSlash, FaFont, FaImage, FaLock, FaLockOpen } from "react-icons/fa";
import { products, sampleScene } from "./products";
import { drawFlat } from "./render";
import { fonts, layerName, productLayer, styleDefaults } from "./layers";
import { FileButton, NumberField, SelectField, TextField, photoError, photoToCanvas, plainButton } from "./ui";
import { t } from "../i18n";

const CM = ["cm", "سم"];
const focus = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-maroon";
const tile = `flex flex-col items-center gap-1.5 p-2 rounded-md border bg-white text-sm leading-snug text-ink hover:border-maroon transition-colors ${focus}`;

/** A small drawing of a product, kept in proportion. */
const Thumb = ({ layer }) => {
  const ref = useRef(null);
  const { name, style, color, color2, fronts, handle } = layer;
  useEffect(() => {
    const canvas = ref.current;
    const c = canvas.getContext("2d");
    const { size: [w, h], depth } = styleDefaults(name, style);
    const flat = drawFlat(products[name], w, h, { name, style, color, color2, fronts, handle, depth, text: "", art: null, open: "half" }, 260);
    const k = Math.min(canvas.width / flat.width, canvas.height / flat.height);
    c.clearRect(0, 0, canvas.width, canvas.height);
    c.drawImage(flat, (canvas.width - flat.width * k) / 2, (canvas.height - flat.height * k) / 2, flat.width * k, flat.height * k);
  }, [name, style, color, color2, fronts, handle]);
  return <canvas ref={ref} width="192" height="128" aria-hidden="true" className="w-full h-auto" />;
};

const Swatches = ({ label, colors, value, onChange }) => {
  const name = colors.find(([c]) => c.toLowerCase() === value.toLowerCase())?.[1];
  return (
    <fieldset>
      <legend className="text-sm font-medium text-gray-700">
        {t(label)}: <span className="text-ink">{name ? t(name) : value}</span>
      </legend>
      <div className="mt-2 flex flex-wrap gap-2 items-center">
        {colors.map(([c, text]) => (
          <button
            key={c}
            type="button"
            title={t(text)}
            aria-label={t(text)}
            aria-pressed={c === value}
            onClick={() => onChange(c)}
            className={`w-10 h-10 rounded-full border border-gray-400 ${focus} ${c === value ? "ring-2 ring-offset-2 ring-maroon" : ""}`}
            style={{ backgroundColor: c }}
          />
        ))}
        <label className={`${plainButton} cursor-pointer !px-3 text-sm`}>
          {t(["Other", "آخر"])}
          <input type="color" value={value} onChange={(e) => onChange(e.target.value)} className="w-6 h-6 p-0 border-0 bg-transparent cursor-pointer" />
        </label>
      </div>
    </fieldset>
  );
};

const basicColors = [["#FFFFFF", ["White", "أبيض"]], ["#1B1C20", ["Black", "أسود"]], ["#8A1538", ["Maroon", "عنابي"]], ["#C8A464", ["Gold", "ذهبي"]], ["#1F2A44", ["Navy", "كحلي"]], ["#1F7A5C", ["Green", "أخضر"]]];

const Slider = ({ label, value, onChange, min = 0 }) => (
  <label className="block text-sm font-medium text-gray-700">
    {t(label)}
    <input type="range" min={min} max="1" step="0.05" value={value} onChange={(e) => onChange(Number(e.target.value))} className="mt-2 w-full accent-[#8A1538]" />
  </label>
);

/** A number the visitor can clear and retype; only usable values are passed on. */
const SizeField = ({ label, value, unit = CM, whole, onChange }) => {
  const [typed, setTyped] = useState(String(value));
  const n = whole ? parseInt(typed, 10) : parseFloat(typed);
  const good = n > 0 && n <= 5000;
  return (
    <NumberField
      label={label}
      unit={unit}
      value={good && n !== value ? String(value) : typed}
      invalid={!good}
      onChange={(text) => {
        setTyped(text);
        const next = whole ? parseInt(text, 10) : parseFloat(text);
        if (next > 0 && next <= 5000) onChange(next);
      }}
    />
  );
};

const PictureButton = ({ onPicture, children }) => {
  const [problem, setProblem] = useState(false);
  return (
    <>
      <FileButton onFile={(file) => photoToCanvas(file, 900).then((image) => { onPicture(image); setProblem(false); }, () => setProblem(true))}>
        <FaImage size={15} aria-hidden="true" /> {children}
      </FileButton>
      {problem && <p role="alert" className="w-full text-red-700">{t(photoError)}</p>}
    </>
  );
};

/* ── Edit ─────────────────────────────────────────────────── */

const EditProduct = ({ layer, change, resize, swap }) => {
  const { name, style } = layer;
  const product = products[name];
  const flat = name === "floor" || name === "ceiling";
  return (
    <>
      <SelectField label={["Product", "المنتج"]} value={name} options={Object.entries(products).map(([key, p]) => [key, p.label])} onChange={swap} />
      <fieldset>
        <legend className="text-sm font-medium text-gray-700">{t(["Style", "النوع"])}</legend>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {product.styles.map(([key, label]) => (
            <button key={key} type="button" aria-pressed={key === style} onClick={() => resize({ style: key })} className={`${tile} ${key === style ? "border-maroon ring-1 ring-maroon" : "border-gray-300"}`}>
              <Thumb layer={{ ...layer, style: key, color: key === style ? layer.color : styleDefaults(name, key).color }} />
              {t(label)}
            </button>
          ))}
        </div>
      </fieldset>
      <Swatches label={["Colour", "اللون"]} colors={product.colors} value={layer.color} onChange={(color) => change({ color }, "color")} />
      {product.second && <Swatches label={product.second.label} colors={product.second.colors} value={layer.color2} onChange={(color2) => change({ color2 }, "color2")} />}
      <div className="grid grid-cols-2 gap-4">
        <SizeField key={`w${style}`} label={["Width", "العرض"]} value={layer.size[0]} onChange={(w) => resize({ size: [w, layer.size[1]] }, "width")} />
        <SizeField key={`h${style}`} label={flat ? ["Length", "الطول"] : ["Height", "الارتفاع"]} value={layer.size[1]} onChange={(h) => resize({ size: [layer.size[0], h] }, "height")} />
        {layer.depth >= 20 || styleDefaults(name, style).depth >= 20 ? (
          <SizeField key={`d${style}`} label={product.depthLabel?.[style] || ["Depth", "العمق"]} value={layer.depth} onChange={(depth) => change({ depth }, "depth")} />
        ) : null}
        <SizeField key="qty" label={["Quantity", "الكمية"]} unit={null} whole value={layer.qty} onChange={(qty) => change({ qty }, "qty")} />
        {product.choices?.map(({ key, label, options }) => (
          <SelectField key={key} label={label} value={layer[key]} options={options} onChange={(value) => change({ [key]: value })} />
        ))}
      </div>
      {product.art && (
        <div className="space-y-4">
          <TextField label={["Text on the product", "النص على المنتج"]} value={layer.text} maxLength={40} onChange={(text) => change({ text }, "text")} />
          <div className="flex flex-wrap gap-3">
            <PictureButton onPicture={(art) => change({ art })}>{t(["Add logo or picture", "أضف شعاراً أو صورة"])}</PictureButton>
            {layer.art && <button type="button" onClick={() => change({ art: null })} className={plainButton}>{t(["Remove", "إزالة"])}</button>}
          </div>
        </div>
      )}
      {product.kind === "surface" && <Slider label={["Light and shadow from the photo", "الإضاءة والظل من الصورة"]} value={layer.light} onChange={(light) => change({ light }, "light")} />}
    </>
  );
};

const EditText = ({ layer, change, changeText }) => (
  <>
    <label className="block text-sm font-medium text-gray-700">
      {t(["Text", "النص"])}
      <textarea dir="auto" rows="2" maxLength={160} value={layer.text} onChange={(e) => changeText({ text: e.target.value }, "words")} className="mt-1.5 w-full px-3 py-2 bg-white border border-gray-300 rounded-md text-base text-ink focus:outline-none focus:border-maroon focus:ring-2 focus:ring-maroon/20" />
    </label>
    <SelectField label={["Font", "الخط"]} value={layer.font} options={Object.entries(fonts).map(([key, f]) => [key, f.label])} onChange={(font) => changeText({ font })} />
    <label className="flex items-center gap-2 min-h-[44px] text-sm font-medium text-gray-700">
      <input type="checkbox" checked={layer.bold} onChange={(e) => changeText({ bold: e.target.checked })} className="w-5 h-5 accent-[#8A1538]" /> {t(["Bold", "عريض"])}
    </label>
    <Swatches label={["Text colour", "لون النص"]} colors={basicColors} value={layer.color} onChange={(color) => change({ color }, "color")} />
    <label className="flex items-center gap-2 min-h-[44px] text-sm font-medium text-gray-700">
      <input type="checkbox" checked={Boolean(layer.back)} onChange={(e) => changeText({ back: e.target.checked ? "#8A1538" : null })} className="w-5 h-5 accent-[#8A1538]" /> {t(["Background", "خلفية"])}
    </label>
    {layer.back && <Swatches label={["Background colour", "لون الخلفية"]} colors={basicColors} value={layer.back} onChange={(back) => change({ back }, "back")} />}
  </>
);

export const EditPanel = ({ layer, change, changeText, resize, swap, onCutMore }) => {
  if (!layer) return <p className="text-gray-600">{t(["Choose an item on the picture or in the Layers tab, or add a new one.", "اختر عنصراً من الصورة أو من تبويب الطبقات، أو أضف عنصراً جديداً."])}</p>;
  return (
    <>
      {layer.type === "product" && <EditProduct key={`${layer.id} ${layer.name}`} {...{ layer, change, resize, swap }} />}
      {layer.type === "text" && <EditText key={layer.id} {...{ layer, change, changeText }} />}
      {layer.type === "shape" && <Swatches label={["Colour", "اللون"]} colors={basicColors} value={layer.color} onChange={(color) => change({ color }, "color")} />}
      {layer.type === "cutout" && <button type="button" onClick={onCutMore} className={plainButton}>{t(["Add to or erase this piece", "أضف إلى هذا الجزء أو امسح منه"])}</button>}
      {layer.type !== "cutout" && (
        <>
          <Slider label={["See-through", "الشفافية"]} min={0.1} value={layer.opacity} onChange={(opacity) => change({ opacity }, "opacity")} />
          <label className="flex items-center gap-2 min-h-[44px] text-sm font-medium text-gray-700">
            <input type="checkbox" checked={layer.free} onChange={(e) => change({ free: e.target.checked })} className="w-5 h-5 accent-[#8A1538]" />
            {t(["Move each corner freely, to match the angle of the photo", "تحريك كل زاوية بحرية لتطابق زاوية الصورة"])}
          </label>
        </>
      )}
    </>
  );
};

/* ── Add ──────────────────────────────────────────────────── */

const blank = { width: 1200, height: 800 };
const shapes = [["box", ["Box", "مربع"]], ["circle", ["Circle", "دائرة"]], ["line", ["Line", "خط"]], ["arrow", ["Arrow", "سهم"]]];

export const AddPanel = ({ onProduct, onText, onPicture, onShape }) => (
  <>
    <div className="flex flex-wrap gap-2">
      <button type="button" onClick={onText} className={plainButton}><FaFont size={14} aria-hidden="true" /> {t(["Text", "نص"])}</button>
      <PictureButton onPicture={onPicture}>{t(["Picture", "صورة"])}</PictureButton>
      {shapes.map(([kind, label]) => (
        <button key={kind} type="button" onClick={() => onShape(kind)} className={`${plainButton} !px-3`}>{t(label)}</button>
      ))}
    </div>
    <div>
      <h3 className="text-sm font-medium text-gray-700">{t(["Products", "المنتجات"])}</h3>
      <div className="mt-2 grid grid-cols-2 gap-2">
        {Object.entries(products).map(([name, p]) => (
          <button key={name} type="button" onClick={() => onProduct(name)} className={`${tile} border-gray-300`}>
            <Thumb layer={productLayer(name, null, blank)} />
            {t(p.label)}
          </button>
        ))}
      </div>
    </div>
  </>
);

/* ── Layers ───────────────────────────────────────────────── */

const iconButton = `w-10 h-10 shrink-0 inline-flex items-center justify-center rounded-md text-gray-600 hover:text-maroon disabled:opacity-30 ${focus}`;

export const LayersPanel = ({ layers, selected, onSelect, onMove, onChange }) => (
  <div>
    <p className="text-sm text-gray-600">{t(["The first item in the list is at the front. Use the arrows to change the order.", "العنصر الأول في القائمة هو الأقرب للأمام. استخدم الأسهم لتغيير الترتيب."])}</p>
    <ol className="mt-3 divide-y divide-gray-200 border-y border-gray-200">
      {[...layers].reverse().map((l, i) => (
        <li key={l.id} className={`flex items-center ${l.id === selected ? "bg-limestone" : ""}`}>
          <button type="button" aria-pressed={l.id === selected} onClick={() => onSelect(l.id)} className={`flex-1 min-w-0 min-h-[48px] px-2 text-start truncate ${l.hidden ? "text-gray-400" : "text-ink"} ${l.id === selected ? "font-semibold" : ""} ${focus}`}>
            {t(layerName(l))}
          </button>
          <button type="button" aria-label={t(["Bring forward", "تقديم"])} disabled={i === 0} onClick={() => onMove(l.id, 1)} className={iconButton}><FaArrowUp size={13} aria-hidden="true" /></button>
          <button type="button" aria-label={t(["Send back", "تأخير"])} disabled={i === layers.length - 1} onClick={() => onMove(l.id, -1)} className={iconButton}><FaArrowDown size={13} aria-hidden="true" /></button>
          <button type="button" aria-label={l.hidden ? t(["Show", "إظهار"]) : t(["Hide", "إخفاء"])} onClick={() => onChange(l.id, { hidden: !l.hidden })} className={iconButton}>
            {l.hidden ? <FaEyeSlash size={15} aria-hidden="true" /> : <FaEye size={15} aria-hidden="true" />}
          </button>
          <button type="button" aria-label={l.locked ? t(["Unlock", "إلغاء القفل"]) : t(["Lock", "قفل"])} onClick={() => onChange(l.id, { locked: !l.locked })} className={iconButton}>
            {l.locked ? <FaLock size={13} aria-hidden="true" /> : <FaLockOpen size={13} aria-hidden="true" />}
          </button>
        </li>
      ))}
      <li className="px-2 min-h-[48px] flex items-center text-gray-500">{t(["Your photo (always at the back)", "صورتك (دائماً في الخلف)"])}</li>
    </ol>
  </div>
);

/* ── Background ───────────────────────────────────────────── */

const scenes = [["room", ["Room", "غرفة"]], ["window", ["Window", "نافذة"]], ["ceiling", ["Ceiling", "سقف"]], ["yard", ["Yard", "فناء"]], ["gate", ["Entrance", "مدخل"]], ["hall", ["Event hall", "قاعة"]], ["studio", ["Plain", "سادة"]]];
const pictures = {};
export const sceneCanvas = (name) => (pictures[name] ||= sampleScene(name));

const SceneThumb = ({ name }) => {
  const ref = useRef(null);
  useEffect(() => { ref.current.getContext("2d").drawImage(sceneCanvas(name), 0, 0, 180, 120); }, [name]);
  return <canvas ref={ref} width="180" height="120" aria-hidden="true" className="w-full h-auto rounded-sm" />;
};

export const ScenePanel = ({ scene, photo, onScene }) => (
  <fieldset>
    <legend className="text-sm text-gray-600">{t(["Upload your own photo with the button above the picture, or use a sample.", "ارفع صورتك من الزر أعلى الصورة أو استخدم نموذجاً."])}</legend>
    <div className="mt-3 grid grid-cols-2 gap-2">
      {scenes.map(([name, label]) => (
        <button key={name} type="button" aria-pressed={!photo && name === scene} onClick={() => onScene(name)} className={`${tile} ${!photo && name === scene ? "border-maroon ring-1 ring-maroon" : "border-gray-300"}`}>
          <SceneThumb name={name} />
          {t(label)}
        </button>
      ))}
    </div>
  </fieldset>
);
