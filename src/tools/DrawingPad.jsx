import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaArrowDown, FaArrowsAlt, FaArrowUp, FaClone, FaDoorOpen, FaDownload, FaEraser, FaFont, FaHandPaper, FaImage, FaLongArrowAltRight, FaMinus,
  FaMousePointer, FaPencilAlt, FaPlus, FaRedo, FaRegCircle, FaRegSquare, FaRulerHorizontal, FaSearchMinus, FaSearchPlus, FaSlash, FaTrashAlt, FaUndo, FaWindowMaximize,
} from "react-icons/fa";
import { format } from "./calculators";
import DrawingShape, { SymbolIcon, boxOf, lengthOf } from "./DrawingShape";
import { starters, symbolGroups, symbols } from "./drawingSymbols";
import { orderNumber } from "./orderPhotos";
import SendOrder from "./SendOrder";
import { FileButton, NumberField, SelectField, TextField, download, photoToCanvas, plainButton, primaryButton, remember, toBlob } from "./ui";
import { isArabic, t } from "../i18n";

const W = 1200;
const H = 800;
const M = ["m", "م"];
const M2 = ["m²", "م²"];
const CM = ["cm", "سم"];

const tools = [
  ["select", ["Move", "تحريك"], FaMousePointer],
  ["room", ["Room", "غرفة"], FaPlus],
  ["wall", ["Wall", "جدار"], FaSlash],
  ["door", ["Door", "باب"], FaDoorOpen],
  ["window", ["Window", "نافذة"], FaWindowMaximize],
  ["pen", ["Pen", "قلم"], FaPencilAlt],
  ["line", ["Line", "خط"], FaMinus],
  ["dashed", ["Dashed", "متقطع"], FaMinus],
  ["arrow", ["Arrow", "سهم"], FaLongArrowAltRight],
  ["box", ["Box", "مستطيل"], FaRegSquare],
  ["oval", ["Circle", "دائرة"], FaRegCircle],
  ["measure", ["Size line", "خط قياس"], FaRulerHorizontal],
  ["text", ["Text", "نص"], FaFont],
  ["erase", ["Eraser", "ممحاة"], FaEraser],
  ["hand", ["Scroll", "تمرير"], FaHandPaper],
];
const colors = [["#1F1D24", ["Black", "أسود"]], ["#8A1538", ["Maroon", "عنابي"]], ["#14627A", ["Blue", "أزرق"]], ["#3F6B3A", ["Green", "أخضر"]], ["#B4531B", ["Orange", "برتقالي"]], ["#6B7280", ["Grey", "رمادي"]]];
const fills = [["", ["No fill", "بدون تعبئة"]], ["#E9D8BE", ["Beige", "بيج"]], ["#B98A5A", ["Wood", "خشبي"]], ["#C9D7E2", ["Light blue", "أزرق فاتح"]], ["#CBDDC4", ["Light green", "أخضر فاتح"]], ["#E7C3CC", ["Pink", "وردي"]], ["#D7D9DC", ["Grey", "رمادي"]], ["#FFFFFF", ["White", "أبيض"]]];
const sheets = [["3", ["Furniture, 3 m wide", "أثاث، عرض 3 م"]], ["6", ["Room, 6 m wide", "غرفة، عرض 6 م"]], ["12", ["Home, 12 m wide", "منزل، عرض 12 م"]], ["24", ["Building, 24 m wide", "مبنى، عرض 24 م"]], ["48", ["Site, 48 m wide", "موقع، عرض 48 م"]]];
const ended = new Set(["wall", "door", "window", "line", "dashed", "arrow", "measure"]);
const boxed = new Set(["room", "box", "oval"]);
const straight = (n) => Number(n.toFixed(3));

/** Where a shape is, for the frame round the chosen one. */
const frameOf = (s) => {
  if (s.type === "item") return { x: s.x - s.w / 2, y: s.y - s.h / 2, w: s.w, h: s.h };
  if (s.type === "pen") {
    const [xs, ys] = [s.points.map((p) => p[0]), s.points.map((p) => p[1])];
    return { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
  }
  if (s.type === "text") return { x: s.x1, y: s.y1, w: 0, h: 0 };
  return boxOf(s);
};
const moved = (s, dx, dy) => {
  if (s.type === "item") return { ...s, x: straight(s.x + dx), y: straight(s.y + dy) };
  if (s.type === "pen") return { ...s, points: s.points.map(([x, y]) => [x + dx, y + dy]) };
  if (s.type === "text") return { ...s, x1: s.x1 + dx, y1: s.y1 + dy };
  return { ...s, x1: straight(s.x1 + dx), y1: straight(s.y1 + dy), x2: straight(s.x2 + dx), y2: straight(s.y2 + dy) };
};

const iconButton = `${plainButton} !px-0 w-11`;
const Dots = ({ list, value, onChange, label }) => (
  <div role="group" aria-label={t(label)} className="flex flex-wrap gap-2">
    {list.map(([v, name]) => (
      <button key={v || "none"} type="button" title={t(name)} aria-label={t(name)} aria-pressed={value === v} onClick={() => onChange(v)} className={`w-9 h-9 rounded-full border border-black/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-maroon ${value === v ? "ring-2 ring-offset-2 ring-maroon" : ""}`} style={v ? { backgroundColor: v } : { background: "linear-gradient(135deg,#fff 46%,#c22 46% 54%,#fff 54%)" }} />
    ))}
  </div>
);

const DrawingPad = () => {
  const navigate = useNavigate();
  const [{ shapes, sheet }, setPlan] = useState(() => ({ shapes: [], sheet: "12", ...remember.get("drawing", {}) }));
  const [past, setPast] = useState([]);
  const [future, setFuture] = useState([]);
  const [tool, setTool] = useState("room");
  const [color, setColor] = useState(colors[0][0]);
  const [fill, setFill] = useState("");
  const [thick, setThick] = useState("4");
  const [draft, setDraft] = useState(null);
  const [chosen, setChosen] = useState(null);
  const [group, setGroup] = useState(sheet === "3" ? "front" : "living");
  const [zoom, setZoom] = useState(1);
  const [under, setUnder] = useState(null); // a photo or plan to trace, kept for this visit only
  const [words, setWords] = useState("");
  const [room, setRoom] = useState({ l: "5", w: "4" });
  const [number] = useState(orderNumber);
  const svgRef = useRef(null);
  const grab = useRef(null);
  useEffect(() => remember.set("drawing", { shapes, sheet }), [shapes, sheet]);

  const wide = Number(sheet);
  const k = W / wide;
  const tall = H / k;
  const small = wide <= 3;
  const snapStep = small ? 0.02 : wide > 24 ? 0.5 : wide > 12 ? 0.25 : 0.1;
  const picked = shapes.find((s) => s.id === chosen);

  const change = useCallback((next) => {
    setPast((list) => [...list.slice(-59), shapes]);
    setFuture([]);
    setPlan((p) => ({ ...p, shapes: next }));
  }, [shapes]);
  const step = useCallback((from, setFrom, setTo) => {
    if (!from.length) return;
    setTo((list) => [...list, shapes]);
    setPlan((p) => ({ ...p, shapes: from[from.length - 1] }));
    setFrom((list) => list.slice(0, -1));
  }, [shapes]);
  const undo = () => step(past, setPast, setFuture);
  const redo = () => step(future, setFuture, setPast);
  const nextId = () => Math.max(0, ...shapes.map((s) => s.id)) + 1;
  const add = (shape) => {
    const id = nextId();
    change([...shapes, { color, fill, thick: Number(thick), ...shape, id }]);
    return id;
  };
  const edit = (changes) => change(shapes.map((s) => (s.id === chosen ? { ...s, ...changes } : s)));
  const remove = (id) => { change(shapes.filter((s) => s.id !== id)); setChosen(null); };
  const copy = () => { const id = nextId(); change([...shapes, { ...moved(picked, snapStep * 3, snapStep * 3), id }]); setChosen(id); };
  const reorder = (up) => {
    const rest = shapes.filter((s) => s.id !== chosen);
    change(up ? [...rest, picked] : [picked, ...rest]);
  };
  const roomName = () => words.trim() || t([`Room ${shapes.filter((s) => s.type === "room").length + 1}`, `غرفة ${shapes.filter((s) => s.type === "room").length + 1}`]);
  const addItem = (kind) => {
    const { w, h } = symbols[kind];
    // Things too big for the sheet are made to fit, so they can always be reached.
    const scale = Math.min(1, (wide * 0.9) / w, (tall * 0.9) / h);
    const n = shapes.filter((s) => s.type === "item").length % 5;
    setChosen(add({ type: "item", kind, x: straight(wide / 2 + n * snapStep * 2), y: straight(tall / 2 + n * snapStep * 2), w: straight(w * scale), h: straight(h * scale), turn: 0 }));
    setTool("select");
  };

  const pointAt = (e, free) => {
    const box = svgRef.current.getBoundingClientRect();
    const snap = (n) => (free ? n : Math.round(n / snapStep) * snapStep);
    const x = Math.min(Math.max((e.clientX - box.left) / box.width, 0), 1) * wide;
    const y = Math.min(Math.max((e.clientY - box.top) / box.height, 0), 1) * tall;
    return [snap(x), snap(y)].map(straight);
  };
  /** Starts moving, sizing or turning the shape under the finger. */
  const take = (e, s, part = "move") => {
    if (e.button) return;
    e.stopPropagation();
    svgRef.current.setPointerCapture(e.pointerId);
    grab.current = { s, part, from: pointAt(e, true), before: shapes, went: false };
    setChosen(s.id);
  };
  const start = (e) => {
    if (e.button || tool === "hand" || tool === "erase") return;
    if (tool === "select") { setChosen(null); return; }
    const [x, y] = pointAt(e, tool === "pen");
    if (tool === "text") {
      if (words.trim()) add({ type: "text", x1: x, y1: y, text: words.trim() });
      return;
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    setDraft(tool === "pen" ? { type: "pen", points: [[x, y]] } : { type: tool, x1: x, y1: y, x2: x, y2: y, text: tool === "room" ? roomName() : "" });
  };
  const level = (x, y, x1, y1) => {
    // Lines straighten when they are nearly level or upright.
    const [dx, dy] = [Math.abs(x - x1), Math.abs(y - y1)];
    return [dx < dy * 0.14 ? x1 : x, dy < dx * 0.14 ? y1 : y];
  };
  const drag = (e) => {
    const { s, part, from } = grab.current;
    const free = pointAt(e, true);
    const [x, y] = pointAt(e);
    let next = s;
    if (part === "move") {
      const snap = (n) => (s.type === "pen" ? n : Math.round(n / snapStep) * snapStep);
      next = moved(s, snap(free[0] - from[0]), snap(free[1] - from[1]));
    } else if (part === "turn") {
      const a = (Math.atan2(free[1] - s.y, free[0] - s.x) * 180) / Math.PI + 90;
      next = { ...s, turn: (Math.round(a / 5) * 5 + 360) % 360 };
    } else if (part === "size") {
      // Measured along the item's own sides, so it works at any angle.
      const a = (-(s.turn || 0) * Math.PI) / 180;
      const [dx, dy] = [free[0] - s.x, free[1] - s.y];
      const side = (n) => Math.max(small ? 0.02 : 0.1, straight(Math.round((Math.abs(n) * 2) / snapStep) * snapStep));
      next = { ...s, w: side(dx * Math.cos(a) - dy * Math.sin(a)), h: side(dx * Math.sin(a) + dy * Math.cos(a)) };
    } else {
      const other = part === "1" ? [s.x2, s.y2] : [s.x1, s.y1];
      const [ex, ey] = ended.has(s.type) ? level(x, y, ...other) : [x, y];
      next = { ...s, [`x${part}`]: ex, [`y${part}`]: ey };
    }
    grab.current.went = true;
    setPlan((p) => ({ ...p, shapes: p.shapes.map((o) => (o.id === s.id ? next : o)) }));
  };
  const move = (e) => {
    if (grab.current) { drag(e); return; }
    if (!draft) return;
    const [x, y] = pointAt(e, draft.type === "pen");
    if (draft.type === "pen") { setDraft((d) => ({ ...d, points: [...d.points, [x, y]] })); return; }
    const [x2, y2] = ended.has(draft.type) ? level(x, y, draft.x1, draft.y1) : [x, y];
    setDraft((d) => ({ ...d, x2, y2 }));
  };
  const finish = () => {
    if (grab.current) {
      const { before, went } = grab.current;
      if (went) { setPast((list) => [...list.slice(-59), before]); setFuture([]); }
      grab.current = null;
      return;
    }
    if (!draft) return;
    const least = small ? 0.04 : 0.2;
    const b = boxed.has(draft.type) ? boxOf(draft) : null;
    if (draft.type === "pen" ? draft.points.length > 1 : b ? b.w > least && b.h > least : lengthOf(draft) > least) {
      add(draft);
      if (draft.type === "room") setWords("");
    }
    setDraft(null);
  };
  const onKey = (e) => {
    const go = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") { e.preventDefault(); if (e.shiftKey) redo(); else undo(); }
    else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") { e.preventDefault(); redo(); }
    else if (picked && go) { e.preventDefault(); change(shapes.map((s) => (s.id === chosen ? moved(s, go[0] * snapStep, go[1] * snapStep) : s))); }
    else if (picked && (e.key === "Delete" || e.key === "Backspace")) { e.preventDefault(); remove(chosen); }
    else if (e.key === "Escape") setChosen(null);
  };

  const [rl, rw] = [parseFloat(room.l), parseFloat(room.w)];
  const fits = rl > 0 && rw > 0 && rl <= wide && rw <= tall;
  const addRoom = () => {
    // First free place on the sheet, row by row; the corner when it is full.
    const taken = shapes.filter((s) => s.type === "room").map(boxOf);
    const free = (x, y) => taken.every((b) => x + rl <= b.x + 0.01 || x >= b.x + b.w - 0.01 || y + rw <= b.y + 0.01 || y >= b.y + b.h - 0.01);
    let at = [0, 0];
    search: for (let y = Math.min(0.5, tall - rw); y + rw <= tall + 0.01; y += 0.25)
      for (let x = Math.min(0.5, wide - rl); x + rl <= wide + 0.01; x += 0.25)
        if (free(x, y)) { at = [x, y]; break search; }
    add({ type: "room", x1: at[0], y1: at[1], x2: at[0] + rl, y2: at[1] + rw, text: roomName() });
    setWords("");
  };
  const begin = ([, size, make]) => {
    change(make(t).map((s, i) => ({ color: colors[0][0], thick: 4, ...s, id: i + 1 })));
    setPlan((p) => ({ ...p, sheet: size }));
    setGroup(size === "3" ? "front" : "living");
    setTool("select");
    setChosen(null);
  };

  const rooms = shapes.filter((s) => s.type === "room").map((s) => ({ ...s, ...boxOf(s) }));
  const area = rooms.reduce((sum, r) => sum + r.w * r.h, 0);
  const walls = shapes.filter((s) => s.type === "wall").reduce((sum, s) => sum + lengthOf(s), 0) + rooms.reduce((sum, r) => sum + 2 * (r.w + r.h), 0);
  const items = shapes.filter((s) => s.type === "item" && symbols[s.kind]);

  const picture = async () => {
    const copied = svgRef.current.cloneNode(true);
    copied.querySelectorAll("[data-tool]").forEach((n) => n.remove());
    copied.setAttribute("width", W);
    copied.setAttribute("height", H);
    const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copied)], { type: "image/svg+xml" }));
    const image = new Image();
    image.src = url;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = W * 2;
    canvas.height = H * 2;
    canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
    URL.revokeObjectURL(url);
    return canvas;
  };
  const toCalculator = () => {
    const old = remember.get("rooms", {});
    remember.set("rooms", {
      rates: old.rates || {},
      rooms: rooms.map((r, i) => ({ id: i + 1, name: r.text, l: String(Number(r.w.toFixed(2))), w: String(Number(r.h.toFixed(2))), h: "3", open: "4" })),
    });
    navigate("/material-calculator-qatar");
  };
  const message = (links) => [
    t(["Hello Ehan Tech, please quote for my drawing.", "مرحباً إيهان تيك، أرجو عرض سعر لرسمتي."]),
    `${t(["Order no.", "رقم الطلب"])}: ${number}`,
    "",
    ...rooms.map((r) => `${r.text}: ${format(r.w, 2)} × ${format(r.h, 2)} ${t(M)}`),
    ...(rooms.length ? [`${t(["Total area", "المساحة الكلية"])}: ${format(area, 1)} ${t(M2)}`] : []),
    ...items.map((s) => `${t(symbols[s.kind].label)}: ${format(s.w * 100, 0)} × ${format(s.h * 100, 0)} ${t(CM)}`),
    ...(links ? ["", `${t(["Drawing", "الرسم"])}:`, ...links] : []),
  ].join("\n");

  const lines = useMemo(() => {
    const small10 = small ? 0.1 : 0.5;
    const each = (length) => Array.from({ length: Math.floor(length / small10 + 0.001) + 1 }, (_, i) => i);
    const main = small ? 5 : 2;
    return (
      <g data-tool={small ? "" : undefined}>
        {each(wide).map((i) => <line key={`x${i}`} x1={i * small10 * k} x2={i * small10 * k} y1="0" y2={H} stroke={i % main ? "#EEF0F2" : "#D5DADF"} strokeWidth="1.5" />)}
        {each(tall).map((i) => <line key={`y${i}`} y1={i * small10 * k} y2={i * small10 * k} x1="0" x2={W} stroke={i % main ? "#EEF0F2" : "#D5DADF"} strokeWidth="1.5" />)}
      </g>
    );
  }, [k, small, tall, wide]);

  const frame = picked && frameOf(picked);
  const dot = (x, y, part, label, blue) => (
    <g key={part} onPointerDown={(e) => take(e, picked, part)} className="cursor-pointer" aria-label={t(label)}>
      <circle cx={x} cy={y} r="30" fill="transparent" />
      <circle cx={x} cy={y} r="11" fill={blue ? "#14627A" : "#fff"} stroke="#14627A" strokeWidth="4" />
    </g>
  );
  const cmField = (label, key) => <NumberField key={key} label={label} unit={CM} value={String(straight(picked[key] * 100))} onChange={(v) => { const n = parseFloat(v) / 100; if (n > 0 && n <= 60) edit({ [key]: straight(n) }); }} />;
  const setLength = (v) => {
    const n = parseFloat(v) / 100;
    const now = lengthOf(picked);
    if (!(n > 0) || !now) return;
    edit({ x2: straight(picked.x1 + ((picked.x2 - picked.x1) * n) / now), y2: straight(picked.y1 + ((picked.y2 - picked.y1) * n) / now) });
  };

  return (
    <div className="border border-gray-200 rounded bg-white">
      <div className="p-4 sm:p-5 border-b border-gray-200">
        <p className="text-sm font-medium text-gray-700">{t(["Start from a ready drawing", "ابدأ من رسم جاهز"])}</p>
        <div className="mt-2 flex gap-2 overflow-x-auto no-scrollbar">
          {starters.map((s) => <button key={s[0][0]} type="button" onClick={() => begin(s)} className="shrink-0 min-h-[40px] px-4 rounded-full border border-gray-300 bg-white text-sm font-semibold text-gray-700 hover:border-maroon hover:text-maroon">{t(s[0])}</button>)}
        </div>
      </div>

      <div className="flex flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_340px]">
        {/* Phones keep the drawing in view while the options below it are used. */}
        <div className="stay lg:sticky lg:top-24 lg:self-start min-w-0 bg-limestone p-2 sm:p-5">
          <div role="group" aria-label={t(["Drawing tools", "أدوات الرسم"])} className="mb-2 flex lg:flex-wrap gap-1.5 overflow-x-auto no-scrollbar">
            {tools.map(([key, label, Icon]) => (
              <button key={key} type="button" aria-pressed={tool === key} onClick={() => { setTool(key); if (key !== "select") setChosen(null); }} className={`shrink-0 min-w-[58px] min-h-[50px] px-2 rounded-md border text-xs font-semibold flex flex-col items-center justify-center gap-1 ${tool === key ? "bg-maroon border-maroon text-white" : "bg-white border-gray-300 text-ink hover:border-maroon"}`}>
                <Icon size={15} aria-hidden="true" /> {t(label)}
              </button>
            ))}
          </div>
          <div className={`max-h-[46dvh] lg:max-h-none ${zoom > 1 ? "overflow-auto" : "overflow-hidden"} ring-1 ring-black/10`}>
            <svg
              ref={svgRef}
              viewBox={`0 0 ${W} ${H}`}
              direction={isArabic ? "rtl" : "ltr"}
              role="application"
              tabIndex={0}
              aria-label={t([`Drawing with ${shapes.length} parts. Choose a part, then use the arrow keys to move it.`, `رسم فيه ${shapes.length} أجزاء. اختر جزءاً ثم استخدم الأسهم لتحريكه.`])}
              className={`block h-auto max-w-none bg-white select-none ${tool === "hand" ? "cursor-grab" : `touch-none ${tool === "select" ? "" : "cursor-crosshair"}`}`}
              style={{ width: `${zoom * 100}%` }}
              onKeyDown={onKey}
              onPointerDown={start}
              onPointerMove={move}
              onPointerUp={finish}
              onPointerCancel={() => { setDraft(null); finish(); }}
            >
              <rect width={W} height={H} fill="#fff" />
              {under && <image href={under} width={W} height={H} opacity="0.45" preserveAspectRatio="xMidYMid meet" />}
              {lines}
              {shapes.map((s) => (
                <g key={s.id} onPointerDown={tool === "erase" ? (e) => { e.stopPropagation(); remove(s.id); } : tool === "select" ? (e) => take(e, s) : undefined} style={tool === "erase" || tool === "select" ? { cursor: tool === "select" ? "move" : "pointer" } : undefined}>
                  <DrawingShape s={s} k={k} small={small} />
                </g>
              ))}
              {draft && <DrawingShape s={{ ...draft, color, fill, thick: Number(thick) }} k={k} small={small} />}
              {picked && tool === "select" && (
                <g data-tool="">
                  {picked.type === "item" ? (
                    <g transform={`translate(${picked.x * k} ${picked.y * k}) rotate(${picked.turn || 0})`}>
                      <rect x={(-picked.w * k) / 2} y={(-picked.h * k) / 2} width={picked.w * k} height={picked.h * k} fill="none" stroke="#14627A" strokeWidth="2.5" strokeDasharray="8 6" pointerEvents="none" />
                      <line x1="0" y1={(-picked.h * k) / 2} x2="0" y2={(-picked.h * k) / 2 - 42} stroke="#14627A" strokeWidth="2.5" />
                      {dot(0, (-picked.h * k) / 2 - 42, "turn", ["Turn", "تدوير"], true)}
                      {dot((picked.w * k) / 2, (picked.h * k) / 2, "size", ["Size", "الحجم"])}
                    </g>
                  ) : picked.x2 === undefined ? (
                    <rect x={frame.x * k - 14} y={frame.y * k - 26} width={Math.max(frame.w * k, 60) + 28} height={frame.h * k + 40} transform={picked.type === "text" ? "translate(-32 0)" : undefined} fill="none" stroke="#14627A" strokeWidth="2.5" strokeDasharray="8 6" pointerEvents="none" />
                  ) : (
                    <>{dot(picked.x1 * k, picked.y1 * k, "1", ["First end", "الطرف الأول"])}{dot(picked.x2 * k, picked.y2 * k, "2", ["Second end", "الطرف الثاني"])}</>
                  )}
                </g>
              )}
            </svg>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <button type="button" disabled={!past.length} onClick={undo} aria-label={t(["Undo", "تراجع"])} className={iconButton}><FaUndo size={14} aria-hidden="true" /></button>
            <button type="button" disabled={!future.length} onClick={redo} aria-label={t(["Redo", "إعادة"])} className={iconButton}><FaRedo size={14} aria-hidden="true" /></button>
            <button type="button" disabled={zoom <= 1} onClick={() => setZoom(zoom - 0.5)} aria-label={t(["Zoom out", "تصغير"])} className={iconButton}><FaSearchMinus size={14} aria-hidden="true" /></button>
            <button type="button" disabled={zoom >= 4} onClick={() => setZoom(zoom + 0.5)} aria-label={t(["Zoom in", "تكبير"])} className={iconButton}><FaSearchPlus size={14} aria-hidden="true" /></button>
            {picked && (
              <>
                <button type="button" onClick={copy} aria-label={t(["Copy", "نسخ"])} className={iconButton}><FaClone size={14} aria-hidden="true" /></button>
                <button type="button" onClick={() => remove(chosen)} aria-label={t(["Delete", "حذف"])} className={iconButton}><FaTrashAlt size={14} aria-hidden="true" /></button>
              </>
            )}
            <button type="button" disabled={!shapes.length} onClick={() => { change([]); setChosen(null); }} className={`${plainButton} ms-auto !px-3`}>{t(["Clear", "مسح الكل"])}</button>
          </div>
          <p className="hidden lg:block mt-3 text-sm text-gray-600">
            {small ? t(["Each square is 10 cm. Your drawing is kept in this browser.", "كل مربع 10 سم. يُحفظ الرسم في هذا المتصفح."]) : t(["Each dark square is 1 metre. Your drawing is kept in this browser.", "كل مربع داكن يساوي متراً واحداً. يُحفظ الرسم في هذا المتصفح."])}
          </p>
        </div>

        <div className="p-4 sm:p-5 flex flex-col gap-6 min-w-0 lg:border-s border-gray-200">
          {picked && (
            <div className="rounded-md border border-[#14627A]/40 bg-[#14627A]/5 p-4 flex flex-col gap-3">
              <h3 className="font-bold text-ink flex items-center gap-2"><FaArrowsAlt size={13} aria-hidden="true" /> {picked.type === "item" ? t(symbols[picked.kind]?.label || "") : t(tools.find(([key]) => key === picked.type)?.[1] || "")}</h3>
              {(picked.type === "text" || picked.type === "room") && <TextField label={["Text", "النص"]} value={picked.text} maxLength={60} onChange={(text) => edit({ text })} />}
              {picked.type === "text" && <SelectField label={["Letter size", "حجم الخط"]} value={String(picked.size || 24)} options={[["18", ["Small", "صغير"]], ["24", ["Normal", "عادي"]], ["36", ["Large", "كبير"]], ["56", ["Very large", "كبير جداً"]]]} onChange={(v) => edit({ size: Number(v) })} />}
              {picked.type === "item" && (
                <>
                  <div className="grid grid-cols-2 gap-3">{cmField(["Width", "العرض"], "w")}{cmField(symbols[picked.kind]?.front ? ["Height", "الارتفاع"] : ["Depth", "العمق"], "h")}</div>
                  <button type="button" onClick={() => edit({ turn: ((picked.turn || 0) + 90) % 360 })} className={plainButton}><FaRedo size={13} aria-hidden="true" /> {t(["Turn 90°", "تدوير 90°"])}</button>
                </>
              )}
              {ended.has(picked.type) && <NumberField label={["Length", "الطول"]} unit={CM} value={String(Math.round(lengthOf(picked) * 1000) / 10)} onChange={setLength} />}
              {boxed.has(picked.type) && (
                <div className="grid grid-cols-2 gap-3">
                  {[["Width", "العرض"], ["Height", "الارتفاع"]].map((label, i) => {
                    const b = boxOf(picked);
                    return <NumberField key={i} label={label} unit={CM} value={String(Math.round((i ? b.h : b.w) * 1000) / 10)} onChange={(v) => { const n = parseFloat(v) / 100; if (n > 0) edit(i ? { y1: b.y, y2: straight(b.y + n) } : { x1: b.x, x2: straight(b.x + n) }); }} />;
                  })}
                </div>
              )}
              <Dots list={colors} value={picked.color} onChange={(v) => edit({ color: v })} label={["Line colour", "لون الخط"]} />
              {!ended.has(picked.type) && picked.type !== "text" && <Dots list={fills} value={picked.fill || ""} onChange={(v) => edit({ fill: v })} label={["Fill", "التعبئة"]} />}
              <div className="grid grid-cols-2 gap-2">
                <button type="button" onClick={() => reorder(true)} className={`${plainButton} !px-2 text-sm`}><FaArrowUp size={12} aria-hidden="true" /> {t(["To the front", "للأمام"])}</button>
                <button type="button" onClick={() => reorder(false)} className={`${plainButton} !px-2 text-sm`}><FaArrowDown size={12} aria-hidden="true" /> {t(["To the back", "للخلف"])}</button>
              </div>
            </div>
          )}

          <div>
            <h3 className="font-bold text-ink">{t(["Add furniture and parts", "أضف الأثاث والأجزاء"])}</h3>
            <div className="mt-2 flex gap-1.5 overflow-x-auto no-scrollbar lg:flex-wrap">
              {symbolGroups.map((g) => <button key={g.key} type="button" aria-pressed={group === g.key} onClick={() => setGroup(g.key)} className={`shrink-0 min-h-[38px] px-3 rounded-full border text-sm font-semibold ${group === g.key ? "bg-maroon border-maroon text-white" : "bg-white border-gray-300 text-gray-700"}`}>{t(g.label)}</button>)}
            </div>
            <div className="mt-3 grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-3 gap-2 lg:max-h-[300px] lg:overflow-y-auto">
              {symbolGroups.find((g) => g.key === group).items.map(([key, label]) => (
                <button key={key} type="button" onClick={() => addItem(key)} className="p-2 rounded-md border border-gray-200 bg-white text-xs leading-tight text-ink hover:border-maroon hover:text-maroon">
                  <SymbolIcon kind={key} />
                  <span className="mt-1 block">{t(label)}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="font-bold text-ink">{t(["Pen and colours", "القلم والألوان"])}</h3>
            <Dots list={colors} value={color} onChange={setColor} label={["Line colour", "لون الخط"]} />
            <Dots list={fills} value={fill} onChange={setFill} label={["Fill", "التعبئة"]} />
            <SelectField label={["Line", "الخط"]} value={thick} options={[["2", ["Thin", "رفيع"]], ["4", ["Normal", "عادي"]], ["8", ["Thick", "سميك"]], ["14", ["Very thick", "سميك جداً"]]]} onChange={setThick} />
          </div>

          <div className="flex flex-col gap-3">
            <TextField label={["Room name or text", "اسم الغرفة أو النص"]} value={words} maxLength={60} onChange={setWords} />
            {tool === "text" && <p className="text-sm text-gray-600">{t(["Type the text here, then press on the drawing to place it.", "اكتب النص هنا ثم اضغط على الرسم لوضعه."])}</p>}
            {!small && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <NumberField label={["Length", "الطول"]} unit={M} value={room.l} onChange={(v) => setRoom((r) => ({ ...r, l: v }))} />
                  <NumberField label={["Width", "العرض"]} unit={M} value={room.w} onChange={(v) => setRoom((r) => ({ ...r, w: v }))} />
                </div>
                <button type="button" onClick={addRoom} disabled={!fits} className={`${plainButton} w-full`}><FaPlus size={12} aria-hidden="true" /> {t(["Add room by size", "أضف غرفة بالمقاس"])}</button>
                {!fits && <p className="text-sm text-red-700">{t([`The room must fit on the sheet, ${sheet} x ${format(tall, 0)} m.`, `يجب أن تناسب الغرفة الورقة بمقاس ${sheet} × ${format(tall, 0)} م.`])}</p>}
              </>
            )}
            <SelectField label={["What are you drawing?", "ماذا ترسم؟"]} value={sheet} options={sheets} onChange={(v) => { setPlan((p) => ({ ...p, sheet: v })); if (v === "3") setGroup("front"); }} />
            <div className="flex flex-wrap gap-2">
              <FileButton onFile={async (file) => { try { setUnder((await photoToCanvas(file, 1400)).toDataURL("image/jpeg", 0.8)); } catch { setUnder(null); } }}><FaImage size={14} aria-hidden="true" /> {t(["Draw over a photo", "ارسم فوق صورة"])}</FileButton>
              {under && <button type="button" onClick={() => setUnder(null)} className={plainButton}>{t(["Remove the photo", "إزالة الصورة"])}</button>}
            </div>
          </div>

          {!small && (
            <dl aria-live="polite">
              {[[["Rooms", "الغرف"], rooms.length, ""], [["Floor area", "مساحة الأرضية"], format(area, 1), t(M2)], [["Wall length", "طول الجدران"], format(walls, 1), t(M)]].map(([label, value, unit]) => (
                <div key={label[0]} className="flex justify-between gap-3 py-2 border-t border-gray-200">
                  <dt className="text-gray-600">{t(label)}</dt>
                  <dd className="font-semibold text-maroon"><bdi dir="ltr">{value}</bdi> {unit}</dd>
                </div>
              ))}
            </dl>
          )}
          <div className="flex flex-col gap-3">
            <button type="button" onClick={async () => download(await toBlob(await picture()), `${number}-drawing.png`)} disabled={!shapes.length} className={primaryButton}>
              <FaDownload size={14} aria-hidden="true" /> {t(["Save the picture", "حفظ الصورة"])}
            </button>
            {rooms.length > 0 && <button type="button" onClick={toCalculator} className={plainButton}>{t(["Calculate materials", "احسب المواد"])}</button>}
            <SendOrder
              number={number}
              message={message}
              check={() => shapes.length > 0}
              pictures={async () => [{ canvas: await picture(), name: `${number}-drawing` }]}
              subject={t([`Quotation request ${number}`, `طلب عرض سعر ${number}`])}
              whatsappLabel={["Ask for a quote", "اطلب عرض سعر"]}
              emailLabel={["Ask by email", "اطلب بالبريد"]}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default DrawingPad;
