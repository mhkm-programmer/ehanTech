import { Suspense, lazy, useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react";
import { FaArrowsAlt, FaArrowsAltV, FaCamera, FaClone, FaDoorOpen, FaDownload, FaExpandArrowsAlt, FaFolderOpen, FaImage, FaMinus, FaObjectGroup, FaPlus, FaRedo, FaSave, FaTimes, FaTrash, FaUndo, FaVideo } from "react-icons/fa";
import { createModelStage, places } from "./modelStage";
import { MOST, boundsOfAll, copyParts, cutList, innerBoards, joinParts, lookOf, newId, pushPull, readModel, repeatParts, restOn, snapBy, splitPart, stretch, turnAll, wholeSize } from "./modelParts";
import { library } from "./modelLibrary";
import { sets } from "./modelSets";
import { restyle } from "./modelStyles";
import ProductShelf from "./ProductShelf";
import ModelEdit, { CM, partName, round, small } from "./ModelEdit";
import StyleRow from "./StyleRow";
import FloatPreview from "./FloatPreview";
import SendOrder from "./SendOrder";
import { orderNumber } from "./orderPhotos";
import { FileButton, ShareButton, TextField, download, photoError, photoToCanvas, primaryButton, remember, toBlob } from "./ui";
import { Tick } from "./controls";
import { t } from "../i18n";

const ModelFilm = lazy(() => import("./ModelFilm"));

const views = [["corner", ["3D", "ثلاثي الأبعاد"], [0.75, 0.55, 1]], ["front", ["Front", "أمام"], [0, 0.02, 1]], ["side", ["Side", "جانب"], [1, 0.02, 0.01]], ["back", ["Back", "خلف"], [-0.6, 0.4, -1]], ["top", ["Top", "أعلى"], [0, 1, 0.01]]];
const tools = [
  ["move", ["Move", "تحريك"], FaArrowsAlt, ["Drag a product over the floor. Tap it again to choose one part of it.", "اسحب المنتج على الأرض، واضغط عليه مرة أخرى لاختيار قطعة منه."]],
  ["lift", ["Raise", "رفع"], FaArrowsAltV, ["Drag it up or down.", "اسحبه للأعلى أو للأسفل."]],
  ["pull", ["Push and pull", "دفع وسحب"], FaExpandArrowsAlt, ["Drag any side to make it longer, wider or higher.", "اسحب أي جانب لتطويله أو توسيعه أو رفعه."]],
  ["open", ["Open", "فتح"], FaDoorOpen, ["Tap a door, drawer or lid to open or close it.", "اضغط على باب أو درج أو غطاء لفتحه أو إغلاقه."]],
];
const tabs = [["add", ["Products", "المنتجات"]], ["edit", ["Change", "تعديل"]], ["show", ["Picture and video", "الصورة والفيديو"]], ["order", ["Order", "الطلب"]]];
const chip = (on) => `min-h-[44px] inline-flex items-center gap-2 px-3.5 rounded-md border text-sm font-semibold transition-colors ${on ? "bg-maroon border-maroon text-white" : "bg-white border-gray-300 text-gray-800 hover:border-maroon hover:text-maroon"}`;
/** A product from the library: its parts merged, with its name on them. */
const productOf = (parts, name, by) => copyParts(parts, by, name ? newId("g") : undefined).map((p) => (name ? { ...p, of: name } : p));
/** The product or room a link to this page asks for, as in ?design=kitchen. */
const asked = () => {
  const key = new URLSearchParams(window.location.search).get("design");
  const [, , name, make] = library.find(([k]) => k === key) || [];
  const [, , whole] = sets.find(([k]) => k === key) || [];
  return make ? productOf(make(), name) : whole ? copyParts(whole()) : null;
};
const first = () => { const [, , name, make] = library.find(([key]) => key === "wardrobe"); return productOf(make(), name); };

/** Undo and redo; edits in a row with the same key count as one. */
const reducer = (state, action) => {
  const { past, now, future } = state;
  if (action.type === "undo") return past.length ? { past: past.slice(0, -1), now: past.at(-1), future: [now, ...future] } : state;
  if (action.type === "redo") return future.length ? { past: [...past, now], now: future[0], future: future.slice(1) } : state;
  const next = action.edit(now);
  if (next === now) return state;
  if (action.key && action.key === state.key) return { ...state, now: next, future: [] };
  return { past: [...past.slice(-79), now], now: next, future: [], key: action.key };
};

/** Building any product: choose from the library, change the parts, see it real, order it. */
const ModelMaker = () => {
  const [history, dispatch] = useReducer(reducer, null, () => {
    let parts = null;
    try { parts = readModel(JSON.stringify(remember.get("model", null))); } catch { /* nothing kept yet */ }
    const wanted = asked();
    // What was made before stays one Undo away.
    if (wanted) return { past: parts?.length ? [parts] : [], now: wanted, future: [] };
    return { past: [], now: parts?.length ? parts : first(), future: [] };
  });
  const parts = history.now;
  const [ids, setIds] = useState([]); // the parts that are chosen
  const [several, setSeveral] = useState(false); // each tap adds to what is chosen
  const [tool, setTool] = useState("move");
  const [tab, setTab] = useState("add");
  const [open, setOpen] = useState([]); // doors, drawers and lids that are open
  const [place, setPlace] = useState(() => remember.get("model-place", "studio"));
  const [photo, setPhoto] = useState(null); // the visitor's own background
  const [edges, setEdges] = useState(false);
  const [failed, setFailed] = useState(false);
  const [problem, setProblem] = useState(null);
  const [progress, setProgress] = useState(null); // of the realistic picture
  const [real, setReal] = useState(null); // { blob, url }
  const [who, setWho] = useState({ name: "", notes: "", qty: "1" });
  const [number] = useState(orderNumber);
  const root = useRef(null);
  const host = useRef(null);
  const stage = useRef(null);
  const drag = useRef(null);
  const drags = useRef(0);
  const chosen = useMemo(() => parts.filter((p) => ids.includes(p.id)), [parts, ids]);
  const [w, h, d] = wholeSize(parts);
  // Small things such as mugs are moved and measured in millimetres.
  const step = Math.max(w, h, d) < 60 ? 0.1 : 1;
  const list = useMemo(() => cutList(parts), [parts]);
  const leaves = useMemo(() => [...new Set(parts.filter((p) => p.opens && p.leaf).map((p) => p.leaf))], [parts]);
  // Merged parts are one line in the list of what is in the design, single parts one each.
  const things = useMemo(() => {
    const all = new Map();
    for (const p of parts) { const key = p.group || p.id; all.set(key, [...(all.get(key) || []), p]); }
    return [...all.entries()];
  }, [parts]);
  const thingName = (all) => (all.length > 1 ? t(all[0].of || ["Merged product", "منتج مدمج"]) : partName(all[0]));

  useEffect(() => {
    try {
      stage.current = createModelStage(host.current);
    } catch {
      setFailed(true); // no WebGL on this device
      return undefined;
    }
    const watcher = new ResizeObserver(() => stage.current?.resize());
    watcher.observe(host.current);
    return () => { watcher.disconnect(); stage.current.dispose(); stage.current = null; };
  }, []);
  useEffect(() => { stage.current?.show(parts, ids); }, [parts, ids]);
  useEffect(() => { if (!drag.current) stage.current?.follow(); }, [w, h, d]);
  const touched = history.past.length > 0;
  useEffect(() => { if (touched) remember.set("model", { ehanModel: 1, parts }); }, [parts, touched]);
  useEffect(() => { stage.current?.open(open); }, [open]);
  useEffect(() => { stage.current?.outline(edges); }, [edges]);
  useEffect(() => { stage.current?.setPlace(place, photo); remember.set("model-place", place); }, [place, photo]);
  useEffect(() => () => { if (real) URL.revokeObjectURL(real.url); }, [real]);
  useEffect(() => { if (window.location.search.includes("design=")) window.history.replaceState(window.history.state, "", window.location.pathname); }, []);
  const look = useCallback((from) => requestAnimationFrame(() => { stage.current?.resize(); stage.current?.look(from); }), []);
  useEffect(() => { look(views[0][2]); }, [look]);

  const edit = (change, key) => { setProblem(null); dispatch({ edit: change, key }); };
  /** Puts other parts in the place of the chosen ones. */
  const swap = (next, key) => { edit((all) => { const at = new Map(next.map((p) => [p.id, p])); return all.map((p) => at.get(p.id) || p); }, key && `${ids.join()} ${key}`); };
  const change = (make, key) => swap(chosen.map(make), key);
  const insert = (made, without = []) => {
    if (parts.length + made.length - without.length > MOST) { setProblem(["This design has too many parts. Save it and start another.", "عدد القطع كبير جداً. احفظ التصميم وابدأ تصميماً آخر."]); return false; }
    edit((all) => [...all.filter((p) => !without.includes(p.id)), ...made]);
    return true;
  };
  const choose = (next) => { setIds(next); if (next.length) setTab("edit"); };
  const add = (made, name) => {
    // Beside what is there, standing on the floor: what was made before stays.
    const [min, max] = boundsOfAll(made);
    const right = parts.length ? boundsOfAll(parts)[1][0] : 0;
    const size = max[0] - min[0];
    const by = parts.length ? right - min[0] + Math.min(Math.max(size * 0.15, 1), 30) : 0;
    const next = productOf(made, name, [round(by), 0, 0]);
    if (!insert(next)) return;
    setIds(next.map((p) => p.id));
    look(views[0][2]);
  };
  const begin = (next) => { edit(() => next); setIds([]); setOpen([]); look(views[0][2]); };
  const copy = () => {
    const size = wholeSize(chosen);
    const made = copyParts(chosen, [round(size[0] + Math.min(Math.max(size[0] * 0.1, 1), 20)), 0, 0]);
    if (insert(made)) setIds(made.map((p) => p.id));
  };
  const drop = (gone) => { edit((all) => all.filter((p) => !gone.includes(p.id))); setIds((was) => was.filter((id) => !gone.includes(id))); };
  const remove = () => drop(ids);
  const merge = () => {
    const [group, of] = [newId("g"), chosen.find((p) => p.of)?.of || ["Merged product", "منتج مدمج"]];
    change((p) => ({ ...p, group, of }));
  };
  const separate = () => { change(({ group, ...p }) => p); setIds([]); }; // eslint-disable-line no-unused-vars
  const join = () => { const one = joinParts(chosen); if (insert([one], ids)) setIds([one.id]); };
  const settle = () => { const y = restOn(chosen, parts.filter((p) => !ids.includes(p.id))) - boundsOfAll(chosen)[0][1]; change((p) => ({ ...p, at: [p.at[0], p.at[1] + y, p.at[2]] })); };
  const setOpens = (opens) => {
    const main = chosen.find((p) => p.opens) || [...chosen].sort((a, b) => b.size[0] * b.size[1] * b.size[2] - a.size[0] * a.size[1] * a.size[2])[0];
    const leaf = main.leaf || newId("l");
    edit((all) => all.map((p) => {
      if (ids.includes(p.id)) return { ...p, leaf: opens ? leaf : undefined, opens: opens && p.id === main.id ? opens : undefined };
      return p.leaf === leaf ? { ...p, opens: undefined } : p;
    }));
    if (opens) setOpen((was) => [...new Set([...was, leaf])]); // shows at once how it opens
  };
  const grid = ({ way, ...by }) => {
    if (way === "copy") { insert(repeatParts(chosen, by)); return; }
    if (way === "boards") { insert(innerBoards(chosen, by)); return; }
    const pieces = splitPart(chosen[0], by);
    if (!pieces) setProblem(["The pieces would be too small. Use fewer, or a smaller gap.", "ستكون الأجزاء صغيرة جداً. قلّل العدد أو الفراغ."]);
    else if (insert(pieces, ids)) setIds(pieces.map((p) => p.id));
  };
  const all = (part) => (part.group ? parts.filter((p) => p.group === part.group).map((p) => p.id) : [part.id]);

  /* The finger on the design */
  const onDown = (e) => {
    const s = stage.current;
    if (!s || e.button || drag.current || progress !== null) return;
    const hit = s.pick(e);
    const part = hit && parts.find((p) => p.id === hit.id);
    const start = { x: e.clientX, y: e.clientY, pointer: e.pointerId, part };
    s.controls.enabled = !hit || tool === "open";
    if (!hit || tool === "open") { drag.current = { ...start, turning: true }; return; }
    s.canvas.setPointerCapture(e.pointerId);
    const more = several || e.shiftKey || e.ctrlKey || e.metaKey;
    const whole = all(part);
    let next = ids;
    let tap = null; // what a tap without a drag chooses instead
    if (more) next = whole.every((id) => ids.includes(id)) ? ids.filter((id) => !whole.includes(id)) : [...new Set([...ids, ...whole])];
    else if (!ids.includes(part.id)) next = ids.length === 1 && part.group && parts.find((p) => p.id === ids[0])?.group === part.group ? [part.id] : whole;
    else if (ids.length > 1) tap = [part.id];
    choose(next);
    const moving = parts.filter((p) => next.includes(p.id));
    drags.current += 1;
    drag.current = { ...start, tap, hit, moving, key: `drag ${drags.current}`, from: s.onLevel(e, hit.point.y) };
    if (tool === "pull" && moving.length) tint(moving, hit);
  };
  /** What push and pull works on: the side of one part, or of the space merged parts take. */
  const faceOf = (moving, hit) => {
    if (moving.length === 1) return [moving[0], hit.axis, hit.side];
    const [min, max] = boundsOfAll(moving);
    return [{ size: max.map((n, i) => n - min[i]), at: [(min[0] + max[0]) / 2, min[1], (min[2] + max[2]) / 2], turn: 0 }, hit.whole.axis, hit.whole.side];
  };
  const tint = (moving, hit) => stage.current.tint(...faceOf(moving, hit));
  const onMove = (e) => {
    const [s, g] = [stage.current, drag.current];
    if (!s || !g || g.turning || g.pointer !== e.pointerId || !g.moving.length) return;
    if (!g.moved && Math.hypot(e.clientX - g.x, e.clientY - g.y) < 5) return;
    g.moved = true;
    const { hit, moving } = g;
    const even = (n) => Math.round(n / step) * step;
    const shift = (by) => moving.map((p) => ({ ...p, at: p.at.map((n, i) => n + by[i]) }));
    let next;
    if (tool === "move") {
      const at = s.onLevel(e, hit.point.y);
      if (!at || !g.from || at.distanceTo(g.from) > 3000) return;
      const by = [even(at.x - g.from.x), 0, even(at.z - g.from.z)];
      const close = snapBy(shift(by), parts.filter((p) => !moving.some((m) => m.id === p.id)), step * 4);
      next = shift(by.map((n, i) => n + close[i]));
    } else if (tool === "lift") {
      const up = even(s.along(e, hit.point, s.outward(moving[0], 1, 1)));
      next = shift([0, Math.max(up, -boundsOfAll(moving)[0][1]), 0]);
    } else {
      const [box, axis, side] = faceOf(moving, hit);
      const by = s.along(e, hit.point, s.outward(box, axis, side));
      next = moving.length === 1 ? [pushPull(moving[0], axis, side, by, step)] : stretch(moving, axis, Math.max(even(box.size[axis] + by), step), -side);
      tint(next, hit);
    }
    const at = new Map(next.map((p) => [p.id, p]));
    dispatch({ edit: (every) => every.map((p) => at.get(p.id) || p), key: g.key });
  };
  const onUp = (e) => {
    const g = drag.current;
    if (!g || g.pointer !== e.pointerId) return;
    const tapped = e.type === "pointerup" && Math.hypot(e.clientX - g.x, e.clientY - g.y) < 5;
    if (g.turning && tapped) {
      // A tap beside the design lets go of what is chosen; turning the view does not.
      if (!g.part) setIds([]);
      else if (leaves.includes(g.part.leaf)) setOpen((was) => (was.includes(g.part.leaf) ? was.filter((l) => l !== g.part.leaf) : [...was, g.part.leaf]));
    } else if (tapped && g.tap) setIds(g.tap);
    drag.current = null;
    if (stage.current) { stage.current.controls.enabled = true; stage.current.tint(null); }
  };
  const onKey = (e) => {
    const way = { ArrowLeft: [-1, 0, 0], ArrowRight: [1, 0, 0], ArrowUp: [0, 0, -1], ArrowDown: [0, 0, 1], PageUp: [0, 1, 0], PageDown: [0, -1, 0] }[e.key];
    const held = e.ctrlKey || e.metaKey;
    const key = e.key.toLowerCase();
    if (chosen.length && way) {
      e.preventDefault();
      const low = boundsOfAll(chosen)[0][1];
      const by = [way[0] * step, Math.max(way[1] * step, -low), way[2] * step];
      change((p) => ({ ...p, at: p.at.map((n, i) => n + by[i]) }), "keys");
    } else if (chosen.length && (e.key === "Delete" || e.key === "Backspace")) { e.preventDefault(); remove(); }
    else if (e.key === "Escape") setIds([]);
    else if (held && key === "z") { e.preventDefault(); dispatch({ type: e.shiftKey ? "redo" : "undo" }); }
    else if (held && key === "y") { e.preventDefault(); dispatch({ type: "redo" }); }
    else if (held && key === "a") { e.preventDefault(); setIds(parts.map((p) => p.id)); }
    else if (held && key === "d" && chosen.length) { e.preventDefault(); copy(); }
  };

  const reopen = async (file) => {
    try {
      begin(readModel(await file.text()));
    } catch {
      setProblem(["This is not a saved 3D design. Choose the .json file you saved from this page.", "هذا الملف ليس تصميماً محفوظاً. اختر ملف json الذي حفظته من هذه الصفحة."]);
    }
  };
  const addPhoto = async (file) => {
    try { setPhoto(await photoToCanvas(file, 1800)); setProblem(null); } catch { setProblem(photoError); }
  };
  const makeReal = async () => {
    const phone = window.innerWidth < 1024;
    setReal(null);
    setProblem(null);
    setProgress(0);
    try {
      const blob = await toBlob(await stage.current.detailed({ long: phone ? 1400 : 2000, times: phone ? 16 : 28, onProgress: setProgress }));
      setReal({ blob, url: URL.createObjectURL(blob) });
    } catch {
      setProblem(["The picture could not be made on this device. Try Save a quick picture.", "تعذر إنشاء الصورة على هذا الجهاز. جرّب حفظ صورة سريعة."]);
    }
    setProgress(null);
  };
  const sizeText = (s) => s.map(round).join(" × ");
  const counted = [...things.reduce((found, [, one]) => { const name = `${thingName(one)}: ${sizeText(wholeSize(one))} ${t(CM)}`; return found.set(name, (found.get(name) || 0) + 1); }, new Map())];
  const lines = list.map(({ part, qty }) => `${qty} × ${partName(part)}: ${sizeText(part.size)} ${t(CM)}, ${t(lookOf(part.look)[1])}${part.look === "paint" || part.colour !== lookOf(part.look)[2] ? ` ${part.colour}` : ""}${part.text ? `, "${part.text.replace(/\n/g, " ")}"` : ""}`);
  const some = (every, most) => [...every.slice(0, most), ...(every.length > most ? [t([`and ${every.length - most} more`, `و${every.length - most} غيرها`])] : [])];
  const message = (links) => [
    t(["Hello Ehan Tech, I designed this in 3D on your website. Please send me a price.", "مرحباً إيهان تيك، صممت هذا بعرض ثلاثي الأبعاد في موقعكم. أرجو إرسال السعر."]),
    `${t(["Order no.", "رقم الطلب"])}: ${number}`,
    "",
    `${t(["Whole size (width × height × depth)", "المقاس الكامل (عرض × ارتفاع × عمق)"])}: ${sizeText([w, h, d])} ${t(CM)}`,
    `${t(["Quantity", "الكمية"])}: ${Math.max(1, Math.round(who.qty) || 1)}`,
    "",
    `${t(["In the design", "محتوى التصميم"])}:`,
    ...some(counted.map(([name, qty]) => `${qty} × ${name}`), 20),
    "",
    `${t(["Parts", "القطع"])}:`,
    ...some(lines, 30),
    ...(who.name.trim() ? ["", `${t(["Name", "الاسم"])}: ${who.name.trim()}`] : []),
    ...(who.notes.trim() ? [`${t(["Notes", "ملاحظات"])}: ${who.notes.trim()}`] : []),
    ...(links ? ["", `${t(["Pictures", "الصور"])}:`, ...links] : []),
  ].join("\n");
  const pictures = () => (stage.current ? [["design", 0], ["front", 1], ["side", 2]].map(([name, i]) => ({ canvas: stage.current.picture(views[i][2]), name: `${number}-${name}` })) : []);
  const active = tools.find(([k]) => k === tool);
  const busy = progress !== null;

  if (failed) return <p role="alert" className="bg-white border border-gray-200 rounded p-6 text-gray-700">{t(["This device or browser cannot show 3D.", "لا يدعم هذا الجهاز أو المتصفح العرض ثلاثي الأبعاد."])}</p>;
  return (
    <>
    <div ref={root} className="flex flex-col lg:grid lg:grid-cols-12 border border-gray-200 rounded overflow-clip bg-white">
      <div className="contents lg:block lg:col-span-7 xl:col-span-8 lg:bg-limestone lg:p-5 min-w-0">
        <div className="stay lg:sticky lg:top-24 min-w-0 bg-limestone p-2 sm:p-3 lg:p-0">
          <div className="flex gap-2 mb-2 relative overflow-x-auto no-scrollbar xl:flex-wrap [&>*]:shrink-0">
            {tools.map(([key, label, Icon]) => <button key={key} type="button" aria-pressed={tool === key} onClick={() => setTool(key)} className={chip(tool === key)}><Icon size={13} aria-hidden="true" /> {t(label)}</button>)}
            <button type="button" aria-label={t(["Undo", "تراجع"])} disabled={!history.past.length} onClick={() => dispatch({ type: "undo" })} className={small}><FaUndo size={13} aria-hidden="true" /></button>
            <button type="button" aria-label={t(["Redo", "إعادة"])} disabled={!history.future.length} onClick={() => dispatch({ type: "redo" })} className={small}><FaRedo size={13} aria-hidden="true" /></button>
            <button type="button" disabled={!chosen.length} onClick={remove} className={small}><FaTrash size={12} aria-hidden="true" /> {t(["Remove", "إزالة"])}</button>
            <button type="button" disabled={!chosen.length} onClick={copy} className={small}><FaClone size={13} aria-hidden="true" /> {t(["Copy", "نسخ"])}</button>
            <button type="button" aria-pressed={several} onClick={() => setSeveral(!several)} className={chip(several)}><FaObjectGroup size={13} aria-hidden="true" /> {t(["Choose several", "اختيار عدة قطع"])}</button>
          </div>
          <div className="relative">
            <div
              ref={host}
              dir="ltr"
              role="application"
              tabIndex={0}
              aria-label={t(["3D design area. Arrow keys move what is chosen; Page Up and Page Down raise and lower it.", "منطقة التصميم. الأسهم تحرك القطعة المحددة، وPage Up وPage Down ترفعها وتخفضها."])}
              onPointerDownCapture={onDown}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerCancel={onUp}
              onKeyDown={onKey}
              className={`w-full h-[38dvh] lg:h-[62vh] rounded overflow-hidden touch-none focus:outline-none focus-visible:ring-2 focus-visible:ring-maroon ${{ lift: "cursor-ns-resize", open: "cursor-pointer" }[tool] || "cursor-grab"}`}
            />
            {!parts.length && <p className="absolute inset-0 grid place-items-center text-gray-700 pointer-events-none">{t(["Choose a product to begin.", "اختر منتجاً للبدء."])}</p>}
          </div>
          <div className="mt-2 flex gap-2 relative overflow-x-auto no-scrollbar [&>*]:shrink-0">
            {leaves.length > 0 && <button type="button" onClick={() => setOpen(open.some((l) => leaves.includes(l)) ? [] : leaves)} className={small}><FaDoorOpen size={14} aria-hidden="true" /> {open.some((l) => leaves.includes(l)) ? t(["Close all", "إغلاق الكل"]) : t(["Open all", "فتح الكل"])}</button>}
            {views.map(([key, label, from]) => <button key={key} type="button" onClick={() => stage.current?.look(from)} className={small}>{t(label)}</button>)}
            <button type="button" aria-label={t(["Zoom in", "تكبير"])} onClick={() => stage.current?.zoom(0.8)} className={small}><FaPlus size={12} aria-hidden="true" /></button>
            <button type="button" aria-label={t(["Zoom out", "تصغير"])} onClick={() => stage.current?.zoom(1.25)} className={small}><FaMinus size={12} aria-hidden="true" /></button>
          </div>
          <p className="mt-2 text-sm text-gray-700 flex flex-wrap justify-between gap-x-6">
            <span className="hidden sm:inline">{t(active[3])} {t(["Drag beside the design to turn it.", "اسحب خارج التصميم لتدويره."])}</span>
            <strong className="font-semibold text-ink">{t(["Whole size", "المقاس الكامل"])}: <bdi dir="ltr">{sizeText([w, h, d])}</bdi> {t(CM)}</strong>
          </p>
        </div>
      </div>

      <div className="lg:col-span-5 xl:col-span-4 min-w-0 lg:border-s border-gray-200">
        <div className="flex border-b border-gray-200 relative overflow-x-auto no-scrollbar">
          {tabs.map(([key, label]) => <button key={key} type="button" aria-pressed={tab === key} onClick={() => setTab(key)} className={`flex-1 shrink-0 min-h-[48px] px-3 text-sm font-semibold whitespace-nowrap border-b-2 ${tab === key ? "border-maroon text-maroon" : "border-transparent text-gray-700 hover:text-maroon"}`}>{t(label)}</button>)}
        </div>
        {problem && <p role="alert" className="mx-4 sm:mx-5 mt-4 text-red-700">{t(problem)}</p>}

        {tab === "add" && (
          <div className="p-4 sm:p-5 flex flex-col gap-5">
            <div>
              <h3 className="font-bold text-ink">{t(["Add a product", "أضف منتجاً"])}</h3>
              <p className="mt-1 mb-3 text-sm text-gray-700">{t(["Each one you choose is added beside the others.", "كل منتج تختاره يُضاف بجانب ما قبله."])}</p>
              <ProductShelf onPick={add} />
            </div>
            <div className="border-t border-gray-200 pt-4">
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-bold text-ink">{t(["In your design", "في تصميمك"])} ({things.length})</h3>
                {parts.length > 0 && <button type="button" onClick={() => begin([])} className={small}>{t(["Clear all", "مسح الكل"])}</button>}
              </div>
              <ul className="mt-2 text-sm">
                {things.slice(0, 60).map(([key, one]) => (
                  <li key={key} className={`flex items-center border-b border-gray-100 ${one.every((p) => ids.includes(p.id)) ? "bg-limestone" : ""}`}>
                    <button type="button" onClick={() => choose(one.map((p) => p.id))} className="flex-1 min-w-0 min-h-[44px] px-2 flex items-center justify-between gap-3 text-start text-gray-800 hover:text-maroon"><span className="truncate">{thingName(one)}</span><bdi dir="ltr" className="shrink-0 text-gray-600">{sizeText(wholeSize(one))}</bdi></button>
                    <button type="button" aria-label={t([`Remove ${thingName(one)}`, `إزالة ${thingName(one)}`])} onClick={() => drop(one.map((p) => p.id))} className="shrink-0 w-11 h-11 grid place-items-center text-gray-600 hover:text-maroon"><FaTimes size={13} aria-hidden="true" /></button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {tab === "edit" && (
          <div className="p-4 sm:p-5 flex flex-col gap-5">
            {parts.length > 0 && (
              <div className="border-b border-gray-200 pb-5">
                <h3 className="font-bold text-ink">{t(["Colour style", "نمط الألوان"])}</h3>
                <p className="mt-1 mb-3 text-sm text-gray-700">{chosen.length ? t(["Changes what you have chosen.", "يغيّر ما اخترته."]) : t(["Changes the whole design. Choose a product to change only that one.", "يغيّر التصميم كله. اختر منتجاً لتغييره وحده."])}</p>
                <StyleRow onPick={(key) => (chosen.length ? swap(restyle(chosen, key)) : edit((every) => restyle(every, key)))} />
              </div>
            )}
            <ModelEdit chosen={chosen} onChange={change} onStretch={(axis, long) => swap(stretch(chosen, axis, long), `size ${axis}`)} onTurn={(by) => swap(turnAll(chosen, by))} onDrop={settle} onGrid={grid} onOpens={setOpens} onMerge={merge} onSplit={separate} onJoin={join} />
          </div>
        )}

        {tab === "show" && (
          <div className="p-4 sm:p-5 flex flex-col gap-5">
            <div>
              <h3 className="font-bold text-ink">{t(["Background", "الخلفية"])}</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {places.map(([key, label]) => <button key={key} type="button" aria-pressed={!photo && place === key} onClick={() => { setPhoto(null); setPlace(key); }} className={chip(!photo && place === key)}>{t(label)}</button>)}
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <FileButton onFile={addPhoto} className={small}><FaImage size={13} aria-hidden="true" /> {photo ? t(["Change your picture", "تغيير صورتك"]) : t(["Use your own picture", "استخدم صورتك"])}</FileButton>
                {photo && <button type="button" onClick={() => setPhoto(null)} className={small}><FaTimes size={13} aria-hidden="true" /> {t(["Remove it", "إزالتها"])}</button>}
              </div>
              {photo && <p className="mt-2 text-sm text-gray-700">{t(["Turn and zoom the design until it stands right in your picture.", "أدر التصميم وقرّبه حتى يناسب صورتك."])}</p>}
              <div className="mt-3"><Tick label={["Lines on the edges", "خطوط على الحواف"]} checked={edges} onChange={setEdges} /></div>
            </div>
            <div className="border-t border-gray-200 pt-4">
              <h3 className="font-bold text-ink">{t(["Realistic picture", "صورة واقعية"])}</h3>
              <p className="mt-1 text-sm text-gray-700">{t(["Large and detailed, with soft shadows, from where you are looking now.", "كبيرة ودقيقة بظلال ناعمة، من زاوية نظرك الحالية."])}</p>
              {real && <img src={real.url} alt={t(["Your design", "تصميمك"])} className="mt-3 w-full h-auto rounded-sm" />}
              {busy && <div role="status" className="mt-3"><p className="text-sm font-medium">{t(["Making the picture", "جارٍ إنشاء الصورة"])}</p><div className="mt-2 h-2 rounded-full bg-gray-200 overflow-hidden"><div className="h-full bg-maroon" style={{ width: `${progress * 100}%` }} /></div></div>}
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" disabled={busy || !parts.length} onClick={makeReal} className={real ? small : primaryButton}><FaCamera size={14} aria-hidden="true" /> {real ? t(["Make it again", "أنشئها مرة أخرى"]) : t(["Make the picture", "أنشئ الصورة"])}</button>
                {real && <button type="button" onClick={() => download(real.blob, `${number}-3d.png`)} className={primaryButton}><FaDownload size={13} aria-hidden="true" /> {t(["Save", "حفظ"])}</button>}
                {real && <ShareButton blob={real.blob} name={`${number}-3d.png`} />}
                <button type="button" disabled={busy || !parts.length} onClick={async () => download(await toBlob(stage.current.picture()), `${number}.png`)} className={small}><FaDownload size={13} aria-hidden="true" /> {t(["Save a quick picture", "حفظ صورة سريعة"])}</button>
              </div>
            </div>
            <div className="border-t border-gray-200 pt-4">
              <h3 className="font-bold text-ink">{t(["3D video", "فيديو ثلاثي الأبعاد"])}</h3>
              <p className="mt-1 text-sm text-gray-700">{t(["Your design is playing in 3D below. Choose how it moves and save the video.", "يُعرض تصميمك في الأسفل. اختر طريقة الحركة واحفظ الفيديو."])}</p>
              <button type="button" disabled={busy || !parts.length} onClick={() => document.getElementById("film-heading")?.scrollIntoView({ behavior: "smooth", block: "start" })} className={`${primaryButton} mt-3`}><FaVideo size={15} aria-hidden="true" /> {t(["Go to the video", "انتقل إلى الفيديو"])}</button>
            </div>
          </div>
        )}

        {tab === "order" && (
          <div className="p-4 sm:p-5 flex flex-col gap-4">
            <h3 className="font-bold text-ink">{t(["Order this design", "اطلب هذا التصميم"])}</h3>
            <div className="grid grid-cols-[1fr_6rem] gap-3">
              <TextField label={["Your name", "اسمك"]} value={who.name} onChange={(name) => setWho({ ...who, name })} />
              <TextField label={["Quantity", "الكمية"]} maxLength={4} value={who.qty} onChange={(qty) => setWho({ ...who, qty })} />
            </div>
            <TextField label={["Notes: place, delivery, anything else", "ملاحظات: المكان والتوصيل وغير ذلك"]} rows={2} maxLength={400} value={who.notes} onChange={(notes) => setWho({ ...who, notes })} />
            {parts.length > 0 && <SendOrder number={number} message={message} pictures={pictures} subject={t([`3D design ${number}`, `تصميم ثلاثي الأبعاد ${number}`])} whatsappLabel={["Order on WhatsApp", "اطلب على واتساب"]} emailLabel={["Send by email", "أرسل بالبريد"]} />}
            <details className="border-t border-gray-200 pt-1">
              <summary className="min-h-[44px] flex items-center cursor-pointer font-bold text-ink">{t(["Cutting list", "قائمة القطع"])} ({parts.length})</summary>
              <ul className="mt-1 text-sm text-gray-700">
                {list.map(({ part, qty }) => (
                  <li key={part.id}><button type="button" onClick={() => choose([part.id])} className="w-full py-2 flex justify-between gap-3 text-start border-b border-gray-100 hover:text-maroon"><span>{qty} × {partName(part)}</span><bdi dir="ltr" className="shrink-0">{sizeText(part.size)}</bdi></button></li>
                ))}
              </ul>
            </details>
            <div className="border-t border-gray-200 pt-4 flex flex-wrap gap-2">
              <button type="button" onClick={() => download(new Blob([JSON.stringify({ ehanModel: 1, parts })], { type: "application/json" }), `${number}-3d.json`)} className={small}><FaSave size={13} aria-hidden="true" /> {t(["Save the design", "حفظ التصميم"])}</button>
              <FileButton accept=".json,application/json" onFile={reopen} className={small}><FaFolderOpen size={13} aria-hidden="true" /> {t(["Open a saved design", "فتح تصميم محفوظ"])}</FileButton>
            </div>
            <p className="text-sm text-gray-600">{t(["Your design is kept in this browser. We check sizes and strength with you before making anything.", "يُحفظ تصميمك في هذا المتصفح، ونراجع المقاسات والمتانة معك قبل التنفيذ."])}</p>
          </div>
        )}
      </div>
      <FloatPreview source={() => stage.current?.canvas} area={root} />
    </div>
    <Suspense fallback={null}>
      <ModelFilm parts={parts} place={place} photo={photo} onPlace={setPlace} title={things.length === 1 ? thingName(things[0][1]) : t(["Your 3D design", "تصميمك ثلاثي الأبعاد"])} detail={`${sizeText([w, h, d])} ${t(CM)}`} />
    </Suspense>
    </>
  );
};

export default ModelMaker;
