import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react";
import { FaAlignCenter, FaAlignLeft, FaAlignRight, FaArrowDown, FaArrowUp, FaBold, FaCheck, FaCircle, FaClone, FaDownload, FaEraser, FaFileMedical, FaFileUpload, FaFont, FaHighlighter, FaImage, FaItalic, FaLongArrowAltRight, FaMinus, FaMousePointer, FaPen, FaPlus, FaRedo, FaRegSquare, FaSignature, FaSlash, FaSyncAlt, FaTextHeight, FaTimes, FaTrash, FaUnderline, FaUndo } from "react-icons/fa";
import { closeAll, coloursAt, cssFont, drawPage, emptyPage, fitText, fonts, isRtl, newId, openPdf, paintItem, savePdf, sizeFor, textItem, turnPage, wordsOf } from "./pdfEdit";
import { typingLanguages } from "./keyboards";
import { baseName, imagesToPdf } from "./files";
import { FileButton, SelectField, ShareButton, WhatsappButton, download, photoToCanvas, plainButton, primaryButton, remember } from "./ui";
import { Tick } from "./controls";
import { small } from "./modelWords";
import { canRead } from "./ocr";
import PdfWords from "./PdfWords";
import { isArabic, t } from "../i18n";

const tools = [
  ["pick", ["Choose", "تحديد"], FaMousePointer, ["Tap something you added to move, size or change it.", "اضغط على ما أضفته لتحريكه أو تغيير حجمه أو تعديله."]],
  ["edit", ["Edit text", "تعديل النص"], FaTextHeight, ["Tap any line to change its words. Tap something you added to move it.", "اضغط على أي سطر لتغيير كلماته، أو على ما أضفته لتحريكه."]],
  ["text", ["Add text", "إضافة نص"], FaFont, ["Tap where the words should start, in any language.", "اضغط حيث تريد بدء الكتابة بأي لغة."]],
  ["cover", ["Erase", "مسح"], FaEraser, ["Drag over what should disappear.", "اسحب فوق ما تريد إخفاءه."]],
  ["mark", ["Highlight", "تظليل"], FaHighlighter, ["Drag over the words.", "اسحب فوق الكلمات."]],
  ["pen", ["Draw", "رسم"], FaPen, ["Draw with your finger or the mouse.", "ارسم بإصبعك أو بالفأرة."]],
  ["tick", ["Tick", "علامة صح"], FaCheck, ["Tap where the tick goes.", "اضغط حيث تريد علامة الصح."]],
  ["cross", ["Cross", "علامة خطأ"], FaTimes, ["Tap where the cross goes.", "اضغط حيث تريد علامة الخطأ."]],
  ["box", ["Box", "مربع"], FaRegSquare, ["Drag to draw a box.", "اسحب لرسم مربع."]],
  ["circle", ["Circle", "دائرة"], FaCircle, ["Drag to draw a circle.", "اسحب لرسم دائرة."]],
  ["line", ["Line", "خط"], FaSlash, ["Drag from one end to the other.", "اسحب من طرف إلى آخر."]],
  ["arrow", ["Arrow", "سهم"], FaLongArrowAltRight, ["Drag from the tail to the point.", "اسحب من بداية السهم إلى رأسه."]],
];
const inks = ["#1F1D24", "#8A1538", "#1D4ED8", "#15803D", "#DC2626", "#F59E0B", "#FFFFFF"];
const marks = ["#FFE600", "#7CF29A", "#7FD4FF", "#FFA8D6"];
const chip = (on) => `min-h-[44px] inline-flex items-center gap-2 px-3 rounded-md border text-sm font-semibold ${on ? "bg-maroon border-maroon text-white" : "bg-white border-gray-300 text-gray-800 hover:border-maroon hover:text-maroon"}`;
const square = (on) => `w-11 h-11 grid place-items-center rounded-md border ${on ? "bg-maroon border-maroon text-white" : "bg-white border-gray-300 text-gray-800 hover:border-maroon"}`;

const reducer = (state, action) => {
  const { past, now, future } = state;
  if (action.type === "undo") return past.length ? { past: past.slice(0, -1), now: past.at(-1), future: [now, ...future] } : state;
  if (action.type === "redo") return future.length ? { past: [...past, now], now: future[0], future: future.slice(1) } : state;
  if (action.type === "reset") return { past: [], now: action.now, future: [] };
  const next = action.edit(now);
  if (next === now) return state;
  if (action.key && action.key === state.key) return { ...state, now: next, future: [] };
  return { past: [...past.slice(-99), now], now: next, future: [], key: action.key };
};

/** What a text says and looks like, to see whether it was changed. */
const lookOf = (i) => JSON.stringify([i.text, i.font, i.size, i.colour, i.bold, i.italic, i.underline, i.align]);

/** A small picture of a page, drawn when it comes into view. */
const Thumb = ({ page, items, on, number, onPick }) => {
  const canvas = useRef(null);
  const [near, setNear] = useState(false);
  const scale = 110 / Math.max(page.w, page.h);
  useEffect(() => {
    const watcher = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); watcher.disconnect(); } }, { rootMargin: "300px" });
    watcher.observe(canvas.current);
    return () => watcher.disconnect();
  }, []);
  useEffect(() => {
    if (!near) return undefined;
    const job = drawPage(page, canvas.current, scale * 1.6);
    job.done.then(() => { const c = canvas.current?.getContext("2d"); if (c) for (const i of items) paintItem(c, i, scale * 1.6); }, () => {});
    return job.stop;
  }, [near, page, items, scale]);
  return (
    <button type="button" aria-current={on ? "page" : undefined} aria-label={t([`Page ${number}`, `الصفحة ${number}`])} onClick={onPick} className={`shrink-0 p-1 rounded ${on ? "ring-2 ring-maroon bg-maroon/10" : "hover:bg-gray-100"}`}>
      <canvas ref={canvas} style={{ width: page.w * scale, height: page.h * scale }} className="block mx-auto bg-white border border-gray-300" />
      <span className="block mt-1 text-xs text-center text-gray-700">{number}</span>
    </button>
  );
};

/** Signing with a finger or the mouse. */
const SignBox = ({ onDone, onClose }) => {
  const canvas = useRef(null);
  const last = useRef(null);
  const [any, setAny] = useState(false);
  const [ink, setInk] = useState("#1D2B6B");
  useEffect(() => { canvas.current.scrollIntoView({ block: "center" }); }, []);
  const at = (e) => { const b = canvas.current.getBoundingClientRect(); return [((e.clientX - b.left) / b.width) * 900, ((e.clientY - b.top) / b.height) * 340]; };
  const move = (e) => {
    if (!last.current) return;
    const c = canvas.current.getContext("2d");
    const p = at(e);
    Object.assign(c, { strokeStyle: ink, lineWidth: 7, lineCap: "round", lineJoin: "round" });
    c.beginPath(); c.moveTo(...last.current); c.lineTo(...p); c.stroke();
    last.current = p;
    setAny(true);
  };
  const done = () => {
    // Only the part with ink is kept.
    const { data } = canvas.current.getContext("2d").getImageData(0, 0, 900, 340);
    let [x0, y0, x1, y1] = [900, 340, 0, 0];
    for (let y = 0; y < 340; y += 1) for (let x = 0; x < 900; x += 1) if (data[(y * 900 + x) * 4 + 3]) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    const cut = Object.assign(document.createElement("canvas"), { width: x1 - x0 + 9, height: y1 - y0 + 9 });
    cut.getContext("2d").drawImage(canvas.current, -x0 + 4, -y0 + 4);
    onDone(cut);
  };
  return (
    <div className="p-4 rounded-md border border-gray-300 bg-white flex flex-col gap-3">
      <p className="font-semibold text-ink">{t(["Sign in the box", "وقّع داخل المربع"])}</p>
      <canvas ref={canvas} width="900" height="340" onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); last.current = at(e); move(e); }} onPointerMove={move} onPointerUp={() => { last.current = null; }} className="w-full max-w-xl aspect-[900/340] rounded border border-dashed border-gray-400 bg-white touch-none cursor-crosshair" />
      <div className="flex flex-wrap gap-2 items-center">
        {["#1D2B6B", "#1F1D24", "#1D4ED8"].map((c) => <button key={c} type="button" aria-label={c} aria-pressed={ink === c} onClick={() => setInk(c)} className={`w-9 h-9 rounded-full border-4 ${ink === c ? "border-maroon" : "border-white ring-1 ring-gray-300"}`} style={{ backgroundColor: c }} />)}
        <button type="button" disabled={!any} onClick={done} className={primaryButton}>{t(["Put it on the page", "ضعه على الصفحة"])}</button>
        <button type="button" onClick={() => { canvas.current.getContext("2d").clearRect(0, 0, 900, 340); setAny(false); }} className={small}>{t(["Clear", "مسح"])}</button>
        <button type="button" onClick={onClose} className={small}>{t(["Cancel", "إلغاء"])}</button>
      </div>
    </div>
  );
};

/** Opens PDFs, changes their words in any language, signs, marks and rearranges them. Nothing is uploaded. */
const PdfEditor = () => {
  const [history, dispatch] = useReducer(reducer, { past: [], now: { pages: [], items: [] }, future: [] });
  const { pages, items } = history.now;
  const [name, setName] = useState("document");
  const [current, setCurrent] = useState(0);
  const [tool, setTool] = useState("edit");
  const [reading, setReading] = useState(null); // how far a scan has been read, from 0 to 1
  const [scan, setScan] = useState(false); // the words of this page were read from a picture
  const [readAs, setReadAs] = useState(() => remember.get("pdf-reads", "both"));
  const [selected, setSelected] = useState(null);
  const [typing, setTyping] = useState(null); // the text item whose words are being typed
  const [style, setStyle] = useState({ font: "arial", size: 14, colour: "#1F1D24", width: 2, mark: "#FFE600" });
  const [zoom, setZoom] = useState(1);
  const [wide, setWide] = useState(700);
  const [problem, setProblem] = useState(null);
  const [busy, setBusy] = useState(null);
  const [locked, setLocked] = useState(null); // a file that needs a password: { file, word, wrong, add }
  const [lines, setLines] = useState([]);
  const [signing, setSigning] = useState(false);
  const [safe, setSafe] = useState(true);
  const [made, setMade] = useState(null); // { blob, name }
  const [over, setOver] = useState(false);
  const [language, setLanguage] = useState(() => remember.get("typing", isArabic ? "ar" : "en"));
  const area = useRef(null);
  const canvas = useRef(null);
  const layer = useRef(null);
  const words = useRef(null);
  const drag = useRef(null);
  const drags = useRef(0);

  const index = Math.min(current, pages.length - 1);
  const page = pages[index];
  const scale = page ? Math.min((wide - 4) / page.w, 1.6) * zoom : 1;
  const mine = useMemo(() => (page ? items.filter((i) => i.page === page.id) : []), [items, page]);
  const item = mine.find((i) => i.id === selected);
  const covered = items.some((i) => i.type === "cover");
  const letters = typingLanguages.find(([c]) => c === language)?.[3];

  const edit = useCallback((change, key) => { setMade(null); dispatch({ edit: change, key }); }, []);
  const setItem = (id, values, key) => edit((d) => ({ ...d, items: d.items.map((i) => { if (i.id !== id) return i; const next = { ...i, ...(typeof values === "function" ? values(i) : values) }; return next.type === "text" ? fitText(next) : next; }) }), key && `${id} ${key}`);
  const add = (made_, extra = []) => { edit((d) => ({ ...d, items: [...d.items, ...extra, made_] })); setSelected(made_.id); };
  const drop = (id) => { edit((d) => ({ ...d, items: d.items.filter((i) => i.id !== id) })); setSelected(null); setTyping(null); };

  useEffect(() => () => closeAll(), []);
  useEffect(() => {
    if (!area.current) return undefined;
    const watcher = new ResizeObserver(([e]) => setWide(e.contentRect.width));
    watcher.observe(area.current);
    return () => watcher.disconnect();
  }, [pages.length > 0]); // eslint-disable-line react-hooks/exhaustive-deps

  /* Drawing the page, and what was added on a layer over it */
  const sharp = Math.min(scale * Math.min(window.devicePixelRatio || 1, 2), 3.2);
  useEffect(() => {
    if (!page) return undefined;
    const job = drawPage(page, canvas.current, sharp);
    job.done.catch(() => setProblem(["This page could not be drawn.", "تعذر عرض هذه الصفحة."]));
    return job.stop;
  }, [page, sharp]);
  useEffect(() => {
    if (!page || !layer.current) return;
    const c = layer.current;
    [c.width, c.height] = [Math.round(page.w * sharp), Math.round(page.h * sharp)];
    const g = c.getContext("2d");
    for (const i of mine) if (i.id !== typing) paintItem(g, i, sharp);
  }, [page, mine, typing, sharp]);
  useEffect(() => {
    setLines([]);
    setReading(null);
    if (!page) return undefined;
    // The words are found as soon as a page opens; a scan is read from its picture.
    let live = true;
    wordsOf(page, readAs, (n) => { if (live) setReading(n); }).then((found) => {
      if (!live) return;
      setLines(found.lines);
      setScan(found.scan);
      setReading(null);
      if (found.scan && !found.lines.length) setProblem(["No words were found in this picture. Choose its language beside the page, or use Add text.", "لم يُعثر على كلمات في هذه الصورة. اختر لغتها بجانب الصفحة أو استخدم إضافة نص."]);
    }, () => { if (live) { setReading(null); setProblem(["The words of this page could not be read. Check your connection, or use Erase and Add text.", "تعذرت قراءة كلمات هذه الصفحة. تحقق من الاتصال أو استخدم المسح ثم إضافة نص."]); } });
    return () => { live = false; };
  }, [page, readAs]);
  // A line that was changed or covered is not offered again.
  const covers = useMemo(() => mine.filter((i) => i.type === "cover"), [mine]);
  const openLines = useMemo(() => lines.filter((l) => { const [x, y] = [l.x + l.w / 2, l.y + l.h / 2]; return !covers.some((c) => x > c.x && x < c.x + c.w && y > c.y && y < c.y + c.h); }), [lines, covers]);
  useEffect(() => { if (typing) words.current?.focus(); }, [typing]);

  /* Files */
  const open = async (files, more = false, password) => {
    setProblem(null);
    setBusy(t(["Opening…", "جارٍ الفتح…"]));
    try {
      const fresh = [];
      for (const file of files) {
        const isPicture = file.type.startsWith("image/");
        const pdf = isPicture ? new File([await imagesToPdf([await photoToCanvas(file, 2400)])], "picture.pdf") : file;
        try { fresh.push(...await openPdf(pdf, password)); } catch (e) {
          if (e?.name === "PasswordException") { setLocked({ file, word: "", wrong: Boolean(password), more }); setBusy(null); if (!fresh.length) return; break; }
          throw e;
        }
      }
      setLocked(null);
      if (more || pages.length) edit((d) => ({ ...d, pages: [...d.pages.slice(0, index + 1), ...fresh, ...d.pages.slice(index + 1)] }));
      else { dispatch({ type: "reset", now: { pages: fresh, items: [] } }); setName(baseName(files[0].name)); }
      setCurrent(pages.length ? index + 1 : 0);
      setSelected(null);
    } catch {
      setProblem(["This file could not be opened. Please choose a PDF, or a JPG or PNG picture.", "تعذر فتح الملف. اختر ملف PDF أو صورة JPG أو PNG."]);
    }
    setBusy(null);
  };
  const newFile = () => { dispatch({ type: "reset", now: { pages: [emptyPage()], items: [] } }); setName("document"); setCurrent(0); setTool("text"); };
  const save = async () => {
    setTyping(null);
    setProblem(null);
    setBusy(t(["Making the PDF…", "جارٍ إنشاء الملف…"]));
    try {
      await document.fonts?.ready;
      const blob = await savePdf({ pages, items: items.filter((i) => i.type !== "text" || i.text.trim()), safe, onProgress: (p) => setBusy(`${t(["Making the PDF", "جارٍ إنشاء الملف"])} ${Math.round(p * 100)}%`) });
      const file = `${name.trim() || "document"}-edited.pdf`;
      setMade({ blob, name: file });
      download(blob, file);
    } catch {
      setProblem(["The PDF could not be made. Please try again, or with fewer pages.", "تعذر إنشاء الملف. حاول مجدداً أو بصفحات أقل."]);
    }
    setBusy(null);
  };

  /* Pages */
  const movePage = (by) => { const to = index + by; if (to < 0 || to >= pages.length) return; edit((d) => { const next = [...d.pages]; [next[index], next[to]] = [next[to], next[index]]; return { ...d, pages: next }; }); setCurrent(to); };
  const turn = () => edit((d) => { const [next, moved] = turnPage(d.pages[index], d.items); return { pages: d.pages.map((p, i) => (i === index ? next : p)), items: moved }; });
  const dropPage = () => { edit((d) => ({ pages: d.pages.filter((_, i) => i !== index), items: d.items.filter((i) => i.page !== page.id) })); setCurrent(Math.max(0, index - 1)); setSelected(null); };
  const addPage = () => { edit((d) => ({ ...d, pages: [...d.pages.slice(0, index + 1), emptyPage(page), ...d.pages.slice(index + 1)] })); setCurrent(index + 1); };

  const putPicture = (image, share = 0.32) => {
    const w = Math.min(page.w * share, (page.h * share * image.width) / image.height);
    const h = (w * image.height) / image.width;
    add({ id: newId(), page: page.id, type: "image", image, angle: 0, x: (page.w - w) / 2, y: (page.h - h) / 2, w, h });
    setTool("pick");
  };

  /* The finger on the page */
  const at = (e) => { const b = layer.current.getBoundingClientRect(); return [(e.clientX - b.left) / scale, (e.clientY - b.top) / scale]; };
  const touched = ([x, y]) => [...mine].reverse().find((i) => { const a = (-i.angle * Math.PI) / 180; const [dx, dy] = [x - i.x - i.w / 2, y - i.y - i.h / 2]; const [u, v] = [dx * Math.cos(a) - dy * Math.sin(a), dx * Math.sin(a) + dy * Math.cos(a)]; const room = 5 / scale; return Math.abs(u) <= i.w / 2 + room && Math.abs(v) <= i.h / 2 + room; });
  const finishTyping = () => { if (!typing) return; const now = items.find((i) => i.id === typing); if (now && !now.text.trim() && !now.replaces) drop(typing);
    // Only looked at: the page keeps its own line.
    else if (now?.replaces && now.was === lookOf(now)) { edit((d) => ({ ...d, items: d.items.filter((i) => i.id !== now.id && i.id !== now.replaces) })); setSelected(null); }
    setTyping(null); };
  /** What takes the place of a line: a cover in the colour behind it, and its words, or others. */
  const inPlace = (line, text = line.text, on = page, sheet = canvas.current, k = sharp) => {
    const { back, ink } = coloursAt(sheet, line, k);
    const size = sizeFor(line);
    const y = line.scan ? line.y + line.h / 2 - size * 0.65 : line.y - line.size * 0.03 + (line.size - size) * 0.95;
    const cover = { id: newId(), page: on.id, type: "cover", angle: 0, colour: back, x: line.x - 1, y: line.y - (line.scan ? 1.5 : line.size * 0.05), w: line.w + 2, h: line.h + (line.scan ? 3 : 0) };
    let made_ = textItem(on.id, line.x - 2, y, { text, size, font: line.font, colour: ink, bold: line.bold, italic: line.italic, replaces: cover.id });
    if (line.rtl) made_ = { ...made_, x: line.x + line.w + 2 - made_.w };
    made_.was = lookOf(made_);
    return [cover, made_];
  };
  const editLine = (line) => {
    const [cover, made_] = inPlace(line);
    add(made_, [cover]);
    setTyping(made_.id);
  };
  /** Changes a line from the list beside the page. */
  const setLine = (line, text) => {
    const [cover, made_] = inPlace(line, text);
    add(made_, [cover]);
  };
  /** Puts other words in the place of some, on every page. Gives how many were changed. */
  const replaceWords = async (find, by) => {
    const look = new RegExp(find.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "giu");
    const fresh = [];
    const changed = new Map();
    let count = 0;
    setBusy(t(["Changing the words…", "جارٍ تغيير الكلمات…"]));
    try {
      for (const p of pages) {
        const added = items.filter((i) => i.page === p.id);
        for (const i of added) if (i.type === "text" && i.text.search(look) >= 0) { count += (i.text.match(look) || []).length; changed.set(i.id, i.text.replace(look, () => by)); }
        const over = added.filter((i) => i.type === "cover");
        const { lines: found } = await wordsOf(p, readAs);
        const hits = found.filter((l) => l.text.search(look) >= 0 && !over.some((c) => l.x + l.w / 2 > c.x && l.x + l.w / 2 < c.x + c.w && l.y + l.h / 2 > c.y && l.y + l.h / 2 < c.y + c.h));
        if (!hits.length) continue;
        const sheet = document.createElement("canvas");
        await drawPage(p, sheet, 1.5).done;
        for (const l of hits) { count += l.text.match(look).length; fresh.push(...inPlace(l, l.text.replace(look, () => by), p, sheet, 1.5)); }
      }
      if (count) edit((d) => ({ ...d, items: [...d.items.map((i) => (changed.has(i.id) ? fitText({ ...i, text: changed.get(i.id) }) : i)), ...fresh] }));
    } catch {
      setProblem(["The words could not be changed on every page.", "تعذر تغيير الكلمات في كل الصفحات."]);
    }
    setBusy(null);
    return count;
  };
  const onDown = (e) => {
    if (e.button || busy) return;
    const p = at(e);
    if (typing) { finishTyping(); if (!["text", "edit"].includes(tool)) { setSelected(null); return; } }
    const own = tool === "edit" && touched(p);
    if (tool === "edit" && !(own && own.type !== "cover")) { const line = openLines.find((l) => p[0] >= l.x - 3 && p[0] <= l.x + l.w + 3 && p[1] >= l.y - 2 && p[1] <= l.y + l.h + 2); if (line) { e.preventDefault(); editLine(line); } else setSelected(own?.id || null); return; }
    if (tool === "text") { e.preventDefault(); const rtl = Boolean(letters && ["ar", "ur", "fa"].includes(language)); const made_ = textItem(page.id, p[0], p[1] - style.size * 0.7, { font: rtl && style.font === "arial" ? "site" : style.font, size: style.size, colour: style.colour, bold: style.bold, italic: style.italic, underline: style.underline }); add(made_); setTyping(made_.id); setTool("pick"); return; }
    if (tool === "tick" || tool === "cross") { const s = 16; add({ id: newId(), page: page.id, type: tool, angle: 0, colour: style.colour, x: p[0] - s / 2, y: p[1] - s / 2, w: s, h: s }); return; }
    e.currentTarget.setPointerCapture(e.pointerId);
    drags.current += 1;
    const key = `drag ${drags.current}`;
    if (tool === "pick" || tool === "edit") {
      const hit = touched(p);
      setSelected(hit?.id || null);
      drag.current = hit ? { way: "move", start: p, was: hit, key } : null;
      return;
    }
    const id = newId();
    const base = { id, page: page.id, type: tool, angle: 0, x: p[0], y: p[1], w: 0.1, h: 0.1, colour: tool === "mark" ? style.mark : tool === "cover" ? coloursAt(canvas.current, { x: p[0] - 3, y: p[1] - 3, w: 6, h: 6 }, sharp).back : style.colour, width: style.width, ...(tool === "pen" && { points: [[0, 0]] }), ...(["line", "arrow"].includes(tool) && { points: [[0, 0], [1, 1]] }) };
    drag.current = { way: "draw", start: p, trail: [p], base, key };
  };
  const onMove = (e) => {
    const g = drag.current;
    if (!g) return;
    const p = at(e);
    const [dx, dy] = [p[0] - g.start[0], p[1] - g.start[1]];
    if (!g.moved && Math.hypot(dx, dy) * scale < 3) return;
    const first = !g.moved;
    g.moved = true;
    if (g.way === "move") setItem(g.was.id, { x: g.was.x + dx, y: g.was.y + dy }, g.key);
    else if (g.way === "turn") { const { was } = g; const a = (Math.atan2(p[1] - was.y - was.h / 2, p[0] - was.x - was.w / 2) * 180) / Math.PI + 90; const near = Math.round(a / 45) * 45; setItem(was.id, { angle: (((Math.abs(a - near) < 5 ? near : a) % 360) + 360) % 360 }, g.key); }
    else if (g.way === "size") {
      // The opposite corner stays where it is, also when the item is turned.
      const { was } = g;
      const a = (was.angle * Math.PI) / 180;
      const corner = [was.x + was.w / 2 - (was.w / 2) * Math.cos(a) + (was.h / 2) * Math.sin(a), was.y + was.h / 2 - (was.w / 2) * Math.sin(a) - (was.h / 2) * Math.cos(a)];
      const [ux, uy] = [p[0] - corner[0], p[1] - corner[1]];
      let [w, h] = [Math.max(ux * Math.cos(a) + uy * Math.sin(a), 4), Math.max(-ux * Math.sin(a) + uy * Math.cos(a), 4)];
      if (["image", "text", "tick", "cross"].includes(was.type)) { const k = Math.max(w / was.w, h / was.h, 0.05); [w, h] = [was.w * k, was.h * k]; if (was.type === "text") { setItem(was.id, { size: Math.max(4, Math.round(was.size * k * 10) / 10), x: was.x, y: was.y, w: was.w, h: was.h }, g.key); return; } }
      const [cx, cy] = [corner[0] + (w / 2) * Math.cos(a) - (h / 2) * Math.sin(a), corner[1] + (w / 2) * Math.sin(a) + (h / 2) * Math.cos(a)];
      setItem(was.id, { w, h, x: cx - w / 2, y: cy - h / 2 }, g.key);
    } else {
      const { base } = g;
      if (base.type === "pen") g.trail.push(p); else g.trail = [g.start, p];
      const [xs, ys] = [g.trail.map((q) => q[0]), g.trail.map((q) => q[1])];
      const [x, y] = [Math.min(...xs), Math.min(...ys)];
      const [w, h] = [Math.max(Math.max(...xs) - x, 0.5), Math.max(Math.max(...ys) - y, 0.5)];
      const next = { ...base, x, y, w, h, ...(base.points && { points: g.trail.map((q) => [(q[0] - x) / w, (q[1] - y) / h]) }) };
      if (first) edit((d) => ({ ...d, items: [...d.items, next] }), `${base.id} ${g.key}`); else setItem(base.id, next, g.key);
    }
  };
  const onUp = () => { const g = drag.current; drag.current = null; if (g?.way === "draw" && g.moved && !["pen", "mark", "cover"].includes(tool)) { setSelected(g.base.id); setTool("pick"); } };
  const grab = (way) => ({ onPointerDown: (e) => { e.stopPropagation(); e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); drags.current += 1; drag.current = { way, start: at(e), was: item, key: `drag ${drags.current}` }; }, onPointerMove: (e) => { e.stopPropagation(); onMove(e); }, onPointerUp: (e) => { e.stopPropagation(); onUp(); } });
  const onKey = (e) => {
    if (e.target.closest("input, textarea, select")) { if (e.key === "Escape") finishTyping(); return; }
    const command = e.ctrlKey || e.metaKey;
    const key = e.key.toLowerCase();
    if (command && key === "z") { e.preventDefault(); dispatch({ type: e.shiftKey ? "redo" : "undo" }); } else if (command && key === "y") { e.preventDefault(); dispatch({ type: "redo" }); } else if (!item) return;
    else if (key === "delete" || key === "backspace") { e.preventDefault(); drop(item.id); } else if (key === "escape") setSelected(null);
    else { const by = { arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1] }[key]; if (by) { e.preventDefault(); const k = e.shiftKey ? 10 : 1; setItem(item.id, { x: item.x + by[0] * k, y: item.y + by[1] * k }, "keys"); } }
  };
  /** Changes how the chosen item looks, and what is added next. */
  const restyle = (values, key) => { setStyle((s) => ({ ...s, ...values })); if (item) setItem(item.id, values.mark ? { colour: values.mark } : values, key); };
  const putLetter = (letter) => {
    const box = words.current;
    if (!box || !item) return;
    const [from, to] = [box.selectionStart, box.selectionEnd];
    setItem(item.id, { text: item.text.slice(0, from) + letter + item.text.slice(to) }, "words");
    requestAnimationFrame(() => { box.focus(); box.setSelectionRange(from + letter.length, from + letter.length); });
  };

  if (!pages.length) {
    return (
      <div className="flex flex-col gap-5">
        <label
          onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); open([...e.dataTransfer.files]); }}
          className={`flex flex-col items-center justify-center gap-3 min-h-[240px] px-4 py-8 rounded-lg border-2 border-dashed cursor-pointer text-center focus-within:outline focus-within:outline-2 focus-within:outline-maroon ${over ? "border-maroon bg-maroon/5" : "border-gray-300 bg-white hover:border-maroon"}`}
        >
          <FaFileUpload size={34} className="text-maroon" aria-hidden="true" />
          <span className="text-lg font-bold text-ink">{busy || t(["Choose a PDF to edit", "اختر ملف PDF لتعديله"])}</span>
          <span className="text-gray-600">{t(["Drop it here or tap. Pictures work too. The file stays on your device.", "أفلته هنا أو اضغط. الصور تعمل أيضاً. يبقى الملف على جهازك."])}</span>
          <input type="file" multiple accept=".pdf,application/pdf,image/*" className="sr-only" onChange={(e) => { const files = [...e.target.files]; e.target.value = ""; if (files.length) open(files); }} />
        </label>
        <button type="button" onClick={newFile} className={`${plainButton} self-start`}><FaFileMedical size={14} aria-hidden="true" /> {t(["Start with an empty page", "ابدأ بصفحة فارغة"])}</button>
        {locked && <Password locked={locked} setLocked={setLocked} onOpen={() => open([locked.file], locked.more, locked.word)} />}
        {problem && <p role="alert" className="text-red-700">{t(problem)}</p>}
      </div>
    );
  }

  const active = tools.find(([k]) => k === tool);
  const textual = item?.type === "text" || tool === "text" || tool === "edit";
  const marking = item ? item.type === "mark" : tool === "mark";
  const look = item || style;
  const handle = "absolute w-5 h-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-maroon shadow touch-none pointer-events-auto";
  return (
    <div onKeyDown={onKey} className="border border-gray-200 rounded bg-white">
      <div className="stay lg:sticky lg:top-[4.5rem] lg:z-20 bg-white border-b border-gray-200 p-2 sm:p-3 flex flex-col gap-2">
        <div className="flex gap-2 relative overflow-x-auto no-scrollbar lg:flex-wrap [&>*]:shrink-0">
          {tools.map(([key, label, Icon]) => <button key={key} type="button" aria-pressed={tool === key} onClick={() => { finishTyping(); setTool(key); setProblem(null); if (key !== "pick") setSelected(null); }} className={chip(tool === key)}><Icon size={13} aria-hidden="true" /> {t(label)}</button>)}
          <FileButton onFile={(file) => photoToCanvas(file, 1800).then((image) => putPicture(image), () => setProblem(["This picture could not be opened.", "تعذر فتح هذه الصورة."]))} className={chip(false)}><FaImage size={13} aria-hidden="true" /> {t(["Picture", "صورة"])}</FileButton>
          <button type="button" aria-pressed={signing} onClick={() => setSigning(!signing)} className={chip(signing)}><FaSignature size={15} aria-hidden="true" /> {t(["Sign", "توقيع"])}</button>
          <button type="button" aria-label={t(["Undo", "تراجع"])} disabled={!history.past.length} onClick={() => { setTyping(null); dispatch({ type: "undo" }); }} className={small}><FaUndo size={13} aria-hidden="true" /></button>
          <button type="button" aria-label={t(["Redo", "إعادة"])} disabled={!history.future.length} onClick={() => dispatch({ type: "redo" })} className={small}><FaRedo size={13} aria-hidden="true" /></button>
        </div>
        {/* How the chosen item looks */}
        <div className="flex gap-2 items-center min-h-[44px] relative overflow-x-auto no-scrollbar lg:flex-wrap [&>*]:shrink-0">
          {textual && (
            <>
              <select aria-label={t(["Font", "الخط"])} value={look.font || "arial"} onChange={(e) => restyle({ font: e.target.value })} className="min-h-[44px] px-2 rounded-md border border-gray-300 bg-white text-ink max-w-[11rem]">{fonts.map(([k, label]) => <option key={k} value={k}>{t(label)}</option>)}</select>
              <input type="number" aria-label={t(["Text size", "حجم النص"])} min="4" max="200" value={look.size || 14} onChange={(e) => { const n = Number(e.target.value); if (n >= 4 && n <= 200) restyle({ size: n }, "size"); }} className="w-20 min-h-[44px] px-2 rounded-md border border-gray-300 bg-white text-ink" />
              {[["bold", FaBold, ["Bold", "عريض"]], ["italic", FaItalic, ["Italic", "مائل"]], ["underline", FaUnderline, ["Underline", "تسطير"]]].map(([k, Icon, label]) => <button key={k} type="button" aria-label={t(label)} title={t(label)} aria-pressed={Boolean(look[k])} onClick={() => restyle({ [k]: !look[k] })} className={square(look[k])}><Icon size={13} aria-hidden="true" /></button>)}
              {item?.type === "text" && [["left", FaAlignLeft, ["Left", "يسار"]], ["center", FaAlignCenter, ["Centre", "وسط"]], ["right", FaAlignRight, ["Right", "يمين"]]].map(([k, Icon, label]) => <button key={k} type="button" aria-label={t(label)} title={t(label)} aria-pressed={item.align === k} onClick={() => setItem(item.id, { align: k })} className={square(item.align === k)}><Icon size={13} aria-hidden="true" /></button>)}
            </>
          )}
          {item?.type !== "image" && (marking ? marks : inks).map((c) => <button key={c} type="button" aria-label={`${t(["Colour", "اللون"])} ${c}`} aria-pressed={(marking && !item ? style.mark : look.colour) === c} onClick={() => restyle(marking ? { mark: c } : { colour: c })} className={`w-9 h-9 rounded-full border-4 ${(marking && !item ? style.mark : look.colour) === c ? "border-maroon" : "border-white ring-1 ring-gray-300"}`} style={{ backgroundColor: c }} />)}
          {item?.type !== "image" && <input type="color" aria-label={t(["Any colour", "أي لون"])} value={(marking && !item ? style.mark : look.colour) || "#1F1D24"} onChange={(e) => restyle(marking ? { mark: e.target.value } : { colour: e.target.value }, "colour")} className="w-10 h-10 rounded border border-gray-300 bg-white" />}
          {["pen", "box", "circle", "line", "arrow"].includes(item?.type || tool) && <label className="inline-flex items-center gap-2 text-sm text-gray-700">{t(["Thickness", "السماكة"])}<input type="range" min="0.5" max="14" step="0.5" value={look.width || 2} onChange={(e) => restyle({ width: Number(e.target.value) }, "width")} className="w-28 accent-maroon" /></label>}
          {item && ["box", "circle"].includes(item.type) && <button type="button" aria-pressed={Boolean(item.fill)} onClick={() => setItem(item.id, { fill: item.fill ? undefined : "#FFFFFF" })} className={chip(Boolean(item.fill))}>{t(["White inside", "تعبئة بيضاء"])}</button>}
          {item && <button type="button" onClick={() => add({ ...item, id: newId(), x: item.x + 12, y: item.y + 12 })} className={small}><FaClone size={13} aria-hidden="true" /> {t(["Copy", "نسخ"])}</button>}
          {item && <button type="button" onClick={() => drop(item.id)} className={small}><FaTrash size={12} aria-hidden="true" /> {t(["Delete", "حذف"])}</button>}
        </div>
        <p className="text-sm text-gray-700" aria-live="polite">{typing ? t(["Type the words. Tap beside them when you have finished.", "اكتب الكلمات ثم اضغط خارجها عند الانتهاء."]) : t(active[3])}</p>
        {reading !== null && (
          <div role="status" className="flex items-center gap-3 text-sm font-medium text-ink">
            <span className="shrink-0">{t(["Reading the words on this picture", "جارٍ قراءة الكلمات من الصورة"])}{reading > 0 ? ` ${Math.round(reading * 100)}%` : "…"}</span>
            <span className="flex-1 max-w-xs h-2 rounded-full bg-gray-200 overflow-hidden"><span className={`block h-full bg-maroon ${reading ? "" : "animate-pulse"}`} style={{ width: `${Math.max(reading * 100, 8)}%` }} /></span>
          </div>
        )}
        {problem && <p role="alert" className="text-red-700">{t(problem)}</p>}
      </div>

      {signing && <div className="p-3"><SignBox onClose={() => setSigning(false)} onDone={(image) => { setSigning(false); putPicture(image, 0.28); }} /></div>}
      {locked && <div className="p-3"><Password locked={locked} setLocked={setLocked} onOpen={() => open([locked.file], locked.more, locked.word)} /></div>}

      <div className="grid lg:grid-cols-[150px_minmax(0,1fr)_270px]">
        <div className="lg:border-e border-gray-200 p-2 flex lg:flex-col gap-2 relative overflow-auto lg:max-h-[80vh]">
          {pages.map((p, i) => <Thumb key={p.id} page={p} items={p.id === page.id ? mine : items.filter((q) => q.page === p.id)} number={i + 1} on={i === index} onPick={() => { finishTyping(); setCurrent(i); setSelected(null); }} />)}
        </div>

        <div ref={area} dir="ltr" className="bg-limestone overflow-auto min-w-0 h-[70dvh] lg:h-[80vh]">
          <div className="relative mx-auto my-3 shadow bg-white" style={{ width: page.w * scale, height: page.h * scale }}>
            <canvas ref={canvas} role="img" aria-label={t([`Page ${index + 1} of ${pages.length}`, `الصفحة ${index + 1} من ${pages.length}`])} className="absolute inset-0 w-full h-full" />
            <canvas
              ref={layer} tabIndex={0} aria-label={t(["What you add to the page", "ما تضيفه إلى الصفحة"])} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
              onDoubleClick={(e) => { const hit = touched(at(e)); if (hit?.type === "text") { setSelected(hit.id); setTyping(hit.id); } }}
              className={`absolute inset-0 w-full h-full focus:outline-none ${tool === "pick" ? (item ? "touch-none cursor-default" : "touch-pan-x touch-pan-y cursor-default") : tool === "edit" ? `cursor-text ${item ? "touch-none" : "touch-pan-x touch-pan-y"}` : tool === "text" ? "cursor-text" : "touch-none cursor-crosshair"}`}
            />
            {tool === "edit" && openLines.map((l, i) => <span key={i} aria-hidden="true" className="absolute pointer-events-none rounded-[2px] border border-maroon/40 bg-maroon/5" style={{ left: l.x * scale, top: l.y * scale, width: l.w * scale, height: l.h * scale }} />)}
            {item && !typing && (
              <div className="absolute pointer-events-none border-2 border-maroon border-dashed" style={{ left: item.x * scale - 3, top: item.y * scale - 3, width: item.w * scale + 6, height: item.h * scale + 6, transform: `rotate(${item.angle}deg)` }}>
                <button type="button" aria-label={t(["Change the size", "تغيير الحجم"])} {...grab("size")} className={`${handle} cursor-nwse-resize`} style={{ left: "100%", top: "100%" }} />
                <button type="button" aria-label={t(["Turn", "تدوير"])} {...grab("turn")} className={`${handle} cursor-grab !w-7 !h-7 grid place-items-center text-white`} style={{ left: "50%", top: -22 }}><FaSyncAlt size={11} aria-hidden="true" /></button>
              </div>
            )}
            {typing && item && (
              <textarea
                ref={words} value={item.text} dir={isRtl(item.text) || (!item.text && ["ar", "ur", "fa"].includes(language)) ? "rtl" : "ltr"} spellCheck={false} wrap="off" aria-label={t(["Words on the page", "الكلمات على الصفحة"])}
                onChange={(e) => setItem(item.id, { text: e.target.value }, "words")} onPointerDown={(e) => e.stopPropagation()}
                className="absolute m-0 p-0 border-0 outline outline-2 outline-maroon bg-white/80 resize-none overflow-hidden whitespace-pre"
                style={{ left: item.x * scale, top: item.y * scale, width: Math.max(item.w * scale + 14, 60), height: item.h * scale + 2, font: cssFont(item, scale), lineHeight: `${item.size * 1.3 * scale}px`, paddingInline: 2 * scale, color: item.colour, textAlign: item.align || (isRtl(item.text) ? "right" : "left"), textDecoration: item.underline ? "underline" : "none", minHeight: 0 }}
              />
            )}
          </div>
        </div>

        <div className="lg:border-s border-t lg:border-t-0 border-gray-200 p-4 flex flex-col gap-5 lg:max-h-[80vh] lg:overflow-y-auto">
          {item?.type === "text" && !typing && <button type="button" onClick={() => setTyping(item.id)} className={primaryButton}>{t(["Change the words", "غيّر الكلمات"])}</button>}
          {typing && (
            <div>
              <SelectField label={["Letters to tap", "حروف للضغط"]} value={language} options={typingLanguages.map(([c, label]) => [c, label])} onChange={(v) => { setLanguage(v); remember.set("typing", v); }} />
              {letters && <div dir="ltr" className="mt-2 flex flex-wrap gap-1 max-h-60 overflow-y-auto relative">{letters.flat().map((l, i) => <button key={i} type="button" onPointerDown={(e) => e.preventDefault()} onClick={() => putLetter(l)} className="min-w-[34px] h-9 px-1.5 rounded border border-gray-300 bg-white text-lg hover:border-maroon">{l}</button>)}<button type="button" onPointerDown={(e) => e.preventDefault()} onClick={() => putLetter(" ")} className="h-9 px-4 rounded border border-gray-300 text-sm">{t(["Space", "مسافة"])}</button></div>}
            </div>
          )}
          <PdfWords
            key={page.id} lines={openLines} changed={mine.filter((i) => i.type === "text")} busy={Boolean(busy) || reading !== null} name={name}
            onLine={setLine} onText={(id, text) => setItem(id, { text }, "words")} onReplace={replaceWords}
            scan={scan || reading !== null} readAs={readAs} languages={typingLanguages.filter(([c]) => canRead(c)).map(([c, label]) => [c, label])}
            onReadAs={(v) => { setProblem(null); setReadAs(v); remember.set("pdf-reads", v); }}
          />
          <div>
            <h3 className="font-bold text-ink">{t([`Page ${index + 1} of ${pages.length}`, `الصفحة ${index + 1} من ${pages.length}`])}</h3>
            <div className="mt-2 flex flex-wrap gap-2">
              <button type="button" aria-label={t(["Zoom out", "تصغير"])} disabled={zoom <= 0.5} onClick={() => setZoom(zoom - 0.25)} className={small}><FaMinus size={11} aria-hidden="true" /></button>
              <output className="min-h-[44px] w-14 grid place-items-center text-sm font-medium">{Math.round(zoom * 100)}%</output>
              <button type="button" aria-label={t(["Zoom in", "تكبير"])} disabled={zoom >= 3} onClick={() => setZoom(zoom + 0.25)} className={small}><FaPlus size={11} aria-hidden="true" /></button>
              <button type="button" onClick={turn} className={small}><FaRedo size={12} aria-hidden="true" /> {t(["Turn page", "تدوير الصفحة"])}</button>
              <button type="button" aria-label={t(["Move page up", "نقل الصفحة للأعلى"])} disabled={!index} onClick={() => movePage(-1)} className={small}><FaArrowUp size={12} aria-hidden="true" /></button>
              <button type="button" aria-label={t(["Move page down", "نقل الصفحة للأسفل"])} disabled={index === pages.length - 1} onClick={() => movePage(1)} className={small}><FaArrowDown size={12} aria-hidden="true" /></button>
              <button type="button" disabled={pages.length < 2} onClick={dropPage} className={small}><FaTrash size={12} aria-hidden="true" /> {t(["Delete page", "حذف الصفحة"])}</button>
              <button type="button" onClick={addPage} className={small}><FaPlus size={11} aria-hidden="true" /> {t(["Empty page", "صفحة فارغة"])}</button>
              <FileButton multiple accept=".pdf,application/pdf,image/*" onFile={(files) => open(files, true)} className={small}><FaFileUpload size={13} aria-hidden="true" /> {t(["Add a file", "أضف ملفاً"])}</FileButton>
            </div>
          </div>
          <div className="border-t border-gray-200 pt-4 flex flex-col gap-3">
            <label className="block text-sm font-medium text-gray-700">{t(["File name", "اسم الملف"])}<input type="text" dir="auto" value={name} maxLength={80} onChange={(e) => setName(e.target.value)} className="mt-1.5 w-full min-h-[44px] px-3 rounded-md border border-gray-300 bg-white text-ink" /></label>
            {covered && (
              <div>
                <Tick label={["Remove covered words for good", "إزالة الكلمات المغطاة نهائياً"]} checked={safe} onChange={setSafe} />
                <p className="text-sm text-gray-600">{safe ? t(["Those pages are saved as sharp pictures, so nobody can copy what is under the cover.", "تُحفظ تلك الصفحات كصور واضحة، فلا يمكن لأحد نسخ ما تحت الغطاء."]) : t(["The covered words are out of sight but still inside the file. Keep this on for private details.", "الكلمات المغطاة غير ظاهرة لكنها تبقى داخل الملف. أبقِ هذا الخيار مفعلاً للبيانات الخاصة."])}</p>
              </div>
            )}
            <button type="button" disabled={Boolean(busy)} onClick={save} className={primaryButton}><FaDownload size={14} aria-hidden="true" /> {busy || t(["Save the PDF", "احفظ ملف PDF"])}</button>
            {made && <ShareButton blob={made.blob} name={made.name} />}
            <button type="button" onClick={() => { dispatch({ type: "reset", now: { pages: [], items: [] } }); closeAll(); setSelected(null); setTyping(null); setMade(null); setProblem(null); setTool("edit"); }} className={small}>{t(["Close this file", "أغلق هذا الملف"])}</button>
            <WhatsappButton text={t(["Hello Ehan Tech, I have a PDF to print, type or translate. I will send it here.", "مرحباً إيهان تيك، لدي ملف PDF للطباعة أو الكتابة أو الترجمة. سأرسله هنا."])} className={small}>{t(["Print or translate it with us", "اطبعه أو ترجمه لدينا"])}</WhatsappButton>
            <p className="text-sm text-gray-600">{t(["Your file stays on this device. Nothing is uploaded.", "يبقى ملفك على هذا الجهاز ولا يُرفع إلى أي مكان."])}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

/** Asks for the password of a locked file. It is only used here, to open it. */
const Password = ({ locked, setLocked, onOpen }) => (
  <form onSubmit={(e) => { e.preventDefault(); onOpen(); }} className="p-4 rounded-md border border-gray-300 bg-white flex flex-wrap items-end gap-3">
    <label className="text-sm font-medium text-gray-700">{t([`${locked.file.name} has a password`, `الملف ${locked.file.name} محمي بكلمة مرور`])}<input type="password" autoComplete="off" autoFocus value={locked.word} onChange={(e) => setLocked({ ...locked, word: e.target.value })} className="mt-1.5 block min-h-[44px] px-3 rounded-md border border-gray-300 text-ink" /></label>
    <button type="submit" disabled={!locked.word} className={primaryButton}>{t(["Open", "افتح"])}</button>
    <button type="button" onClick={() => setLocked(null)} className={small}>{t(["Cancel", "إلغاء"])}</button>
    {locked.wrong && <p role="alert" className="w-full text-red-700">{t(["That password did not open it.", "كلمة المرور غير صحيحة."])}</p>}
  </form>
);

export default PdfEditor;
