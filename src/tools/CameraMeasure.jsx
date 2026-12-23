import { useEffect, useMemo, useRef, useState } from "react";
import { FaCamera, FaImage, FaMagic, FaPlus, FaRulerHorizontal, FaTimes, FaTrashAlt } from "react-icons/fa";
import { format } from "./calculators";
import { findQuads, measureLine, measureQuad, measureRect, pickKnown, planeFrom, sidesOf, snapQuad } from "./measureVision";
import { orderNumber } from "./orderPhotos";
import SendOrder from "./SendOrder";
import { FileButton, NumberField, SelectField, TextField, photoError, photoToCanvas, plainButton, primaryButton } from "./ui";
import { t } from "../i18n";

const CM = ["cm", "سم"];
const arrows = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
const known = {
  a4: { label: ["A4 sheet of paper", "ورقة A4"], size: [29.7, 21], white: true },
  a3: { label: ["A3 sheet of paper", "ورقة A3"], size: [42, 29.7], white: true },
  card: { label: ["Bank card or ID card", "بطاقة بنكية أو هوية"], size: [8.56, 5.4] },
  own: { label: ["Something else I know the size of", "شيء آخر أعرف مقاسه"] },
};
const square = (cx, cy, w, h) => [[cx - w, cy - h], [cx + w, cy - h], [cx + w, cy + h], [cx - w, cy + h]];
const MAROON = "#8A1538";
const BLUE = "#14627A";

/** The phone's own camera in the page, with one button that takes the photo. */
const LiveCamera = ({ onPhoto, onClose, hint }) => {
  const videoRef = useRef(null);
  const [state, setState] = useState("starting"); // starting, on, blocked
  useEffect(() => {
    let stream;
    let gone = false;
    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: "environment" }, width: { ideal: 1920 }, height: { ideal: 1440 } } });
        if (gone) { stream.getTracks().forEach((track) => track.stop()); return; }
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setState("on");
      } catch {
        if (!gone) setState("blocked");
      }
    })();
    return () => { gone = true; stream?.getTracks().forEach((track) => track.stop()); };
  }, []);
  const take = () => {
    const video = videoRef.current;
    const canvas = Object.assign(document.createElement("canvas"), { width: video.videoWidth, height: video.videoHeight });
    canvas.getContext("2d").drawImage(video, 0, 0);
    onPhoto(canvas);
  };
  return (
    <div className="relative rounded-md overflow-hidden bg-black min-h-[320px] flex items-center justify-center">
      <video ref={videoRef} playsInline muted className={`block w-full max-h-[72dvh] object-contain ${state === "on" ? "" : "opacity-0"}`} />
      {state === "starting" && <p role="status" className="absolute inset-0 flex items-center justify-center p-6 text-center text-white">{t(["Opening the camera. Please allow it if your phone asks.", "جارٍ فتح الكاميرا. يرجى السماح بها إذا طلب هاتفك ذلك."])}</p>}
      {state === "blocked" && (
        <div role="alert" className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 text-center text-white">
          <p>{t(["The camera could not be opened here. Take the photo with your phone's camera app instead.", "تعذر فتح الكاميرا هنا. التقط الصورة بتطبيق الكاميرا في هاتفك."])}</p>
          <FileButton capture="environment" onFile={(file) => onPhoto(file)}><FaCamera size={15} aria-hidden="true" /> {t(["Take a photo", "التقط صورة"])}</FileButton>
        </div>
      )}
      {state === "on" && (
        <>
          <p className="absolute top-0 inset-x-0 bg-black/55 px-4 py-2 pe-14 text-sm text-white">{hint}</p>
          <button type="button" onClick={take} aria-label={t(["Take the photo", "التقط الصورة"])} className="absolute bottom-4 left-1/2 -translate-x-1/2 w-[72px] h-[72px] rounded-full bg-white border-[6px] border-white/50 bg-clip-padding focus-visible:outline focus-visible:outline-4 focus-visible:outline-white" />
        </>
      )}
      <button type="button" onClick={onClose} aria-label={t(["Close the camera", "إغلاق الكاميرا"])} className="absolute top-0 end-0 w-11 h-11 flex items-center justify-center text-white"><FaTimes size={18} /></button>
    </div>
  );
};

const CameraMeasure = () => {
  const [kind, setKind] = useState("a4");
  const [own, setOwn] = useState(["60", "30"]);
  const [camera, setCamera] = useState(false);
  const [photo, setPhoto] = useState(null);
  const [step, setStep] = useState("start"); // start, looking, done, broken
  const [sheet, setSheet] = useState(null); // { quad, sure }
  const [marks, setMarks] = useState([]); // { id, name, points }: four corners or two ends
  const [chosen, setChosen] = useState(null);
  const [number] = useState(orderNumber);
  const boxRef = useRef(null);
  const drag = useRef(null);

  const long = parseFloat(own[0]);
  const short = parseFloat(own[1]);
  const size = useMemo(() => (kind === "own" ? [Math.max(long, short), Math.min(long, short)] : known[kind].size), [kind, long, short]);
  const sizeOk = size.every((n) => n > 0);
  const src = useMemo(() => photo?.toDataURL("image/jpeg", 0.88), [photo]);
  const ratio = photo ? photo.width / photo.height : 1;

  const look = async (picture, wanted = kind, wantedSize = size) => {
    setStep("looking");
    await new Promise((resolve) => setTimeout(resolve, 60)); // lets the message show first
    const finds = findQuads(picture);
    const r = picture.width / picture.height;
    const found = wantedSize.every((n) => n > 0) ? pickKnown(finds, wantedSize, r, known[wanted].white) : null;
    setSheet(found ? { quad: snapQuad(picture, found.quad), sure: true } : { quad: square(0.5, 0.75, 0.08, (0.08 * r) / Math.SQRT2), sure: false });
    const rest = finds.filter((f) => f !== found && f.score > 0.9).sort((a, b) => b.share - a.share).slice(0, 5);
    setMarks(rest.map((f, i) => ({ id: i + 1, name: "", points: snapQuad(picture, f.quad) })));
    setChosen(rest.length ? 1 : null);
    setStep("done");
  };
  const open = async (source) => {
    try {
      const picture = source instanceof HTMLCanvasElement ? source : await photoToCanvas(source, 2000);
      setCamera(false);
      setPhoto(picture);
      await look(picture);
    } catch {
      setCamera(false);
      setStep("broken");
    }
  };

  const sides = sheet && sizeOk ? sidesOf(sheet.quad, size, ratio) : null;
  const results = useMemo(() => {
    if (!sheet || !sizeOk) return {};
    const along = sidesOf(sheet.quad, size, ratio);
    const flat = planeFrom(sheet.quad, along);
    const rect = (points) => measureRect(points, sheet.quad, along) || (flat && measureQuad(flat, points));
    // Lines are measured on the plane of the biggest marked area, the steadiest one there is.
    const areas = marks.filter((m) => m.points.length === 4).map((m) => [m, rect(m.points)]).filter(([, r]) => r);
    const main = [...areas].sort((a, b) => b[1].area - a[1].area)[0];
    const plane = main && main[1].area > size[0] * size[1] * 2 ? planeFrom(main[0].points, [main[1].w, main[1].h]) : flat;
    return Object.fromEntries([
      ...areas.map(([m, r]) => [m.id, r]),
      ...marks.filter((m) => m.points.length === 2 && plane).map((m) => [m.id, { long: measureLine(plane, m.points) }]),
    ]);
  }, [marks, ratio, sheet, size, sizeOk]);

  const say = (n) => format(n, n < 20 ? 1 : 0);
  const sizeText = (m) => {
    const r = results[m.id];
    if (!r || !Number.isFinite(r.long ?? r.area) || (r.long ?? r.w) > 5000) return "?";
    return r.long ? `${say(r.long)} ${t(CM)}` : `${say(r.w)} × ${say(r.h)} ${t(CM)}`;
  };
  const areaText = (m) => (results[m.id]?.area < 5e6 ? `${format(results[m.id].area / 10000, 2)} ${t(["m²", "م²"])}` : "");
  const nameOf = (m, i) => m.name.trim() || `${m.points.length === 2 ? t(["Line", "الخط"]) : t(["Area", "المساحة"])} ${i + 1}`;

  const setPoint = (id, i, x, y) => {
    const at = [Math.min(Math.max(x, 0), 1), Math.min(Math.max(y, 0), 1)];
    const put = (points) => points.map((p, n) => (n === i ? at : p));
    if (id === "sheet") setSheet((s) => ({ sure: true, quad: put(s.quad) }));
    else setMarks((list) => list.map((m) => (m.id === id ? { ...m, points: put(m.points) } : m)));
  };
  const snap = (id) => {
    if (id === "sheet") setSheet((s) => ({ ...s, quad: snapQuad(photo, s.quad, 0.02) }));
    else setMarks((list) => list.map((m) => (m.id === id && m.points.length === 4 ? { ...m, points: snapQuad(photo, m.points, 0.02) } : m)));
  };
  const add = (points) => {
    const id = Math.max(0, ...marks.map((m) => m.id)) + 1;
    setMarks([...marks, { id, name: "", points }]);
    setChosen(id);
  };
  const isSheet = (m) => {
    setSheet({ quad: m.points, sure: true });
    setMarks((list) => list.filter((x) => x.id !== m.id));
    setChosen(null);
  };

  const active = chosen === "sheet" || !sheet?.sure ? "sheet" : chosen;
  const shown = sheet ? [{ id: "sheet", points: sheet.quad, color: MAROON }, ...marks.map((m) => ({ ...m, color: BLUE }))] : [];
  const middle = (points) => [0, 1].map((n) => points.reduce((sum, p) => sum + p[n], 0) / points.length);

  // The photo with the sizes written on it, to keep or to send.
  const marked = () => {
    const canvas = Object.assign(document.createElement("canvas"), { width: photo.width, height: photo.height });
    const c = canvas.getContext("2d");
    c.drawImage(photo, 0, 0);
    const unit = Math.max(photo.width, photo.height) / 100;
    c.font = `600 ${unit * 2.2}px "Readex Pro", sans-serif`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    shown.forEach((m, i) => {
      const at = m.points.map(([x, y]) => [x * photo.width, y * photo.height]);
      c.beginPath();
      at.forEach((p, n) => (n ? c.lineTo(...p) : c.moveTo(...p)));
      if (at.length > 2) c.closePath();
      c.lineWidth = unit * 0.5;
      c.strokeStyle = m.color;
      c.stroke();
      if (m.id === "sheet") return;
      const [x, y] = middle(at);
      const text = `${nameOf(m, i - 1)}: ${sizeText(m)}`;
      const wide = c.measureText(text).width + unit * 2;
      c.fillStyle = m.color;
      c.fillRect(x - wide / 2, y - unit * 1.8, wide, unit * 3.6);
      c.fillStyle = "#fff";
      c.fillText(text, x, y);
    });
    return canvas;
  };
  const message = (links) => [
    t(["Hello Ehan Tech, I measured these with my camera on your website:", "مرحباً إيهان تيك، قست هذه بالكاميرا في موقعكم:"]),
    `${t(["Order no.", "رقم الطلب"])}: ${number}`,
    "",
    ...marks.map((m, i) => `${nameOf(m, i)}: ${sizeText(m)}${m.points.length === 4 && areaText(m) ? ` (${areaText(m)})` : ""}`),
    "",
    t(["Please check the sizes on site and send me a quote.", "يرجى التأكد من المقاسات في الموقع وإرسال عرض سعر."]),
    ...(links ? ["", ...links] : []),
  ].join("\n");

  const things = Object.entries(known).map(([k, v]) => [k, v.label]);
  const thing = t(known[kind].label);
  return (
    <div className="border border-gray-200 rounded bg-white p-5 sm:p-8">
      <h3 className="text-xl font-semibold text-ink">{t(["Measure with your camera", "القياس بالكاميرا"])}</h3>
      <p className="mt-2 mb-6 text-gray-600 max-w-2xl leading-relaxed">
        {t([
          "Stick an A4 sheet flat on the wall, door or window, then take a photo that shows all of it. The sheet and the shapes around it are found and measured for you.",
          "ألصق ورقة A4 بشكل مستوٍ على الجدار أو الباب أو النافذة، ثم التقط صورة تظهرها كاملة. نعثر على الورقة والأشكال حولها ونقيسها لك.",
        ])}
      </p>
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 min-w-0">
          {camera ? (
            <LiveCamera onPhoto={open} onClose={() => setCamera(false)} hint={t(["Keep the whole sheet and the whole area in view.", "اجعل الورقة والمساحة كاملتين داخل الصورة."])} />
          ) : photo ? (
            <div ref={boxRef} dir="ltr" className="relative mx-auto select-none overflow-hidden rounded-sm" style={{ maxWidth: `calc(72dvh * ${ratio})` }}>
              <img src={src} alt={t(["Photo being measured", "الصورة المطلوب قياسها"])} draggable="false" className="block w-full h-auto" />
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 w-full h-full" aria-hidden="true">
                {step === "done" && shown.map((m) => {
                  const points = m.points.map(([x, y]) => `${x * 100},${y * 100}`).join(" ");
                  const Mark = m.points.length === 2 ? "polyline" : "polygon";
                  return (
                    <g key={m.id} onPointerDown={() => setChosen(m.id)} className="cursor-pointer">
                      <Mark points={points} fill={m.color} fillOpacity={active === m.id ? 0.22 : 0.08} stroke="#fff" strokeWidth="5" vectorEffect="non-scaling-stroke" />
                      <Mark points={points} fill="none" stroke={m.color} strokeWidth={active === m.id ? 3.5 : 2} vectorEffect="non-scaling-stroke" />
                    </g>
                  );
                })}
              </svg>
              {step === "done" && shown.map((m, i) => {
                const [x, y] = middle(m.points);
                return (
                  <span key={m.id} className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none whitespace-nowrap rounded px-1.5 py-0.5 text-xs sm:text-sm font-semibold text-white" style={{ left: `${x * 100}%`, top: `${y * 100}%`, backgroundColor: m.color }}>
                    {m.id === "sheet" ? thing : <>{i}: <bdi>{sizeText(m)}</bdi></>}
                  </span>
                );
              })}
              {step === "done" && shown.filter((m) => m.id === active).flatMap((m) =>
                m.points.map(([x, y], i) => (
                  <button
                    key={`${m.id}${i}`}
                    type="button"
                    aria-label={t([`Corner ${i + 1}`, `الزاوية ${i + 1}`])}
                    className="absolute w-10 h-10 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center touch-none cursor-move rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                    style={{ left: `${x * 100}%`, top: `${y * 100}%` }}
                    onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); drag.current = i; }}
                    onPointerMove={(e) => {
                      if (drag.current !== i) return;
                      const box = boxRef.current.getBoundingClientRect();
                      setPoint(m.id, i, (e.clientX - box.left) / box.width, (e.clientY - box.top) / box.height);
                    }}
                    onPointerUp={() => { drag.current = null; }}
                    onPointerCancel={() => { drag.current = null; }}
                    onKeyDown={(e) => {
                      if (!arrows[e.key]) return;
                      e.preventDefault();
                      setPoint(m.id, i, x + arrows[e.key][0] * 0.003, y + arrows[e.key][1] * 0.003);
                    }}
                  >
                    <span className="w-4 h-4 rounded-full bg-white border-[3px] shadow" style={{ borderColor: m.color }} />
                  </button>
                ))
              )}
              {step === "looking" && <p role="status" className="absolute inset-0 flex items-center justify-center bg-black/50 text-white font-semibold">{t(["Measuring the photo…", "جارٍ قياس الصورة…"])}</p>}
            </div>
          ) : (
            <div className="rounded-md border-2 border-dashed border-gray-300 bg-limestone min-h-[300px] flex flex-col items-center justify-center gap-4 p-6 text-center">
              <svg viewBox="0 0 200 130" className="w-52 h-auto" aria-hidden="true">
                <rect x="55" y="12" width="90" height="112" fill="#fff" stroke={BLUE} strokeWidth="2.5" />
                <rect x="86" y="50" width="22" height="31" fill="#fff" stroke={MAROON} strokeWidth="2.5" />
                <text x="97" y="70" fontSize="10" textAnchor="middle" fill={MAROON} fontWeight="600">A4</text>
                <path d="M55 6H145M55 2V10M145 2V10M38 12V124M34 12H42M34 124H42" stroke={BLUE} strokeWidth="2" fill="none" />
              </svg>
              <p className="max-w-sm text-gray-600">{t(["The photo stays on your device while it is measured.", "تبقى الصورة على جهازك أثناء القياس."])}</p>
            </div>
          )}
          {step === "done" && !camera && (
            <p role="status" className={`mt-3 text-sm ${sheet?.sure ? "text-gray-600" : "text-red-700 font-medium"}`}>
              {!sheet?.sure
                ? t([`${thing} was not found. Drag the maroon corners onto it, or press the shape that is it and choose “This is it”.`, `لم نعثر على: ${thing}. اسحب الزوايا العنابية فوقها، أو اضغط على الشكل الصحيح واختر «هذه هي».`])
                : t(["Press a shape to change it, then drag its corners. Check that the maroon frame is exactly on the known thing.", "اضغط على شكل لتعديله ثم اسحب زواياه. تأكد أن الإطار العنابي على الشيء المعروف تماماً."])}
            </p>
          )}
        </div>

        <div className="lg:col-span-4 space-y-5 min-w-0">
          <SelectField label={["What is in the photo with a known size?", "ما الشيء المعروف المقاس في الصورة؟"]} value={kind} options={things} onChange={(v) => { setKind(v); if (photo) look(photo, v, v === "own" ? size : known[v].size); }} />
          {kind === "own" && (
            <div className="grid grid-cols-2 gap-3">
              {[["Long side", "الضلع الطويل"], ["Short side", "الضلع القصير"]].map((label, i) => <NumberField key={i} label={label} unit={CM} value={own[i]} invalid={!(parseFloat(own[i]) > 0)} onChange={(v) => setOwn((o) => o.map((x, n) => (n === i ? v : x)))} />)}
            </div>
          )}
          <div className="flex flex-wrap gap-3">
            {!camera && <button type="button" onClick={() => setCamera(true)} className={primaryButton}><FaCamera size={15} aria-hidden="true" /> {photo ? t(["New photo", "صورة جديدة"]) : t(["Open the camera", "افتح الكاميرا"])}</button>}
            <FileButton onFile={open}><FaImage size={15} aria-hidden="true" /> {t(["Use a photo", "استخدم صورة"])}</FileButton>
          </div>
          {step === "broken" && <p role="alert" className="text-red-700">{t(photoError)}</p>}

          {step === "done" && !camera && (
            <>
              <ul className="space-y-2" aria-live="polite">
                {marks.map((m, i) => (
                  <li key={m.id} className={`rounded-md border p-3 ${active === m.id ? "border-[#14627A] bg-[#14627A]/5" : "border-gray-200"}`}>
                    <div className="flex items-center gap-2">
                      <button type="button" onClick={() => setChosen(m.id)} className="flex-1 min-w-0 text-start">
                        <span className="block text-sm text-gray-600 truncate">{i + 1}. {nameOf(m, i)}</span>
                        <span className="block font-semibold text-ink"><bdi>{sizeText(m)}</bdi></span>
                        {m.points.length === 4 && <span className="block text-sm text-gray-600"><bdi>{areaText(m)}</bdi></span>}
                      </button>
                      <button type="button" onClick={() => setMarks((list) => list.filter((x) => x.id !== m.id))} aria-label={t([`Delete ${nameOf(m, i)}`, `حذف ${nameOf(m, i)}`])} className="w-10 h-10 flex items-center justify-center text-gray-500 hover:text-maroon"><FaTrashAlt size={13} /></button>
                    </div>
                    {active === m.id && (
                      <div className="mt-3 space-y-3">
                        <TextField label={["Name", "الاسم"]} value={m.name} maxLength={30} placeholder={t(["Door, window, wall", "باب، نافذة، جدار"])} onChange={(name) => setMarks((list) => list.map((x) => (x.id === m.id ? { ...x, name } : x)))} />
                        {m.points.length === 4 && <button type="button" onClick={() => isSheet(m)} className={`${plainButton} w-full text-sm`}>{t([`This is it: ${thing}`, `هذه هي: ${thing}`])}</button>}
                      </div>
                    )}
                  </li>
                ))}
              </ul>
              {!marks.length && <p className="text-gray-600">{t(["No clear shape was found. Mark the area yourself.", "لم نعثر على شكل واضح. حدد المساحة بنفسك."])}</p>}
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => add(square(0.5, 0.45, 0.2, 0.2))} className={plainButton}><FaPlus size={12} aria-hidden="true" /> {t(["Mark an area", "حدد مساحة"])}</button>
                <button type="button" onClick={() => add([[0.25, 0.5], [0.75, 0.5]])} className={plainButton}><FaRulerHorizontal size={14} aria-hidden="true" /> {t(["Add a line", "أضف خطاً"])}</button>
                {active && (active === "sheet" || marks.find((m) => m.id === active)?.points.length === 4) && <button type="button" onClick={() => snap(active)} className={plainButton}><FaMagic size={13} aria-hidden="true" /> {t(["Fit to the edges", "طابق مع الحواف"])}</button>}
                {active !== "sheet" && <button type="button" onClick={() => setChosen("sheet")} className={plainButton}>{t(["Adjust the maroon frame", "عدّل الإطار العنابي"])}</button>}
              </div>
              {marks.length > 0 && sides && sheet.sure && (
                <SendOrder number={number} message={message} pictures={() => [{ canvas: marked(), name: `${number}-sizes` }]} subject={t([`Sizes for a quotation ${number}`, `مقاسات لعرض سعر ${number}`])} whatsappLabel={["Send the sizes", "أرسل المقاسات"]} emailLabel={["Send by email", "أرسل بالبريد"]} />
              )}
            </>
          )}
          <p className="text-sm text-gray-600">
            {t(["This is a guide size. It works for flat things on the same surface as the sheet, and a clear, bright photo helps. We measure on site before making anything.", "هذا مقاس تقريبي. يعمل مع الأشياء المستوية على سطح الورقة نفسه، والصورة الواضحة المضيئة تساعد. نقيس في الموقع قبل التنفيذ."])}
          </p>
        </div>
      </div>
    </div>
  );
};

export default CameraMeasure;
