// The 3D scene of ModelMaker.jsx: draws the parts, tells which part and face is under
// the finger, and turns finger movement into centimetres. One unit is one centimetre.

import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { boundsOfAll, lookOf, wholeSize } from "./modelParts";
import { formOf, printOf } from "./modelShapes";
import { surface } from "./modelTextures";

/** Places to show a design in: [key, name, { back, sky, floor: [surface, colour, shine], wall }] */
export const places = [
  ["studio", ["Plain", "سادة"], { back: "#ECE8E1" }],
  ["white", ["White", "أبيض"], { back: "#FFFFFF", bare: true }],
  ["dark", ["Dark", "داكن"], { back: "#232126", floor: ["", "#2B292F", 0.35] }],
  ["room", ["Room", "غرفة"], { back: "#E7E1D6", floor: ["wood", "#C9AE8C", 0.55], wall: "#EFEAE0" }],
  ["tiles", ["Marble hall", "قاعة رخام"], { back: "#E4E2DE", floor: ["marble", "#F0EDE8", 0.2], wall: "#E6E2DA" }],
  ["shop", ["Showroom", "صالة عرض"], { back: "#D9D8D5", floor: ["stone", "#B9B6B0", 0.7], wall: "#5B2A38" }],
  ["garden", ["Garden", "حديقة"], { back: "#DCE9F2", sky: "#8DBCE0", floor: ["grass", "#7BA05B", 1] }],
  ["desert", ["Desert", "صحراء"], { back: "#F3E6CF", sky: "#8FBBD9", floor: ["sand", "#E3C595", 1] }],
];
const FONT = '"Readex Pro", system-ui, sans-serif';
const UP = new THREE.Vector3(0, 1, 0);
const smooth = (t) => t * t * (3 - 2 * t);

/** The material of a look in a colour; the visitor sees the same one in every 3D tool. */
export const makeMaterial = (look, colour) => {
  const [, , , roughness, metalness, opacity, name] = lookOf(look);
  const skin = surface(name);
  const m = new THREE.MeshStandardMaterial({ color: colour, roughness, metalness, opacity, transparent: opacity < 1, depthWrite: opacity === 1, side: opacity < 1 ? THREE.DoubleSide : THREE.FrontSide });
  if (skin) Object.assign(m, { map: skin.map, bumpMap: skin.bump, bumpScale: skin.bumpScale || 1 });
  if (name === "glow") { m.emissive.set(colour); m.emissiveIntensity = 0.9; }
  return m;
};

/** The words and picture on the front of a part. `ready` is called again once a picture has loaded. */
const printing = ({ text, ink, art, fill }, shape, ready) => {
  const canvas = document.createElement("canvas");
  const long = 768;
  [canvas.width, canvas.height] = shape > 1 ? [long, Math.max(16, Math.round(long / shape))] : [Math.max(16, Math.round(long * shape)), long];
  const [w, h] = [canvas.width, canvas.height];
  const c = canvas.getContext("2d");
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  const paint = (image) => {
    c.clearRect(0, 0, w, h);
    const lines = (text || "").trim().split("\n").filter(Boolean);
    const share = image && !fill && lines.length ? 0.62 : 1;
    if (image) {
      const room = fill ? 1 : 0.94;
      const k = Math[fill ? "max" : "min"]((w * room) / image.naturalWidth, (h * share * room) / image.naturalHeight);
      const [iw, ih] = [image.naturalWidth * k, image.naturalHeight * k];
      c.drawImage(image, (w - iw) / 2, (h * share - ih) / 2, iw, ih);
    }
    if (lines.length) {
      const [top, tall] = image && !fill ? [h * share, h * (1 - share)] : [0, h];
      c.font = `700 100px ${FONT}`;
      const wide = Math.max(...lines.map((l) => c.measureText(l).width), 1);
      const px = Math.min((w * 0.86 * 100) / wide, (tall * 0.74) / lines.length / 1.2);
      c.font = `700 ${px}px ${FONT}`;
      c.fillStyle = ink || "#1F1D24";
      c.textAlign = "center";
      c.textBaseline = "middle";
      lines.forEach((l, i) => c.fillText(l, w / 2, top + tall / 2 + (i - (lines.length - 1) / 2) * px * 1.2));
    }
    texture.needsUpdate = true;
  };
  paint(null);
  if (art) {
    const image = new Image();
    image.onload = () => { paint(image); ready(); };
    image.src = art;
  }
  return texture;
};

/** How the parts of a door, drawer or lid move when it is `t` open (0 to 1). */
const swing = (part, leaf, t) => {
  const [w, h, d] = part.size;
  const rad = THREE.MathUtils.degToRad;
  const move = new THREE.Matrix4();
  const about = (x, y, z, turn) => new THREE.Matrix4().makeTranslation(x, y, z).multiply(turn).multiply(new THREE.Matrix4().makeTranslation(-x, -y, -z));
  const m = new THREE.Matrix4();
  if (part.opens === "left") move.copy(about(-w / 2, 0, -d / 2, m.makeRotationY(-rad(105) * t)));
  else if (part.opens === "right") move.copy(about(w / 2, 0, -d / 2, m.makeRotationY(rad(105) * t)));
  else if (part.opens === "up") move.copy(about(0, h, -d / 2, m.makeRotationX(-rad(95) * t)));
  else if (part.opens === "down") move.copy(about(0, 0, -d / 2, m.makeRotationX(rad(88) * t)));
  else if (part.opens === "lid") move.copy(about(0, 0, -d / 2, m.makeRotationX(-rad(100) * t)));
  else if (part.opens === "out") move.makeTranslation(0, 0, Math.max(...leaf.map((p) => p.size[2])) * 0.75 * t);
  else if (part.opens === "slideleft") move.makeTranslation(-w * 0.95 * t, 0, 0);
  else if (part.opens === "slideright") move.makeTranslation(w * 0.95 * t, 0, 0);
  else if (part.opens === "rise") {
    const top = Math.max(...leaf.map((p) => p.at[1] + p.size[1])) - part.at[1];
    move.copy(about(0, top, 0, m.makeScale(1, 1 - 0.93 * t, 1)));
  }
  const home = new THREE.Matrix4().makeRotationY(rad(part.turn)).setPosition(...part.at);
  return home.clone().multiply(move).multiply(home.invert());
};

export const createModelStage = (host, ratio = Math.min(window.devicePixelRatio, 2), clear = false) => {
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, alpha: clear });
  renderer.setPixelRatio(ratio);
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  const canvas = renderer.domElement;
  canvas.className = "block w-full h-full";
  canvas.addEventListener("wheel", (e) => { if (!e.ctrlKey) e.stopImmediatePropagation(); }, { capture: true });
  host.append(canvas);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  scene.environment = pmrem.fromScene(room, 0.04).texture;
  room.dispose();
  pmrem.dispose();
  const lamp = (size) => {
    const l = new THREE.DirectionalLight("#FFFFFF", 0);
    l.castShadow = true;
    l.shadow.mapSize.set(size, size);
    scene.add(l, l.target);
    return l;
  };
  const sun = lamp(2048);
  sun.shadow.radius = 3;
  const sky = lamp(1024); // only for the detailed picture
  sky.visible = false;
  const usual = () => { scene.environmentIntensity = 0.72; sun.color.set("#FFF6EA"); sun.intensity = 1.9; sky.visible = false; };
  usual();

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShadowMaterial({ opacity: 0.2 }));
  const catcher = ground.material;
  const floor = new THREE.MeshStandardMaterial();
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  const FLOOR = 9000;
  ground.scale.set(FLOOR, FLOOR, 1);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ roughness: 0.95 }));
  const skirting = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ color: "#F7F4EE", roughness: 0.6 }));
  wall.receiveShadow = skirting.receiveShadow = true;
  // One square is 50 cm, or 5 cm under small things.
  const grid = new THREE.GridHelper(1000, 20, "#A8A096", "#D2CBC0");
  scene.add(ground, grid, wall, skirting);

  const camera = new THREE.PerspectiveCamera(32, 1, 1, 12000);
  const controls = new OrbitControls(camera, canvas);
  controls.maxPolarAngle = Math.PI / 2 - 0.01;
  let place = places[0];
  let photo = null;
  const draw = () => {
    const far = camera.position.distanceTo(controls.target);
    camera.near = far / 40;
    camera.far = far * 12 + 9000;
    camera.updateProjectionMatrix();
    if (scene.fog) { scene.fog.near = far * 1.5; scene.fog.far = far * 1.5 + 4200; }
    renderer.render(scene, camera);
  };
  controls.addEventListener("change", draw);

  const meshes = new Map();
  const materials = new Map();
  const edgeLine = new THREE.LineBasicMaterial({ color: "#3A3530", transparent: true, opacity: 0.6 });
  const marks = new THREE.Group();
  const markLine = new THREE.LineBasicMaterial({ color: "#8A1538", depthTest: false });
  const cube = new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0));
  const face = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: "#8A1538", transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthTest: false }));
  face.visible = false;
  face.renderOrder = 5;
  marks.renderOrder = 6;
  scene.add(face, marks);
  const ray = new THREE.Raycaster();
  let parts = [];
  let leaves = new Map(); // leaf: { part, all }
  let openings = {}; // leaf: how far it is open now
  let wanted = new Set();
  let running = 0;
  let film = null; // while a film plays: { build, apart, order } (see pose)
  let lines = false;
  let seen = 0; // how big the design was when the view was last fitted to it

  // One part is worked on: the others are pale ("faint") or away ("alone").
  let focus = null; // { ids, mode }
  const pale = new THREE.MeshBasicMaterial({ color: "#8E979F", transparent: true, opacity: 0.09, depthWrite: false });
  const cuts = []; // the plane of a section, shared by every material
  let cutAt = null;
  renderer.localClippingEnabled = true;
  pale.clippingPlanes = edgeLine.clippingPlanes = cuts;
  const dim = () => {
    for (const p of parts) {
      const mesh = meshes.get(p.id);
      const [there, rest] = [!focus || focus.ids.has(p.id), focus?.mode];
      mesh.visible = there || rest !== "alone";
      mesh.material = there || rest === "all" ? materialOf(p.look, p.colour) : pale;
      const clear = mesh.material.transparent || lookOf(p.look)[6] === "glow";
      mesh.castShadow = mesh.receiveShadow = !clear;
      if (mesh.userData.print) mesh.userData.print.visible = there || rest === "all";
    }
  };
  const tape = new THREE.Group(); // a measured distance, or a line that is being drawn
  scene.add(tape);
  let taped = null;
  const clearTape = () => { for (const o of [...tape.children]) { tape.remove(o); o.geometry?.dispose(); if (o.isSprite) { o.material.map.dispose(); o.material.dispose(); } } };
  const materialOf = (look, colour) => {
    const key = `${look} ${colour}`;
    if (!materials.has(key)) { materials.set(key, makeMaterial(look, colour)); materials.get(key).clippingPlanes = cuts; }
    return materials.get(key);
  };
  const clearPrint = (mesh) => {
    const { print } = mesh.userData;
    if (!print) return;
    mesh.remove(print);
    print.geometry.dispose();
    print.material.map.dispose();
    print.material.dispose();
    mesh.userData.print = null;
  };
  const drop = (mesh) => {
    clearPrint(mesh);
    scene.remove(mesh);
    mesh.geometry.dispose();
    mesh.userData.edges?.geometry.dispose();
  };
  const setPlace = (mesh, p) => {
    mesh.matrix.makeRotationY((p.turn * Math.PI) / 180).setPosition(...p.at);
    const leaf = p.leaf && openings[p.leaf] > 0 && leaves.get(p.leaf);
    if (leaf?.part) mesh.matrix.premultiply(swing(leaf.part, leaf.all, smooth(openings[p.leaf])));
    if (film) {
      const { build, apart, order, min, max } = film;
      const lands = Math.min(Math.max(build * 1.25 - order.get(p.id), 0) / 0.25, 1);
      mesh.visible = lands > 0;
      const drop = build < 1 ? (1 - lands) ** 3 * (max[1] - min[1]) * 0.5 : 0;
      // Apart, the parts go up, to the sides and forward: never through the floor or a wall.
      const by = apart ? [(p.at[0] - (min[0] + max[0]) / 2) * 0.45, (p.at[1] + p.size[1] / 2 - min[1]) * 0.4, (p.at[2] - min[2]) * 0.9] : [0, 0, 0];
      mesh.matrix.premultiply(new THREE.Matrix4().makeTranslation(by[0] * apart, by[1] * apart + drop, by[2] * apart));
    }
    mesh.matrixWorldNeedsUpdate = true;
  };
  const setAll = () => { for (const p of parts) if (film || p.leaf) setPlace(meshes.get(p.id), p); };
  const aim = (e) => {
    const box = canvas.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(((e.clientX - box.left) / box.width) * 2 - 1, 1 - ((e.clientY - box.top) / box.height) * 2), camera);
  };
  const boundary = () => (parts.length ? boundsOfAll(parts) : [[-50, 0, -50], [50, 100, 50]]);
  const middleOf = () => { const [min, max] = boundary(); return new THREE.Vector3((min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2); };
  const reachOf = () => { const [w, h, d] = parts.length ? wholeSize(parts) : [100, 100, 100]; return Math.max(Math.hypot(w, h, d) * 0.62, 6); };
  const light = (l, direction) => {
    const [reach, middle] = [reachOf() * 1.35, middleOf()];
    l.position.copy(direction).normalize().multiplyScalar(reach * 3).add(middle);
    l.target.position.copy(middle);
    l.target.updateMatrixWorld();
    Object.assign(l.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: reach * 0.5, far: reach * 7 });
    l.shadow.camera.updateProjectionMatrix();
    l.shadow.normalBias = reach * 0.004;
  };
  const SUN = new THREE.Vector3(-0.85, 1.9, 1.05);

  /** Fits the light, the floor and the wall to the size of the design. */
  const settle = () => {
    const reach = reachOf();
    light(sun, SUN);
    const [min] = boundary();
    const middle = middleOf();
    grid.scale.setScalar(reach < 60 ? 0.1 : 1);
    ground.position.set(middle.x, -reach * 0.0008, middle.z);
    grid.position.y = -reach * 0.0004;
    const tall = Math.max(300, reach * 3);
    wall.scale.set(FLOOR, tall, 1);
    wall.position.set(middle.x, tall / 2, min[2] - Math.max(4, reach * 0.03));
    skirting.scale.set(FLOOR, 9, 1);
    skirting.position.set(middle.x, 4.5, wall.position.z + 0.6);
    const lens = Math.tan(THREE.MathUtils.degToRad(16)) / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    controls.minDistance = reach * 0.4 * lens;
    controls.maxDistance = Math.max(reach * 14, 600) * lens;
  };
  /** The visitor's own picture fills the view without being stretched. */
  const fitPhoto = () => {
    if (!photo) return;
    const [a, b] = [photo.image.width / photo.image.height, camera.aspect];
    photo.repeat.set(Math.min(1, b / a), Math.min(1, a / b));
    photo.offset.set((1 - photo.repeat.x) / 2, (1 - photo.repeat.y) / 2);
  };
  const steps = (now, from, was) => {
    const p = Math.min((now - from) / 650, 1);
    for (const leaf of leaves.keys()) openings[leaf] = (was[leaf] || 0) + ((wanted.has(leaf) ? 1 : 0) - (was[leaf] || 0)) * p;
    setAll();
    draw();
    running = p < 1 ? requestAnimationFrame((n) => steps(n, from, was)) : 0;
  };

  const stage = {
    canvas,
    controls,
    draw,
    /** Shows the parts; the ones in `chosen` get a coloured box round them. */
    show(next, chosen = []) {
      const moved = parts.length !== next.length || parts.some((p, i) => p !== next[i]);
      parts = next;
      leaves = new Map();
      for (const p of next) if (p.leaf) {
        if (!leaves.has(p.leaf)) leaves.set(p.leaf, { part: null, all: [] });
        const leaf = leaves.get(p.leaf);
        leaf.all.push(p);
        if (p.opens) leaf.part = p;
      }
      const keep = new Set(next.map((p) => p.id));
      for (const [id, mesh] of meshes) if (!keep.has(id)) { drop(mesh); meshes.delete(id); }
      for (const p of next) {
        const cm = surface(lookOf(p.look)[6])?.cm || 100;
        const form = `${p.kind} ${p.size} ${cm} ${p.outline || ""}`;
        let mesh = meshes.get(p.id);
        if (!mesh) {
          mesh = new THREE.Mesh();
          mesh.matrixAutoUpdate = false;
          mesh.userData.id = p.id;
          meshes.set(p.id, mesh);
          scene.add(mesh);
        }
        const printed = p.text || p.art ? JSON.stringify([form, p.text, p.ink, p.art, p.fill]) : "";
        if (mesh.userData.form !== form) {
          mesh.geometry.dispose();
          mesh.geometry = formOf(p, cm);
          if (mesh.userData.edges) { mesh.remove(mesh.userData.edges); mesh.userData.edges.geometry.dispose(); mesh.userData.edges = null; }
          mesh.userData.form = form;
        }
        if (mesh.userData.printed !== printed) {
          clearPrint(mesh);
          if (printed) {
            const [geometry, shape] = printOf(p);
            const print = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ map: printing(p, shape, draw), transparent: true, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2 }));
            print.receiveShadow = true;
            print.raycast = () => {};
            mesh.add(print);
            mesh.userData.print = print;
          }
          mesh.userData.printed = printed;
        }
        if (lines && !mesh.userData.edges) {
          mesh.userData.edges = new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry, 28), edgeLine);
          mesh.userData.edges.raycast = () => {};
          mesh.add(mesh.userData.edges);
        }
        if (mesh.userData.edges) mesh.userData.edges.visible = lines;
        setPlace(mesh, p);
      }
      dim();
      if (cutAt) stage.section(...cutAt, true);
      marks.clear();
      const picked = next.filter((p) => chosen.includes(p.id));
      if (picked.length) {
        const mark = new THREE.LineSegments(cube, markLine);
        mark.renderOrder = 6;
        if (picked.length === 1) {
          mark.matrixAutoUpdate = false;
          mark.matrix.copy(meshes.get(picked[0].id).matrix).scale(new THREE.Vector3(...picked[0].size));
        } else {
          const [min, max] = boundsOfAll(picked);
          mark.position.set((min[0] + max[0]) / 2, min[1], (min[2] + max[2]) / 2);
          mark.scale.set(...max.map((n, i) => Math.max(n - min[i], 0.1)));
        }
        marks.add(mark);
      }
      if (moved) settle();
      draw();
    },
    /** Opens these doors, drawers and lids and shuts the others, moving unless `at` once. */
    open(leafIds, at) {
      wanted = new Set(leafIds);
      cancelAnimationFrame(running);
      running = 0;
      if (at) {
        for (const leaf of leaves.keys()) openings[leaf] = wanted.has(leaf) ? 1 : 0;
        setAll();
        draw();
      } else running = requestAnimationFrame((now) => steps(now, now, { ...openings }));
    },
    /**
     * How the design stands at a moment of a film, each from 0 to 1: `open` for all that
     * opens, or a function of (which, how many); `build` how much of it is there yet;
     * `apart` how far its parts are from each other.
     */
    pose({ open = 0, build = 1, apart = 0 }) {
      const all = [...leaves.keys()];
      openings = Object.fromEntries(all.map((leaf, i) => [leaf, typeof open === "function" ? open(i, all.length) : open]));
      if (film?.parts !== parts) {
        const [min, max] = boundary();
        const order = new Map([...parts].sort((a, b) => a.at[1] - b.at[1] || a.at[2] - b.at[2]).map((p, i) => [p.id, i / parts.length]));
        film = { parts, order, min, max };
      }
      Object.assign(film, { build, apart });
      setAll();
    },
    /** Works on these parts only, the others pale, away or as they are (`mode`: faint, alone, all); null ends it. */
    focus(ids, mode) {
      focus = ids?.length && mode !== "all" ? { ids: new Set(ids), mode } : null;
      dim();
      draw();
    },
    /** Cuts the design open along an axis (0, 1, 2) at a share of its size, seen from the front of the cut; null ends it. */
    section(axis, share = 1, still) {
      cutAt = axis === null ? null : [axis, share];
      cuts.length = 0;
      if (cutAt) {
        const [min, max] = boundary();
        const at = min[axis] + (max[axis] - min[axis]) * share + 0.01;
        cuts.push(new THREE.Plane(new THREE.Vector3(...[0, 1, 2].map((i) => (i === axis ? -1 : 0))), at));
      }
      // Both sides of a board are seen where it is cut.
      materials.forEach((m) => { if (!m.transparent) m.side = cutAt ? THREE.DoubleSide : THREE.FrontSide; m.needsUpdate = true; });
      if (!still) draw();
    },
    /** Without perspective, as on a drawing: a very long lens from very far away. */
    parallel(on) {
      const fov = on ? 2 : 32;
      if (camera.fov === fov) return;
      const half = (n) => Math.tan(THREE.MathUtils.degToRad(n / 2));
      const by = half(camera.fov) / half(fov);
      camera.fov = fov;
      controls.minDistance = 0;
      controls.maxDistance = Infinity;
      camera.position.sub(controls.target).multiplyScalar(by).add(controls.target);
      settle();
      controls.update();
      if (taped) stage.tape(...taped); else draw();
    },
    /** Shows a line through points, with words at its middle; no points clear it. */
    tape(points = [], text) {
      taped = points.length ? [points, text] : null;
      clearTape();
      if (points.length) {
        const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(points), markLine);
        line.renderOrder = 8;
        const dots = new THREE.Points(new THREE.BufferGeometry().setFromPoints(points), new THREE.PointsMaterial({ color: "#8A1538", size: 9, sizeAttenuation: false, depthTest: false }));
        dots.renderOrder = 8;
        tape.add(line, dots);
      }
      if (text && points.length > 1) {
        const c = document.createElement("canvas");
        const g = c.getContext("2d");
        g.font = `600 44px ${FONT}`;
        [c.width, c.height] = [Math.ceil(g.measureText(text).width) + 40, 72];
        g.font = `600 44px ${FONT}`;
        g.fillStyle = "#8A1538";
        g.beginPath(); g.roundRect(0, 0, c.width, c.height, 12); g.fill();
        g.fillStyle = "#FFFFFF";
        g.textAlign = "center"; g.textBaseline = "middle";
        g.fillText(text, c.width / 2, 38);
        const label = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false, sizeAttenuation: false }));
        label.material.map.colorSpace = THREE.SRGBColorSpace;
        const tall = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * 0.11;
        label.scale.set((tall * c.width) / c.height, tall, 1);
        label.position.copy(points[0]).add(points.at(-1)).multiplyScalar(0.5);
        label.renderOrder = 9;
        tape.add(label);
      }
      draw();
    },
    /** Where the finger is on the plane through `from` that faces along an axis. */
    onFace(e, from, axis) {
      aim(e);
      const at = new THREE.Vector3();
      const n = new THREE.Vector3(...[0, 1, 2].map((i) => (i === axis ? 1 : 0)));
      return ray.ray.intersectPlane(new THREE.Plane().setFromNormalAndCoplanarPoint(n, from), at) ? at : null;
    },
    /** The design as a group for a 3D file, `unit` of the file in one centimetre. */
    solid(unit = 1) {
      const group = new THREE.Group();
      for (const p of parts) {
        const mesh = new THREE.Mesh(meshes.get(p.id).geometry, materialOf(p.look, p.colour));
        mesh.name = (p.name?.[0] || p.kind).replace(/[^\w -]/g, "");
        mesh.applyMatrix4(meshes.get(p.id).matrix);
        group.add(mesh);
      }
      group.scale.setScalar(unit);
      group.updateMatrixWorld(true);
      return group;
    },
    /** Thin dark lines on the edges, as in a drawing. */
    outline(on) { lines = on; stage.show(parts); },
    /** Where the design stands: one of `places`, or the visitor's own picture (a canvas). */
    setPlace(key, picture) {
      place = places.find(([k]) => k === key) || places[0];
      photo?.dispose();
      photo = null;
      const { back, sky: high, floor: under, wall: behind, bare } = place[2];
      if (scene.background?.isTexture) scene.background.dispose();
      scene.fog = null;
      if (picture) {
        photo = new THREE.CanvasTexture(picture);
        photo.colorSpace = THREE.SRGBColorSpace;
        fitPhoto();
        scene.background = photo;
      } else if (high) {
        const c = Object.assign(document.createElement("canvas"), { width: 4, height: 256 });
        const g = c.getContext("2d");
        const fade = g.createLinearGradient(0, 0, 0, 200);
        fade.addColorStop(0, high);
        fade.addColorStop(1, back);
        g.fillStyle = fade;
        g.fillRect(0, 0, 4, 256);
        scene.background = new THREE.CanvasTexture(c);
        scene.background.colorSpace = THREE.SRGBColorSpace;
      } else scene.background = new THREE.Color(back);
      grid.visible = key === "studio" && !picture;
      wall.visible = skirting.visible = Boolean(behind) && !picture;
      if (behind) wall.material.color.set(behind);
      ground.material = under && !picture ? floor : catcher;
      catcher.opacity = picture ? 0.34 : bare ? 0.14 : 0.2;
      if (under && !picture) {
        const skin = surface(under[0]);
        floor.map?.dispose();
        floor.bumpMap?.dispose();
        const laid = (t) => { if (!t) return null; const own = t.clone(); own.repeat.setScalar(FLOOR / skin.cm); return own; };
        Object.assign(floor, { map: laid(skin?.map), bumpMap: laid(skin?.bump), bumpScale: skin?.bumpScale || 1, roughness: under[2], metalness: 0 });
        floor.color.set(under[1]);
        floor.needsUpdate = true;
        scene.fog = new THREE.Fog(back, 1000, 5000);
      }
      settle();
      draw();
    },
    /** Nothing behind the design but its shadow. The stage must have been made with `clear`. */
    clear() {
      stage.setPlace("white");
      scene.background = null;
      draw();
    },
    /**
     * Looks at the whole design from a direction. It fills the view, or with `steady`
     * stays as far away from every side, so a turning camera does not come and go. `zoom`
     * below 1 comes nearer, and `lift` looks higher by that share of the size.
     */
    look([x, y, z], steady, zoom = 1, lift = 0, only) {
      const back = new THREE.Vector3(x, y, z).normalize();
      const right = new THREE.Vector3().crossVectors(UP, back).normalize();
      const over = new THREE.Vector3().crossVectors(back, right);
      const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      const middle = middleOf();
      if (only?.length) { const [a, b] = boundsOfAll(only); middle.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); }
      let far = steady ? (reachOf() / Math.sin(THREE.MathUtils.degToRad(camera.fov / 2)) / Math.min(camera.aspect, 1)) * 0.95 : 0;
      if (!steady) {
        const ends = only?.length ? boundsOfAll(only) : boundary();
        for (let i = 0; i < 8; i += 1) {
          const corner = new THREE.Vector3(ends[i & 1][0], ends[(i >> 1) & 1][1], ends[i >> 2][2]).sub(middle);
          far = Math.max(far, corner.dot(back) + Math.max(Math.abs(corner.dot(right)) / camera.aspect, Math.abs(corner.dot(over))) * (1.16 / tan));
        }
        if (wanted.size) far *= 1.25; // room for open doors
      }
      seen = reachOf();
      far *= zoom;
      middle.y += lift * seen;
      controls.target.copy(middle);
      camera.position.copy(back).multiplyScalar(far).add(middle);
      controls.update();
      draw();
    },
    /** Steps back when the design has grown well past what was in view. */
    follow() {
      const by = reachOf() / seen;
      if (!seen || by < 1.25) return;
      seen *= by;
      stage.zoom(by);
    },
    zoom(by) {
      camera.position.sub(controls.target).multiplyScalar(by).add(controls.target);
      controls.update();
      draw();
    },
    /** What is under the finger: the part and which of its faces, also as a side of the whole room. */
    pick(e) {
      aim(e);
      const all = ray.intersectObjects([...meshes.values()].filter((m) => m.visible), false).filter((h) => !cuts.some((c) => c.distanceToPoint(h.point) < 0));
      const hit = (focus && all.find((h) => focus.ids.has(h.object.userData.id))) || all[0];
      if (!hit) return null;
      const main = (n) => { const all = n.toArray(); const axis = all.map(Math.abs).indexOf(Math.max(...all.map(Math.abs))); return { axis, side: Math.sign(all[axis]) || 1 }; };
      return { id: hit.object.userData.id, point: hit.point.clone(), ...main(hit.face.normal), whole: main(hit.face.normal.clone().transformDirection(hit.object.matrixWorld)) };
    },
    /** Where the finger is on the level plane at a height. */
    onLevel(e, height) {
      aim(e);
      const at = new THREE.Vector3();
      return ray.ray.intersectPlane(new THREE.Plane(UP, -height), at) ? at : null;
    },
    /** How far along a line through `from` the finger points, in centimetres. */
    along(e, from, direction) {
      aim(e);
      const { origin, direction: d } = ray.ray;
      const w = from.clone().sub(origin);
      const [b, k] = [direction.dot(d), 1 - direction.dot(d) ** 2];
      return k < 0.01 ? 0 : (b * d.dot(w) - direction.dot(w)) / k;
    },
    /** The way a face points, in the scene. */
    outward(p, axis, side) {
      return new THREE.Vector3(axis === 0 ? side : 0, axis === 1 ? side : 0, axis === 2 ? side : 0).applyAxisAngle(UP, (p.turn * Math.PI) / 180);
    },
    /** Tints the face that would be pulled; nothing clears it. */
    tint(p, axis, side) {
      face.visible = Boolean(p);
      if (p) {
        const [w, h, d] = p.size;
        const out = stage.outward(p, axis, side);
        face.position.set(p.at[0], p.at[1] + h / 2, p.at[2]).addScaledVector(out, p.size[axis] / 2 + 0.2);
        face.scale.set(axis === 0 ? d : w, axis === 1 ? d : h, 1);
        face.rotation.set(axis === 1 ? -Math.PI / 2 : 0, axis === 1 ? 0 : (p.turn * Math.PI) / 180 + (axis === 0 ? Math.PI / 2 : 0), axis === 1 ? (p.turn * Math.PI) / 180 : 0);
      }
      draw();
    },
    resize() {
      const [w, h] = [host.clientWidth, host.clientHeight];
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      fitPhoto();
      draw();
    },
    /** Hides what is only there for editing while `make` runs. */
    clean(make) {
      const was = [marks.visible, grid.visible, focus];
      marks.visible = face.visible = grid.visible = tape.visible = false;
      if (focus) { focus = null; dim(); }
      try { return make(); } finally { [marks.visible, grid.visible, focus] = was; tape.visible = true; if (focus) dim(); }
    },
    /** A clean picture of the design from a direction, or from where the camera is. */
    picture(from) {
      const was = [camera.position.clone(), controls.target.clone()];
      const copy = document.createElement("canvas");
      stage.clean(() => {
        if (from) stage.look(from);
        draw();
        [copy.width, copy.height] = [canvas.width, canvas.height];
        copy.getContext("2d").drawImage(canvas, 0, 0);
      });
      camera.position.copy(was[0]);
      controls.target.copy(was[1]);
      controls.update();
      draw();
      return copy;
    },
    /**
     * A large, detailed picture from where the camera is. The light is moved a little for
     * each of `times` drawings and they are laid over each other, so shadows get soft and
     * corners darker, as in a photo.
     */
    async detailed({ long = 2000, times = 28, onProgress } = {}) {
      const [w, h] = camera.aspect > 1 ? [long, Math.round(long / camera.aspect)] : [Math.round(long * camera.aspect), long];
      const copy = Object.assign(document.createElement("canvas"), { width: w, height: h });
      const c = copy.getContext("2d", { willReadFrequently: true });
      const sum = new Uint32Array(w * h * 3);
      const across = new THREE.Vector3().crossVectors(SUN, UP).normalize();
      const upward = new THREE.Vector3().crossVectors(across, SUN).normalize();
      const size = SUN.length() * 0.13;
      controls.enabled = false;
      renderer.setPixelRatio(1);
      renderer.setSize(w, h, false);
      sky.visible = true;
      scene.environmentIntensity = 0.5;
      sun.intensity = 1.95;
      sky.intensity = 1.6;
      try {
        for (let i = 0; i < times; i += 1) {
          const [r, a] = [Math.sqrt((i + 0.5) / times) * size, i * 2.39996];
          light(sun, SUN.clone().addScaledVector(across, Math.cos(a) * r).addScaledVector(upward, Math.sin(a) * r));
          const [out, b] = [Math.sqrt((i + 0.5) / times) * 0.97, i * 2.39996 * 3.1];
          light(sky, new THREE.Vector3(Math.cos(b) * out, Math.sqrt(1 - out * out) + 0.05, Math.sin(b) * out));
          stage.clean(draw);
          c.drawImage(canvas, 0, 0);
          const { data } = c.getImageData(0, 0, w, h);
          for (let k = 0, m = 0; k < data.length; k += 4, m += 3) { sum[m] += data[k]; sum[m + 1] += data[k + 1]; sum[m + 2] += data[k + 2]; }
          onProgress?.((i + 1) / times);
          await new Promise((resolve) => { setTimeout(resolve); });
        }
        const image = c.createImageData(w, h);
        for (let k = 0, m = 0; k < image.data.length; k += 4, m += 3) { image.data[k] = sum[m] / times; image.data[k + 1] = sum[m + 1] / times; image.data[k + 2] = sum[m + 2] / times; image.data[k + 3] = 255; }
        c.putImageData(image, 0, 0);
      } finally {
        usual();
        light(sun, SUN);
        controls.enabled = true;
        renderer.setPixelRatio(ratio);
        stage.resize();
      }
      return copy;
    },
    dispose() {
      cancelAnimationFrame(running);
      controls.dispose();
      meshes.forEach(drop);
      clearTape();
      pale.dispose();
      materials.forEach((m) => m.dispose());
      floor.map?.dispose();
      floor.bumpMap?.dispose();
      photo?.dispose();
      if (scene.background?.isTexture) scene.background.dispose();
      cube.dispose();
      scene.environment.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
  stage.setPlace("studio");
  return stage;
};
