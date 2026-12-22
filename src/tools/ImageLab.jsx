import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { FaArrowLeft, FaDownload, FaImages, FaPlus, FaRedo, FaSearch, FaTrash } from "react-icons/fa";
import { Slider, Tick, classes } from "./controls";
import { convertImage, imageFormats, kb } from "./files";
import { labGroups, labTools, otherImageTools } from "./imageJobs";
import { aboutFile, heavier, shrink, withDpi } from "./shrink";
import { FileButton, NumberField, SelectField, ShareButton, TextField, download, photoError, photoToCanvas, plainButton, primaryButton, toBlob } from "./ui";
import { t } from "../i18n";

const types = [["image/jpeg", "JPG"], ["image/png", "PNG"], ["image/webp", "WebP"]];
const ending = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const limits = ["10", "20", "50", "100", "200", "500"];
const KB = ["KB", "ك.ب"];
const clamp = (n, min, max) => Math.min(Math.max(n, min), max);
const panel = "bg-limestone rounded-md p-4 sm:p-6 flex flex-col gap-4";

/** Shows a canvas without drawing it again. */
const Shown = ({ canvas, label, className = "max-h-[34dvh] lg:max-h-[60vh]" }) => {
  const ref = useRef(null);
  useEffect(() => {
    if (!canvas) return;
    const k = Math.min(1, 1400 / Math.max(canvas.width, canvas.height));
    const el = ref.current;
    [el.width, el.height] = [Math.max(1, Math.round(canvas.width * k)), Math.max(1, Math.round(canvas.height * k))];
    const c = el.getContext("2d");
    c.imageSmoothingEnabled = k < 1;
    c.drawImage(canvas, 0, 0, el.width, el.height);
  }, [canvas]);
  return <canvas ref={ref} role="img" aria-label={label} className={`block max-w-full w-auto h-auto mx-auto rounded-sm shadow-sm ${className}`} />;
};

/** The picture with a box on it: drag inside to move the box, a corner to size it, outside to draw a new one. */
const AreaPicker = ({ picture, ratio, area, onChange }) => {
  const box = useRef(null);
  const drag = useRef(null);
  const at = (e) => {
    const r = box.current.getBoundingClientRect();
    return [clamp((e.clientX - r.left) / r.width, 0, 1), clamp((e.clientY - r.top) / r.height, 0, 1)];
  };
  const shaped = (from, to) => {
    let [w, h] = [Math.abs(to[0] - from[0]), Math.abs(to[1] - from[1])];
    if (ratio) {
      const k = (ratio * picture.height) / picture.width; // width for a height, in shares
      w = Math.max(w, h * k);
      const [roomX, roomY] = [to[0] < from[0] ? from[0] : 1 - from[0], to[1] < from[1] ? from[1] : 1 - from[1]];
      w = Math.min(w, roomX, roomY * k);
      h = w / k;
    }
    const [x, y] = [to[0] < from[0] ? from[0] - w : from[0], to[1] < from[1] ? from[1] - h : from[1]];
    return [x, y, x + Math.max(w, 0.02), y + Math.max(h, 0.02)];
  };
  const down = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = at(e);
    const r = box.current.getBoundingClientRect();
    const [l, top, right, b] = area;
    const corner = [[l, top, right, b], [right, top, l, b], [l, b, right, top], [right, b, l, top]].find(([x, y]) => Math.hypot((p[0] - x) * r.width, (p[1] - y) * r.height) < 24);
    if (corner) drag.current = { from: [corner[2], corner[3]] };
    else if (p[0] > l && p[0] < right && p[1] > top && p[1] < b) drag.current = { move: p, area };
    else drag.current = { from: p };
  };
  const move = (e) => {
    const d = drag.current;
    if (!d) return;
    const p = at(e);
    if (d.move) {
      const [l, top, r, b] = d.area;
      const [dx, dy] = [clamp(p[0] - d.move[0], -l, 1 - r), clamp(p[1] - d.move[1], -top, 1 - b)];
      onChange([l + dx, top + dy, r + dx, b + dy]);
    } else onChange(shaped(d.from, p));
  };
  const up = () => { drag.current = null; };
  const [l, top, r, b] = area;
  const keys = (e) => {
    const step = { ArrowLeft: [-0.01, 0], ArrowRight: [0.01, 0], ArrowUp: [0, -0.01], ArrowDown: [0, 0.01] }[e.key];
    if (!step) return;
    e.preventDefault();
    const [dx, dy] = [clamp(step[0], -l, 1 - r), clamp(step[1], -top, 1 - b)];
    onChange([l + dx, top + dy, r + dx, b + dy]);
  };
  return (
    <div ref={box} dir="ltr" role="group" tabIndex={0} aria-label={t(["Marked part. Arrow keys move it.", "الجزء المحدد. حرّكه بأسهم لوحة المفاتيح."])} onKeyDown={keys} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} className={`relative w-fit mx-auto touch-none cursor-crosshair overflow-hidden ${classes.focus}`}>
      <Shown canvas={picture} label={t(["Your picture", "صورتك"])} />
      <div className="absolute border-2 border-white outline outline-1 outline-maroon shadow-[0_0_0_9999px_rgba(0,0,0,0.5)] cursor-move" style={{ left: `${l * 100}%`, top: `${top * 100}%`, width: `${(r - l) * 100}%`, height: `${(b - top) * 100}%` }}>
        {["-left-2 -top-2", "-right-2 -top-2", "-left-2 -bottom-2", "-right-2 -bottom-2"].map((spot) => <span key={spot} className={`absolute w-4 h-4 rounded-full bg-white border-2 border-maroon ${spot}`} />)}
      </div>
    </div>
  );
};

/** The largest box of a shape in the middle of a picture, a little in from the edges. */
const firstArea = (picture, ratio) => {
  if (!ratio) return [0.1, 0.1, 0.9, 0.9];
  const k = (ratio * picture.height) / picture.width;
  const w = Math.min(0.94, 0.94 * k);
  const h = w / k;
  return [(1 - w) / 2, (1 - h) / 2, (1 + w) / 2, (1 + h) / 2];
};

const ColourField = ({ label, value, onChange }) => (
  <label className="flex items-center justify-between gap-3 min-h-[44px] text-sm font-medium text-gray-700">
    {t(label)}
    <input type="color" value={value} onChange={(e) => onChange(e.target.value)} className="w-14 h-10 p-1 rounded-md border border-gray-300 bg-white cursor-pointer" />
  </label>
);

const Asked = ({ field, value, onChange }) => {
  const [kind, , label, ...rest] = field;
  if (kind === "number") return <NumberField label={label} unit={rest[0]} value={value} onChange={onChange} />;
  if (kind === "choice") return <SelectField label={label} value={value} options={rest[0].map(([k, text]) => [k, text])} onChange={onChange} />;
  if (kind === "slider") return <Slider label={label} min={rest[0]} max={rest[1]} step={rest[2]} value={value} onChange={onChange} />;
  if (kind === "colour") return <ColourField label={label} value={value} onChange={onChange} />;
  if (kind === "tick") return <Tick label={label} checked={value} onChange={onChange} />;
  if (kind === "words") return <div className="sm:col-span-2"><TextField label={label} rows={rest[0]} maxLength={300} value={value} onChange={onChange} /></div>;
  return <PictureField label={label} value={value} onChange={onChange} />;
};
const PictureField = ({ label, value, onChange }) => {
  const [bad, setBad] = useState(false);
  return (
    <div className="flex items-center gap-3">
      {value && <Shown canvas={value} label={t(label)} className="max-h-12 !mx-0" />}
      <FileButton onFile={(file) => photoToCanvas(file, 1200).then((c) => { onChange(c); setBad(false); }, () => setBad(true))}><FaImages size={14} aria-hidden="true" /> {t(label)}</FileButton>
      {bad && <span role="alert" className="text-sm text-red-700">{t(photoError)}</span>}
    </div>
  );
};

/** Type and file size, and the buttons that save. `canvases` is what will be saved. */
const SaveBox = ({ canvases, names, tool, answers }) => {
  const [type, setType] = useState(tool.png ? "image/png" : "image/jpeg");
  const [limit, setLimit] = useState(tool.limit || "");
  const [files, setFiles] = useState(null);
  const bigger = tool.id === "increase-kb";
  const kind = bigger ? "image/jpeg" : type;
  useEffect(() => {
    let old = false;
    setFiles(null);
    const job = setTimeout(async () => {
      const made = [];
      for (const canvas of canvases) {
        const { blob, over, size } = await shrink(canvas, { type: kind, side: 0, limit: bigger ? 0 : (parseFloat(limit) || 0) * 1024 });
        if (old) return;
        const sized = await withDpi(blob, Number(answers.dpi) || 0);
        made.push({ blob: bigger ? await heavier(sized, (parseFloat(answers.least) || 0) * 1024) : sized, over, size });
      }
      if (!old) setFiles(made);
    }, 350);
    return () => { old = true; clearTimeout(job); };
  }, [canvases, kind, limit, bigger, answers.dpi, answers.least]);
  const nameOf = (i) => `${names[i] || `${names[0] || tool.id}-${i + 1}`}.${ending[files[i].blob.type] || "png"}`;
  const save = () => files.forEach(({ blob }, i) => setTimeout(() => download(blob, nameOf(i)), i * 250));
  return (
    <div className={panel}>
      {!bigger && (
        <>
          <div className="grid grid-cols-2 gap-4">
            <SelectField label={["Save as", "الحفظ بصيغة"]} value={type} options={types} onChange={setType} />
            <NumberField label={["At most", "الحد الأقصى"]} unit={KB} value={limit} placeholder={t(["No limit", "بدون حد"])} onChange={setLimit} />
          </div>
          <div role="group" aria-label={t(["File size at most", "أقصى حجم للملف"])} className="flex flex-wrap gap-2">
            {limits.map((n) => <button key={n} type="button" aria-pressed={limit === n} onClick={() => setLimit(limit === n ? "" : n)} className={`min-h-[40px] px-3 rounded-full border text-sm font-semibold ${classes.focus} ${limit === n ? "bg-maroon border-maroon text-white" : "bg-white border-gray-300 text-gray-700"}`}>{n} {t(KB)}</button>)}
          </div>
        </>
      )}
      <p aria-live="polite" className="text-sm text-gray-700">
        {!files ? t(["Working...", "جارٍ العمل..."]) : (
          <><strong className="text-ink">{files.length > 1 ? t([`${files.length} pictures`, `${files.length} صور`]) : <bdi dir="ltr">{files[0].size.join(" × ")}</bdi>}, <bdi dir="ltr">{kb(files.reduce((s, f) => s + f.blob.size, 0))}</bdi></strong>{files.some((f) => f.over) && <span className="text-red-700"> {t(["It could not be made that small.", "تعذر تصغيرها إلى هذا الحد."])}</span>}</>
        )}
      </p>
      <div className="flex flex-wrap gap-3">
        <button type="button" disabled={!files} onClick={save} className={primaryButton}><FaDownload size={14} aria-hidden="true" /> {canvases.length > 1 ? t(["Save all", "حفظ الكل"]) : t(["Save", "حفظ"])}</button>
        {files?.length === 1 && <ShareButton blob={files[0].blob} name={nameOf(0)} />}
      </div>
    </div>
  );
};

/* ── Tools with a page part of their own ─────────────── */

const Signature = ({ tool }) => {
  const pad = useRef(null);
  const last = useRef(null);
  const [ink, setInk] = useState("#1D2F6F");
  const [wide, setWide] = useState(5);
  const [paper, setPaper] = useState("clear");
  const [size, setSize] = useState("free");
  const [marks, setMarks] = useState(0);
  const at = (e) => {
    const r = pad.current.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * 1200, ((e.clientY - r.top) / r.height) * 480];
  };
  const down = (e) => { e.currentTarget.setPointerCapture(e.pointerId); last.current = [...at(e), wide]; };
  const move = (e) => {
    if (!last.current) return;
    const c = pad.current.getContext("2d");
    const [x, y] = at(e);
    const [px, py, pw] = last.current;
    // Quick strokes are thinner, as with a pen.
    const w = pw * 0.7 + clamp(wide * 1.5 - Math.hypot(x - px, y - py) * 0.05, wide * 0.5, wide * 1.5) * 0.3;
    c.strokeStyle = ink;
    c.lineWidth = w;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(px, py);
    c.lineTo(x, y);
    c.stroke();
    last.current = [x, y, w];
  };
  const up = () => { if (last.current) setMarks((n) => n + 1); last.current = null; };
  const made = useMemo(() => {
    if (!marks || !pad.current) return null;
    // Cut to the ink, with a little room.
    const { data } = pad.current.getContext("2d").getImageData(0, 0, 1200, 480);
    let [l, tp, r, b] = [1200, 480, 0, 0];
    for (let y = 0; y < 480; y++) for (let x = 0; x < 1200; x++) if (data[(y * 1200 + x) * 4 + 3] > 20) [l, tp, r, b] = [Math.min(l, x), Math.min(tp, y), Math.max(r, x), Math.max(b, y)];
    if (r <= l || b <= tp) return null;
    const [w, h] = [r - l + 24, b - tp + 24];
    const out = document.createElement("canvas");
    [out.width, out.height] = { free: [w, h], "6x2": [709, 236], "5x2": [591, 236] }[size];
    const c = out.getContext("2d");
    if (paper === "white") { c.fillStyle = "#FFFFFF"; c.fillRect(0, 0, out.width, out.height); }
    const k = Math.min(out.width / w, out.height / h);
    c.drawImage(pad.current, l - 12, tp - 12, w, h, (out.width - w * k) / 2, (out.height - h * k) / 2, w * k, h * k);
    return [out];
  }, [marks, paper, size]);
  const answers = useMemo(() => ({ dpi: size === "free" ? "" : "300" }), [size]);
  return (
    <div className="grid lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] gap-6 items-start">
      <div className="flex flex-col gap-3">
        <canvas ref={pad} width="1200" height="480" aria-label={t(["Sign here", "وقّع هنا"])} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} className="w-full h-auto rounded-md border-2 border-dashed border-gray-300 bg-white touch-none cursor-crosshair" />
        <button type="button" onClick={() => { pad.current.getContext("2d").clearRect(0, 0, 1200, 480); setMarks(0); }} className={`${plainButton} self-start`}><FaRedo size={13} aria-hidden="true" /> {t(["Sign again", "وقّع من جديد"])}</button>
      </div>
      <div className="flex flex-col gap-4">
        <div className={panel}>
          <ColourField label={["Ink", "لون الحبر"]} value={ink} onChange={setInk} />
          <Slider label={["Pen", "سماكة القلم"]} min={2} max={14} step={1} value={wide} onChange={setWide} />
          <SelectField label={["Background", "الخلفية"]} value={paper} options={[["clear", ["See-through", "شفافة"]], ["white", ["White", "بيضاء"]]]} onChange={setPaper} />
          <SelectField label={["Size", "المقاس"]} value={size} options={[["free", ["Just the signature", "التوقيع فقط"]], ["6x2", ["6 × 2 cm, 300 DPI", "6 × 2 سم، دقة 300"]], ["5x2", ["50 × 20 mm, 300 DPI", "50 × 20 مم، دقة 300"]]]} onChange={setSize} />
        </div>
        {made && <SaveBox key={paper} canvases={made} names={["signature"]} tool={{ ...tool, png: paper === "clear" }} answers={answers} />}
      </div>
    </div>
  );
};

const Handwriting = ({ tool }) => {
  const [text, setText] = useState(t(["Write your text here.", "اكتب نصك هنا."]));
  const [ink, setInk] = useState("#1D2F6F");
  const [size, setSize] = useState(46);
  const made = useMemo(() => {
    const [W, H, step] = [1240, 1754, Math.round(size * 1.5)];
    const font = `${size}px "Segoe Script", "Brush Script MT", "Snell Roundhand", "Bradley Hand", cursive`;
    const rtl = /[\u0600-\u06FF]/.test(text);
    const pages = [];
    let c;
    let y = H;
    const page = () => {
      const canvas = Object.assign(document.createElement("canvas"), { width: W, height: H });
      c = canvas.getContext("2d");
      c.fillStyle = "#FFFEFA";
      c.fillRect(0, 0, W, H);
      c.fillStyle = "#C9D8EA";
      for (let at = 180; at < H - 60; at += step) c.fillRect(0, at, W, 2);
      c.fillStyle = "#E7A9B0";
      c.fillRect(rtl ? W - 130 : 130, 0, 2, H);
      c.font = font;
      c.fillStyle = ink;
      c.direction = rtl ? "rtl" : "ltr";
      c.textAlign = rtl ? "right" : "left";
      pages.push(canvas);
      y = 180;
    };
    page();
    let seed = 5;
    const wobble = (n) => ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5) * n;
    const write = (line) => {
      if (y > H - 70) page();
      c.save();
      c.translate((rtl ? W - 155 : 155) + wobble(8), y - 7 + wobble(4));
      c.rotate(wobble(0.008));
      c.fillText(line, 0, 0);
      c.restore();
      y += step;
    };
    for (const part of text.split("\n")) {
      let line = "";
      for (const word of part.split(" ")) {
        const next = line ? `${line} ${word}` : word;
        if (line && c.measureText(next).width > W - 220) { write(line); line = word; } else line = next;
      }
      write(line);
    }
    return pages.slice(0, 20);
  }, [text, ink, size]);
  return (
    <div className="grid lg:grid-cols-2 gap-6 items-start">
      <div className="stay bg-limestone rounded-md p-3 sm:p-6"><Shown canvas={made[made.length - 1]} label={t(["The page", "الصفحة"])} /></div>
      <div className="flex flex-col gap-4">
        <TextField label={["Your text", "نصك"]} rows={6} maxLength={12000} value={text} onChange={setText} />
        <div className={panel}>
          <ColourField label={["Ink", "لون الحبر"]} value={ink} onChange={setInk} />
          <Slider label={["Letter size", "حجم الخط"]} min={28} max={80} step={1} value={size} onChange={setSize} />
          <p className="text-sm text-gray-600">{t(["It uses the handwriting letters on your device.", "يستخدم خط اليد المتوفر على جهازك."])}</p>
        </div>
        <SaveBox canvases={made} names={["handwriting"]} tool={tool} answers={{}} />
      </div>
    </div>
  );
};

const Convert = ({ items }) => {
  const [format, setFormat] = useState("jpg");
  const [busy, setBusy] = useState(false);
  const [bad, setBad] = useState(false);
  const save = async () => {
    setBusy(true);
    setBad(false);
    try {
      for (const { picture, name } of items) download(await convertImage(picture, format), `${name}.${format}`);
    } catch {
      setBad(true);
    }
    setBusy(false);
  };
  return (
    <div className={panel}>
      <SelectField label={["Convert to", "التحويل إلى"]} value={format} options={imageFormats.map(([k, label]) => [k, label])} onChange={setFormat} />
      <button type="button" disabled={busy} onClick={save} className={`${primaryButton} self-start`}><FaDownload size={14} aria-hidden="true" /> {busy ? t(["Working...", "جارٍ العمل..."]) : t(["Convert and save", "تحويل وحفظ"])}</button>
      {bad && <p role="alert" className="text-red-700">{t(["This picture could not be converted. Try another format.", "تعذر تحويل الصورة. جرّب صيغة أخرى."])}</p>}
    </div>
  );
};

const Details = ({ item, tool }) => {
  const [facts, setFacts] = useState(null);
  useEffect(() => { let old = false; aboutFile(item.file).then((f) => { if (!old) setFacts(f); }); return () => { old = true; }; }, [item]);
  const canvases = useMemo(() => [item.picture], [item]);
  const none = t(["Not in the file", "غير موجود في الملف"]);
  return (
    <>
      {facts && (
        <dl className={`${panel} !gap-0 divide-y divide-gray-200`}>
          {[
            [["Type", "النوع"], facts.type || none], [["File size", "حجم الملف"], kb(item.file.size)], [["Pixels", "البكسل"], `${item.picture.width} × ${item.picture.height}`],
            [["Dots per inch", "الدقة"], facts.dpi || none], [["Camera or phone", "الكاميرا أو الهاتف"], facts.camera || none], [["Taken or changed", "تاريخ الالتقاط"], facts.taken || none],
            [["Location", "الموقع"], facts.place ? t(["The file says where it was taken", "يحتوي الملف على مكان الالتقاط"]) : none],
          ].map(([label, value]) => <div key={label[0]} className="py-2.5 flex justify-between gap-4 text-sm"><dt className="text-gray-600">{t(label)}</dt><dd className="font-semibold text-ink text-end"><bdi>{value}</bdi></dd></div>)}
        </dl>
      )}
      <p className="text-sm text-gray-700">{t(["The saved copy has none of these details.", "النسخة المحفوظة لا تحتوي على أي من هذه البيانات."])}</p>
      <SaveBox canvases={canvases} names={[`${item.name}-clean`]} tool={tool} answers={{}} />
    </>
  );
};

const ColourPicker = ({ item }) => {
  const [found, setFound] = useState([]);
  const pick = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const [x, y] = [((e.clientX - r.left) / r.width) * item.picture.width, ((e.clientY - r.top) / r.height) * item.picture.height];
    const d = item.picture.getContext("2d").getImageData(clamp(Math.floor(x), 0, item.picture.width - 1), clamp(Math.floor(y), 0, item.picture.height - 1), 1, 1).data;
    const hex = `#${[d[0], d[1], d[2]].map((v) => v.toString(16).padStart(2, "0")).join("").toUpperCase()}`;
    setFound((all) => [[hex, `rgb(${d[0]}, ${d[1]}, ${d[2]})`], ...all.filter(([h]) => h !== hex)].slice(0, 8));
  };
  return (
    <div className="grid lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] gap-6 items-start">
      <div className="bg-limestone rounded-md p-3 sm:p-6"><div onPointerDown={pick} className="w-fit mx-auto cursor-crosshair"><Shown canvas={item.picture} label={t(["Your picture", "صورتك"])} className="max-h-[50dvh]" /></div></div>
      <ul className={panel} aria-live="polite">
        {!found.length && <li className="text-gray-700">{t(["Tap anywhere on the picture.", "اضغط على أي مكان في الصورة."])}</li>}
        {found.map(([hex, rgb]) => (
          <li key={hex} className="flex items-center gap-3">
            <span className="w-11 h-11 rounded-md border border-gray-300 shrink-0" style={{ backgroundColor: hex }} />
            <span dir="ltr" className="flex-1 text-sm"><strong className="block text-ink">{hex}</strong>{rgb}</span>
            <button type="button" onClick={() => navigator.clipboard?.writeText(hex).catch(() => {})} className={plainButton}>{t(["Copy", "نسخ"])}</button>
          </li>
        ))}
      </ul>
    </div>
  );
};

/* ── The common workspace ────────────────────────────── */

const Workspace = ({ tool, items, onUse }) => {
  const [answers, setAnswers] = useState(tool.start || {});
  const [at, setAt] = useState(0);
  const picture = items[Math.min(at, items.length - 1)].picture;
  const ratio = parseFloat(answers.ratio) || 0;
  const [area, setArea] = useState(() => firstArea(picture, ratio));
  const [made, setMade] = useState(null);
  const [bad, setBad] = useState(false);
  useEffect(() => { if (tool.area) setArea(firstArea(picture, ratio)); }, [tool, picture, ratio]);
  useEffect(() => {
    let old = false;
    setBad(false);
    const job = setTimeout(async () => {
      try {
        const pictures = items.map((i) => i.picture);
        const out = tool.many ? [await tool.make(pictures, answers)] : [];
        // A marked part belongs to the picture it was marked on.
        if (!tool.many) for (const p of tool.area ? [picture] : pictures) out.push(await tool.make(p, answers, area));
        if (!old) setMade(out.flat());
      } catch {
        if (!old) setBad(true);
      }
    }, 120);
    return () => { old = true; clearTimeout(job); };
  }, [tool, items, picture, answers, area]);
  const parts = made && !tool.many && !tool.area && made.length > items.length; // one picture became several
  const names = useMemo(() => (tool.many ? [tool.id] : tool.area ? [items[Math.min(at, items.length - 1)].name] : parts ? [items[0].name] : items.map((i) => i.name)), [tool, items, at, parts]);
  const shown = made && (tool.many || tool.area ? made[0] : made[Math.min(at, made.length - 1)]);
  return (
    <div className="grid lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] gap-5 lg:gap-8 items-start">
      <div className="stay bg-limestone rounded-md p-3 sm:p-5 flex flex-col gap-3">
        {tool.area ? <AreaPicker picture={picture} ratio={ratio} area={area} onChange={setArea} />
          : parts ? <div dir="ltr" className="grid gap-1.5 mx-auto w-full max-w-md" style={{ gridTemplateColumns: `repeat(${answers.across}, minmax(0, 1fr))` }}>{made.map((c, i) => <Shown key={i} canvas={c} label={`${i + 1}`} className="!max-h-none w-full" />)}</div>
          : shown ? <Shown canvas={shown} label={t(["The result", "النتيجة"])} /> : <p className="py-16 text-center text-gray-600">{t(["Working...", "جارٍ العمل..."])}</p>}
        {items.length > 1 && !tool.many && !parts && (
          <div className="flex gap-2 justify-center relative overflow-x-auto no-scrollbar">
            {items.map((i, n) => <button key={i.id} type="button" aria-label={i.name} aria-pressed={n === at} onClick={() => setAt(n)} className={`shrink-0 rounded-sm ${classes.focus} ${n === at ? "ring-2 ring-maroon" : "opacity-60"}`}><img src={i.url} alt="" className="w-11 h-11 object-cover rounded-sm" /></button>)}
          </div>
        )}
      </div>
      <div className="flex flex-col gap-4">
        {tool.need > items.length && <p role="alert" className="text-red-700">{t(["Add one more picture for this tool.", "أضف صورة أخرى لهذه الأداة."])}</p>}
        {bad && <p role="alert" className="text-red-700">{t(["This did not work on this picture. Try a smaller one.", "تعذر تنفيذ ذلك على هذه الصورة. جرّب صورة أصغر."])}</p>}
        {tool.fields?.length > 0 && (
          <div className={`${panel} sm:grid sm:grid-cols-2 sm:items-end`}>
            {tool.fields.map((f) => <Asked key={f[1]} field={f} value={answers[f[1]]} onChange={(v) => setAnswers((now) => ({ ...now, [f[1]]: v }))} />)}
          </div>
        )}
        {made && <SaveBox canvases={made} names={names} tool={tool} answers={answers} />}
        {tool.area && shown && (
          <div className="flex flex-wrap items-center gap-3">
            <Shown canvas={shown} label={t(["The result", "النتيجة"])} className="max-h-24 !mx-0 ring-1 ring-black/10" />
            <button type="button" onClick={() => onUse(items[Math.min(at, items.length - 1)].id, shown)} className={plainButton}><FaPlus size={12} aria-hidden="true" /> {tool.id === "hide-part" ? t(["Hide another part", "إخفاء جزء آخر"]) : t(["Keep this and go on", "اعتماد النتيجة والمتابعة"])}</button>
          </div>
        )}
        {!tool.area && !tool.many && !parts && made?.length === items.length && !["reduce-kb", "increase-kb", "dpi"].includes(tool.id) && (
          <button type="button" onClick={() => items.forEach((i, n) => onUse(i.id, made[n]))} className={`${plainButton} self-start`}>{t(["Use the result in another tool", "استخدم النتيجة في أداة أخرى"])}</button>
        )}
      </div>
    </div>
  );
};

/** Some thirty picture tools on one page. The address keeps the chosen one (?tool=crop). */
const ImageLab = () => {
  const [params, setParams] = useSearchParams();
  const tool = labTools.find(({ id }) => id === params.get("tool"));
  const [items, setItems] = useState([]); // { id, name, file, picture, url }
  const [search, setSearch] = useState("");
  const [problem, setProblem] = useState(null);
  const [over, setOver] = useState(false);
  const top = useRef(null);
  const go = (id) => {
    setParams(id ? { tool: id } : {}, { preventScrollReset: true });
    requestAnimationFrame(() => top.current?.scrollIntoView({ block: "start" }));
  };

  const small = (picture) => {
    const k = 120 / Math.max(picture.width, picture.height);
    const c = Object.assign(document.createElement("canvas"), { width: Math.max(1, picture.width * k), height: Math.max(1, picture.height * k) });
    c.getContext("2d").drawImage(picture, 0, 0, c.width, c.height);
    return c.toDataURL();
  };
  const add = async (files) => {
    setProblem(null);
    for (const file of [...files].slice(0, 30)) {
      try {
        const picture = await photoToCanvas(file, 4000);
        setItems((all) => [...all, { id: `${Date.now()}-${Math.random()}`, name: file.name.replace(/\.[^.]+$/, ""), file, picture, url: small(picture) }]);
      } catch {
        setProblem(photoError);
      }
    }
  };
  const use = useCallback((id, picture) => {
    toBlob(picture).then((file) => setItems((all) => all.map((i) => (i.id === id ? { ...i, picture, file, url: small(picture) } : i))));
  }, []);
  const drop = { onDragOver: (e) => { e.preventDefault(); setOver(true); }, onDragLeave: () => setOver(false), onDrop: (e) => { e.preventDefault(); setOver(false); add(e.dataTransfer.files); } };

  const words = search.trim().toLowerCase();
  const matches = (label, about = []) => !words || [...label, ...about].join(" ").toLowerCase().includes(words);
  const card = `min-h-[56px] px-3 py-2 flex items-center rounded-md border border-gray-300 bg-white text-start text-sm sm:text-base font-medium leading-snug text-ink hover:border-maroon hover:text-maroon transition-colors ${classes.focus}`;
  const cards = (list) => <div className="mt-3 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-3">{list}</div>;
  const button = (x) => <button key={x.id} type="button" title={t(x.about)} onClick={() => go(x.id)} className={card}>{t(x.label)}</button>;
  const makesOwn = ["signature", "handwriting"].includes(tool?.own);

  return (
    <div ref={top} className="scroll-mt-20">
      {tool ? (
        <div className="flex flex-col gap-5">
          <div>
            <button type="button" onClick={() => go(null)} className={`min-h-[44px] inline-flex items-center gap-2 text-sm font-semibold text-maroon hover:underline ${classes.focus}`}><FaArrowLeft size={12} className="rtl:rotate-180" aria-hidden="true" /> {t(["All image tools", "كل أدوات الصور"])}</button>
            <h3 className="mt-1 text-2xl sm:text-3xl font-bold text-ink tracking-tight">{t(tool.label)}</h3>
            <p className="mt-1.5 text-gray-700">{t(tool.about)}</p>
          </div>
          {!makesOwn && (
            <div {...drop} className={`flex flex-wrap items-center gap-3 rounded-md ${items.length ? "" : `flex-col justify-center text-center py-12 px-5 border-2 border-dashed ${over ? "border-maroon bg-limestone" : "border-gray-300"}`}`}>
              <FileButton multiple onFile={add} className={items.length ? plainButton : primaryButton}><FaImages size={15} aria-hidden="true" /> {items.length ? t(["Add pictures", "أضف صوراً"]) : t(["Choose pictures", "اختر الصور"])}</FileButton>
              {items.length ? <button type="button" onClick={() => setItems([])} className={plainButton}><FaTrash size={12} aria-hidden="true" /> {t(["Start again", "ابدأ من جديد"])}</button> : <p className="text-gray-600">{t(["Or drop them here. They stay on your device.", "أو أفلتها هنا. تبقى الصور على جهازك."])}</p>}
            </div>
          )}
          {problem && <p role="alert" className="text-red-700">{t(problem)}</p>}
          {tool.own === "signature" && <Signature tool={tool} />}
          {tool.own === "handwriting" && <Handwriting tool={tool} />}
          {items.length > 0 && tool.own === "colour" && <ColourPicker item={items[items.length - 1]} />}
          {items.length > 0 && (tool.own === "convert" || tool.own === "details") && (
            <div className="grid lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] gap-5 lg:gap-8 items-start">
              <div className="stay bg-limestone rounded-md p-3 sm:p-5"><Shown canvas={items[items.length - 1].picture} label={t(["Your picture", "صورتك"])} /></div>
              <div className="flex flex-col gap-4">{tool.own === "convert" ? <Convert items={items} /> : <Details item={items[items.length - 1]} tool={tool} />}</div>
            </div>
          )}
          {items.length > 0 && !tool.own && <Workspace key={tool.id} tool={tool} items={items} onUse={use} />}
          <div className="mt-6 border-t border-gray-200 pt-6">
            <h4 className="font-bold text-ink">{t(["Go on with another tool", "تابع بأداة أخرى"])}</h4>
            {cards(labTools.filter((x) => x.top && x.id !== tool.id).slice(0, 8).map(button))}
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-8">
          <label className="relative block max-w-xl">
            <span className="sr-only">{t(["Search the tools", "ابحث في الأدوات"])}</span>
            <FaSearch size={15} className="absolute start-4 top-1/2 -translate-y-1/2 text-gray-500" aria-hidden="true" />
            <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t(["Search: KB, crop, signature...", "ابحث: حجم، قص، توقيع..."])} className="w-full min-h-[52px] ps-11 pe-4 rounded-md border border-gray-300 bg-white text-ink focus:outline-none focus:border-maroon focus:ring-2 focus:ring-maroon/20" />
          </label>
          {!words && <section><h3 className="text-xl font-bold text-ink">{t(["Most used", "الأكثر استخداماً"])}</h3>{cards([<Link key="passport" to={otherImageTools[0][0]} className={card}>{t(otherImageTools[0][1])}</Link>, ...labTools.filter((x) => x.top).map(button)])}</section>}
          {labGroups.map(([group, label]) => {
            const list = labTools.filter((x) => x.group === group && matches(x.label, x.about));
            return list.length > 0 && <section key={group}><h3 className="text-xl font-bold text-ink">{t(label)}</h3>{cards(list.map(button))}</section>;
          })}
          {otherImageTools.some(([, label]) => matches(label)) && <section><h3 className="text-xl font-bold text-ink">{t(["More photo and PDF tools", "أدوات أخرى للصور وPDF"])}</h3>{cards(otherImageTools.filter(([, label]) => matches(label)).map(([to, label]) => <Link key={to} to={to} className={card}>{t(label)}</Link>))}</section>}
          {words && !labTools.some((x) => matches(x.label, x.about)) && !otherImageTools.some(([, label]) => matches(label)) && <p className="text-gray-700">{t(["No tool matches. Try a shorter word.", "لا توجد أداة مطابقة. جرّب كلمة أقصر."])}</p>}
        </div>
      )}
    </div>
  );
};

export default ImageLab;
