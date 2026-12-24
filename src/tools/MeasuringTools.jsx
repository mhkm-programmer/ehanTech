import { useEffect, useMemo, useRef, useState } from "react";
import { FaCamera, FaPlus, FaTrashAlt } from "react-icons/fa";
import SendOrder from "./SendOrder";
import { orderNumber } from "./orderPhotos";
import { sampleScene } from "./products";
import { format } from "./calculators";
import { FileButton, NumberField, SelectField, photoError, photoToCanvas, plainButton, primaryButton, remember } from "./ui";
import { t } from "../i18n";

const CM = ["cm", "سم"];
const arrows = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

const Panel = ({ title, text, children }) => (
  <div className="border border-gray-200 rounded bg-white p-5 sm:p-8">
    <h3 className="text-xl font-semibold text-ink">{t(title)}</h3>
    <p className="mt-2 mb-6 text-gray-600 max-w-2xl leading-relaxed">{t(text)}</p>
    {children}
  </div>
);

/* ── Measure from a photo ─────────────────────────────────── */

// The sample room's back wall is 272 cm high, so its first line is true to size.
const sampleLines = [
  { id: 0, a: [0.2, 0.1375], b: [0.2, 0.75] },
  { id: 1, a: [0.325, 0.6], b: [0.675, 0.6] },
];
const photoLines = [
  { id: 0, a: [0.25, 0.3], b: [0.25, 0.7] },
  { id: 1, a: [0.35, 0.5], b: [0.75, 0.5] },
];

const knownLengths = [
  ["", ["Choose an object", "اختر جسماً"]],
  ["29.7", ["A4 paper, long side", "ورقة A4، الضلع الطويل"]],
  ["8.56", ["Bank card, long side", "بطاقة بنكية، الضلع الطويل"]],
  ["210", ["Standard door height", "ارتفاع باب قياسي"]],
];

export const PhotoMeasure = () => {
  const [photo, setPhoto] = useState(null);
  const [problem, setProblem] = useState(false);
  const [lines, setLines] = useState(sampleLines);
  const [known, setKnown] = useState("272");
  const [number] = useState(orderNumber);
  const boxRef = useRef(null);
  const drag = useRef(null);

  const picture = useMemo(() => photo || sampleScene("window"), [photo]);
  const src = useMemo(() => picture.toDataURL("image/jpeg", 0.88), [picture]);
  const pixels = ({ a, b }) => Math.hypot((a[0] - b[0]) * picture.width, (a[1] - b[1]) * picture.height);
  const knownCm = parseFloat(known);
  const ready = knownCm > 0 && pixels(lines[0]) > 2;
  const lengthOf = (line) => (pixels(line) / pixels(lines[0])) * knownCm;
  const label = (line) => (ready ? `${format(lengthOf(line), 1)} ${t(CM)}` : "?");

  const openPhoto = async (file) => {
    try {
      setPhoto(await photoToCanvas(file, 1600));
      setLines(photoLines);
      setKnown("");
      setProblem(false);
    } catch {
      setProblem(true);
    }
  };
  const move = (id, end, x, y) =>
    setLines((list) => list.map((l) => (l.id === id ? { ...l, [end]: [Math.min(Math.max(x, 0), 1), Math.min(Math.max(y, 0), 1)] } : l)));

  const measured = lines.slice(1);
  const message = [
    t(["Hello Ehan Tech, I measured these from a photo:", "مرحباً إيهان تيك، هذه قياسات من صورة:"]),
    ...measured.map((l, i) => `${i + 1}: ${label(l)}`),
  ].join("\n");

  /** The photo with the lines and their sizes on it. */
  const marked = () => {
    const canvas = Object.assign(document.createElement("canvas"), { width: picture.width, height: picture.height });
    const c = canvas.getContext("2d");
    c.drawImage(picture, 0, 0);
    const unit = Math.max(picture.width, picture.height) / 100;
    Object.assign(c, { font: `600 ${unit * 2.2}px "Readex Pro", sans-serif`, textAlign: "center", textBaseline: "middle", lineWidth: unit * 0.4 });
    lines.forEach((l, i) => {
      const [[x1, y1], [x2, y2]] = [l.a, l.b].map(([x, y]) => [x * picture.width, y * picture.height]);
      c.strokeStyle = c.fillStyle = l.id ? "#14627A" : "#8A1538";
      c.beginPath();
      c.moveTo(x1, y1);
      c.lineTo(x2, y2);
      c.stroke();
      const text = `${l.id ? `${i}: ` : ""}${label(l)}`;
      const wide = c.measureText(text).width + unit * 2;
      c.fillRect((x1 + x2) / 2 - wide / 2, (y1 + y2) / 2 - unit * 1.8, wide, unit * 3.6);
      c.fillStyle = "#fff";
      c.fillText(text, (x1 + x2) / 2, (y1 + y2) / 2);
    });
    return canvas;
  };

  return (
    <Panel
      title={["Measuring tape for photos", "شريط قياس للصور"]}
      text={[
        "Place the maroon line along something whose real length you know, such as an A4 sheet on the wall. Enter that length, then drag the other lines over what you want to measure.",
        "ضع الخط العنابي على شيء تعرف طوله الحقيقي مثل ورقة A4 على الجدار، وأدخل الطول، ثم اسحب الخطوط الأخرى فوق ما تريد قياسه.",
      ]}
    >
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 min-w-0">
          <div ref={boxRef} dir="ltr" className="relative mx-auto select-none overflow-hidden rounded-sm" style={{ maxWidth: `calc(70vh * ${picture.width / picture.height})` }}>
            <img src={src} alt={t(["Photo being measured", "الصورة المطلوب قياسها"])} draggable="false" className="block w-full h-auto" />
            <svg className="absolute inset-0 w-full h-full" aria-hidden="true">
              {lines.map((l) => (
                <g key={l.id}>
                  {[["#fff", 6], [l.id ? "#14627A" : "#8A1538", 3]].map(([stroke, width]) => (
                    <line key={stroke} x1={`${l.a[0] * 100}%`} y1={`${l.a[1] * 100}%`} x2={`${l.b[0] * 100}%`} y2={`${l.b[1] * 100}%`} stroke={stroke} strokeWidth={width} />
                  ))}
                </g>
              ))}
            </svg>
            {lines.map((l, i) => (
              <span key={l.id} className={`absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none whitespace-nowrap rounded px-2 py-0.5 text-sm font-semibold text-white ${l.id ? "bg-[#14627A]" : "bg-maroon"}`} style={{ left: `${(l.a[0] + l.b[0]) * 50}%`, top: `${(l.a[1] + l.b[1]) * 50}%` }}>
                {l.id ? `${i}: ` : ""}<bdi>{label(l)}</bdi>
              </span>
            ))}
            {lines.flatMap((l, i) =>
              ["a", "b"].map((end) => (
                <button
                  key={`${l.id}${end}`}
                  type="button"
                  aria-label={l.id ? t([`Line ${i}, end ${end.toUpperCase()}`, `الخط ${i}، الطرف ${end === "a" ? "الأول" : "الثاني"}`]) : t([`Known length, end ${end.toUpperCase()}`, `الطول المعروف، الطرف ${end === "a" ? "الأول" : "الثاني"}`])}
                  className="absolute w-9 h-9 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center touch-none cursor-move rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                  style={{ left: `${l[end][0] * 100}%`, top: `${l[end][1] * 100}%` }}
                  onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); drag.current = `${l.id}${end}`; }}
                  onPointerMove={(e) => {
                    if (drag.current !== `${l.id}${end}`) return;
                    const box = boxRef.current.getBoundingClientRect();
                    move(l.id, end, (e.clientX - box.left) / box.width, (e.clientY - box.top) / box.height);
                  }}
                  onPointerUp={() => { drag.current = null; }}
                  onPointerCancel={() => { drag.current = null; }}
                  onKeyDown={(e) => {
                    if (!arrows[e.key]) return;
                    e.preventDefault();
                    move(l.id, end, l[end][0] + arrows[e.key][0] * 0.005, l[end][1] + arrows[e.key][1] * 0.005);
                  }}
                >
                  <span className={`w-4 h-4 rounded-full bg-white border-[3px] shadow ${l.id ? "border-[#14627A]" : "border-maroon"}`} />
                </button>
              ))
            )}
          </div>
        </div>
        <div className="lg:col-span-4 space-y-5">
          <FileButton onFile={openPhoto} className={primaryButton}>
            <FaCamera size={15} aria-hidden="true" /> {photo ? t(["Change photo", "تغيير الصورة"]) : t(["Upload your photo", "ارفع صورتك"])}
          </FileButton>
          {problem && <p role="alert" className="text-red-700">{t(photoError)}</p>}
          <SelectField label={["Known object", "جسم معروف الطول"]} value={knownLengths.some(([v]) => v === known) ? known : ""} options={knownLengths} onChange={setKnown} />
          <NumberField label={["Real length of the maroon line", "الطول الحقيقي للخط العنابي"]} unit={CM} value={known} invalid={known !== "" && !(knownCm > 0)} onChange={setKnown} />
          <ul aria-live="polite">
            {measured.map((l, i) => (
              <li key={l.id} className="flex items-center justify-between gap-3 py-2 border-t border-gray-200">
                <span className="text-gray-600">{t(["Line", "الخط"])} {i + 1}</span>
                <span className="font-semibold text-ink ms-auto"><bdi>{label(l)}</bdi></span>
                <button type="button" onClick={() => setLines((list) => list.filter((x) => x.id !== l.id))} aria-label={t([`Delete line ${i + 1}`, `حذف الخط ${i + 1}`])} className="w-10 h-10 flex items-center justify-center text-gray-500 hover:text-maroon">
                  <FaTrashAlt size={13} />
                </button>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              className={plainButton}
              onClick={() => setLines((list) => {
                const y = 0.25 + (list.length % 6) * 0.1;
                return [...list, { id: Math.max(...list.map((l) => l.id)) + 1, a: [0.35, y], b: [0.65, y] }];
              })}
            >
              <FaPlus size={12} aria-hidden="true" /> {t(["Add a line", "أضف خطاً"])}
            </button>
            {ready && measured.length > 0 && <SendOrder number={number} message={() => message} pictures={() => (photo ? [{ canvas: marked(), name: `${number}-sizes` }] : [])} whatsappLabel={["Send", "إرسال"]} className={plainButton} />}
          </div>
          <p className="text-sm text-gray-600">
            {t(["Works when both lines are on the same flat surface and the photo is taken straight on. We measure on site before making anything.", "تكون النتيجة صحيحة عندما يكون الخطان على السطح نفسه والصورة ملتقطة من الأمام مباشرة. نأخذ القياسات في الموقع قبل التنفيذ."])}
          </p>
        </div>
      </div>
    </Panel>
  );
};

/* ── Real-size ruler ──────────────────────────────────────── */

const CARD_MM = 85.6;

export const ScreenRuler = () => {
  // CSS pixels per millimetre; 96 per inch is only a guess until it is set.
  const [scale, setScale] = useState(() => Number(remember.get("ruler", 0)) || 96 / 25.4);
  useEffect(() => remember.set("ruler", scale), [scale]);
  const mm = Array.from({ length: 401 }, (_, i) => i);
  const sixteenths = Array.from({ length: 16 * 16 }, (_, i) => i);

  return (
    <Panel
      title={["Real-size ruler", "مسطرة بالحجم الحقيقي"]}
      text={[
        "Hold a bank card against the screen and move the slider until the outline is exactly as wide as the card. The ruler below is then true to size.",
        "ضع بطاقة بنكية على الشاشة وحرّك المؤشر حتى يصبح الإطار بعرض البطاقة تماماً، فتصبح المسطرة بالأسفل بالحجم الحقيقي.",
      ]}
    >
      <div dir="ltr" className="overflow-hidden">
        <div className="rounded-lg border-2 border-maroon bg-limestone flex items-center justify-center text-sm text-gray-600 text-center" style={{ width: CARD_MM * scale, height: 53.98 * scale }}>
          {t(["Bank card", "بطاقة بنكية"])}
        </div>
      </div>
      <label className="block mt-5 max-w-md text-sm font-medium text-gray-700">
        {t(["Card width on your screen", "عرض البطاقة على شاشتك"])}
        <input type="range" min="2.2" max="8" step="0.01" value={scale} onChange={(e) => setScale(Number(e.target.value))} className="mt-2 w-full accent-maroon" />
      </label>
      <div dir="ltr" className="mt-8 overflow-hidden border border-pearl bg-[#F7E7BE]">
        <svg width={400 * scale + 4} height="110" role="img" aria-label={t(["Ruler in centimetres and inches", "مسطرة بالسنتيمتر والبوصة"])} style={{ maxWidth: "none", display: "block" }}>
          {mm.map((i) => (
            <line key={i} x1={i * scale + 1} x2={i * scale + 1} y1="0" y2={i % 10 === 0 ? 26 : i % 5 === 0 ? 18 : 11} stroke="#1F1D24" strokeWidth="1" />
          ))}
          {mm.filter((i) => i % 10 === 0).map((i) => (
            <text key={i} x={i * scale + 4} y="38" fontSize="12" fill="#1F1D24">{i / 10 || "cm"}</text>
          ))}
          {sixteenths.map((i) => (
            <line key={i} x1={(i * 25.4 * scale) / 16 + 1} x2={(i * 25.4 * scale) / 16 + 1} y1="110" y2={i % 16 === 0 ? 84 : i % 8 === 0 ? 91 : i % 4 === 0 ? 97 : 102} stroke="#8A1538" strokeWidth="1" />
          ))}
          {sixteenths.filter((i) => i % 16 === 0).map((i) => (
            <text key={i} x={(i * 25.4 * scale) / 16 + 4} y="80" fontSize="12" fill="#8A1538">{i / 16 || "in"}</text>
          ))}
        </svg>
      </div>
    </Panel>
  );
};

/* ── Drawing scale ────────────────────────────────────────── */

const scales = ["10", "20", "25", "50", "75", "100", "200", "250", "500", "1000"].map((n) => [n, [`1:${n}`, `1:${n}`]]);

export const ScaleConverter = () => {
  const [scale, setScale] = useState("100");
  const [drawn, setDrawn] = useState("5");
  const [real, setReal] = useState("5");
  const tidy = (n) => (Number.isFinite(n) ? String(Number(n.toFixed(3))) : "");
  const fromDrawing = (value, by = scale) => { setDrawn(value); setReal(tidy((parseFloat(value) * by) / 100)); };
  const fromReal = (value) => { setReal(value); setDrawn(tidy((parseFloat(value) * 100) / scale)); };

  return (
    <Panel title={["Drawing scale", "مقياس الرسم"]} text={["Turn a length on a drawing into its real length, or the other way round.", "حوّل الطول على المخطط إلى الطول الحقيقي أو العكس."]}>
      <div className="grid sm:grid-cols-3 gap-5">
        <SelectField label={["Scale", "مقياس الرسم"]} value={scale} options={scales} onChange={(v) => { setScale(v); fromDrawing(drawn, v); }} />
        <NumberField label={["On the drawing", "على المخطط"]} unit={CM} value={drawn} onChange={(v) => fromDrawing(v)} />
        <NumberField label={["Real length", "الطول الحقيقي"]} unit={["m", "م"]} value={real} onChange={fromReal} />
      </div>
    </Panel>
  );
};

/* ── Units ────────────────────────────────────────────────── */

const units = {
  length: {
    label: ["Length", "الطول"],
    list: { m: [1, ["metres", "متر"]], cm: [0.01, ["centimetres", "سنتيمتر"]], mm: [0.001, ["millimetres", "مليمتر"]], ft: [0.3048, ["feet", "قدم"]], in: [0.0254, ["inches", "بوصة"]], yd: [0.9144, ["yards", "ياردة"]] },
  },
  area: {
    label: ["Area", "المساحة"],
    list: { m2: [1, ["square metres", "متر مربع"]], ft2: [0.09290304, ["square feet", "قدم مربع"]], yd2: [0.83612736, ["square yards", "ياردة مربعة"]], ha: [10000, ["hectares", "هكتار"]] },
  },
  volume: {
    label: ["Volume", "الحجم"],
    list: { m3: [1, ["cubic metres", "متر مكعب"]], l: [0.001, ["litres", "لتر"]], ft3: [0.028316846592, ["cubic feet", "قدم مكعب"]], gal: [0.003785411784, ["US gallons", "جالون أمريكي"]] },
  },
  weight: {
    label: ["Weight", "الوزن"],
    list: { kg: [1, ["kilograms", "كيلوغرام"]], g: [0.001, ["grams", "غرام"]], ton: [1000, ["tonnes", "طن"]], lb: [0.45359237, ["pounds", "رطل"]] },
  },
};

export const UnitConverter = () => {
  const [kind, setKind] = useState("length");
  const [unit, setUnit] = useState("m");
  const [value, setValue] = useState("1");
  const { list } = units[kind];
  const n = parseFloat(value);

  return (
    <Panel title={["Unit converter", "محوّل الوحدات"]} text={["Type a number once to see it in every unit.", "اكتب الرقم مرة واحدة لعرضه بجميع الوحدات."]}>
      <div className="grid sm:grid-cols-3 gap-5">
        <SelectField label={["Type", "النوع"]} value={kind} options={Object.entries(units).map(([k, u]) => [k, u.label])} onChange={(k) => { setKind(k); setUnit(Object.keys(units[k].list)[0]); }} />
        <NumberField label={["Value", "القيمة"]} value={value} onChange={setValue} />
        <SelectField label={["Unit", "الوحدة"]} value={unit} options={Object.entries(list).map(([k, [, label]]) => [k, label])} onChange={setUnit} />
      </div>
      <dl className="mt-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8" aria-live="polite">
        {Object.entries(list).filter(([k]) => k !== unit).map(([k, [factor, label]]) => (
          <div key={k} className="flex justify-between gap-4 py-3 border-t border-gray-200">
            <dt className="text-gray-600">{t(label)}</dt>
            <dd className="font-semibold text-maroon"><bdi dir="ltr">{Number.isFinite(n) ? ((n * list[unit][0]) / factor).toLocaleString("en", { maximumSignificantDigits: 7 }) : "0"}</bdi></dd>
          </div>
        ))}
      </dl>
    </Panel>
  );
};
