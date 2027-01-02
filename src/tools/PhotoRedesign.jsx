import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FaArrowDown, FaArrowUp, FaBrush, FaCamera, FaCheckDouble, FaCut, FaClone, FaDownload, FaDrawPolygon, FaEye, FaEyeSlash, FaFilePdf, FaImage, FaMagic, FaMinus, FaMousePointer, FaObjectGroup, FaPlus, FaRedo, FaTrashAlt, FaUndo } from "react-icons/fa";
import { findQuads } from "./measureVision";
import { amount, both, cornersOf, cutMask, has, insideLoop, maskOf, outlineOf, partAt, pieceAt, piecesOf } from "./photoParts";
import { openPicture, readyPhoto, repaint, shareOf } from "./redesign";
import { jobOf, jobs, looksOf, thingPicture, tilePicture } from "./redesignParts";
import { orderNumber } from "./orderPhotos";
import SendOrder from "./SendOrder";
import { FileButton, TextField, download, photoError, photoToCanvas, plainButton, primaryButton, toBlob } from "./ui";
import { t } from "../i18n";

/** Empty places to try things in, in public/photos/pages: [file, name]. */
const samples = [["majlis", ["Majlis", "مجلس"]], ["kitchen", ["Kitchen", "مطبخ"]], ["bedroom", ["Bedroom", "غرفة نوم"]], ["room", ["Room", "غرفة"]], ["office", ["Office", "مكتب"]], ["shopfront", ["Shop front", "واجهة محل"]], ["gate", ["Villa gate", "بوابة فيلا"]], ["yard", ["Yard", "فناء"]]];
const SAMPLE = "/photos/redesign-room.webp";
/** The areas of the sample room, to try the tool with. */
const sampleAreas = [
  { job: "floor", look: "marble", colour: "#F1EEEA", quad: [[-0.1, 0.585], [1.1, 0.585], [1.55, 1.12], [-0.55, 1.12]] },
  { job: "window", look: "w-black", colour: "#26262A", quad: [[0.625, 0.332], [0.816, 0.322], [0.81, 0.512], [0.622, 0.5]] },
];
const swatches = ["#FFFFFF", "#F1EFEA", "#E8DFCF", "#D9C7A8", "#C7A57C", "#B98A5A", "#A4703F", "#77543A", "#4A3324", "#2B2A2C", "#5B5F66", "#8F9AA0", "#C9D7E2", "#7FA3AE", "#2F5D70", "#1F3A5F", "#7C8F83", "#4F6B4A", "#DDE3D3", "#B26A4F", "#8A1538", "#D6AE5C", "#E7C3CC", "#6A5A7A"];
const usualQuad = { floor: [[0.12, 0.66], [0.88, 0.66], [1.15, 1.03], [-0.15, 1.03]], ceiling: [[-0.1, -0.03], [1.1, -0.03], [0.84, 0.2], [0.16, 0.2]], wall: [[0.15, 0.12], [0.85, 0.12], [0.85, 0.65], [0.15, 0.65]], door: [[0.4, 0.3], [0.56, 0.3], [0.56, 0.75], [0.4, 0.75]] };
const PAD = 0.06; // room round the photo, for corners that lie outside it
const start = (job, quad) => {
  const [look] = looksOf(job);
  const [, , , light, front] = jobOf(job);
  return { id: `${Date.now()}${Math.random()}`, job, quad: quad || usualQuad[job] || [[0.35, 0.3], [0.65, 0.3], [0.65, 0.6], [0.35, 0.6]], look: look?.[0], colour: look?.[2] || (job === "sign" ? "#8A1538" : "#B98A5A"), second: job === "sign" ? "#FFFFFF" : job === "curtain" ? "#FFFFFF" : "", size: 1, turn: 0, light, front, clear: 0, text: job === "sign" ? "EHAN TECH" : "", brush: [], ...(job === "cloth" && { wide: 200 }), ...(job === "move" && { shift: [0, 0], grow: 1 }) };
};
/** Jobs that fill a chosen part; the others are things with four corners of their own. */
const fills = (job) => !["thing", "picture", "words"].includes(jobOf(job)[2]);
/** What a tap does: [key, name, icon, what to do]. */
const tools = [
  ["select", ["Select", "تحديد"], FaMousePointer, ["Tap a wall, a floor, a door or anything else in the photo. Then choose what to do with it.", "اضغط على أي شيء في الصورة: جدار أو أرضية أو كنبة أو باب، ثم اختر ماذا تفعل به."]],
  ["loop", ["Draw round it", "ارسم حوله"], FaDrawPolygon, ["Draw a line round one thing, such as a sofa or a lamp, to choose all of it.", "ارسم خطاً حول شيء واحد مثل كنبة أو مصباح لتحديده كاملاً."]],
  ["add", ["Add to it", "أضف إليه"], FaPlus, ["Tap or rub over what is missing from the chosen part.", "اضغط أو مرر على ما ينقص الجزء المحدد."]],
  ["less", ["Take off", "اطرح منه"], FaMinus, ["Tap or rub over what does not belong to the chosen part.", "اضغط أو مرر على ما لا ينتمي إلى الجزء المحدد."]],
];
const REACH = 0.15; // how much round a tap is chosen at first
const newId = () => `${Date.now()}${Math.random()}`;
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
  const [ids, setIds] = useState([]); // the chosen parts, the last one first in the panel
  const [several, setSeveral] = useState(false); // each tap chooses one more
  const [tool, setTool] = useState("select");
  const [pieces, setPieces] = useState(null); // the photo cut into parts, see photoParts.js
  const [over, setOver] = useState(null); // what a tap would choose, under the mouse
  const [loop, setLoop] = useState(null); // the line being drawn round something
  const [corners, setCorners] = useState(false); // the corners of a pattern are shown
  const chosen = ids.at(-1) ?? null;
  const setChosen = (id) => { setIds(id ? [id] : []); setCorners(false); };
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
  const some = areas.filter((a) => ids.includes(a.id));
  useEffect(() => {
    setPieces(null);
    if (!photo) return undefined;
    // After the photo is on the screen, so opening it does not wait for this.
    const job = setTimeout(() => setPieces(piecesOf(photo)), 60);
    return () => clearTimeout(job);
  }, [photo]);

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
  const edit = (values, key = "") => { const who = key + ids.join(); const same = Boolean(key) && last.current === who; last.current = who; change(areas.map((a) => (ids.includes(a.id) ? { ...a, ...(typeof values === "function" ? values(a) : values) } : a)), same); };
  const open = async (file, given) => {
    setProblem(null);
    try {
      const picture = file.width ? file : await openPicture(file, photoToCanvas);
      setPhoto(picture); setPast([]); setFuture([]); setFound(null); setBefore(false); setBrush(null); setTool("select"); setSeveral(false); setNotes(""); setOver(null);
      const made = (given || []).map((g) => ({ ...start(g.job, g.quad), ...g }));
      setAreas(made); setChosen(made.at(-1)?.id || null);
    } catch { setProblem(photoError); }
  };
  const trySample = async (place) => {
    const image = new Image();
    image.src = place ? `/photos/pages/place-${place}.webp` : SAMPLE;
    try { await image.decode(); } catch { setProblem(photoError); return; }
    const c = Object.assign(document.createElement("canvas"), { width: image.naturalWidth, height: image.naturalHeight });
    c.getContext("2d").drawImage(image, 0, 0);
    open(c, place ? null : sampleAreas);
  };
  const add = (job, quad) => { const made = start(job, quad); change([...areas, made]); setChosen(made.id); setFound(null); setBrush(null); return made; };
  /** Another kind of change for the chosen parts. They keep their shape. */
  const swap = (job) => edit((a) => {
    const fresh = start(job, a.quad);
    // A surface follows the part that was tapped; a door or window takes its four corners.
    const quad = a.mask ? cornersOf(a.mask, job) : a.quad;
    const mask = a.mask || (["move", "cloth"].includes(job) && pieces ? maskOf(a.quad, pieces.w, pieces.h) : undefined);
    return { ...fresh, id: a.id, quad, brush: a.brush, text: a.text || fresh.text, mask, seeds: a.seeds, base: a.base, reach: a.reach, ...(mask && fills(job) && { front: 0 }) };
  });
  /** The part again from its taps: [{ at, add }], with more or less round each of them. */
  const partOf = (a) => (a.seeds || []).reduce((mask, seed) => both(mask, partAt(pieces, seed.at, seed.reach ?? a.reach), seed.add), a.base || null);
  const reshaped = (a, values) => { const next = { ...a, ...values }; const mask = partOf(next); if (!mask || !amount(mask)) return a; return { ...next, mask, quad: a.moved ? a.quad : cornersOf(mask, a.job) }; };
  const choosePart = (at, drawn) => {
    const mask = drawn || partAt(pieces, at, REACH);
    if (!amount(mask)) return;
    const made = { ...start("wall", cornersOf(mask, "")), id: newId(), job: "", mask, reach: REACH, front: 0, ...(drawn ? { base: drawn } : { seeds: [{ at, add: true }] }) };
    // A part that was chosen but not used is let go.
    const kept = several ? areas : areas.filter((a) => a.job);
    change([...kept, made]);
    setIds(several ? [...ids, made.id] : [made.id]);
    setCorners(false);
  };
  const changePart = (at, add) => edit((a) => (a.id !== chosen ? a : a.mask ? reshaped(a, { seeds: [...(a.seeds || []), { at, add, reach: a.reach ?? REACH }], base: a.seeds ? a.base : a.mask }) : reshaped({ ...a, base: maskOf(a.quad, pieces.w, pieces.h), reach: REACH }, { seeds: [{ at, add, reach: REACH }], ...(fills(a.job) && { front: 0 }) })));
  const maskFor = (a) => a.mask || maskOf(a.quad, pieces.w, pieces.h);
  /** The chosen parts become one, which looks like the first of them that has a look. */
  const merge = () => {
    const mask = some.map(maskFor).reduce((all, m) => both(all, m), null);
    const first = some.find((a) => a.job) || some[0];
    const made = { ...first, id: newId(), mask, base: mask, seeds: undefined, moved: false, front: first.mask ? first.front : 0, brush: some.flatMap((a) => a.brush), quad: cornersOf(mask, first.job) };
    const place = areas.indexOf(first);
    change([...areas.slice(0, place), made, ...areas.slice(place)].filter((a) => !ids.includes(a.id)));
    setIds([made.id]); setSeveral(false);
  };
  const split = (how) => {
    if ((!area.mask || !["", "cloth", "move", "clear"].includes(area.job)) && !fills(area.job) && how !== "pieces") {
      const [a, b, c, d] = area.quad;
      const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      const two = how === "across" ? [[a, mid(a, b), mid(d, c), d], [mid(a, b), b, c, mid(d, c)]] : [[a, b, mid(b, c), mid(a, d)], [mid(a, d), mid(b, c), c, d]];
      const made = two.map((quad) => ({ ...area, id: newId(), quad, mask: undefined, base: undefined, seeds: undefined }));
      change(areas.flatMap((o) => (o === area ? made : [o]))); setIds([made[0].id]);
      return;
    }
    const masks = cutMask(maskFor(area), area.quad, how);
    if (masks.length < 2) { setProblem(["This part is in one piece. Split it left and right, or top and bottom.", "هذا الجزء قطعة واحدة. قسمه يميناً ويساراً أو أعلى وأسفل."]); return; }
    setProblem(null);
    const made = masks.map((mask) => ({ ...area, id: newId(), mask, base: mask, seeds: undefined, moved: false, quad: cornersOf(mask, area.job) }));
    change(areas.flatMap((o) => (o === area ? made : [o]))); setIds([made[0].id]);
  };
  const look = () => { const list = findQuads(photo).slice(0, 14); setFound(list.map((f) => f.quad)); setChosen(null); if (!list.length) setProblem(["No clear shapes were found in this photo. Add a door, window or floor below and pull its four corners into place.", "لم نجد أشكالاً واضحة في هذه الصورة. أضف باباً أو نافذة أو أرضية من الأسفل واسحب زواياها الأربع."]); };
  const remove = () => { change(areas.filter((a) => !ids.includes(a.id))); setChosen(null); };
  const copy = () => {
    // A copy of something in the photo is the thing itself, put down once more.
    const made = area.mask ? { ...start("move", area.quad), mask: area.mask, base: area.mask, stay: true, shift: [0.08, 0.04] } : { ...area, id: newId(), quad: area.quad.map(([x, y]) => [x + 0.04, y + 0.04]) };
    change([...areas, made]); setChosen(made.id);
  };
  const shift = (up) => { const i = areas.indexOf(area); const j = i + (up ? 1 : -1); if (j < 0 || j >= areas.length) return; const next = [...areas]; [next[i], next[j]] = [next[j], next[i]]; change(next); };

  const at = (e) => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.current.getScreenCTM().inverse()); return [p.x, p.y]; };
  const [w, h] = ready ? [1000, (1000 * ready.full.h) / ready.full.w] : [1000, 700];
  const inQuad = (quad, [x, y]) => { const side = quad.map((a, i) => { const b = quad[(i + 1) % 4]; return Math.sign((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0])); }); return side.every((n) => n >= 0) || side.every((n) => n <= 0); };
  /** The changed part under a point, the front one first. What stands in front of a floor is not the floor. */
  const hitAt = (spot) => {
    const painted = () => {
      const el = canvas.current;
      const from = [ready.quick, ready.full].find((q) => q.w === el.width);
      if (!from) return true;
      const [x, y] = [Math.floor(spot[0] * from.w), Math.floor(spot[1] * from.h)];
      if (x < 0 || y < 0 || x >= from.w || y >= from.h) return true;
      const now = el.getContext("2d").getImageData(x, y, 1, 1).data;
      return [0, 1, 2].some((n) => Math.abs(now[n] - from.base.data[(y * from.w + x) * 4 + n]) > 3);
    };
    return [...areas].reverse().find((a) => {
      if (a.off) return false;
      if (a.job === "move") { const [gx, gy] = a.shift; const box = moveBox(a); const [u, v] = [box.mx + (spot[0] - gx - box.mx) / a.grow, box.my + (spot[1] - gy - box.my) / a.grow]; return has(a.mask, [u, v]); }
      if (a.mask && fills(a.job || "wall")) return has(a.mask, spot);
      return inQuad(a.quad, spot) && (!fills(a.job) || !(a.front > 0 || a.brush.length) || painted());
    });
  };
  const moveBox = (a) => { const [p, , q, r2] = a.quad; return { mx: (Math.min(p[0], r2[0]) + Math.max(q[0], a.quad[1][0])) / 2, my: Math.max(q[1], r2[1]) }; };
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
    if (mark) {
      e.currentTarget.setPointerCapture(e.pointerId);
      held.current = { ...mark, start: p, quad: area.quad, id: area.id, was: areas };
      return;
    }
    const spot = [p[0] / w, p[1] / h];
    const onPhoto = spot.every((n) => n >= 0 && n < 1);
    if (tool === "loop" && pieces) { e.currentTarget.setPointerCapture(e.pointerId); held.current = { loop: [spot] }; setLoop([spot]); return; }
    if (tool !== "select" && area && pieces) { if (onPhoto) { e.currentTarget.setPointerCapture(e.pointerId); held.current = { rub: tool === "add", done: new Set() }; changePart(spot, tool === "add"); } return; }
    const hit = hitAt(spot);
    if (hit) {
      if (several) { setIds(ids.includes(hit.id) ? ids.filter((id) => id !== hit.id) : [...ids, hit.id]); return; }
      if (hit.id !== chosen) setChosen(hit.id);
      if (!hit.mask || !fills(hit.job) || hit.job === "move") { e.currentTarget.setPointerCapture(e.pointerId); held.current = { k: "area", start: p, quad: hit.quad, shift: hit.shift, id: hit.id, was: areas }; }
      return;
    }
    if (onPhoto && pieces) choosePart(spot); else if (!several) setChosen(null);
  };
  const onMove = (e) => {
    const g = held.current;
    const p = at(e);
    if (!g) {
      if (e.pointerType !== "mouse" || !pieces || brush || before || found) return;
      const spot = [p[0] / w, p[1] / h];
      const quiet = spot.some((n) => n < 0 || n >= 1) || e.target.closest("[data-k]") || tool === "loop" || (tool === "select" && hitAt(spot));
      const piece = quiet ? null : pieces.label[Math.floor(spot[1] * pieces.h) * pieces.w + Math.floor(spot[0] * pieces.w)];
      if (piece === (over?.piece ?? null)) return;
      setOver(piece === null ? null : { piece, mask: partAt(pieces, spot, REACH) });
      return;
    }
    if (g.brush) { setAreas((list) => list.map((a) => (a.id === chosen && a.brush.length < 1500 ? { ...a, brush: [...a.brush, { x: p[0] / w, y: p[1] / h, r: brush.r, keep: brush.keep }] } : a))); return; }
    if (g.loop) { const spot = [Math.min(Math.max(p[0] / w, 0), 1), Math.min(Math.max(p[1] / h, 0), 1)]; const end = g.loop.at(-1); if (Math.hypot(spot[0] - end[0], spot[1] - end[1]) > 0.006) { g.loop.push(spot); setLoop([...g.loop]); } return; }
    if (g.rub !== undefined) {
      const [x, y] = [p[0] / w, p[1] / h];
      if (x < 0 || y < 0 || x >= 1 || y >= 1) return;
      const piece = pieces.label[Math.floor(y * pieces.h) * pieces.w + Math.floor(x * pieces.w)];
      g.first ??= piece; // the tap itself has already dealt with this one
      if (piece === g.first || g.done.has(piece)) return;
      g.done.add(piece);
      setAreas((list) => list.map((a) => { if (a.id !== chosen) return a; const mask = both(a.mask, pieceAt(pieces, piece), g.rub); return amount(mask) ? { ...a, mask, base: mask, seeds: undefined, quad: a.moved ? a.quad : cornersOf(mask, a.job) } : a; }));
      return;
    }
    const by = [(p[0] - g.start[0]) / w, (p[1] - g.start[1]) / h];
    if (!g.went && Math.hypot(by[0] * w, by[1] * h) < 4) return;
    g.went = true;
    if (g.k === "area" && g.shift) { setAreas((list) => list.map((a) => (a.id === g.id ? { ...a, shift: [g.shift[0] + by[0], g.shift[1] + by[1]] } : a))); return; }
    const i = Number(g.i);
    const inField = ([x, y]) => [Math.min(Math.max(x, -0.6), 1.6), Math.min(Math.max(y, -0.6), 1.6)];
    const quad = g.quad.map((q, n) => (g.k === "area" || n === i || (g.k === "side" && n === (i + 1) % 4) ? inField([q[0] + by[0], q[1] + by[1]]) : q));
    // A quad that folds over itself cannot be painted.
    const turn = quad.map((q, n) => { const [a, b] = [quad[(n + 1) % 4], quad[(n + 2) % 4]]; return Math.sign((a[0] - q[0]) * (b[1] - a[1]) - (a[1] - q[1]) * (b[0] - a[0])); });
    if (turn.some((n) => n !== turn[0])) return;
    setAreas((list) => list.map((a) => (a.id === g.id ? { ...a, quad, moved: true } : a)));
  };
  const onUp = () => { const g = held.current; held.current = null; if (g?.loop) { setLoop(null); if (g.loop.length > 5) { choosePart(null, insideLoop(pieces, g.loop)); setTool("select"); } return; } if (g?.went) { setPast((list) => [...list.slice(-49), g.was]); setFuture([]); } };
  const onKey = (e) => {
    const command = e.ctrlKey || e.metaKey;
    if (command && e.key.toLowerCase() === "z") { e.preventDefault(); if (e.shiftKey) step(future, setFuture, setPast); else step(past, setPast, setFuture); return; }
    if (!area) return;
    if (["Delete", "Backspace"].includes(e.key)) { e.preventDefault(); remove(); }
    const by = { ArrowLeft: [-0.004, 0], ArrowRight: [0.004, 0], ArrowUp: [0, -0.004], ArrowDown: [0, 0.004] }[e.key];
    if (by) { e.preventDefault(); edit((a) => (a.shift ? { shift: [a.shift[0] + by[0], a.shift[1] + by[1]] } : a.mask && fills(a.job) ? {} : { quad: a.quad.map(([x, y]) => [x + by[0], y + by[1]]), moved: true }), "keys"); }
  };

  const finished = (plain) => { const c = Object.assign(document.createElement("canvas"), { width: ready.full.w, height: ready.full.h }); c.getContext("2d").putImageData(plain ? ready.full.base : repaint(ready.full, areas), 0, 0); return c; };
  const nameOf = (a) => { const found2 = looksOf(a.job).find(([k]) => k === a.look); if (!a.job) return t(["Chosen part: choose what to do", "جزء محدد: اختر ما تفعله"]); return `${t(jobOf(a.job)[1])}${found2 ? `: ${t(found2[1])}` : ""}`; };
  const message = (links) => [
    t(["Hello Ehan Tech, I redesigned my photo on your website. Please send me a price for this work.", "مرحباً إيهان تيك، أعدت تصميم صورتي في موقعكم. أرجو إرسال سعر تنفيذ هذا العمل."]),
    `${t(["Order no.", "رقم الطلب"])}: ${number}`, "",
    ...areas.filter((a) => a.job && !a.off).map((a, i) => `${i + 1}. ${nameOf(a)}${["own", "clear", "move"].includes(a.job) ? "" : ` (${a.colour})`}${a.job === "sign" ? ` "${a.text.replace(/\n/g, " / ")}"` : ""}`),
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
        <button type="button" onClick={() => trySample()} className={plainButton}><FaMagic size={14} aria-hidden="true" /> {t(["Try our sample room", "جرّب غرفة نموذجية"])}</button>
      </div>
      {problem && <p role="alert" className="text-red-700">{t(problem)}</p>}
      <div className="w-full max-w-4xl mt-2 pt-5 border-t border-gray-200">
        <h4 className="font-semibold text-ink">{t(["No photo yet? Begin with one of these places", "لا توجد لديك صورة؟ ابدأ بأحد هذه الأماكن"])}</h4>
        <ul className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {samples.map(([key, name]) => <li key={key}><button type="button" onClick={() => trySample(key)} className="group w-full rounded-md overflow-hidden border border-gray-200 text-sm font-semibold text-ink hover:border-maroon hover:text-maroon focus-visible:outline focus-visible:outline-2 focus-visible:outline-maroon"><img src={`/photos/pages/place-${key}-s.webp`} alt="" width="400" height="300" loading="lazy" className="w-full aspect-[4/3] object-cover" /><span className="block py-2">{t(name)}</span></button></li>)}
        </ul>
      </div>
    </div>
  );

  const text = (quad) => quad.map(([x, y]) => `${x * w},${y * h}`).join(" ");
  const way = area?.job && jobOf(area.job)[2];
  const drags = area && ids.length === 1 && !brush && !found && !before && (!area.mask || (area.job && !fills(area.job)) || (corners && way === "tile"));
  const shapeOf = (a) => (a.mask && fills(a.job || "wall") && a.job !== "move" ? outlineOf(a.mask, w, h) : null);
  const kinds = jobs.map(([key, name]) => <button key={key} type="button" aria-pressed={area?.job === key} onClick={() => swap(key)} className={chip(area?.job === key)}>{t(name)}</button>);
  return (
    <div className="border border-gray-200 rounded bg-white">
      <div className="flex flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="stay lg:sticky lg:top-24 lg:self-start min-w-0 bg-limestone p-2 sm:p-4">
          <div className="tool-row mb-2">
            <button type="button" aria-label={t(["Undo", "تراجع"])} disabled={!past.length} onClick={() => step(past, setPast, setFuture)} className={icon}><FaUndo size={14} aria-hidden="true" /></button>
            <button type="button" aria-label={t(["Redo", "إعادة"])} disabled={!future.length} onClick={() => step(future, setFuture, setPast)} className={icon}><FaRedo size={14} aria-hidden="true" /></button>
            <button type="button" aria-pressed={before} onClick={() => setBefore(!before)} className={`${plainButton} !px-3 ${before ? "!border-maroon !text-maroon" : ""}`}>{before ? <FaEyeSlash size={15} aria-hidden="true" /> : <FaEye size={15} aria-hidden="true" />} {before ? t(["Show the new one", "اعرض الجديد"]) : t(["Show before", "اعرض الأصل"])}</button>
            <button type="button" onClick={look} className={`${plainButton} !px-3`}><FaMagic size={14} aria-hidden="true" /> {t(["Find doors and windows", "ابحث عن الأبواب والنوافذ"])}</button>
            {some.length > 1 && <button type="button" onClick={merge} className={`${plainButton} !px-3 !border-maroon !text-maroon`}><FaObjectGroup size={14} aria-hidden="true" /> {t([`Merge ${some.length}`, `ادمج ${some.length}`])}</button>}
            {area && some.length === 1 && <button type="button" onClick={copy} className={`${plainButton} !px-3`}><FaClone size={13} aria-hidden="true" /> {t(["Copy", "نسخ"])}</button>}
            {area && <button type="button" onClick={remove} className={`${plainButton} !px-3`}><FaTrashAlt size={13} aria-hidden="true" /> {t(["Delete", "حذف"])}</button>}
          </div>
          <div role="group" aria-label={t(["What a tap does", "ما تفعله الضغطة"])} className="mb-2 flex gap-1.5 overflow-x-auto no-scrollbar relative [&>*]:shrink-0">
            {tools.map(([key, name, Icon]) => <button key={key} type="button" aria-pressed={tool === key && !brush} disabled={!pieces || (["add", "less"].includes(key) && (!area || some.length > 1))} onClick={() => { setTool(key); setBrush(null); setFound(null); }} className={`${chip(tool === key && !brush)} disabled:opacity-40`}><Icon size={12} aria-hidden="true" className="inline me-1.5" />{t(name)}</button>)}
            <button type="button" aria-pressed={several} onClick={() => { setSeveral(!several); setTool("select"); setBrush(null); if (several) setIds(ids.slice(-1)); }} className={chip(several)}><FaCheckDouble size={12} aria-hidden="true" className="inline me-1.5" />{t(["Choose several", "اختر عدة أجزاء"])}</button>
          </div>
          <div className="relative mx-auto overflow-hidden rounded bg-[#d8d5ce] ring-1 ring-black/10" style={{ aspectRatio: `${1 + PAD * 2} / ${(h / w) * (1 + PAD * 2)}`, maxHeight: "68dvh", maxWidth: `calc(68dvh * ${w / h})` }}>
            <canvas ref={canvas} role="img" aria-label={t(["Your photo with the new design", "صورتك بالتصميم الجديد"])} className="absolute" style={{ left: `${(PAD / (1 + PAD * 2)) * 100}%`, top: `${(PAD / (1 + PAD * 2)) * 100}%`, width: `${100 / (1 + PAD * 2)}%`, height: `${100 / (1 + PAD * 2)}%` }} />
            <svg ref={svg} dir="ltr" viewBox={`${-PAD * w} ${-PAD * h} ${w * (1 + PAD * 2)} ${h * (1 + PAD * 2)}`} tabIndex={0} role="application" aria-label={t(["Areas on the photo. Drag the corners; arrow keys move the chosen one.", "المناطق على الصورة. اسحب الزوايا، والأسهم تحرك المحددة."])} onKeyDown={onKey} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} onPointerLeave={() => setOver(null)} className={`absolute inset-0 w-full h-full touch-none select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-maroon ${brush || tool !== "select" ? "cursor-crosshair" : "cursor-pointer"}`}>
              {found?.map((quad, i) => <polygon key={i} points={text(quad)} onPointerDown={(e) => { e.stopPropagation(); add(usualFor(quad, ready.full), quad); }} fill="#8A1538" fillOpacity="0.18" stroke="#fff" strokeWidth="3" strokeDasharray="10 6" className="cursor-pointer" />)}
              {!found && !before && over && <path d={outlineOf(over.mask, w, h)} fill="#fff" fillOpacity="0.28" fillRule="evenodd" stroke="#fff" strokeWidth="2" pointerEvents="none" />}
              {!found && !before && areas.map((a) => {
                const on = ids.includes(a.id);
                const line = { fill: on && !a.job ? "#8A1538" : "transparent", fillOpacity: 0.22, stroke: on ? "#8A1538" : "rgba(255,255,255,.75)", strokeWidth: on ? 3.5 : 1.5, strokeDasharray: on ? undefined : "8 6", pointerEvents: "none" };
                if (a.job === "move") { const { mx, my } = moveBox(a); return on && <path key={a.id} d={outlineOf(a.mask, w, h)} transform={`translate(${(mx + a.shift[0]) * w} ${(my + a.shift[1]) * h}) scale(${a.grow * (a.flip ? -1 : 1)} ${a.grow}) translate(${-mx * w} ${-my * h})`} {...line} vectorEffect="non-scaling-stroke" />; }
                const shape = shapeOf(a);
                if (shape) return on && <g key={a.id}><path d={shape} {...line} fill="none" stroke="#fff" strokeWidth="6" /><path d={shape} fillRule="evenodd" {...line} /></g>;
                return <polygon key={a.id} points={text(a.quad)} {...line} />;
              })}
              {loop && <path d={`M${loop.map(([x, y]) => `${x * w} ${y * h}`).join("L")}Z`} fill="#fff" fillOpacity="0.25" stroke="#8A1538" strokeWidth="4" pointerEvents="none" />}
              {corners && drags && <polygon points={text(area.quad)} fill="none" stroke="#8A1538" strokeWidth="2" strokeDasharray="8 6" pointerEvents="none" />}
              {drags && area.job !== "move" && area.quad.map((p, i) => { const q = area.quad[(i + 1) % 4]; const m = [((p[0] + q[0]) / 2) * w, ((p[1] + q[1]) / 2) * h]; return <g key={`s${i}`} data-k="side" data-i={i} data-id={area.id} className="cursor-pointer"><circle cx={m[0]} cy={m[1]} r="24" fill="transparent" /><circle cx={m[0]} cy={m[1]} r="7" fill="#8A1538" stroke="#fff" strokeWidth="2.5" /></g>; })}
              {drags && area.job !== "move" && area.quad.map((p, i) => <g key={i} data-k="corner" data-i={i} data-id={area.id} className="cursor-pointer"><circle cx={p[0] * w} cy={p[1] * h} r="32" fill="transparent" /><circle cx={p[0] * w} cy={p[1] * h} r="12" fill="#fff" stroke="#8A1538" strokeWidth="4" /></g>)}
            </svg>
          </div>
          <p className="mt-2 text-sm text-gray-700">{found ? t(["Tap one of the marked shapes to change it.", "اضغط على أحد الأشكال المحددة لتغييره."]) : brush ? t(["Paint over the photo with your finger.", "امسح فوق الصورة بإصبعك."]) : !pieces ? t(["Getting the photo ready…", "جارٍ تجهيز الصورة…"]) : several ? t(["Tap each part you want. Then change them together or merge them.", "اضغط على كل جزء تريده، ثم غيّرها معاً أو ادمجها."]) : t(tools.find(([k]) => k === tool)[3])}</p>
          {area && !area.job && <div className="lg:hidden mt-3 rounded-md bg-white border border-maroon p-3"><p className="font-bold text-ink">{t(["What should it become?", "ماذا تريد أن يصبح؟"])}</p><div className="mt-2 flex flex-wrap gap-1.5">{kinds}</div></div>}
          {found && <button type="button" onClick={() => setFound(null)} className={`${plainButton} mt-2`}>{t(["Done", "تم"])}</button>}
        </div>

        <div className="min-w-0 p-4 sm:p-5 flex flex-col gap-5 lg:border-s border-gray-200 lg:max-h-[88vh] lg:overflow-y-auto relative">
          {problem && <p role="alert" className="text-red-700">{t(problem)}</p>}
          {area && !area.job && <div className="hidden lg:block rounded-md border-2 border-maroon p-3"><p className="font-bold text-ink">{t(["What should it become?", "ماذا تريد أن يصبح؟"])}</p><div className="mt-2 flex flex-wrap gap-1.5">{kinds}</div></div>}
          {!areas.length && <p className="text-gray-700">{t(["Tap a part of the photo to begin.", "اضغط على جزء من الصورة للبدء."])}</p>}
          <details>
            <summary className="min-h-[40px] flex items-center cursor-pointer font-semibold text-ink">{t(["Or put something new in the photo", "أو ضع شيئاً جديداً في الصورة"])}</summary>
            <p className="text-sm text-gray-700">{t(["It has four corners. Drag them into place.", "له أربع زوايا، اسحبها إلى مكانها."])}</p>
            <div className="mt-2 flex flex-wrap gap-1.5">{jobs.filter(([key]) => !["move", "cloth", "clear", "colour"].includes(key)).map(([key, name]) => <button key={key} type="button" onClick={() => { add(key); setTool("select"); setSeveral(false); }} className={chip(false)}>+ {t(name)}</button>)}</div>
          </details>
          {areas.length > 0 && (
            <ol className="border-t border-gray-200 pt-3 flex flex-col gap-1">
              {areas.map((a, i) => (
                <li key={a.id} className="flex items-center gap-1.5">
                  <button type="button" aria-pressed={ids.includes(a.id)} onClick={() => { if (several) setIds(ids.includes(a.id) ? ids.filter((id) => id !== a.id) : [...ids, a.id]); else setChosen(a.id); setBrush(null); setFound(null); }} className={`flex-1 min-w-0 min-h-[40px] px-3 rounded-md text-start text-sm font-semibold truncate ${ids.includes(a.id) ? "bg-maroon text-white" : "text-ink hover:bg-limestone"}`}>{i + 1}. {nameOf(a)}</button>
                  <button type="button" aria-label={a.off ? t(["Show it", "إظهار"]) : t(["Hide it", "إخفاء"])} onClick={() => change(areas.map((o) => (o.id === a.id ? { ...o, off: !o.off } : o)))} className="w-10 h-10 grid place-items-center text-gray-600 hover:text-maroon">{a.off ? <FaEyeSlash size={15} aria-hidden="true" /> : <FaEye size={15} aria-hidden="true" />}</button>
                </li>
              ))}
            </ol>
          )}
          {area && (
            <div key={area.id} className="border-t border-gray-200 pt-4 flex flex-col gap-4">
              {some.length > 1 && <p className="font-semibold text-ink">{t([`${some.length} parts chosen. A change goes to all of them.`, `${some.length} أجزاء محددة، والتغيير يشملها كلها.`])}</p>}
              {area.job && <div><p className="mb-2 text-sm font-medium text-gray-700">{t(["Change it to", "غيّره إلى"])}</p><div className="flex flex-wrap gap-1.5">{kinds}</div></div>}
              {some.length > 1 ? <button type="button" onClick={merge} disabled={!pieces} className={primaryButton}><FaObjectGroup size={15} aria-hidden="true" /> {t(["Merge into one part", "ادمجها في جزء واحد"])}</button> : (
                <div>
                  <p className="mb-2 text-sm font-medium text-gray-700">{t(["Split it", "قسّمه"])}</p>
                  <div className="flex flex-wrap gap-1.5">{[["across", ["Left and right", "يمين ويسار"]], ["down", ["Top and bottom", "أعلى وأسفل"]], ...(area.mask ? [["pieces", ["Separate pieces", "قطع منفصلة"]]] : [])].map(([how, name]) => <button key={how} type="button" disabled={!pieces} onClick={() => split(how)} className={chip(false)}><FaCut size={11} aria-hidden="true" className="inline me-1.5" />{t(name)}</button>)}</div>
                </div>
              )}
              {some.length === 1 && area.seeds?.some((q) => q.reach === undefined) && <Slider label={["How much is chosen: less or more", "مقدار التحديد: أقل أو أكثر"]} min="0.05" max="1" step="0.05" value={area.reach} onChange={(reach) => edit((a) => reshaped(a, { reach }), "reach")} />}
              {area.job === "move" && <><p className="text-sm text-gray-700">{t(["Drag it in the photo.", "اسحبه في الصورة."])}</p><Slider label={["Size", "الحجم"]} min="0.3" max="2.5" step="0.02" value={area.grow} onChange={(grow) => edit({ grow }, "grow")} /><label className="min-h-[40px] inline-flex items-center gap-2 font-medium text-ink"><input type="checkbox" checked={Boolean(area.stay)} onChange={(e) => edit({ stay: e.target.checked })} className="w-5 h-5 accent-maroon" />{t(["Leave the old one there too", "أبقِ القديم في مكانه أيضاً"])}</label></>}
              {area.job && looksOf(area.job).length > 0 && <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-3 gap-2 max-h-[340px] overflow-y-auto relative">{looksOf(area.job).map(([key, name, usual]) => <Look key={key} job={area.job} look={key} colour={key === area.look ? area.colour : usual} name={name} on={key === area.look} onPick={() => edit({ look: key, colour: usual })} />)}</div>}
              {area.job === "sign" && <TextField label={["Words", "الكلمات"]} rows={2} maxLength={160} value={area.text} onChange={(v) => edit({ text: v }, "text")} />}
              {area.job === "own" && <FileButton accept="image/*,application/pdf" onFile={async (f) => { try { edit({ picture: await openPicture(f, photoToCanvas) }); } catch { setProblem(photoError); } }} className={primaryButton}><FaImage size={14} aria-hidden="true" /> {area.picture ? t(["Choose another picture", "اختر صورة أخرى"]) : t(["Choose the picture to put here", "اختر الصورة التي توضع هنا"])}</FileButton>}
              {area.job && !["own", "clear", "move"].includes(area.job) && [["colour", area.job === "sign" ? ["Colour of the words", "لون الكلمات"] : ["Colour", "اللون"]], ...(area.job === "sign" ? [["second", ["Colour behind", "لون الخلفية"]]] : area.job === "curtain" ? [["second", ["Thin curtain", "الستارة الخفيفة"]]] : area.job === "door" ? [["second", ["Frame", "الإطار"]]] : [])].map(([key, label]) => (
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
              {area.job && !["clear", "colour", "move"].includes(area.job) && way !== "glass" && <Slider label={["Light and shadow of the photo", "ضوء الصورة وظلها"]} min="0" max="1.2" step="0.05" value={area.light} onChange={(light) => edit({ light }, "light")} />}
              {way === "tile" && area.mask && some.length === 1 && <button type="button" aria-pressed={corners} onClick={() => setCorners(!corners)} className={plainButton}>{corners ? t(["Hide the pattern corners", "أخفِ زوايا النقش"]) : t(["Turn the pattern with four corners", "اضبط ميل النقش بأربع زوايا"])}</button>}
              {area.job && area.job !== "clear" && <Slider label={["See through", "الشفافية"]} min="0" max="0.9" step="0.05" value={area.clear} onChange={(clear) => edit({ clear }, "clear")} />}
              {(["thing", "picture"].includes(way) || area.job === "move") && <button type="button" aria-pressed={Boolean(area.flip)} onClick={() => edit({ flip: !area.flip })} className={plainButton}>{t(["Turn left to right", "اعكس يميناً ويساراً"])}</button>}
              {area.job && !["move", "clear"].includes(area.job) && <div className="rounded-md border border-gray-200 p-3 flex flex-col gap-3">
                <p className="text-sm font-semibold text-ink">{t(["Furniture or people in front of it", "أثاث أو أشخاص أمامه"])}</p>
                <Slider label={["Leave out by itself: more", "استثناء تلقائي: أكثر"]} min="0" max="1" step="0.02" value={area.front} onChange={(front) => edit({ front }, "front")} />
                <div className="flex flex-wrap gap-1.5">
                  <button type="button" aria-pressed={brush?.keep === true} onClick={() => setBrush(brush?.keep === true ? null : { keep: true, r: brush?.r || 0.025 })} className={chip(brush?.keep === true)}><FaBrush size={12} aria-hidden="true" className="inline me-1.5" />{t(["Brush: keep the photo", "فرشاة: أبقِ الصورة"])}</button>
                  <button type="button" aria-pressed={brush?.keep === false} onClick={() => setBrush(brush?.keep === false ? null : { keep: false, r: brush?.r || 0.025 })} className={chip(brush?.keep === false)}><FaBrush size={12} aria-hidden="true" className="inline me-1.5" />{t(["Brush: cover it", "فرشاة: غطِّها"])}</button>
                  {area.brush.length > 0 && <button type="button" onClick={() => edit({ brush: [] })} className={chip(false)}>{t(["Clear brush", "مسح الفرشاة"])}</button>}
                </div>
                {brush && <Slider label={["Brush size", "حجم الفرشاة"]} min="0.006" max="0.09" step="0.002" value={brush.r} onChange={(r) => setBrush({ ...brush, r })} />}
              </div>}
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => shift(true)} className={`${plainButton} !px-3 text-sm`}><FaArrowUp size={12} aria-hidden="true" /> {t(["To the front", "للأمام"])}</button>
                <button type="button" onClick={() => shift(false)} className={`${plainButton} !px-3 text-sm`}><FaArrowDown size={12} aria-hidden="true" /> {t(["To the back", "للخلف"])}</button>
              </div>
            </div>
          )}
          <div className="border-t border-gray-200 pt-4 flex flex-col gap-3">
            <TextField label={["Notes: place, sizes, when", "ملاحظات: المكان والمقاسات والموعد"]} rows={2} maxLength={400} value={notes} onChange={setNotes} />
            <SendOrder number={number} message={message} check={() => areas.some((a) => a.job)} pictures={() => [{ canvas: finished(), name: `${number}-new` }, { canvas: finished(true), name: `${number}-before` }]} subject={t([`Redesign ${number}`, `إعادة تصميم ${number}`])} whatsappLabel={["Ask us to do this work", "اطلب منا تنفيذ العمل"]} emailLabel={["Ask by email", "اطلب بالبريد"]} />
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
