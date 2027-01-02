import { Suspense, lazy, useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react";
import { FaArrowDown, FaArrowLeft, FaArrowRight, FaArrowUp, FaBuilding, FaClone, FaCube, FaCut, FaDownload, FaExpand, FaFilePdf, FaFolderOpen, FaMinus, FaObjectGroup, FaPencilAlt, FaPlus, FaRedo, FaSave, FaThLarge, FaDoorOpen, FaTrash, FaUndo, FaWhatsapp, FaVideo, FaWalking } from "react-icons/fa";
import HomePlan from "./HomePlan";
import ProductShelf from "./ProductShelf";
import ShapeBuilder from "./ShapeBuilder";
import ReplaceChoice from "./ReplaceChoice";
import StyleRow from "./StyleRow";
import CommandBar from "./CommandBar";
import { runCommand } from "./homeCommands";
import { readDxf, roomsFrom, toDxf } from "./homeDxf";
import SendOrder from "./SendOrder";
import DesignConnect from "./DesignConnect";
import { BuildingShelf, ChangePanel, OutsidePanel, RoomsPanel } from "./HomePanels";
import { createHomeStage } from "./homeStage";
import { M2, floorArea, floorName, planSheet, square } from "./homeSheet";
import { copyFloor, dressHome, furnish, heartOf, inside, newRoom, partsOf, readHome, rect, roomKind, spanOf, templates, thingFrom, thingOfParts, writeHome } from "./homes";
import { restyle } from "./modelStyles";
import { boundsOfAll, lineUp, looks, newId, restOn, spaceOut } from "./modelParts";
import { partActions } from "./partTools";
import PartsBar from "./PartsBar";
import ModelQuick from "./ModelQuick";
import { Nudge } from "./QuickBar";
import { moveLine } from "./grid";
import { useGridEdit } from "./useGridEdit";
import { cellBox, cellOn, lineOn, placeOn } from "./unitFront";
import { lookOfCell, planOf, unitKinds } from "./modelUnit";
import { besideHole, besideRoom, copyHole, copyRoom, growRoom, holeIn, mergeHoles, mergeRooms, mirrorRoom, placeIn, pushWall, splitHole, splitRoom, turnRoom, boxesOf, buildingPart, cutThing, mergeThings, partAt, repeatThing, takeApart, wallAt, withParts } from "./homeOps";
import { small } from "./modelWords";
import { orderNumber } from "./orderPhotos";
import { useNear } from "./useNear";
import DesignStrip from "./DesignStrip";
import { useDesigns } from "./useDesigns";
import { smallPicture } from "./designStore";
import { FileButton, TextField, download, photoError, photoToCanvas, primaryButton, remember, toBlob } from "./ui";
import { Tick } from "./controls";
import { t } from "../i18n";

const HomeFilm = lazy(() => import("./HomeFilm"));

const tabs = [["start", ["Start", "البداية"]], ["rooms", ["Rooms", "الغرف"]], ["things", ["+ Add", "+ إضافة"]], ["change", ["Change", "تعديل"]], ["outside", ["Outside", "الخارج"]], ["order", ["Order", "الطلب"]]];
const corners = [["corner", ["Corner", "زاوية"], [0.45, 0.95, 1]], ["front", ["Front", "أمام"], [0, 0.35, 1]], ["back", ["Back", "خلف"], [-0.45, 0.8, -1]], ["top", ["Top", "أعلى"], [0, 1, 0.02]]];
const chip = (on) => `min-h-[44px] inline-flex items-center gap-2 px-3.5 rounded-md border text-sm font-semibold transition-colors ${on ? "bg-maroon border-maroon text-white" : "bg-white border-gray-300 text-gray-800 hover:border-maroon hover:text-maroon"}`;
const make = (key) => templates.find(([k]) => k === key)[2]();

/** Undo and redo; edits in a row with the same key count as one. */
const reducer = (state, action) => {
  const { past, now, future } = state;
  if (action.type === "undo") return past.length ? { past: past.slice(0, -1), now: past.at(-1), future: [now, ...future] } : state;
  if (action.type === "open") return { past: [], now: action.now, future: [] };
  if (action.type === "redo") return future.length ? { past: [...past, now], now: future[0], future: future.slice(1) } : state;
  const next = action.edit(now);
  if (next === now) return state;
  if (action.key && action.key === state.key) return { ...state, now: next, future: [] };
  return { past: [...past.slice(-59), now], now: next, future: [], key: action.key };
};
const begin = () => {
  const wanted = new URLSearchParams(window.location.search).get("home");
  let kept = null;
  try { kept = readHome(JSON.stringify(remember.get("home", null))); } catch { /* nothing kept yet */ }
  const now = templates.some(([k]) => k === wanted) ? make(wanted) : kept || make("flat2");
  return { past: [], now, future: [], kept };
};

/** A room, a flat, a villa or a whole building: drawn on a plan, furnished, seen in 3D and walked through. */
const HomeDesigner = () => {
  const [history, dispatch] = useReducer(reducer, null, begin);
  const home = history.now;
  // The home that was on the screen last time, and whether this is that one.
  const [old] = useState(() => { const { kept, now } = history, sheet = remember.get("home", null)?.sheet; return { mine: kept === now, start: kept === now ? sheet : undefined, before: kept && kept !== now && !sheet ? kept : undefined }; });
  const fresh = useRef(old.mine ? null : home); // as it began: until something changes there is nothing to keep
  const [level, setLevel] = useState(0);
  const active = Math.min(level, home.floors.length - 1);
  const floor = home.floors[active];
  const [view, setView] = useState("3d"); // plan, 3d or walk
  const [whole, setWhole] = useState(false); // with the roof and the floors above
  const [low, setLow] = useState(true);
  const [near, setNear] = useState(false); // the chosen furniture is looked at from close by, to change its parts
  const [beside, setBeside] = useState(true); // new furniture is added, or takes the place of the chosen piece
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState("start");
  const [draw, setDraw] = useState(() => ({ step: 10, ortho: false, layers: { sizes: true, names: true, things: true, grid: true }, ...remember.get("home-draw", {}) }));
  const [guide, setGuide] = useState(null); // a plan of the customer to draw over: { picture, w, h, fade } or { lines }
  const [tool, setTool] = useState("");
  const [kind, setKind] = useState("living");
  const [selected, setSelected] = useState(null);
  const [time, setTime] = useState("day");
  const [failed, setFailed] = useState(false);
  const [problem, setProblem] = useState(null);
  const [busy, setBusy] = useState(false);
  const [who, setWho] = useState({ name: "", notes: "" });
  const [number] = useState(orderNumber);
  const [filmBox, filmNear] = useNear();
  const host = useRef(null);
  const stage = useRef(null);
  const drag = useRef(null);
  const drags = useRef(0);
  const panel = useRef(null);
  const steps = useRef(new Set()); // the walking keys and buttons held down

  const edit = useCallback((change, key) => { setProblem(null); dispatch({ edit: change, key }); }, []);
  const editFloor = useCallback((change, key) => edit((h) => ({ ...h, floors: h.floors.map((f, k) => (k === active ? change(f) : f)) }), key && `${key} ${active}`), [edit, active]);
  const room = selected?.kind === "room" ? floor.rooms.find((r) => r.id === selected.id) : null;
  const hole = selected?.kind === "hole" ? floor.holes.find((q) => q.id === selected.id) : null;
  const thing = selected?.kind === "thing" ? floor.things.find((q) => q.id === selected.id) : null;
  const several = useMemo(() => (thing ? floor.things.filter((q) => (selected.ids || [thing.id]).includes(q.id)) : []), [thing, floor, selected]);
  const partIds = thing && several.length === 1 && selected.parts?.length ? selected.parts : null;
  const close = near && Boolean(thing) && several.length === 1 && view === "3d";
  const [cells, setCells] = useState(false); // close by, taps choose columns and rows instead of single parts
  const inCells = close && cells;
  const [joining, setJoining] = useState(false); // the next rooms that are touched become one with the chosen room
  const [many, setMany] = useState(false); // each tap adds to the furniture that is chosen
  const choose = (next, more = many) => {
    if (joining && next?.kind === "room" && room) { if (next.id !== room.id) join([next.id]); return; }
    setJoining(false);
    setSelected((was) => {
      if (next?.kind !== "thing" || !more) return next;
      const ids = was?.kind === "thing" ? was.ids || [was.id] : [];
      return { ...next, ids: ids.includes(next.id) ? ids : [...ids, next.id] };
    });
    if (next) setTab("change");
  };

  /* The 3D view */
  useEffect(() => {
    try { stage.current = createHomeStage(host.current); } catch { setFailed(true); setView("plan"); return undefined; }
    const watcher = new ResizeObserver(() => stage.current?.resize());
    watcher.observe(host.current);
    stage.current.resize();
    return () => { watcher.disconnect(); stage.current.dispose(); stage.current = null; };
  }, []);
  useEffect(() => { stage.current?.show(home, { active, whole, low }); }, [home, active, whole, low]);
  useEffect(() => { stage.current?.frame(selected?.kind, selected?.id, selected || {}); }, [selected, home, active, low]);
  useEffect(() => { stage.current?.time(time); }, [time]);
  useEffect(() => { if (!stage.current?.walking()) stage.current?.doors(open ? 1 : 0); }, [open]);
  const look = useCallback((from) => { stage.current?.resize(); stage.current?.look(from); }, []);
  // A new home, another floor or another way of looking brings it all into view again.
  const [shown, setShown] = useState(0);
  const closeTo = close ? thing.id : null;
  useEffect(() => { stage.current?.close(closeTo); look(whole ? [0.6, 0.45, 1] : closeTo ? (inCells ? [Math.sin((thing.turn * Math.PI) / 180), 0.22, Math.cos((thing.turn * Math.PI) / 180)] : [0.55, 0.5, 1]) : corners[0][2]); }, [look, whole, active, shown, closeTo, inCells]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (view === "walk") { stage.current?.resize(); stage.current?.walk(true, room?.id); host.current?.focus({ preventScroll: true }); }
    else if (stage.current?.walking()) { stage.current.walk(false); setOpen(false); look(corners[0][2]); }
    else if (view === "3d") stage.current?.resize();
  }, [view, active]); // eslint-disable-line react-hooks/exhaustive-deps
  // Something else to change is read from its beginning.
  useEffect(() => { if (panel.current) panel.current.scrollTop = 0; }, [tab, selected?.id]);
  const nameOfHome = (one) => { const n = one.floors.length, rooms = one.floors.reduce((a, f) => a + f.rooms.length, 0); return n > 1 ? [`${n} floors, ${rooms} rooms`, `${n} طوابق، ${rooms} غرف`] : [`${rooms} ${rooms === 1 ? "room" : "rooms"}`, `الغرف: ${rooms}`]; };
  const designs = useDesigns({
    shelf: "homes", value: home, changed: home !== fresh.current, start: old.start, before: old.before,
    show: () => ({ title: nameOfHome(home), picture: stage.current ? smallPicture(stage.current.canvas) : "" }),
    onOpen: (kept) => { fresh.current = null; screen(kept); },
    read: (kept) => readHome(JSON.stringify({ ehanHome: 1, ...kept })),
  });
  const { active: sheet } = designs;
  useEffect(() => { if (home !== fresh.current) remember.set("home", { ehanHome: 1, ...home, sheet }); }, [home, sheet]);
  useEffect(() => { if (window.location.search.includes("home=")) window.history.replaceState(window.history.state, "", window.location.pathname); }, []);

  // Walking goes on while a key or a button is held.
  useEffect(() => {
    if (view !== "walk") return undefined;
    let last = performance.now();
    let job = requestAnimationFrame(function go(now) {
      job = requestAnimationFrame(go);
      const s = Math.min((now - last) / 1000, 0.1);
      last = now;
      const held = steps.current;
      if (!held.size) return;
      const by = (a, b) => (held.has(a) ? 1 : 0) - (held.has(b) ? 1 : 0);
      stage.current?.step({ ahead: by("ahead", "back") * 230 * s, turn: by("left", "right") * 1.6 * s, side: by("sideright", "sideleft") * 180 * s });
    });
    const up = () => steps.current.clear();
    window.addEventListener("blur", up);
    return () => { cancelAnimationFrame(job); window.removeEventListener("blur", up); steps.current = new Set(); };
  }, [view]);
  useEffect(() => remember.set("home-draw", draw), [draw]);
  const walkKeys = { ArrowUp: "ahead", w: "ahead", ArrowDown: "back", s: "back", ArrowLeft: "left", ArrowRight: "right", a: "sideleft", d: "sideright" };

  /** Another home on the screen. The one before is kept in the row of designs. */
  const start = (next) => { designs.begin(); fresh.current = next; screen(next); };
  const screen = (next) => { setNear(false); setCells(false); setJoining(false); setGuide(null); setOpen(false); setWho((q) => ({ ...q, notes: "" })); dispatch({ type: "open", now: next }); setLevel(0); setSelected(null); setTool(""); setWhole(next.floors.length > 1); if (view === "walk") setView("3d"); setShown((n) => n + 1); };
  const travel = (type) => { dispatch({ type }); };
  const change = (list, id) => (values, key) => editFloor((f) => ({ ...f, [list]: f[list].map((o) => (o.id === id ? { ...o, ...values } : o)) }), key && `${id} ${key}`);
  /** New furniture stands in the chosen room, else in the largest one. */
  const addThing = (made) => {
    if (thing && !beside) {
      const next = { ...made, x: thing.x, z: thing.z, turn: thing.turn };
      editFloor((f) => ({ ...f, things: f.things.map((q) => (q.id === thing.id ? next : q)) }));
      setSelected({ kind: "thing", id: next.id });
      return;
    }
    const into = room || (thing && floor.rooms.find((r) => inside([thing.x, thing.z], r.points))) || [...floor.rooms].sort((a, b) => { const s = (r) => { const [x0, z0, x1, z1] = spanOf(r.points); return (x1 - x0) * (z1 - z0) * (r.walls === "full" ? 1 : 0.01); }; return s(b) - s(a); })[0];
    const [x, z] = into ? heartOf(into.points) : [0, 0];
    const near = floor.things.filter((q) => Math.hypot(q.x - x, q.z - z) < 25).length;
    const placed = { ...made, x: x + near * 30, z: z + near * 30 };
    editFloor((f) => ({ ...f, things: [...f.things, placed] }));
    setSelected({ kind: "thing", id: placed.id });
    setNear(false);
    if (whole) setWhole(false); // it could not be seen under the roof
    if (view === "walk") setView("3d");
  };
  const addRoom = () => {
    const spans = floor.rooms.map((r) => spanOf(r.points));
    const [x, z] = spans.length ? [Math.max(...spans.map((s) => s[2])), Math.min(...spans.map((s) => s[1]))] : [0, 0];
    const [w, d] = { bath: [250, 200], store: [200, 200], hall: [400, 130], laundry: [220, 200], garden: [800, 600], parking: [350, 600], balcony: [400, 160] }[kind] || [450, 400];
    const made = newRoom(kind, rect(x, z, x + w, z + d));
    editFloor((f) => ({ ...f, rooms: [...f.rooms, made] }));
    choose({ kind: "room", id: made.id });
    setShown((n) => n + 1);
  };
  const remove = () => {
    if (!selected) return;
    if (partIds) { const left = partsOf(thing).filter((p) => !partIds.includes(p.id)); if (left.length) { editFloor((f) => ({ ...f, things: f.things.map((q) => (q.id === thing.id ? withParts(q, left) : q)) })); setSelected({ kind: "thing", id: thing.id }); return; } }
    if (several.length > 1) { putThings(several, []); setSelected(null); return; }
    const list = { room: "rooms", hole: "holes", thing: "things" }[selected.kind];
    editFloor((f) => ({ ...f, [list]: f[list].filter((o) => o.id !== selected.id), ...(room && { things: f.things.filter((q) => !inside([q.x, q.z], room.points)) }) }));
    setSelected(null);
  };
  const copyThing = () => { const made = { ...thing, id: newId("t"), x: thing.x + 40, z: thing.z + 40, up: undefined }; editFloor((f) => ({ ...f, things: [...f.things, made] })); setSelected({ kind: "thing", id: made.id }); };
  /** Other furniture in the place of some of it. */
  const putThings = (old, made, chooses = made) => {
    const gone = new Set(old.map((q) => q.id));
    editFloor((f) => { const at = f.things.findIndex((q) => gone.has(q.id)); return { ...f, things: [...f.things.slice(0, at), ...made, ...f.things.slice(at).filter((q) => !gone.has(q.id))] }; });
    if (chooses.length) setSelected({ kind: "thing", id: chooses[0].id, ...(chooses.length > 1 && { ids: chooses.map((q) => q.id) }) });
  };
  /** Moves furniture to where simple boxes in its place were put. */
  const follow = (boxes) => { const at = new Map(boxes.map((b) => [b.id, b.at])); editFloor((f) => ({ ...f, things: f.things.map((q) => { const p = at.get(q.id); return p ? { ...q, x: p[0], y: Math.max(p[1], 0), z: p[2] } : q; }) })); };
  const onSeveral = {
    merge: () => putThings(several, [mergeThings(several)]),
    copy: () => { const made = several.map((q) => ({ ...q, id: newId("t"), x: q.x + 40, z: q.z + 40, up: undefined })); editFloor((f) => ({ ...f, things: [...f.things, ...made] })); setSelected({ kind: "thing", id: made[0].id, ids: made.map((q) => q.id) }); },
    remove: () => { putThings(several, []); setSelected(null); },
    line: (key) => { const boxes = boxesOf(several); follow(lineUp(boxes.map((b) => [b]), boundsOfAll(boxes), key)); },
    space: () => follow(spaceOut(boxesOf(several).map((b) => [b]))),
    style: (key) => editFloor((f) => ({ ...f, things: f.things.map((q) => (several.some((o) => o.id === q.id) ? withParts(q, restyle(partsOf(q), key)) : q)) })),
  };
  /** What can be done with the chosen furniture, or with some of its parts. */
  const thingActions = () => {
    const parts = partsOf(thing);
    const setAll = (next, chooses, key) => {
      if (!next.length) { remove(); return; }
      if (next !== parts) editFloor((f) => ({ ...f, things: f.things.map((q) => (q.id === thing.id ? withParts(thing, next) : q)) }), key && `${thing.id} ${key}`);
      if (chooses) setSelected({ kind: "thing", id: thing.id, ...(chooses.length && { parts: chooses }) });
    };
    const act = (ids, commit) => partActions({ parts, ids, commit, fail: setProblem });
    if (partIds) return { ...act(partIds, setAll), setAll };
    const all = parts.map((p) => p.id);
    const whole = act(all, (next, _, key) => setAll(next, undefined, key));
    return {
      ...whole, setAll, onAdd: (key) => { act(all, setAll).onAdd(key); setNear(true); }, onAlike: undefined, onLine: undefined,
      onTurn: (by) => change("things", thing.id)({ turn: (thing.turn + by + 360) % 360 }),
      onSplit: () => putThings([thing], takeApart(thing)),
      onCut: (how) => { const made = cutThing(thing, how); if (made) putThings([thing], made); else setProblem(["This shape cannot be cut this way. Try another direction, or cut one of its parts.", "لا يمكن تقسيم هذا الشكل بهذه الطريقة. جرّب اتجاهاً آخر أو قسّم إحدى قطعه."]); },
      onRepeat: (how) => { if (how.way === "copy") editFloor((f) => ({ ...f, things: [...f.things, ...repeatThing(thing, how)] })); else whole.onRepeat(how); },
      onDrop: () => { const [me] = boxesOf([thing]); change("things", thing.id)({ y: restOn([me], boxesOf(floor.things.filter((q) => q.id !== thing.id))) }); },
    };
  };
  const furnishRoom = (r) => editFloor((f) => { const rest = f.things.filter((q) => !inside([q.x, q.z], r.points)); return { ...f, things: [...rest, ...furnish(r, f.holes, home.height)] }; });
  const furnishAll = () => editFloor((f) => ({ ...f, things: f.rooms.flatMap((r) => furnish(r, f.holes, home.height)) }));

  /* Columns and rows of a cabinet, on the 3D view itself */
  const [cell, setCell] = useState(null); // { of: the unit, rect }
  const unit = useMemo(() => {
    if (!inCells) return null;
    const parts = partsOf(thing), key = cell && parts.some((p) => p.unit === cell.of) ? cell.of : parts.find((p) => p.unit && p.plan)?.unit;
    return key ? parts.filter((p) => p.unit === key) : null;
  }, [inCells, thing, cell]);
  const unitKey = unit?.[0].unit;
  const plan = useMemo(() => (unit ? planOf(unit) : null), [unit]);
  /** The whole piece of furniture with other parts; it stays chosen as a whole. */
  const renewThing = (next, _, key) => editFloor((f) => ({ ...f, things: f.things.map((q) => (q.id === thing.id ? withParts(q, next) : q)) }), key && `${thing.id} ${key}`);
  const onUnit = (values, key) => partActions({ parts: partsOf(thing), ids: unit.map((p) => p.id), commit: renewThing, fail: setProblem }).onUnit(values, key);
  const pickCell = (rect) => setCell(rect && { of: unitKey, rect });
  const partEdit = useGridEdit(plan?.grid, (grid, key) => onUnit({ grid }, key), cell && cell.of === unitKey ? cell.rect : null, pickCell);
  useEffect(() => { stage.current?.tint(thing, inCells && unit && partEdit.rect ? cellBox(unit, plan, partEdit.rect)[0] : null); });
  const frontAt = (hit, one) => { const [x, y, z] = placeIn(thing, hit.at).at; return placeOn(one, { x, y, z }); };
  const openCells = () => { setNear(true); setCells(true); setCell(null); setSelected({ kind: "thing", id: thing.id }); setTab("change"); if (view !== "3d") setView("3d"); };

  /* Rooms, doors and windows, in one tap */
  const cutRoom = (axis) => { const made = splitRoom(floor, room.id, { axis, count: 2 }); if (made) editFloor(() => made.floor); else setProblem(["The rooms would be too small to split.", "الغرفة صغيرة جداً للتقسيم."]); };
  const join = (ids) => {
    let next = floor, left = [...new Set(ids)].filter((id) => id !== room.id), moved = true;
    // A room further away can be joined once the one between is.
    while (left.length && moved) { moved = false; for (const id of left) { const made = mergeRooms(next, room.id, id); if (made) { next = made; left = left.filter((k) => k !== id); moved = true; } } }
    if (next !== floor) editFloor(() => next);
    setProblem(left.length ? ["Only rooms that share a wall can become one.", "يمكن دمج الغرف التي بينها جدار مشترك فقط."] : null);
    setJoining(false);
  };
  const sizeRoom = (axis, by) => {
    // The wall on the right, or the one in front, moves.
    const { points } = room, far = Math.max(...points.map((p) => p[axis]));
    const side = points.map((p, i) => [i, p, points[(i + 1) % points.length]]).filter(([, p, q]) => Math.abs(p[axis] - far) < 1 && Math.abs(q[axis] - far) < 1).sort((m, n) => Math.hypot(n[1][0] - n[2][0], n[1][1] - n[2][1]) - Math.hypot(m[1][0] - m[2][0], m[1][1] - m[2][1]))[0];
    const [x0, z0, x1, z1] = spanOf(points);
    if ([x1 - x0, z1 - z0][axis] + by < 80) return;
    editFloor((f) => (side ? pushWall(f, room.id, side[0], by) : growRoom(f, room.id, by > 0 ? 1.05 : 1 / 1.05)), `${room.id} size ${axis}`);
  };
  const addOpening = (key) => {
    const { points } = room, side = selected.side ?? points.map((p, i) => [i, Math.hypot(p[0] - points[(i + 1) % points.length][0], p[1] - points[(i + 1) % points.length][1])]).sort((a, b) => b[1] - a[1])[0][0];
    const made = holeIn(floor, room.id, side, key);
    editFloor((f) => ({ ...f, holes: [...f.holes, made] }));
    choose({ kind: "hole", id: made.id }, false);
  };

  /* The floors */
  const addFloor = (same) => {
    const made = same ? copyFloor(floor) : { id: newId("f"), rooms: floor.rooms.filter((r) => r.walls === "full").map((r) => ({ ...r, id: newId("r") })), holes: floor.holes.map((q) => ({ ...q, id: newId("h") })), things: [] };
    edit((h) => ({ ...h, floors: [...h.floors.slice(0, active + 1), made, ...h.floors.slice(active + 1)] }));
    setLevel(active + 1);
    setSelected(null);
  };
  const dropFloor = () => { edit((h) => ({ ...h, floors: h.floors.filter((_, k) => k !== active) })); setLevel(Math.max(active - 1, 0)); setSelected(null); };

  /* The finger on the 3D view */
  const roomUnder = (hit) => { const at = hit?.at || (hit?.point && [hit.point.x, 0, hit.point.z]); return at ? floor.rooms.find((r) => inside([at[0], at[2]], r.points))?.id : null; };
  const onDown = (e) => {
    const s = stage.current;
    if (!s || e.button) return;
    if (view === "walk") { drag.current = { walk: true, x: e.clientX, y: e.clientY }; e.currentTarget.setPointerCapture(e.pointerId); return; }
    const hit = whole ? null : s.pick(e);
    drag.current = { x: e.clientX, y: e.clientY, hit, pointer: e.pointerId };
    if (joining && room) {
      // Slide from room to room, or tap them one after the other.
      s.controls.enabled = false;
      e.currentTarget.setPointerCapture(e.pointerId);
      drag.current.join = [roomUnder(hit)].filter(Boolean);
      return;
    }
    if (inCells) {
      if (!hit?.thing) return;
      const parts = partsOf(thing), key = parts.find((p) => p.id === partAt(thing, hit.at))?.unit || unitKey, one = parts.filter((p) => p.unit === key);
      if (!key || !one.some((p) => p.plan)) return;
      const { grid, size } = planOf(one), at = frontAt(hit, one), line = lineOn(grid, at, size), from = cellOn(grid, at);
      s.controls.enabled = false;
      e.currentTarget.setPointerCapture(e.pointerId);
      drags.current += 1;
      Object.assign(drag.current, { cells: true, ...(line ? { ...line, key: `line ${drags.current}` } : { from }) });
      if (!line && from) setCell({ of: key, rect: { c: from.c, r: from.r, cs: from.cs, rs: from.rs } });
      return;
    }
    if (close) {
      // Close by, each tap chooses a part, and dragging moves it.
      const id = hit?.thing && partAt(thing, hit.at);
      if (!id) return;
      const held = partIds || [];
      const next = many || e.shiftKey ? (held.includes(id) ? held.filter((k) => k !== id) : [...held, id]) : held.includes(id) ? held : [id];
      s.controls.enabled = false;
      e.currentTarget.setPointerCapture(e.pointerId);
      drags.current += 1;
      Object.assign(drag.current, { q: thing, piece: next, from: s.onLevel(e, hit.point.y), high: hit.point.y, key: `part ${drags.current}` });
      setSelected({ kind: "thing", id: thing.id, ...(next.length && { parts: next }) });
      setTab("change");
      return;
    }
    if (hit?.thing) {
      const q = floor.things.find((o) => o.id === hit.thing);
      s.controls.enabled = false;
      e.currentTarget.setPointerCapture(e.pointerId);
      drags.current += 1;
      Object.assign(drag.current, { q, from: s.onLevel(e, hit.point.y), high: hit.point.y, key: `drag ${drags.current}` });
      // A tap on what is chosen already goes on to the part under the finger.
      const more = many || e.shiftKey;
      const ids = selected?.ids || [];
      if (!more && selected?.kind === "thing" && (selected.id === hit.thing || ids.includes(hit.thing))) drag.current.part = ids.length > 1 ? null : partAt(q, hit.at);
      else choose({ kind: "thing", id: hit.thing }, more);
      drag.current.all = more ? [...new Set([...several.map((o) => o.id), q.id])] : ids.includes(q.id) ? ids : [q.id];
      drag.current.was = floor.things;
    }
  };
  const onMove = (e) => {
    const g = drag.current;
    if (!g) return;
    if (g.walk) { stage.current.step({ turn: (e.clientX - g.x) * 0.005, tilt: (e.clientY - g.y) * 0.004 }); g.x = e.clientX; g.y = e.clientY; return; }
    if (g.join) { const id = roomUnder(stage.current.pick(e)); if (id && !g.join.includes(id)) g.join.push(id); return; }
    if (g.cells) {
      const hit = stage.current.pick(e);
      if (!hit?.thing || !unit) return;
      const at = frontAt(hit, unit);
      if (g.way) partEdit.save(moveLine(plan.grid, g.way, g.i, at[g.way === "cols" ? 0 : 1]), partEdit.rect, g.key);
      else if (g.from) { const to = cellOn(plan.grid, at); if (to) partEdit.range(g.from, to); }
      return;
    }
    if (!g.q || (!g.moved && Math.hypot(e.clientX - g.x, e.clientY - g.y) < 5)) return;
    g.moved = true;
    const at = stage.current.onLevel(e, g.high);
    if (!at || !g.from || at.distanceTo(g.from) > 6000) return;
    if (g.piece) {
      const a = (g.q.turn * Math.PI) / 180;
      const [dx, dz] = [at.x - g.from.x, at.z - g.from.z];
      const by = [dx * Math.cos(a) - dz * Math.sin(a), 0, dx * Math.sin(a) + dz * Math.cos(a)].map(Math.round);
      const moved = withParts(g.q, partsOf(g.q).map((p) => (g.piece.includes(p.id) && !p.locked ? { ...p, at: p.at.map((n, i) => n + by[i]) } : p)));
      editFloor((f) => ({ ...f, things: f.things.map((o) => (o.id === g.q.id ? moved : o)) }), g.key);
      return;
    }
    const by = [at.x - g.from.x, at.z - g.from.z].map((n) => Math.round(n / 5) * 5);
    editFloor((f) => ({ ...f, things: f.things.map((o) => { const q = g.all.includes(o.id) && g.was.find((k) => k.id === o.id); return q ? { ...o, x: q.x + by[0], z: q.z + by[1] } : o; }) }), g.key);
  };
  const onUp = (e) => {
    const g = drag.current;
    drag.current = null;
    if (!g || g.walk) return;
    if (stage.current) stage.current.controls.enabled = true;
    if (g.join) { if (e.type === "pointerup" && g.join.some((id) => id !== room?.id)) join(g.join); return; }
    if (g.cells) return;
    if (e.type === "pointerup" && whole && Math.hypot(e.clientX - g.x, e.clientY - g.y) < 6) {
      const k = stage.current?.storeyAt(e);
      if (k !== null && k !== undefined) { setLevel(k); setWhole(false); setTab("change"); }
      return;
    }
    if (close) { if (inCells) { if (!g.hit) setCell(null); return; } if (!g.hit && !g.piece && Math.hypot(e.clientX - g.x, e.clientY - g.y) < 6) setSelected({ kind: "thing", id: thing.id }); return; }
    if (e.type === "pointerup" && g.q && !g.moved && g.part) { setNear(true); setSelected({ kind: "thing", id: g.q.id, parts: [g.part] }); setTab("change"); return; }
    if (e.type !== "pointerup" || g.q || Math.hypot(e.clientX - g.x, e.clientY - g.y) > 5 || whole) return;
    if (g.hit?.hole) choose({ kind: "hole", id: g.hit.hole });
    else if (g.hit?.room) choose({ kind: "room", id: g.hit.room });
    else {
      const wall = g.hit?.wall && wallAt(floor, [g.hit.point.x, g.hit.point.z]);
      if (wall) choose({ kind: "room", id: wall.id, side: wall.side }); else setSelected(null);
    }
  };
  const saveDxf = () => download(new Blob([toDxf(floor, home.height)], { type: "application/dxf" }), `${number}-floor-${active}.dxf`);
  const command = (text) => runCommand(text, {
    floor, room, hole, things: several, side: selected?.side, kind, step: draw.step, ortho: draw.ortho, layers: draw.layers,
    floorTo: (change) => { editFloor(change); if (view === "walk") setView("3d"); }, homeTo: (values) => edit((h) => ({ ...h, ...values })), select: (next) => choose(next, false), remove, travel, dxf: saveDxf,
    draw: (way, which) => { setKind(which); setTool(way); setView("plan"); setSelected(null); }, set: (values) => setDraw((now) => ({ ...now, ...values })),
    view: (next) => { if (failed && next !== "plan") return; setView(next); setTool(""); if (next === "walk") setWhole(false); },
    mirror: () => several.forEach((q) => editFloor((f) => ({ ...f, things: f.things.map((o) => (o.id === q.id ? { ...o, turn: (360 - o.turn) % 360 } : o)) }))),
    grow: (by) => { if (several.length === 1) thingActions().onGrow(by); },
  });
  /** A plan of the customer: a drawing becomes rooms, a picture is drawn over. */
  const addPlan = async (file) => {
    setProblem(null);
    try {
      if (/\.dxf$/i.test(file.name)) {
        const { rooms, lines } = roomsFrom(readDxf(await file.text()));
        setGuide({ lines });
        if (rooms.length) { editFloor((f) => ({ ...f, rooms, holes: [], things: [] })); setSelected(null); }
        else setProblem(["No closed rooms were found in this drawing. Its lines are on the plan in blue: draw the rooms over them.", "لم نجد غرفاً مغلقة في هذا الرسم. خطوطه ظاهرة بالأزرق على المخطط: ارسم الغرف فوقها."]);
      } else {
        const canvas = await photoToCanvas(file, 2000);
        setGuide({ picture: canvas.toDataURL("image/jpeg", 0.85), w: 1500, h: (1500 * canvas.height) / canvas.width, fade: 0.6, ratio: canvas.height / canvas.width });
      }
      setView("plan");
    } catch { setProblem(/\.dxf$/i.test(file.name) ? ["This DXF file could not be read. Save it again as a text (ASCII) DXF.", "تعذر قراءة ملف DXF. احفظه مجدداً بصيغة DXF نصية (ASCII)."] : photoError); }
  };
  const onKey = (e) => {
    if (e.target.closest("input, textarea, select")) return;
    const command = e.ctrlKey || e.metaKey;
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (command && key === "z") { e.preventDefault(); travel(e.shiftKey ? "redo" : "undo"); return; }
    if (command && key === "y") { e.preventDefault(); travel("redo"); return; }
    if (view === "walk") { if (walkKeys[key] && !command) { e.preventDefault(); steps.current.add(walkKeys[key]); } return; }
    if (e.key === "F8") { e.preventDefault(); setDraw({ ...draw, ortho: !draw.ortho }); return; }
    if (e.key === "Escape") { setTool(""); if (close) { setNear(false); setSelected({ kind: "thing", id: thing.id }); } else setSelected(null); return; }
    if (!selected) return;
    if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); remove(); return; }
    const by = { ArrowLeft: [-5, 0], ArrowRight: [5, 0], ArrowUp: [0, -5], ArrowDown: [0, 5] }[e.key];
    if (thing && by) { e.preventDefault(); change("things", thing.id)({ x: thing.x + by[0], z: thing.z + by[1] }, "keys"); }
    if (thing && key === "r") change("things", thing.id)({ turn: (thing.turn + 45) % 360 });
    if (thing && command && key === "d") { e.preventDefault(); copyThing(); }
  };
  const pad = (way) => ({
    onPointerDown: (e) => { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); steps.current.add(way); },
    onPointerUp: () => steps.current.delete(way), onPointerCancel: () => steps.current.delete(way),
    onKeyDown: (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); steps.current.add(way); } },
    onKeyUp: () => steps.current.delete(way), onBlur: () => steps.current.delete(way), onContextMenu: (e) => e.preventDefault(),
  });

  /* Papers and orders */
  const total = home.floors.reduce((s, f) => s + floorArea(f), 0);
  const counted = useMemo(() => {
    const list = new Map();
    for (const f of home.floors) for (const q of f.things) { const name = t(q.name); list.set(name, (list.get(name) || 0) + 1); }
    return [...list].sort((a, b) => b[1] - a[1]);
  }, [home]);
  const picture = () => (view === "walk" ? stage.current.picture() : stage.current.picture(corners[0][2], home.floors.length > 1 || home.roof !== "none"));
  const sheets = () => home.floors.map((_, k) => planSheet(home, k, number));
  const savePdf = async () => {
    setBusy(true);
    try {
      const { imagesToPdf } = await import("./files");
      const views = stage.current && !failed ? [stage.current.picture([0.6, 0.45, 1], true), stage.current.picture(corners[0][2], false)] : [];
      download(await imagesToPdf([...sheets(), ...views]), `${number}-home.pdf`);
    } catch {
      setProblem(["The PDF could not be made on this device.", "تعذر إنشاء ملف PDF على هذا الجهاز."]);
    }
    setBusy(false);
  };
  const reopen = async (file) => {
    try { start(readHome(await file.text())); fresh.current = null; } catch { setProblem(["This is not a saved home. Choose the .json file you saved from this page.", "هذا الملف ليس تصميم منزل محفوظاً. اختر ملف json الذي حفظته من هذه الصفحة."]); }
  };
  const message = (links) => [
    t(["Hello Ehan Tech, I designed this home on your website. Please send me a price.", "مرحباً إيهان تيك، صممت هذا المنزل في موقعكم. أرجو إرسال السعر."]),
    `${t(["Order no.", "رقم الطلب"])}: ${number}`,
    "",
    `${t(home.name)}: ${square(total)} ${t(M2)}, ${t([`${home.floors.length} floor${home.floors.length > 1 ? "s" : ""}`, `عدد الطوابق ${home.floors.length}`])}`,
    ...home.floors.slice(0, 8).map((f, k) => `${floorName(k)}: ${f.rooms.map((r) => `${t(r.name)} ${square(floorArea({ rooms: [{ ...r, walls: "full" }] }))}`).join(t([", ", "، "]))}`),
    ...(counted.length ? ["", `${t(["Furniture", "الأثاث"])}: ${counted.slice(0, 25).map(([name, n]) => `${n} × ${name}`).join(t([", ", "، "]))}`] : []),
    ...(who.name.trim() ? ["", `${t(["Name", "الاسم"])}: ${who.name.trim()}`] : []),
    ...(who.notes.trim() ? [`${t(["Notes", "ملاحظات"])}: ${who.notes.trim()}`] : []),
    ...(links ? ["", `${t(["Pictures", "الصور"])}:`, ...links] : []),
  ].join("\n");
  const pictures = () => [...(failed ? [] : [{ canvas: picture(), name: `${number}-3d` }]), ...sheets().slice(0, 5).map((canvas, k) => ({ canvas, name: `${number}-plan-${k}` }))];

  const inWalk = view === "walk";
  const actions = thing && several.length === 1 ? thingActions() : null;
  /** The buttons over the picture, for what is chosen: [key, name, icon, what it does, the main one]. */
  const quick = (() => {
    if (several.length > 1) return [["merge", ["Merge", "دمج"], FaObjectGroup, onSeveral.merge, true], ["copy", ["Copy", "نسخ"], FaClone, onSeveral.copy], ["drop", ["Delete", "حذف"], FaTrash, remove]];
    if (room && !close) {
      if (joining) return [["stop", ["Cancel", "إلغاء"], FaArrowLeft, () => setJoining(false), true]];
      return [
        ["cutx", ["Split across", "تقسيم عرضي"], FaCut, () => cutRoom(0), true], ["cutz", ["Split down", "تقسيم طولي"], FaCut, () => cutRoom(1), true],
        ...(besideRoom(floor, room.id).length ? [["join", ["Merge rooms", "دمج الغرف"], FaObjectGroup, () => setJoining(true), true]] : []),
        ["door", ["Door", "باب"], FaDoorOpen, () => addOpening("door")], ["window", ["Window", "نافذة"], FaThLarge, () => addOpening("window")],
        ["turn", ["Turn", "تدوير"], FaRedo, () => editFloor((f) => turnRoom(f, room.id))], ["mirror", ["Mirror", "عكس"], FaArrowRight, () => editFloor((f) => mirrorRoom(f, room.id))],
        ["copy", ["Copy", "نسخ"], FaClone, () => { const made = copyRoom(floor, room.id); editFloor(() => made.floor); choose({ kind: "room", id: made.id }, false); setShown((n) => n + 1); }], ["drop", ["Delete", "حذف"], FaTrash, remove],
      ];
    }
    if (hole) {
      const failed2 = ["There is no room for this in the wall.", "لا توجد مساحة كافية لذلك في الجدار."];
      const wide = (by) => () => change("holes", hole.id)({ w: Math.max(hole.w + by, 30) }, "wide");
      return [
        ["split", ["Split in 2", "قسّم إلى 2"], FaCut, () => { const made = splitHole(floor, hole.id, 2); if (made) editFloor(() => made); else setProblem(failed2); }, true],
        ...(besideHole(floor, hole.id) ? [["merge", ["Merge with the next", "دمج مع التالي"], FaObjectGroup, () => { const made = mergeHoles(floor, hole.id); if (made) editFloor(() => made); }, true]] : []),
        ["wide", ["Wider", "أعرض"], FaPlus, wide(10)], ["thin", ["Narrower", "أضيق"], FaMinus, wide(-10)],
        ["copy", ["Copy", "نسخ"], FaClone, () => { const made = copyHole(floor, hole.id); if (made) { editFloor(() => made.floor); choose({ kind: "hole", id: made.id }, false); } else setProblem(failed2); }], ["drop", ["Delete", "حذف"], FaTrash, remove],
      ];
    }
    if (!actions) return [];
    const back = ["back", ["Back to the home", "العودة إلى المنزل"], FaArrowLeft, () => { setNear(false); setCells(false); setSelected({ kind: "thing", id: thing.id }); }, true];
    const grid = ["grid", ["Columns and rows", "الأعمدة والصفوف"], FaThLarge, openCells, true];
    if (inCells) return [back];
    const sizes = [["big", ["Bigger", "أكبر"], FaPlus, () => actions.onGrow(1.1)], ["small", ["Smaller", "أصغر"], FaMinus, () => actions.onGrow(1 / 1.1)]];
    if (partIds) return [...(close ? [back] : []), ["wide", ["Wider", "أعرض"], FaPlus, () => actions.onSize(0, 1.15)], ["high", ["Taller", "أطول"], FaArrowUp, () => actions.onSize(1, 1.15)], ...sizes, ["cut", ["Cut in 2", "قسّم إلى 2"], FaCut, () => actions.onCut({ axis: 0, count: 2 })], ["copy", ["Copy", "نسخ"], FaClone, actions.onCopy], ["drop", ["Delete", "حذف"], FaTrash, remove]];
    const parts = view === "3d" ? [["parts", ["Change its parts", "غيّر قطعها"], FaPencilAlt, () => { setNear(true); setCells(false); setTab("change"); }, true], grid] : [grid];
    return [...(close ? [back, grid] : parts), ...sizes, ["turn", ["Turn", "تدوير"], FaRedo, () => actions.onTurn(45)], ["copy", ["Copy", "نسخ"], FaClone, copyThing], ["drop", ["Delete", "حذف"], FaTrash, remove]];
  })();
  const roomSpan = room && spanOf(room.points);
  const dots = looks.map(([, name, hex]) => [hex, name]);
  const wideEnough = window.innerWidth >= 1024;
  const bar = view === "walk" || whole ? null : inCells ? (plan ? (
    <PartsBar edit={partEdit} kinds={unitKinds} countAs="wardrobe" size={plan.size} colours={dots} colour={partEdit.first ? lookOfCell(plan, partEdit.first)[1] : "#FFFFFF"} onColour={(hex) => partEdit.set({ look: looks.find(([, , c]) => c === hex)?.[0] || lookOfCell(plan, partEdit.first)[0], color: hex }, "cell colour")} onDone={() => { setNear(false); setCells(false); setCell(null); }} />
  ) : (
    <div className="rounded-md border-2 border-maroon bg-white p-3 flex flex-wrap items-center justify-between gap-3">
      <p className="flex-1 min-w-[14rem] text-sm text-ink">{t(["This piece is not divided yet. It is built again as shelves, doors and drawers of the same size. Undo brings it back.", "هذه القطعة غير مقسمة بعد. يُعاد بناؤها كرفوف وأبواب وأدراج بالمقاس نفسه، وزر التراجع يعيدها."])}</p>
      <button type="button" onClick={() => partActions({ parts: partsOf(thing), ids: partsOf(thing).map((p) => p.id), commit: renewThing, fail: setProblem }).onMakeUnit()} className={`${primaryButton} text-sm`}><FaThLarge size={13} aria-hidden="true" /> {t(["Divide it", "قسّمه"])}</button>
    </div>
  )) : actions ? <ModelQuick parts={partIds ? partsOf(thing).filter((p) => partIds.includes(p.id)) : partsOf(thing)} things={1} unit={!partIds && partsOf(thing).some((p) => p.unit)} onParts={openCells} actions={partIds ? actions : { ...actions, onCopy: copyThing }} /> : room ? (
    <div role="group" aria-label={t(["Size of the room", "مقاس الغرفة"])} className="rounded-md border border-gray-200 bg-white p-2.5 flex flex-wrap items-end gap-4">
      <Nudge label={["Width", "العرض"]} value={((roomSpan[2] - roomSpan[0]) / 100).toFixed(2)} unit={["m", "م"]} onStep={(by) => sizeRoom(0, by * 10)} />
      <Nudge label={["Length", "الطول"]} value={((roomSpan[3] - roomSpan[1]) / 100).toFixed(2)} unit={["m", "م"]} onStep={(by) => sizeRoom(1, by * 10)} />
      <button type="button" onClick={() => furnishRoom(room)} className={small}>{t(["Furnish it", "افرشها"])}</button>
    </div>
  ) : null;
  const padButton = "w-12 h-12 grid place-items-center rounded-full bg-white/90 text-ink shadow border border-gray-300 touch-none select-none active:bg-maroon active:text-white";
  return (
    <>
    <DesignStrip designs={designs.list} active={designs.active} fresh={{ title: nameOfHome(home) }} onOpen={designs.open} onNew={() => { start(make("flat2")); setTab("start"); }} onRemove={(id) => designs.remove(id, () => { const next = make("flat2"); fresh.current = next; screen(next); })} />
      <div onKeyDown={onKey} onKeyUp={(e) => { const way = walkKeys[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (way) steps.current.delete(way); }} className="flex flex-col lg:grid lg:grid-cols-12 border border-gray-200 rounded overflow-clip bg-white">
        <div className="contents lg:block lg:col-span-7 xl:col-span-8 2xl:col-span-9 lg:bg-limestone lg:p-4 min-w-0">
          <div className="stay lg:sticky lg:top-24 min-w-0 bg-limestone p-2 sm:p-3 lg:p-0">
            <div className="tool-row mb-2">
              <button type="button" aria-pressed={view === "plan"} onClick={() => setView("plan")} className={chip(view === "plan")}><FaExpand size={13} aria-hidden="true" /> {t(["Plan", "المخطط"])}</button>
              <button type="button" disabled={failed} aria-pressed={view === "3d"} onClick={() => { setView("3d"); setTool(""); }} className={chip(view === "3d")}><FaCube size={13} aria-hidden="true" /> {t(["3D", "ثلاثي الأبعاد"])}</button>
              <button type="button" disabled={failed || !floor.rooms.length} aria-pressed={inWalk} onClick={() => { setView("walk"); setTool(""); setWhole(false); }} className={chip(inWalk)}><FaWalking size={14} aria-hidden="true" /> {t(["Walk inside", "تجوّل في الداخل"])}</button>
              <button type="button" disabled={failed} aria-pressed={whole && view === "3d"} onClick={() => { setView("3d"); setWhole(view !== "3d" || !whole); setSelected(null); }} className={chip(whole && view === "3d")}><FaBuilding size={13} aria-hidden="true" /> {t(["Whole building", "المبنى كاملاً"])}</button>
              <button type="button" aria-label={t(["Undo", "تراجع"])} disabled={!history.past.length} onClick={() => travel("undo")} className={small}><FaUndo size={13} aria-hidden="true" /></button>
              <button type="button" aria-label={t(["Redo", "إعادة"])} disabled={!history.future.length} onClick={() => travel("redo")} className={small}><FaRedo size={13} aria-hidden="true" /></button>
              {selected && <button type="button" onClick={remove} className={small}><FaTrash size={12} aria-hidden="true" /> {t(["Delete", "حذف"])}</button>}
              <button type="button" aria-pressed={many} onClick={() => setMany(!many)} className={chip(many)}><FaObjectGroup size={13} aria-hidden="true" /> {t(["Choose several", "اختيار عدة قطع"])}</button>
              {several.length > 1 && <button type="button" onClick={onSeveral.merge} className={small}>{t(["Merge", "دمج"])}</button>}
              {thing && several.length === 1 && !partIds && <button type="button" onClick={copyThing} className={small}><FaClone size={13} aria-hidden="true" /> {t(["Copy", "نسخ"])}</button>}
              <button type="button" disabled={!floor.rooms.length} onClick={() => setTab("order")} className="inline-flex items-center rounded-md border bg-[#157A3C] text-white font-semibold hover:bg-[#11642F] lg:ms-auto"><FaWhatsapp size={17} aria-hidden="true" /> {t(["Get the price", "اعرف السعر"])}</button>
            </div>
            <div className="relative">
              <div
                ref={host} dir="ltr" role="application" tabIndex={0}
                aria-label={inWalk ? t(["Inside the home. Arrow keys walk and turn.", "داخل المنزل. استخدم الأسهم للمشي والالتفاف."]) : t(["3D view of the home. Drag to turn it; arrow keys move the chosen furniture.", "عرض المنزل ثلاثي الأبعاد. اسحب لتدويره، والأسهم تحرك الأثاث المحدد."])}
                onPointerDownCapture={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
                className={`w-full stage-area h-[44dvh] lg:h-[60vh] rounded overflow-hidden touch-none focus:outline-none focus-visible:ring-2 focus-visible:ring-maroon ${view === "plan" ? "invisible absolute inset-0" : ""} ${inWalk ? "cursor-move" : "cursor-grab"}`}
              />
              {view === "plan" && (
                <HomePlan
                  floor={floor} below={home.floors[active - 1]} height={home.height} tool={tool} kind={kind} selected={selected}
                  onSelect={choose} onEdit={editFloor} onTool={setTool} {...draw} guide={guide} className="w-full stage-area h-[44dvh] lg:h-[60vh] rounded overflow-hidden border border-gray-300"
                />
              )}
              {view === "3d" && whole && <p className="absolute inset-x-0 top-2 mx-auto w-fit max-w-[92%] px-4 py-2 rounded-full bg-ink/85 text-white text-sm font-medium text-center pointer-events-none">{t(["Tap a floor to open it and change what is inside.", "اضغط على طابق لفتحه وتعديل ما بداخله."])}</p>}
              {view !== "walk" && !whole && quick.length > 0 && (
                <div role="group" aria-label={t(["Change what is chosen", "تعديل المحدد"])} className="absolute inset-x-1 top-1.5 z-10 flex justify-center pointer-events-none">
                  <div className="max-w-full flex items-center gap-1 p-1 rounded-lg bg-white/95 shadow-lg border border-gray-300 overflow-x-auto no-scrollbar pointer-events-auto [&>*]:shrink-0">
                    {quick.map(([key, label, Icon, act, main]) => <button key={key} type="button" onClick={act} className={`min-h-[42px] px-2.5 inline-flex items-center gap-1.5 rounded-md text-sm font-semibold whitespace-nowrap ${main ? "bg-maroon text-white hover:bg-maroon-dark" : "text-ink hover:bg-limestone hover:text-maroon"}`}><Icon size={13} aria-hidden="true" /> {t(label)}</button>)}
                  </div>
                </div>
              )}
              {joining && <p className="absolute inset-x-0 bottom-2 mx-auto w-fit max-w-[92%] px-4 py-2 rounded-full bg-ink/85 text-white text-sm font-medium text-center pointer-events-none">{t(["Tap the room to merge with, or slide over several.", "اضغط على الغرفة التي تريد دمجها، أو مرّر فوق عدة غرف."])}</p>}
              {close && !inCells && !partIds && <p className="absolute inset-x-0 bottom-2 mx-auto w-fit max-w-[92%] px-4 py-2 rounded-full bg-ink/85 text-white text-sm font-medium text-center pointer-events-none">{t(["Tap any part to change it. Drag beside it to turn.", "اضغط على أي قطعة لتعديلها، واسحب خارجها للتدوير."])}</p>}
              {!floor.rooms.length && view !== "plan" && <p className="absolute inset-0 grid place-items-center text-gray-700 pointer-events-none">{t(["This floor is empty. Add a room to begin.", "هذا الطابق فارغ. أضف غرفة للبدء."])}</p>}
              {inWalk && (
                <div dir="ltr" className="absolute bottom-3 left-1/2 -translate-x-1/2 grid grid-cols-3 gap-2">
                  <button type="button" aria-label={t(["Turn left", "التفت يساراً"])} {...pad("left")} className={padButton}><FaArrowLeft size={16} aria-hidden="true" /></button>
                  <button type="button" aria-label={t(["Walk forward", "امشِ للأمام"])} {...pad("ahead")} className={padButton}><FaArrowUp size={16} aria-hidden="true" /></button>
                  <button type="button" aria-label={t(["Turn right", "التفت يميناً"])} {...pad("right")} className={padButton}><FaArrowRight size={16} aria-hidden="true" /></button>
                  <span /><button type="button" aria-label={t(["Walk back", "ارجع للخلف"])} {...pad("back")} className={padButton}><FaArrowDown size={16} aria-hidden="true" /></button>
                </div>
              )}
            </div>
            <div className="mt-2 flex gap-2 relative overflow-x-auto no-scrollbar lg:flex-wrap [&>*]:shrink-0">
              {home.floors.map((f, k) => <button key={f.id} type="button" aria-pressed={active === k} onClick={() => { setLevel(k); setWhole(false); setSelected(null); }} className={chip(active === k && !whole)}>{floorName(k)}</button>)}
              {view === "3d" && corners.map(([key, label, from]) => <button key={key} type="button" onClick={() => look(from)} className={small}>{t(label)}</button>)}
              {view === "3d" && <button type="button" aria-label={t(["Zoom in", "تكبير"])} onClick={() => stage.current?.zoom(0.8)} className={small}><FaPlus size={12} aria-hidden="true" /></button>}
              {view === "3d" && <button type="button" aria-label={t(["Zoom out", "تصغير"])} onClick={() => stage.current?.zoom(1.25)} className={small}><FaMinus size={12} aria-hidden="true" /></button>}
              {view === "3d" && !whole && <Tick label={["Low walls", "جدران منخفضة"]} checked={low} onChange={setLow} />}
              {view === "3d" && <Tick label={["Open doors", "فتح الأبواب"]} checked={open} onChange={setOpen} />}
            </div>
            {view === "plan" && (
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
                {[["sizes", ["Dimensions", "المقاسات"]], ["names", ["Names", "الأسماء"]], ["things", ["Furniture", "الأثاث"]], ["grid", ["Grid", "الشبكة"]]].map(([key, label]) => <Tick key={key} label={label} checked={draw.layers[key]} onChange={(on) => setDraw({ ...draw, layers: { ...draw.layers, [key]: on } })} />)}
                <Tick label={["Straight lines", "خطوط مستقيمة"]} checked={draw.ortho} onChange={(ortho) => setDraw({ ...draw, ortho })} />
                <label className="inline-flex items-center gap-2 text-sm font-medium text-gray-700">{t(["Step", "الخطوة"])}<select value={draw.step} onChange={(e) => setDraw({ ...draw, step: Number(e.target.value) })} className="min-h-[40px] px-2 rounded-md border border-gray-300 bg-white">{[...new Set([1, 5, 10, 20, 50, draw.step])].sort((a, b) => a - b).map((n) => <option key={n} value={n}>{n} {t(["cm", "سم"])}</option>)}</select></label>
                {guide?.picture && <label className="inline-flex items-center gap-2 text-sm font-medium text-gray-700">{t(["Real width of the picture, m", "العرض الحقيقي للصورة، م"])}<input type="number" min="1" max="300" step="0.1" defaultValue={guide.w / 100} onChange={(e) => { const n = Number(e.target.value) * 100; if (n >= 100 && n <= 30000) setGuide({ ...guide, w: n, h: n * guide.ratio }); }} className="w-20 min-h-[40px] px-2 rounded-md border border-gray-300" /></label>}
                {guide && <button type="button" onClick={() => setGuide(null)} className={small}>{t(["Remove your plan", "إزالة مخططك"])}</button>}
              </div>
            )}
            {wideEnough && bar && <div className="mt-2">{bar}</div>}
            <div className="hidden sm:block"><CommandBar onRun={command} /></div>
            <p className="mt-2 text-sm text-gray-700 flex flex-wrap justify-between gap-x-6">
              <span className="hidden sm:inline">{view === "plan" ? t(["Drag rooms, their edges, doors and furniture. Drag beside them to move the plan.", "اسحب الغرف وحوافها والأبواب والأثاث. اسحب خارجها لتحريك المخطط."]) : inWalk ? t(["Drag to look round. Walk with the arrows.", "اسحب للنظر حولك وامشِ بالأسهم."]) : t(["Drag furniture to move it. Drag beside it to turn the view.", "اسحب الأثاث لتحريكه، واسحب خارجه لتدوير المشهد."])}</span>
              <strong className="font-semibold text-ink">{t(["Area", "المساحة"])}: {square(floorArea(floor))} {t(M2)}{home.floors.length > 1 ? ` (${t(["all floors", "كل الطوابق"])} ${square(total)} ${t(M2)})` : ""}</strong>
            </p>
          </div>
          {!wideEnough && bar && <div className="bg-limestone px-2 pb-2">{bar}</div>}
        </div>

        <div className="lg:col-span-5 xl:col-span-4 2xl:col-span-3 min-w-0 lg:border-s border-gray-200">
          <div className="flex border-b border-gray-200 relative overflow-x-auto no-scrollbar">
            {tabs.map(([key, label]) => <button key={key} type="button" aria-pressed={tab === key} onClick={() => setTab(key)} className={`flex-1 shrink-0 min-h-[48px] px-2.5 text-sm font-semibold whitespace-nowrap border-b-2 ${tab === key ? "border-maroon text-maroon" : "border-transparent text-gray-700 hover:text-maroon"}`}>{t(label)}</button>)}
          </div>
          {problem && <p role="alert" className="mx-4 sm:mx-5 mt-4 text-red-700">{t(problem)}</p>}
          <div ref={panel} className="p-4 sm:p-5 lg:max-h-[82vh] lg:overflow-y-auto relative">
            {tab === "start" && (
              <div className="flex flex-col gap-5">
                <div>
                  <h3 className="font-bold text-ink">{t(["Start from a ready home", "ابدأ من تصميم جاهز"])}</h3>
                  <p className="mt-1 text-sm text-gray-700">{t(["Each one is furnished. Change anything, or empty it. Undo brings back what you had.", "كل تصميم مؤثث. غيّر ما تشاء أو أفرغه، والتراجع يعيد ما كان لديك."])}</p>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    {templates.map(([key, name]) => <button key={key} type="button" onClick={() => start(make(key))} className="group rounded-md border border-gray-300 bg-white text-sm font-semibold text-ink text-start overflow-hidden hover:border-maroon hover:text-maroon"><img src={`/designs/home-${key}.webp`} alt="" width="480" height="360" loading="lazy" onError={(e) => { e.currentTarget.style.display = "none"; }} className="w-full aspect-[4/3] object-cover bg-limestone transition-transform duration-300 group-hover:scale-105" /><span className="block px-3 py-2">{t(name)}</span></button>)}
                  </div>
                </div>
                <div>
                  <h3 className="font-bold text-ink">{t(["Start from your own plan", "ابدأ من مخططك"])}</h3>
                  <p className="mt-1 mb-2 text-sm text-gray-700">{t(["A DXF drawing becomes rooms you can change. A photo or scan is laid under the plan, so you can draw over it.", "رسم DXF يتحول إلى غرف قابلة للتعديل. والصورة توضع تحت المخطط لترسم فوقها."])}</p>
                  <FileButton accept=".dxf,image/*" onFile={addPlan} className={small}><FaFolderOpen size={13} aria-hidden="true" /> {t(["Open my plan", "افتح مخططي"])}</FileButton>
                </div>
                <div>
                  <h3 className="mb-2 font-bold text-ink">{t(["Style of the whole home", "نمط المنزل كله"])}</h3>
                  <StyleRow onPick={(key) => edit((h) => dressHome(h, key))} />
                </div>
                <TextField label={["Name of your design", "اسم التصميم"]} maxLength={50} value={t(home.name)} onChange={(v) => edit((h) => ({ ...h, name: [v, v] }), "name")} />
                <div>
                  <h3 className="font-bold text-ink">{t(["Floors", "الطوابق"])}</h3>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <button type="button" onClick={() => addFloor(false)} className={small}><FaPlus size={12} aria-hidden="true" /> {t(["Add a floor above", "أضف طابقاً فوقه"])}</button>
                    <button type="button" onClick={() => addFloor(true)} className={small}><FaClone size={13} aria-hidden="true" /> {t(["Copy this floor up", "انسخ هذا الطابق للأعلى"])}</button>
                    {home.floors.length > 1 && <button type="button" onClick={dropFloor} className={small}><FaTrash size={12} aria-hidden="true" /> {t(["Remove this floor", "احذف هذا الطابق"])}</button>}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={furnishAll} disabled={!floor.rooms.length} className={small}>{t(["Furnish this whole floor", "افرش الطابق كله"])}</button>
                  <button type="button" onClick={() => editFloor((f) => ({ ...f, things: [] }))} disabled={!floor.things.length} className={small}>{t(["Empty this floor of furniture", "أفرغ الطابق من الأثاث"])}</button>
                </div>
              </div>
            )}
            {tab === "rooms" && <RoomsPanel kind={kind} onKind={setKind} tool={tool} onTool={(next) => { setTool(next); if (next) { setView("plan"); setSelected(null); } }} onRoom={addRoom} floor={floor} onSelect={choose} />}
            {tab === "things" && (
              <div className="flex flex-col gap-5">
                <p className="text-sm text-gray-700">{room ? t([`It goes into: ${room.name[0]}.`, `يوضع في: ${room.name[1]}.`]) : t(["Choose a room first to put it there, or drag it afterwards.", "اختر غرفة أولاً لوضعه فيها، أو اسحبه بعد ذلك."])}</p>
                {thing && <div><p className="mb-2 text-sm font-semibold text-ink">{t(["Chosen", "المحدد"])}: {t(thing.name)}</p><ReplaceChoice beside={beside} onChange={setBeside} /></div>}
                <BuildingShelf onAdd={(key) => { addThing(buildingPart(key, home.height)); setTab("change"); }} />
                <h3 className="font-bold text-ink border-t border-gray-200 pt-4">{t(["Furniture", "الأثاث"])}</h3>
                <ProductShelf start="living" onPick={(parts, name) => addThing(thingOfParts(parts, name, 0, 0))} />
                <details className="border-t border-gray-200 pt-1">
                  <summary className="min-h-[44px] flex items-center cursor-pointer font-bold text-ink">{t(["Kitchen or cabinet in your own shape", "مطبخ أو خزانة بشكل خاص"])}</summary>
                  <div className="pt-2"><ShapeBuilder onAdd={(recipe) => addThing(thingFrom({ recipe, name: ["Fitted unit", "وحدة مفصلة"] }, 0, 0))} /></div>
                </details>
              </div>
            )}
            {tab === "change" && (
              <ChangePanel
                key={selected?.id || "none"} onAdd={() => setTab("things")} floor={floor} onFloor={editFloor} onFail={setProblem} onSelect={(next) => { choose(next, false); if (next.kind === "room") setShown((n) => n + 1); }}
                side={room ? selected.side : undefined} onSide={(side) => setSelected({ kind: "room", id: room.id, side })} onAddHole={(made) => { editFloor((f) => ({ ...f, holes: [...f.holes, made] })); choose({ kind: "hole", id: made.id }, false); }}
                several={several} onSeveral={onSeveral} partIds={partIds} onParts={(parts) => setSelected({ kind: "thing", id: thing.id, ...(parts && { parts }) })} actions={actions}
                room={room} hole={hole} thing={thing}
                onRoom={room && change("rooms", room.id)} onHole={hole && change("holes", hole.id)} onThing={thing && change("things", thing.id)}
                onFurnish={() => furnishRoom(room)} onEmpty={() => editFloor((f) => ({ ...f, things: f.things.filter((q) => !inside([q.x, q.z], room.points)) }))} onCopy={copyThing} onRemove={remove}
                onStyle={(key) => editFloor((f) => ({ ...f, things: f.things.map((q) => withParts(q, restyle(partsOf(q), key))) }))}
              />
            )}
            {tab === "outside" && <OutsidePanel home={home} onChange={(values, key) => edit((h) => ({ ...h, ...values }), key)} time={time} onTime={setTime} />}
            {tab === "order" && (
              <div className="flex flex-col gap-4">
                <h3 className="font-bold text-ink">{t(["Ask us to build it", "اطلب منا تنفيذه"])}</h3>
                <TextField label={["Your name", "اسمك"]} value={who.name} onChange={(name) => setWho({ ...who, name })} />
                <TextField label={["Notes: place, budget, when", "ملاحظات: المكان والميزانية والموعد"]} rows={2} maxLength={400} value={who.notes} onChange={(notes) => setWho({ ...who, notes })} />
                <SendOrder number={number} message={message} pictures={pictures} subject={t([`Home design ${number}`, `تصميم منزل ${number}`])} whatsappLabel={["Send on WhatsApp", "أرسل على واتساب"]} emailLabel={["Send by email", "أرسل بالبريد"]} />
                <div className="border-t border-gray-200 pt-4 flex flex-wrap gap-2">
                  <button type="button" disabled={busy} onClick={savePdf} className={primaryButton}><FaFilePdf size={14} aria-hidden="true" /> {busy ? t(["Making the PDF…", "جارٍ إنشاء الملف…"]) : t(["Save plans and 3D as PDF", "احفظ المخططات والصور PDF"])}</button>
                  {!failed && <button type="button" onClick={async () => download(await toBlob(picture()), `${number}-3d.png`)} className={small}><FaDownload size={13} aria-hidden="true" /> {t(["3D picture", "صورة ثلاثية الأبعاد"])}</button>}
                  <button type="button" onClick={async () => download(await toBlob(planSheet(home, active, number)), `${number}-plan-${active}.png`)} className={small}><FaDownload size={13} aria-hidden="true" /> {t(["Plan of this floor", "مخطط هذا الطابق"])}</button>
                  <button type="button" disabled={!floor.rooms.length} onClick={saveDxf} className={small}><FaDownload size={13} aria-hidden="true" /> {t(["DXF for AutoCAD, this floor", "DXF لبرنامج AutoCAD، هذا الطابق"])}</button>
                  <button type="button" onClick={() => filmBox.current?.scrollIntoView({ behavior: "smooth" })} className={small}><FaVideo size={14} aria-hidden="true" /> {t(["3D video", "فيديو ثلاثي الأبعاد"])}</button>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => download(new Blob([writeHome(home)], { type: "application/json" }), `${number}-home.json`)} className={small}><FaSave size={13} aria-hidden="true" /> {t(["Save the design", "حفظ التصميم"])}</button>
                  <FileButton accept=".json,application/json" onFile={reopen} className={small}><FaFolderOpen size={13} aria-hidden="true" /> {t(["Open a saved design", "فتح تصميم محفوظ"])}</FileButton>
                </div>
                {counted.length > 0 && (
                  <details className="border-t border-gray-200 pt-1">
                    <summary className="min-h-[44px] flex items-center cursor-pointer font-bold text-ink">{t(["Rooms and furniture", "الغرف والأثاث"])}</summary>
                    <ul className="text-sm text-gray-700">
                      {home.floors.map((f, k) => <li key={f.id} className="py-2 border-b border-gray-100"><strong className="text-ink">{floorName(k)}</strong>: {f.rooms.map((r) => `${t(r.name)} (${t(roomKind(r.kind)[1])})`).join(t([", ", "، "]))}</li>)}
                      {counted.map(([name, n]) => <li key={name} className="py-1.5 border-b border-gray-100 flex justify-between gap-3"><span>{name}</span><span>{n}</span></li>)}
                    </ul>
                  </details>
                )}
                <p className="text-sm text-gray-600">{t(["This is a design to talk about, not a building permit drawing. An engineer checks walls, columns and loads before any work.", "هذا تصميم للنقاش وليس مخططاً لرخصة البناء. يراجع مهندس الجدران والأعمدة والأحمال قبل أي عمل."])}</p>
              </div>
            )}
          </div>
        </div>
      </div>
      <DesignConnect disabled={!floor.rooms.length} name={`${t(home.name)}, ${square(total)} ${t(M2)}`} number={number} message={message} pictures={pictures} subject={t([`Home design ${number}`, `تصميم منزل ${number}`])} />
      <div ref={filmBox} className="min-h-[420px]">
        {filmNear && !failed && home.floors.some((f) => f.rooms.length) && <Suspense fallback={null}><HomeFilm home={home} time={time} detail={`${square(total)} ${t(M2)}`} /></Suspense>}
      </div>
    </>
  );
};

export default HomeDesigner;
