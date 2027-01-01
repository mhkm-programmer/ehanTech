import { Suspense, lazy, useCallback, useEffect, useReducer, useRef, useState } from "react";
import { FaArrowDown, FaArrowUp, FaCamera, FaClone, FaCut, FaDoorClosed, FaDoorOpen, FaDownload, FaExchangeAlt, FaExpand, FaFolderOpen, FaMagic, FaMinus, FaPencilAlt, FaPlus, FaRedo, FaSave, FaSyncAlt, FaThLarge, FaTrash, FaUndo, FaVideo } from "react-icons/fa";
import { canOpen, isOpen, openOrClose, products } from "./products";
import {
  alignQuad, angleOf, centre, cutoutLayer, editText, imageLayer, layerName, moveCorner, moveQuad, newId, onNewPhoto, paintDesign, photoLayer, productLayer,
  rotateQuad, scaleQuad, shapeLayer, stretchQuad, styleDefaults, textLayer, touches, refitQuad,
} from "./layers";
import { fullSize, resizeQuad, startQuad } from "./render";
import { correctedPhoto, cropQuad, imageCanvas, pencilSketch } from "./picture";
import { fitToPhoto } from "./fitPhoto";
import { DRAG, roomLayers } from "./rooms";
import { describe, designedItem, nameOf, specsOf } from "./describe";
import QuotationButton from "./QuotationButton";
import SendOrder from "./SendOrder";
import DesignConnect from "./DesignConnect";
import { orderNumber } from "./orderPhotos";
import { openDesign, packDesign } from "./designFile";
import { PictureButton } from "./controls";
import DesignStrip from "./DesignStrip";
import PartsBar from "./PartsBar";
import PartsOverlay from "./PartsOverlay";
import QuickBar from "./QuickBar";
import { gridArea, startGrid } from "./grid";
import { useGridEdit } from "./useGridEdit";
import { useDesigns } from "./useDesigns";
import { smallPicture } from "./designStore";
import { Tick } from "./controls";
import { AddPanel, EditPanel, LayersPanel, ScenePanel } from "./DesignerPanels";
import { indoor, sceneCanvas, useScene } from "./scenes";
import { FileButton, download, photoError, photoToCanvas, plainButton, primaryButton, toBlob } from "./ui";
import { format } from "./calculators";
import { t } from "../i18n";

const Viewer3D = lazy(() => import("./Viewer3D"));
const Preview = lazy(() => import("./Preview"));
const VideoDialog = lazy(() => import("./VideoDialog"));

const cornerNames = [["top left", "أعلى اليسار"], ["top right", "أعلى اليمين"], ["bottom right", "أسفل اليمين"], ["bottom left", "أسفل اليسار"]];
const sideNames = [["top", "العلوي"], ["right", "الأيمن"], ["bottom", "السفلي"], ["left", "الأيسر"]];
const arrows = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
const tabs = [["edit", ["Edit", "تعديل"]], ["add", ["Add", "إضافة"]], ["layers", ["Layers", "الطبقات"]], ["scene", ["Background", "الخلفية"]]];
const views = [["photo", ["On the photo", "على الصورة"]], ["3d", ["3D view", "عرض ثلاثي الأبعاد"]], ["room", ["Whole room in 3D", "الغرفة كاملة"]]];
const cutModes = [["outline", ["Draw round it", "ارسم حوله"]], ["add", ["Brush", "فرشاة"]], ["erase", ["Erase", "ممحاة"]]];

const baseOf = (doc) => correctedPhoto(doc.photo || sceneCanvas(doc.scene), doc.look);
/** The products of a design as one short name. */
const layerNames = (layers) => {
  const main = layers.filter((l) => l.type === "product" || l.model), some = main.length ? main : layers;
  const names = some.slice(0, 2).map((l) => (l.type === "product" ? products[l.name].label : layerName(l)));
  return [0, 1].map((i) => names.map((name) => name[i]).join([", ", "، "][i]) + (some.length > 2 ? ` +${some.length - 2}` : ""));
};
const emptyLike = ({ width, height }) => {
  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = [width, height];
  const c = canvas.getContext("2d");
  c.fillStyle = "#F3F1EC";
  c.fillRect(0, 0, width, height);
  return canvas;
};

/** Undo and redo. Edits in a row with the same `key` (one drag, one word) count as one. */
const historyReducer = (state, action) => {
  const { past, now, future } = state;
  if (action.type === "undo") return past.length ? { past: past.slice(0, -1), now: past.at(-1), future: [now, ...future] } : state;
  if (action.type === "open") return { past: [], now: action.now, future: [] };
  if (action.type === "redo") return future.length ? { past: [...past, now], now: future[0], future: future.slice(1) } : state;
  const next = action.edit(now);
  if (next === now) return state;
  if (action.key && action.key === state.key) return { ...state, now: next };
  return { past: [...past.slice(-49), now], now: next, future: [], key: action.key };
};

/**
 * A picture editor for products: several products, texts, pictures and pieces of
 * the photo as layers that can be moved in front of or behind each other.
 * `product` and `style` are what it starts with.
 */

const ProductDesigner = ({ product: given, style }) => {
  const wanted = given || "curtain";
  const product = Object.hasOwn(products, wanted) ? wanted : "curtain";
  const [history, dispatch] = useReducer(historyReducer, null, () => {
    const { scene } = products[product];
    return { past: [], now: { scene, photo: null, layers: [productLayer(product, style, sceneCanvas(scene))] }, future: [] };
  });
  const doc = history.now;
  const fresh = useRef(doc); // the design as it began: until something changes there is nothing to keep
  const [number] = useState(orderNumber);
  const { layers } = doc;
  useScene(doc.scene);
  const base = baseOf(doc);
  const aspect = base.width / base.height;

  const [selectedId, setSelectedId] = useState(() => layers[0]?.id || null);
  const [tab, setTab] = useState("edit");
  const [view, setView] = useState("photo");
  const [moving, setMoving] = useState(false);
  const [cut, setCut] = useState(null); // { mode, layer } while cutting a piece out of the photo
  const [stroke, setStroke] = useState(null);
  const [problem, setProblem] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [preview, setPreview] = useState(null); // { before, after, items } while it is open
  const [fontsReady, setFontsReady] = useState(false);
  const [placing, setPlacing] = useState(false); // dragging moves the logo on the product, not the product
  const [video, setVideo] = useState(null); // what the 3D video shows, while its window is open
  const [dropping, setDropping] = useState(false);
  const [beside, setBeside] = useState(false); // another product stands beside the last one instead of taking its place

  const [parts, setParts] = useState(false); // working on the columns and rows of the chosen product
  const [pickedPart, setPickedPart] = useState(null);
  const [together, setTogether] = useState(false); // all designs go in one message

  const canvasRef = useRef(null);
  const boxRef = useRef(null);
  const cache = useRef(new Map());
  const drag = useRef(null);
  const drags = useRef(0);

  const selected = layers.find((l) => l.id === selectedId);
  // The 3D view shows the chosen product, or the front one.
  const model = selected?.type === "product" ? selected : layers.filter((l) => l.type === "product").at(-1);
  const inside = layers.filter((l) => l.type === "product" && !l.hidden && ["ceiling", ...indoor].includes(products[l.name].scene));
  const inWhole = view === "room" && inside.length > 1;
  const in3D = inWhole || (view === "3d" && model);
  const { sketch } = doc;

  // Text uses the site font once it has loaded.
  useEffect(() => {
    let live = true;
    document.fonts?.ready.then(() => live && setFontsReady(true));
    return () => { live = false; };
  }, []);

  useEffect(() => {
    if (in3D) return;
    paintDesign(canvasRef.current.getContext("2d"), base, layers, cache.current, { draft: moving, fontsReady, cutting: Boolean(cut) });
    if (sketch && !moving && !cut) pencilSketch(canvasRef.current);
  }, [base, layers, moving, fontsReady, cut, in3D, sketch]);

  /* Columns and rows, on the picture itself */
  const divided = selected?.type === "product" && products[selected.name].grid ? selected : null;
  const grid = divided && (divided.grid || startGrid(divided.name, divided.style, ...divided.size));
  const partEdit = useGridEdit(grid, (next, key) => change({ grid: next }, key), pickedPart, setPickedPart);
  const inParts = parts && divided && !divided.locked && !divided.hidden && !cut && !in3D;
  useEffect(() => { setPickedPart(null); }, [selectedId, divided?.name, divided?.style]);

  /* Changing the design */
  const edit = useCallback((change, key) => dispatch({ edit: change, key }), []);
  const editLayer = (id, change, key) =>
    edit((d) => ({ ...d, layers: d.layers.map((l) => (l.id === id ? { ...l, ...(typeof change === "function" ? change(l, baseOf(d)) : change) } : l)) }), key && `${id} ${key}`);
  const change = (values, key) => editLayer(selectedId, values, key);
  const add = (layer, scene) => {
    edit((d) => ({ ...d, scene: scene || d.scene, layers: [...d.layers, layer] }));
    setSelectedId(layer.id);
    setTab("edit");
    setView("photo");
  };
  // With no photo yet, the sample picture follows the only product.
  const sceneFor = (name, others) => (doc.photo || others ? null : products[name].scene);
  /** Moves a new item so its middle is at the point it was dropped on. */
  const dropAt = (layer, point) => {
    if (!point || products[layer.name]?.kind === "surface") return layer;
    const [x, y] = centre(layer.quad);
    return { ...layer, quad: moveQuad(layer.quad, point[0] - x, point[1] - y) };
  };
  const ownPhoto = doc.photo && !doc.plain;
  const show = (now, chosen) => { dispatch({ type: "open", now }); setSelectedId(chosen ?? now.layers.at(-1)?.id ?? null); setCut(null); setParts(false); setView("photo"); setProblem(null); };
  const designs = useDesigns({
    shelf: "products", value: doc, changed: doc !== fresh.current, resume: given ? undefined : (list, last) => list.find((d) => d.id === last),
    show: () => ({ title: layers.length ? layerNames(layers) : ["Empty design", "تصميم فارغ"], picture: smallPicture(finished()) }),
    onOpen: (kept) => { fresh.current = null; show(kept); },
    // Numbers of layers begin again on each visit, so kept ones get new ones.
    read: (kept) => Array.isArray(kept?.layers) && { ...kept, layers: kept.layers.filter((l) => l.type !== "product" || products[l.name]).map((l) => ({ ...l, id: newId() })) },
  });
  /** Another design on the screen. The one before is kept in the row of designs. */
  const begin = (next, chosen) => { designs.begin(); fresh.current = next; show(next, chosen); };
  const newDesign = () => {
    const { scene } = products[product];
    begin({ scene, photo: null, layers: [productLayer(product, style, sceneCanvas(scene))] });
    setBeside(false);
    setTab("add");
  };
  const addProduct = (name, point, values) => {
    const scene = sceneFor(name, layers.length);
    let layer = { ...productLayer(name, values?.style, scene ? sceneCanvas(scene) : base), ...values };
    if (ownPhoto) [layer] = fitToPhoto([layer], base);
    add(dropAt(layer, point), scene);
  };
  /** Another product takes the place of the chosen one, or of the only one there is. */
  const chooseProduct = (name, values) => {
    const all = layers.filter((l) => l.type === "product");
    const old = beside === true ? null : selected?.type === "product" ? selected : beside === "one" && all.length > 1 ? null : all[0];
    if (!old) { addProduct(name, null, values); return; }
    // Another design begins without the words, logos and products of the one before. Undo brings them back.
    const rest = beside === "one" ? layers.filter((l) => l !== old) : [];
    const scene = sceneFor(name, beside === "one" ? all.length - 1 : 0);
    const picture = scene ? sceneCanvas(scene) : base;
    let layer = { ...productLayer(name, values?.style, picture), ...values };
    if (ownPhoto) [layer] = fitToPhoto([layer], base);
    // Among other things it stands where the last one stood.
    if (!scene && products[name].kind !== "surface" && products[old.name].kind !== "surface") layer = { ...layer, quad: moveQuad(layer.quad, centre(old.quad)[0] - centre(layer.quad)[0], 0) };
    if (beside === false) { begin({ ...doc, scene: scene || doc.scene, layers: [layer] }, layer.id); return; }
    edit((d) => {
      const others = scene ? onNewPhoto(rest, base, picture) : rest;
      const next = [...others];
      next.splice(beside === "one" ? layers.indexOf(old) : 0, 0, layer);
      return { ...d, scene: scene || d.scene, layers: next };
    });
    setSelectedId(layer.id);
    setCut(null);
    if (view === "room") setView("photo");
  };
  const addRoom = (key) => {
    const room = sceneCanvas("room");
    const items = (ownPhoto ? fitToPhoto(roomLayers(key, base), base) : roomLayers(key, room)).map((l) => ({ ...l, ofRoom: true }));
    // What the customer added stays in front; only the furniture of an earlier ready room goes.
    const mine = beside === true && history.past.length ? layers.filter((l) => !l.ofRoom) : [];
    const next = { ...doc, ...(ownPhoto ? {} : { scene: "room", photo: null, plain: false, original: undefined, look: undefined }), layers: [...items, ...(ownPhoto ? mine : onNewPhoto(mine, base, room))] };
    if (beside === false) { begin(next); setSelectedId(null); return; }
    edit(() => next);
    setSelectedId(null);
    setCut(null);
  };
  /** A product of the 3D library, as a picture that can still be turned and coloured. */
  const addModel = async (parts, name) => {
    try {
      const { modelPicture } = await import("./modelPicture");
      const layer = { ...imageLayer(modelPicture(parts), base, 0.5), title: t(name || ["3D product", "منتج ثلاثي الأبعاد"]), model: { parts, turn: 30, high: 14 } };
      if (!beside) { begin({ ...doc, layers: [layer] }, layer.id); return; }
      const old = beside === "one" && (selected?.type === "product" || selected?.model) ? selected : null;
      if (!old) { add(layer); return; }
      const [a, b] = [centre(old.quad), centre(layer.quad)];
      layer.quad = moveQuad(layer.quad, a[0] - b[0], a[1] - b[1]);
      edit((d) => ({ ...d, layers: d.layers.map((l) => (l.id === old.id ? layer : l)) }));
      setSelectedId(layer.id);
      setView("photo");
    } catch {
      setProblem(["This device or browser cannot show 3D.", "لا يدعم هذا الجهاز أو المتصفح العرض ثلاثي الأبعاد."]);
    }
  };
  /** Draws a 3D product again after it was turned or given other colours. */
  const redrawModel = async (values, key) => {
    const { modelPicture } = await import("./modelPicture");
    const model = { ...selected.model, ...values };
    const image = modelPicture(model.parts, model);
    editLayer(selected.id, (l) => ({ model, image, crop: undefined, quad: refitQuad(cropQuad(l.quad, l.crop), l.image, image) }), key);
  };
  const addText = (point) => add(dropAt(textLayer(t(["Your text", "النص هنا"]), base), point));
  const addShape = (kind, point) => add(dropAt(shapeLayer(kind, base), point));
  const removeLayer = (id) => {
    edit((d) => ({ ...d, layers: d.layers.filter((l) => l.id !== id) }));
    setSelectedId(null);
  };
  const duplicate = () => {
    const copy = { ...selected, id: newId(), locked: false };
    if (copy.quad) copy.quad = moveQuad(copy.quad, 0.04, 0.04);
    edit((d) => ({ ...d, layers: d.layers.flatMap((l) => (l.id === selected.id ? [l, copy] : [l])) }));
    setSelectedId(copy.id);
  };
  /** Moves a layer by `steps` towards the front (or the back, when negative). */
  const reorder = (id, steps, key) =>
    edit((d) => {
      const from = d.layers.findIndex((l) => l.id === id);
      const to = Math.min(Math.max(from + steps, 0), d.layers.length - 1);
      if (to === from) return d;
      const next = d.layers.filter((l) => l.id !== id);
      next.splice(to, 0, d.layers[from]);
      return { ...d, layers: next };
    }, key);
  /** Makes the background photo a picture of its own, one place up, with a plain background behind. */
  const liftPhoto = () => {
    const layer = photoLayer(base);
    edit((d) => {
      // Pieces cut from the photo become pictures too, as the photo behind them goes.
      const others = d.layers.map((l) => (l.type === "cutout" ? { ...l, strokes: undefined, type: "image", image: cache.current.get(l.id)?.picture?.canvas || base, free: false, quad: layer.quad } : l));
      return { ...d, photo: emptyLike(base), plain: true, original: base, look: undefined, layers: [...others.slice(0, 1), layer, ...others.slice(1)] };
    });
    setSelectedId(layer.id);
  };
  /** Puts a picture behind everything. The customer's photo that was there comes on top instead. */
  const pictureToBackground = () => {
    const picture = correctedPhoto(imageCanvas(selected), selected.look);
    edit((d) => {
      const next = { ...d, photo: picture, plain: false, original: undefined, look: undefined };
      const before = d.photo && !d.plain ? [imageLayer(correctedPhoto(d.photo, d.look), picture)] : [];
      return { ...next, layers: [...before, ...onNewPhoto(d.layers.filter((l) => l.id !== selected.id), baseOf(d), picture)] };
    });
    setSelectedId(null);
  };

  const inPicture = (quad) =>
    quad.every(([x, y]) => x > -0.2 && x < 1.2 && y > -0.2 && y < 1.2) && Math.abs(quad[1][0] - quad[0][0]) > 0.02 && Math.abs(quad[3][1] - quad[0][1]) > 0.02;
  /** A new style or size. A standing product grows or shrinks on the photo too. */
  const resize = (values, key) =>
    editLayer(selectedId, (l, photo) => {
      const p = products[l.name];
      const next = { ...l, ...values };
      if (values.style) {
        const [was, will] = [styleDefaults(l.name, l.style), styleDefaults(l.name, values.style)];
        if (was.size !== will.size) next.size = will.size;
        if (was.depth !== will.depth) next.depth = will.depth;
        if (was.color !== will.color && !values.color) next.color = will.color;
      }
      const [was, will] = [fullSize(l), fullSize(next)];
      if ((was[0] !== will[0] || was[1] !== will[1]) && p.kind !== "surface") {
        const quad = resizeQuad(l.quad, will[0] / was[0], will[1] / was[1]);
        next.quad = inPicture(quad) && !(values.style && p.styleAt) ? quad : startQuad(p, ...will, photo.width, photo.height, next.style);
      }
      return next;
    }, key);

  /** Puts the products on the floor or wall of the photo, at the right size and in its light. */
  const fitAll = () => edit((d) => ({ ...d, layers: fitToPhoto(d.layers, baseOf(d)) }));

  const setBackground = (photo, scene) => {
    edit((d) => {
      const next = { ...d, photo, plain: false, original: undefined, look: undefined, scene: scene || d.scene };
      const moved = onNewPhoto(d.layers, baseOf(d), baseOf(next));
      return { ...next, layers: photo ? fitToPhoto(moved, photo) : moved };
    });
    setCut(null);
  };
  /** The first photo becomes the background. Each one after it is added as a layer on top. */
  const openPhoto = async (files) => {
    let first = !ownPhoto;
    let below = base;
    let count = layers.filter((l) => l.type === "image").length;
    const beside = (n) => [0.5 + ((n % 5) - 2) * 0.05, 0.45 + ((n % 5) - 2) * 0.04];
    try {
      for (const file of files) {
        const photo = await photoToCanvas(file, 1200);
        if (first) { setBackground(photo); below = photo; } else add(dropAt(imageLayer(photo, below), beside(count += 1)));
        first = false;
      }
      setView("photo");
      setProblem(null);
    } catch {
      setProblem(photoError);
    }
  };
  const saveDesign = () => download(new Blob([packDesign(doc)], { type: "application/json" }), "ehan-tech-design.json");
  const reopen = (file) =>
    openDesign(file, sceneCanvas).then((next) => { begin(next); fresh.current = null; },
      () => setProblem(["This is not a saved design. Choose the .json file you saved from this page.", "هذا الملف ليس تصميماً محفوظاً. اختر ملف ‎.json الذي حفظته من هذه الصفحة."]));

  /* Dragging on the picture */
  const pointOf = (e) => {
    const box = boxRef.current.getBoundingClientRect();
    return [(e.clientX - box.left) / box.width, (e.clientY - box.top) / box.height];
  };
  const topmost = (point) => layers.findLast((l) => touches(l, point, cache.current, base));

  const apply = (from, handle, index, dx, dy, point, snap) => {
    if (handle === "move") return { quad: moveQuad(from.quad, dx, dy, snap) };
    if (handle === "corner") return { quad: from.free ? moveCorner(from.quad, index, dx, dy) : scaleQuad(from.quad, index, dx, dy, aspect) };
    if (handle === "rotate") {
      const [cx, cy] = centre(from.quad);
      const now = angleOf(from.quad, aspect);
      let turn = Math.atan2(point[1] - cy, (point[0] - cx) * aspect) + Math.PI / 2 - now;
      const straight = Math.round((now + turn) / (Math.PI / 2)) * (Math.PI / 2);
      if (Math.abs(now + turn - straight) < 0.06) turn = straight - now;
      return { quad: rotateQuad(from.quad, turn, aspect) };
    }
    const [quad, ratio] = stretchQuad(from.quad, index, dx, dy, aspect);
    if (from.type !== "product") return { quad };
    // Stretching a product changes its real size, so doors and panels are added rather than widened.
    const i = index % 2 ? 0 : 1;
    // With copies beside it, only the copies' own share of the length changes.
    const [copies, whole] = [(i ? from.up : from.across) || 1, fullSize(from)[i]];
    const long = (whole * ratio - (whole - from.size[i] * copies)) / copies;
    const size = [...from.size];
    size[i] = Math.min(Math.max(from.size[i] >= 50 ? Math.round(long) : Math.round(long * 10) / 10, 0.5), 5000);
    return { quad, size };
  };

  const startDrag = (e, layer, handle, index, pick) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drags.current += 1;
    drag.current = { layer, handle, index, pick, again: layer && layer === selected, start: pointOf(e), key: `drag ${drags.current}` };
  };
  /** Moves the text or logo on a product by shares of the product's size. */
  const placeLogo = (from, dx, dy) => {
    const [a, b, , d] = from.quad;
    const [wide, high] = [(b[0] - a[0]) / (from.across || 1), (d[1] - a[1]) / (from.up || 1)];
    const [x, y, k] = from.place || [0, 0, 1];
    const near = (n) => Math.min(Math.max(n, -0.6), 0.6);
    return { place: [near(x + (dx / wide) * (from.flip ? -1 : 1)), near(y + dy / high), k] };
  };
  const onDrag = (e) => {
    const d = drag.current;
    if (!d || !d.layer || d.layer.locked || !d.layer.quad) return;
    const point = pointOf(e);
    const [dx, dy] = [point[0] - d.start[0], point[1] - d.start[1]];
    if (!d.moved && Math.hypot(dx * aspect, dy) < 0.006) return;
    d.moved = true;
    if (d.handle === "logo") {
      editLayer(d.layer.id, placeLogo(d.layer, dx, dy), d.key);
      return;
    }
    setMoving(d.handle);
    editLayer(d.layer.id, apply(d.layer, d.handle, d.index, dx, dy, point, true), d.key);
  };
  const endDrag = () => {
    const d = drag.current;
    if (d && !d.moved && d.pick !== undefined) {
      setSelectedId(d.pick);
      if (d.pick) setTab((now) => (now === "layers" ? now : "edit"));
      // A tap on the product that is chosen already goes inside it.
      if (d.again && d.pick === d.layer.id && products[d.layer.name]?.grid && !d.layer.locked) setParts(true);
    }
    drag.current = null;
    setMoving(false);
  };
  const handleProps = (handle, index) => ({
    onPointerDown: (e) => { e.stopPropagation(); startDrag(e, selected, handle, index); },
    onPointerMove: (e) => { e.stopPropagation(); onDrag(e); },
    onPointerUp: (e) => { e.stopPropagation(); endDrag(); },
    onPointerCancel: endDrag,
    onKeyDown: (e) => {
      if (!arrows[e.key]) return;
      e.preventDefault();
      e.stopPropagation();
      const [dx, dy] = arrows[e.key].map((n) => n * 0.01);
      if (handle === "rotate") change({ quad: rotateQuad(selected.quad, (dx + dy) * 3, aspect) }, "turn");
      else change(apply(selected, handle, index, dx, dy), "keys");
    },
  });

  /* Cutting a piece out of the photo, to stand in front of a product */
  const startCut = (layer = null) => {
    setCut({ mode: "outline", layer });
    setView("photo");
  };
  const finishStroke = () => {
    if (!stroke) return;
    if (cut.mode !== "outline" || stroke.length > 2) {
      const line = { mode: cut.mode, size: 0.035, points: stroke };
      if (cut.layer && layers.some((l) => l.id === cut.layer)) editLayer(cut.layer, (l) => ({ strokes: [...l.strokes, line] }));
      else if (cut.mode !== "erase") {
        const piece = { ...cutoutLayer(), strokes: [line] };
        edit((d) => ({ ...d, layers: [...d.layers, piece] }));
        setSelectedId(piece.id);
        setCut({ ...cut, layer: piece.id });
      }
    }
    setStroke(null);
  };

  const onPointerDown = (e) => {
    if (e.button) return;
    const point = pointOf(e);
    if (cut) {
      e.currentTarget.setPointerCapture(e.pointerId);
      setStroke([point]);
      return;
    }
    const top = topmost(point);
    if (parts) setParts(false); // beside the parts: back to moving things
    // Drag what is already chosen, even where something covers it; a plain click picks the front item.
    const chosen = selected && touches(selected, point, cache.current, base) ? selected : top;
    if (placing && chosen === selected && products[selected?.name]?.art) {
      startDrag(e, selected, "logo", 0);
      return;
    }
    if (chosen && chosen !== selected) setSelectedId(chosen.id);
    startDrag(e, chosen, "move", 0, top?.id || null);
  };
  const onPointerMove = (e) => {
    if (cut) {
      if (stroke) setStroke((s) => [...s, pointOf(e)]);
    } else onDrag(e);
  };
  const onPointerUp = () => (cut ? finishStroke() : endDrag());
  /** An item from the Add tab, or a picture file from the computer, dropped on the design. */
  const onDrop = (e) => {
    e.preventDefault();
    setDropping(false);
    const point = pointOf(e);
    const [kind, name] = e.dataTransfer.getData(DRAG).split(" ");
    if (kind === "product" && products[name]) addProduct(name, point);
    else if (kind === "text") addText(point);
    else if (kind === "shape") addShape(name, point);
    else if (e.dataTransfer.files[0]) photoToCanvas(e.dataTransfer.files[0], 900).then((image) => { add(dropAt(imageLayer(image, base), point)); setProblem(null); }, () => setProblem(photoError));
  };

  const onKeyDown = (e) => {
    const key = e.key.toLowerCase();
    const command = e.ctrlKey || e.metaKey;
    const stop = () => e.preventDefault();
    if (command && key === "z") { stop(); dispatch({ type: e.shiftKey ? "redo" : "undo" }); }
    else if (command && key === "y") { stop(); dispatch({ type: "redo" }); }
    else if (key === "escape") { if (cut) setCut(null); else if (parts) setParts(false); else setSelectedId(null); }
    else if (!selected || cut) return;
    else if (command && key === "d") { stop(); duplicate(); }
    else if (key === "delete" || key === "backspace") { stop(); removeLayer(selected.id); }
    else if (key === "]") reorder(selected.id, 1);
    else if (key === "[") reorder(selected.id, -1);
    else if (arrows[e.key] && selected.quad && !selected.locked) {
      stop();
      change({ quad: moveQuad(selected.quad, ...arrows[e.key].map((n) => n * (e.shiftKey ? 0.04 : 0.008))) }, "keys");
    }
  };

  /* What the customer sends */
  const pictureOf = (one) => {
    if (one === doc) return finished();
    const under = baseOf(one), canvas = Object.assign(document.createElement("canvas"), { width: under.width, height: under.height });
    paintDesign(canvas.getContext("2d"), under, one.layers, new Map(), { fontsReady });
    if (one.sketch) pencilSketch(canvas);
    return canvas;
  };
  const finished = () => {
    const canvas = document.createElement("canvas");
    [canvas.width, canvas.height] = [base.width, base.height];
    paintDesign(canvas.getContext("2d"), base, layers, cache.current, { fontsReady });
    if (sketch) pencilSketch(canvas);
    return canvas;
  };
  const save = async () => download(await toBlob(finished()), "ehan-tech-design.png");
  const items = layers.filter((l) => l.type === "product" && (!l.hidden || l === model));
  const wordsOf = (one) => [...(one === doc ? items : one.layers.filter((l) => l.type === "product" && !l.hidden)).map(describe), ...one.layers.filter((l) => l.model && !l.hidden).map((l) => l.title)];
  const sent = () => { const all = together ? designs.all().map((d) => d.value) : []; return all.length > 1 ? all : [doc]; };
  const pictures = () => sent().map((one, i, all) => ({ canvas: pictureOf(one), name: `${number}-design${all.length > 1 ? `-${i + 1}` : ""}` }));
  const message = (links) => [
    t(["Hello Ehan Tech, I designed this on your website:", "مرحباً إيهان تيك، صممت هذا في موقعكم:"]),
    ...sent().flatMap((one, i, all) => [...(all.length > 1 ? [`*${t([`Design ${i + 1}`, `التصميم ${i + 1}`])}*`] : []), ...wordsOf(one)]),
    links ? `${t(["Picture of the design:", "صورة التصميم:"])}\n${links.join("\n")}` : t(["The picture of the design follows this message.", "صورة التصميم تتبع هذه الرسالة."]),
    t(["Please send me a quote.", "أرجو إرسال عرض سعر."]),
  ].join("\n\n");
  const area = selected?.type === "product" ? (selected.size[0] * selected.size[1] * selected.qty * (selected.across || 1) * (selected.up || 1)) / 10000 : 0;

  /* Handles, as fractions of the picture */
  const spot = ([x, y]) => ({ left: `${Math.min(Math.max(x, 0.015), 0.985) * 100}%`, top: `${Math.min(Math.max(y, 0.02), 0.98) * 100}%` });
  const showHandles = selected?.quad && !selected.locked && !selected.hidden && !cut && !inParts;
  const quad = selected?.quad;
  const sideSpot = (i) => [(quad[i][0] + quad[(i + 1) % 4][0]) / 2, (quad[i][1] + quad[(i + 1) % 4][1]) / 2];
  // The turn handle sits above the item, or below it, or inside when neither has room.
  const rotateSpot = () => {
    const [cx, cy] = centre(quad);
    const gap = 36 / (boxRef.current?.clientHeight || 500);
    const spots = [0, 2].map((side) => {
      const [x, y] = sideSpot(side);
      const long = Math.hypot((x - cx) * aspect, y - cy) || 1;
      return [x + ((x - cx) / long) * gap, y + ((y - cy) / long) * gap];
    });
    return spots.find((at) => at.every((n) => n > 0.04 && n < 0.96)) || [cx, cy];
  };
  const stretchable = showHandles && !selected.free && selected.type !== "text";
  const handleClass = "absolute w-9 h-9 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center rounded-full touch-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-maroon";
  const middle = moving === "move" && quad ? centre(quad) : [];
  const svgPoints = (points) => points.map(([x, y]) => `${x * 100},${y * 100}`).join(" ");
  const small = `${plainButton} !px-3 text-sm whitespace-nowrap`;
  const zoomButton = "w-11 h-[42px] inline-flex items-center justify-center text-gray-600 hover:text-maroon disabled:opacity-30 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-maroon";
  const chosenClass = "!border-maroon !text-maroon";
  const showing = inWhole ? "room" : in3D ? "3d" : "photo";
  const makeVideo = () =>
    setVideo(inWhole
      ? { subject: { room: layers }, title: t(["Your room", "غرفتك"]), detail: t([`${inside.length} items in this design`, `${inside.length} عناصر في هذا التصميم`]) }
      : { subject: model, title: nameOf(model), detail: specsOf(model)[0][1] });

  return (
    <>
    <DesignStrip designs={designs.list} active={designs.active} fresh={{ title: layers.length ? layerNames(layers) : ["Empty design", "تصميم فارغ"] }} onOpen={designs.open} onNew={newDesign} onRemove={(id) => designs.remove(id, () => { const { scene } = products[product]; const next = { scene, photo: null, layers: [productLayer(product, style, sceneCanvas(scene))] }; fresh.current = next; show(next); })} />
    <div className="flex flex-col lg:grid lg:grid-cols-12 border border-gray-200 rounded overflow-clip bg-white">
      <div className="contents lg:block lg:col-span-8 bg-limestone lg:p-6 min-w-0">
        <div className="flex lg:flex-wrap gap-2 p-3 lg:p-0 lg:mb-3 relative overflow-x-auto no-scrollbar [&>*]:shrink-0">
          <div role="group" aria-label={t(["View", "العرض"])} className="inline-flex rounded-md border border-gray-300 bg-white overflow-hidden">
            {views.map(([key, label]) => (
              <button key={key} type="button" aria-pressed={key === showing} disabled={(key === "3d" && !model) || (key === "room" && inside.length < 2)} onClick={() => { setView(key); setCut(null); }} className={`min-h-[44px] px-4 font-semibold disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-maroon ${key === showing ? "bg-maroon text-white" : "text-ink hover:text-maroon"}`}>
                {t(label)}
              </button>
            ))}
          </div>
          <button type="button" disabled={!model} onClick={makeVideo} className={primaryButton}>
            <FaVideo size={15} aria-hidden="true" /> {t(["3D video", "فيديو ثلاثي الأبعاد"])}
          </button>
          <button type="button" onClick={() => setPreview({ before: doc.original || base, after: finished(), items })} className={plainButton}>
            <FaExpand size={14} aria-hidden="true" /> {t(["Preview", "معاينة"])}
          </button>
          <FileButton multiple onFile={openPhoto} className={plainButton}>
            <FaCamera size={15} aria-hidden="true" /> {ownPhoto ? t(["Add another photo", "أضف صورة أخرى"]) : t(["Upload your photo", "ارفع صورتك"])}
          </FileButton>
          <PictureButton onPicture={(image) => add(imageLayer(image, base))}>{t(["Add a logo or picture", "أضف شعاراً أو صورة"])}</PictureButton>
          <button type="button" aria-label={t(["Undo", "تراجع"])} title={t(["Undo", "تراجع"])} disabled={!history.past.length} onClick={() => dispatch({ type: "undo" })} className={plainButton}><FaUndo size={14} aria-hidden="true" /></button>
          <button type="button" aria-label={t(["Redo", "إعادة"])} title={t(["Redo", "إعادة"])} disabled={!history.future.length} onClick={() => dispatch({ type: "redo" })} className={plainButton}><FaRedo size={14} aria-hidden="true" /></button>
          {!in3D && (
            <div role="group" aria-label={t(["Zoom", "التكبير"])} className="inline-flex items-center rounded-md border border-gray-300 bg-white">
              <button type="button" aria-label={t(["Zoom out", "تصغير"])} disabled={zoom <= 1} onClick={() => setZoom(zoom - 0.5)} className={zoomButton}><FaMinus size={11} aria-hidden="true" /></button>
              <output aria-live="polite" className="w-12 text-center text-sm font-medium text-ink"><bdi dir="ltr">{zoom * 100}%</bdi></output>
              <button type="button" aria-label={t(["Zoom in", "تكبير"])} disabled={zoom >= 3} onClick={() => setZoom(zoom + 0.5)} className={zoomButton}><FaPlus size={11} aria-hidden="true" /></button>
            </div>
          )}
        </div>
        {problem && <p role="alert" className="px-3 lg:px-0 mb-3 text-red-700">{t(problem)}</p>}

        {in3D ? (
          <div className="stay bg-limestone p-3 lg:p-0"><Suspense fallback={<div className="w-full aspect-[4/5] sm:aspect-[3/2] max-h-[72vh] grid place-items-center text-gray-600">{t(["Loading the 3D view…", "جارٍ تحميل العرض ثلاثي الأبعاد…"])}</div>}>
            <Viewer3D
              key={inWhole ? "room" : "one"}
              layer={inWhole ? inside[0] : model}
              room={inWhole ? layers : undefined}
              fontsReady={fontsReady}
              onPlace={(picture) => {
                // The 3D picture takes the place of the flat one, which stays hidden in the list.
                const [cx, cy] = centre(model.quad);
                const width = Math.min(Math.max(Math.abs(model.quad[1][0] - model.quad[0][0]), 0.3), 0.8);
                const layer = imageLayer(picture, base, width);
                layer.quad = moveQuad(layer.quad, cx - 0.5, cy - 0.45);
                edit((d) => ({ ...d, layers: d.layers.flatMap((l) => (l.id === model.id ? [{ ...l, hidden: true }, layer] : [l])) }));
                setSelectedId(layer.id);
                setView("photo");
              }}
            />
          </Suspense></div>
        ) : (
          <>
            <div className="stay bg-limestone p-3 pt-2 lg:p-0">
            <div className="flex lg:flex-wrap gap-2 mb-2 lg:mb-4 relative overflow-x-auto no-scrollbar pb-1 min-h-[52px] [&>*]:shrink-0">
              {cut ? (
                <>
                  {cutModes.map(([mode, label]) => (
                    <button key={mode} type="button" aria-pressed={cut.mode === mode} disabled={mode === "erase" && !cut.layer} onClick={() => setCut({ ...cut, mode })} className={`${small} ${cut.mode === mode ? chosenClass : ""}`}>{t(label)}</button>
                  ))}
                  <button type="button" onClick={() => setCut(null)} className={`${primaryButton} !px-4 text-sm whitespace-nowrap`}>{t(["Done", "تم"])}</button>
                </>
              ) : (
                <>
                  {divided && <button type="button" aria-pressed={Boolean(inParts)} onClick={() => setParts(!parts)} className={`${small} ${inParts ? "!bg-maroon !border-maroon !text-white" : "!border-maroon !text-maroon"}`}><FaThLarge size={12} aria-hidden="true" /> {t(["Rows and columns", "الصفوف والأعمدة"])}</button>}
                  {selected && (
                    <>
                      <button type="button" disabled={selected === layers.at(-1)} onClick={() => reorder(selected.id, 1)} className={small}><FaArrowUp size={12} aria-hidden="true" /> {t(["Move up", "للأعلى"])}</button>
                      <button type="button" disabled={selected === layers[0]} onClick={() => reorder(selected.id, -1)} className={small}><FaArrowDown size={12} aria-hidden="true" /> {t(["Move down", "للأسفل"])}</button>
                      <button type="button" disabled={selected === layers.at(-1)} onClick={() => reorder(selected.id, layers.length)} className={small}>{t(["To the front", "إلى الأمام"])}</button>
                      <button type="button" disabled={selected === layers[0]} onClick={() => reorder(selected.id, -layers.length)} className={small}>{t(["To the back", "إلى الخلف"])}</button>
                    </>
                  )}
                  {selected?.type === "product" && canOpen(selected) && (
                    <button type="button" onClick={() => change(openOrClose(selected))} className={small}>
                      {isOpen(selected) ? <FaDoorClosed size={14} aria-hidden="true" /> : <FaDoorOpen size={14} aria-hidden="true" />} {isOpen(selected) ? t(["Close", "إغلاق"]) : t(["Open", "فتح"])}
                    </button>
                  )}
                  <button type="button" aria-pressed={Boolean(sketch)} onClick={() => edit((d) => ({ ...d, sketch: !d.sketch }))} className={`${small} ${sketch ? chosenClass : ""}`}><FaPencilAlt size={12} aria-hidden="true" /> {t(["Pencil sketch", "رسم بالقلم"])}</button>
                  {ownPhoto && <button type="button" onClick={fitAll} className={small}><FaMagic size={13} aria-hidden="true" /> {t(["Fit to the photo", "ملاءمة مع الصورة"])}</button>}
                  <button type="button" onClick={() => startCut()} className={small}><FaCut size={13} aria-hidden="true" /> {t(["Cut out from photo", "قص من الصورة"])}</button>
                  {selected && (
                    <>
                      <button type="button" onClick={duplicate} className={small}><FaClone size={13} aria-hidden="true" /> {t(["Copy", "نسخ"])}</button>
                      {selected.quad && <button type="button" onClick={() => change({ flip: !selected.flip })} className={small}><FaExchangeAlt size={13} aria-hidden="true" /> {t(["Flip", "قلب"])}</button>}
                      <button type="button" onClick={() => removeLayer(selected.id)} className={small}><FaTrash size={12} aria-hidden="true" /> {t(["Delete", "حذف"])}</button>
                    </>
                  )}
                </>
              )}
            </div>

            <div className={`${zoom > 1 ? "overflow-auto max-h-[36dvh] lg:max-h-[72vh]" : ""} max-lg:[--tall:36dvh]`}>
              {/* Positions are measured from the left in both languages. */}
              <div
                ref={boxRef}
                dir="ltr"
                role="group"
                tabIndex={0}
                aria-label={t(["Design area. Use the arrow keys to move the chosen item.", "منطقة التصميم. استخدم مفاتيح الأسهم لتحريك العنصر المحدد."])}
                onKeyDown={onKeyDown}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerUp}
                onDragOver={(e) => { e.preventDefault(); e.dataTransfer.dropEffect = "copy"; setDropping(true); }}
                onDragLeave={() => setDropping(false)}
                onDrop={onDrop}
                className={`${dropping ? "ring-4 ring-maroon" : ""} relative mx-auto select-none overflow-hidden rounded-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-maroon ${cut ? "touch-none cursor-crosshair" : ""}`}
                style={{ width: `${zoom * 100}%`, maxWidth: `calc(var(--tall, 72vh) * ${aspect * zoom})` }}
              >
                {!layers.length && (
                  <div dir="auto" className="absolute inset-0 z-10 grid place-items-center p-4 pointer-events-none">
                    <button type="button" onPointerDown={(e) => e.stopPropagation()} onClick={() => setTab("add")} className={`${primaryButton} pointer-events-auto shadow-lg`}>
                      <FaPlus size={13} aria-hidden="true" /> {t(["Add a product", "أضف منتجاً"])}
                    </button>
                  </div>
                )}
                <canvas ref={canvasRef} width={base.width} height={base.height} role="img" aria-label={layers.filter((l) => !l.hidden).map((l) => t(layerName(l))).join(", ")} className="block w-full h-auto" />
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 w-full h-full pointer-events-none">
                  {quad && !cut && !selected.hidden && !inParts && (
                    <polygon points={svgPoints(quad)} fill="transparent" stroke="#8A1538" strokeWidth="2" strokeDasharray={selected.locked ? "5 5" : undefined} vectorEffect="non-scaling-stroke" className={selected.locked ? "" : "pointer-events-auto touch-none cursor-move"} />
                  )}
                  {middle[0] === 0.5 && <line x1="50" x2="50" y1="0" y2="100" stroke="#C8A464" strokeWidth="2" vectorEffect="non-scaling-stroke" />}
                  {middle[1] === 0.5 && <line y1="50" y2="50" x1="0" x2="100" stroke="#C8A464" strokeWidth="2" vectorEffect="non-scaling-stroke" />}
                  {stroke && (
                    <polyline points={svgPoints(stroke)} fill={cut.mode === "outline" ? "rgba(138,21,56,.2)" : "none"} stroke="#8A1538" strokeOpacity={cut.mode === "outline" ? 1 : 0.4} strokeWidth={cut.mode === "outline" ? 2 : 0.035 * (boxRef.current?.clientWidth || 600)} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
                  )}
                </svg>
                {inParts && <PartsOverlay quad={divided.quad} flip={divided.flip} size={divided.size} whole={fullSize(divided)} area={gridArea(divided.name, divided.style, ...divided.size)} edit={partEdit} />}
                {stretchable && [0, 1, 2, 3].map((i) => (
                  <button key={i} type="button" aria-label={t([`Stretch the ${sideNames[i][0]} side`, `تمديد الجانب ${sideNames[i][1]}`])} className={`${handleClass} cursor-pointer`} style={spot(sideSpot(i))} {...handleProps("side", i)}>
                    <span className={`rounded-full bg-white border-2 border-maroon shadow ${i % 2 ? "w-2.5 h-6" : "w-6 h-2.5"}`} />
                  </button>
                ))}
                {showHandles && quad.map((corner, i) => (
                  <button key={i} type="button" aria-label={t([`Move the ${cornerNames[i][0]} corner`, `تحريك الزاوية ${cornerNames[i][1]}`])} className={`${handleClass} ${selected.free ? "cursor-move" : i % 2 ? "cursor-nesw-resize" : "cursor-nwse-resize"}`} style={spot(corner)} {...handleProps("corner", i)}>
                    <span className={`w-4 h-4 bg-white border-[3px] border-maroon shadow ${selected.free ? "rounded-full" : "rounded-sm"}`} />
                  </button>
                ))}
                {showHandles && !selected.free && (
                  <button type="button" aria-label={t(["Turn", "تدوير"])} className={`${handleClass} cursor-grab`} style={spot(rotateSpot())} {...handleProps("rotate")}>
                    <span className="w-7 h-7 rounded-full bg-maroon text-white shadow flex items-center justify-center"><FaSyncAlt size={12} aria-hidden="true" /></span>
                  </button>
                )}
              </div>
            </div>
            </div>
            {selected?.type === "product" && !cut && !selected.locked && (
              <div className="px-3 pt-3 lg:px-0">
                {inParts
                  ? <PartsBar edit={partEdit} kinds={products[divided.name].grid} countAs={divided.name} size={divided.size} colours={products[divided.name].colors} colour={partEdit.first?.color || divided.color} onColour={(color) => partEdit.set({ color }, "part colour")} onDone={() => setParts(false)} />
                  : <QuickBar layer={selected} change={change} resize={resize} />}
              </div>
            )}
            <p className="px-3 lg:px-0 my-3 lg:mb-0 lg:mt-4 text-sm text-gray-600" aria-live="polite">
              {cut
                ? t(["Draw round anything in the photo that should stand in front, such as a sofa or a plant. Then use the brush or eraser to tidy the edge.", "ارسم حول أي شيء في الصورة يجب أن يظهر في الأمام، مثل كنبة أو نبتة، ثم استخدم الفرشاة أو الممحاة لتحسين الحواف."])
                : t(["Tap an item to choose it and drag to move it. Tap it again to change its columns and rows. Squares resize, side bars stretch, the round arrow turns.", "اضغط على عنصر لاختياره واسحبه لتحريكه. اضغط عليه مرة أخرى لتغيير أعمدته وصفوفه. المربعات للحجم، والأشرطة للتمديد، والسهم الدائري للتدوير."])}
              {" "}
              {t(["Your photo stays on your device.", "صورتك تبقى على جهازك."])}
            </p>
          </>
        )}
      </div>

      <div className="lg:col-span-4 flex flex-col min-w-0">
        <div className="grid grid-cols-4 border-b border-gray-200">
          {tabs.map(([key, label]) => (
            <button key={key} type="button" aria-pressed={tab === key} onClick={() => setTab(key)} className={`min-h-[52px] px-1 text-sm font-semibold border-b-2 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-maroon ${tab === key ? "border-maroon text-maroon" : "border-transparent text-gray-700 hover:text-maroon"}`}>
              {t(label)}
            </button>
          ))}
        </div>
        <div className="p-5 sm:p-6 flex flex-col gap-5 lg:max-h-[78vh] lg:overflow-y-auto">
          {tab === "edit" && (
            <EditPanel
              picked={pickedPart}
              onPicked={setPickedPart}
              layer={selected}
              change={change}
              changeText={(values, key) => editLayer(selectedId, (l, photo) => editText(l, values, photo), key)}
              resize={resize}
              onProduct={chooseProduct}
              beside={beside}
              one={layers.filter((l) => l.type === "product" || l.model).length > 1}
              onBeside={setBeside}
              cropTo={(crop) => editLayer(selectedId, (l) => ({ crop, quad: cropQuad(l.quad, l.crop, crop) }), "crop")}
              onAlign={(where) => change({ quad: alignQuad(selected.quad, where) })}
              onModel={redrawModel}
              onBackground={pictureToBackground}
              onCutMore={() => startCut(selectedId)}
              placing={placing}
              onPlacing={(on) => { setPlacing(on); setView("photo"); }}
            />
          )}
          {tab === "add" && (
            <AddPanel
              onProduct={chooseProduct}
              onModel={addModel}
              beside={beside}
              one={layers.filter((l) => l.type === "product" || l.model).length > 1}
              onBeside={setBeside}
              onRoom={addRoom}
              onText={() => addText()}
              onPicture={(image) => add(imageLayer(image, base))}
              onShape={(kind) => addShape(kind)}
            />
          )}
          {tab === "layers" && <LayersPanel layers={layers} selected={selectedId} photo={base} plain={Boolean(doc.plain)} onSelect={setSelectedId} onMove={reorder} onChange={editLayer} onLift={liftPhoto} />}
          {tab === "scene" && <ScenePanel scene={doc.scene} photo={doc.photo} look={doc.look} onScene={(scene) => setBackground(null, scene)} onLook={(look) => edit((d) => ({ ...d, look }), "photo look")} />}
          {tab === "edit" && area >= 0.5 && (
            <p className="text-ink">
              {t(["Area", "المساحة"])}: <strong className="text-maroon"><bdi dir="ltr">{format(area, 2)}</bdi> {t(["m²", "م²"])}</strong>
            </p>
          )}
        </div>
        <div className="mt-auto p-5 sm:p-6 border-t border-gray-200 flex flex-col gap-3">
          <button type="button" onClick={save} className={primaryButton}>
            <FaDownload size={14} aria-hidden="true" /> {t(["Save the picture", "حفظ الصورة"])}
          </button>
          {designs.list.length > 1 && <Tick label={[`Send all my ${designs.list.length} designs together`, `أرسل تصاميمي كلها معاً (${designs.list.length})`]} checked={together} onChange={setTogether} />}
          <SendOrder
            number={number}
            message={message}
            pictures={pictures}
            subject={t([`Quotation request ${number}`, `طلب عرض سعر ${number}`])}
            whatsappLabel={["Ask for a quote", "اطلب عرض سعر"]}
            emailLabel={["Ask by email", "اطلب بالبريد"]}
          />
          {items.length > 0 && <QuotationButton items={() => items.map(designedItem)} />}
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={saveDesign} className={`${small} flex-1`}><FaSave size={14} aria-hidden="true" /> {t(["Save to continue later", "حفظ للمتابعة لاحقاً"])}</button>
            <FileButton accept=".json,application/json" onFile={reopen} className={`${small} flex-1`}><FaFolderOpen size={14} aria-hidden="true" /> {t(["Open a saved design", "فتح تصميم محفوظ"])}</FileButton>
          </div>
          <p className="text-sm text-gray-600">
            {t(["This is an approximate preview; we confirm sizes and colours with you before making anything.", "هذه معاينة تقريبية، ونؤكد المقاسات والألوان معك قبل التنفيذ."])}
          </p>
        </div>
      </div>
      {video && (
        <Suspense fallback={null}>
          <VideoDialog {...video} onClose={() => setVideo(null)} />
        </Suspense>
      )}
      {preview && (
        <Suspense fallback={null}>
          <Preview {...preview} number={number} message={message} onClose={() => setPreview(null)} />
        </Suspense>
      )}
    </div>
    <DesignConnect disabled={!layers.length} name={items.length ? items.slice(0, 3).map((l) => t(layerName(l))).join(t([", ", "، "])) : t(["Your design", "تصميمك"])} number={number} message={message} pictures={pictures} subject={t([`Quotation request ${number}`, `طلب عرض سعر ${number}`])} />
    </>
  );
};

export default ProductDesigner;
