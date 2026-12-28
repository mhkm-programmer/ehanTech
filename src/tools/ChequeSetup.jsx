import { useEffect, useMemo, useRef, useState } from "react";
import { FaArrowDown, FaArrowLeft, FaArrowRight, FaArrowUp, FaCamera, FaCheck, FaPrint, FaRedo, FaTrash, FaUndo } from "react-icons/fa";
import { CROSS, fieldNames, fixFrom, isScan, lieOf, measureSheet, sizeInScan, straighten } from "./cheque";
import { findQuads, snapQuad } from "./measureVision";
import { paperFonts, printPages } from "./paper";
import { Tick } from "./controls";
import { FileButton, SelectField, photoError, photoToCanvas, plainButton, primaryButton } from "./ui";
import { isArabic, t } from "../i18n";

export const chip = (on) => `min-h-[44px] px-4 rounded-md border text-sm font-semibold transition-colors ${on ? "bg-maroon border-maroon text-white" : "bg-white border-gray-300 text-gray-800 hover:border-maroon hover:text-maroon"}`;
const half = (n) => Math.round(n * 2) / 2;

/** A length in millimetres, taken when it makes sense. */
export const Millimetres = ({ label, value, onChange, min = 0, max = 300, placeholder }) => {
  const [text, setText] = useState(null);
  return (
    <label className="block min-w-0 text-sm font-medium text-gray-700">{t(label)}
      <input type="number" inputMode="decimal" step="0.5" dir="ltr" placeholder={placeholder} value={text ?? value} onChange={(e) => { setText(e.target.value); const n = Number(e.target.value); if (e.target.value !== "" && n >= min && n <= max) onChange(n); }} onBlur={() => setText(null)} className="mt-1.5 w-full min-h-[44px] px-3 bg-white border border-gray-300 rounded-md text-ink focus:outline-none focus:border-maroon focus:ring-2 focus:ring-maroon/20" />
    </label>
  );
};

/** Four buttons that move something half a millimetre. The arrows mean the same in both languages. */
const Arrows = ({ label, onMove }) => (
  <div role="group" aria-label={t(label)} dir="ltr" className="flex gap-1.5">
    {[[FaArrowLeft, [-0.5, 0], ["Left", "يسار"]], [FaArrowRight, [0.5, 0], ["Right", "يمين"]], [FaArrowUp, [0, -0.5], ["Up", "أعلى"]], [FaArrowDown, [0, 0.5], ["Down", "أسفل"]]].map(([Icon, by, name]) => <button key={name[0]} type="button" aria-label={t(name)} title={t(name)} onClick={() => onMove(by)} className="w-11 h-11 grid place-items-center rounded-md border border-gray-300 bg-white text-ink hover:border-maroon hover:text-maroon"><Icon size={14} aria-hidden="true" /></button>)}
  </div>
);

/** The photo with four corners to put on the corners of the cheque. */
const Corners = ({ src, ratio, quad, onChange }) => {
  const box = useRef(null);
  const held = useRef(null);
  const move = (e) => { if (held.current === null) return; const r = box.current.getBoundingClientRect(); const p = [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height].map((n) => Math.min(Math.max(n, 0), 1)); onChange(quad.map((q, i) => (i === held.current ? p : q))); };
  const H = 100 * ratio;
  return (
    <svg ref={box} dir="ltr" viewBox={`0 0 100 ${H}`} onPointerMove={move} onPointerUp={() => { held.current = null; }} onPointerCancel={() => { held.current = null; }} role="group" aria-label={t(["Corners of the cheque", "زوايا الشيك"])} className="block w-full max-h-[70vh] rounded-md bg-ink touch-none">
      <image href={src} width="100" height={H} />
      <polygon points={quad.map(([x, y]) => `${x * 100},${y * H}`).join(" ")} fill="#8A153822" stroke="#8A1538" strokeWidth="0.5" />
      {quad.map(([x, y], i) => (
        <g key={i} tabIndex={0} role="button" aria-label={`${t(["Corner", "زاوية"])} ${i + 1}`} className="cursor-move focus:outline-none"
          onPointerDown={(e) => { box.current.setPointerCapture(e.pointerId); held.current = i; }}
          onKeyDown={(e) => { const by = { ArrowLeft: [-0.002, 0], ArrowRight: [0.002, 0], ArrowUp: [0, -0.002], ArrowDown: [0, 0.002] }[e.key]; if (by) { e.preventDefault(); onChange(quad.map((q, n) => (n === i ? [q[0] + by[0], q[1] + by[1]] : q))); } }}>
          <circle cx={x * 100} cy={y * H} r="6" fill="transparent" />
          <circle cx={x * 100} cy={y * H} r="2.4" fill="#FFFFFFAA" stroke="#8A1538" strokeWidth="0.7" />
          <circle cx={x * 100} cy={y * H} r="0.35" fill="#8A1538" />
        </g>
      ))}
    </svg>
  );
};

/** The page as it goes into the printer, with the cheque on it. */
const Feed = ({ printer, size }) => {
  const { page: [pw, ph], box: [x, y, w, h], turn } = lieOf(printer, size);
  return (
    <svg dir="ltr" viewBox={`-6 -34 ${Math.max(pw, 210) + 12} ${Math.max(ph, 150) + 40}`} role="img" aria-label={t(["How the cheque goes into the printer", "كيف يدخل الشيك في الطابعة"])} className="w-full max-w-[210px] h-auto max-h-64">
      <rect x="-4" y="-32" width={Math.max(pw, 210) + 8} height="22" rx="4" fill="#3D0917" />
      <text x={pw / 2} y="-16.5" textAnchor="middle" fontSize="11" fill="#FFFFFF">{t(["Printer", "الطابعة"])}</text>
      <rect width={pw} height={ph} fill="#FFFFFF" stroke="#9AA3AB" strokeDasharray="4 3" />
      <rect x={x} y={y} width={w} height={h} fill="#F7E7EB" stroke="#8A1538" strokeWidth="1.6" />
      <g transform={`translate(${x + w / 2} ${y + h / 2}) rotate(${turn * 90})`} fill="#8A1538" textAnchor="middle">
        <text y="-6" fontSize="13" fontWeight="700">{t(["Your cheque", "شيكك"])}</text>
        <text y="11" fontSize="9">{t(["Printed side", "وجه الطباعة"])}</text>
        <path d={`M${-size[0] / 2 + 10} ${-size[1] / 2 + 10}h26`} stroke="#8A1538" strokeWidth="2" />
      </g>
      <path d={`M${pw / 2} ${Math.min(ph - 14, y + h + 46)}v-26m-7 8l7-8l7 8`} fill="none" stroke="#8A1538" strokeWidth="3" />
    </svg>
  );
};

const steps = [["size", ["1. Size and photo", "1. المقاس والصورة"]], ["places", ["2. Places", "2. المواضع"]], ["printer", ["3. Printer", "3. الطابعة"]]];
/** What is tapped, in turn: [piece, which end, the words]. */
export const taps = [
  ["date", "from", ["Tap the middle of the first date box", "اضغط وسط أول خانة للتاريخ"]], ["date", "to", ["Tap the middle of the last date box", "اضغط وسط آخر خانة للتاريخ"]],
  ["payee", "from", ["Tap the line for the name, where the name should start", "اضغط على سطر الاسم حيث يبدأ الاسم"]], ["payee", "to", ["Tap the other end of that line", "اضغط على الطرف الآخر من السطر نفسه"]],
  ["words", "from", ["Tap the first line for the amount in words, where it should start", "اضغط على السطر الأول للمبلغ كتابة حيث يبدأ"]], ["words", "to", ["Tap the other end of that line", "اضغط على الطرف الآخر من السطر نفسه"]], ["words", "line", ["Tap anywhere on the second line for the words", "اضغط على أي مكان في السطر الثاني للكتابة"]],
  ["amount", "from", ["Tap inside the amount box, at the left", "اضغط داخل خانة المبلغ من اليسار"]], ["amount", "to", ["Tap inside the amount box, at the right", "اضغط داخل خانة المبلغ من اليمين"]],
  ["cross", "from", ["Tap where the A/C payee lines should be, in an empty corner", "اضغط على مكان خطي المستفيد الأول في زاوية فارغة"]],
];
/** The change that a tap makes to a piece; `before` is the tap that came just before it. */
export const tapped = (layout, step, [x, y], before) => {
  const [key, which] = taps[step];
  const f = layout[key];
  const middle = f.pt * 0.3528 * 0.36;
  if (key === "cross") return { on: true, x: half(x - (f.w / 2) * 0.91), y: half(y + (f.w / 2) * 0.41) };
  if (which === "line") return { line: Math.min(Math.max(half(y - 1.2 - f.y), 4), 16) };
  if (which === "from") return { on: true, x: half(key === "date" ? x - f.gap / 2 : x), y: half(key === "payee" || key === "words" ? y - 1.2 : y + middle) };
  const [left, right] = [Math.min(x, before[0]), Math.max(x, before[0])];
  if (key === "date") { const gap = Math.min(Math.max((right - left) / 7, 2), 12); return f.boxed ? { gap: Math.round(gap * 10) / 10, x: half(left - gap / 2), w: half(right - left + gap) } : { x: half(left), w: half(right - left) }; }
  return { x: half(left), w: Math.max(half(right - left), 10) };
};

/**
 * Fits the tool to one cheque book and one printer, in three steps. The tapping itself happens on
 * the leaf beside it, see ChequeWriter.jsx; `onTapAt` starts it, or ends it with null.
 */
const ChequeSetup = ({ name, layout, place, chosen, onChoose, measured, photo, onPhoto, onTapAt, printer, onPrinter, onTest, onReset }) => {
  const [step, setStep] = useState("size");
  const [raw, setRaw] = useState(null); // { canvas, src } of the photo before it is straight
  const [quad, setQuad] = useState(null);
  const [scan, setScan] = useState(false);
  const [problem, setProblem] = useState(null);
  const [read, setRead] = useState(["", "", "", ""]);
  const [said, setSaid] = useState(null);
  const [asked, setAsked] = useState(false);
  useEffect(() => () => onTapAt(null), []); // eslint-disable-line react-hooks/exhaustive-deps
  const scanned = useMemo(() => (scan && raw && quad ? sizeInScan(raw.canvas, quad) : null), [scan, raw, quad]);
  const go = (key) => { setStep(key); onTapAt(null); };

  const open = async (file) => {
    try {
      const canvas = await photoToCanvas(file, 2400);
      const long = ([a, b, c]) => [Math.hypot((b[0] - a[0]) * canvas.width, (b[1] - a[1]) * canvas.height), Math.hypot((c[0] - b[0]) * canvas.width, (c[1] - b[1]) * canvas.height)];
      // A cheque is about twice as long as it is high.
      const found = findQuads(canvas).filter((f) => f.share > 0.06).map((f) => ({ ...f, r: Math.max(...long(f.quad)) / Math.min(...long(f.quad)) })).filter((f) => f.r > 1.6 && f.r < 2.9).sort((a, b) => b.share - a.share)[0];
      let four = found ? snapQuad(canvas, found.quad) : [[0.06, 0.06], [0.94, 0.06], [0.94, 0.94], [0.06, 0.94]];
      const [along, down] = long(four);
      if (found && down > along) four = [four[3], four[0], four[1], four[2]]; // the cheque lies on its side
      setRaw({ canvas, src: canvas.toDataURL("image/jpeg", 0.85) });
      setQuad(four);
      setScan(isScan(canvas));
      setProblem(null);
    } catch { setProblem(photoError); }
  };
  const use = () => {
    // The usual size is only a guess, so it is asked for once.
    if (!scanned && !measured && !asked) { setAsked(true); return; }
    const size = scanned || layout.size;
    if (scanned) place("size", scanned.map((n, i) => Math.min(Math.max(n, [100, 50][i]), [260, 150][i])));
    onPhoto(straighten(raw.canvas, quad, size).toDataURL("image/jpeg", 0.88));
    setRaw(null);
    setStep("places");
    onTapAt(0);
  };
  const turn = () => {
    const img = new Image();
    img.onload = () => { const c = Object.assign(document.createElement("canvas"), { width: img.width, height: img.height }); const g = c.getContext("2d"); g.translate(img.width, img.height); g.rotate(Math.PI); g.drawImage(img, 0, 0); onPhoto(c.toDataURL("image/jpeg", 0.88)); };
    img.src = photo;
  };
  const sheet = async () => {
    await paperFonts();
    const { along, down } = CROSS;
    printPages(measureSheet({ rtl: isArabic, lines: t([
      ["Measure with a ruler, in millimetres, and type the four numbers:", "1.  Left edge of the paper to cross A", "2.  Top edge of the paper to cross A", `3.  A to B (should be ${along})`, `4.  A to C (should be ${down})`],
      ["قِس بالمسطرة بالمليمتر واكتب الأرقام الأربعة:", "1.  من الحافة اليسرى للورقة إلى العلامة A", "2.  من الحافة العليا للورقة إلى العلامة A", `3.  من A إلى B (المفترض ${along})`, `4.  من A إلى C (المفترض ${down})`],
    ]) }));
  };
  const apply = () => {
    const fix = read.every((v) => String(v).trim()) ? fixFrom(read.map(Number)) : null;
    if (!fix) { setSaid([false, ["These numbers do not look right. Print at 100% on A4, measure again and fill in all four.", "تبدو هذه الأرقام غير صحيحة. اطبع بمقياس 100% على A4 ثم قِس مجدداً واملأ الأرقام الأربعة."]]); return; }
    onPrinter({ fix });
    setSaid([true, ["Saved. The printer is corrected for every cheque.", "تم الحفظ. صُححت الطابعة لكل الشيكات."]]);
  };
  const f = layout[chosen];
  const fixed = printer.fix.join() !== "0,0,1,1";
  const move = (by) => place(chosen, { x: half(f.x + by[0]), y: half(f.y + by[1]) });

  return (
    <div className="rounded-md bg-limestone p-4 flex flex-col gap-5">
      <div role="group" aria-label={t(["Steps", "الخطوات"])} className="grid grid-cols-3 gap-2">{steps.map(([key, label]) => <button key={key} type="button" aria-pressed={step === key} onClick={() => go(key)} className={`${chip(step === key)} !px-2`}>{t(label)}</button>)}</div>
      {problem && <p role="alert" className="text-red-700">{t(problem)}</p>}

      {step === "size" && (
        <>
          <p className="text-gray-700">{t([`Measure one leaf of ${name} with a ruler, without the stub that stays in the book.`, `قِس ورقة واحدة من ${name} بالمسطرة، بدون الجزء الذي يبقى في الدفتر.`])}</p>
          <div className="grid grid-cols-2 gap-4">
            <Millimetres label={["Width, mm", "العرض، مم"]} value={layout.size[0]} min={100} max={260} onChange={(n) => place("size", [n, layout.size[1]])} />
            <Millimetres label={["Height, mm", "الارتفاع، مم"]} value={layout.size[1]} min={50} max={150} onChange={(n) => place("size", [layout.size[0], n])} />
          </div>
          {!raw && (
            <>
              <p className="text-gray-700">{t(["Then photograph it from above on a dark table, or choose a scan. A scan of a whole A4 page gives the size by itself.", "ثم صوّرها من الأعلى على طاولة داكنة، أو اختر صورة ممسوحة ضوئياً. مسح صفحة A4 كاملة يعطي المقاس تلقائياً."])}</p>
              <div className="flex flex-wrap gap-2">
                <FileButton onFile={open} className={primaryButton}><FaCamera size={14} aria-hidden="true" /> {photo ? t(["Another photo", "صورة أخرى"]) : t(["Photo or scan of my cheque", "صورة شيكي أو مسح ضوئي"])}</FileButton>
                {photo && <button type="button" onClick={() => onPhoto(null)} className={plainButton}><FaTrash size={12} aria-hidden="true" /> {t(["Remove the photo", "إزالة الصورة"])}</button>}
                <button type="button" onClick={() => go("places")} className={plainButton}>{t(["Go on without a photo", "المتابعة بدون صورة"])}</button>
              </div>
            </>
          )}
          {raw && (
            <>
              <p className="font-semibold text-ink">{t(["Put the four dots on the four corners of the cheque.", "ضع النقاط الأربع على زوايا الشيك الأربع."])}</p>
              <Corners src={raw.src} ratio={raw.canvas.height / raw.canvas.width} quad={quad} onChange={setQuad} />
              {isScan(raw.canvas) && <Tick label={["This is a scan of a whole A4 page: take the size from it", "هذا مسح ضوئي لصفحة A4 كاملة: خذ المقاس منه"]} checked={scan} onChange={setScan} />}
              {scanned && <p className="text-ink">{t(["Size in the scan:", "المقاس في المسح:"])} <bdi dir="ltr" className="font-bold">{scanned.join(" × ")} mm</bdi></p>}
              {asked && !scanned && !measured && <p role="alert" className="font-semibold text-maroon">{t([`Is your cheque really ${layout.size.join(" × ")} mm? Measure it and type the size above, or press the button again if it is right.`, `هل مقاس شيكك فعلاً ${layout.size.join(" × ")} مم؟ قِسه واكتب المقاس أعلاه، أو اضغط الزر مرة أخرى إذا كان صحيحاً.`])}</p>}
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={use} className={primaryButton}><FaCheck size={13} aria-hidden="true" /> {t(["Straighten and go on", "تعديل ومتابعة"])}</button>
                <button type="button" onClick={() => setQuad([quad[3], quad[0], quad[1], quad[2]])} className={plainButton}><FaRedo size={12} aria-hidden="true" /> {t(["Turn the cheque", "تدوير الشيك"])}</button>
                <button type="button" onClick={() => setRaw(null)} className={plainButton}>{t(["Cancel", "إلغاء"])}</button>
              </div>
            </>
          )}
        </>
      )}

      {step === "places" && (
        <>
          <div className="flex flex-wrap items-center gap-3"><button type="button" onClick={() => onTapAt(0)} className={primaryButton}>{t(["Show it where to write", "حدد أماكن الكتابة"])}</button><p className="flex-1 min-w-[12rem] text-gray-700">{t(["Tap ten places on your cheque, or drag the pieces yourself.", "اضغط على عشرة أماكن في شيكك، أو اسحب الأجزاء بنفسك."])}</p></div>
          {photo && <button type="button" onClick={turn} className={`${plainButton} self-start`}><FaRedo size={12} aria-hidden="true" /> {t(["The photo is upside down: turn it", "الصورة مقلوبة: أدرها"])}</button>}
          <div role="group" aria-label={t(["Piece", "الجزء"])} className="flex flex-wrap gap-2">{Object.entries(fieldNames).map(([key, label]) => <button key={key} type="button" aria-pressed={chosen === key} onClick={() => onChoose(key)} className={`${chip(chosen === key)} !min-h-[40px] !px-3`}>{t(label)}</button>)}</div>
          <Arrows label={["Move this piece", "تحريك هذا الجزء"]} onMove={move} />
          <div key={chosen} className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Millimetres label={["From left", "من اليسار"]} value={f.x} onChange={(x) => place(chosen, { x })} />
            <Millimetres label={["From top", "من الأعلى"]} value={f.y} onChange={(y) => place(chosen, { y })} />
            {chosen === "date" && f.boxed ? <Millimetres label={["Between boxes", "بين الخانات"]} value={f.gap} min={2} max={12} onChange={(gap) => place(chosen, { gap })} /> : <Millimetres label={["Room", "العرض"]} value={f.w} min={10} onChange={(w) => place(chosen, { w })} />}
            <Millimetres label={["Letters, pt", "حجم الخط"]} value={f.pt} min={6} max={20} onChange={(pt) => place(chosen, { pt })} />
            {chosen === "words" && <Millimetres label={["Between lines", "بين السطرين"]} value={f.line} min={4} max={16} onChange={(line) => place(chosen, { line })} />}
          </div>
          <div className="flex flex-wrap gap-x-6">
            <Tick label={["Print this piece", "طباعة هذا الجزء"]} checked={f.on} onChange={(on) => place(chosen, { on })} />
            {chosen === "date" && <Tick label={["One digit in each box", "رقم في كل خانة"]} checked={f.boxed} onChange={(boxed) => place("date", { boxed })} />}
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => go("printer")} className={primaryButton}>{t(["Next: the printer", "التالي: الطابعة"])}</button>
            <button type="button" onClick={onReset} className={plainButton}><FaUndo size={12} aria-hidden="true" /> {t(["Put everything back", "إعادة كل شيء"])}</button>
          </div>
        </>
      )}

      {step === "printer" && (
        <>
          <section className="flex flex-col gap-4">
            <h3 className="font-bold text-ink">{t(["How you put the cheque in", "طريقة وضع الشيك"])}</h3>
            <div className="grid sm:grid-cols-[minmax(0,1fr)_auto] gap-4 items-start">
              <div className="flex flex-col gap-4 min-w-0">
                <SelectField label={["Side that goes in first", "الجهة التي تدخل أولاً"]} value={printer.way} options={[["end", ["Short side first, like an envelope", "الجهة القصيرة أولاً مثل الظرف"]], ["across", ["Long side first", "الجهة الطويلة أولاً"]], ["sheet", ["Fixed on an A4 sheet", "مثبت على ورقة A4"]]]} onChange={(way) => onPrinter(way === "sheet" ? { way, at: [half(Math.max((210 - layout.size[0]) / 2, 0)), printer.at[1]] } : { way })} />
                {printer.way === "end" && <SelectField label={["Which end", "أي طرف"]} value={printer.first} options={[["left", ["Left end of the cheque first", "الطرف الأيسر من الشيك أولاً"]], ["right", ["Right end of the cheque first", "الطرف الأيمن من الشيك أولاً"]]]} onChange={(first) => onPrinter({ first })} />}
                {printer.way !== "sheet" && printer.page !== "own" && <SelectField label={["Where the paper guides hold it", "أين تثبته موجهات الورق"]} value={printer.guide} options={[["middle", ["In the middle", "في الوسط"]], ["left", ["At the left", "على اليسار"]], ["right", ["At the right", "على اليمين"]]]} onChange={(guide) => onPrinter({ guide })} />}
                {printer.way === "sheet" && <div className="grid grid-cols-2 gap-3">{[["From the left edge, mm", "من الحافة اليسرى، مم"], ["From the top edge, mm", "من الحافة العليا، مم"]].map((label, i) => <Millimetres key={i} label={label} value={printer.at[i]} onChange={(n) => onPrinter({ at: printer.at.map((v, k) => (k === i ? n : v)) })} />)}</div>}
                <SelectField label={["Paper size in the print window", "مقاس الورق في نافذة الطباعة"]} value={printer.page} options={[["a4", ["A4", "A4"]], ["letter", ["Letter", "Letter"]], ["own", ["The cheque's own size", "مقاس الشيك نفسه"]]]} onChange={(page) => onPrinter({ page })} />
              </div>
              <Feed printer={printer} size={layout.size} />
            </div>
            <p className="text-sm text-gray-700">{t(["In the print window: scale 100% (not Fit), margins None, and the same paper size as here. If your printer does not know the cheque's own size, keep A4.", "في نافذة الطباعة: المقياس 100% (وليس ملاءمة)، والهوامش بلا، ومقاس الورق نفسه المختار هنا. إذا لم تعرف طابعتك مقاس الشيك فاترك A4."])}</p>
          </section>
          <section className="border-t border-gray-300 pt-4 flex flex-col gap-4">
            <h3 className="font-bold text-ink">{t(["Correct the printer, once", "صحّح الطابعة مرة واحدة"])}{fixed && <span className="ms-2 inline-flex items-center gap-1 text-sm text-[#157A3C]"><FaCheck size={11} aria-hidden="true" /> {t(["Done", "تم"])}</span>}</h3>
            <p className="text-gray-700">{t(["Print this sheet on plain A4 from the tray you use for cheques, measure the crosses with a ruler and type what you read.", "اطبع هذه الورقة على A4 عادية من الدرج الذي تستخدمه للشيكات، وقِس العلامات بالمسطرة واكتب ما قرأته."])}</p>
            <button type="button" onClick={sheet} className={`${plainButton} self-start`}><FaPrint size={13} aria-hidden="true" /> {t(["Print the measuring sheet", "اطبع ورقة القياس"])}</button>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">{[["Left edge to A", "الحافة اليسرى إلى A"], ["Top edge to A", "الحافة العليا إلى A"], ["A to B", "من A إلى B"], ["A to C", "من A إلى C"]].map((label, i) => <Millimetres key={i} label={label} value={read[i]} placeholder={String([CROSS.from, CROSS.from, CROSS.along, CROSS.down][i])} onChange={(n) => { setSaid(null); setRead((all) => all.map((v, k) => (k === i ? n : v))); }} />)}</div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={apply} className={primaryButton}>{t(["Correct my printer", "صحّح طابعتي"])}</button>
              {fixed && <button type="button" onClick={() => { onPrinter({ fix: [0, 0, 1, 1] }); setSaid(null); }} className={plainButton}>{t(["Remove the correction", "إزالة التصحيح"])}</button>}
            </div>
            {said && <p role="status" className={said[0] ? "text-[#157A3C] font-semibold" : "text-red-700"}>{t(said[1])}</p>}
          </section>
          <section className="border-t border-gray-300 pt-4 flex flex-col gap-4">
            <h3 className="font-bold text-ink">{t(["Test, then move it if you must", "جرّب ثم حرّك إذا لزم"])}</h3>
            <p className="text-gray-700">{t(["Cut plain paper to the size of the cheque and print the test on it. Hold it over the cheque against the light. If all the writing sits a little off, move it here.", "قص ورقة عادية بمقاس الشيك واطبع التجربة عليها، ثم ضعها فوق الشيك أمام الضوء. إذا كانت الكتابة كلها منحرفة قليلاً فحرّكها هنا."])}</p>
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" onClick={onTest} className={plainButton}><FaPrint size={13} aria-hidden="true" /> {t(["Print the test", "اطبع التجربة"])}</button>
              <Arrows label={["Move all the writing", "تحريك الكتابة كلها"]} onMove={(by) => place("shift", layout.shift.map((v, i) => Math.min(Math.max(half(v + by[i]), -40), 40)))} />
              <bdi dir="ltr" className="text-sm font-semibold text-ink">{layout.shift.map((n) => `${n > 0 ? "+" : ""}${n}`).join(" , ")} mm</bdi>
            </div>
          </section>
        </>
      )}
    </div>
  );
};

export default ChequeSetup;
