import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FaArrowDown, FaArrowsAlt, FaArrowUp, FaClone, FaCube, FaDoorOpen, FaDownload, FaEraser, FaFont, FaHandPaper, FaImage, FaLongArrowAltRight, FaMinus,
  FaMousePointer, FaPencilAlt, FaPlus, FaRedo, FaRegCircle, FaRegSquare, FaRulerHorizontal, FaSearchMinus, FaSearchPlus, FaSlash, FaTrashAlt, FaUndo, FaWindowMaximize,
} from "react-icons/fa";
import { format } from "./calculators";
import DrawingShape, { FloorPatterns, SymbolIcon, boxOf, floorings, isSolid, lengthOf, textBox } from "./DrawingShape";
import { starters, symbolGroups, symbols } from "./drawingSymbols";
import { readDxf, roomsFrom } from "./homeDxf";
import { Slider } from "./controls";
import { orderNumber } from "./orderPhotos";
import { findWalls } from "./planTrace";
import { openPicture } from "./redesign";
import SendOrder from "./SendOrder";
import { FileButton, NumberField, SelectField, TextField, download, photoError, photoToCanvas, plainButton, primaryButton, remember, toBlob } from "./ui";
import { isArabic, t } from "../i18n";

const ProductMaker = lazy(() => import("./ProductMaker"));

const W = 1200;
const H = 800;
const M = ["m", "م"];
const M2 = ["m²", "م²"];
const CM = ["cm", "سم"];

const tools = [
  ["select", ["Move", "تحريك"], FaMousePointer],
  ["product", ["My product", "منتجي"], FaCube],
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
const fills = [["", ["No fill", "بدون تعبئة"]], ["#E9D8BE", ["Beige", "بيج"]], ["#B98A5A", ["Wood", "خشبي"]], ["#C9D7E2", ["Light blue", "أزرق فاتح"]], ["#CBDDC4", ["Light green", "أخضر فاتح"]], ["#E7C3CC", ["Pink", "وردي"]], ["#D7D9DC", ["Grey", "رمادي"]], ["#FFFFFF", ["White", "أبيض"]], ["#8A5A34", ["Dark wood", "خشب داكن"]], ["#F1D98A", ["Yellow", "أصفر"]], ["#B26A4F", ["Brick", "طوبي"]], ["#7FB6C9", ["Water", "مائي"]], ["#4A4744", ["Dark", "داكن"]]];
const sheets = [["3", ["Furniture, 3 m wide", "أثاث، عرض 3 م"]], ["6", ["Room, 6 m wide", "غرفة، عرض 6 م"]], ["12", ["Home, 12 m wide", "منزل، عرض 12 م"]], ["24", ["Building, 24 m wide", "مبنى، عرض 24 م"]], ["48", ["Site, 48 m wide", "موقع، عرض 48 م"]]];
const ended = new Set(["wall", "door", "window", "line", "dashed", "arrow", "measure"]);
const boxed = new Set(["room", "box", "oval"]);
const straight = (n) => Number(n.toFixed(3));

/** Where a shape is, for the frame round the chosen one. */
const frameOf = (s) => {
  if (isSolid(s)) return { x: s.x - s.w / 2, y: s.y - s.h / 2, w: s.w, h: s.h };
  if (s.type === "pen") {
    const [xs, ys] = [s.points.map((p) => p[0]), s.points.map((p) => p[1])];
    return { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
  }
  if (s.type === "text") return { x: s.x1, y: s.y1, w: 0, h: 0 };
  return boxOf(s);
};
const moved = (s, dx, dy) => {
  if (isSolid(s)) return { ...s, x: straight(s.x + dx), y: straight(s.y + dy) };
  if (s.type === "pen") return { ...s, points: s.points.map(([x, y]) => [x + dx, y + dy]) };
  if (s.type === "text") return { ...s, x1: s.x1 + dx, y1: s.y1 + dy };
  return { ...s, x1: straight(s.x1 + dx), y1: straight(s.y1 + dy), x2: straight(s.x2 + dx), y2: straight(s.y2 + dy) };
};

/** A shape with everything that stands on it, and on that. */
const familyOf = (shapes, id) => {
  const all = new Set([id]);
  for (let before = 0; before !== all.size;) { before = all.size; for (const s of shapes) if (all.has(s.on)) all.add(s.id); }
  return all;
};
/** The product under the middle of a thing that is dropped, or nothing. */
const under1 = (shapes, s) => {
  const [x, y] = s.type === "text" ? [s.x1, s.y1] : [s.x, s.y];
  return [...shapes].reverse().find((o) => {
    if (!["own", "plan"].includes(o.type) || o.id === s.id || (s.type !== "text" && o.w * o.h < s.w * s.h)) return false;
    const a = (-(o.turn || 0) * Math.PI) / 180, [dx, dy] = [x - o.x, y - o.y];
    return Math.abs(dx * Math.cos(a) - dy * Math.sin(a)) <= o.w / 2 + 0.05 && Math.abs(dx * Math.sin(a) + dy * Math.cos(a)) <= o.h / 2 + 0.05;
  })?.id;
};
const isPicture = (v) => typeof v === "string" && /^data:image\/(png|jpeg|webp);base64,[a-z0-9+/=]+$/i.test(v);

const iconButton = `${plainButton} !px-0 w-11`;
const Dots = ({ list, value, onChange, label }) => (
  <div role="group" aria-label={t(label)} className="flex flex-wrap gap-2">
    {list.map(([v, name]) => (
      <button key={v || "none"} type="button" title={t(name)} aria-label={t(name)} aria-pressed={value === v} onClick={() => onChange(v)} className={`w-9 h-9 rounded-full border border-black/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-maroon ${value === v ? "ring-2 ring-offset-2 ring-maroon" : ""}`} style={v ? { backgroundColor: v } : { background: "linear-gradient(135deg,#fff 46%,#c22 46% 54%,#fff 54%)" }} />
    ))}
    <input type="color" aria-label={t(["Any colour", "أي لون"])} value={value || "#ffffff"} onChange={(e) => onChange(e.target.value)} className="w-11 h-9 rounded border border-gray-300 bg-white" />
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
  const [under, setUnder] = useState(null); // a plan of the customer: { canvas, href, ratio, real (width in m), fade }, kept for this visit only
  const [problem, setProblem] = useState(null);
  const [search, setSearch] = useState("");
  const [swap, setSwap] = useState(false); // a thing from the library takes the place of the chosen one
  const [words, setWords] = useState("");
  const [room, setRoom] = useState({ l: "5", w: "4" });
  const [number] = useState(orderNumber);
  const svgRef = useRef(null);
  const grab = useRef(null);
  const lastKey = useRef([null, 0]);
  const heavy = useMemo(() => shapes.reduce((n, s) => n + (s.href?.length || 0), 0) > 4e6, [shapes]);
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
  /** Like change, but a row of quick changes of one thing is one step back. */
  const changeSoon = (next, key) => {
    const [was, when] = lastKey.current;
    if (key && was === key && Date.now() - when < 1200) setPlan((p) => ({ ...p, shapes: next }));
    else change(next);
    lastKey.current = [key, Date.now()];
  };
  const edit = (changes) => change(shapes.map((s) => (s.id === chosen ? { ...s, ...changes } : s)));
  const soon = (changes) => changeSoon(shapes.map((s) => (s.id === chosen ? { ...s, ...changes } : s)), `${chosen} ${Object.keys(changes)}`);
  const remove = (id) => { const gone = familyOf(shapes, id); change(shapes.filter((s) => !gone.has(s.id))); setChosen(null); };
  const copy = () => {
    const [first, all] = [nextId(), familyOf(shapes, chosen)];
    const list = shapes.filter((s) => all.has(s.id)), newOf = new Map(list.map((s, i) => [s.id, first + i]));
    change([...shapes, ...list.map((s) => ({ ...moved(s, snapStep * 3, snapStep * 3), id: newOf.get(s.id), ...(s.on && { on: newOf.get(s.on) || s.on }) }))]);
    setChosen(newOf.get(chosen));
  };
  const reorder = (up) => {
    const all = familyOf(shapes, chosen);
    const [these, rest] = [shapes.filter((s) => all.has(s.id)), shapes.filter((s) => !all.has(s.id))];
    change(up ? [...rest, ...these] : [...these, ...rest]);
  };
  const roomName = () => words.trim() || t([`Room ${shapes.filter((s) => s.type === "room").length + 1}`, `غرفة ${shapes.filter((s) => s.type === "room").length + 1}`]);
  const addItem = (kind) => {
    const { w, h } = symbols[kind];
    if (swap && picked?.type === "item") {
      // The same kind of thing keeps its size; anything else comes in its own.
      const alike = symbolGroups.find((g) => g.items.some(([key]) => key === picked.kind))?.items.some(([key]) => key === kind) && Math.abs(w / h - picked.w / picked.h) < 0.6;
      edit({ kind, ...(!alike && { w, h }) });
      return;
    }
    // Things too big for the sheet are made to fit, so they can always be reached.
    const scale = Math.min(1, (wide * 0.9) / w, (tall * 0.9) / h);
    const n = shapes.filter((s) => s.type === "item").length % 5;
    setChosen(add({ type: "item", kind, x: straight(wide / 2 + n * snapStep * 2), y: straight(tall / 2 + n * snapStep * 2), w: straight(w * scale), h: straight(h * scale), turn: 0 }));
    setTool("select");
  };

  /* The customer's own products, pictures and words. */
  let own = picked;
  for (let i = 0; own && own.type !== "own" && i < 4; i++) { const { on } = own; own = on && shapes.find((s) => s.id === on); }
  const above = own && shapes.find((s) => s.type === "plan" && s.of === own.id);
  /** Puts a changed product back, with its view from above when it has one or its shape needs one. */
  const putMake = async (id, make, { show, key, list = shapes, from } = {}) => {
    const { planFrom } = await import("./ownProduct");
    const [w, h] = make.size.map((n) => straight(n / 100));
    const was = list.find((s) => s.id === id);
    const old = list.find((s) => s.type === "plan" && s.of === id);
    const wanted = show ?? Boolean(old || make.form);
    const view = planFrom(make);
    const shares = make.grid?.cols || [], sum = shares.reduce((a, b) => a + b, 0);
    const cols = shares.slice(1).map((_, i) => straight(shares.slice(0, i + 1).reduce((a, b) => a + b, 0) / sum));
    const plan = wanted && { ...(old || { type: "plan", of: id, on: id, id: Math.max(id, ...list.map((s) => s.id)) + 1, x: was.x, turn: 0 }), ...view, cols, y: old ? straight(old.y - old.h / 2 + view.h / 2) : straight(was.y + h / 2 + view.h / 2 + 0.35) };
    // The foot of the product stays where it was, so a higher one grows upwards.
    const next = list.map((s) => (s.id === id ? { ...s, make, w, h, y: from ? s.y : straight(s.y + s.h / 2 - h / 2) } : s.id === old?.id && plan ? plan : s)).filter((s) => plan || s.id !== old?.id);
    const whole = plan && !old ? [...next, plan] : next;
    const needW = Math.max(w, view.w), needH = h + (plan ? view.h + 0.8 : 0);
    const size = needW > wide * 0.92 || needH > tall * 0.95 ? sheets.map(([v]) => Number(v)).find((v) => v * 0.92 >= needW && (v * H * 0.95) / W >= needH) || 48 : wide;
    // A bigger sheet grows on every side, so the drawing stays in the middle.
    const by = Math.max(0, (size - wide) / 2);
    changeSoon(by ? whole.map((s) => moved(s, by, (by * H) / W - (plan && !old ? view.h / 2 : 0))) : whole, key && `${id} ${key}`);
    if (by) setPlan((p) => ({ ...p, sheet: String(size) }));
  };
  const newProduct = (make) => {
    const id = nextId(), [w, h] = make.size.map((n) => straight(n / 100));
    const room0 = shapes.length ? wide : 0;
    const size = Math.max(room0, sheets.map(([v]) => Number(v)).find((v) => v * 0.8 >= w && (v * H * 0.75) / W >= h) || 48);
    const shape = { type: "own", id, make, w, h, turn: 0, x: size / 2, y: straight((size * H) / W / 2 - (shapes.length ? 0 : h * 0.1)), color: colors[0][0] };
    change([...shapes, shape]);
    setPlan((p) => ({ ...p, sheet: String(size) }));
    setChosen(id);
    setTool("select");
  };
  const putOn = (shape) => {
    const base = shape.top ? above : own, { top, ...clean } = shape; // eslint-disable-line no-unused-vars
    const n = shapes.filter((s) => s.on && s.on === base?.id).length % 4;
    const back = top && base.deep ? base.deep / 2 - base.h / 2 : 0; // on a top, along the back
    const at = base ? [base.x + n * 0.08, base.y + back + n * 0.06] : [wide / 2 + n * snapStep * 2, tall / 2 + n * snapStep * 2];
    setChosen(add({ ...clean, ...(clean.type === "text" ? { x1: straight(at[0]), y1: straight(at[1] - (base ? base.h * 0.32 : 0)) } : { x: straight(at[0]), y: straight(at[1]), turn: 0 }), ...(base && { on: base.id }) }));
    setTool("select");
  };
  const putExtra = (kind, top) => {
    const { w, h } = symbols[kind], base = top ? above : own;
    const scale = base ? Math.min(1, (base.w * 0.9) / w, ((top && base.deep ? Math.min(base.deep, base.h) : base.h) * 0.9) / h) : 1;
    putOn({ type: "item", kind, top, w: straight(w * scale), h: straight(h * scale), fill: "#FFFFFF", color: colors[0][0] });
  };
  const putPicture = async (file) => {
    setProblem(null);
    try {
      const clear = /png|webp/.test(file.type);
      const canvas = await photoToCanvas(file, clear ? 640 : 900);
      const href = clear ? canvas.toDataURL("image/png") : canvas.toDataURL("image/jpeg", 0.82);
      const w = Math.min((own?.w || wide) * 0.4, ((own?.h || tall) * 0.5 * canvas.width) / canvas.height);
      putOn({ type: "picture", href, w: straight(w), h: straight((w * canvas.height) / canvas.width) });
    } catch { setProblem(photoError); }
  };
  const putText = () => putOn({ type: "text", text: words.trim() || t(["My text", "نصي"]), size: 32 });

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
    grab.current = { s, part, from: pointAt(e, true), before: shapes, went: false, all: familyOf(shapes, s.id) };
    setChosen(s.id);
  };
  const start = (e) => {
    if (e.button || ["hand", "erase", "product"].includes(tool)) return;
    if (tool === "select") { setChosen(null); return; }
    const [x, y] = pointAt(e, tool === "pen");
    if (tool === "text") {
      setChosen(add({ type: "text", x1: x, y1: y, text: words.trim() || t(["My text", "نصي"]), size: 32, ...(under1(shapes, { type: "text", x1: x, y1: y }) && { on: under1(shapes, { type: "text", x1: x, y1: y }) }) }));
      setWords("");
      setTool("select");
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
      const a = (Math.atan2(free[1] - (s.y ?? s.y1), free[0] - (s.x ?? s.x1)) * 180) / Math.PI + 90;
      next = { ...s, turn: (Math.round(a / 5) * 5 + 360) % 360 };
    } else if (part === "letters") {
      const far = ([x0, y0]) => Math.hypot(x0 - s.x1, y0 - s.y1);
      next = { ...s, size: Math.round(Math.min(Math.max(((s.size || 24) * far(free)) / Math.max(far(from), 0.01), 10), 260)) };
    } else if (part === "size") {
      // Measured along the item's own sides, so it works at any angle.
      const a = (-(s.turn || 0) * Math.PI) / 180;
      const [dx, dy] = [free[0] - s.x, free[1] - s.y];
      const side = (n) => Math.max(small ? 0.02 : 0.1, straight(Math.round((Math.abs(n) * 2) / snapStep) * snapStep));
      next = { ...s, w: side(dx * Math.cos(a) - dy * Math.sin(a)), h: side(dx * Math.sin(a) + dy * Math.cos(a)) };
      if (s.type === "picture" && !s.free) { const by = Math.max(next.w / s.w, next.h / s.h); next = { ...next, w: straight(s.w * by), h: straight(s.h * by) }; }
    } else {
      const other = part === "1" ? [s.x2, s.y2] : [s.x1, s.y1];
      const [ex, ey] = ended.has(s.type) ? level(x, y, ...other) : [x, y];
      next = { ...s, [`x${part}`]: ex, [`y${part}`]: ey };
    }
    grab.current.went = true;
    grab.current.next = next;
    const { all, before } = grab.current;
    // What stands on a product goes along with it.
    const [gx, gy] = [(next.x ?? next.x1) - (s.x ?? s.x1), (next.y ?? next.y1) - (s.y ?? s.y1)];
    const along = part === "move" && all.size > 1 ? new Map(before.filter((o) => all.has(o.id) && o.id !== s.id).map((o) => [o.id, moved(o, gx, gy)])) : null;
    setPlan((p) => ({ ...p, shapes: p.shapes.map((o) => (o.id === s.id ? next : along?.get(o.id) || o)) }));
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
      const { before, went, next, part, s } = grab.current;
      grab.current = null;
      if (went) {
        setPast((list) => [...list.slice(-59), before]);
        setFuture([]);
        if (part === "move" && (["item", "picture", "text"].includes(s.type))) {
          const on = under1(before, next);
          setPlan((p) => ({ ...p, shapes: p.shapes.map((o) => (o.id === s.id ? { ...o, on } : o)) }));
        }
        // Its real size follows the drawing, and it is drawn again for that size.
        if (part === "size" && s.type === "own") {
          lastKey.current = [`${s.id} drag`, Date.now()];
          putMake(s.id, { ...next.make, size: [Math.round(next.w * 1000) / 10, Math.round(next.h * 1000) / 10] }, { list: shapes, key: "drag", from: true });
        }
      }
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
    else if (picked && go) { e.preventDefault(); const all = familyOf(shapes, chosen); change(shapes.map((s) => (all.has(s.id) ? moved(s, go[0] * snapStep, go[1] * snapStep) : s))); }
    else if (picked && (e.key === "Delete" || e.key === "Backspace")) { e.preventDefault(); remove(chosen); }
    else if (e.key === "Escape") setChosen(null);
  };

  /* A plan or design of the customer: a picture lies under the drawing, a DXF becomes shapes at once. */
  const sheetFor = (real, ratio) => sheets.map(([v]) => Number(v)).find((v) => v >= real - 0.01 && (v * H) / W >= real * ratio - 0.01) || 48;
  const place = (next) => { setUnder(next); setPlan((p) => ({ ...p, sheet: String(sheetFor(next.real, next.ratio)) })); };
  const openPlan = async (file) => {
    setProblem(null);
    try {
      if (/\.dxf$/i.test(file.name)) {
        const { lines } = roomsFrom(readDxf(await file.text()));
        const wideAs = Math.max(...lines.flat().map((q) => q[0])) / 100;
        const tallAs = Math.max(...lines.flat().map((q) => q[1])) / 100;
        const size = sheetFor(wideAs, tallAs / Math.max(wideAs, 0.1));
        const [x0, y0] = [(size - wideAs) / 2, ((size * H) / W - tallAs) / 2];
        change(lines.slice(0, 1500).map((l, i) => { const at = l.map(([x, y]) => [straight(x / 100 + x0), straight(y / 100 + y0)]); return { id: i + 1, color: colors[0][0], fill: "", thick: 2, ...(at.length === 2 ? { type: "line", x1: at[0][0], y1: at[0][1], x2: at[1][0], y2: at[1][1] } : { type: "pen", points: at }) }; }));
        setPlan((p) => ({ ...p, sheet: String(size) }));
        setUnder(null);
      } else {
        const canvas = await openPicture(file, photoToCanvas);
        place({ canvas, href: canvas.toDataURL("image/jpeg", 0.82), ratio: canvas.height / canvas.width, real: small ? 2.4 : 12, fade: 0.5 });
      }
      setTool("select");
      setChosen(null);
    } catch { setProblem(/\.dxf$/i.test(file.name) ? ["This DXF file could not be read. Save it again as a text (ASCII) DXF.", "تعذر قراءة ملف DXF. احفظه مجدداً بصيغة DXF نصية (ASCII)."] : photoError); }
  };
  const [px, py] = under ? [(wide - under.real) / 2, (tall - under.real * under.ratio) / 2] : [0, 0];
  const makeEditable = () => {
    const walls = findWalls(under.canvas);
    if (!walls.length) { setProblem(["No walls were found in this picture. Use a clear, straight picture of the plan, or draw over it with the Wall tool.", "لم نجد جدراناً في هذه الصورة. استخدم صورة واضحة ومستقيمة للمخطط أو ارسم فوقها بأداة الجدار."]); return; }
    setProblem(null);
    const first = nextId();
    change([...shapes, ...walls.map((o, i) => ({ id: first + i, type: "wall", color: colors[0][0], fill: "", thick: 4, x1: straight(px + o.x1 * under.real), y1: straight(py + o.y1 * under.real * under.ratio), x2: straight(px + o.x2 * under.real), y2: straight(py + o.y2 * under.real * under.ratio) }))]);
    setUnder({ ...under, fade: 0.2 });
    setTool("select");
  };
  /** A door or window in the middle of the chosen wall, or in the place of the chosen door or window. */
  const putInWall = (type) => {
    if (picked.type !== "wall") { edit({ type }); return; }
    const long = lengthOf(picked);
    const w = Math.min(type === "door" ? 0.9 : 1.5, long * 0.8);
    const at = (n) => [straight(picked.x1 + ((picked.x2 - picked.x1) * n) / long), straight(picked.y1 + ((picked.y2 - picked.y1) * n) / long)];
    const [[x1, y1], [x2, y2]] = [at((long - w) / 2), at((long + w) / 2)];
    setChosen(add({ type, x1, y1, x2, y2, color: picked.color, fill: "" }));
  };
  const openDrawing = async (file) => { try { const got = JSON.parse(await file.text()); if (got.ehanDrawing !== 1 || !Array.isArray(got.shapes)) throw new Error("other file"); const { cleanMake } = await import("./ownProduct"); const good = got.shapes.map((q) => (q?.type === "own" ? { ...q, make: cleanMake(q.make) } : q)).filter((q) => q && typeof q.type === "string" && (q.type !== "item" || symbols[q.kind]) && (q.type !== "own" || q.make) && (q.type !== "picture" || isPicture(q.href)) && (q.type !== "text" || typeof q.text === "string") && Object.values(q).every((v) => typeof v !== "number" || Number.isFinite(v))).slice(0, 3000); const ids = new Map(good.map((q, i) => [q.id, i + 1])); change(good.map((q, i) => ({ ...q, id: i + 1, on: ids.get(q.on), of: ids.get(q.of) }))); setPlan((p) => ({ ...p, sheet: sheets.some(([v]) => v === got.sheet) ? got.sheet : "12" })); setProblem(null); } catch { setProblem(["This is not a saved drawing from this page.", "هذا الملف ليس رسماً محفوظاً من هذه الصفحة."]); } };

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
    setUnder(null); setSwap(false); setProblem(null);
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
  const owns = shapes.filter((s) => s.type === "own");
  const [products, setProducts] = useState([]);
  useEffect(() => {
    if (!owns.length) { setProducts((was) => (was.length ? [] : was)); return undefined; }
    let here = true;
    Promise.all([import("./describe"), import("./ownProduct")]).then(([{ describe }, { forms, fronts }]) => {
      if (!here) return;
      const skip = [t(["Open button opens", "زر الفتح يفتح"]), t(["Inside", "من الداخل"]), t(["Quantity", "الكمية"])];
      const shape = (m) => [m.front && t(fronts.find(([k]) => k === m.front)[1]), m.form && `${t(forms.find(([k]) => k === m.form)[1])}${["l", "u"].includes(m.form) ? ` (${format(m.side, 0)} ${t(CM)})` : ""}`].filter(Boolean).join(", ");
      setProducts(shapes.filter((s) => s.type === "own").map(({ make }) => [describe({ ...make, type: "product" }).split("\n").filter((line) => !skip.some((w) => line.startsWith(`${w}:`))).join("\n"), shape(make) && `${t(["Shape", "الشكل"])}: ${shape(make)}`].filter(Boolean).join("\n")));
    });
    return () => { here = false; };
  }, [shapes]); // eslint-disable-line react-hooks/exhaustive-deps
  const message = (links) => [
    t(["Hello Ehan Tech, please quote for my drawing.", "مرحباً إيهان تيك، أرجو عرض سعر لرسمتي."]),
    `${t(["Order no.", "رقم الطلب"])}: ${number}`,
    "",
    ...rooms.map((r) => `${r.text}: ${format(r.w, 2)} × ${format(r.h, 2)} ${t(M)}`),
    ...(rooms.length ? [`${t(["Total area", "المساحة الكلية"])}: ${format(area, 1)} ${t(M2)}`] : []),
    ...products.flatMap((d) => ["", d]),
    ...(products.length ? [""] : []),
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

  const wanted = search.trim().toLowerCase();
  const shelf = wanted ? symbolGroups.flatMap((g) => g.items.filter(([key, label]) => `${key} ${label.join(" ")} ${g.label.join(" ")}`.toLowerCase().includes(wanted))).slice(0, 60) : symbolGroups.find((g) => g.key === group).items;
  const frame = picked && frameOf(picked);
  const letters = picked?.type === "text" ? textBox(picked) : null;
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
              <button key={key} type="button" aria-pressed={tool === key} onClick={() => { setTool(key); if (key !== "select") setChosen(null); if (key === "product") document.getElementById("my-product").scrollIntoView({ behavior: "smooth", block: "nearest" }); }} className={`shrink-0 min-w-[58px] min-h-[50px] px-2 rounded-md border text-xs font-semibold flex flex-col items-center justify-center gap-1 ${tool === key ? "bg-maroon border-maroon text-white" : "bg-white border-gray-300 text-ink hover:border-maroon"}`}>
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
              <FloorPatterns k={k} />
              <rect width={W} height={H} fill="#fff" />
              {under && <image href={under.href} x={px * k} y={py * k} width={under.real * k} height={under.real * under.ratio * k} opacity={under.fade} preserveAspectRatio="none" />}
              {lines}
              {shapes.map((s) => (
                <g key={s.id} onPointerDown={tool === "erase" ? (e) => { e.stopPropagation(); remove(s.id); } : tool === "select" ? (e) => take(e, s) : undefined} style={tool === "erase" || tool === "select" ? { cursor: tool === "select" ? "move" : "pointer" } : undefined}>
                  <DrawingShape s={s} k={k} small={small} />
                </g>
              ))}
              {draft && <DrawingShape s={{ ...draft, color, fill, thick: Number(thick) }} k={k} small={small} />}
              {picked && tool === "select" && (
                <g data-tool="">
                  {isSolid(picked) ? (
                    <g transform={`translate(${picked.x * k} ${picked.y * k}) rotate(${picked.turn || 0})`}>
                      <rect x={(-picked.w * k) / 2} y={(-picked.h * k) / 2} width={picked.w * k} height={picked.h * k} fill="none" stroke="#14627A" strokeWidth="2.5" strokeDasharray="8 6" pointerEvents="none" />
                      <line x1="0" y1={(-picked.h * k) / 2} x2="0" y2={(-picked.h * k) / 2 - 42} stroke="#14627A" strokeWidth="2.5" />
                      {dot(0, (-picked.h * k) / 2 - 42, "turn", ["Turn", "تدوير"], true)}
                      {picked.type !== "plan" && dot((picked.w * k) / 2, (picked.h * k) / 2, "size", ["Size", "الحجم"])}
                    </g>
                  ) : picked.type === "text" ? (
                    <g transform={`translate(${picked.x1 * k} ${picked.y1 * k}) rotate(${picked.turn || 0})`}>
                      <rect x={-letters.w / 2 - 14} y={-letters.h / 2 - 8} width={letters.w + 28} height={letters.h + 16} fill="none" stroke="#14627A" strokeWidth="2.5" strokeDasharray="8 6" pointerEvents="none" />
                      <line x1="0" y1={-letters.h / 2 - 8} x2="0" y2={-letters.h / 2 - 46} stroke="#14627A" strokeWidth="2.5" />
                      {dot(0, -letters.h / 2 - 46, "turn", ["Turn", "تدوير"], true)}
                      {dot(letters.w / 2 + 14, letters.h / 2 + 8, "letters", ["Letter size", "حجم الخط"])}
                    </g>
                  ) : picked.x2 === undefined ? (
                    <rect x={frame.x * k - 14} y={frame.y * k - 26} width={Math.max(frame.w * k, 60) + 28} height={frame.h * k + 40} fill="none" stroke="#14627A" strokeWidth="2.5" strokeDasharray="8 6" pointerEvents="none" />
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
            <button type="button" disabled={!shapes.length} onClick={() => { change([]); setChosen(null); setUnder(null); }} className={`${plainButton} ms-auto !px-3`}>{t(["Clear", "مسح الكل"])}</button>
          </div>
          <p className="hidden lg:block mt-3 text-sm text-gray-600">
            {small ? t(["Each square is 10 cm. Your drawing is kept in this browser.", "كل مربع 10 سم. يُحفظ الرسم في هذا المتصفح."]) : t(["Each dark square is 1 metre. Your drawing is kept in this browser.", "كل مربع داكن يساوي متراً واحداً. يُحفظ الرسم في هذا المتصفح."])}
          </p>
        </div>

        <div className="p-4 sm:p-5 flex flex-col gap-6 min-w-0 lg:border-s border-gray-200">
          {problem && <p role="alert" className="text-red-700">{t(problem)}</p>}
          {heavy && <p role="status" className="text-amber-800">{t(["There are many pictures. Press “Save to change later” so that nothing is lost.", "الصور كثيرة. اضغط «احفظ للتعديل لاحقاً» حتى لا يضيع شيء."])}</p>}
          {picked && picked.type !== "own" && (
            <div className="rounded-md border border-[#14627A]/40 bg-[#14627A]/5 p-4 flex flex-col gap-3">
              <h3 className="font-bold text-ink flex items-center gap-2"><FaArrowsAlt size={13} aria-hidden="true" /> {picked.type === "item" ? t(symbols[picked.kind]?.label || "") : t({ plan: ["View from above", "المنظر من الأعلى"], picture: ["Picture", "صورة"] }[picked.type] || tools.find(([key]) => key === picked.type)?.[1] || "")}</h3>
              {(picked.type === "text" || picked.type === "room") && <TextField label={["Text", "النص"]} value={picked.text} maxLength={picked.type === "text" ? 300 : 60} rows={picked.type === "text" ? 2 : undefined} onChange={(text) => soon({ text })} />}
              {picked.type === "text" && (
                <>
                  <Slider label={["Letter size", "حجم الخط"]} min={10} max={200} step={1} value={picked.size || 24} onChange={(size) => soon({ size })} />
                  <SelectField label={["Letters", "نوع الخط"]} value={picked.font || ""} options={[["", ["Modern", "حديث"]], ["serif", ["Classic", "كلاسيكي"]], ["hand", ["Handwriting", "خط اليد"]]]} onChange={(font) => edit({ font })} />
                  <div className="grid grid-cols-2 gap-2">
                    <button type="button" aria-pressed={picked.bold !== false} onClick={() => edit({ bold: picked.bold === false })} className={`${plainButton} !px-2`}>{picked.bold === false ? t(["Make it bold", "اجعله عريضاً"]) : t(["Normal weight", "خط عادي"])}</button>
                    <button type="button" onClick={() => edit({ turn: ((picked.turn || 0) + 90) % 360 })} className={`${plainButton} !px-2`}><FaRedo size={13} aria-hidden="true" /> {t(["Turn 90°", "تدوير 90°"])}</button>
                  </div>
                  <Dots list={fills} value={picked.back || ""} onChange={(back) => soon({ back })} label={["Colour behind the text", "اللون خلف النص"]} />
                </>
              )}
              {picked.type === "picture" && (
                <>
                  <div className="grid grid-cols-2 gap-3">{cmField(["Width", "العرض"], "w")}{cmField(["Height", "الارتفاع"], "h")}</div>
                  <div className="grid grid-cols-2 gap-2">
                    <button type="button" onClick={() => edit({ turn: ((picked.turn || 0) + 90) % 360 })} className={`${plainButton} !px-2`}><FaRedo size={13} aria-hidden="true" /> {t(["Turn 90°", "تدوير 90°"])}</button>
                    <button type="button" aria-pressed={Boolean(picked.flip)} onClick={() => edit({ flip: !picked.flip })} className={`${plainButton} !px-2`}>{t(["Mirror", "عكس"])}</button>
                    <button type="button" aria-pressed={Boolean(picked.round)} onClick={() => edit({ round: !picked.round })} className={`${plainButton} !px-2`}>{picked.round ? t(["Square corners", "زوايا قائمة"]) : t(["Make it round", "اجعلها دائرية"])}</button>
                    <button type="button" aria-pressed={Boolean(picked.frame)} onClick={() => edit({ frame: !picked.frame })} className={`${plainButton} !px-2`}>{picked.frame ? t(["No frame", "بدون إطار"]) : t(["Frame", "إطار"])}</button>
                    <button type="button" aria-pressed={Boolean(picked.free)} onClick={() => edit({ free: !picked.free })} className={`${plainButton} !px-2 col-span-2`}>{picked.free ? t(["Keep its proportions", "حافظ على النسب"]) : t(["Stretch it freely", "مدّها بحرية"])}</button>
                  </div>
                  <Slider label={["How clear", "الوضوح"]} min={0.1} max={1} value={picked.fade || 1} onChange={(fade) => soon({ fade })} />
                </>
              )}
              {picked.type === "item" && (
                <>
                  <div className="grid grid-cols-2 gap-3">{cmField(["Width", "العرض"], "w")}{cmField(symbols[picked.kind]?.front ? ["Height", "الارتفاع"] : ["Depth", "العمق"], "h")}</div>
                  <div className="grid grid-cols-2 gap-2">
                    <button type="button" onClick={() => edit({ turn: ((picked.turn || 0) + 90) % 360 })} className={`${plainButton} !px-2`}><FaRedo size={13} aria-hidden="true" /> {t(["Turn 90°", "تدوير 90°"])}</button>
                    <button type="button" aria-pressed={Boolean(picked.flip)} onClick={() => edit({ flip: !picked.flip })} className={`${plainButton} !px-2`}>{t(["Mirror", "عكس"])}</button>
                  </div>
                  <button type="button" aria-pressed={swap} onClick={() => setSwap(!swap)} className={swap ? primaryButton : plainButton}>{swap ? t(["Now choose from the library below", "اختر الآن من المكتبة بالأسفل"]) : t(["Change it for another", "استبدله بآخر"])}</button>
                </>
              )}
              {["wall", "door", "window"].includes(picked.type) && (
                <div className="grid grid-cols-2 gap-2">
                  {[["door", ["Door here", "باب هنا"], FaDoorOpen], ["window", ["Window here", "نافذة هنا"], FaWindowMaximize]].filter(([type]) => type !== picked.type).map(([type, label, Icon]) => <button key={type} type="button" onClick={() => putInWall(type)} className={`${plainButton} !px-2`}><Icon size={14} aria-hidden="true" /> {t(label)}</button>)}
                  {picked.type !== "wall" && <button type="button" onClick={() => edit({ x1: picked.x2, y1: picked.y2, x2: picked.x1, y2: picked.y1 })} className={`${plainButton} !px-2`}>{t(["Turn it over", "اقلبه"])}</button>}
                </div>
              )}
              {["room", "box"].includes(picked.type) && <SelectField label={["Floor", "الأرضية"]} value={picked.floor || ""} options={floorings} onChange={(floor) => edit({ floor })} />}
              {ended.has(picked.type) && <NumberField label={["Length", "الطول"]} unit={CM} value={String(Math.round(lengthOf(picked) * 1000) / 10)} onChange={setLength} />}
              {boxed.has(picked.type) && (
                <div className="grid grid-cols-2 gap-3">
                  {[["Width", "العرض"], ["Height", "الارتفاع"]].map((label, i) => {
                    const b = boxOf(picked);
                    return <NumberField key={i} label={label} unit={CM} value={String(Math.round((i ? b.h : b.w) * 1000) / 10)} onChange={(v) => { const n = parseFloat(v) / 100; if (n > 0) edit(i ? { y1: b.y, y2: straight(b.y + n) } : { x1: b.x, x2: straight(b.x + n) }); }} />;
                  })}
                </div>
              )}
              {picked.type !== "plan" && <Dots list={colors} value={picked.color} onChange={(v) => soon({ color: v })} label={picked.type === "text" ? ["Text colour", "لون النص"] : ["Line colour", "لون الخط"]} />}
              {!ended.has(picked.type) && !["text", "picture"].includes(picked.type) && <Dots list={fills} value={picked.fill || ""} onChange={(v) => soon({ fill: v })} label={["Fill", "التعبئة"]} />}
              <div className="grid grid-cols-2 gap-2">
                <button type="button" onClick={() => reorder(true)} className={`${plainButton} !px-2 text-sm`}><FaArrowUp size={12} aria-hidden="true" /> {t(["To the front", "للأمام"])}</button>
                <button type="button" onClick={() => reorder(false)} className={`${plainButton} !px-2 text-sm`}><FaArrowDown size={12} aria-hidden="true" /> {t(["To the back", "للخلف"])}</button>
              </div>
            </div>
          )}
          <div id="my-product" className="rounded-md border-2 border-maroon p-4 flex flex-col gap-3 scroll-mt-28">
            <h3 className="text-lg font-bold text-ink flex items-center gap-2"><FaCube size={16} aria-hidden="true" className="text-maroon" /> {t(["Make your own product", "اصنع منتجك الخاص"])}</h3>
            {own || tool === "product" ? (
              <Suspense fallback={<p className="text-gray-600">{t(["Opening…", "جارٍ الفتح…"])}</p>}>
                <ProductMaker key={own?.id || "new"} make={own?.make || null} above={Boolean(above)} onNew={newProduct} onChange={(changes, key) => putMake(own.id, { ...own.make, ...changes }, { key })} onAbove={(show) => putMake(own.id, own.make, { show })} onExtra={putExtra} onPicture={putPicture} onText={putText} />
              </Suspense>
            ) : (
              <>
                <p className="text-sm text-gray-700">{t(["Choose the type, shape and size, then rows, columns, shelves, sink and colours. Drag it anywhere on the drawing.", "اختر النوع والشكل والمقاس ثم الصفوف والأعمدة والرفوف والحوض والألوان، واسحبه إلى أي مكان على الرسم."])}</p>
                <button type="button" onClick={() => { setTool("product"); setChosen(null); }} className={primaryButton}>{t(["Start", "ابدأ"])}</button>
                {owns.length > 0 && <div className="flex flex-wrap gap-2">{owns.map((s, i) => <button key={s.id} type="button" onClick={() => { setChosen(s.id); setTool("select"); }} className={`${plainButton} !px-3 text-sm`}>{t([`Change product ${i + 1}`, `عدّل المنتج ${i + 1}`])}</button>)}</div>}
              </>
            )}
            {!own && (
              <div className="flex flex-wrap gap-2 border-t border-gray-200 pt-3">
                <FileButton onFile={putPicture} className={plainButton}><FaImage size={14} aria-hidden="true" /> {t(["Add a picture", "أضف صورة"])}</FileButton>
                <button type="button" onClick={putText} className={plainButton}><FaFont size={13} aria-hidden="true" /> {t(["Add text", "أضف نصاً"])}</button>
              </div>
            )}
          </div>
          <div className="rounded-md border border-maroon/30 bg-maroon/5 p-4 flex flex-col gap-3">
            <h3 className="font-bold text-ink">{t(["Your own plan or design", "مخططك أو تصميمك"])}</h3>
            <p className="text-sm text-gray-700">{under ? t(["Set its real width, then make the walls editable. After that every wall, door and window can be moved, changed or removed.", "حدّد العرض الحقيقي ثم حوّل الجدران إلى أجزاء قابلة للتعديل، وبعدها يمكنك تحريك أو تغيير أو حذف أي جدار أو باب أو نافذة."]) : t(["Open a picture, PDF or DXF of a plan. Its walls become parts you can change.", "افتح صورة أو PDF أو DXF للمخطط، وتتحول جدرانه إلى أجزاء يمكنك تغييرها."])}</p>
            {under && (
              <>
                <div className="grid grid-cols-2 gap-3 items-end">
                  <NumberField label={["Real width", "العرض الحقيقي"]} unit={M} value={String(under.real)} onChange={(v) => { const n = parseFloat(v); if (n >= 0.3 && n <= 48) place({ ...under, real: n }); }} />
                  <label className="block text-sm font-medium text-gray-700">{t(["How clear", "الوضوح"])}<input type="range" min="0.05" max="1" step="0.05" value={under.fade} onChange={(e) => setUnder({ ...under, fade: Number(e.target.value) })} className="mt-3 w-full accent-maroon" /></label>
                </div>
                <button type="button" onClick={makeEditable} className={primaryButton}>{t(["Make the walls editable", "اجعل الجدران قابلة للتعديل"])}</button>
              </>
            )}
            <div className="flex flex-wrap gap-2">
              <FileButton accept="image/*,application/pdf,.dxf" onFile={openPlan} className={under ? plainButton : primaryButton}><FaImage size={14} aria-hidden="true" /> {under ? t(["Another one", "ملف آخر"]) : t(["Open my plan", "افتح مخططي"])}</FileButton>
              {under && <button type="button" onClick={() => setUnder(null)} className={plainButton}>{t(["Remove the picture", "إزالة الصورة"])}</button>}
              <Link to="/redesign-photo-qatar" className={plainButton}>{t(["Change a photo of a room", "غيّر صورة غرفة"])}</Link>
            </div>
          </div>

          <div>
            <h3 className="font-bold text-ink">{t(["Add furniture and parts", "أضف الأثاث والأجزاء"])}</h3>
            <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} aria-label={t(["Search the library", "ابحث في المكتبة"])} placeholder={t([`Search ${Object.keys(symbols).length} things`, `ابحث في ${Object.keys(symbols).length} عنصراً`])} className="mt-2 w-full min-h-[42px] px-3 rounded-md border border-gray-300" />
            <div className="mt-2 flex gap-1.5 overflow-x-auto no-scrollbar lg:flex-wrap">
              {!search.trim() && symbolGroups.map((g) => <button key={g.key} type="button" aria-pressed={group === g.key} onClick={() => setGroup(g.key)} className={`shrink-0 min-h-[38px] px-3 rounded-full border text-sm font-semibold ${group === g.key ? "bg-maroon border-maroon text-white" : "bg-white border-gray-300 text-gray-700"}`}>{t(g.label)}</button>)}
            </div>
            <div className="mt-3 grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-3 gap-2 max-h-[320px] overflow-y-auto relative">
              {shelf.map(([key, label]) => (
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
            {tool === "text" && <p className="text-sm text-gray-600">{t(["Press on the drawing where the text should be, then write it.", "اضغط على الرسم حيث تريد النص ثم اكتبه."])}</p>}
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
            <div className="flex flex-wrap gap-2">
              <button type="button" disabled={!shapes.length} onClick={() => download(new Blob([JSON.stringify({ ehanDrawing: 1, sheet, shapes })], { type: "application/json" }), `${number}-drawing.json`)} className={`${plainButton} flex-1`}>{t(["Save to change later", "احفظ للتعديل لاحقاً"])}</button>
              <FileButton accept=".json,application/json" onFile={openDrawing} className={`${plainButton} flex-1`}>{t(["Open a saved one", "افتح رسماً محفوظاً"])}</FileButton>
            </div>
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
