// The 3D scene of the home designer: whole buildings with their furniture, seen from outside,
// opened from above, or walked through. One unit is one centimetre.
//
// Everything of one material in a storey, or in one piece of furniture, is one mesh, so a villa
// with hundreds of parts still turns smoothly on a phone.

import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { makeMaterial } from "./modelStage";
import { cover, formOf } from "./modelShapes";
import { surface } from "./modelTextures";
import { boundsOfAll, lookOf } from "./modelParts";
import { SLAB, THICK, areaOf, covered, floorOf, heartOf, inside, partsOf, sizeOf, spanOf, wallsOf } from "./homes";

export const times = [["day", ["Day", "نهار"]], ["sunset", ["Sunset", "غروب"]], ["night", ["Night", "ليل"]]];
const lights = {
  day: { sky: "#9CC7E6", low: "#EAF1F4", sun: "#FFF4E2", power: 2.2, env: 0.75, from: [-0.8, 1.5, 1.1], lamps: 0 },
  sunset: { sky: "#6E7FA8", low: "#F3B98A", sun: "#FFB070", power: 2, env: 0.5, from: [-1.5, 0.55, 0.9], lamps: 0.5 },
  night: { sky: "#0E1526", low: "#26304A", sun: "#9DB4E8", power: 0.35, env: 0.16, from: [0.7, 1.4, 0.8], lamps: 1 },
};
const EYE = 160;
const rad = THREE.MathUtils.degToRad;
const levelOf = (home, k) => k * (home.height + SLAB);

const box = (w, h, d, cm) => {
  const g = new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0);
  cover(g, "box", [w, h, d], cm, 0);
  return g;
};
/** A flat outline: `up` is seen from above, otherwise only from below. */
const sheet = (points, y, cm, up = true) => {
  const g = new THREE.ShapeGeometry(new THREE.Shape(points.map(([x, z]) => new THREE.Vector2(x, -z)))).rotateX(-Math.PI / 2).translate(0, y, 0);
  if (!up) { const { index } = g; for (let i = 0; i < index.count; i += 3) { const a = index.getX(i); index.setX(i, index.getX(i + 2)); index.setX(i + 2, a); } g.computeVertexNormals(); }
  const { position, uv } = g.attributes;
  for (let i = 0; i < position.count; i += 1) uv.setXY(i, position.getX(i) / cm, position.getZ(i) / cm);
  return g;
};
const block = (points, y, high, cm) => {
  const g = new THREE.ExtrudeGeometry(new THREE.Shape(points.map(([x, z]) => new THREE.Vector2(x, -z))), { depth: high, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, y, 0);
  const [x0, z0, x1, z1] = spanOf(points);
  cover(g, "plate", [x1 - x0, high, z1 - z0], cm, 0);
  return g;
};
const cmOf = (look) => surface(lookOf(look)[6])?.cm || 100;

/** Collects forms by material and makes one mesh of each. */
const gather = (materialOf) => {
  const piles = new Map();
  return {
    add(geometry, look, colour, at, turn = 0) {
      const g = geometry.index ? geometry.toNonIndexed() : geometry.clone();
      for (const name of Object.keys(g.attributes)) if (!["position", "normal", "uv"].includes(name)) g.deleteAttribute(name);
      g.clearGroups();
      if (at) g.applyMatrix4(new THREE.Matrix4().makeRotationY(rad(turn)).setPosition(...at));
      const key = `${look} ${colour}`;
      if (!piles.has(key)) piles.set(key, []);
      piles.get(key).push(g);
      geometry.dispose();
    },
    meshes(data = {}) {
      return [...piles].map(([key, list]) => {
        const [look, colour] = key.split(" ");
        const g = list.length > 1 ? mergeGeometries(list) : list[0];
        if (list.length > 1) list.forEach((one) => one.dispose());
        const mesh = new THREE.Mesh(g, materialOf(look, colour));
        const clear = mesh.material.transparent || look === "light";
        mesh.castShadow = !clear;
        mesh.receiveShadow = !clear;
        Object.assign(mesh.userData, data);
        return mesh;
      });
    },
  };
};

export const createHomeStage = (host, ratio = Math.min(window.devicePixelRatio, 2)) => {
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(ratio);
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  const canvas = renderer.domElement;
  canvas.className = "block w-full h-full";
  host.append(canvas);
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const studio = new RoomEnvironment();
  scene.environment = pmrem.fromScene(studio, 0.04).texture;
  studio.dispose();
  pmrem.dispose();
  const sun = new THREE.DirectionalLight("#fff", 1);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 2.5;
  scene.add(sun, sun.target);
  const lamps = Array.from({ length: 5 }, () => { const l = new THREE.PointLight("#FFD9A0", 0, 900, 1.1); scene.add(l); return l; });
  const camera = new THREE.PerspectiveCamera(38, 1, 5, 40000);
  const controls = new OrbitControls(camera, canvas);
  controls.maxPolarAngle = Math.PI / 2 - 0.02;
  controls.zoomToCursor = true;

  const materials = new Map();
  const materialOf = (look, colour) => {
    const key = `${look} ${colour}`;
    if (!materials.has(key)) materials.set(key, makeMaterial(look, colour));
    return materials.get(key);
  };
  const floorsRoot = new THREE.Group();
  const ground = new THREE.Mesh(new THREE.CircleGeometry(16000, 64).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ roughness: 1 }));
  ground.position.y = -4;
  ground.receiveShadow = true;
  const mark = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0)), new THREE.LineBasicMaterial({ color: "#8A1538", depthTest: false }));
  // The front of a door, drawer or shelf that is being worked on.
  const front = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: "#8A1538", transparent: true, opacity: 0.45, depthTest: false, side: THREE.DoubleSide }));
  front.visible = false;
  front.renderOrder = 9;
  mark.renderOrder = 9;
  mark.visible = false;
  scene.add(ground, floorsRoot, mark, front);

  let home = null;
  let storeys = []; // { group, shell, top, things: Map, doors: [], key, walls }
  let view = { active: 0, whole: false, low: false };
  let alone = null; // the piece of furniture that is looked at from close by, without the home
  let time = "day";
  let walking = null; // { x, z, yaw, pitch }
  const forms = new Map(); // parts → { meshes, uses }
  const ray = new THREE.Raycaster();
  let waiting = 0;

  const addAll = (group, list) => { if (list.length) group.add(...list); };
  const clear = (group) => { group.traverse((o) => { if (o.isMesh && !o.userData.shared) o.geometry.dispose(); }); group.clear(); };

  /* ── Building a storey ── */
  const door = (into, hole, frame, k) => {
    const g = new THREE.Group();
    g.position.set(hole.at[0], hole.y, hole.at[1]);
    g.rotation.y = rad(hole.turn);
    const pile = gather(materialOf);
    const { w, h, kind } = hole;
    const [look, colour] = frame;
    const deep = THICK + 2;
    const bar = 6;
    const put = (to, [pw, ph, pd], at, [l, c]) => to.add(box(pw, ph, pd, cmOf(l)), l, c, at);
    if (kind !== "passage") {
      for (const s of [-1, 1]) put(pile, [bar, h, deep], [s * (w / 2 - bar / 2), 0, 0], frame);
      put(pile, [w - bar * 2, bar, deep], [0, h - bar, 0], frame);
    }
    const [iw, ih] = [w - bar * 2, h - bar];
    const glass = ["glass", lookOf("glass")[2]];
    const metal = ["steel", lookOf("steel")[2]];
    const type = { double: "double", door: "door", sliding: "sliding", garage: "garage", passage: "" }[kind] ?? "window";
    if (type === "window") {
      put(pile, [iw, bar, deep], [0, 0, 0], frame);
      const n = Math.max(1, Math.round(iw / 90));
      for (let i = 1; i < n; i += 1) put(pile, [4, ih - bar, 7], [-iw / 2 + (iw * i) / n, bar, 0], frame);
      put(pile, [iw, ih - bar, 1.2], [0, bar, 0], glass);
      if (hole.y > 40) put(pile, [w + 8, 3, deep + 8], [0, -3, 0], ["marble", lookOf("marble")[2]]);
    }
    if (type === "sliding") {
      const half = iw / 2;
      for (const [s, z] of [[-1, -2.5], [1, 2.5]]) {
        for (const e of [-1, 1]) put(pile, [5, ih, 4], [(s * half) / 2 + e * (half / 2 - 2.5), 0, z], frame);
        for (const y of [0, ih - 5]) put(pile, [half, 5, 4], [(s * half) / 2, y, z], frame);
        put(pile, [half - 8, ih - 8, 1], [(s * half) / 2, 4, z], glass);
      }
    }
    if (type === "garage") for (let i = 0; i < 6; i += 1) put(pile, [iw, ih / 6 - 1.5, 5], [0, (ih / 6) * i, 0], [look, colour]);
    addAll(g, pile.meshes({ hole: hole.id, floor: k }));
    if (type === "door" || type === "double") {
      const wood = hole.look || ["walnut", lookOf("walnut")[2]];
      const leaf = (s, lw) => {
        const pivot = new THREE.Group();
        pivot.position.set(s * (iw / 2), 0, 0);
        const own = gather(materialOf);
        put(own, [lw - 0.6, ih - 1, 4.5], [(-s * lw) / 2, 0.5, 0], wood);
        for (const z of [-4.5, 4.5]) put(own, [12, 2, 3], [-s * (lw - 9), 100, z], metal);
        addAll(pivot, own.meshes({ hole: hole.id, floor: k }));
        pivot.userData.side = s;
        g.add(pivot);
        storeys[k].doors.push(pivot);
      };
      if (type === "door") leaf(-1, iw); else { leaf(-1, iw / 2); leaf(1, iw / 2); }
    }
    into.add(g);
  };
  const buildShell = (floor, k) => {
    const s = storeys[k];
    s.shell.remove(s.cap);
    clear(s.shell);
    clear(s.top);
    s.doors = [];
    const { height: H, look } = home;
    const walls = wallsOf(floor, H, look.outside, k ? SLAB : 0);
    s.walls = walls;
    const pile = gather(materialOf);
    for (const p of walls.pieces) {
      if (p.rail) {
        pile.add(box(p.long, 92, 1.6, 100), "glass", lookOf("glass")[2], [p.at[0], 2, p.at[1]], p.turn);
        pile.add(box(p.long, 5, 6, 100), ...look.frame, [p.at[0], 94, p.at[1]], p.turn);
        continue;
      }
      const [l, c] = p.look;
      pile.add(box(p.long, p.high, p.thick, cmOf(l)), l, c, [p.at[0], p.y, p.at[1]], p.turn);
      // A skirting board along the floor, inside.
      if (!p.outer && p.y === 0 && p.high > 60 && !["tile", "glass"].includes(l)) {
        const a = rad(p.turn);
        const out = p.side * (p.thick / 2 + 0.6);
        pile.add(box(p.long, 8, 1.2, 100), "white", "#F7F4EE", [p.at[0] + Math.sin(a) * out, 0, p.at[1] + Math.cos(a) * out], p.turn);
      }
    }
    for (const p of walls.posts) pile.add(box(THICK - 0.4, H + p.down - 0.2, THICK - 0.4, cmOf(p.look[0])), ...p.look, [p.at[0], -p.down, p.at[1]]);
    addAll(s.shell, pile.meshes({ floor: k }));
    for (const hole of walls.doors) door(s.shell, hole, hole.look || look.frame, k);
    for (const room of floor.rooms) {
      if (room.kind === "void") continue;
      const outline = floorOf(room, home.floors[k - 1]);
      const one = gather(materialOf);
      const [l, c] = room.floor;
      const low = room.walls === "none" ? -2.5 : 0;
      one.add(sheet(outline, low, cmOf(l)), l, c);
      if (k && room.walls !== "none") one.add(block(outline, -SLAB + 0.6, SLAB - 1, 100), ...look.outside);
      addAll(s.shell, one.meshes({ room: room.id, floor: k }));
    }
    // Cut from above, walls have dark tops, as on an architect's model.
    clear(s.cap);
    const cut = gather(materialOf);
    for (const p of walls.pieces) if (!p.rail && p.y + p.high > H - 1) cut.add(box(p.long, 1, p.thick, 100), "paint", "#4A474D", [p.at[0], H - 0.6, p.at[1]], p.turn);
    for (const p of walls.posts) cut.add(box(THICK, 1, THICK, 100), "paint", "#4A474D", [p.at[0], H - 0.7, p.at[1]]);
    addAll(s.cap, cut.meshes());
    s.shell.add(s.cap);
    // What closes the storey from above: ceilings, seen only from below, and the roof.
    const over = gather(materialOf);
    const full = floor.rooms.filter(covered);
    for (const room of full) over.add(sheet(floorOf(room, k + 1 < home.floors.length ? floor : null), H - 0.5, 100, false), "white", "#FAF9F6");
    const last = k === home.floors.length - 1;
    if (last && home.roof !== "none" && full.length) {
      const [rl, rc] = look.roof;
      if (home.roof === "flat") {
        for (const room of full) over.add(block(room.points, H, SLAB, cmOf(rl)), rl, rc);
        for (const p of walls.pieces) if (p.outer && !p.rail && p.y + p.high > H - 1) {
          const a = rad(p.turn);
          const at = [p.at[0] - (Math.sin(a) * p.side * THICK) / 4, p.at[1] - (Math.cos(a) * p.side * THICK) / 4];
          over.add(box(p.long + THICK, 95, THICK, cmOf(look.outside[0])), ...look.outside, [at[0], H, at[1]], p.turn);
          over.add(box(p.long + THICK + 6, 6, THICK + 6, 100), ...look.frame, [at[0], H + 95, at[1]], p.turn);
        }
      } else {
        const all = full.map((r) => spanOf(r.points));
        const [x0, z0, x1, z1] = [0, 1, 2, 3].map((i) => Math[i < 2 ? "min" : "max"](...all.map((a) => a[i])));
        const [w, d] = [x1 - x0 + 110, z1 - z0 + 110];
        const along = d > w; // the ridge runs along the longer side
        const size = home.roof === "gable" ? (along ? [w, w * 0.32, d] : [d, d * 0.32, w]) : [w, Math.min(w, d) * 0.36, d];
        over.add(block([[x0 - 55, z0 - 55], [x1 + 55, z0 - 55], [x1 + 55, z1 + 55], [x0 - 55, z1 + 55]], H, 12, 100), ...look.frame);
        over.add(formOf({ kind: home.roof === "gable" ? "roof" : "pyramid", size, id: "roof" }, cmOf(rl)), rl, rc, [(x0 + x1) / 2, H + 12, (z0 + z1) / 2], home.roof === "gable" && !along ? 90 : 0);
      }
    }
    addAll(s.top, over.meshes({ floor: k, top: true }));
    for (const mesh of s.top.children) mesh.userData.floor = k;
  };
  /** The meshes of a list of parts, made once however often it stands in the home. */
  const formsOf = (parts) => {
    if (!forms.has(parts)) {
      const pile = gather(materialOf);
      for (const p of parts) if (!p.hidden) pile.add(formOf(p, cmOf(p.look)), p.look, p.colour, p.at, p.turn);
      forms.set(parts, pile.meshes());
    }
    return forms.get(parts);
  };
  const place = (group, q) => { group.position.set(q.x, q.y, q.z); group.rotation.y = rad(q.turn); };
  const buildThings = (floor, k) => {
    const { things, stuff } = storeys[k];
    const keep = new Set(floor.things.map((q) => q.id));
    for (const [id, one] of things) if (!keep.has(id)) { stuff.remove(one.group); things.delete(id); }
    for (const q of floor.things) {
      const parts = partsOf(q);
      let one = things.get(q.id);
      if (!one || one.parts !== parts) {
        if (one) stuff.remove(one.group);
        const group = new THREE.Group();
        for (const m of formsOf(parts)) {
          const mesh = new THREE.Mesh(m.geometry, m.material);
          Object.assign(mesh, { castShadow: m.castShadow, receiveShadow: m.receiveShadow });
          Object.assign(mesh.userData, { thing: q.id, floor: k, shared: true });
          group.add(mesh);
        }
        one = { group, parts };
        things.set(q.id, one);
        stuff.add(group);
      }
      place(one.group, q);
    }
  };

  /* ── What is seen ── */
  const show = () => {
    const last = storeys.length - 1;
    storeys.forEach((s, k) => {
      const seen = alone ? k === view.active : view.whole || k <= view.active;
      s.group.visible = seen;
      s.shell.visible = !alone;
      for (const [id, one] of s.things) one.group.visible = !alone || id === alone;
      s.top.visible = seen && !alone && (view.whole || k < view.active || Boolean(walking));
      s.cap.visible = !view.whole && !walking && k === view.active;
      s.group.position.y = levelOf(home, k);
      for (const mesh of s.top.children) mesh.castShadow = !mesh.material.transparent && (view.whole || k < view.active || Boolean(walking));
      // Seen from above, the walls of the storey being worked on can be cut low.
      s.shell.scale.y = !walking && !view.whole && view.low && k === view.active && last >= 0 ? 0.42 : 1;
    });
  };
  const boundary = () => {
    const near = alone && home?.floors[view.active]?.things.find((q) => q.id === alone);
    if (near) { const [w, h, d] = sizeOf(near); const long = Math.hypot(w, d); return { x: near.x, z: near.z, w: long, d: long, h, low: levelOf(home, view.active) + near.y }; }
    const all = (home?.floors || []).slice(0, view.whole ? undefined : view.active + 1).flatMap((f) => f.rooms.filter((r) => r.walls === "full" || f.rooms.length < 3)).map((r) => spanOf(r.points));
    if (!all.length) return { x: 0, z: 0, w: 600, d: 500, h: 300 };
    const [x0, z0, x1, z1] = [0, 1, 2, 3].map((i) => Math[i < 2 ? "min" : "max"](...all.map((a) => a[i])));
    return { x: (x0 + x1) / 2, z: (z0 + z1) / 2, w: x1 - x0, d: z1 - z0, h: levelOf(home, view.whole ? home.floors.length : view.active + 1) };
  };
  const light = (mode = time, turn = 0) => {
    const l = lights[mode];
    const b = boundary();
    const reach = Math.max(Math.hypot(b.w, b.d) * 0.72, 400) + b.h * 0.3;
    const from = new THREE.Vector3(...l.from).applyAxisAngle(new THREE.Vector3(0, 1, 0), turn).normalize();
    sun.color.set(l.sun);
    sun.intensity = l.power;
    sun.position.set(b.x, (b.low || 0) + b.h / 2, b.z).addScaledVector(from, reach * 3);
    sun.target.position.set(b.x, (b.low || 0) + b.h / 2, b.z);
    sun.target.updateMatrixWorld();
    Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: reach, far: reach * 6 });
    sun.shadow.camera.updateProjectionMatrix();
    sun.shadow.normalBias = reach * 0.0022;
    sun.shadow.bias = -0.0004;
    // Inside, with a ceiling, most light is what the walls throw back.
    scene.environmentIntensity = l.env * (walking ? 1.25 : 1);
    // Lamps in the largest rooms of the storey, for the evening.
    const rooms = [...(home?.floors[view.active]?.rooms || [])].filter((r) => r.walls === "full").map((r) => [areaOf(r.points), heartOf(r.points)]);
    const near = walking ? rooms.sort((a, c) => Math.hypot(a[1][0] - walking.x, a[1][1] - walking.z) - Math.hypot(c[1][0] - walking.x, c[1][1] - walking.z)) : rooms.sort((a, c) => c[0] - a[0]);
    lamps.forEach((lamp, i) => {
      lamp.intensity = near[i] && l.lamps ? 260 * l.lamps : 0;
      if (near[i]) lamp.position.set(near[i][1][0], levelOf(home, view.active) + home.height - 70, near[i][1][1]);
    });
    if (scene.background?.isTexture) scene.background.dispose();
    const c = Object.assign(document.createElement("canvas"), { width: 4, height: 256 });
    const g = c.getContext("2d");
    const fade = g.createLinearGradient(0, 0, 0, 230);
    fade.addColorStop(0, l.sky);
    fade.addColorStop(1, l.low);
    g.fillStyle = fade;
    g.fillRect(0, 0, 4, 256);
    scene.background = new THREE.CanvasTexture(c);
    scene.background.colorSpace = THREE.SRGBColorSpace;
    scene.fog = new THREE.Fog(l.low, 7000, 16000);
  };
  const layGround = () => {
    const [name, colour] = { plain: ["", "#DAD6CE"], grass: ["grass", "#7BA05B"], paving: ["tile", "#C9C4BA"], sand: ["sand", "#E3C595"] }[home.ground];
    const skin = surface(name);
    const m = ground.material;
    m.map?.dispose();
    m.map = skin ? skin.map.clone() : null;
    m.map?.repeat.setScalar(32000 / skin.cm / (name === "tile" ? 2 : 3));
    m.color.set(colour);
    m.needsUpdate = true;
  };
  const draw = () => {
    if (!walking) { const far = camera.position.distanceTo(controls.target); camera.near = Math.max(far / 60, 2); camera.far = far * 8 + 20000; camera.updateProjectionMatrix(); }
    renderer.render(scene, camera);
  };
  const later = () => { if (!waiting) waiting = requestAnimationFrame(() => { waiting = 0; draw(); }); };
  controls.addEventListener("change", later);
  const aim = (e) => {
    const b = canvas.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2), camera);
  };

  /* ── Walking ── */
  const eye = () => {
    const { x, z, yaw, pitch } = walking;
    const y = levelOf(home, view.active) + EYE + (walking.up || 0);
    camera.position.set(x, y, z);
    camera.lookAt(x - Math.sin(yaw) * Math.cos(pitch), y + Math.sin(pitch), z - Math.cos(yaw) * Math.cos(pitch));
  };
  /** Whether a person can stand here: not in a wall, or in tall furniture. */
  const free = (x, z) => {
    const s = storeys[view.active];
    const hit = (at, turn, w, d) => {
      const a = rad(turn);
      const [dx, dz] = [x - at[0], z - at[1]];
      return Math.abs(dx * Math.cos(a) - dz * Math.sin(a)) < w / 2 + 14 && Math.abs(dx * Math.sin(a) + dz * Math.cos(a)) < d / 2 + 14;
    };
    if (s.walls.pieces.some((p) => p.y < 120 && p.y + (p.high || 0) > 30 && hit(p.at, p.turn, p.long, p.thick))) return false;
    return !home.floors[view.active].things.some((q) => { const [w, h, d] = sizeOf(q); return !q.recipe && !q.up && h > 90 && q.y < 100 && hit([q.x, q.z], q.turn, w, d); });
  };
  /** A place in a room to stand and look round. */
  const standIn = (room) => {
    const [cx, cz] = heartOf(room.points);
    for (let r = 0; r < 400; r += 25) for (let i = 0; i < (r ? 12 : 1); i += 1) { const p = [cx + Math.cos((i * Math.PI) / 6) * r, cz + Math.sin((i * Math.PI) / 6) * r]; if (inside(p, room.points) && free(...p)) return p; }
    return [cx, cz];
  };

  const stage = {
    canvas, controls, draw, later,
    /** Shows a home. Only what changed since the last time is made again. */
    show(next, { active = 0, whole = false, low = false } = {}) {
      const was = home;
      const framed = was && (was.look !== next.look || was.height !== next.height || was.roof !== next.roof || was.floors.length !== next.floors.length);
      home = next;
      while (storeys.length > next.floors.length) { const s = storeys.pop(); clear(s.shell); clear(s.top); floorsRoot.remove(s.group); }
      next.floors.forEach((floor, k) => {
        if (!storeys[k]) {
          const s = { group: new THREE.Group(), shell: new THREE.Group(), top: new THREE.Group(), cap: new THREE.Group(), stuff: new THREE.Group(), things: new Map(), doors: [] };
          s.shell.add(s.cap);
          s.group.add(s.shell, s.top, s.stuff);
          floorsRoot.add(s.group);
          storeys[k] = s;
        }
        const s = storeys[k];
        const below = next.floors[k - 1]?.things.find((q) => q.up);
        if (framed || s.rooms !== floor.rooms || s.holes !== floor.holes || s.below !== below) { buildShell(floor, k); Object.assign(s, { rooms: floor.rooms, holes: floor.holes, below }); stage.doors(s.open || 0, k); }
        if (s.list !== floor.things) { buildThings(floor, k); s.list = floor.things; }
      });
      const moved = view.active !== active || view.whole !== whole;
      view = { active: Math.min(active, next.floors.length - 1), whole, low };
      if (!was || was.ground !== next.ground) layGround();
      show();
      if (!was || framed || moved || was.floors !== next.floors) light();
      later();
    },
    time(mode) { time = mode; light(); later(); },
    /** Turns the sun round the home, for the film. */
    sun(turn, mode = time) { light(mode, turn); },
    doors(open, only) {
      storeys.forEach((s, k) => { if (only !== undefined && only !== k) return; s.open = open; for (const d of s.doors) d.rotation.y = d.userData.side * open * 1.65; });
      later();
    },
    /** Looks at the whole home from a direction; `zoom` below 1 comes nearer. */
    look([x, y, z], zoom = 1) {
      const b = boundary();
      const dir = new THREE.Vector3(x, y, z).normalize();
      const tan = Math.tan(rad(camera.fov / 2));
      const right = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), dir).normalize();
      const over = new THREE.Vector3().crossVectors(dir, right);
      let far = 0;
      for (let i = 0; i < 8; i += 1) {
        const c = new THREE.Vector3((i & 1 ? 0.5 : -0.5) * b.w, ((i >> 1) & 1 ? 0.5 : -0.5) * b.h, (i >> 2 ? 0.5 : -0.5) * b.d);
        far = Math.max(far, c.dot(dir) + Math.max(Math.abs(c.dot(right)) / camera.aspect, Math.abs(c.dot(over))) * (1.12 / tan));
      }
      controls.target.set(b.x, (b.low || 0) + b.h / 2, b.z);
      camera.position.copy(controls.target).addScaledVector(dir, far * zoom);
      controls.maxDistance = far * 5;
      controls.update();
      later();
    },
    zoom(by) { camera.position.sub(controls.target).multiplyScalar(by).add(controls.target); controls.update(); later(); },
    /** Puts a frame round a thing, some `parts` of it, a door, a room or its wall number `side`. */
    frame(kind, id, { parts, side } = {}) {
      const s = storeys[view.active];
      const floor = home?.floors[view.active];
      const level = home ? levelOf(home, view.active) : 0;
      mark.visible = false;
      if (kind === "thing") {
        const q = floor.things.find((o) => o.id === id);
        const some = q && parts?.length ? partsOf(q).filter((p) => parts.includes(p.id)) : [];
        if (some.length) {
          const [min, max] = boundsOfAll(some);
          const one = some.length === 1 && some[0];
          const at = one ? one.at : [(min[0] + max[0]) / 2, min[1], (min[2] + max[2]) / 2];
          const a = rad(q.turn);
          mark.visible = true;
          mark.position.set(q.x + at[0] * Math.cos(a) + at[2] * Math.sin(a), q.y + level + at[1], q.z - at[0] * Math.sin(a) + at[2] * Math.cos(a));
          mark.rotation.y = rad(q.turn + (one ? one.turn : 0));
          mark.scale.set(...(one ? one.size : max.map((n, i) => n - min[i])).map((n) => n + 1));
        } else if (q) { const [w, h, d] = sizeOf(q); mark.visible = true; mark.position.set(q.x, q.y + level, q.z); mark.rotation.y = rad(q.turn); mark.scale.set(w + 4, h + 3, d + 4); }
      } else if (kind === "hole") {
        const h = s?.walls?.doors.find((o) => o.id === id);
        if (h) { mark.visible = true; mark.position.set(h.at[0], h.y + level, h.at[1]); mark.rotation.y = rad(h.turn); mark.scale.set(h.w + 4, h.h + 4, THICK + 8); }
      } else if (kind === "room") {
        const r = floor.rooms.find((o) => o.id === id);
        if (r && r.points[side]) {
          const [p, n] = [r.points[side], r.points[(side + 1) % r.points.length]];
          mark.visible = true;
          mark.position.set((p[0] + n[0]) / 2, level, (p[1] + n[1]) / 2);
          mark.rotation.y = -Math.atan2(n[1] - p[1], n[0] - p[0]);
          mark.scale.set(Math.hypot(n[0] - p[0], n[1] - p[1]), home.height * (view.low ? 0.42 : 1), THICK + 6);
        } else if (r) { const [x0, z0, x1, z1] = spanOf(r.points); mark.visible = true; mark.position.set((x0 + x1) / 2, level, (z0 + z1) / 2); mark.rotation.y = 0; mark.scale.set(x1 - x0, 6, z1 - z0); }
      }
      later();
    },
    /** Looks at one piece of furniture from close by, with nothing else in the way; null brings the home back. */
    /** Colours the front of a box among the parts of a piece of furniture, or nothing. */
    tint(thing, box) {
      front.visible = Boolean(box);
      if (box) {
        const a = rad(thing.turn), b = rad(thing.turn + box.turn), [x, y, z] = box.at, out = box.size[2] / 2 + 1;
        front.position.set(thing.x + x * Math.cos(a) + z * Math.sin(a) + out * Math.sin(b), thing.y + levelOf(home, view.active) + y + box.size[1] / 2, thing.z - x * Math.sin(a) + z * Math.cos(a) + out * Math.cos(b));
        front.rotation.y = b;
        front.scale.set(box.size[0], box.size[1], 1);
      }
      later();
    },
    close(id) { alone = id; show(); light(); later(); },
    /** The storey under the finger, when the whole building is shown. */
    storeyAt(e) { aim(e); const hit = ray.intersectObjects(storeys.map((s) => s.group), true).find((h) => h.object.visible); return hit ? hit.object.userData.floor ?? null : null; },
    /** What is under the finger in the storey being worked on: { thing | hole | room, point }. */
    pick(e) {
      aim(e);
      const s = storeys[view.active];
      if (!s) return null;
      const hits = ray.intersectObjects(alone ? [s.things.get(alone)?.group].filter(Boolean) : [s.stuff, s.shell], true).filter((h) => h.object.visible);
      const hit = hits.find((h) => h.object.userData.thing || h.object.userData.hole || h.object.userData.room);
      const wall = hits[0];
      if (!hit || (wall && wall !== hit && wall.distance < hit.distance - 1 && !wall.object.material.transparent && !view.low)) return wall ? { point: wall.point, wall: !wall.object.userData.thing } : null;
      const { thing, hole, room } = hit.object.userData;
      return { thing, hole, room, point: hit.point, at: [hit.point.x, hit.point.y - levelOf(home, view.active), hit.point.z] };
    },
    onLevel(e, height) {
      aim(e);
      const at = new THREE.Vector3();
      return ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -height), at) ? at : null;
    },
    level: () => levelOf(home, view.active),
    resize() {
      const [w, h] = [host.clientWidth, host.clientHeight];
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      draw();
    },
    /** Goes inside, at eye height: into a room, or the first one. `null` comes out again. */
    walk(on, roomId) {
      if (!on) { walking = null; controls.enabled = true; camera.fov = 38; stage.doors(0); show(); light(); return; }
      const rooms = home.floors[view.active].rooms.filter((r) => r.walls === "full" && r.kind !== "stairs");
      const room = home.floors[view.active].rooms.find((r) => r.id === roomId) || rooms.sort((a, b) => areaOf(b.points) - areaOf(a.points))[0];
      if (!room) return;
      const [x0, z0, x1, z1] = spanOf(room.points);
      const all = [[x0 + 60, z1 - 60], [x1 - 60, z1 - 60], [x1 - 60, z0 + 60], [x0 + 60, z0 + 60]].filter((p) => inside(p, room.points) && free(...p));
      const [x, z] = all[0] || standIn(room);
      const [cx, cz] = heartOf(room.points);
      controls.enabled = false;
      camera.fov = 68;
      camera.near = 4;
      camera.far = 40000;
      walking = { x, z, yaw: Math.atan2(x - cx, z - cz), pitch: -0.12 };
      camera.updateProjectionMatrix();
      stage.doors(1);
      show();
      light();
      eye();
      draw();
    },
    walking: () => Boolean(walking),
    where: () => walking && { ...walking },
    /** Turns the head, and goes forward and sideways in centimetres, along walls rather than through. */
    step({ turn = 0, tilt = 0, ahead = 0, side = 0 }) {
      if (!walking) return;
      walking.yaw += turn;
      walking.pitch = Math.min(Math.max(walking.pitch + tilt, -1.2), 1.2);
      const [dx, dz] = [-Math.sin(walking.yaw) * ahead + Math.cos(walking.yaw) * side, -Math.cos(walking.yaw) * ahead - Math.sin(walking.yaw) * side];
      const stuck = !free(walking.x, walking.z);
      if (stuck || free(walking.x + dx, walking.z)) walking.x += dx;
      if (stuck || free(walking.x, walking.z + dz)) walking.z += dz;
      eye();
      later();
    },
    /** For films: puts the eye anywhere. */
    stand(at) { walking = { up: 0, ...at }; controls.enabled = false; if (camera.fov !== 68) { camera.fov = 68; camera.near = 4; camera.far = 40000; camera.updateProjectionMatrix(); show(); light(); } eye(); },
    standIn,
    view(next) { view = { ...view, ...next }; show(); light(); },
    raise(k, by, seen) { const s = storeys[k]; if (s) { s.group.position.y = levelOf(home, k) + by; if (seen !== undefined) s.group.visible = seen; } },
    /** A picture from here, or from a direction, without the frame round what is chosen. */
    picture(from, whole) {
      const single = alone;
      if (whole !== undefined) alone = null;
      const kept = [camera.position.clone(), controls.target.clone(), mark.visible, { ...view }];
      const fronted = front.visible;
      mark.visible = false;
      front.visible = false;
      if (whole !== undefined) { view = { ...view, whole, low: false }; show(); light(); }
      if (from) stage.look(from);
      draw();
      const copy = Object.assign(document.createElement("canvas"), { width: canvas.width, height: canvas.height });
      copy.getContext("2d").drawImage(canvas, 0, 0);
      camera.position.copy(kept[0]);
      controls.target.copy(kept[1]);
      mark.visible = kept[2];
      front.visible = fronted;
      alone = single;
      if (whole !== undefined) { view = kept[3]; show(); light(); }
      if (walking) eye(); else controls.update();
      draw();
      return copy;
    },
    dispose() {
      cancelAnimationFrame(waiting);
      controls.dispose();
      storeys.forEach((s) => { clear(s.shell); clear(s.top); });
      storeys = [];
      forms.forEach((list) => list.forEach((m) => m.geometry.dispose()));
      materials.forEach((m) => m.dispose());
      ground.geometry.dispose();
      ground.material.map?.dispose();
      ground.material.dispose();
      scene.background?.dispose?.();
      scene.environment.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
  return stage;
};

/* ── Films ────────────────────────────────────────────────── */

const smooth = (t) => t * t * (3 - 2 * t);
const between = (t, a, b) => smooth(Math.min(Math.max((t - a) / (b - a), 0), 1));

/** The rooms of a storey in the order a visitor would see them, with the doors between: [[x, z], …] */
const tourOf = (stage, floor) => {
  const rooms = floor.rooms.filter((r) => r.walls === "full");
  if (!rooms.length) return [];
  const { doors } = wallsOf(floor, 300, ["white", "#fff"]);
  const beside = (d) => { const a = rad(d.turn); return [1, -1].map((s) => rooms.find((r) => inside([d.at[0] + Math.sin(a) * s * 20, d.at[1] + Math.cos(a) * s * 20], r.points))); };
  const links = doors.filter((d) => d.y < 30 && d.kind !== "glasswall" && d.kind !== "tallwindow").map((d) => ({ at: d.at, rooms: beside(d) }));
  const entry = links.find((l) => l.rooms.filter(Boolean).length === 1 && l.rooms.some((r) => r?.kind === "hall")) || links.find((l) => l.rooms.filter(Boolean).length === 1);
  const start = entry?.rooms.find(Boolean) || [...rooms].sort((a, b) => areaOf(b.points) - areaOf(a.points))[0];
  const seen = new Set([start]);
  const path = entry ? [entry.at] : [];
  const go = (room) => {
    const here = stage.standIn(room);
    path.push(here);
    for (const l of links) {
      const next = l.rooms.find((r) => r && r !== room);
      if (!next || !l.rooms.includes(room) || seen.has(next) || ["store", "laundry", "stairs"].includes(next.kind)) continue;
      seen.add(next);
      path.push(l.at);
      go(next);
      path.push(l.at, here);
    }
  };
  go(start);
  // The way back out of the last room is not worth showing.
  let last = path.length - 1;
  while (last > 0 && path.slice(0, last).some((p) => p === path[last] || (p[0] === path[last][0] && p[1] === path[last][1]))) last -= 1;
  return path.slice(0, last + 1).filter((p, i, all) => !i || Math.hypot(p[0] - all[i - 1][0], p[1] - all[i - 1][1]) > 5);
};
/** Runs along a path at an even speed, looking ahead: p from 0 to 1 gives { x, z, yaw }. */
const along = (points) => {
  if (points.length < 2) { const [x, z] = points[0] || [0, 0]; return (p) => ({ x, z, yaw: p * Math.PI * 2 }); }
  const curve = new THREE.CatmullRomCurve3(points.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, "centripetal");
  curve.arcLengthDivisions = Math.min(points.length * 24, 2000);
  const long = curve.getLength();
  // The way it looks turns slowly, so doors and corners do not make the picture jump.
  const steps = 240;
  const yaws = [];
  let before = null;
  for (let i = 0; i <= steps; i += 1) {
    const here = curve.getPointAt(i / steps);
    const ahead = curve.getPointAt(Math.min(i / steps + 130 / long, 1));
    let yaw = here.distanceTo(ahead) > 4 ? Math.atan2(here.x - ahead.x, here.z - ahead.z) : before ?? 0;
    if (before !== null) { while (yaw - before > Math.PI) yaw -= Math.PI * 2; while (yaw - before < -Math.PI) yaw += Math.PI * 2; yaw = before + (yaw - before) * 0.34; }
    yaws.push(yaw);
    before = yaw;
  }
  return (p) => { const at = curve.getPointAt(Math.min(Math.max(p, 0), 1)); const k = p * steps; const i = Math.min(Math.floor(k), steps - 1); return { x: at.x, z: at.z, yaw: yaws[i] + (yaws[i + 1] - yaws[i]) * (k - i) }; };
};

/** [key, name, what it does, the best length in seconds] */
export const filmMoves = [
  ["around", ["Around the outside", "حول المبنى"], ["Flies round the finished building", "يدور حول المبنى المكتمل"], 15],
  ["inside", ["Walk through the rooms", "جولة داخل الغرف"], ["Goes in and walks from room to room", "يدخل ويتجول من غرفة إلى أخرى"], 30],
  ["open", ["Lift off the roof", "رفع السقف"], ["Opens each floor to show what is inside", "يفتح كل طابق ليظهر ما بداخله"], 20],
  ["sun", ["From day to night", "من النهار إلى الليل"], ["The light changes as it turns", "تتغير الإضاءة أثناء الدوران"], 15],
];
/** Gives the function that shows a home at `p` (0 to 1) of a film. */
export const playHome = (stage, { home, move, time }) => {
  stage.show(home, { active: home.floors.length - 1, whole: true });
  stage.time(time);
  const turn = (a, rise) => [Math.sin(a), rise, Math.cos(a)];
  if (move === "inside") {
    const tours = home.floors.map((floor, k) => { stage.show(home, { active: k }); return { k, path: tourOf(stage, floor) }; }).filter((q) => q.path.length)
      // Storeys that are the same as the one below are shown once.
      .filter((q, i, all) => !i || JSON.stringify(q.path) !== JSON.stringify(all[i - 1].path))
      .map((q) => ({ ...q, at: along(q.path), long: q.path.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - q.path[i][0], p[1] - q.path[i][1]), 200) }));
    const whole = tours.reduce((s, q) => s + q.long, 0);
    let shown = -1;
    if (tours.length) return (p) => {
      let left = Math.min(p, 0.9999) * whole;
      const now = tours.find((q) => { if (left < q.long) return true; left -= q.long; return false; }) || tours.at(-1);
      if (shown !== now.k) { shown = now.k; stage.show(home, { active: now.k }); stage.stand({ ...now.at(0), pitch: -0.1 }); stage.view({}); stage.doors(1); }
      stage.stand({ ...now.at(left / now.long), pitch: -0.1 });
      stage.draw();
    };
  }
  if (move === "open") {
    const n = home.floors.length;
    let shown = null;
    return (p) => {
      // First whole, then one storey less at a time, then whole again.
      const step = p < 0.16 || p > 0.93 ? -1 : Math.min(Math.floor(((p - 0.16) / 0.77) * n), n - 1);
      const active = step < 0 ? n - 1 : n - 1 - step;
      const key = `${step < 0} ${active}`;
      if (key !== shown) { shown = key; stage.view({ whole: step < 0, active, low: false }); }
      stage.look(turn(0.5 + p * Math.PI * 1.6, step < 0 ? 0.55 : 0.95 + 0.25 * Math.sin(p * Math.PI)), 1 - 0.1 * between(p, 0.1, 0.3));
      stage.draw();
    };
  }
  if (move === "sun") {
    let mode = null;
    return (p) => {
      const now = p < 0.42 ? "day" : p < 0.68 ? "sunset" : "night";
      if (now !== mode) { mode = now; stage.sun(0, now); }
      stage.look(turn(-0.7 + p * 1.5, 0.42), 1.02 - 0.08 * Math.sin(p * Math.PI));
      stage.draw();
    };
  }
  return (p) => { stage.look(turn(p * Math.PI * 2 + 0.6, 0.36 + 0.16 * Math.sin(p * Math.PI * 2)), 1.02); stage.draw(); };
};

