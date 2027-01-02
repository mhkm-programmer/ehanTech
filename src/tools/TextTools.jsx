import { useEffect, useRef, useState } from "react";
import { FaBackspace, FaDownload } from "react-icons/fa";
import { banglaPhonetic, caseChanges, countText, drawCode128, fitsCode128, keyboards } from "./codes";
import { SelectField, TextField, download, plainButton, primaryButton, toBlob } from "./ui";
import { t } from "../i18n";
import { Box, CopyButton, tab } from "./textUi";

// Text tools for the typing centre: change case, type in Arabic or Bangla,
// make a QR code or a barcode. Everything stays on the device.

const CaseTool = () => {
  const [text, setText] = useState("");
  const n = countText(text);
  return (
    <div className="flex flex-col gap-4">
      <Box label={["Your text", "النص"]} value={text} onChange={setText} rows={9} />
      <p className="text-sm text-gray-600" role="status">
        {t([`${n.words} words · ${n.characters} characters (${n.noSpaces} without spaces) · ${n.lines} lines`, `${n.words} كلمة · ${n.characters} حرفاً (${n.noSpaces} بدون مسافات) · ${n.lines} سطر`])}
      </p>
      <div className="flex flex-wrap gap-2">
        {caseChanges.map(([key, label, change]) => (
          <button key={key} type="button" disabled={!text} onClick={() => setText(change(text))} className={plainButton}>{t(label)}</button>
        ))}
        <CopyButton text={text} />
      </div>
    </div>
  );
};

const KeyboardTool = () => {
  const [lang, setLang] = useState("ar");
  const [text, setText] = useState("");
  const [phonetic, setPhonetic] = useState("");
  const box = useRef(null);
  const put = (key) => {
    // Read from the box itself, so quick taps never work on an older text.
    const el = box.current;
    const now = el ? el.value : text;
    const [a, b] = el ? [el.selectionStart, el.selectionEnd] : [now.length, now.length];
    const next = key === "back" ? (a === b ? now.slice(0, Math.max(0, a - 1)) + now.slice(b) : now.slice(0, a) + now.slice(b)) : now.slice(0, a) + key + now.slice(b);
    const at = key === "back" ? (a === b ? Math.max(0, a - 1) : a) : a + key.length;
    if (el) {
      el.value = next;
      el.setSelectionRange(at, at);
    }
    setText(next);
    requestAnimationFrame(() => el?.focus({ preventScroll: true }));
  };
  const keyClass = "min-w-0 h-11 px-2 rounded-md border border-gray-300 bg-white text-xl text-ink hover:border-maroon active:bg-maroon active:text-white";

  return (
    <div className="flex flex-col gap-4">
      <div role="group" aria-label={t(["Language", "اللغة"])} className="flex flex-wrap gap-2">
        {Object.entries(keyboards).map(([key, k]) => (
          <button key={key} type="button" aria-pressed={lang === key} onClick={() => setLang(key)} className={tab(lang === key)}>{t(k.label)}</button>
        ))}
      </div>
      {lang === "bn" && (
        <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 flex flex-col gap-3">
          <TextField label={["Type Bangla with English letters (ami bhalo achhi)", "اكتب البنغالية بحروف إنجليزية"]} value={phonetic} maxLength={2000} onChange={setPhonetic} />
          <p dir="auto" lang="bn" className="text-xl leading-relaxed text-ink min-h-[2rem]">{banglaPhonetic(phonetic)}</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={!phonetic} onClick={() => { setText((s) => `${s}${s && !s.endsWith(" ") ? " " : ""}${banglaPhonetic(phonetic)}`); setPhonetic(""); }} className={plainButton}>{t(["Add to the text below", "أضف إلى النص بالأسفل"])}</button>
            <p className="text-sm text-gray-600 self-center">{t(["aa = া, i = ি, ee = ী, u = ু, kh = খ, sh = শ, Sh = ষ, ng = ং", "aa = া، i = ি، ee = ী، u = ু، kh = খ، sh = শ"])}</p>
          </div>
        </div>
      )}
      <Box label={["Your text", "النص"]} value={text} onChange={setText} rows={6} dir={lang === "ar" ? "rtl" : "auto"} boxRef={box} />
      <div lang={lang} dir={lang === "ar" ? "rtl" : "ltr"} className="flex flex-col gap-1.5 select-none" aria-label={t(["On-screen keyboard", "لوحة المفاتيح على الشاشة"])}>
        {/* One even grid of keys, so a phone shows full rows instead of ragged ones. */}
        <div className="grid grid-cols-[repeat(auto-fill,minmax(2.6rem,1fr))] gap-1.5">
          {keyboards[lang].rows.flatMap((row) => row.split(" ")).map((key) => (
            <button key={key} type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => put(key)} className={keyClass}>{key}</button>
          ))}
        </div>
        <div className="flex gap-1.5 justify-center">
          <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => put(" ")} className={`${keyClass} flex-1 max-w-xs text-sm`}>{t(["Space", "مسافة"])}</button>
          <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => put("\n")} className={`${keyClass} text-sm`}>{t(["New line", "سطر جديد"])}</button>
          <button type="button" aria-label={t(["Delete", "حذف"])} onMouseDown={(e) => e.preventDefault()} onClick={() => put("back")} className={`${keyClass} flex items-center justify-center`}><FaBackspace aria-hidden="true" /></button>
        </div>
      </div>
      <div className="flex flex-wrap gap-2"><CopyButton text={text} /><button type="button" disabled={!text} onClick={() => setText("")} className={plainButton}>{t(["Clear", "مسح"])}</button></div>
    </div>
  );
};

const qrKinds = [
  ["text", ["Link or text", "رابط أو نص"]],
  ["whatsapp", ["WhatsApp", "واتساب"]],
  ["phone", ["Phone call", "اتصال هاتفي"]],
  ["email", ["Email", "بريد إلكتروني"]],
  ["wifi", ["Wi-Fi", "واي فاي"]],
];
const wifiEscape = (s) => s.replace(/([\\;,:"])/g, "\\$1");
const qrText = (kind, v) => {
  const digits = (s) => s.replace(/[^\d+]/g, "");
  if (kind === "whatsapp") return v.a ? `https://wa.me/${digits(v.a).replace(/^\+/, "")}${v.b ? `?text=${encodeURIComponent(v.b)}` : ""}` : "";
  if (kind === "phone") return v.a ? `tel:${digits(v.a)}` : "";
  if (kind === "email") return v.a ? `mailto:${v.a.trim()}${v.b ? `?subject=${encodeURIComponent(v.b)}` : ""}` : "";
  if (kind === "wifi") return v.a ? `WIFI:T:${v.b ? "WPA" : "nopass"};S:${wifiEscape(v.a)};P:${wifiEscape(v.b)};;` : "";
  return v.a;
};
const qrLabels = {
  text: [["Link or text", "الرابط أو النص"]],
  whatsapp: [["WhatsApp number with country code", "رقم واتساب مع رمز الدولة"], ["Message (optional)", "الرسالة (اختياري)"]],
  phone: [["Phone number", "رقم الهاتف"]],
  email: [["Email address", "البريد الإلكتروني"], ["Subject (optional)", "الموضوع (اختياري)"]],
  wifi: [["Network name", "اسم الشبكة"], ["Password", "كلمة المرور"]],
};

const QrTool = () => {
  const [kind, setKind] = useState("text");
  const [v, setV] = useState({ a: "", b: "" });
  const [dark, setDark] = useState("#000000");
  const [problem, setProblem] = useState(false);
  const canvas = useRef(null);
  const text = qrText(kind, v);
  useEffect(() => {
    let live = true;
    if (!text) return undefined;
    import("qrcode").then(({ default: QRCode }) =>
      QRCode.toCanvas(canvas.current, text, { width: 640, margin: 2, errorCorrectionLevel: "M", color: { dark, light: "#ffffff" } })
        .then(() => {
          // The library sets a fixed pixel size; let the page size it instead.
          canvas.current.style.removeProperty("width");
          canvas.current.style.removeProperty("height");
          if (live) setProblem(false);
        }, () => live && setProblem(true)),
    );
    return () => { live = false; };
  }, [text, dark]);

  return (
    <div className="flex flex-col lg:grid lg:grid-cols-2 gap-6 lg:gap-8 lg:items-start">
      <div className="flex flex-col gap-4">
        <SelectField label={["What the code opens", "ما يفتحه الرمز"]} value={kind} options={qrKinds} onChange={(k) => { setKind(k); setV({ a: "", b: "" }); }} />
        {qrLabels[kind].map((label, i) => (
          <TextField key={label[0]} label={label} maxLength={kind === "text" ? 900 : 120} value={v[i ? "b" : "a"]} onChange={(x) => setV({ ...v, [i ? "b" : "a"]: x })} />
        ))}
        <label className="flex items-center gap-3 text-sm font-medium text-gray-700">
          {t(["Colour", "اللون"])}
          <input type="color" value={dark} onChange={(e) => setDark(e.target.value)} className="w-11 h-11 p-0 border border-gray-300 rounded-md bg-white" />
        </label>
        {problem && <p role="alert" className="text-red-700">{t(["This is too long for one code. Please shorten it.", "النص طويل جداً لرمز واحد، يرجى اختصاره."])}</p>}
      </div>
      <div className="stay max-lg:-order-1 bg-white rounded-md p-2 lg:p-0 flex lg:flex-col items-center justify-center gap-4 lg:gap-3">
        <canvas ref={canvas} role="img" aria-label={t(["QR code", "رمز QR"])} className={`w-32 lg:w-full max-w-[300px] h-auto rounded-md ring-1 ring-black/10 ${text && !problem ? "" : "hidden"}`} />
        {!text && <p className="w-32 lg:w-full max-w-[300px] aspect-square rounded-md border-2 border-dashed border-gray-300 flex items-center justify-center text-center p-2 lg:p-6 text-sm lg:text-base text-gray-500">{t(["Fill in the details to see your QR code.", "أدخل البيانات لعرض رمز QR."])}</p>}
        <button type="button" disabled={!text || problem} onClick={async () => download(await toBlob(canvas.current), "qr-code.png")} className={primaryButton}><FaDownload size={14} aria-hidden="true" /> {t(["Save the QR code", "حفظ رمز QR"])}</button>
      </div>
    </div>
  );
};

const BarcodeTool = () => {
  const [text, setText] = useState("");
  const [label, setLabel] = useState("yes");
  const canvas = useRef(null);
  const ok = text && fitsCode128(text);
  useEffect(() => {
    if (ok) drawCode128(canvas.current, text, { label: label === "yes" });
  }, [ok, text, label]);
  return (
    <div className="flex flex-col gap-4">
      <div className="grid sm:grid-cols-2 gap-4">
        <TextField label={["Number or code (English letters and digits)", "الرقم أو الرمز (حروف إنجليزية وأرقام)"]} maxLength={40} value={text} onChange={setText} />
        <SelectField label={["Show the text under it", "إظهار النص أسفله"]} value={label} options={[["yes", ["Yes", "نعم"]], ["no", ["No", "لا"]]]} onChange={setLabel} />
      </div>
      {text && !ok && <p role="alert" className="text-red-700">{t(["A barcode can only hold English letters, digits and simple signs.", "يقبل الباركود الحروف الإنجليزية والأرقام والرموز البسيطة فقط."])}</p>}
      <canvas ref={canvas} role="img" aria-label={t(["Barcode", "باركود"])} className={`max-w-full h-auto self-start ring-1 ring-black/10 ${ok ? "" : "hidden"}`} />
      <p className="text-sm text-gray-600">{t(["Code 128, the barcode most scanners and shops read. Test it with your scanner before printing many labels.", "باركود Code 128 الذي تقرؤه معظم الماسحات والمحلات. جرّبه بالماسح قبل طباعة كمية كبيرة."])}</p>
      <button type="button" disabled={!ok} onClick={async () => download(await toBlob(canvas.current), `barcode-${text.replace(/[^\w-]+/g, "_")}.png`)} className={`${primaryButton} self-start`}><FaDownload size={14} aria-hidden="true" /> {t(["Save the barcode", "حفظ الباركود"])}</button>
    </div>
  );
};

const tools = [
  ["keyboard", ["Arabic and Bangla typing", "الكتابة بالعربية والبنغالية"], KeyboardTool],
  ["case", ["Text case and word count", "حالة الأحرف وعدد الكلمات"], CaseTool],
  ["qr", ["QR code", "رمز QR"], QrTool],
  ["barcode", ["Barcode", "باركود"], BarcodeTool],
];

const TextTools = () => {
  const [open, setOpen] = useState(() => (typeof location !== "undefined" && tools.some(([k]) => k === location.hash.slice(1)) ? location.hash.slice(1) : "keyboard"));
  const Tool = tools.find(([k]) => k === open)[2];
  return (
    <div className="flex flex-col gap-8">
      <div role="tablist" aria-label={t(["Tools", "الأدوات"])} className="flex flex-wrap gap-2">
        {tools.map(([key, label]) => (
          <button key={key} type="button" role="tab" aria-selected={open === key} onClick={() => { setOpen(key); history.replaceState(null, "", `#${key}`); }} className={tab(open === key)}>{t(label)}</button>
        ))}
      </div>
      <div role="tabpanel"><Tool /></div>
    </div>
  );
};

export default TextTools;
