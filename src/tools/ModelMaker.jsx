import { Suspense, lazy, useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react";
import { FaCamera, FaClone, FaDoorOpen, FaDownload, FaExpand, FaExpandArrowsAlt, FaFolderOpen, FaImage, FaMinus, FaObjectGroup, FaPlus, FaRedo, FaSave, FaThLarge, FaTimes, FaTrash, FaUndo, FaVideo } from "react-icons/fa";
import { createModelStage, places } from "./modelStage";
import { looks, MOST, boundsOfAll, copyParts, cutList, lookOf, newId, newPart, kinds, pushPull, readModel, snapBy, stretch, turnAll, wholeSize } from "./modelParts";
import { partActions, tooMany } from "./partTools";
import { library } from "./modelLibrary";
import { sets } from "./modelSets";
import { lookOfCell, planOf, readPlan, resizeUnit, unitKinds, unitOf, units } from "./modelUnit";
import { makeRun, readRecipe, recipeOf, remakeRun, runs } from "./modelRuns";
import { restyle } from "./modelStyles";
import ProductShelf from "./ProductShelf";
import ReplaceChoice from "./ReplaceChoice";
import ModelEdit from "./ModelEdit";
import ShapeBuilder from "./ShapeBuilder";
import ReadyLooks from "./ReadyLooks";
import ModelLayers from "./ModelLayers";
import { PaintRow, PartBar, PartList, SizeBox, ToolRow, sketchTools } from "./SketchBar";
import { drawn, modelFile, outlined, planeOf, straightFrom, typedSizes } from "./sketch";
import { CM, partName, round, sizeText, small, thingName } from "./modelWords";
import { useNear } from "./useNear";
import FloatPreview from "./FloatPreview";
import SendOrder from "./SendOrder";
import DesignConnect from "./DesignConnect";
import DesignStrip from "./DesignStrip";
import ModelQuick from "./ModelQuick";
import PartsBar from "./PartsBar";
import { boxes, moveLine, openLine } from "./grid";
import { useGridEdit } from "./useGridEdit";
import { useDesigns } from "./useDesigns";
import { smallPicture } from "./designStore";
import { orderNumber } from "./orderPhotos";
import { FileButton, ShareButton, TextField, download, photoError, photoToCanvas, primaryButton, remember, toBlob } from "./ui";
import { Tick } from "./controls";
import { t } from "../i18n";

const ModelFilm = lazy(() => import("./ModelFilm"));
const ModelPreview = lazy(() => import("./ModelPreview"));

const views = [["corner", ["3D", "ثلاثي الأبعاد"], [0.75, 0.55, 1]], ["front", ["Front", "أمام"], [0, 0.02, 1]], ["side", ["Side", "جانب"], [1, 0.02, 0.01]], ["back", ["Back", "خلف"], [-0.6, 0.4, -1]], ["top", ["Top", "أعلى"], [0, 1, 0.01]]];
const tabs = [["add", ["Products", "المنتجات"]], ["shape", ["Shapes", "الأشكال"]], ["edit", ["Change", "تعديل"]], ["layers", ["Layers", "الطبقات"]], ["show", ["Picture", "الصورة"]], ["order", ["Order", "الطلب"]]];
const chip = (on) => `min-h-[44px] inline-flex items-center gap-2 px-3.5 rounded-md border text-sm font-semibold transition-colors ${on ? "bg-maroon border-maroon text-white" : "bg-white border-gray-300 text-gray-800 hover:border-maroon hover:text-maroon"}`;
/** A product from the library: its parts merged, with its name on them. */
const productOf = (parts, name, by) => copyParts(parts, by, name ? newId("g") : undefined).map((p) => (name ? { ...p, of: name } : p));
/** The product or room a link to this page asks for, as in ?design=kitchen. */
const asked = () => {
  const key = new URLSearchParams(window.location.search).get("design");
  const [, , name, make] = library.find(([k]) => k === key) || [...units, ...runs].filter(([k]) => k === key).map(([k, label, start]) => [k, "", label, start])[0] || [];
  const [, , whole] = sets.find(([k]) => k === key) || [];
  return make ? productOf(make(), name) : whole ? copyParts(whole()) : null;
};
/** Merged parts together, single parts one by one: [[key, parts], …]. */
const thingsOf = (parts) => {
  const all = new Map();
  for (const p of parts) { const key = p.group || p.id; if (all.has(key)) all.get(key).push(p); else all.set(key, [p]); }
  return [...all.entries()];
};
const first = () => { const [, , name, make] = library.find(([key]) => key === "wardrobe"); return productOf(make(), name); };

/** The front of some cells of a unit, as a box the stage can colour. */
const cellBox = (unit, { size: [uw, uh], grid }, { c, r, cs, rs }) => {
  const sum = (list) => list.reduce((a, b) => a + b, 0), { cols, rows } = grid, [min, max] = boundsOfAll(unit), turn = unit[0].turn, a = (turn * Math.PI) / 180;
  const [wide, high] = [sum(cols), sum(rows)], x = ((sum(cols.slice(0, c)) + sum(cols.slice(c, c + cs)) / 2) / wide - 0.5) * uw;
  const ch = (sum(rows.slice(r, r + rs)) / high) * uh, low = uh - (sum(rows.slice(0, r)) / high) * uh - ch;
  const deep = Math.max(...unit.map((p) => p.size[2])) + 4;
  return [{ size: [(sum(cols.slice(c, c + cs)) / wide) * uw, ch, deep], at: [(min[0] + max[0]) / 2 + x * Math.cos(a), min[1] + low, (min[2] + max[2]) / 2 - x * Math.sin(a)], turn }, 2, 1];
};

/** Undo and redo; edits in a row with the same key count as one. */
const reducer = (state, action) => {
  const { past, now, future } = state;
  if (action.type === "undo") return past.length ? { past: past.slice(0, -1), now: past.at(-1), future: [now, ...future] } : state;
  if (action.type === "open") return { past: [], now: action.now, future: [] };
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
    try { parts = readModel(JSON.stringify(remember.get("model", null)), readPlan, readRecipe); } catch { /* nothing kept yet */ }
    const wanted = asked();
    if (wanted) return { past: [], now: wanted, future: [] };
    return { past: [], now: parts?.length ? parts : first(), future: [] };
  });
  const parts = history.now;
  // The design that was on the screen last time, and whether this is that one.
  const [old] = useState(() => { const kept = remember.get("model", null), some = kept?.parts?.length > 0; return { start: some && !asked() ? kept.sheet : undefined, before: some && asked() && !kept.sheet ? kept.parts : undefined, mine: some && !asked() }; });
  const fresh = useRef(old.mine ? null : parts); // the design as it began: until something changes there is nothing to keep
  const [ids, setIds] = useState([]); // the parts that are chosen
  const [beside, setBeside] = useState(false); // another product stands beside the last one instead of taking its place
  const [several, setSeveral] = useState(false); // each tap adds to what is chosen
  const [tool, setTool] = useState("move");
  const [tab, setTab] = useState("add");
  const [rest, setRest] = useState("faint"); // what happens to the other parts while one is worked on
  const [paint, setPaint] = useState({ look: "oak", colour: "#C7A57C" });
  const [cut, setCut] = useState(["", 0.5]); // a section through the design: [axis, where]
  const [flat, setFlat] = useState(false); // no perspective
  const line = useRef([]); // the corners tapped so far with Line, or the ends of a measurement
  const pulled = useRef(null); // the side that was pulled last, for a typed size
  const [open, setOpen] = useState([]); // doors, drawers and lids that are open
  const [place, setPlace] = useState(() => remember.get("model-place", "studio"));
  const [photo, setPhoto] = useState(null); // the visitor's own background
  const [edges, setEdges] = useState(false);
  const [failed, setFailed] = useState(false);
  const [problem, setProblem] = useState(null);
  const [progress, setProgress] = useState(null); // of the realistic picture
  const [real, setReal] = useState(null); // { blob, url }
  const [preview, setPreview] = useState(null); // what the preview shows
  const [who, setWho] = useState({ name: "", notes: "", qty: "1" });
  const [number] = useState(orderNumber);
  const root = useRef(null);
  const [filmBox, filmNear] = useNear();
  const host = useRef(null);
  const stage = useRef(null);
  const drag = useRef(null);
  const drags = useRef(0);
  const chosen = useMemo(() => parts.filter((p) => ids.includes(p.id)), [parts, ids]);
  const free = useMemo(() => chosen.filter((p) => !p.locked), [chosen]); // the ones that may change
  const seen = useMemo(() => (parts.some((p) => p.hidden) ? parts.filter((p) => !p.hidden) : parts), [parts]);
  const unit = useMemo(() => unitOf(free, parts), [free, parts]);
  const recipe = useMemo(() => recipeOf(free, parts), [free, parts]);
  const [w, h, d] = wholeSize(seen);
  // Small things such as mugs are moved and measured in millimetres.
  const step = Math.max(w, h, d) < 60 ? 0.1 : 1;
  const list = useMemo(() => cutList(seen), [seen]);
  const leaves = useMemo(() => [...new Set(seen.filter((p) => p.opens && p.leaf).map((p) => p.leaf))], [seen]);
  // Merged parts are one line in the list of what is in the design, single parts one each.
  const things = useMemo(() => thingsOf(parts), [parts]);
  const picked = useMemo(() => thingsOf(free).map(([, all]) => all), [free]);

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
  useEffect(() => { stage.current?.show(seen, ids); }, [seen, ids]);
  useEffect(() => { if (!drag.current) stage.current?.follow(); }, [w, h, d]);
  const nameAll = () => (things.length ? [0, 1].map((i) => things.slice(0, 2).map(([, all]) => (all[0].of || all[0].name || ["3D design", "تصميم"])[i]).join(["، ", ", "][1 - i]) + (things.length > 2 ? ` +${things.length - 2}` : "")) : ["Empty design", "تصميم فارغ"]);
  const designs = useDesigns({
    shelf: "models", value: parts, changed: parts !== fresh.current, start: old.start, before: old.before,
    show: () => ({ title: nameAll(), picture: stage.current ? smallPicture(stage.current.canvas) : "" }),
    onOpen: (kept) => { fresh.current = null; screen(kept); },
    read: (kept) => readModel(JSON.stringify({ ehanModel: 1, parts: kept }), readPlan, readRecipe),
  });
  useEffect(() => { if (parts !== fresh.current) remember.set("model", { ehanModel: 1, parts, sheet: designs.active }); }, [parts, designs.active]);
  useEffect(() => { stage.current?.open(open); }, [open]);
  useEffect(() => { stage.current?.outline(edges); }, [edges]);
  // One part of a product is chosen: it is seen by itself, not mixed with the others.
  const family = useMemo(() => { const g = chosen[0]?.group; return g && chosen.every((p) => p.group === g) ? parts.filter((p) => p.group === g) : []; }, [chosen, parts]);
  const inside = family.length > chosen.length;
  useEffect(() => { stage.current?.focus(inside ? ids : null, rest); }, [inside, ids, rest, seen]);
  useEffect(() => { stage.current?.section(cut[0] === "" ? null : Number(cut[0]), cut[1]); }, [cut, seen]);
  useEffect(() => { stage.current?.parallel(flat); }, [flat]);
  useEffect(() => { line.current = []; stage.current?.tape(); }, [tool]);
  useEffect(() => { stage.current?.setPlace(place, photo); remember.set("model-place", place); }, [place, photo]);
  useEffect(() => () => { if (real) URL.revokeObjectURL(real.url); }, [real]);
  useEffect(() => { if (window.location.search.includes("design=")) window.history.replaceState(window.history.state, "", window.location.pathname); }, []);
  const look = useCallback((from) => requestAnimationFrame(() => { stage.current?.resize(); stage.current?.look(from); }), []);
  useEffect(() => { look(views[0][2]); }, [look]);

  const edit = (change, key) => { setProblem(null); dispatch({ edit: change, key }); };
  /** Undo or redo, with the same product still chosen afterwards, or the one that came back. */
  const travel = (type) => {
    const next = type === "undo" ? history.past.at(-1) : history.future[0];
    if (!next) return;
    dispatch({ type });
    const now = new Set(parts.map((p) => p.id));
    const same = unit ? next.filter((p) => p.unit === unit[0].unit) : next.filter((p) => ids.includes(p.id));
    setIds((same.length ? same : next.filter((p) => !now.has(p.id))).map((p) => p.id));
  };
  const actions = partActions({
    parts, ids, step, fail: setProblem, onOpened: (leaf) => setOpen((was) => [...new Set([...was, leaf])]), // shows at once how it opens
    commit: (next, chooses, key) => { if (next !== parts) edit(() => next, key); if (chooses) setIds(chooses); },
  });
  const { swap, onChange: change, onCopy: copy, onMerge: merge, onSplit: separate, onLine: align } = actions;
  /** Makes a fitted cabinet, kitchen or seat again after its shape changed. */
  const reshape = (next, key) => {
    const made = remakeRun(free, next);
    if (parts.length + made.length - free.length > MOST) { setProblem(tooMany); return; }
    const gone = new Set(free.map((p) => p.id));
    const at = parts.findIndex((p) => gone.has(p.id));
    edit((all) => [...all.slice(0, at), ...made, ...all.slice(at).filter((p) => !gone.has(p.id))], key && `shape ${free[0].group} ${key}`);
    setIds(made.map((p) => p.id));
  };
  const insert = (made, without = []) => {
    if (parts.length + made.length - without.length > MOST) { setProblem(tooMany); return false; }
    edit((all) => [...all.filter((p) => !without.includes(p.id)), ...made]);
    return true;
  };
  const choose = (next) => { setIds(next); if (next.length && !["layers", "shape"].includes(tab)) setTab("edit"); };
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
  /** Another product takes the place of the chosen one, or of the only one there is. */
  const pick = (made, name, item) => {
    // The whole design makes room, with everything that was added to it. "Only the chosen one" changes one of several.
    const old = beside === true || item?.kind ? [] : beside === "one" && free.length ? parts.filter((p) => free.some((q) => (q.group || q.id) === (p.group || p.id))) : parts;
    if (!old.length) { add(made, name); return; }
    if (beside === false && parts.length) {
      // Another design: the one before waits in the row of designs.
      begin(productOf(made, name));
      return;
    }
    const gone = new Set(old.map((p) => p.id));
    const [from, to] = [boundsOfAll(old), boundsOfAll(made)];
    const alone = old.length === parts.length;
    const by = [0, 1, 2].map((i) => (i === 1 || alone ? 0 : round((from[0][i] + from[1][i] - to[0][i] - to[1][i]) / 2)));
    const next = productOf(made, name, by);
    if (!insert(next, [...gone])) return;
    setIds(next.map((p) => p.id));
    setOpen([]);
    if (alone) look(views[0][2]);
  };
  /** What belonged to the design before: its section, its measurements, its pictures and its notes. */
  const cleanUp = () => { setCut(["", 0.5]); setTool("move"); line.current = []; stage.current?.tape(); setReal(null); setPhoto(null); setWho((q) => ({ ...q, notes: "", qty: "1" })); };
  const screen = (next) => { setProblem(null); dispatch({ type: "open", now: next }); setIds([]); setOpen([]); setCell(null); cleanUp(); look(views[0][2]); };
  /** Another design on the screen. The one before is kept in the row of designs. */
  const begin = (next, kept) => { designs.begin(); fresh.current = kept ? null : next; screen(next); if (next.length && thingsOf(next).length === 1) setIds(next.map((p) => p.id)); };
  const empty = () => { edit(() => []); setIds([]); setOpen([]); };
  const drop = (gone) => { edit((all) => all.filter((p) => !gone.includes(p.id))); setIds((was) => was.filter((id) => !gone.includes(id))); };
  const remove = () => drop(free.map((p) => p.id));
  /** Hides, locks or names parts, chosen or not. */
  const setSome = (some, values, key) => { const at = new Set(some.map((p) => p.id)); edit((all) => all.map((p) => (at.has(p.id) ? { ...p, ...values } : p)), key && `${key} ${some[0].id}`); };
  /** A plain part of any form, with the size the visitor will change. */
  const addPart = (kind) => { const [, name, size] = kinds.find(([k]) => k === kind); add([newPart(kind, size, [0, 0, 0], { name })]); setTab("edit"); };
  const rowsAndColumns = () => {
    setTab("edit");
    setTool("parts");
    if (picked.length === 1 && !inside) return;
    if (family.length) setIds(family.map((p) => p.id));
    else if (things.length) setIds(things[0][1].map((p) => p.id));
    else add(units[0][2](), units[0][1]);
  };

  /* Columns and rows, on the 3D design itself */
  const [cell, setCell] = useState(null); // { of: the unit, rect }
  const unitKey = unit?.[0].unit;
  const pickCell = (rect) => setCell(rect && { of: unitKey, rect });
  const plan = useMemo(() => (unit ? planOf(unit) : null), [unit]);
  const partEdit = useGridEdit(plan?.grid, (grid, key) => actions.onUnit({ grid }, key), cell && cell.of === unitKey ? cell.rect : null, pickCell);
  const inParts = tool === "parts";
  const part = partEdit.rect;
  useEffect(() => {
    const s = stage.current;
    if (!s || drag.current?.cells) return;
    if (!inParts || !unit || !part) { s.tint(null); return; }
    s.tint(...cellBox(unit, plan, part));
  }); // after every drawing, as the design may have moved
  /** Where the finger is on the front of a unit: shares of its width and height, from the top left. */
  const onFront = (e, one) => {
    const hit = stage.current.pick(e), found = hit && one.some((p) => p.id === hit.id) ? hit.point : null;
    if (!found) return null;
    const [min, max] = boundsOfAll(one), turn = (one[0].turn * Math.PI) / 180, { size: [uw, uh] } = planOf(one);
    const x = (found.x - (min[0] + max[0]) / 2) * Math.cos(turn) - (found.z - (min[2] + max[2]) / 2) * Math.sin(turn);
    return [Math.min(Math.max(x / uw + 0.5, 0.001), 0.999), Math.min(Math.max(1 - (found.y - min[1]) / uh, 0.001), 0.999)];
  };
  const cellOn = (grid, [x, y]) => boxes(grid, [0, 0, 1, 1]).find((q) => x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h);
  /** The line between two columns or rows under the finger, or nothing. */
  const lineOn = (grid, [x, y], [uw, uh]) => {
    for (const [way, at, across, long] of [["cols", x, y, uw], ["rows", y, x, uh]]) {
      const sizes = grid[way], other = grid[way === "cols" ? "rows" : "cols"], all = sizes.reduce((a, b) => a + b), rest = other.reduce((a, b) => a + b);
      let sum = 0;
      for (let i = 1; i < sizes.length; i += 1) {
        sum += sizes[i - 1];
        if (Math.abs(sum / all - at) * long > Math.max(2, long * 0.012)) continue;
        const edge = (k) => other.slice(0, k).reduce((a, b) => a + b, 0) / rest;
        if (openLine(grid, way, i).some(([a, b]) => across >= edge(a) && across <= edge(b))) return { way, i };
      }
    }
    return null;
  };
  const onCells = (e, hit, touched) => {
    const s = stage.current, whole = touched.group ? parts.filter((p) => p.group === touched.group) : [touched], one = unitOf(whole.filter((p) => !p.locked), parts);
    choose(whole.map((p) => p.id));
    s.canvas.setPointerCapture(e.pointerId);
    s.controls.enabled = false;
    drag.current = { x: e.clientX, y: e.clientY, pointer: e.pointerId, cells: true, part: touched };
    if (!one) return;
    const { grid, size } = planOf(one), at = onFront(e, one);
    if (!at) return;
    const moved = lineOn(grid, at, size), from = cellOn(grid, at);
    drags.current += 1;
    Object.assign(drag.current, moved ? { ...moved, key: `line ${drags.current}` } : { from });
    if (!moved && from) { setCell({ of: one[0].unit, rect: { c: from.c, r: from.r, cs: from.cs, rs: from.rs } }); s.tint(...cellBox(one, planOf(one), from)); }
  };
  const all = (part) => (part.group ? parts.filter((p) => p.group === part.group).map((p) => p.id) : [part.id]);

  /* The finger on the design */
  const onDown = (e) => {
    const s = stage.current;
    if (!s || e.button || drag.current || progress !== null) return;
    const hit = s.pick(e);
    const part = hit && parts.find((p) => p.id === hit.id);
    if (tool === "parts" && hit) { onCells(e, hit, part); return; }
    if (["rect", "circle"].includes(tool)) {
      const plane = planeOf(hit, s.onLevel(e, 0));
      if (!plane) return;
      s.canvas.setPointerCapture(e.pointerId);
      s.controls.enabled = false;
      drag.current = { x: e.clientX, y: e.clientY, pointer: e.pointerId, plane, before: parts };
      return;
    }
    const start = { x: e.clientX, y: e.clientY, pointer: e.pointerId, part };
    const tapping = ["open", "tape", "line", "paint", "erase"].includes(tool);
    s.controls.enabled = !hit || tapping || part.locked;
    if (!hit || tapping) { drag.current = { ...start, turning: true }; return; }
    if (part.locked) { choose(all(part)); drag.current = { ...start, turning: true, kept: true }; return; }
    s.canvas.setPointerCapture(e.pointerId);
    const more = several || e.shiftKey || e.ctrlKey || e.metaKey;
    const whole = all(part);
    let next = ids;
    let tap = null; // what a tap without a drag chooses instead
    if (more) next = whole.every((id) => ids.includes(id)) ? ids.filter((id) => !whole.includes(id)) : [...new Set([...ids, ...whole])];
    else if (!ids.includes(part.id)) next = ids.length === 1 && part.group && parts.find((p) => p.id === ids[0])?.group === part.group ? [part.id] : whole;
    else if (ids.length > 1) tap = [part.id];
    choose(next);
    const moving = seen.filter((p) => next.includes(p.id) && !p.locked);
    drags.current += 1;
    drag.current = { ...start, tap, hit, moving, unit: unitOf(moving, parts), start: moving, key: `drag ${drags.current}`, from: s.onLevel(e, hit.point.y) };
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
    if (tool === "line" && line.current.length && s && !g) {
      const at = s.onLevel(e, line.current[0].y);
      if (at) { const to = straightFrom(line.current.at(-1), at, step); s.tape([...line.current, to], `${round(to.distanceTo(line.current.at(-1)))} ${t(CM)}`); }
      return;
    }
    if (g?.cells) {
      if (g.pointer !== e.pointerId || !unit) return;
      const at = onFront(e, unit);
      if (!at) return;
      if (g.way) partEdit.save(moveLine(plan.grid, g.way, g.i, at[g.way === "cols" ? 0 : 1]), partEdit.rect, g.key);
      else if (g.from) { const to = cellOn(plan.grid, at); if (to) partEdit.range(g.from, to); }
      return;
    }
    if (g?.plane && g.pointer === e.pointerId) {
      const to = s.onFace(e, g.plane.from, g.plane.axis);
      if (!to || to.distanceTo(g.plane.from) > 3000) return;
      const made = drawn(tool, g.plane, g.plane.from, to, step, { look: paint.look, colour: paint.colour });
      if (!made) return;
      if (g.made) made.id = g.made.id; else { drags.current += 1; g.key = `draw ${drags.current}`; }
      g.made = made;
      dispatch({ edit: (every) => [...every.filter((p) => p.id !== made.id), made], key: g.key });
      setIds([made.id]);
      return;
    }
    if (!s || !g || g.turning || g.pointer !== e.pointerId || !g.moving?.length) return;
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
      const close = snapBy(shift(by), seen.filter((p) => !moving.some((m) => m.id === p.id)), step * 4);
      next = shift(by.map((n, i) => n + close[i]));
    } else if (tool === "lift") {
      const up = even(s.along(e, hit.point, s.outward(moving[0], 1, 1)));
      next = shift([0, Math.max(up, -boundsOfAll(moving)[0][1]), 0]);
    } else if (tool === "turn") {
      const at = s.onLevel(e, hit.point.y);
      if (!at || !g.from) return;
      const [min, max] = boundsOfAll(moving);
      const [cx, cz] = [(min[0] + max[0]) / 2, (min[2] + max[2]) / 2];
      const angle = (p) => (Math.atan2(-(p.z - cz), p.x - cx) * 180) / Math.PI;
      next = turnAll(moving, Math.round((angle(at) - angle(g.from)) / 15) * 15);
    } else {
      const [box, axis, side] = faceOf(moving, hit);
      const by = s.along(e, hit.point, s.outward(box, axis, side));
      if (g.unit) next = resizeUnit(g.unit, axis, Math.max(even(box.size[axis] + by), step), side);
      else next = moving.length === 1 ? [pushPull(moving[0], axis, side, by, step)] : stretch(moving, axis, Math.max(even(box.size[axis] + by), step), -side);
      tint(next, hit);
      pulled.current = [axis, side];
    }
    const at = new Map(next.map((p) => [p.id, p]));
    dispatch({ edit: (every) => every.map((p) => at.get(p.id) || p), key: g.key });
  };
  /** What a tap does with the tools that only need one. */
  const touch = (e, part) => {
    const s = stage.current;
    if (tool === "paint") { if (part && !part.locked) edit((every) => every.map((p) => (p.id === part.id ? { ...p, ...paint } : p))); return; }
    if (tool === "erase") { if (part && !part.locked) drop([part.id]); return; }
    const hit = s.pick(e);
    const done = line.current;
    if (tool === "tape") {
      const at = hit?.point || s.onLevel(e, 0);
      if (!at) return;
      line.current = done.length === 1 ? [done[0], at] : [at];
      s.tape(line.current, line.current.length > 1 ? `${round(at.distanceTo(done[0]))} ${t(CM)}` : "");
      return;
    }
    const at = done.length ? s.onLevel(e, done[0].y) : hit && hit.whole.axis === 1 ? hit.point : s.onLevel(e, 0);
    if (!at) return;
    const to = straightFrom(done.at(-1), at, step);
    if (done.length > 2 && to.distanceTo(done[0]) < Math.max(step * 6, Math.max(w, h, d) * 0.04)) { closeLine(); return; }
    line.current = [...done, to];
    s.tape(line.current);
  };
  const closeLine = () => {
    const made = outlined(line.current, { look: paint.look, colour: paint.colour });
    line.current = [];
    stage.current?.tape();
    if (!made || !insert([made])) return;
    setIds([made.id]);
    setTool("pull");
    setTab("edit");
  };
  /** Typed sizes: one number for the side that was pulled last or the next line, three for width, height and depth. */
  const typed = (text) => {
    const list = typedSizes(text);
    if (!list) return false;
    if (tool === "line" && line.current.length && list.length < 3) {
      const last = line.current.at(-1).clone();
      if (list.length === 1) return false;
      last.x += list[0];
      last.z += list[1];
      line.current = [...line.current, last];
      stage.current.tape(line.current);
      return true;
    }
    if (tool === "move" && free.length && text.trim().startsWith("@")) return false;
    if (!free.length) {
      if (list.length !== 3 || list.some((n) => n <= 0)) return false;
      add([newPart("box", list, [0, 0, 0], { look: paint.look, colour: paint.colour })]);
      setTab("edit");
      return true;
    }
    if (list.some((n) => n <= 0)) return false;
    const axes = list.length === 1 ? [[pulled.current?.[0] ?? 1, list[0], -(pulled.current?.[1] ?? 1)]] : list.map((n, i) => [list.length === 2 && i === 1 ? 2 : i, n, 0]);
    const single = free.length === 1;
    edit((every) => {
      let now = free;
      for (const [axis, long, side] of axes) now = single ? [pushPull(now[0], axis, -side || 1, long - now[0].size[axis], 0.1)] : stretch(now, axis, long, side);
      const at = new Map(now.map((p) => [p.id, p]));
      return every.map((p) => at.get(p.id) || p);
    });
    return true;
  };
  const saveModel = async (kind) => { try { download(await modelFile(stage.current, kind), `${number}.${kind}`); } catch { setProblem(["The file could not be made on this device.", "تعذر إنشاء الملف على هذا الجهاز."]); } };
  const onUp = (e) => {
    const g = drag.current;
    if (!g || g.pointer !== e.pointerId) return;
    const tapped = e.type === "pointerup" && Math.hypot(e.clientX - g.x, e.clientY - g.y) < 5;
    if (g.cells) { drag.current = null; stage.current.controls.enabled = true; stage.current.canvas.releasePointerCapture?.(e.pointerId); setCell((was) => was && { ...was }); return; }
    if (g.plane) {
      drag.current = null;
      stage.current.controls.enabled = true;
      if (g.made) { setTool("pull"); setTab("edit"); }
      return;
    }
    if (g.turning && tapped && ["tape", "line", "paint", "erase"].includes(tool)) { drag.current = null; stage.current.controls.enabled = true; touch(e, g.part); return; }
    if (g.turning && tapped) {
      // A tap beside the design lets go of what is chosen; turning the view does not.
      if (g.kept) drag.current = null;
      else if (!g.part) setIds([]);
      else if (leaves.includes(g.part.leaf)) setOpen((was) => (was.includes(g.part.leaf) ? was.filter((l) => l !== g.part.leaf) : [...was, g.part.leaf]));
    } else if (tapped && g.tap) setIds(g.tap);
    drag.current = null;
    if (stage.current) { stage.current.controls.enabled = true; stage.current.tint(null); }
  };
  const onKey = (e) => {
    const way = { ArrowLeft: [-1, 0, 0], ArrowRight: [1, 0, 0], ArrowUp: [0, 0, -1], ArrowDown: [0, 0, 1], PageUp: [0, 1, 0], PageDown: [0, -1, 0] }[e.key];
    const held = e.ctrlKey || e.metaKey;
    const key = e.key.toLowerCase();
    if (free.length && way) {
      e.preventDefault();
      const low = boundsOfAll(free)[0][1];
      const by = [way[0] * step, Math.max(way[1] * step, -low), way[2] * step];
      change((p) => ({ ...p, at: p.at.map((n, i) => n + by[i]) }), "keys");
    } else if (chosen.length && (e.key === "Delete" || e.key === "Backspace")) { e.preventDefault(); remove(); }
    else if (e.key === "Escape") { if (line.current.length) { line.current = []; stage.current?.tape(); } else setIds(inside ? family.map((p) => p.id) : []); }
    else if (e.key === "Enter" && line.current.length > 2) closeLine();
    else if (!held && !e.altKey && sketchTools.some(([, , , , letter]) => letter === key)) setTool(sketchTools.find(([, , , , letter]) => letter === key)[0]);
    else if (held && key === "z") { e.preventDefault(); travel(e.shiftKey ? "redo" : "undo"); }
    else if (held && key === "y") { e.preventDefault(); travel("redo"); }
    else if (held && key === "a") { e.preventDefault(); setIds(seen.map((p) => p.id)); }
    else if (held && key === "d" && chosen.length) { e.preventDefault(); copy(); }
  };

  const reopen = async (file) => {
    try {
      begin(readModel(await file.text(), readPlan, readRecipe), true);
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
  const shown = thingsOf(seen);
  const counted = [...shown.reduce((found, [, one]) => { const name = `${thingName(one)}: ${sizeText(wholeSize(one))} ${t(CM)}`; return found.set(name, (found.get(name) || 0) + 1); }, new Map())];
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
    ...others().flatMap((d, i) => ["", `*${t([`Design ${i + 2}`, `التصميم ${i + 2}`])}: ${t(d.title)}*`, `${t(["Whole size", "المقاس الكامل"])}: ${sizeText(wholeSize(d.value))} ${t(CM)}`, ...some(cutList(d.value).map(({ part: p, qty }) => `${qty} × ${partName(p)}: ${sizeText(p.size)} ${t(CM)}, ${t(lookOf(p.look)[1])}`), 15)]),
    ...(who.name.trim() ? ["", `${t(["Name", "الاسم"])}: ${who.name.trim()}`] : []),
    ...(who.notes.trim() ? [`${t(["Notes", "ملاحظات"])}: ${who.notes.trim()}`] : []),
    ...(links ? ["", `${t(["Pictures", "الصور"])}:`, ...links] : []),
  ].join("\n");
  const [together, setTogether] = useState(false); // all designs go in one message
  const others = () => (together ? designs.all().filter((d) => d.id !== designs.active) : []);
  const pictures = async () => {
    const more = others(), made = more.length ? (await import("./modelPicture")).modelPicture : null;
    return [...own(), ...more.map((d, i) => ({ canvas: made(d.value, { whole: true }), name: `${number}-design-${i + 2}` }))];
  };
  const own = () => (stage.current ? [["design", 0], ["front", 1], ["side", 2]].map(([name, i]) => ({ canvas: stage.current.picture(views[i][2]), name: `${number}-${name}` })) : []);
  const openPreview = () => {
    const from = (i) => stage.current.picture(views[i][2]);
    const size = (...n) => `${sizeText(n)} ${t(CM)}`;
    setPreview({
      picture: from(0), size: size(w, h, d),
      views: [[1, size(w, h)], [2, size(d, h)], [4, size(w, d)], [3, size(w, h)]].map(([i, text]) => [t(views[i][1]), from(i), text]),
      products: shown.map(([, all]) => [thingName(all), `${sizeText(wholeSize(all))} ${t(CM)}`]),
      parts: list.map(({ part, qty }) => [`${qty} × ${partName(part)}`, `${sizeText(part.size)}   ${t(lookOf(part.look)[1])}`]),
    });
  };
  const active = sketchTools.find(([k]) => k === tool);
  const busy = progress !== null;
  // On a phone only the design stays on the screen; its tools scroll with the rest.
  const narrow = window.innerWidth < 1024;
  const bar = inParts ? (
            <div className="lg:mt-2">
              {plan
                ? <PartsBar edit={partEdit} kinds={unitKinds} countAs="wardrobe" size={plan.size} colours={looks.map(([, name, hex]) => [hex, name])} colour={partEdit.first ? lookOfCell(plan, partEdit.first)[1] : "#FFFFFF"} onColour={(hex) => { const look = looks.find(([, , c]) => c === hex)?.[0] || lookOfCell(plan, partEdit.first)[0]; partEdit.set({ look, color: hex }, "cell colour"); }} onDone={() => { setTool("move"); setCell(null); }} />
                : (
                  <div className="rounded-md border-2 border-maroon bg-white p-3 flex flex-wrap items-center justify-between gap-3">
                    <p className="flex-1 min-w-[14rem] text-sm text-ink">{picked.length === 1 ? t(["This product is not divided yet. It is built again as shelves, doors and drawers of the same size. Undo brings it back.", "هذا المنتج غير مقسم بعد. يُعاد بناؤه كرفوف وأبواب وأدراج بالمقاس نفسه، وزر التراجع يعيده."]) : t(["Tap one product in the design.", "اضغط على منتج واحد في التصميم."])}</p>
                    {picked.length === 1 && <button type="button" onClick={() => { actions.onMakeUnit(); setOpen([]); }} className={`${primaryButton} text-sm`}><FaThLarge size={13} aria-hidden="true" /> {t(["Divide it", "قسّمه"])}</button>}
                    <button type="button" onClick={() => setTool("move")} className={small}>{t(["Done", "تم"])}</button>
                  </div>
                )}
            </div>
          ) : free.length > 0 && <ModelQuick parts={free} actions={actions} things={picked.length} unit={unit} onParts={rowsAndColumns} />;

  if (failed) return <p role="alert" className="bg-white border border-gray-200 rounded p-6 text-gray-700">{t(["This device or browser cannot show 3D.", "لا يدعم هذا الجهاز أو المتصفح العرض ثلاثي الأبعاد."])}</p>;
  return (
    <>
    <DesignStrip designs={designs.list} active={designs.active} fresh={{ title: nameAll() }} onOpen={designs.open} onNew={() => { begin(first()); setBeside(false); setTab("add"); }} onRemove={(id) => designs.remove(id, () => { const next = first(); fresh.current = next; screen(next); })} />
    <div ref={root} className="flex flex-col lg:grid lg:grid-cols-12 border border-gray-200 rounded overflow-clip bg-white">
      <div className="contents lg:block lg:col-span-7 xl:col-span-8 lg:bg-limestone lg:p-5 min-w-0">
        <div className="stay lg:sticky lg:top-24 min-w-0 bg-limestone p-2 sm:p-3 lg:p-0">
          <div className="flex gap-2 mb-2 relative overflow-x-auto no-scrollbar lg:flex-wrap [&>*]:shrink-0">
            <button type="button" disabled={!seen.length || busy} onClick={openPreview} className={`${primaryButton} !px-3.5 text-sm`}><FaExpand size={13} aria-hidden="true" /> {t(["Preview", "معاينة"])}</button>
            <button type="button" aria-label={t(["Undo", "تراجع"])} disabled={!history.past.length} onClick={() => travel("undo")} className={small}><FaUndo size={13} aria-hidden="true" /></button>
            <button type="button" aria-label={t(["Redo", "إعادة"])} disabled={!history.future.length} onClick={() => travel("redo")} className={small}><FaRedo size={13} aria-hidden="true" /></button>
            <button type="button" disabled={!free.length} onClick={remove} className={small}><FaTrash size={12} aria-hidden="true" /> {t(["Delete", "حذف"])}</button>
            <button type="button" disabled={!chosen.length} onClick={copy} className={small}><FaClone size={13} aria-hidden="true" /> {t(["Copy", "نسخ"])}</button>
            {picked.length > 1 && <button type="button" onClick={merge} className={small}>{t(["Merge", "دمج"])}</button>}
            <button type="button" aria-pressed={several} onClick={() => setSeveral(!several)} className={chip(several)}><FaObjectGroup size={13} aria-hidden="true" /> {t(["Choose several", "اختيار عدة قطع"])}</button>
            <ToolRow tool={tool} onTool={(key) => (key === "parts" ? rowsAndColumns() : setTool(key))} />
          </div>
          {tool === "paint" && <PaintRow paint={paint} onPaint={setPaint} />}
          {inside && <PartBar parts={family} part={chosen.length === 1 ? chosen[0] : null} rest={rest} onRest={setRest} onPart={(id) => { setIds([id]); setTab("edit"); }} onWhole={() => setIds(family.map((p) => p.id))} />}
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
              className={`w-full h-[38dvh] lg:h-[62vh] rounded overflow-hidden touch-none focus:outline-none focus-visible:ring-2 focus-visible:ring-maroon ${{ lift: "cursor-ns-resize", open: "cursor-pointer", rect: "cursor-crosshair", circle: "cursor-crosshair", line: "cursor-crosshair", tape: "cursor-crosshair", paint: "cursor-pointer", erase: "cursor-pointer" }[tool] || "cursor-grab"}`}
            />
            {!seen.length && <p className="absolute inset-0 grid place-items-center text-gray-700 pointer-events-none">{parts.length ? t(["Everything is hidden. Show it again in Layers.", "كل العناصر مخفية. أظهرها من الطبقات."]) : t(["Choose a product to begin.", "اختر منتجاً للبدء."])}</p>}
          </div>
          <div className="mt-2 flex gap-2 relative overflow-x-auto no-scrollbar [&>*]:shrink-0">
            {leaves.length > 0 && <button type="button" onClick={() => setOpen(open.some((l) => leaves.includes(l)) ? [] : leaves)} className={small}><FaDoorOpen size={14} aria-hidden="true" /> {open.some((l) => leaves.includes(l)) ? t(["Close all", "إغلاق الكل"]) : t(["Open all", "فتح الكل"])}</button>}
            {views.map(([key, label, from]) => <button key={key} type="button" onClick={() => stage.current?.look(from)} className={small}>{t(label)}</button>)}
            {chosen.length > 0 && <button type="button" onClick={() => stage.current?.look(views[0][2], false, 1.1, 0, chosen)} className={small}>{t(["Zoom to it", "تقريب إليه"])}</button>}
            <button type="button" aria-pressed={flat} onClick={() => setFlat(!flat)} className={chip(flat)}>{t(["No perspective", "بدون منظور"])}</button>
            <button type="button" aria-pressed={edges} onClick={() => setEdges(!edges)} className={chip(edges)}>{t(["Edge lines", "خطوط الحواف"])}</button>
            <button type="button" aria-label={t(["Zoom in", "تكبير"])} onClick={() => stage.current?.zoom(0.8)} className={small}><FaPlus size={12} aria-hidden="true" /></button>
            <button type="button" aria-label={t(["Zoom out", "تصغير"])} onClick={() => stage.current?.zoom(1.25)} className={small}><FaMinus size={12} aria-hidden="true" /></button>
          </div>
          {!narrow && bar}
          <div className="mt-2 hidden sm:flex flex-wrap items-center gap-x-5 gap-y-2">
            <SizeBox hint={free.length ? "120, 75, 60" : "W, H, D"} onSizes={typed} />
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700">{t(["Cut it open", "مقطع"])}
              <select value={cut[0]} onChange={(e) => setCut([e.target.value, cut[1]])} className="min-h-[44px] px-2 rounded-md border border-gray-300 bg-white">{[["", ["No", "لا"]], ["2", ["From the front", "من الأمام"]], ["0", ["From the side", "من الجانب"]], ["1", ["From above", "من الأعلى"]]].map(([key, label]) => <option key={key} value={key}>{t(label)}</option>)}</select>
              {cut[0] !== "" && <input type="range" min="0.02" max="1" step="0.01" value={cut[1]} aria-label={t(["Where it is cut", "موضع القطع"])} onChange={(e) => setCut([cut[0], Number(e.target.value)])} className="w-28 accent-maroon" />}
            </label>
          </div>
          <p className="mt-2 text-sm text-gray-700 flex flex-wrap justify-between gap-x-6">
            <span className="hidden sm:inline">{t(active[3])} {t(["Drag beside the design to turn it.", "اسحب خارج التصميم لتدويره."])}</span>
            <strong className="font-semibold text-ink">{t(["Whole size", "المقاس الكامل"])}: <bdi dir="ltr">{sizeText([w, h, d])}</bdi> {t(CM)}</strong>
          </p>
        </div>
        {narrow && bar && <div className="bg-limestone px-2 pb-2">{bar}</div>}
      </div>

      <div className="lg:col-span-5 xl:col-span-4 min-w-0 lg:border-s border-gray-200">
        <div className="flex border-b border-gray-200 relative overflow-x-auto no-scrollbar">
          {tabs.map(([key, label]) => <button key={key} type="button" aria-pressed={tab === key} onClick={() => setTab(key)} className={`flex-1 shrink-0 min-h-[48px] px-3 text-sm font-semibold whitespace-nowrap border-b-2 ${tab === key ? "border-maroon text-maroon" : "border-transparent text-gray-700 hover:text-maroon"}`}>{t(label)}</button>)}
        </div>
        {problem && <p role="alert" className="mx-4 sm:mx-5 mt-4 text-red-700">{t(problem)}</p>}

        {tab === "add" && (
          <div className="p-4 sm:p-5 flex flex-col gap-3">
            <div>
              <h3 className="mb-2 font-bold text-ink">{t(["Choose a product", "اختر منتجاً"])}</h3>
              <ReplaceChoice beside={beside} onChange={setBeside} one={things.length > 1} />
              <p className="mt-2 text-sm text-gray-700">{beside === "one" ? t(["Choose a product in the design, then its replacement here. The others stay.", "حدد منتجاً في التصميم ثم اختر بديله هنا، والباقي يبقى كما هو."]) : beside ? t(["Each one you choose is added beside the others.", "كل منتج تختاره يُضاف بجانب ما قبله."]) : t(["The one you choose takes the place of the last one.", "المنتج الذي تختاره يحل محل السابق."])}</p>
            </div>
            <details className="border-y border-gray-200 py-1">
              <summary className="min-h-[44px] flex items-center cursor-pointer font-bold text-ink">{t(["Build it from your own parts", "ابنِه من قطعك الخاصة"])}</summary>
              <p className="text-sm text-gray-700">{t(["Each part is added beside the design. Change its size, then merge the parts.", "تُضاف كل قطعة بجانب التصميم. غيّر مقاسها ثم ادمج القطع."])}</p>
              <div className="my-3 flex flex-wrap gap-1.5">{kinds.map(([key, name]) => <button key={key} type="button" onClick={() => addPart(key)} className={`${small} !min-h-[38px]`}>{t(name)}</button>)}</div>
            </details>
            <ProductShelf onPick={pick} />
          </div>
        )}

        {tab === "shape" && (
          <div className="p-4 sm:p-5">
            <ShapeBuilder value={recipe} onChange={reshape} onAdd={(made) => { const run = makeRun(made); if (run.length) pick(run, run[0].of); }} />
            {recipe && <button type="button" onClick={() => setIds([])} className={`${small} mt-4`}><FaPlus size={12} aria-hidden="true" /> {t(["Make another one", "اصنع واحداً آخر"])}</button>}
          </div>
        )}

        {tab === "edit" && (
          <div className="p-4 sm:p-5">
            {family.length > 1 && <PartList parts={family} chosen={ids} onPart={(id) => setIds([id])} />}
            {picked.length === 1 && (
              <details open={!inside && tab === "edit"} key={inside ? "part" : "whole"} className="mb-5 pb-4 border-b border-gray-200">
                <summary className="min-h-[44px] flex items-center cursor-pointer font-bold text-ink">{inside ? t(["Ready colours for this part", "ألوان جاهزة لهذه القطعة"]) : t(["Ready designs of this product", "تصاميم جاهزة لهذا المنتج"])}</summary>
                <ReadyLooks key={`${free[0].group || free[0].id} ${free.length}`} parts={free} onPick={(key) => swap(restyle(free, key))} />
              </details>
            )}
            {recipe && <button type="button" onClick={() => setTab("shape")} className={`${small} mb-4`}><FaExpandArrowsAlt size={13} aria-hidden="true" /> {t(["Change its shape and sizes", "غيّر الشكل والمقاسات"])}</button>}
            <ModelEdit
              {...actions} picked={partEdit.rect} onPicked={pickCell} chosen={free} unit={unit} things={picked.length} locked={chosen.length > 0 && !free.length} onUnlock={() => setSome(chosen, { locked: undefined })}
              onMakeUnit={() => { actions.onMakeUnit(); setOpen([]); }}
              onStyle={(key) => (free.length ? actions.onStyle(key) : edit((every) => { const next = restyle(every, key); return every.map((p, i) => (p.locked ? p : next[i])); }))}
            />
          </div>
        )}

        {tab === "layers" && (
          <div className="p-4 sm:p-5">
            <ModelLayers things={things} ids={ids} onChoose={setIds} onSet={setSome} onDrop={(gone) => drop(gone.filter((p) => !p.locked).map((p) => p.id))} onCopy={copy} onMerge={merge} onSplit={separate} onLine={align} onClear={empty} />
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
                <button type="button" disabled={busy || !seen.length} onClick={makeReal} className={real ? small : primaryButton}><FaCamera size={14} aria-hidden="true" /> {real ? t(["Make it again", "أنشئها مرة أخرى"]) : t(["Make the picture", "أنشئ الصورة"])}</button>
                {real && <button type="button" onClick={() => download(real.blob, `${number}-3d.png`)} className={primaryButton}><FaDownload size={13} aria-hidden="true" /> {t(["Save", "حفظ"])}</button>}
                {real && <ShareButton blob={real.blob} name={`${number}-3d.png`} />}
                <button type="button" disabled={busy || !seen.length} onClick={async () => download(await toBlob(stage.current.picture()), `${number}.png`)} className={small}><FaDownload size={13} aria-hidden="true" /> {t(["Save a quick picture", "حفظ صورة سريعة"])}</button>
              </div>
            </div>
            <div className="border-t border-gray-200 pt-4">
              <h3 className="font-bold text-ink">{t(["3D video", "فيديو ثلاثي الأبعاد"])}</h3>
              <p className="mt-1 text-sm text-gray-700">{t(["Your design is playing in 3D below. Choose how it moves and save the video.", "يُعرض تصميمك في الأسفل. اختر طريقة الحركة واحفظ الفيديو."])}</p>
              <button type="button" disabled={busy || !seen.length} onClick={() => filmBox.current?.scrollIntoView({ behavior: "smooth", block: "start" })} className={`${primaryButton} mt-3`}><FaVideo size={15} aria-hidden="true" /> {t(["Go to the video", "انتقل إلى الفيديو"])}</button>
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
            {designs.list.length > 1 && <Tick label={[`Send all my ${designs.list.length} designs together`, `أرسل تصاميمي كلها معاً (${designs.list.length})`]} checked={together} onChange={setTogether} />}
            {seen.length > 0 && <SendOrder number={number} message={message} pictures={pictures} subject={t([`3D design ${number}`, `تصميم ثلاثي الأبعاد ${number}`])} whatsappLabel={["Order on WhatsApp", "اطلب على واتساب"]} emailLabel={["Send by email", "أرسل بالبريد"]} />}
            <details className="border-t border-gray-200 pt-1">
              <summary className="min-h-[44px] flex items-center cursor-pointer font-bold text-ink">{t(["Cutting list", "قائمة القطع"])} ({seen.length})</summary>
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
            <div className="flex flex-col gap-2">
              <h4 className="font-bold text-ink">{t(["For SketchUp, AutoCAD, Blender or a 3D printer", "لبرامج SketchUp وAutoCAD وBlender والطباعة ثلاثية الأبعاد"])}</h4>
              <div className="flex flex-wrap gap-2">{["glb", "stl", "obj"].map((kind) => <button key={kind} type="button" disabled={!seen.length} onClick={() => saveModel(kind)} className={small}><FaDownload size={12} aria-hidden="true" /> {kind.toUpperCase()}</button>)}</div>
            </div>
            <p className="text-sm text-gray-600">{t(["Your design is kept in this browser. We check sizes and strength with you before making anything.", "يُحفظ تصميمك في هذا المتصفح، ونراجع المقاسات والمتانة معك قبل التنفيذ."])}</p>
          </div>
        )}
      </div>
      <FloatPreview source={() => stage.current?.canvas} area={root} />
    </div>
    <DesignConnect disabled={!seen.length || busy} name={shown.length === 1 ? thingName(shown[0][1]) : t(["Your 3D design", "تصميمك ثلاثي الأبعاد"])} number={number} message={message} pictures={pictures} subject={t([`3D design ${number}`, `تصميم ثلاثي الأبعاد ${number}`])} />
    <div ref={filmBox} className="min-h-[420px]">
    {filmNear && <Suspense fallback={null}>
      <ModelFilm parts={seen} place={place} photo={photo} onPlace={setPlace} title={shown.length === 1 ? thingName(shown[0][1]) : t(["Your 3D design", "تصميمك ثلاثي الأبعاد"])} detail={`${sizeText([w, h, d])} ${t(CM)}`} />
    </Suspense>}
    </div>
    {preview && <Suspense fallback={null}><ModelPreview parts={seen} place={place} photo={photo} sheet={preview} number={number} message={message} onClose={() => setPreview(null)} /></Suspense>}
    </>
  );
};

export default ModelMaker;
