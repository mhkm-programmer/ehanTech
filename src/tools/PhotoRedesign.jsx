import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FaArrowDown, FaArrowUp, FaBrush, FaCamera, FaClone, FaDownload, FaEye, FaEyeSlash, FaFilePdf, FaImage, FaMagic, FaRedo, FaTrashAlt, FaUndo } from "react-icons/fa";
import { findQuads } from "./measureVision";
import { openPicture, readyPhoto, repaint, shareOf } from "./redesign";
import { jobOf, jobs, looksOf, thingPicture, tilePicture } from "./redesignParts";
import { orderNumber } from "./orderPhotos";
import SendOrder from "./SendOrder";
import { FileButton, SelectField, TextField, download, photoError, photoToCanvas, plainButton, primaryButton, toBlob } from "./ui";
import { t } from "../i18n";

const SAMPLE = "/photos/redesign-room.webp";
/** The areas of the sample room, to try the tool with. */
const sampleAreas = [
  { job: "floor", look: "marble", colour: "#F1EEEA", quad: [[-0.1, 0.585], [1.1, 0.585], [1.55, 1.12], [-0.55, 1.12]] },
  { job: "window", look: "w-black", colour: "#26262A", quad: [[0.625, 0.332], [0.816, 0.322], [0.81, 0.512], [0.622, 0.5]] },
];
const swatches = ["#FFFFFF", "#F1EFEA", "#E8DFCF", "#D9C7A8", "#C7A57C", "#B98A5A", "#A4703F", "#77543A", "#4A3324", "#2B2A2C", "#5B5F66", "#8F9AA0", "#C9D7E2", "#7FA3AE", "#2F5D70", "#1F3A5F", "#7C8F83", "#4F6B4A", "#DDE3D3", "#B26A4F", "#8A1538", "#D6AE5C", "#E7C3CC", "#6A5A7A"];
const usualQuad = { floor: [[0.12, 0.66], [0.88, 0.66], [1.15, 1.03], [-0.15, 1.03]], ceiling: [[-0.1, -0.03], [1.1, -0.03], [0.84, 0.2], [0.16, 0.2]], wall: [[0.15, 0.12], [0.85, 0.12], [0.85, 0.65], [0.15, 0.65]], door: [[0.4, 0.3], [0.56, 0.3], [0.56, 0.75], [0.4, 0.75]] };
const PAD = 0.12; // room round the photo, for corners that lie outside it
const start = (job, quad) => {
  const [look] = looksOf(job);
  const [, , , light, front] = jobOf(job);
  return { id: `${Date.now()}${Math.random()}`, job, quad: quad || usualQuad[job] || [[0.35, 0.3], [0.65, 0.3], [0.65, 0.6], [0.35, 0.6]], look: look?.[0], colour: look?.[2] || (job === "sign" ? "#8A1538" : "#B98A5A"), second: job === "sign" ? "#FFFFFF" : job === "curtain" ? "#FFFFFF" : "", size: 1, turn: 0, light, front, clear: 0, text: job === "sign" ? "EHAN TECH" : "", brush: [] };
};
const usualFor = (quad, ready) => { const s = shareOf(quad, ready.w, ready.h); const low = quad.reduce((n, p) => n + p[1], 0) / 4; const [w, h] = [Math.abs(quad[1][0] - quad[0][0]), Math.abs(quad[3][1] - quad[0][1])]; return s < 0.62 && low > 0.35 ? "door" : low > 0.75 && s > 1.3 ? "floor" : w * h > 0.25 ? "wall" : "window"; };

const Slider = ({ label, value, min, max, step, onChange }) => (
  <label className="block text-sm font-medium text-gray-700">{t(label)}<input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="mt-1 w-full accent-maroon" /></label>
);
const chip = (on) => `shrink-0 min-h-[40px] px-3.5 rounded-full border text-sm font-semibold ${on ? "bg-maroon border-maroon text-white" : "bg-white border-gray-300 text-gray-700 hover:border-maroon hover:text-maroon"}`;
const icon = `${plainButton} !px-0 w-11`;

/** A small picture of a look. */
const Look = ({ job, look, colour, on, name, onPick }) => {
  const box = useRef(null);
  useEffect(() => {
    const c = box.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, 96, 72);
    const way = jobOf(job)[2];
    if (way === "glass") { const g = c.createLinearGradient(0, 0, 96, 72); g.addColorStop(0, "#fff"); g.addColorStop(0.5, colour); g.addColorStop(1, "#fff"); c.fillStyle = colour; c.fillRect(0, 0, 96, 72); c.globalAlpha = 0.5; c.fillStyle = g; c.fillRect(0, 0, 96, 72); c.globalAlpha = 1; return; }
    const picture = way === "tile" ? tilePicture(job, look, colour) : thingPicture(job, look, colour, "", job === "door" ? 0.5 : 1.33);
    if (way === "tile") { c.save(); c.scale(0.42, 0.42); c.fillStyle = c.createPattern(picture, "repeat"); c.fillRect(0, 0, 240, 180); c.restore(); }
    else { const k = Math.min(96 / picture.width, 72 / picture.height); c.drawImage(picture, (96 - picture.width * k) / 2, (72 - picture.height * k) / 2, picture.width * k, picture.height * k); }
  }, [job, look, colour]);
  return <button type="button" aria-pressed={on} onClick={onPick} className={`p-1.5 rounded-md border bg-white text-xs leading-tight text-ink hover:border-maroon ${on ? "border-maroon ring-1 ring-maroon" : "border-gray-200"}`}><canvas ref={box} width="96" height="72" className="w-full rounded-sm" /><span className="mt-1 block">{t(name)}</span></button>;
};

const PhotoRedesign = () => {
  const [photo, setPhoto] = useState(null);
  const [areas, setAreas] = useState([]);
  const [past, setPast] = useState([]);
  const [future, setFuture] = useState([]);
  const [chosen, setChosen] = useState(null);
  const [problem, setProblem] = useState(null);
  const [found, setFound] = useState(null); // areas the page found by itself, to tap
  const [before, setBefore] = useState(false);
  const [brush, setBrush] = useState(null); // null, or { keep, r }
  const [notes, setNotes] = useState("");
  const [number] = useState(orderNumber);
  const canvas = useRef(null);
  const svg = useRef(null);
  const held = useRef(null);
  const ready = useMemo(() => photo && { quick: readyPhoto(photo, 620), full: readyPhoto(photo, 1500) }, [photo]);
  const area = areas.find((a) => a.id === chosen);

  /* The picture: a quick one at once, the fine one when the hand rests. */
  useEffect(() => {
    if (!ready || !canvas.current) return undefined;
    const show = (from) => { const el = canvas.current; if (!el) return; el.width = from.w; el.height = from.h; el.getContext("2d").putImageData(before ? from.base : repaint(from, areas), 0, 0); };
    const now = requestAnimationFrame(() => show(ready.quick));
    const later = setTimeout(() => show(ready.full), 220);
    return () => { cancelAnimationFrame(now); clearTimeout(later); };
  }, [ready, areas, before]);

  const change = useCallback((next, quiet) => { if (!quiet) { setPast((list) => [...list.slice(-49), areas]); setFuture([]); } setAreas(next); }, [areas]);
  const step = (from, setFrom, setTo) => { if (!from.length) return; setTo((list) => [...list, areas]); setAreas(from.at(-1)); setFrom((list) => list.slice(0, -1)); };
  const last = useRef("");
  /** Changes the chosen area. Sliding goes back in one step. */
  const edit = (values, key = "") => { const same = key && last.current === key + chosen; last.current = key + chosen; change(areas.map((a) => (a.id === chosen ? { ...a, ...values } : a)), same); };
  const open = async (file, given) => {
    setProblem(null);
    try {
      const picture = file.width ? file : await openPicture(file, photoToCanvas);
      setPhoto(picture); setPast([]); setFuture([]); setFound(null); setBefore(false); setBrush(null);
      const made = (given || []).map((g) => ({ ...start(g.job, g.quad), ...g }));
      setAreas(made); setChosen(made.at(-1)?.id || null);
    } catch { setProblem(photoError); }
  };
  const trySample = async () => {
    const image = new Image();
    image.src = SAMPLE;
    try { await image.decode(); } catch { setProblem(photoError); return; }
    const c = Object.assign(document.createElement("canvas"), { width: image.naturalWidth, height: image.naturalHeight });
    c.getContext("2d").drawImage(image, 0, 0);
    open(c, sampleAreas);
  };
  const add = (job, quad) => { const made = start(job, quad); change([...areas, made]); setChosen(made.id); setFound(null); setBrush(null); return made; };
  const swap = (job) => { const fresh = start(job, area.quad); edit({ ...fresh, id: area.id, brush: area.brush, quad: area.quad, text: area.text || fresh.text }); };
  const look = () => { const list = findQuads(photo).slice(0, 14); setFound(list.map((f) => f.quad)); setChosen(null); if (!list.length) setProblem(["No clear shapes were found in this photo. Add a door, window or floor below and pull its four corners into place.", "لم نجد أشكالاً واضحة في هذه الصورة. أضف باباً أو نافذة أو أرضية من الأسفل واسحب زواياها الأربع."]); };
  const remove = (id) => { change(areas.filter((a) => a.id !== id)); setChosen(null); };
  const copy = () => { const made = { ...area, id: `${Date.now()}`, quad: area.quad.map(([x, y]) => [x + 0.04, y + 0.04]) }; change([...areas, made]); setChosen(made.id); };
  const shift = (up) => { const i = areas.indexOf(area); const j = i + (up ? 1 : -1); if (j < 0 || j >= areas.length) return; const next = [...areas]; [next[i], next[j]] = [next[j], next[i]]; change(next); };

  const at = (e) => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.current.getScreenCTM().inverse()); return [p.x, p.y]; };
  const [w, h] = ready ? [1000, (1000 * ready.full.h) / ready.full.w] : [1000, 700];
  const onDown = (e) => {
    if (e.button || before) return;
    const p = at(e);
    if (brush && area) {
      e.currentTarget.setPointerCapture(e.pointerId);
      held.current = { brush: true };
      change(areas.map((a) => (a.id === chosen ? { ...a, brush: [...a.brush, { x: p[0] / w, y: p[1] / h, r: brush.r, keep: brush.keep }] } : a)));
      return;
    }
    const mark = e.target.closest("[data-k]")?.dataset;
    if (!mark) { setChosen(null); return; }
    e.currentTarget.setPointerCapture(e.pointerId);
    const one = areas.find((a) => a.id === mark.id) || area;
    if (mark.k === "area") setChosen(mark.id);
    held.current = { ...mark, start: p, quad: one.quad, id: one.id, was: areas };
  };
  const onMove = (e) => {
    const g = held.current;
    if (!g) return;
    const p = at(e);
    if (g.brush) { setAreas((list) => list.map((a) => (a.id === chosen && a.brush.length < 1500 ? { ...a, brush: [...a.brush, { x: p[0] / w, y: p[1] / h, r: brush.r, keep: brush.keep }] } : a))); return; }
    const by = [(p[0] - g.start[0]) / w, (p[1] - g.start[1]) / h];
    if (!g.went && Math.hypot(by[0] * w, by[1] * h) < 4) return;
    g.went = true;
    const i = Number(g.i);
    const inField = ([x, y]) => [Math.min(Math.max(x, -0.6), 1.6), Math.min(Math.max(y, -0.6), 1.6)];
    const quad = g.quad.map((q, n) => (g.k === "area" || n === i || (g.k === "side" && n === (i + 1) % 4) ? inField([q[0] + by[0], q[1] + by[1]]) : q));
    // A quad that folds over itself cannot be painted.
    const turn = quad.map((q, n) => { const [a, b] = [quad[(n + 1) % 4], quad[(n + 2) % 4]]; return Math.sign((a[0] - q[0]) * (b[1] - a[1]) - (a[1] - q[1]) * (b[0] - a[0])); });
    if (turn.some((n) => n !== turn[0])) return;
    setAreas((list) => list.map((a) => (a.id === g.id ? { ...a, quad } : a)));
  };
  const onUp = () => { const g = held.current; held.current = null; if (g?.went) { setPast((list) => [...list.slice(-49), g.was]); setFuture([]); } };
  const onKey = (e) => {
    const command = e.ctrlKey || e.metaKey;
    if (command && e.key.toLowerCase() === "z") { e.preventDefault(); if (e.shiftKey) step(future, setFuture, setPast); else step(past, setPast, setFuture); return; }
    if (!area) return;
    if (["Delete", "Backspace"].includes(e.key)) { e.preventDefault(); remove(chosen); }
    const by = { ArrowLeft: [-0.004, 0], ArrowRight: [0.004, 0], ArrowUp: [0, -0.004], ArrowDown: [0, 0.004] }[e.key];
    if (by) { e.preventDefault(); edit({ quad: area.quad.map(([x, y]) => [x + by[0], y + by[1]]) }, "keys"); }
  };

  const finished = (plain) => { const c = Object.assign(document.createElement("canvas"), { width: ready.full.w, height: ready.full.h }); c.getContext("2d").putImageData(plain ? ready.full.base : repaint(ready.full, areas), 0, 0); return c; };
  const nameOf = (a) => { const found2 = looksOf(a.job).find(([k]) => k === a.look); return `${t(jobOf(a.job)[1])}${found2 ? `: ${t(found2[1])}` : ""}`; };
  const message = (links) => [
    t(["Hello Ehan Tech, I redesigned my photo on your website. Please send me a price for this work.", "مرحباً إيهان تيك، أعدت تصميم صورتي في موقعكم. أرجو إرسال سعر تنفيذ هذا العمل."]),
    `${t(["Order no.", "رقم الطلب"])}: ${number}`, "",
    ...areas.map((a, i) => `${i + 1}. ${nameOf(a)}${["own", "clear"].includes(a.job) ? "" : ` (${a.colour})`}${a.job === "sign" ? ` "${a.text.replace(/\n/g, " / ")}"` : ""}`),
    ...(notes.trim() ? ["", `${t(["Notes", "ملاحظات"])}: ${notes.trim()}`] : []),
    ...(links ? ["", `${t(["Pictures", "الصور"])}:`, ...links] : []),
  ].join("\n");

  if (!photo) return (
    <div className="border border-gray-200 rounded bg-white p-6 sm:p-12 flex flex-col items-center text-center gap-4">
      <FaImage size={40} aria-hidden="true" className="text-maroon" />
      <h3 className="text-xl font-bold text-ink">{t(["Open a photo of your room, building or furniture", "افتح صورة غرفتك أو مبناك أو أثاثك"])}</h3>
      <p className="max-w-xl text-gray-700">{t(["Then change its floor, walls, doors, windows, glass, curtains and cabinets. A PDF drawing works too. The photo stays on your device.", "ثم غيّر الأرضية والجدران والأبواب والنوافذ والزجاج والستائر والخزائن. ملفات PDF تعمل أيضاً، وتبقى الصورة على جهازك."])}</p>
      <div className="flex flex-wrap justify-center gap-3">
        <FileButton accept="image/*,application/pdf" onFile={(f) => open(f)} className={primaryButton}><FaImage size={15} aria-hidden="true" /> {t(["Open a photo or PDF", "افتح صورة أو PDF"])}</FileButton>
        <FileButton capture="environment" onFile={(f) => open(f)}><FaCamera size={15} aria-hidden="true" /> {t(["Take a photo", "التقط صورة"])}</FileButton>
        <button type="button" onClick={trySample} className={plainButton}><FaMagic size={14} aria-hidden="true" /> {t(["Try our sample room", "جرّب غرفة نموذجية"])}</button>
      </div>
      {problem && <p role="alert" className="text-red-700">{t(problem)}</p>}
    </div>
  );

  const text = (quad) => quad.map(([x, y]) => `${x * w},${y * h}`).join(" ");
  const way = area && jobOf(area.job)[2];
  return (
    <div className="border border-gray-200 rounded bg-white">
      <div className="flex flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="stay lg:sticky lg:top-24 lg:self-start min-w-0 bg-limestone p-2 sm:p-4">
          <div className="mb-2 flex gap-1.5 overflow-x-auto no-scrollbar relative [&>*]:shrink-0">
            <button type="button" aria-label={t(["Undo", "تراجع"])} disabled={!past.length} onClick={() => step(past, setPast, setFuture)} className={icon}><FaUndo size={14} aria-hidden="true" /></button>
            <button type="button" aria-label={t(["Redo", "إعادة"])} disabled={!future.length} onClick={() => step(future, setFuture, setPast)} className={icon}><FaRedo size={14} aria-hidden="true" /></button>
            <button type="button" aria-pressed={before} onClick={() => setBefore(!before)} className={`${plainButton} !px-3 ${before ? "!border-maroon !text-maroon" : ""}`}>{before ? <FaEyeSlash size={15} aria-hidden="true" /> : <FaEye size={15} aria-hidden="true" />} {before ? t(["Show the new one", "اعرض الجديد"]) : t(["Show before", "اعرض الأصل"])}</button>
            <button type="button" onClick={look} className={`${plainButton} !px-3`}><FaMagic size={14} aria-hidden="true" /> {t(["Find doors and windows", "ابحث عن الأبواب والنوافذ"])}</button>
            {area && <button type="button" onClick={copy} className={`${plainButton} !px-3`}><FaClone size={13} aria-hidden="true" /> {t(["Copy", "نسخ"])}</button>}
            {area && <button type="button" onClick={() => remove(chosen)} className={`${plainButton} !px-3`}><FaTrashAlt size={13} aria-hidden="true" /> {t(["Delete", "حذف"])}</button>}
          </div>
          <div className="relative mx-auto overflow-hidden rounded bg-[#d8d5ce] ring-1 ring-black/10" style={{ aspectRatio: `${1 + PAD * 2} / ${(h / w) * (1 + PAD * 2)}`, maxHeight: "68dvh", maxWidth: `calc(68dvh * ${w / h})` }}>
            <canvas ref={canvas} role="img" aria-label={t(["Your photo with the new design", "صورتك بالتصميم الجديد"])} className="absolute" style={{ left: `${(PAD / (1 + PAD * 2)) * 100}%`, top: `${(PAD / (1 + PAD * 2)) * 100}%`, width: `${100 / (1 + PAD * 2)}%`, height: `${100 / (1 + PAD * 2)}%` }} />
            <svg ref={svg} dir="ltr" viewBox={`${-PAD * w} ${-PAD * h} ${w * (1 + PAD * 2)} ${h * (1 + PAD * 2)}`} tabIndex={0} role="application" aria-label={t(["Areas on the photo. Drag the corners; arrow keys move the chosen one.", "المناطق على الصورة. اسحب الزوايا، والأسهم تحرك المحددة."])} onKeyDown={onKey} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} className={`absolute inset-0 w-full h-full touch-none select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-maroon ${brush ? "cursor-crosshair" : ""}`}>
              {found?.map((quad, i) => <polygon key={i} points={text(quad)} onPointerDown={(e) => { e.stopPropagation(); add(usualFor(quad, ready.full), quad); }} fill="#8A1538" fillOpacity="0.18" stroke="#fff" strokeWidth="3" strokeDasharray="10 6" className="cursor-pointer" />)}
              {!found && !before && areas.map((a) => <polygon key={a.id} data-k="area" data-id={a.id} points={text(a.quad)} fill="transparent" stroke={a.id === chosen ? "#8A1538" : "rgba(255,255,255,.75)"} strokeWidth={a.id === chosen ? 3 : 1.5} strokeDasharray={a.id === chosen ? undefined : "8 6"} pointerEvents={brush ? "none" : "all"} className="cursor-move" />)}
              {!found && !before && !brush && area && area.quad.map((p, i) => { const q = area.quad[(i + 1) % 4]; const m = [((p[0] + q[0]) / 2) * w, ((p[1] + q[1]) / 2) * h]; return <g key={`s${i}`} data-k="side" data-i={i} data-id={area.id} className="cursor-pointer"><circle cx={m[0]} cy={m[1]} r="24" fill="transparent" /><circle cx={m[0]} cy={m[1]} r="7" fill="#8A1538" stroke="#fff" strokeWidth="2.5" /></g>; })}
              {!found && !before && !brush && area && area.quad.map((p, i) => <g key={i} data-k="corner" data-i={i} data-id={area.id} className="cursor-pointer"><circle cx={p[0] * w} cy={p[1] * h} r="32" fill="transparent" /><circle cx={p[0] * w} cy={p[1] * h} r="12" fill="#fff" stroke="#8A1538" strokeWidth="4" /></g>)}
            </svg>
          </div>
          <p className="mt-2 text-sm text-gray-700">{found ? t(["Tap one of the marked shapes to change it.", "اضغط على أحد الأشكال المحددة لتغييره."]) : brush ? t(["Paint over the photo with your finger.", "امسح فوق الصورة بإصبعك."]) : t(["Drag the four corners onto the corners of the real thing. For a floor or wall that leaves the photo, pull the corners outside it.", "اسحب الزوايا الأربع إلى زوايا الشيء الحقيقي. وإذا امتدت الأرضية أو الجدار خارج الصورة فاسحب الزوايا إلى خارجها."])}</p>
          {found && <button type="button" onClick={() => setFound(null)} className={`${plainButton} mt-2`}>{t(["Done", "تم"])}</button>}
        </div>

        <div className="min-w-0 p-4 sm:p-5 flex flex-col gap-5 lg:border-s border-gray-200 lg:max-h-[88vh] lg:overflow-y-auto relative">
          {problem && <p role="alert" className="text-red-700">{t(problem)}</p>}
          <div>
            <h3 className="font-bold text-ink">{t(["Add a change", "أضف تغييراً"])}</h3>
            <div className="mt-2 flex flex-wrap gap-1.5">{jobs.map(([key, name]) => <button key={key} type="button" onClick={() => add(key)} className={chip(false)}>+ {t(name)}</button>)}</div>
          </div>
          {areas.length > 0 && (
            <ol className="border-t border-gray-200 pt-3 flex flex-col gap-1">
              {areas.map((a, i) => (
                <li key={a.id} className="flex items-center gap-1.5">
                  <button type="button" aria-pressed={a.id === chosen} onClick={() => { setChosen(a.id); setBrush(null); setFound(null); }} className={`flex-1 min-w-0 min-h-[40px] px-3 rounded-md text-start text-sm font-semibold truncate ${a.id === chosen ? "bg-maroon text-white" : "text-ink hover:bg-limestone"}`}>{i + 1}. {nameOf(a)}</button>
                  <button type="button" aria-label={a.off ? t(["Show it", "إظهار"]) : t(["Hide it", "إخفاء"])} onClick={() => change(areas.map((o) => (o.id === a.id ? { ...o, off: !o.off } : o)))} className="w-10 h-10 grid place-items-center text-gray-600 hover:text-maroon">{a.off ? <FaEyeSlash size={15} aria-hidden="true" /> : <FaEye size={15} aria-hidden="true" />}</button>
                </li>
              ))}
            </ol>
          )}
          {area && (
            <div key={area.id} className="border-t border-gray-200 pt-4 flex flex-col gap-4">
              <SelectField label={["What is this?", "ما هذا؟"]} value={area.job} options={jobs.map(([key, name]) => [key, name])} onChange={swap} />
              {looksOf(area.job).length > 0 && <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-3 gap-2 max-h-[340px] overflow-y-auto relative">{looksOf(area.job).map(([key, name, usual]) => <Look key={key} job={area.job} look={key} colour={key === area.look ? area.colour : usual} name={name} on={key === area.look} onPick={() => edit({ look: key, colour: usual })} />)}</div>}
              {area.job === "sign" && <TextField label={["Words", "الكلمات"]} rows={2} maxLength={160} value={area.text} onChange={(v) => edit({ text: v }, "text")} />}
              {area.job === "own" && <FileButton accept="image/*,application/pdf" onFile={async (f) => { try { edit({ picture: await openPicture(f, photoToCanvas) }); } catch { setProblem(photoError); } }} className={primaryButton}><FaImage size={14} aria-hidden="true" /> {area.picture ? t(["Choose another picture", "اختر صورة أخرى"]) : t(["Choose the picture to put here", "اختر الصورة التي توضع هنا"])}</FileButton>}
              {!["own", "clear"].includes(area.job) && [["colour", area.job === "sign" ? ["Colour of the words", "لون الكلمات"] : ["Colour", "اللون"]], ...(area.job === "sign" ? [["second", ["Colour behind", "لون الخلفية"]]] : area.job === "curtain" ? [["second", ["Thin curtain", "الستارة الخفيفة"]]] : area.job === "door" ? [["second", ["Frame", "الإطار"]]] : [])].map(([key, label]) => (
                <div key={key}>
                  <p className="text-sm font-medium text-gray-700">{t(label)}</p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {key === "second" && <button type="button" onClick={() => edit({ second: "" })} className={`h-8 px-2.5 rounded-full border text-xs font-semibold ${area.second ? "border-gray-300" : "border-maroon text-maroon"}`}>{area.job === "door" ? t(["Same", "نفسه"]) : t(["None", "بدون"])}</button>}
                    {swatches.map((c) => <button key={c} type="button" aria-label={c} aria-pressed={area[key] === c} onClick={() => edit({ [key]: c })} className={`w-8 h-8 rounded-full border border-black/15 ${area[key] === c ? "ring-2 ring-offset-2 ring-maroon" : ""}`} style={{ background: c }} />)}
                    <input type="color" aria-label={t(["Any colour", "أي لون"])} value={/^#[0-9a-f]{6}$/i.test(area[key]) ? area[key] : "#ffffff"} onChange={(e) => edit({ [key]: e.target.value }, key)} className="w-10 h-8 rounded border border-gray-300 bg-white" />
                  </div>
                </div>
              ))}
              {way === "tile" && <Slider label={["Pattern size", "حجم النقش"]} min="0.3" max="4" step="0.05" value={area.size} onChange={(size) => edit({ size }, "size")} />}
              {way === "tile" && <Slider label={["Pattern angle", "زاوية النقش"]} min="0" max="90" step="5" value={area.turn} onChange={(turn) => edit({ turn }, "turn")} />}
              {!["clear", "colour"].includes(area.job) && way !== "glass" && <Slider label={["Light and shadow of the photo", "ضوء الصورة وظلها"]} min="0" max="1.2" step="0.05" value={area.light} onChange={(light) => edit({ light }, "light")} />}
              {area.job !== "clear" && <Slider label={["See through", "الشفافية"]} min="0" max="0.9" step="0.05" value={area.clear} onChange={(clear) => edit({ clear }, "clear")} />}
              {["thing", "picture"].includes(way) && <button type="button" aria-pressed={Boolean(area.flip)} onClick={() => edit({ flip: !area.flip })} className={plainButton}>{t(["Turn left to right", "اعكس يميناً ويساراً"])}</button>}
              <div className="rounded-md border border-gray-200 p-3 flex flex-col gap-3">
                <p className="text-sm font-semibold text-ink">{t(["Furniture or people in front of it", "أثاث أو أشخاص أمامه"])}</p>
                <Slider label={["Leave out by itself: more", "استثناء تلقائي: أكثر"]} min="0" max="1" step="0.02" value={area.front} onChange={(front) => edit({ front }, "front")} />
                <div className="flex flex-wrap gap-1.5">
                  <button type="button" aria-pressed={brush?.keep === true} onClick={() => setBrush(brush?.keep === true ? null : { keep: true, r: brush?.r || 0.025 })} className={chip(brush?.keep === true)}><FaBrush size={12} aria-hidden="true" className="inline me-1.5" />{t(["Brush: keep the photo", "فرشاة: أبقِ الصورة"])}</button>
                  <button type="button" aria-pressed={brush?.keep === false} onClick={() => setBrush(brush?.keep === false ? null : { keep: false, r: brush?.r || 0.025 })} className={chip(brush?.keep === false)}><FaBrush size={12} aria-hidden="true" className="inline me-1.5" />{t(["Brush: cover it", "فرشاة: غطِّها"])}</button>
                  {area.brush.length > 0 && <button type="button" onClick={() => edit({ brush: [] })} className={chip(false)}>{t(["Clear brush", "مسح الفرشاة"])}</button>}
                </div>
                {brush && <Slider label={["Brush size", "حجم الفرشاة"]} min="0.006" max="0.09" step="0.002" value={brush.r} onChange={(r) => setBrush({ ...brush, r })} />}
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => shift(true)} className={`${plainButton} !px-3 text-sm`}><FaArrowUp size={12} aria-hidden="true" /> {t(["To the front", "للأمام"])}</button>
                <button type="button" onClick={() => shift(false)} className={`${plainButton} !px-3 text-sm`}><FaArrowDown size={12} aria-hidden="true" /> {t(["To the back", "للخلف"])}</button>
              </div>
            </div>
          )}
          <div className="border-t border-gray-200 pt-4 flex flex-col gap-3">
            <TextField label={["Notes: place, sizes, when", "ملاحظات: المكان والمقاسات والموعد"]} rows={2} maxLength={400} value={notes} onChange={setNotes} />
            <SendOrder number={number} message={message} check={() => areas.length > 0} pictures={() => [{ canvas: finished(), name: `${number}-new` }, { canvas: finished(true), name: `${number}-before` }]} subject={t([`Redesign ${number}`, `إعادة تصميم ${number}`])} whatsappLabel={["Ask us to do this work", "اطلب منا تنفيذ العمل"]} emailLabel={["Ask by email", "اطلب بالبريد"]} />
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={async () => download(await toBlob(finished()), `${number}-new.png`)} className={plainButton}><FaDownload size={14} aria-hidden="true" /> {t(["Save picture", "حفظ الصورة"])}</button>
              <button type="button" onClick={async () => { const { imagesToPdf } = await import("./files"); download(await imagesToPdf([finished(true), finished()]), `${number}-before-after.pdf`); }} className={plainButton}><FaFilePdf size={14} aria-hidden="true" /> {t(["Before and after, PDF", "قبل وبعد، PDF"])}</button>
              <FileButton accept="image/*,application/pdf" onFile={(f) => open(f)}><FaImage size={14} aria-hidden="true" /> {t(["Another photo", "صورة أخرى"])}</FileButton>
            </div>
            <p className="text-sm text-gray-600">{t(["The picture shows the look, not exact measurements.", "الصورة تبين الشكل وليست مقاسات دقيقة."])}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PhotoRedesign;
