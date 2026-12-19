import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { FaDownload, FaImage, FaMinus, FaPlus } from "react-icons/fa";
import { buildModel, disposeModel } from "./models";
import { download, plainButton, toBlob } from "./ui";
import { t } from "../i18n";

const views = [
  ["corner", ["Corner", "زاوية"], [0.65, 0.42, 1]],
  ["front", ["Front", "أمام"], [0, 0.02, 1]],
  ["side", ["Side", "جانب"], [1, 0.12, 0.02]],
  ["back", ["Back", "خلف"], [-0.5, 0.3, -1]],
  ["top", ["Top", "أعلى"], [0, 1, 0.01]],
];
// A ceiling is seen from below, and an L-shaped kitchen from its open side.
const firstView = (name, style) => {
  if (name === "ceiling") return [0.4, -0.5, 1];
  return name === "kitchen" && style === "corner" ? [-0.65, 0.42, 1] : views[0][2];
};
const backdrop = "#ECE8E1";

/** A measured line with its length written on it. */
const ruler = (from, to, text, scale) => {
  const g = new THREE.Group();
  const ink = new THREE.LineBasicMaterial({ color: "#8A1538", depthTest: false, transparent: true });
  g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...from), new THREE.Vector3(...to)]), ink));
  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = [300, 80];
  const c = canvas.getContext("2d");
  c.fillStyle = "#8A1538";
  c.beginPath();
  c.roundRect(0, 0, 300, 80, 16);
  c.fill();
  c.fillStyle = "#FFFFFF";
  c.font = '600 46px "Readex Pro", sans-serif';
  c.textAlign = "center";
  c.direction = document.documentElement.dir || "ltr";
  c.textBaseline = "middle";
  c.fillText(text, 150, 43);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const label = new THREE.Sprite(new THREE.SpriteMaterial({ map, depthTest: false, toneMapped: false }));
  label.position.set(...from.map((v, i) => (v + to[i]) / 2));
  label.scale.set(0.3 * scale, 0.08 * scale, 1);
  g.add(label);
  g.traverse((o) => { o.renderOrder = 10; });
  return g;
};

/** The renderer, camera and lights. Lives outside React and draws only when something changes. */
const createStage = (host) => {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  const canvas = renderer.domElement;
  canvas.className = "block w-full h-full";
  // The wheel scrolls the page; zoom with the buttons, a pinch or Ctrl and the wheel.
  canvas.addEventListener("wheel", (e) => { if (!e.ctrlKey) e.stopImmediatePropagation(); }, { capture: true });
  host.append(canvas);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  scene.environment = pmrem.fromScene(room, 0.04).texture;
  scene.environmentIntensity = 0.75;
  room.dispose();
  pmrem.dispose();
  const sun = new THREE.DirectionalLight("#FFFFFF", 1.7);
  sun.position.set(1.6, 3, 2.4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.006;
  sun.shadow.radius = 4;
  Object.assign(sun.shadow.camera, { left: -1.5, right: 1.5, top: 1.5, bottom: -1.5, near: 0.5, far: 8 });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.ShadowMaterial({ opacity: 0.2 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(sun, sun.target, ground);

  const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 40);
  const controls = new OrbitControls(camera, canvas);
  controls.minDistance = 0.8;
  controls.maxDistance = 9;
  const draw = () => renderer.render(scene, camera);
  controls.addEventListener("change", draw);

  let model = null;
  let holder = null;
  let rulers = null;
  const clear = () => {
    if (!holder) return;
    scene.remove(holder);
    disposeModel(holder);
  };

  const stage = {
    draw,
    look([x, y, z]) {
      const far = 1.06 / Math.sin(THREE.MathUtils.degToRad(15)) / Math.min(camera.aspect, 1);
      controls.target.set(0, holder?.userData.middle || 0, 0);
      camera.position.set(x, y, z).normalize().multiplyScalar(far).add(controls.target);
      controls.update();
      draw();
    },
    zoom(by) {
      const offset = camera.position.clone().sub(controls.target);
      offset.setLength(THREE.MathUtils.clamp(offset.length() * by, controls.minDistance, controls.maxDistance));
      camera.position.copy(controls.target).add(offset);
      controls.update();
      draw();
    },
    show(layer) {
      clear();
      model = buildModel(layer);
      const box = new THREE.Box3().setFromObject(model.group);
      const middle = box.getCenter(new THREE.Vector3());
      const radius = box.getSize(new THREE.Vector3()).length() / 2;
      holder = new THREE.Group();
      holder.add(model.group);
      holder.scale.setScalar(1 / radius);
      holder.position.set(-middle.x / radius, 0, -middle.z / radius);
      holder.userData.middle = middle.y / radius;
      ground.position.y = box.min.y / radius - 0.002;
      // A ceiling is seen, and lit, from below.
      const ceiling = layer.name === "ceiling";
      ground.visible = sun.castShadow = !ceiling;
      sun.target.position.set(0, middle.y / radius, 0);
      sun.position.set(1.6, middle.y / radius + (ceiling ? -2.6 : 2.6), 2.4);

      const { size: [w, h], depth } = layer;
      const flat = layer.name === "floor" || layer.name === "ceiling";
      const y = layer.name === "ceiling" ? box.max.y : 0;
      const front = flat ? h / 2 : layer.name === "wall" ? 2 : box.max.z;
      const side = Math.min(front, (depth || 0) / 2);
      const cm = t(["cm", "سم"]);
      rulers = new THREE.Group();
      const off = radius * 0.05;
      rulers.add(ruler([-w / 2, y - off, front + off], [w / 2, y - off, front + off], `${w} ${cm}`, radius));
      if (flat) rulers.add(ruler([w / 2 + off, y - off, -h / 2], [w / 2 + off, y - off, h / 2], `${h} ${cm}`, radius));
      else {
        rulers.add(ruler([w / 2 + off, 0, side], [w / 2 + off, h, side], `${h} ${cm}`, radius));
        if (depth >= 20) rulers.add(ruler([w / 2 + off, -off, -depth / 2], [w / 2 + off, -off, depth / 2], `${depth} ${cm}`, radius));
      }
      holder.add(rulers);
      scene.add(holder);
      return Boolean(model.open);
    },
    open(amount) { model?.open?.(amount); draw(); },
    rulers(on) { if (rulers) rulers.visible = on; draw(); },
    resize() {
      const { clientWidth: w, clientHeight: h } = host;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      draw();
    },
    /** A picture of the current view; `cut` leaves out the background and the space round it. */
    picture(cut) {
      const [seen, shade] = [rulers.visible, ground.visible];
      if (cut) rulers.visible = ground.visible = false;
      draw();
      const copy = document.createElement("canvas");
      [copy.width, copy.height] = [canvas.width, canvas.height];
      const c = copy.getContext("2d", { willReadFrequently: true });
      if (!cut) {
        c.fillStyle = backdrop;
        c.fillRect(0, 0, copy.width, copy.height);
      }
      c.drawImage(canvas, 0, 0);
      [rulers.visible, ground.visible] = [seen, shade];
      draw();
      if (!cut) return copy;
      const { data } = c.getImageData(0, 0, copy.width, copy.height);
      let [l, r, top, b] = [copy.width, 0, copy.height, 0];
      for (let y = 0; y < copy.height; y++)
        for (let x = 0; x < copy.width; x++)
          if (data[(y * copy.width + x) * 4 + 3] > 8) [l, r, top, b] = [Math.min(l, x), Math.max(r, x), Math.min(top, y), Math.max(b, y)];
      if (r <= l || b <= top) return null;
      const out = document.createElement("canvas");
      [out.width, out.height] = [r - l + 1, b - top + 1];
      out.getContext("2d").drawImage(copy, -l, -top);
      return out;
    },
    dispose() {
      clear();
      controls.dispose();
      scene.environment.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
  return stage;
};

/** The chosen product as a 3D model to turn round. `onPlace` gets the view as a cut-out picture. */
const Viewer3D = ({ layer, fontsReady, onPlace }) => {
  const host = useRef(null);
  const stage = useRef(null);
  const shown = useRef(null);
  const [failed, setFailed] = useState(false);
  const [opens, setOpens] = useState(false);
  const [amount, setAmount] = useState(0);
  const [sizes, setSizes] = useState(true);
  const settings = useRef({});
  settings.current = { amount, sizes };

  useEffect(() => {
    try {
      stage.current = createStage(host.current);
    } catch {
      setFailed(true); // no WebGL on this device
      return undefined;
    }
    const watcher = new ResizeObserver(() => stage.current.resize());
    watcher.observe(host.current);
    return () => {
      watcher.disconnect();
      stage.current.dispose();
      stage.current = shown.current = null;
    };
  }, []);

  // Moving the product on the photo does not change the model.
  const { id, name, style, color, color2, size, depth, text, art, open, fronts, handle } = layer;
  useEffect(() => {
    const s = stage.current;
    if (!s) return;
    setOpens(s.show({ name, style, color, color2, size, depth, text, art, open, fronts, handle }));
    s.open(settings.current.amount);
    s.rulers(settings.current.sizes);
    const kind = `${id} ${name} ${style}`;
    if (shown.current !== kind) {
      shown.current = kind;
      s.resize();
      s.look(firstView(name, style));
    }
  }, [id, name, style, color, color2, size, depth, text, art, open, fronts, handle, fontsReady]);

  useEffect(() => stage.current?.open(amount), [amount]);
  useEffect(() => stage.current?.rulers(sizes), [sizes]);

  if (failed)
    return (
      <p role="alert" className="bg-white border border-gray-200 rounded p-6 text-gray-700">
        {t(["This device or browser cannot show 3D. The photo view works as usual.", "لا يدعم هذا الجهاز أو المتصفح العرض ثلاثي الأبعاد. معاينة الصورة تعمل كالمعتاد."])}
      </p>
    );

  return (
    <div>
      <div
        ref={host}
        dir="ltr"
        role="img"
        aria-label={t(["3D model. Drag to turn it.", "نموذج ثلاثي الأبعاد. اسحب لتدويره."])}
        className="w-full aspect-[4/5] sm:aspect-[3/2] max-h-[72vh] rounded-sm overflow-hidden cursor-grab active:cursor-grabbing"
        style={{ backgroundColor: backdrop }}
      />
      <div className="mt-4 flex flex-wrap gap-2">
        {views.map(([key, label, at]) => (
          <button key={key} type="button" onClick={() => stage.current.look(at)} className={`${plainButton} !px-3 text-sm`}>{t(label)}</button>
        ))}
        <button type="button" aria-label={t(["Zoom in", "تكبير"])} onClick={() => stage.current.zoom(0.82)} className={`${plainButton} !px-3.5`}><FaPlus size={12} aria-hidden="true" /></button>
        <button type="button" aria-label={t(["Zoom out", "تصغير"])} onClick={() => stage.current.zoom(1.22)} className={`${plainButton} !px-3.5`}><FaMinus size={12} aria-hidden="true" /></button>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
        {opens && (
          <label className="flex items-center gap-3 text-sm font-medium text-gray-700">
            {t(["Open it", "افتحه"])}
            <input type="range" min="0" max="1" step="0.02" value={amount} onChange={(e) => setAmount(Number(e.target.value))} className="w-40 accent-[#8A1538]" />
          </label>
        )}
        <label className="flex items-center gap-2 min-h-[44px] text-sm font-medium text-gray-700">
          <input type="checkbox" checked={sizes} onChange={(e) => setSizes(e.target.checked)} className="w-5 h-5 accent-[#8A1538]" />
          {t(["Show sizes", "إظهار المقاسات"])}
        </label>
      </div>
      <div className="mt-3 flex flex-wrap gap-3">
        <button type="button" onClick={() => { const picture = stage.current.picture(true); if (picture) onPlace(picture); }} className={plainButton}>
          <FaImage size={15} aria-hidden="true" /> {t(["Place this view on the photo", "ضع هذا المنظر على الصورة"])}
        </button>
        <button type="button" onClick={async () => download(await toBlob(stage.current.picture(false)), `ehan-tech-${name}-${style}-3d.png`)} className={plainButton}>
          <FaDownload size={14} aria-hidden="true" /> {t(["Save the 3D picture", "حفظ الصورة ثلاثية الأبعاد"])}
        </button>
      </div>
      <p className="mt-4 text-sm text-gray-600">{t(["Drag to turn the model. Pinch or use the buttons to zoom.", "اسحب لتدوير النموذج، واستخدم إصبعين أو الأزرار للتكبير."])}</p>
    </div>
  );
};

export default Viewer3D;
