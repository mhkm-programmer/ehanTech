import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FaDownload, FaFileSignature, FaRedo, FaSave, FaTimes, FaUndo } from "react-icons/fa";
import { Slider } from "./controls";
import { pdfToCanvases } from "./files";
import { blur } from "./picture";
import { FileButton, SelectField, TextField, download, photoError, photoToCanvas, plainButton, primaryButton, remember, toBlob } from "./ui";
import { t } from "../i18n";

const [PW, PH] = [1200, 480];
const clamp = (n, min, max) => Math.min(Math.max(n, min), max);
const panel = "bg-limestone rounded-md p-4 sm:p-6 flex flex-col gap-4";
const inks = [["#1D2F6F", ["Blue", "أزرق"]], ["#111111", ["Black", "أسود"]], ["#8A1538", ["Maroon", "عنابي"]], ["#14532D", ["Green", "أخضر"]]];
const ways = [["draw", ["Draw", "ارسم"]], ["type", ["Type", "اكتب"]], ["photo", ["From a photo", "من صورة"]]];

// Handwriting letters, fetched from Google Fonts only when someone types a signature.
// The name typed is never part of the request.
const fontSets = [
  [/[\u0600-\u06FF]/, ["Aref Ruqaa", "Gulzar", "Lateef", "Rakkas", "Reem Kufi", "Amiri"]],
  [/[\u0900-\u097F]/, ["Kalam", "Amita", "Tillana"]],
  [/[\u0B80-\u0BFF]/, ["Kavivanar", "Meera Inimai"]],
  [/[\u0980-\u09FF]/, ["Galada", "Atma"]],
  [/[\u0E00-\u0E7F]/, ["Charm", "Mali", "Itim"]],
];
const latin = ["Dancing Script", "Great Vibes", "Sacramento", "Allura", "Alex Brush", "Parisienne", "Mr Dafoe", "Herr Von Muellerhoff", "Caveat", "Satisfy", "Pacifico", "Kristi"];
const fontsFor = (text) => fontSets.find(([re]) => re.test(text))?.[1] || latin;
const sheets = new Map(); // one style sheet for each set of letters
const styleSheet = (names) => {
  if (!sheets.has(names[0])) {
    const link = Object.assign(document.createElement("link"), { rel: "stylesheet", href: `https://fonts.googleapis.com/css2?${names.map((n) => `family=${n.replace(/ /g, "+")}`).join("&")}&display=swap` });
    sheets.set(names[0], new Promise((resolve, reject) => {
      link.onload = resolve;
      link.onerror = () => { link.remove(); sheets.delete(names[0]); reject(new Error("fonts")); };
    }));
    document.head.append(link);
  }
  return sheets.get(names[0]);
};
const loadFonts = async (names, text) => {
  await styleSheet(names);
  await Promise.all(names.map((n) => document.fonts.load(`160px "${n}"`, text)));
};

const blank = (w, h) => Object.assign(document.createElement("canvas"), { width: Math.max(1, Math.round(w)), height: Math.max(1, Math.round(h)) });

/** Cut to the ink with a little room; null when there is none. */
const trimmed = (canvas) => {
  const { width: w, height: h } = canvas;
  const { data } = canvas.getContext("2d").getImageData(0, 0, w, h);
  let [l, top, r, b] = [w, h, -1, -1];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (data[(y * w + x) * 4 + 3] > 24) [l, top, r, b] = [Math.min(l, x), Math.min(top, y), Math.max(r, x), Math.max(b, y)];
  if (r <= l || b < top) return null;
  const out = blank(r - l + 25, b - top + 25);
  out.getContext("2d").drawImage(canvas, 12 - l, 12 - top);
  return out;
};

const drawStrokes = (c, strokes, ink, wide) => {
  c.clearRect(0, 0, PW, PH);
  [c.strokeStyle, c.fillStyle, c.lineCap, c.lineJoin] = [ink, ink, "round", "round"];
  for (const points of strokes) {
    if (points.length === 1) { c.beginPath(); c.arc(...points[0], wide * 0.7, 0, 7); c.fill(); continue; }
    let w = wide;
    let from = points[0];
    for (let i = 1; i < points.length; i++) {
      const [p, q] = [points[i - 1], points[i]];
      // Quick strokes are thinner, as with a pen; curves run through the middles.
      w = w * 0.7 + clamp(wide * 1.5 - Math.hypot(q[0] - p[0], q[1] - p[1]) * 0.05, wide * 0.5, wide * 1.5) * 0.3;
      const mid = i === points.length - 1 ? q : [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      c.lineWidth = w;
      c.beginPath();
      c.moveTo(...from);
      c.quadraticCurveTo(...p, ...mid);
      c.stroke();
      from = mid;
    }
  }
};

/** The ink of a signature photographed on paper, without the paper and its shadows. */
const inkOf = (photo, strength, ink) => {
  const { width: w, height: h } = photo;
  const image = photo.getContext("2d").getImageData(0, 0, w, h);
  const { data } = image;
  const light = new Float32Array(w * h);
  for (let i = 0; i < light.length; i++) light[i] = data[i * 4] * 0.3 + data[i * 4 + 1] * 0.59 + data[i * 4 + 2] * 0.11;
  const paper = blur(light, w, h, Math.round(Math.max(w, h) / 14));
  const colour = ink && [1, 3, 5].map((n) => parseInt(ink.slice(n, n + 2), 16));
  const least = 60 - strength * 50;
  for (let i = 0; i < light.length; i++) {
    data[i * 4 + 3] = clamp((paper[i] - light[i] - least) / 30, 0, 1) * 255;
    if (colour) for (let n = 0; n < 3; n++) data[i * 4 + n] = colour[n];
  }
  const out = blank(w, h);
  out.getContext("2d").putImageData(image, 0, 0);
  return out;
};

const Show = ({ canvas, className = "" }) => {
  const src = useMemo(() => canvas.toDataURL(), [canvas]);
  return <img src={src} alt={t(["Signature", "التوقيع"])} draggable="false" className={className} />;
};

/* ── Put it on a document ─────────────────────────────── */

const OnDocument = ({ signature }) => {
  const [doc, setDoc] = useState(null); // { file, pages, pdf }
  const [page, setPage] = useState(0);
  const [spots, setSpots] = useState([]); // { id, page, x, y, w }: middle and width, in shares of the page
  const [busy, setBusy] = useState("");
  const [bad, setBad] = useState(false);
  const [over, setOver] = useState(false);
  const box = useRef(null);
  const drag = useRef(null);

  const open = async (file) => {
    if (!file) return;
    setBusy("open");
    setBad(false);
    try {
      const pdf = file.type === "application/pdf" || /\.pdf$/i.test(file.name);
      const pages = pdf ? await pdfToCanvases(file, { scale: 1.5 }) : [await photoToCanvas(file, 2400)];
      setDoc({ file, pages, pdf });
      setPage(0);
      setSpots([{ id: 1, page: 0, x: 0.7, y: 0.85, w: 0.28 }]);
    } catch {
      setBad(true);
    }
    setBusy("");
  };
  const sheet = doc?.pages[page];
  const src = useMemo(() => sheet?.toDataURL("image/jpeg", 0.85), [sheet]);
  const ratio = signature.height / signature.width;
  const move = (e) => {
    const d = drag.current;
    if (!d) return;
    const r = box.current.getBoundingClientRect();
    const [x, y] = [clamp((e.clientX - r.left) / r.width, 0, 1), clamp((e.clientY - r.top) / r.height, 0, 1)];
    setSpots((list) => list.map((s) => (s.id !== d.id ? s : d.size ? { ...s, w: clamp(Math.abs(x - s.x) * 2, 0.05, 1) } : { ...s, x: clamp(x - d.dx, 0, 1), y: clamp(y - d.dy, 0, 1) })));
  };
  const take = (e, s, size) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    const r = box.current.getBoundingClientRect();
    drag.current = { id: s.id, size, dx: (e.clientX - r.left) / r.width - s.x, dy: (e.clientY - r.top) / r.height - s.y };
  };
  const stop = () => { drag.current = null; };
  const stamped = (i) => {
    const from = doc.pages[i];
    const out = blank(from.width, from.height);
    const c = out.getContext("2d");
    c.drawImage(from, 0, 0);
    for (const s of spots.filter((q) => q.page === i)) {
      const w = s.w * out.width;
      c.drawImage(signature, s.x * out.width - w / 2, s.y * out.height - (w * ratio) / 2, w, w * ratio);
    }
    return out;
  };
  const save = async () => {
    setBusy("save");
    try {
      const name = `signed-${doc.file.name.replace(/\.[^.]+$/, "")}`;
      if (!doc.pdf) download(await toBlob(stamped(0), "image/jpeg", 0.94), `${name}.jpg`);
      else {
        // The signature is added to the file itself, so its text stays sharp.
        const { PDFDocument, degrees } = await import("pdf-lib");
        const pdf = await PDFDocument.load(await doc.file.arrayBuffer());
        const png = await pdf.embedPng(await (await toBlob(signature)).arrayBuffer());
        for (const s of spots) {
          const p = pdf.getPage(s.page);
          const { x, y, width, height } = p.getCropBox();
          const turn = ((p.getRotation().angle % 360) + 360) % 360;
          const [W, H] = turn % 180 ? [height, width] : [width, height];
          const w = s.w * W;
          const h = w * ratio;
          // The lower left corner as it is seen, then where that is on a turned page.
          const [u, v] = [s.x * W - w / 2, H - s.y * H - h / 2];
          const [px, py] = { 0: [u, v], 90: [width - v, u], 180: [width - u, height - v], 270: [v, height - u] }[turn];
          p.drawImage(png, { x: x + px, y: y + py, width: w, height: h, rotate: degrees(turn) });
        }
        download(new Blob([await pdf.save()], { type: "application/pdf" }), `${name}.pdf`);
      }
    } catch {
      setBad(true);
    }
    setBusy("");
  };

  return (
    <section className={panel}>
      <h3 className="font-bold text-ink flex items-center gap-2"><FaFileSignature className="text-maroon" aria-hidden="true" /> {t(["Put it on a document", "ضعه على مستند"])}</h3>
      <div onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); open(e.dataTransfer.files[0]); }} className={`rounded-md border-2 border-dashed p-4 text-center ${over ? "border-maroon bg-maroon/5" : "border-gray-300 bg-white"}`}>
        <p className="mb-3 text-sm text-gray-600">{t(["Drop a PDF or a picture here. It stays on your device.", "أفلت ملف PDF أو صورة هنا. يبقى الملف على جهازك."])}</p>
        <FileButton accept="application/pdf,image/*" onFile={open}>{busy === "open" ? t(["Opening…", "جارٍ الفتح…"]) : t(["Choose a document", "اختر مستنداً"])}</FileButton>
      </div>
      {bad && <p role="alert" className="text-red-700">{t(["This file could not be opened. A locked PDF must be unlocked first.", "تعذر فتح الملف. يجب إلغاء قفل ملف PDF المحمي أولاً."])}</p>}
      {sheet && (
        <>
          {doc.pages.length > 1 && <SelectField label={["Page", "الصفحة"]} value={String(page)} options={doc.pages.map((_, i) => [String(i), [`${i + 1}`, `${i + 1}`]])} onChange={(v) => setPage(Number(v))} />}
          <div ref={box} dir="ltr" onPointerMove={move} onPointerUp={stop} onPointerCancel={stop} className="relative overflow-hidden mx-auto w-full shadow ring-1 ring-black/10 select-none" style={{ maxWidth: 640 }}>
            <img src={src} alt={t(["Your document", "مستندك"])} draggable="false" className="block w-full h-auto" />
            {spots.filter((s) => s.page === page).map((s) => (
              <div key={s.id} onPointerDown={(e) => take(e, s)} className="absolute -translate-x-1/2 -translate-y-1/2 touch-none cursor-move outline-dashed outline-1 outline-maroon" style={{ left: `${s.x * 100}%`, top: `${s.y * 100}%`, width: `${s.w * 100}%` }}>
                <Show canvas={signature} className="block w-full h-auto pointer-events-none" />
                <button type="button" aria-label={t(["Remove", "إزالة"])} onPointerDown={(e) => e.stopPropagation()} onClick={() => setSpots((list) => list.filter((q) => q.id !== s.id))} className="absolute -top-4 -right-4 w-8 h-8 rounded-full bg-white shadow ring-1 ring-black/10 flex items-center justify-center text-gray-700"><FaTimes size={11} /></button>
                <span onPointerDown={(e) => take(e, s, true)} aria-hidden="true" className="absolute -bottom-3 -right-3 w-7 h-7 rounded-full bg-white border-[3px] border-maroon touch-none cursor-nwse-resize" />
              </div>
            ))}
          </div>
          <p className="text-sm text-gray-600">{t(["Drag the signature into place. The round corner changes its size.", "اسحب التوقيع إلى مكانه. الزاوية الدائرية تغيّر حجمه."])}</p>
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={() => setSpots((list) => [...list, { id: Math.max(0, ...list.map((s) => s.id)) + 1, page, x: 0.5, y: 0.5, w: 0.28 }])} className={plainButton}>{t(["Sign this page", "وقّع هذه الصفحة"])}</button>
            <button type="button" disabled={!spots.length || Boolean(busy)} onClick={save} className={primaryButton}><FaDownload size={14} aria-hidden="true" /> {t(["Save the signed document", "احفظ المستند الموقّع"])}</button>
          </div>
        </>
      )}
    </section>
  );
};

/* ── The signature ────────────────────────────────────── */

/** Draw, type or photograph a signature. `SaveBox` is the picture tools' own saving part. */
const SignatureMaker = ({ tool, SaveBox }) => {
  const [way, setWay] = useState("draw");
  const [ink, setInk] = useState(inks[0][0]);
  const [wide, setWide] = useState(5);
  const [paper, setPaper] = useState("clear");
  const [size, setSize] = useState("free");
  const [strokes, setStrokes] = useState([]);
  const [name, setName] = useState("");
  const [font, setFont] = useState(latin[0]);
  const [slant, setSlant] = useState(0);
  const [line, setLine] = useState("none");
  const [fonts, setFonts] = useState("idle"); // idle, failed, or the words whose letters are here
  const [photo, setPhoto] = useState(null);
  const [strength, setStrength] = useState(0.6);
  const [keepColour, setKeepColour] = useState("ink");
  const [bad, setBad] = useState(false);
  const [over, setOver] = useState(false);
  const [drawer, setDrawer] = useState(() => remember.get("signatures", []));
  const [taken, setTaken] = useState(null); // one from the drawer, as a canvas
  const pad = useRef(null);
  const now = useRef(null);

  useEffect(() => { if (way === "draw" && pad.current) drawStrokes(pad.current.getContext("2d"), strokes, ink, wide); }, [strokes, ink, wide, way]);

  const written = name.trim() || t(["Your Name", "اسمك هنا"]);
  const choices = fontsFor(written);
  const shownFont = choices.includes(font) ? font : choices[0];
  useEffect(() => {
    if (way !== "type") return undefined;
    let old = false;
    const job = setTimeout(() => {
      loadFonts(fontsFor(written), written).then(() => { if (!old) setFonts(written); }, () => { if (!old) setFonts("failed"); });
    }, 200);
    return () => { old = true; clearTimeout(job); };
  }, [way, written]);

  const at = (e) => {
    const r = pad.current.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * PW, ((e.clientY - r.top) / r.height) * PH];
  };
  const down = (e) => { e.currentTarget.setPointerCapture(e.pointerId); setTaken(null); now.current = [at(e)]; };
  const move = (e) => {
    if (!now.current) return;
    const seen = e.nativeEvent.getCoalescedEvents?.() || [];
    now.current.push(...(seen.length ? seen : [e]).map(at));
    drawStrokes(pad.current.getContext("2d"), [...strokes, now.current], ink, wide);
  };
  const up = () => { if (now.current) { const done = now.current; setStrokes((list) => [...list, done]); } now.current = null; };

  const openPhoto = useCallback(async (file) => {
    if (!file) return;
    try { setPhoto(await photoToCanvas(file, 1400)); setBad(false); setTaken(null); setWay("photo"); } catch { setBad(true); }
  }, []);

  const signature = useMemo(() => {
    if (taken) return taken;
    if (way === "draw") {
      if (!strokes.length) return null;
      const canvas = blank(PW, PH);
      drawStrokes(canvas.getContext("2d"), strokes, ink, wide);
      return trimmed(canvas);
    }
    if (way === "type") {
      if (!name.trim() || (fonts !== written && fonts !== "failed")) return null;
      const probe = blank(1, 1).getContext("2d");
      const face = `160px "${shownFont}", "Segoe Script", cursive`;
      probe.font = face;
      const long = probe.measureText(name).width;
      const canvas = blank(long + 460, 520);
      const c = canvas.getContext("2d");
      [c.font, c.fillStyle, c.strokeStyle, c.textBaseline, c.lineCap, c.lineWidth] = [face, ink, ink, "middle", "round", 5];
      c.direction = /[\u0600-\u06FF]/.test(name) ? "rtl" : "ltr";
      c.textAlign = "center";
      c.setTransform(1, 0, -slant, 1, canvas.width / 2 + slant * 240, 0);
      c.fillText(name, 0, 230);
      const half = long / 2;
      if (line === "line") { c.beginPath(); c.moveTo(-half, 330); c.lineTo(half, 330); c.stroke(); }
      if (line === "swirl") { c.beginPath(); c.moveTo(-half, 345); c.bezierCurveTo(-half * 0.3, 290, half * 0.5, 330, half + 60, 300); c.bezierCurveTo(half + 110, 285, half + 40, 350, -half * 0.2, 372); c.stroke(); }
      return trimmed(canvas);
    }
    return photo ? trimmed(inkOf(photo, strength, keepColour === "ink" ? ink : null)) : null;
  }, [taken, way, strokes, ink, wide, name, written, fonts, shownFont, slant, line, photo, strength, keepColour]);

  const made = useMemo(() => {
    if (!signature) return null;
    const { width: w, height: h } = signature;
    const [W, H] = { free: [w, h], "6x2": [709, 236], "5x2": [591, 236], "4x1": [472, 177] }[size];
    const out = blank(W, H);
    const c = out.getContext("2d");
    if (paper === "white") { c.fillStyle = "#FFFFFF"; c.fillRect(0, 0, W, H); }
    const k = Math.min(W / w, H / h);
    c.imageSmoothingQuality = "high";
    c.drawImage(signature, (W - w * k) / 2, (H - h * k) / 2, w * k, h * k);
    return [out];
  }, [signature, paper, size]);
  const answers = useMemo(() => ({ dpi: size === "free" ? "" : "300" }), [size]);

  const store = (list) => { setDrawer(list); remember.set("signatures", list); };
  const keep = () => {
    const k = Math.min(1, 700 / signature.width);
    const small = blank(signature.width * k, signature.height * k);
    small.getContext("2d").drawImage(signature, 0, 0, small.width, small.height);
    const picture = small.toDataURL();
    store([picture, ...drawer.filter((p) => p !== picture)].slice(0, 8));
  };
  const use = async (picture) => {
    const image = new Image();
    image.src = picture;
    await image.decode();
    const canvas = blank(image.width, image.height);
    canvas.getContext("2d").drawImage(image, 0, 0);
    setTaken(canvas);
  };

  return (
    <div className="flex flex-col gap-6" onDragOver={(e) => e.preventDefault()}>
      <div className="grid lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] gap-6 items-start">
        <div className="flex flex-col gap-4 min-w-0">
          <div role="group" aria-label={t(["How to sign", "طريقة التوقيع"])} className="grid grid-cols-3 gap-2">
            {ways.map(([k, label]) => <button key={k} type="button" aria-pressed={way === k} onClick={() => { setWay(k); setTaken(null); }} className={`${plainButton} !px-2 ${way === k ? "!bg-maroon !border-maroon !text-white" : ""}`}>{t(label)}</button>)}
          </div>
          {way === "draw" && (
            <>
              <div className="relative">
                <canvas ref={pad} width={PW} height={PH} aria-label={t(["Sign here", "وقّع هنا"])} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} className="w-full h-auto rounded-md border-2 border-dashed border-gray-300 bg-white touch-none cursor-crosshair" />
                <span aria-hidden="true" className="absolute inset-x-[8%] bottom-[24%] border-b border-gray-300 pointer-events-none" />
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" disabled={!strokes.length} onClick={() => setStrokes(strokes.slice(0, -1))} className={plainButton}><FaUndo size={13} aria-hidden="true" /> {t(["Undo", "تراجع"])}</button>
                <button type="button" disabled={!strokes.length} onClick={() => setStrokes([])} className={plainButton}><FaRedo size={13} aria-hidden="true" /> {t(["Sign again", "وقّع من جديد"])}</button>
              </div>
            </>
          )}
          {way === "type" && (
            <>
              <TextField label={["Your name, in any language", "اسمك بأي لغة"]} value={name} maxLength={40} onChange={(v) => { setName(v); setTaken(null); }} />
              {fonts === "failed" && <p role="alert" className="text-sm text-red-700">{t(["The handwriting letters could not be loaded. Check your internet connection.", "تعذر تحميل الخطوط. تحقق من اتصال الإنترنت."])}</p>}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {choices.map((f) => (
                  <button key={f} type="button" aria-pressed={shownFont === f} aria-label={f} onClick={() => { setFont(f); setTaken(null); }} className={`min-h-[72px] px-2 rounded-md border bg-white overflow-hidden whitespace-nowrap text-2xl ${shownFont === f ? "border-maroon ring-2 ring-maroon" : "border-gray-200 hover:border-maroon"}`} style={{ fontFamily: `"${f}", cursive`, color: ink }}>{written}</button>
                ))}
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <Slider label={["Slant", "الميل"]} min={-0.4} max={0.4} step={0.02} value={slant} onChange={setSlant} />
                <SelectField label={["Line below", "خط أسفل الاسم"]} value={line} options={[["none", ["None", "بدون"]], ["line", ["Straight", "مستقيم"]], ["swirl", ["Curved", "منحني"]]]} onChange={setLine} />
              </div>
            </>
          )}
          {way === "photo" && (
            <>
              <div onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); openPhoto(e.dataTransfer.files[0]); }} className={`rounded-md border-2 border-dashed p-6 text-center ${over ? "border-maroon bg-maroon/5" : "border-gray-300 bg-white"}`}>
                <p className="mb-3 text-gray-600">{t(["Sign on white paper, then drop a photo of it here. The paper is taken away.", "وقّع على ورقة بيضاء ثم أفلت صورتها هنا. تُزال الورقة تلقائياً."])}</p>
                <div className="flex flex-wrap justify-center gap-2">
                  <FileButton onFile={openPhoto}>{t(["Choose a photo", "اختر صورة"])}</FileButton>
                  <FileButton capture="environment" onFile={openPhoto} className={`${plainButton} sm:hidden`}>{t(["Take a photo", "التقط صورة"])}</FileButton>
                </div>
              </div>
              {bad && <p role="alert" className="text-red-700">{t(photoError)}</p>}
              {photo && (
                <div className="grid sm:grid-cols-2 gap-4">
                  <Slider label={["Pick up fainter lines", "إظهار الخطوط الخفيفة"]} min={0} max={1} step={0.05} value={strength} onChange={setStrength} />
                  <SelectField label={["Colour", "اللون"]} value={keepColour} options={[["ink", ["The ink chosen here", "لون الحبر المختار"]], ["own", ["As in the photo", "كما في الصورة"]]]} onChange={setKeepColour} />
                </div>
              )}
            </>
          )}
          {signature && (way !== "draw" || taken) && (
            <div className="rounded-md border border-gray-200 p-4 flex justify-center bg-[length:20px_20px] bg-[linear-gradient(45deg,#f1f1f1_25%,transparent_25%,transparent_75%,#f1f1f1_75%),linear-gradient(45deg,#f1f1f1_25%,transparent_25%,transparent_75%,#f1f1f1_75%)] bg-[position:0_0,10px_10px]"><Show canvas={signature} className="max-w-full max-h-40" /></div>
          )}
        </div>

        <div className="flex flex-col gap-4 min-w-0">
          <div className={panel}>
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label={t(["Ink", "لون الحبر"])}>
              <span className="text-sm font-medium text-gray-700 me-auto">{t(["Ink", "لون الحبر"])}</span>
              {inks.map(([v, label]) => <button key={v} type="button" aria-label={t(label)} aria-pressed={ink === v} onClick={() => setInk(v)} className={`w-9 h-9 rounded-full ${ink === v ? "ring-2 ring-offset-2 ring-maroon" : ""}`} style={{ backgroundColor: v }} />)}
              <input type="color" aria-label={t(["Any colour", "أي لون"])} value={ink} onChange={(e) => setInk(e.target.value)} className="w-11 h-10 p-1 rounded-md border border-gray-300 bg-white cursor-pointer" />
            </div>
            {way === "draw" && <Slider label={["Pen", "سماكة القلم"]} min={2} max={14} step={1} value={wide} onChange={setWide} />}
            <SelectField label={["Background", "الخلفية"]} value={paper} options={[["clear", ["See-through", "شفافة"]], ["white", ["White", "بيضاء"]]]} onChange={setPaper} />
            <SelectField label={["Size", "المقاس"]} value={size} options={[["free", ["Just the signature", "التوقيع فقط"]], ["6x2", ["6 × 2 cm, 300 DPI", "6 × 2 سم، دقة 300"]], ["5x2", ["5 × 2 cm, 300 DPI", "5 × 2 سم، دقة 300"]], ["4x1", ["4 × 1.5 cm, 300 DPI", "4 × 1.5 سم، دقة 300"]]]} onChange={setSize} />
            {signature && !taken && <button type="button" onClick={keep} className={plainButton}><FaSave size={13} aria-hidden="true" /> {t(["Keep in my drawer", "احفظه في درجي"])}</button>}
          </div>
          {drawer.length > 0 && (
            <div className={panel}>
              <h3 className="font-bold text-ink">{t(["My signature drawer", "درج توقيعاتي"])}</h3>
              <ul className="grid grid-cols-2 gap-2">
                {drawer.map((p, i) => (
                  <li key={p.slice(-40) + i} className="relative">
                    <button type="button" aria-label={t([`Use signature ${i + 1}`, `استخدم التوقيع ${i + 1}`])} onClick={() => use(p)} className="w-full h-20 p-2 rounded-md border border-gray-200 bg-white hover:border-maroon"><img src={p} alt="" className="w-full h-full object-contain" /></button>
                    <button type="button" aria-label={t([`Delete signature ${i + 1}`, `حذف التوقيع ${i + 1}`])} onClick={() => store(drawer.filter((_, n) => n !== i))} className="absolute top-0 end-0 w-8 h-8 flex items-center justify-center text-gray-500 hover:text-maroon"><FaTimes size={11} /></button>
                  </li>
                ))}
              </ul>
              <p className="text-sm text-gray-600">{t(["Kept in this browser only. Delete them on a shared computer.", "محفوظة في هذا المتصفح فقط. احذفها إن كان الجهاز مشتركاً."])}</p>
            </div>
          )}
          {made && <SaveBox key={paper} canvases={made} names={["signature"]} tool={{ ...tool, png: paper === "clear" }} answers={answers} />}
        </div>
      </div>
      {signature && <OnDocument signature={signature} />}
    </div>
  );
};

export default SignatureMaker;
