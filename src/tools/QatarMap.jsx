import { useEffect, useMemo, useRef, useState } from "react";
import { FaCheck, FaChevronDown, FaDownload, FaEraser, FaExpand, FaFont, FaImage, FaLocationArrow, FaMapMarkerAlt, FaMinus, FaPlus, FaRegSmile, FaTimes, FaTrashAlt, FaUndo } from "react-icons/fa";
import { MAP, areas, fromMap, inQatar, kinds, land, places } from "../data/qatarMap";
import { regions } from "../data/qatarRegions";
import { DOHA, PIN, colorOf, colouring, drawVisitMap, emptyMap, groupOf, legendOf, markedPlaces, marksOf, openMap, packMap, placesIn, sizes } from "./visitMap";
import { MOST_PHOTOS, MOST_TRIPS, inks, photoItem, stickers, textColors, tripPhoto } from "./mapItems";
import { MarkPicker, PhotoFills, PhotoPins, PlaceList, PlaceLook } from "./MapPlace";
import { ItemPanel, ItemsLayer } from "./MapAddOns";
import { FileButton, ShareButton, TextField, download, photoError, plainButton, primaryButton, remember, toBlob } from "./ui";
import { tab } from "./textUi";
import ShareLinks from "./shareLinks";
import { t } from "../i18n";

const views = [
  ["all", ["All Qatar", "كل قطر"], [0, 0, MAP.w, MAP.h]],
  ["doha", ["Doha and Lusail", "الدوحة ولوسيل"], DOHA],
  ["centre", ["Central Doha", "وسط الدوحة"], [708, 888, 78, 82]],
  ["north", ["North", "الشمال"], [280, 20, 600, 560]],
  ["west", ["West", "الغرب"], [30, 560, 520, 480]],
  ["south", ["South", "الجنوب"], [60, 1020, 820, 740]],
];
const ALL = views[0][2];
/** About how much of the map one point of the screen covers. */
const unitOf = ([, , w, h]) => Math.max(w / 560, h / 560);
const same = (a, b) => a.every((n, i) => Math.abs(n - b[i]) < 0.01);
/** The part of the map after zooming by `f` round a point; never further out than the whole map. */
const zoomed = ([x, y, w, h], f, [px, py] = [x + w / 2, y + h / 2]) => {
  const s = Math.max(f, 26 / w);
  return h * s >= ALL[3] || w * s >= ALL[2] ? ALL : inside([px - (px - x) * s, py - (py - y) * s, w * s, h * s]);
};
const inside = ([x, y, w, h]) => [Math.min(Math.max(x, -w / 2), MAP.w - w / 2), Math.min(Math.max(y, -h / 2), MAP.h - h / 2), w, h];
const google = (p) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.own === undefined ? `${p.name[0]}, Qatar` : `${p.lat},${p.lon}`)}`;

const toolButton = (on) => `min-h-[56px] px-1 flex flex-col items-center justify-center gap-1 rounded-md border text-[13px] font-semibold leading-tight disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-maroon ${on ? "bg-maroon border-maroon text-white" : "bg-white border-gray-300 text-ink enabled:hover:border-maroon enabled:hover:text-maroon"}`;
const smallButton = (on) => `min-h-[44px] px-2.5 sm:px-3.5 inline-flex items-center gap-1.5 rounded-md border text-sm font-semibold disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-maroon ${on ? "bg-maroon border-maroon text-white" : "bg-white border-gray-300 text-ink enabled:hover:border-maroon enabled:hover:text-maroon"}`;
const zoomButton = "w-12 h-12 grid place-items-center text-ink enabled:hover:text-maroon disabled:opacity-35 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-maroon";

const QatarMap = () => {
  const shared = useMemo(() => { const text = new URLSearchParams(window.location.search).get("map"); return text ? openMap(text) : null; }, []);
  const [guest, setGuest] = useState(!!shared);
  const [mine, setMine] = useState(() => { const kept = remember.get("visit-map", null); return { ...emptyMap(), ...(kept && { by: "plan", ...kept }) }; });
  const map = guest ? shared : mine;
  const [box, setBox] = useState(ALL); // the part of the map that is shown: x, y, width, height
  const [tool, setTool] = useState("colour"); // what a tap does: colour, erase, or put a pin
  const [tray, setTray] = useState(false); // the stickers
  const [item, setItem] = useState(null); // the word, photo or sticker that is being changed
  const [chosen, setChosen] = useState(null);
  const [brush, setBrush] = useState("b"); // what the next tap means: I went, I plan to go…
  const [find, setFind] = useState("");
  const [kind, setKind] = useState("");
  const [size, setSize] = useState("square");
  const [picture, setPicture] = useState(null);
  const [note, setNote] = useState("");
  const svg = useRef(null);

  const past = useRef([]), last = useRef({ tag: null, time: 0 });
  const [steps, setSteps] = useState(0); // how many can be undone
  const keep = (made) => { setMine(made); remember.set("visit-map", made); };
  /** Changes the map. Changes with the same `tag`, close after each other, are undone together. */
  const latest = useRef(mine);
  latest.current = mine;
  const change = (next, tag) => {
    const m = latest.current, made = typeof next === "function" ? next(m) : { ...m, ...next }, time = Date.now();
    if (!tag || tag !== last.current.tag || time - last.current.time > 900) past.current = [...past.current.slice(-39), m];
    last.current = { tag, time };
    latest.current = made;
    keep(made); setSteps(past.current.length);
  };
  const undo = () => { const before = past.current.pop(); if (!before) return; last.current = { tag: null, time: 0 }; keep(before); setSteps(past.current.length); setItem(null); setChosen(null); };
  const [vx, vy, vw, vh] = box, px = unitOf(box);
  const adding = tool === "pin";
  const dot = vw / 62;
  const all = markedPlaces(map), count = Object.keys(map.places).length, legend = legendOf(map);

  const toggle = (key) => change((m) => {
    const next = { ...m.places }; const paint = { ...m.paint };
    if (next[key] && (m.by !== "plan" || next[key] === brush)) { delete next[key]; delete paint[key]; } else { next[key] = brush; delete paint[key]; }
    return { ...m, places: next, paint };
  });
  /** Chooses a whole group, or clears it when all of it is chosen already. */
  const toggleAll = (keys) => change((m) => { const mine = (k) => m.places[k] && (m.by !== "plan" || m.places[k] === brush), full = keys.every(mine), next = { ...m.places }, paint = { ...m.paint }; for (const k of keys) if (full) { delete next[k]; delete paint[k]; } else if (!next[k] || m.by === "plan") { next[k] = brush; delete paint[k]; } return { ...m, places: next, paint }; });
  /** Changes one place, chosen or the person's own: its colour or its photo. */
  const setLook = (p, { paint, photo, mark }, tag) => change((m) => {
    if (p.own !== undefined) return { ...m, own: m.own.map((o, i) => (i === p.own ? { ...o, ...(mark && { mark, color: undefined }), ...(paint !== undefined && { color: paint || undefined }), ...(photo !== undefined && { photo: photo || undefined }) } : o)) };
    const key = p.id || p.key, next = { ...m, places: { ...m.places, [key]: mark || m.places[key] || brush } };
    if (mark) { next.paint = { ...m.paint }; delete next.paint[key]; }
    if (paint !== undefined) { next.paint = { ...m.paint }; if (paint) next.paint[key] = paint; else delete next.paint[key]; }
    if (photo !== undefined) { next.photos = { ...m.photos }; if (photo) next.photos[key] = photo; else delete next.photos[key]; }
    return next;
  }, tag);
  /* The colours and what they mean */
  const pickMark = (key) => { setBrush(key); setTool("colour"); if (latest.current.by !== "plan") change({ by: "plan" }); };
  const editMark = (key, { label, color }) => change((m) => ({ ...m, ...(label !== undefined && { labels: { ...m.labels, [key]: label } }), ...(color && { colors: { ...m.colors, [key]: color } }) }), `mark ${key}`);
  const addMark = () => {
    const key = `x${Date.now().toString(36)}`, extra = latest.current.extra || [], used = new Set(marksOf(latest.current).map((m) => m.color));
    const color = [...inks.map(([c]) => c), "#8C5A2B", "#1F2A44", "#E0559A", "#5B8C1F"].find((c) => !used.has(c)) || "#8C5A2B";
    change((m) => ({ ...m, by: "plan", extra: [...extra, { key, label: ["My colour", "لوني"], color }] }));
    setBrush(key); setTool("colour");
  };
  const dropMark = (key) => { change((m) => { const swap = (k) => (k === key ? "b" : k); return { ...m, extra: m.extra.filter((x) => x.key !== key), places: Object.fromEntries(Object.entries(m.places).map(([place, k]) => [place, swap(k)])), own: m.own.map((o) => ({ ...o, mark: swap(o.mark) })) }; }); setBrush("b"); };
  const addTrip = async (p, file) => {
    if (!file) return;
    if (!p.photo && all.filter((o) => o.photo).length >= MOST_TRIPS) { setNote(t([`Up to ${MOST_TRIPS} trip photos fit.`, `الحد الأقصى ${MOST_TRIPS} صورة.`])); return; }
    try { setLook(p, { photo: { ...(await tripPhoto(file)), fill: !!p.photo?.fill } }); setNote(""); } catch { setNote(t(photoError)); }
  };
  const tap = (key) => { if (!guest) toggle(key); setChosen(key); };
  const setOwn = (i, part) => change((m) => ({ ...m, own: part ? m.own.map((o, j) => (j === i ? { ...o, ...part } : o)) : m.own.filter((_, j) => j !== i) }));
  const addOwn = (lat, lon) => { change((m) => ({ ...m, own: [...m.own, { name: t(["My place", "مكاني"]), lat, lon, mark: brush }] })); setChosen(`own${latest.current.own.length - 1}`); setItem(null); setTool("colour"); setNote(""); };

  /* Words, photos and stickers */
  const setOne = (id, part, tag) => change((m) => ({ ...m, items: m.items.map((o) => (o.id === id ? { ...o, ...part, size: Math.min(600, Math.max(2, part.size || o.size)) } : o)) }), tag);
  const drop = (id) => { change((m) => ({ ...m, items: m.items.filter((o) => o.id !== id) })); setItem(null); };
  /** On a phone the buttons are under the map: bring it back into view. */
  const showMap = () => { const { top, bottom } = svg.current.getBoundingClientRect(); if (top < 60 || bottom > window.innerHeight) svg.current.scrollIntoView({ behavior: "smooth", block: "center" }); };
  const put = (what) => {
    const id = `i${Date.now()}`, n = latest.current.items.length % 5;
    change((m) => ({ ...m, items: [...m.items, { x: Math.min(MAP.w, Math.max(0, vx + vw * (0.5 + n * 0.03))), y: Math.min(MAP.h, Math.max(0, vy + vh * (0.42 + n * 0.04))), turn: 0, ...what, id }] }));
    setItem(id); setChosen(null); setTray(false); setTool("colour"); setNote(""); showMap();
  };
  const addPhoto = async (file) => {
    if (!file) return;
    if (latest.current.items.filter((o) => o.type === "photo").length >= MOST_PHOTOS) { setNote(t([`Up to ${MOST_PHOTOS} photos fit. Delete one first.`, `الحد الأقصى ${MOST_PHOTOS} صور. احذف واحدة أولاً.`])); return; }
    try { put({ ...(await photoItem(file)), size: vw * 0.26 }); } catch { setNote(t(photoError)); }
  };
  const clear = () => { change((m) => ({ ...emptyMap(), by: m.by, name: m.name, title: m.title, colors: m.colors, labels: m.labels, extra: m.extra })); setChosen(null); setItem(null); setNote(t(["The map is clear. Press Undo to bring it back.", "تم مسح الخريطة. اضغط تراجع لاستعادتها."])); };
  const eraseAt = (el) => {
    const hit = el?.closest?.("[data-item],[data-own],[data-key]");
    if (!hit || !svg.current.contains(hit)) return;
    const { item: id, own, key } = hit.dataset;
    if (id) drop(id);
    else if (own) { setChosen(null); setOwn(+own); } else if (latest.current.places[key]) { change((m) => { const next = { ...m.places }; const photos = { ...m.photos }, paint = { ...m.paint }; delete next[key]; delete photos[key]; delete paint[key]; return { ...m, places: next, photos, paint }; }, "erase"); setChosen(null); }
  };

  /* Fingers and mouse: one moves the map or an item, two zoom, a short tap does what the tool says. */
  const fingers = useRef(new Map()), move = useRef(null);
  const spot = (x, y, m = svg.current.getScreenCTM().inverse()) => { const p = svg.current.createSVGPoint(); p.x = x; p.y = y; const q = p.matrixTransform(m); return [q.x, q.y]; };
  const down = (e) => {
    if (e.button) return;
    fingers.current.set(e.pointerId, [e.clientX, e.clientY]);
    const inverse = svg.current.getScreenCTM().inverse();
    if (fingers.current.size === 2) {
      const [a, b] = [...fingers.current.values()];
      move.current = { mode: "pinch", box, inverse, far: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, at: spot((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, inverse), mid: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], moved: true };
      return;
    }
    const handle = e.target.dataset.handle, hit = e.target.closest("[data-item]")?.dataset.item;
    const one = !guest && tool !== "erase" && map.items.find((o) => o.id === (handle || hit));
    const mode = !guest && tool === "erase" ? "erase" : one ? (handle ? "size" : "item") : "map";
    move.current = { mode, box, inverse, target: e.target, one, from: [e.clientX, e.clientY], at: spot(e.clientX, e.clientY, inverse), moved: false, tag: `drag${Date.now()}` };
    svg.current.setPointerCapture(e.pointerId);
    if (mode === "erase") eraseAt(e.target);
    if (one) { setItem(one.id); setChosen(null); }
  };
  const drag = (e) => {
    const g = move.current;
    if (!g || !fingers.current.has(e.pointerId)) return;
    fingers.current.set(e.pointerId, [e.clientX, e.clientY]);
    if (g.mode === "pinch") {
      const [a, b] = [...fingers.current.values()];
      if (!b) return;
      const near = zoomed(g.box, g.far / Math.max(20, Math.hypot(a[0] - b[0], a[1] - b[1])), g.at), k = Math.abs(g.inverse.a) * (near[2] / g.box[2]);
      setBox(near === ALL ? ALL : inside([near[0] - ((a[0] + b[0]) / 2 - g.mid[0]) * k, near[1] - ((a[1] + b[1]) / 2 - g.mid[1]) * k, near[2], near[3]]));
      return;
    }
    if (!g.moved && Math.hypot(e.clientX - g.from[0], e.clientY - g.from[1]) < 6) return;
    g.moved = true;
    if (g.mode === "erase") return eraseAt(document.elementFromPoint(e.clientX, e.clientY));
    const [x, y] = spot(e.clientX, e.clientY, g.inverse), [dx, dy] = [x - g.at[0], y - g.at[1]];
    if (g.mode === "map") { if (g.box !== ALL) setBox(inside([g.box[0] - dx, g.box[1] - dy, g.box[2], g.box[3]])); }
    else if (g.mode === "item") setOne(g.one.id, { x: Math.min(MAP.w, Math.max(0, g.one.x + dx)), y: Math.min(MAP.h, Math.max(0, g.one.y + dy)) }, g.tag);
    else setOne(g.one.id, { size: g.one.size * (Math.hypot(x - g.one.x, y - g.one.y) / Math.max(0.5, Math.hypot(g.at[0] - g.one.x, g.at[1] - g.one.y))) }, g.tag);
  };
  const up = (e) => {
    const g = move.current;
    fingers.current.delete(e.pointerId);
    if (fingers.current.size) return; // the other finger of a pinch is still there
    move.current = null;
    if (!g || g.moved || g.mode !== "map" || e.type === "pointercancel") return;
    const { own, key } = g.target.closest("[data-own],[data-key]")?.dataset || {};
    setItem(null);
    if (adding && !guest) { const [lon, lat] = fromMap(...g.at); addOwn(lat, lon); }
    else if (own) setChosen(`own${own}`);
    else if (key) tap(key);
    else setChosen(null);
  };
  // The wheel zooms with Ctrl (or a pinch on a touch pad), so that the page still scrolls over the map.
  useEffect(() => {
    const el = svg.current;
    const wheel = (e) => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); const p = el.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const q = p.matrixTransform(el.getScreenCTM().inverse()); setBox((b) => zoomed(b, Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * 0.008), [q.x, q.y])); };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  }, []);
  // Names of the places, once the map is close enough; a name that would cover another one is left out.
  const names = useMemo(() => {
    const [x, y, w, h] = box, high = 13 * unitOf(box), taken = [];
    if (unitOf(box) > 0.75) return [];
    return places.filter((p) => p.at[0] > x - w * 0.6 && p.at[0] < x + w * 1.6 && p.at[1] > y - h * 0.3 && p.at[1] < y + h * 1.3).filter((p) => {
      const half = (t(p.name).length * high * 0.6) / 2, me = [p.at[0] - half, p.at[1] - high, p.at[0] + half, p.at[1] + high * 0.6];
      if (taken.some((o) => me[0] < o[2] && me[2] > o[0] && me[1] < o[3] && me[3] > o[1])) return false;
      taken.push(me); return true;
    });
  }, [box]);

  const here = () => {
    if (!navigator.geolocation) return setNote(t(["This browser cannot give your location.", "هذا المتصفح لا يحدد موقعك."]));
    setNote(t(["Finding you…", "جارٍ تحديد موقعك…"]));
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => (inQatar(coords.longitude, coords.latitude) ? addOwn(coords.latitude, coords.longitude) : setNote(t(["You are outside this map of Qatar.", "أنت خارج خريطة قطر."]))),
      () => setNote(t(["Location is switched off for this site. Tap the map instead.", "الموقع غير مفعّل لهذا الموقع. اضغط على الخريطة بدلاً من ذلك."])),
    );
  };

  useEffect(() => {
    let live = true;
    const wait = setTimeout(() => drawVisitMap(map, size).then((c) => toBlob(c, "image/png")).then((blob) => { if (live) setPicture((old) => { if (old) URL.revokeObjectURL(old.url); return { blob, url: URL.createObjectURL(blob) }; }); }), 350);
    return () => { live = false; clearTimeout(wait); };
  }, [map, size]);

  const link = `${window.location.origin}${window.location.pathname}?map=${packMap(map)}`;
  const words = map.title || t(["My Qatar Map: the places I have visited", "خريطتي لقطر: الأماكن التي زرتها"]);
  const typed = find.trim().toLowerCase();
  const list = places.filter((p) => (!kind || p.kind === kind) && (!typed || p.name.some((n) => n.toLowerCase().includes(typed))));
  const isOwn = chosen?.startsWith("own"), ownAt = isOwn ? +chosen.slice(3) : -1;
  const active = map.items.find((o) => o.id === item);
  const now = !chosen ? null : all.find((p) => p.id === chosen) || places.find((p) => p.key === chosen);
  const Group = ({ color: given, label, keys, onPick, on }) => {
    const mine = (k) => map.places[k] && (map.by !== "plan" || map.places[k] === brush), done = keys.filter(mine).length, full = done === keys.length;
    const color = map.by === "plan" ? groupOf(map, { mark: brush }).color : given;
    return (
      <button type="button" aria-pressed={full} onClick={onPick} style={full ? { background: color, borderColor: color } : { borderColor: on ? color : undefined }} className={`shrink-0 min-h-[52px] px-3 py-2 flex items-center gap-2.5 rounded-md border-2 text-start text-[15px] font-semibold leading-tight ${full ? "text-white" : "border-gray-300 text-ink hover:border-ink"}`}>
        <span aria-hidden="true" className="w-6 h-6 shrink-0 rounded grid place-items-center border-2 border-white" style={{ background: color }}>{full && <FaCheck size={11} />}</span>
        <span className="flex-1">{t(label)}</span><span dir="ltr" className={`text-xs font-medium ${full ? "" : "text-gray-600"}`}>{done}/{keys.length}</span>
      </button>
    );
  };
  const shade = (key) => (map.by === "plan" ? "#5C5764" : groupOf({ ...map, by: "town" }, { town: key }).color);

  return (
    <div>
      {guest && (
        <div className="mb-6 p-4 rounded-md bg-maroon text-white flex flex-wrap items-center justify-between gap-4">
          <p className="text-lg font-semibold"><bdi>{map.name || t(["A friend", "صديق"])}</bdi> {t(["shared this map with you", "شارك معك هذه الخريطة"])}</p>
          <button type="button" onClick={() => { setGuest(false); setChosen(null); window.history.replaceState(null, "", window.location.pathname); }} className="min-h-[44px] px-5 rounded-md bg-white text-maroon font-semibold hover:bg-limestone">{t(["Make my own map", "أصنع خريطتي"])}</button>
        </div>
      )}
      <div className="grid lg:grid-cols-12 lg:grid-rows-[auto_1fr] gap-x-10 gap-y-5">
        {guest ? (
          <div className="min-w-0 order-last lg:order-none lg:col-start-8 lg:col-span-5">
            <ul className="divide-y divide-gray-200 border-y border-gray-200">
              {all.map((p) => <li key={p.id}><button type="button" onClick={() => setChosen(p.id)} className="w-full min-h-[48px] flex items-center gap-3 text-start hover:text-maroon"><span aria-hidden="true" className="w-4 h-4 rounded-sm shrink-0" style={{ background: groupOf(map, p).color }} /><span className="flex-1 font-medium">{t(p.name)}</span><span className="text-sm text-gray-600">{t(groupOf(map, p).label)}</span></button></li>)}
            </ul>
          </div>
        ) : (
          <section aria-labelledby="by-kind" className="min-w-0 lg:col-start-8 lg:col-span-5">
            <h3 id="by-kind" className="text-xl font-bold text-ink">{t(["1. Colour your map", "1. لوّن خريطتك"])}</h3>
            <p className="mt-1 text-gray-700">{map.by === "plan" ? t(["Choose a colour, then tap the places on the map. Use as many colours as you like.", "اختر لوناً ثم اضغط على الأماكن في الخريطة. استخدم ما تشاء من الألوان."]) : t(["Tap a type to colour it, or tap places on the map.", "اضغط على نوع لتلوينه، أو اضغط على الأماكن في الخريطة."])}</p>
            <div role="group" aria-label={t(["How to colour", "طريقة التلوين"])} className="mt-3 flex flex-wrap gap-2">{colouring.map(([key, label]) => <button key={key} type="button" aria-pressed={map.by === key} onClick={() => change({ by: key })} className={tab(map.by === key)}>{t(label)}</button>)}</div>
            {map.by === "plan" && <div className="mt-3"><MarkPicker map={map} value={brush} onPick={pickMark} onEdit={editMark} onAdd={addMark} onRemove={dropMark} label={["Colour for the next places", "لون الأماكن التالية"]} /></div>}
            <p className="mt-4 font-semibold text-ink">{t(["Colour many places at once", "لوّن عدة أماكن دفعة واحدة"])}</p>
            <div className="mt-2 flex lg:grid lg:grid-cols-2 gap-2 overflow-x-auto no-scrollbar -mx-5 px-5 lg:mx-0 lg:px-0">
              {Object.entries(kinds).map(([key, label]) => { const keys = places.filter((p) => p.kind === key).map((p) => p.key); return <Group key={key} label={label} keys={keys} on={kind === key} color={groupOf({ ...map, by: "kind" }, { kind: key }).color} onPick={() => { toggleAll(keys); setKind(key); }} />; })}
              <Group label={["All of Qatar", "قطر كلها"]} keys={placesIn()} color="#5B1230" onPick={() => toggleAll(placesIn())} />
            </div>
          </section>
        )}

        <div className="min-w-0 lg:col-start-1 lg:col-span-7 lg:row-start-1 lg:row-span-2 lg:sticky lg:top-24 self-start">
          <div className="mb-2 flex items-center gap-2">
            <select aria-label={t(["Part of the map", "جزء الخريطة"])} value={views.find((v) => same(box, v[2]))?.[0] || ""} onChange={(e) => setBox(views.find((v) => v[0] === e.target.value)[2])} className="min-w-0 flex-1 sm:flex-none sm:w-56 min-h-[44px] px-3 bg-white border border-gray-300 rounded-md text-ink text-base font-medium focus:outline-none focus:border-maroon focus:ring-2 focus:ring-maroon/20">
              {!views.some((v) => same(box, v[2])) && <option value="">{t(["Zoomed in", "مكبّرة"])}</option>}
              {views.map(([key, label]) => <option key={key} value={key}>{t(label)}</option>)}
            </select>
            {!guest && (
              <div role="group" aria-label={t(["Correct the map", "تصحيح الخريطة"])} className="ms-auto flex gap-2">
                <button type="button" disabled={!steps} onClick={undo} className={smallButton()}><FaUndo size={14} className="hidden sm:block" aria-hidden="true" /> {t(["Undo", "تراجع"])}</button>
                <button type="button" aria-pressed={tool === "erase"} onClick={() => { setTool(tool === "erase" ? "colour" : "erase"); setTray(false); setItem(null); setChosen(null); }} className={smallButton(tool === "erase")}><FaEraser size={15} className="hidden sm:block" aria-hidden="true" /> {t(["Eraser", "ممحاة"])}</button>
                <button type="button" disabled={!count && !map.own.length && !map.items.length} onClick={clear} className={smallButton()}><FaTrashAlt size={14} className="hidden sm:block" aria-hidden="true" /> {t(["Clear", "مسح"])}</button>
              </div>
            )}
          </div>
          {tool === "erase" && <p className="mb-2 flex items-center justify-between gap-3 text-ink">{t(["Tap or rub over anything to take it off.", "اضغط أو مرّر على أي شيء لإزالته."])} <button type="button" onClick={() => setTool("colour")} className={`${primaryButton} shrink-0`}>{t(["Done", "تم"])}</button></p>}
          {adding && (
            <div className="mb-3 p-3 rounded-md bg-limestone flex flex-wrap items-center gap-3">
              <p className="text-ink">{t(["Tap the map where your place is.", "اضغط على موقع مكانك في الخريطة."])}</p>
              <button type="button" onClick={here} className={plainButton}><FaLocationArrow size={13} aria-hidden="true" /> {t(["Use where I am now", "استخدم موقعي الآن"])}</button>
            </div>
          )}
          {note && <p role="status" className="mb-2 text-maroon font-medium">{note}</p>}
          <div className="relative">
          <svg ref={svg} viewBox={box.join(" ")} onPointerDown={down} onPointerMove={drag} onPointerUp={up} onPointerCancel={up} role="group" aria-label={t(["Map of Qatar", "خريطة قطر"])} style={{ touchAction: box === ALL && !item && tool !== "erase" ? "pan-y" : "none" }} className={`block w-full h-[58vh] sm:h-[min(62vh,44rem)] rounded-lg bg-[#D5E4EA] select-none ${adding || tool === "erase" ? "cursor-crosshair" : box === ALL ? "" : "cursor-grab active:cursor-grabbing"}`}>
            <path d={land} fill="#F3EBDC" />
            {places.map((p) => {
              const on = map.places[p.key], fill = on ? colorOf(map, p.key) : "#F3EBDC";
              return (
                <path key={p.key} d={regions[p.key][1]} fill={fill} stroke={on ? fill : "#E4D8C2"} strokeWidth={dot * 0.05} style={{ transition: "fill .25s" }} data-key={p.key} className={box === ALL && tool === "colour" ? "cursor-pointer hover:opacity-80" : ""}>
                  <title>{t(p.name)}</title>
                </path>
              );
            })}
            <PhotoFills pins={all.filter((p) => p.photo?.fill)} shapes={Object.fromEntries(Object.entries(regions).map(([k, r]) => [k, r[1]]))} />
            <g pointerEvents="none" fill="none" strokeLinejoin="round">
              {places.filter((p) => map.places[p.key]).map((p) => <path key={p.key} d={regions[p.key][1]} stroke="#fff" strokeOpacity=".7" strokeWidth={dot * 0.09} />)}
              {areas.map(([key, , d]) => <path key={key} d={d} stroke="#B9A98C" strokeWidth={dot * 0.12} />)}
              {chosen && regions[chosen] && <path d={regions[chosen][1]} stroke="#1F1D24" strokeWidth={dot * 0.3} />}
            </g>
            {all.filter((p) => p.own !== undefined).map((p) => (
              <g key={p.id} data-own={p.own} className="cursor-pointer" transform={`translate(${p.at[0]} ${p.at[1]}) scale(${dot * 1.3})`}>
                <path d={PIN} fill={groupOf(map, p).color} stroke="#fff" strokeWidth=".25" />
                <title>{t(p.name)}</title>
              </g>
            ))}
            <PhotoPins r={px * 20} pins={all.filter((p) => p.photo && !p.photo.fill).map((p) => ({ ...p, at: p.own === undefined ? p.at : [p.at[0], p.at[1] - dot * 3.7 - px * 22], color: groupOf(map, p).color }))} />
            <g pointerEvents="none" textAnchor="middle" fontSize={13 * px} fontWeight="600" fill="#1F1D24" stroke="#fff" strokeWidth={3 * px} strokeLinejoin="round" paintOrder="stroke">{names.map((p) => <text key={p.key} x={p.at[0]} y={p.at[1]}>{t(p.name)}</text>)}</g>
            <ItemsLayer items={map.items} chosen={item} px={px} />
            {now && (() => { const [x, y] = now.at, label = t(now.name), wide = Math.min(vw * 0.9, label.length * dot * 1.35 + dot * 2), left = Math.max(vx + dot, Math.min(vx + vw - wide - dot, x - wide / 2)), up = y - vy > dot * 7 ? y - dot * (isOwn ? 6.6 : 4.4) : y + dot * 1.8; return (
              <g pointerEvents="none"><rect x={left} y={up} width={wide} height={dot * 3} rx={dot * 0.6} fill="#1F1D24" /><text x={left + wide / 2} y={up + dot * 2.05} textAnchor="middle" fontSize={dot * 1.75} fill="#fff" textLength={label.length * dot * 1.35 + dot * 2 > vw * 0.9 ? wide - dot : undefined} lengthAdjust="spacingAndGlyphs">{label}</text></g>); })()}
          </svg>
            <div role="group" aria-label={t(["Zoom", "التكبير"])} className="absolute top-3 end-3 flex flex-col rounded-md overflow-hidden bg-white shadow-md divide-y divide-gray-200">
              <button type="button" onClick={() => setBox(zoomed(box, 1 / 1.6))} disabled={vw < 27} aria-label={t(["Zoom in", "تكبير"])} className={zoomButton}><FaPlus size={16} aria-hidden="true" /></button>
              <button type="button" onClick={() => setBox(zoomed(box, 1.6))} disabled={box === ALL} aria-label={t(["Zoom out", "تصغير"])} className={zoomButton}><FaMinus size={16} aria-hidden="true" /></button>
              <button type="button" onClick={() => setBox(ALL)} disabled={box === ALL} aria-label={t(["Whole map", "الخريطة كاملة"])} className={zoomButton}><FaExpand size={15} aria-hidden="true" /></button>
            </div>
          </div>
          {!guest && active && <ItemPanel item={active} set={(part) => setOne(active.id, part, `${active.id}${Object.keys(part)}`)} remove={() => drop(active.id)} done={() => setItem(null)} />}
          {now && (
            <div className="mt-3 p-4 rounded-md border-2 border-ink">
              <div className="flex items-start justify-between gap-3">
                <div><h3 className="text-xl font-bold text-ink">{t(now.name)}</h3>{!isOwn && <p className="text-gray-600">{t(kinds[now.kind])}, {t(areas.find((a) => a[0] === regions[chosen][0])[1])}</p>}</div>
                <button type="button" onClick={() => setChosen(null)} aria-label={t(["Close", "إغلاق"])} className="w-11 h-11 -mt-2 -me-2 grid place-items-center text-gray-600 hover:text-maroon"><FaTimes aria-hidden="true" /></button>
              </div>
              {!guest && isOwn && <div className="mt-2"><TextField label={["Name of the place", "اسم المكان"]} value={mine.own[ownAt]?.name || ""} maxLength={40} onChange={(name) => setOwn(ownAt, { name })} /></div>}
              {!guest && (isOwn || map.places[chosen]) && <PlaceLook map={map} place={now} onMark={(mark) => setLook(now, { mark })} own={isOwn} onColor={(c) => setLook(now, { paint: c }, `${chosen} colour`)} onPhoto={(file) => addTrip(now, file)} onFill={() => setLook(now, { photo: { ...now.photo, fill: !now.photo.fill } })} onDrop={() => setLook(now, { photo: null })} />}
              {guest && now.photo && <img src={now.photo.image} alt="" className="mt-3 w-full max-h-60 rounded-md object-cover" />}
              <div className="mt-4 flex flex-wrap gap-2">
                {!guest && !isOwn && <button type="button" onClick={() => (map.places[chosen] ? change((m) => { const next = { ...m.places }, paint = { ...m.paint }, photos = { ...m.photos }; delete next[chosen]; delete paint[chosen]; delete photos[chosen]; return { ...m, places: next, paint, photos }; }) : toggle(chosen))} className={map.places[chosen] ? plainButton : primaryButton}>{map.places[chosen] ? t(["Take it off", "إزالة"]) : t(["Choose it", "اختره"])}</button>}
                {!guest && isOwn && <button type="button" onClick={() => { setChosen(null); setOwn(ownAt); }} className={plainButton}>{t(["Remove", "إزالة"])}</button>}
                <a href={google(now)} target="_blank" rel="noopener noreferrer" className={plainButton}><FaMapMarkerAlt size={14} aria-hidden="true" /> {t(["How to get there", "كيف أصل"])}</a>
              </div>
            </div>
          )}

          <p aria-live="polite" className="mt-3 text-lg font-semibold text-ink">{count === places.length ? t(["All of Qatar is full of colour", "امتلأت قطر كلها بالألوان"]) : t([`${count} of ${places.length} places chosen`, `اخترت ${count} من ${places.length} مكاناً`])}</p>
          {legend.length > 0 && <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-gray-800">{legend.map((g) => <li key={g.key} className="inline-flex items-center gap-1.5"><span aria-hidden="true" className="w-4 h-4 rounded-sm" style={{ background: g.color }} /> {t(g.label)} <span className="text-gray-600">{g.count}</span></li>)}</ul>}
          <p className="mt-2 text-xs text-gray-600">{t(["Map © OpenStreetMap contributors, simplified for fun, not for legal use. Borders are approximate.", "الخريطة © مساهمو OpenStreetMap، مبسطة وليست للاستخدام الرسمي. الحدود تقريبية."])}</p>
        </div>

        {!guest && (
          <div className="min-w-0 lg:col-start-8 lg:col-span-5 space-y-6">
            <section aria-labelledby="make-yours">
              <h3 id="make-yours" className="text-xl font-bold text-ink">{t(["2. Make it yours", "2. أضف لمستك"])}</h3>
              <div role="group" aria-labelledby="make-yours" className="mt-3 grid grid-cols-4 gap-2">
                <FileButton onFile={addPhoto} className={`${toolButton()} cursor-pointer`}><FaImage size={18} aria-hidden="true" /> {t(["Photo", "صورة"])}</FileButton>
                <button type="button" onClick={() => put({ type: "text", text: t(["My text", "نصي"]), size: vw * 0.055, color: textColors[1], box: false })} className={toolButton()}><FaFont size={16} aria-hidden="true" /> {t(["Text", "نص"])}</button>
                <button type="button" aria-expanded={tray} onClick={() => setTray(!tray)} className={toolButton(tray)}><FaRegSmile size={18} aria-hidden="true" /> {t(["Sticker", "ملصق"])}</button>
                <button type="button" aria-pressed={adding} onClick={() => { setTool(adding ? "colour" : "pin"); setTray(false); setItem(null); setChosen(null); if (!adding) showMap(); }} className={toolButton(adding)}><FaMapMarkerAlt size={17} aria-hidden="true" /> {t(["My place", "مكاني"])}</button>
              </div>
          {tray && <ul aria-label={t(["Stickers", "الملصقات"])} className="mt-3 p-2 grid grid-cols-8 sm:grid-cols-11 rounded-md border border-gray-300">{stickers.map((s) => <li key={s}><button type="button" onClick={() => put({ type: "sticker", text: s, size: vw * 0.1 })} className="w-full h-11 text-2xl rounded hover:bg-limestone">{s}</button></li>)}</ul>}
              <p className="mt-2 text-sm text-gray-600">{t(["It lands on the map. Drag it where you want.", "يظهر على الخريطة، ثم اسحبه حيث تريد."])}</p>
            </section>
            {all.length > 0 && (
              <section aria-labelledby="each-place">
                <h3 id="each-place" className="text-xl font-bold text-ink">{t([`3. Your places (${all.length}): colour and photo`, `3. أماكنك (${all.length}): اللون والصورة`])}</h3>
                <p className="mt-1 text-gray-700">{t(["Tap the colour to change it, or the camera to add your trip photo.", "اضغط على اللون لتغييره، أو على الكاميرا لإضافة صورة رحلتك."])}</p>
                <PlaceList map={map} places={all} onMark={(p, mark) => setLook(p, { mark })} colorFor={(p) => groupOf(map, p).color} onOpen={(p) => { setChosen(p.id); setItem(null); if (box !== ALL || unitOf(box) > 0.75) setBox(zoomed(ALL, 0.3, p.at)); showMap(); }} onColor={(p, c) => setLook(p, { paint: c }, `${p.id} colour`)} onPhoto={addTrip} />
              </section>
            )}
            <section aria-labelledby="send-it">
              <h3 id="send-it" className="text-xl font-bold text-ink">{t(all.length ? ["4. Save or share", "4. احفظ أو شارك"] : ["3. Save or share", "3. احفظ أو شارك"])}</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" disabled={!picture} onClick={() => download(picture.blob, `my-qatar-map-${size}.png`)} className={primaryButton}><FaDownload size={14} aria-hidden="true" /> {t(["Save the picture", "احفظ الصورة"])}</button>
                {picture && <ShareButton blob={picture.blob} name="my-qatar-map.png" />}
                <a href="#share-map" className={plainButton}>{t(["Name, size and link", "الاسم والمقاس والرابط"])}</a>
              </div>
            </section>
            <details className="group border-y border-gray-200">
              <summary className="min-h-[56px] flex items-center justify-between gap-3 cursor-pointer list-none text-lg font-bold text-ink">{t(["More choices: area or one place", "خيارات أخرى: المنطقة أو مكان واحد"])} <FaChevronDown size={13} aria-hidden="true" className="shrink-0 transition-transform group-open:rotate-180" /></summary>
              <div className="pb-6 space-y-7">
              <section aria-labelledby="by-area">
                <h3 id="by-area" className="text-xl font-bold text-ink">{t(["By area", "حسب المنطقة"])}</h3>
                <div className="mt-3 grid grid-cols-2 xl:grid-cols-3 gap-2">
                  {areas.map(([key, name]) => <Group key={key} label={name} keys={placesIn(key)} color={map.by === "town" ? shade(key) : "#5C5764"} onPick={() => toggleAll(placesIn(key))} />)}
                </div>
              </section>
              <section aria-labelledby="one-place">
                <h3 id="one-place" className="text-xl font-bold text-ink">{t(["Find one place", "ابحث عن مكان واحد"])}</h3>
                <div className="mt-3 grid sm:grid-cols-2 gap-3">
                  <TextField label={["Find a place", "ابحث عن مكان"]} value={find} onChange={setFind} placeholder={t(["Souq Waqif, Al Wakrah…", "سوق واقف، الوكرة…"])} />
                  <label className="block text-sm font-medium text-gray-700">{t(["Show", "عرض"])}
                    <select value={kind} onChange={(e) => setKind(e.target.value)} className="mt-1.5 w-full min-h-[44px] px-3 bg-white border border-gray-300 rounded-md text-ink text-base font-normal focus:outline-none focus:border-maroon focus:ring-2 focus:ring-maroon/20"><option value="">{t([`All ${places.length} places`, `كل الأماكن (${places.length})`])}</option>{Object.entries(kinds).map(([k, label]) => <option key={k} value={k}>{t(label)}</option>)}</select>
                  </label>
                </div>
                <ul tabIndex={0} aria-label={t(["Places", "الأماكن"])} className="mt-3 max-h-72 overflow-y-auto divide-y divide-gray-200 border-y border-gray-200">
                  {list.map((p) => { const on = !!map.places[p.key], c = on ? colorOf(map, p.key) : groupOf({ ...map, by: map.by === "plan" ? "kind" : map.by }, { kind: p.kind, town: regions[p.key][0] }).color; return (
                    <li key={p.key}><button type="button" role="checkbox" aria-checked={on} onClick={() => { toggle(p.key); setChosen(p.key); }} className="w-full min-h-[48px] flex items-center gap-3 text-start hover:text-maroon">
                      <span aria-hidden="true" className="w-6 h-6 shrink-0 rounded border-2 grid place-items-center text-white" style={{ borderColor: c, background: on ? c : "transparent" }}>{on && <FaCheck size={11} />}</span>
                      <span className="flex-1 font-medium text-ink">{t(p.name)}</span><span className="text-sm text-gray-600">{t(kinds[p.kind])}</span>
                    </button></li>); })}
                  {!list.length && <li className="py-5 text-gray-600">{t(["Not in the list. Press “My place” to add it.", "غير موجود في القائمة. اضغط «مكاني» لإضافته."])}</li>}
                </ul>
              </section>
              {map.by !== "plan" && legend.some((g) => !g.paint) && (
                <section aria-labelledby="by-colour">
                  <h3 id="by-colour" className="text-xl font-bold text-ink">{t(["Change the colours", "غيّر الألوان"])}</h3>
                  <ul className="mt-3 flex flex-wrap gap-3">{legend.filter((g) => !g.paint).map((g) => <li key={g.key}><label className="inline-flex items-center gap-2 text-sm font-medium text-gray-800"><input type="color" value={g.color} onChange={(e) => change((m) => ({ ...m, colors: { ...m.colors, [g.key]: e.target.value } }))} className="w-11 h-11 rounded cursor-pointer" /> {t(g.label)}</label></li>)}</ul>
                </section>
              )}
              </div>
            </details>
          </div>
        )}
      </div>

      <section className="mt-10 pt-8 border-t border-gray-200 grid lg:grid-cols-12 gap-6 lg:gap-10" aria-labelledby="share-map">
        <div className="lg:col-span-7 space-y-5">
          <h3 id="share-map" className="scroll-mt-24 text-2xl font-bold text-ink">{t(["Share your map", "شارك خريطتك"])}</h3>
          {!guest && <div className="grid sm:grid-cols-2 gap-4"><TextField label={["Title on the picture", "العنوان على الصورة"]} value={map.title} maxLength={60} onChange={(title) => change({ title })} placeholder={t(["My Qatar Map", "خريطتي لقطر"])} /><TextField label={["Your name", "اسمك"]} value={map.name} maxLength={40} onChange={(name) => change({ name })} /></div>}
          <div role="group" aria-label={t(["Picture size", "مقاس الصورة"])} className="grid sm:grid-cols-2 gap-2">
            {Object.entries(sizes).map(([key, [label]]) => <button key={key} type="button" aria-pressed={size === key} onClick={() => setSize(key)} className={`min-h-[48px] px-3 py-2 rounded-md border text-start text-sm font-medium ${size === key ? "border-maroon bg-maroon text-white" : "border-gray-300 text-ink hover:border-maroon"}`}>{t(label)}</button>)}
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={!picture} onClick={() => download(picture.blob, `my-qatar-map-${size}.png`)} className={primaryButton}><FaDownload size={14} aria-hidden="true" /> {t(["Save the picture", "احفظ الصورة"])}</button>
            {picture && <ShareButton blob={picture.blob} name="my-qatar-map.png" />}
          </div>
          <div>
            <p className="mb-2 font-semibold text-ink">{t(["Or send a link that opens your live map", "أو أرسل رابطاً يفتح خريطتك"])}</p>
            <ShareLinks url={link} text={words} />
            <p className="mt-3 text-sm text-gray-600">{t(["The link holds your places and name, so share it only with people who may see them. Your photos are only in the picture, not in the link. Nothing is stored on our side.", "يحتوي الرابط على أماكنك واسمك، فشاركه فقط مع من تريد. صورك تظهر في الصورة فقط وليس في الرابط. لا نحفظ شيئاً لدينا."])}</p>
          </div>
        </div>
        <div className="lg:col-span-5">{picture && <img src={picture.url} alt={t(["Your map as a picture", "خريطتك كصورة"])} className="max-h-[34rem] mx-auto rounded-md shadow-lg" />}</div>
      </section>
    </div>
  );
};

export default QatarMap;
