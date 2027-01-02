// 3D models of the products, built from simple shapes at real size.
// Centimetres; x to the right, y up from the floor, z towards the viewer.

import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { howMany, products } from "./products";
import { boxes, startGrid, usualCount } from "./grid";
import { handleColors, handleOf, joinery } from "./joinery";
import { across, brand, dark, grain, ink, light, random, rect } from "./paint";
import { copiesOf, drawFlat } from "./render";
import { acModel, lightsModel, stairsModel } from "./fittings3d";

const { PI } = Math;
const GOLD = "#C8A464";
const STEEL = "#B4B9BE";
const BLACK = "#232427";

const texture = (canvas, repeat) => {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
};
const painted = (w, h, size, paint) => {
  const canvas = document.createElement("canvas");
  const k = size / Math.max(w, h);
  canvas.width = Math.max(Math.round(w * k), 2);
  canvas.height = Math.max(Math.round(h * k), 2);
  const c = canvas.getContext("2d");
  c.scale(k, k);
  paint(c);
  return canvas;
};

// Materials
const matt = (color, more) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, ...more });
const metal = (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.32, metalness: 0.75 });
const coat = (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.45, metalness: 0.25 });
const cloth = (color, more) => matt(color, { roughness: 0.95, side: THREE.DoubleSide, ...more });
const clear = (opacity = 0.22, color = "#BFDCE4") =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.05, metalness: 0.1, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide });
const mirror = () => new THREE.MeshStandardMaterial({ color: "#E8EEF0", roughness: 0.04, metalness: 1 });
const glow = (color = "#FFE2A5") => new THREE.MeshBasicMaterial({ color });
const image = (canvas, more) => matt("#FFFFFF", { map: texture(canvas), ...more });
const woody = (color) =>
  image(painted(60, 120, 512, (c) => {
    const next = random(5);
    rect(c, color, 0, 0, 60, 120);
    for (let i = 0; i < 6; i++) grain(c, 0, 0, 60, 120, color, next, true);
  }), { roughness: 0.6 });

/** Adds shapes to a group. x and z are the middle of the shape, y its bottom. */
const into = (group) => {
  // Here y is the shape's own origin, not its bottom.
  const add = (geometry, material, x, y, z) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = !material.transparent;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };
  return {
    group,
    add,
    box: (w, h, d, m, x = 0, y = 0, z = 0) => add(new THREE.BoxGeometry(w, h, d), m, x, y + h / 2, z),
    soft: (w, h, d, m, x = 0, y = 0, z = 0, r = 6) =>
      add(new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2.05, h / 2.05, d / 2.05)), m, x, y + h / 2, z),
    tube: (r, h, m, x = 0, y = 0, z = 0, top = r) => add(new THREE.CylinderGeometry(top, r, h, 32), m, x, y + h / 2, z),
    ball: (r, m, x = 0, y = 0, z = 0) => add(new THREE.SphereGeometry(r, 28, 18), m, x, y + r, z),
    /** A round bar between two points. */
    rod: (a, b, r, m) => {
      const [from, to] = [new THREE.Vector3(...a), new THREE.Vector3(...b)];
      const mesh = add(new THREE.CylinderGeometry(r, r, from.distanceTo(to), 12), m, 0, 0, 0);
      mesh.position.copy(from).add(to).multiplyScalar(0.5);
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.sub(from).normalize());
      return mesh;
    },
    sheet: (w, h, m, x = 0, y = 0, z = 0) => add(new THREE.PlaneGeometry(w, h), m, x, y + h / 2, z),
    inner: (x = 0, y = 0, z = 0) => {
      const g = new THREE.Group();
      g.position.set(x, y, z);
      group.add(g);
      return into(g);
    },
  };
};

/** Shows part of a picture (fractions from its top left) on a plane. */
const crop = (geometry, u0, v0, u1, v1) => {
  const { uv } = geometry.attributes;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, u0 + uv.getX(i) * (u1 - u0), 1 - v1 + uv.getY(i) * (v1 - v0));
  return geometry;
};
/** The customer's text or logo, on a plain background or see-through. */
const sign = (o, w, h, { back, color, fallback, fill }) =>
  image(painted(w, h, 900, (c) => {
    if (back) rect(c, back, 0, 0, w, h);
    const p = fill ? 0 : 0.08;
    brand(c, { art: o.art, place: o.place, size: o.size, text: o.text || (o.art ? "" : fallback) }, w * p, h * p, w * (1 - 2 * p), h * (1 - 2 * p), color);
  }), back ? {} : { transparent: true, alphaTest: 0.05 });

/* ── Cabinets, TV units, kitchens, wardrobes ──────────────── */

const flutes = (color) => texture(painted(2.6, 2.6, 32, (c) => {
  rect(c, dark(color, 0.55), 0, 0, 2.6, 2.6);
  rect(c, across(c, 0, 2.2, light(color, 0.2), color, dark(color, 0.35)), 0, 0, 2.2, 2.6);
}), true);

/** A board's surface: smooth paint for MDF and aluminium, grain for melamine and plywood. */
const board = (once, color, material) => (material === "mdf" || material === "aluminium" ? once(`paint${color}`, () => matt(color, { roughness: 0.42 })) : once(color, () => woody(color)));
const glassOf = (once, kind = "clear") =>
  once(`glass${kind}`, () => ({ frosted: clear(0.78, "#EEF2F3"), tinted: clear(0.62, "#3A3E44"), bronze: clear(0.5, "#8A5A2E"), fluted: clear(0.6, "#E4ECEE") })[kind] || clear(0.16));

const frontModel = (root, p, W, H, moves, once) => {
  const { w, h, d, color, opens } = p;
  const [x, y] = [p.x + w / 2, H - p.y - h];
  const wood = board(once, color, p.material);
  const gap = 0.25;
  const [hx, hy] = { left: [p.x, y], right: [p.x + w, y], up: [x, y + h], down: [x, y] }[opens] || [x, y];
  const leaf = root.inner(hx, hy, p.z);
  const [lx, ly] = [x - hx, y - hy + gap];
  const [fw, fh] = [w - 2 * gap, h - 2 * gap];
  const border = (t, deep, z) => {
    for (const s of [-1, 1]) leaf.box(t, fh, deep, wood, lx + s * (fw / 2 - t / 2), ly, z);
    for (const at of [0, fh - t]) leaf.box(fw - 2 * t, t, deep, wood, lx, ly + at, z);
  };
  const alu = p.material === "aluminium";
  if (p.look === "glass") {
    if (alu) {
      const frameMetal = once("alu", () => metal("#B9BEC3"));
      for (const s of [-1, 1]) leaf.box(2, fh, d, frameMetal, lx + s * (fw / 2 - 1), ly, d / 2);
      for (const at of [0, fh - 2]) leaf.box(fw - 4, 2, d, frameMetal, lx, ly + at, d / 2);
    } else border(3, d, d / 2);
    leaf.box(fw - (alu ? 4 : 6), fh - (alu ? 4 : 6), 0.5, glassOf(once, p.glass), lx, ly + (alu ? 2 : 3), d / 2);
  } else if (p.look === "mirror") {
    leaf.box(fw, fh, d - 0.4, wood, lx, ly, d / 2 - 0.2);
    leaf.box(fw - 5, fh - 5, 0.4, once("mirror", mirror), lx, ly + 2.5, d - 0.1);
  } else {
    leaf.box(fw, fh, d, wood, lx, ly, d / 2);
    if (alu) {
      const frameMetal = once("alu", () => metal("#B9BEC3"));
      for (const s of [-1, 1]) leaf.box(1.6, fh, d + 0.6, frameMetal, lx + s * (fw / 2 - 0.8), ly, d / 2);
      for (const at of [0, fh - 1.6]) leaf.box(fw, 1.6, d + 0.6, frameMetal, lx, ly + at, d / 2);
    }
    if (p.look === "shaker") border(Math.min(w, h) * 0.14, 0.8, d + 0.4);
    if (p.look === "fluted")
      leaf.add(crop(new THREE.PlaneGeometry(fw, fh), 0, 0, Math.round(fw / 2.6), 1), once(`flutes${color}`, () => matt("#FFFFFF", { map: flutes(color) })), lx, ly + fh / 2, d + 0.05);
  }
  const handle = handleOf(p);
  if (handle) {
    const [ax, ay, aw, ah] = handle;
    const m = once(`handle${p.handle}`, () => metal(handleColors[p.handle]));
    const [cx, cy] = [ax + aw / 2 - hx, H - ay - ah / 2 - hy];
    leaf.box(aw, ah, 1.2, m, cx, cy - ah / 2, d + 2.4);
    for (const s of [-0.4, 0.4]) leaf.box(1, 1, 2, m, cx + (aw > ah ? s * aw : 0), cy + (aw > ah ? 0 : s * ah) - 0.5, d + 1);
  }
  if (opens === "drawer") {
    const pale = light(color, 0.2);
    const tray = once(pale, () => woody(pale));
    const [tw, th] = [w - 6, h * 0.6];
    for (const s of [-1, 1]) leaf.box(1.2, th, p.deep, tray, (s * tw) / 2, 2, -p.deep / 2);
    leaf.box(tw, 1.2, p.deep, tray, 0, 2, -p.deep / 2);
    leaf.box(tw, th, 1.2, tray, 0, 2, -p.deep);
  }
  const g = leaf.group;
  if (p.stays) return;
  const way = p.way || (p.x + 2 * w <= W + 1 ? 1 : -1);
  const swing = p.hinge === "wide" ? 0.9 : 0.58;
  moves.push((t) => {
    if (opens === "left") g.rotation.y = -t * PI * swing;
    else if (opens === "right") g.rotation.y = t * PI * swing;
    else if (opens === "up") g.rotation.x = -t * PI * 0.5;
    else if (opens === "down") g.rotation.x = t * PI * 0.22;
    else if (opens === "drawer") g.position.z = p.z + t * p.deep * 0.7;
    else if (!p.track) g.position.x = hx + t * way * w * 0.92;
  });
};

/** `once(key, make)` shares one material between all the parts that use it. */
const joineryModel = (root, parts, W, H, moves, once) => {
  const steel = once("steel", () => metal(STEEL));
  for (const p of parts) {
    const { k, w, h, d, color } = p;
    const [x, y, z] = [p.x + w / 2, H - p.y - h, p.z + d / 2];
    if (k === "front") frontModel(root, p, W, H, moves, once);
    else if (k === "body") {
      const [m, t] = [board(once, color, p.material), 1.8];
      for (const s of [-1, 1]) root.box(t, h, d, m, x + s * (w / 2 - t / 2), y, z);
      for (const at of [0, h - t]) root.box(w - 2 * t, t, d, m, x, y + at, z);
      root.box(w - 2 * t, h - 2 * t, 0.8, m, x, y + t, p.z + 0.4);
    } else if (k === "block" || (k === "panel" && p.solid)) {
      const m = p.metal ? steel : p.stone ? once(`stone${color}`, () => matt(color, { roughness: 0.25 })) : p.prop ? once(`matt${color}`, () => matt(color)) : board(once, color, p.material);
      root.box(w, h, d, m, x, y, z);
    } else if (k === "panel") {
      root.box(w, h, d / 2, once(`gap${color}`, () => matt(dark(color, 0.6))), x, y, p.z + d / 4);
      const n = Math.max(Math.floor(w / 6), 1);
      for (let i = 0; i < n; i++) root.box(4.4, h, d / 2, once(color, () => woody(color)), p.x + ((i + 0.5) * w) / n, y, p.z + d * 0.75);
    } else if (k === "tv") {
      root.box(w, h, d, once("tv", () => matt("#0E0F12", { roughness: 0.3 })), x, y, z);
      root.sheet(w - 2, h - 2, once("screen", () => matt("#1B2230", { roughness: 0.12, metalness: 0.4 })), x, y + 1, p.z + d + 0.1);
    } else if (k === "glow") root.box(w, h, 1.5, once("glow", glow), x, y, p.z);
    else if (k === "vase") {
      const m = once(`vase${color}`, () => matt(color, { roughness: 0.4 }));
      root.tube(w * 0.3, h * 0.6, m, x, y, z, w * 0.45);
      root.tube(w * 0.45, h * 0.25, m, x, y + h * 0.6, z, w * 0.18);
      root.tube(w * 0.18, h * 0.15, m, x, y + h * 0.85, z, w * 0.24);
    } else if (k === "sink" && p.round) {
      const bowl = once("bowl", () => matt("#FBFBFA", { roughness: 0.15, side: THREE.DoubleSide }));
      const outline = [[0, 0], [0.55, 0], [0.9, 0.5], [1, 1], [0.94, 1], [0.84, 0.5], [0.5, 0.12], [0, 0.1]].map(([a, b]) => new THREE.Vector2(a, b));
      root.add(new THREE.LatheGeometry(outline, 40), bowl, x, y, z).scale.set(w / 2, h, d / 2);
    } else if (k === "sink") {
      root.box(w, h, d, steel, x, y, z);
      root.box(w - 4, h, d - 4, once("drain", () => matt("#63686E", { roughness: 0.4, metalness: 0.5 })), x, y + 0.1, z);
    } else if (k === "tap") {
      root.tube(1.2, h - 7, steel, x, y, z);
      root.add(new THREE.TorusGeometry(7, 1.1, 10, 24, PI), steel, x, y + h - 7, z + 7).rotation.y = PI / 2;
      root.tube(1.1, 4, steel, x, y + h - 11, z + 14);
    } else if (k === "oven") {
      const black = once("oven", () => matt("#17181C", { roughness: 0.2 }));
      const eh = Math.min(h, 60);
      const face = p.z + d;
      root.box(w, h, d - 1, once("case", () => matt("#3A3D43")), x, y, z - 0.5);
      root.box(w - 1, eh * 0.18, 1.5, steel, x, y + h - eh * 0.18, face - 0.2);
      root.box(w - 1, eh * 0.78, 1.5, black, x, y + h - eh * 0.98, face - 0.2);
      root.box(w * 0.75, 1.6, 1.6, steel, x, y + h - eh * 0.27, face + 3);
      for (const t of [-0.32, -0.16, 0.16, 0.32]) root.add(new THREE.CylinderGeometry(1.7, 1.7, 2, 20), black, x + w * t, y + h - eh * 0.09, face + 1.3).rotation.x = PI / 2;
    } else if (k === "hob") {
      root.box(w, h + 0.2, d, once("hob", () => matt("#101114", { roughness: 0.1 })), x, y, z);
      for (const a of [-1, 1]) for (const b of [-1, 1]) root.add(new THREE.TorusGeometry(Math.min(w, d) * 0.16, 0.25, 8, 36), steel, x + a * w * 0.24, y + h + 0.25, z + b * d * 0.25).rotation.x = PI / 2;
    } else if (k === "stool") {
      const m = once("legs", () => metal(BLACK));
      root.tube(w / 2, 5, once("seat", () => woody("#8A5A3A")), x, y + h - 5, z);
      for (const a of [-1, 1]) for (const b of [-1, 1]) root.rod([x + a * 9, y + h - 5, z + b * 9], [x + a * 16, y, z + b * 16], 1.1, m);
    } else if (k === "run") {
      const side = root.inner(p.x, 0, p.z);
      side.group.rotation.y = -PI / 2;
      joineryModel(side, p.parts, Infinity, H, moves, once);
    }
  }
};

/* ── Rooms: walls, floors and ceilings ────────────────────── */

const surfaceModel = (g, name, w, h, o, flat) => {
  const map = image(flat(), { side: THREE.DoubleSide });
  const plaster = matt("#ECE8E0", { side: THREE.DoubleSide });
  const skirting = matt("#FBFAF7");
  if (name === "wall") {
    const d = Math.min(w * 0.7, 350);
    const slats = o.style === "slats" && !o.grid;
    if (slats) {
      g.box(w, h, 1, matt(dark(o.color, 0.7)), 0, 0, -0.5);
      const m = woody(o.color);
      for (let x = 2.8; x < w; x += 8) g.box(5.6, h, 3, m, x - w / 2, 0, 1.5);
    } else g.sheet(w, h, map);
    g.sheet(d, h, plaster, -w / 2, 0, d / 2).rotation.y = PI / 2;
    g.box(w, 2, d, woody("#B99A74"), 0, -2, d / 2);
    g.box(w, 8, 1.5, skirting, 0, 0, slats ? 3.8 : 0.8);
    return;
  }
  const high = name === "ceiling" ? 280 : 250;
  const walls = (inset) => [[w, 0, -h / 2 + inset, 0], [h, -w / 2 + inset, 0, PI / 2]];
  for (const [len, x, z, turn] of walls(0)) g.sheet(len, high, plaster, x, 0, z).rotation.y = turn;
  if (name === "floor") {
    g.add(new THREE.PlaneGeometry(w, h), map, 0, 0.2, 0).rotation.x = -PI / 2;
    for (const [len, x, z, turn] of walls(0.7)) g.box(len, 9, 1.2, skirting, x, 0, z).rotation.y = turn;
    return;
  }
  // The drawn picture faces down. Its middle is raised to make the cove.
  const panel = (x0, y0, x1, y1, up) =>
    g.add(crop(new THREE.PlaneGeometry((x1 - x0) * w, (y1 - y0) * h), x0, y0, x1, y1), map, ((x0 + x1) / 2 - 0.5) * w, high + up, ((y0 + y1) / 2 - 0.5) * -h).rotation.x = PI / 2;
  if (o.style === "grid" || o.grid) {
    panel(0, 0, 1, 1, 0);
    return;
  }
  const edge = Math.min(w, h) * 0.17;
  const [a, b] = [edge / w, edge / h];
  panel(0, 0, 1, b, 0);
  panel(0, 1 - b, 1, 1, 0);
  panel(0, b, a, 1 - b, 0);
  panel(1 - a, b, 1, 1 - b, 0);
  panel(a, b, 1 - a, 1 - b, 14);
  const [iw, ih] = [w - 2 * edge, h - 2 * edge];
  const side = matt(light(o.color, 0.2));
  const strip = glow("#FFDCA0");
  for (const [bw, bd, x, z] of [[iw, 1, 0, -ih / 2], [iw, 1, 0, ih / 2], [1, ih, -iw / 2, 0], [1, ih, iw / 2, 0]]) {
    g.box(bw, 14, bd, side, x, high, z);
    if (o.style === "cove") g.box(bw === 1 ? 2 : bw, 4, bd === 1 ? 2 : bd, strip, x, high + 2, z);
  }
};

/* ── Windows, doors, glass and metal ──────────────────────── */

const smooth = (t) => t * t * (3 - 2 * t);
const between = (t, a, b) => smooth(Math.min(Math.max((t - a) / (b - a), 0), 1));

/** A hanging cloth. `tie` gathers it towards its left (-1) or right (1) edge. */
const pleats = (g, w, h, color, { x = 0, y = 0, z = 0, tie, opacity } = {}) => {
  const geometry = new THREE.PlaneGeometry(w, h, Math.max(Math.round(w * 1.2), 12), 30);
  const at = geometry.attributes.position;
  for (let i = 0; i < at.count; i++) {
    const px = at.getX(i);
    const t = 0.5 - at.getY(i) / h;
    at.setZ(i, Math.sin(((px + w / 2) / 11) * 2 * PI) * 3.2 * (0.7 + t * 0.4));
    if (tie) {
      const edge = (tie * w) / 2;
      at.setX(i, edge + (px - edge) * (1 - 0.68 * between(t, 0.1, 0.62) + 0.3 * between(t, 0.62, 1)));
    }
  }
  geometry.computeVertexNormals();
  return g.add(geometry, cloth(color, opacity ? { transparent: true, opacity, depthWrite: false } : {}), x, y + h / 2, z);
};

const curtainModel = (g, w, h, d, { style, color, open, grid }) => {
  if (grid) {
    for (const q of cellSpots(grid, w, h)) curtainModel(g.inner(q.x, q.y, 0), q.w, q.h, d, { style: q.type, color: q.color || color, open });
    return;
  }
  const half = open === "half";
  if (["wave", "sheer", "tied"].includes(style)) {
    const rod = metal("#4A4A4E");
    g.rod([-w / 2 - 8, h - 2, 0], [w / 2 + 8, h - 2, 0], 1.6, rod);
    for (const s of [-1, 1]) {
      g.ball(3, rod, s * (w / 2 + 9), h - 5, 0);
      const pw = w * (style === "sheer" ? 0.2 : half ? 0.27 : 0.5) * (style === "tied" ? 0.85 : 1);
      pleats(g, pw, h - 5, color, { x: s * (w / 2 - pw / 2), z: 1, tie: style === "tied" && s });
      if (style === "tied") g.soft(pw * 0.36, 5, 10, matt(dark(color, 0.4)), s * (w / 2 - pw * 0.16), h * 0.38 - 2, 1, 2);
    }
    if (style === "sheer") pleats(g, w, h - 6, "#FFFFFF", { z: -5, opacity: 0.45 });
    return;
  }
  const head = coat(light(color, 0.2));
  if (style === "roller") {
    const drop = (h - 8) * (half ? 0.5 : 1);
    g.add(new THREE.CylinderGeometry(4, 4, w, 28), head, 0, h - 4, 0).rotation.z = PI / 2;
    g.box(w - 3, drop, 0.4, cloth(color), 0, h - 4 - drop, 3.6);
    g.box(w - 3, 2.5, 1.5, coat(dark(color, 0.3)), 0, h - 5 - drop, 3.6);
  } else if (style === "venetian") {
    g.box(w, 5, 6, head, 0, h - 5, 0);
    const m = coat(color);
    for (let y = h - 10; y > 4; y -= 5) g.box(w, 0.35, 5, m, 0, y, 0).rotation.x = half ? 0.25 : 1.15;
    for (const s of [-0.35, 0.35]) g.box(0.6, h - 8, 0.4, matt(dark(color, 0.3)), w * s, 2, 2.6);
    g.box(w, 2, 5, head);
  } else {
    g.box(w, 5, 6, coat("#D9D9DB"), 0, h - 5, 0);
    const m = cloth(color);
    for (let x = 4.5; x < w; x += 8.2) g.box(8.9, h - 7, 0.3, m, x - w / 2, 2, 0).rotation.y = half ? 1.05 : 0.14;
  }
};

/** Panes in a frame, one group each so they can slide or swing. */
const glazing = (g, w, h, n, t, d, color, opacity) => {
  const [m, glass] = [coat(color), clear(opacity)];
  const pw = w / n;
  return Array.from({ length: n }, (_, i) => {
    const p = g.inner(-w / 2 + i * pw, 0, 0);
    for (const x of [t / 2, pw - t / 2]) p.box(t, h, d, m, x);
    for (const y of [0, h - t]) p.box(pw - 2 * t, t, d, m, pw / 2, y);
    p.box(pw - 2 * t, h - 2 * t, 0.8, glass, pw / 2, t);
    return p;
  });
};

/** Every cell of a grid, with its middle and bottom measured as the 3D shapes are. */
const cellSpots = (grid, w, h) => boxes(grid, [0, 0, w, h]).filter((q) => q.type !== "space").map((q) => ({ ...q, x: q.x + q.w / 2 - w / 2, y: h - q.y - q.h }));

/** One pane or panel of a door, window or glass wall. `t` is the width of its frame. */
const openingModel = (g, { c, x, y, w, h, type, n }, d, color, t, moves) => {
  const m = coat(color);
  const side = { left: -1, right: 1 }[type] || 0;
  const leaf = g.inner(x + (side * w) / 2, y, 0);
  const cx = (-side * w) / 2;
  const deep = Math.max(d * 0.4, 1.4);
  for (const s of [-1, 1]) leaf.box(t, h, deep, m, cx + s * (w / 2 - t / 2));
  for (const at of [0, h - t]) leaf.box(w - 2 * t, t, deep, m, cx, at);
  const [iw, ih] = [w - 2 * t, h - 2 * t];
  if (type === "solid") {
    leaf.box(iw, ih, deep * 0.7, m, cx, t);
    const edge = Math.min(14, iw * 0.14, ih * 0.14);
    for (const s of [-1, 1]) leaf.box(iw - 2 * edge, ih - 2 * edge, deep * 0.3, coat(dark(color, 0.12)), cx, t + edge, s * deep * 0.35);
  } else if (type === "louvre") for (let at = t + 3; at < h - t - 3; at += 6) leaf.box(iw, 0.8, Math.max(deep, 5), m, cx, at).rotation.x = 0.7;
  else {
    const material = type === "mirror" ? mirror() : type === "frosted" ? clear(0.85, "#F2F6F7") : clear(0.24);
    leaf.box(iw, ih, 0.8, material, cx, t);
  }
  if (type === "panes") {
    const cols = n || usualCount("panes", w, h);
    const rows = Math.max(Math.round(h / (w / cols) / 1.2), 1);
    for (let i = 1; i < cols; i++) leaf.box(2.4, ih, deep * 0.8, m, cx - w / 2 + (i * w) / cols, t);
    for (let i = 1; i < rows; i++) leaf.box(iw, 2.4, deep * 0.8, m, cx, (i * h) / rows);
  }
  const steel = metal(STEEL);
  const long = Math.min(h * 0.22, 40);
  const { group } = leaf;
  if (side) {
    for (const s of [-1, 1]) leaf.box(2.4, long, 2.4, steel, cx - side * (w / 2 - t - 3), (h - long) / 2, s * (deep / 2 + 2));
    moves.push((k) => { group.rotation.y = side * k * 1.4; });
  } else if (type === "top") {
    leaf.box(Math.min(w * 0.3, 14), 2, 2, steel, 0, h - t - 3, deep / 2 + 1);
    moves.push((k) => { group.rotation.x = k * 0.35; });
  } else if (type === "slide") {
    // Slides towards its neighbour, on a track of its own.
    const odd = c % 2;
    leaf.box(2, long, 2, steel, (odd ? 1 : -1) * (w / 2 - t - 3), (h - long) / 2, deep / 2 + 1);
    group.position.z = (odd ? -1 : 1) * deep * 0.55;
    if (!odd) moves.push((k) => { group.position.x = x + k * w * 0.9; });
  }
};

const doorModel = (g, w, h, d, { style, color, grid }, flat, moves) => {
  const outer = coat(color);
  const steel = metal(STEEL);
  for (const s of [-1, 1]) g.box(6, h + 6, d + 4, outer, s * (w / 2 + 3));
  g.box(w, 6, d + 4, outer, 0, h);
  if (grid) {
    for (const q of cellSpots(grid, w, h)) openingModel(g, q, d, q.color || color, 5, moves);
    return;
  }
  if (style === "window" || style === "glazed") {
    const n = Math.max(Math.round(w / (style === "window" ? 75 : 95)), 1);
    if (style === "window") g.box(w + 20, 4, d + 14, matt("#E9E5DC"), 0, -4, 4);
    glazing(g, w, h, n, 6, d * 0.4, color, 0.24).forEach((p, i) => {
      const odd = i % 2;
      p.box(2.4, h * 0.2, 3, steel, odd ? 3 : w / n - 3, h * 0.4, d * 0.3);
      if (n === 1) {
        moves.push((t) => { p.group.rotation.y = -t * 1.4; });
        return;
      }
      // Sliding panes run on two tracks.
      const x = p.group.position.x;
      p.group.position.z = (odd ? -1 : 1) * d * 0.22;
      if (!odd) moves.push((t) => { p.group.position.x = x + (i + 1 < n ? 1 : -1) * t * (w / n) * 0.9; });
    });
    return;
  }
  const n = w > 130 ? 2 : 1;
  const lw = w / n;
  const picture = image(flat(), { roughness: 0.5 });
  const gold = metal(GOLD);
  for (let i = 0; i < n; i++) {
    const s = i ? -1 : 1; // the second leaf hangs on the right
    const leaf = g.inner((-s * w) / 2, 0, 0);
    leaf.box(lw - 0.6, h - 0.6, 4.5, outer, (s * lw) / 2, 0.3);
    for (const side of [1, -1]) {
      const face = leaf.add(crop(new THREE.PlaneGeometry(lw - 0.6, h - 0.6), i / n, 0, (i + 1) / n, 1), picture, (s * lw) / 2, h / 2, side * 2.35);
      if (side < 0) face.rotation.y = PI;
      leaf.box(11, 1.8, 1.8, gold, s * (lw - 13), h * 0.46, side * 6);
    }
    leaf.add(new THREE.CylinderGeometry(1.1, 1.1, 12, 14), gold, s * (lw - 9), h * 0.46 + 0.9, 0).rotation.x = PI / 2;
    moves.push((t) => { leaf.group.rotation.y = -s * t * 1.5; });
  }
};

const glassModel = (g, w, h, d, { style, color, grid }, flat, moves) => {
  const m = coat(color);
  if (grid) {
    const framed = style === "framed" || style === "mirror";
    for (const q of cellSpots(grid, w, h)) openingModel(g, q, d, q.color || color, framed ? 4 : 1, moves);
    return;
  }
  if (style === "mirror") {
    g.box(w, h, 2, matt(dark(color, 0.3)));
    g.box(w - 6, h - 6, 0.6, mirror(), 0, 3, 1.1);
    for (const s of [-1, 1]) g.box(4, h, 3.6, m, s * (w / 2 - 2), 0, 1);
    for (const y of [0, h - 4]) g.box(w - 8, 4, 3.6, m, 0, y, 1);
    return;
  }
  const steel = metal(STEEL);
  const n = Math.max(Math.round(w / 100), 1);
  const pw = w / n;
  if (style === "framed") {
    const panes = glazing(g, w, h, n, 4, d, color, 0.2);
    for (const p of panes) for (const y of [h * 0.33, h * 0.66]) p.box(pw, 2.5, d * 0.8, m, pw / 2, y);
    const door = panes[Math.floor((n - 1) / 2)];
    door.box(2.4, h * 0.14, 8, steel, pw - 7, h * 0.4);
    moves.push((t) => { door.group.rotation.y = -t * 1.4; });
    return;
  }
  g.box(w, 3, d + 1, m, 0, h - 3);
  g.box(w, 1.5, d + 1, m);
  const [glass, frost] = [clear(style === "shower" ? 0.16 : 0.22), clear(0.85, "#F2F6F7")];
  for (let i = 0; i < n; i++) {
    const p = g.inner(-w / 2 + i * pw, 0, 0);
    p.box(pw - 0.5, h - 4.5, 1, glass, pw / 2, 1.5);
    if (style === "frosted") p.box(pw - 0.5, h * 0.44, 1.2, frost, pw / 2, h * 0.28);
    if (i) continue;
    for (const s of [1, -1]) p.box(2, h * 0.2, 2, m, pw - 9, h * 0.4, s * 4);
    for (const y of [0.12, 0.8]) p.box(8, 9, 2.6, m, 4, h * y);
    moves.push((t) => { p.group.rotation.y = -t * 1.4; });
  }
  if (style === "shower") {
    g.box(1, h - 4, 90, glass, w / 2, 2, -45);
    g.box(w, 3, 92, matt("#F3F3F1", { roughness: 0.3 }), 0, -3, -45);
  }
};

/** Crossed wires filling w by h. */
const wires = (g, w, h, m, x, y) => {
  for (let i = -h; i < w; i += 9)
    for (const up of [true, false]) {
      // Each wire is cut where it meets the sides.
      const [from, to] = [Math.max(i, 0), Math.min(i + h, w)];
      if (to - from < 1) continue;
      const at = (v) => y + (up ? v - i : h - (v - i));
      g.rod([x - w / 2 + from, at(from), 0], [x - w / 2 + to, at(to), 0], 0.35, m);
    }
};

const gatePanel = (leaf, { x, y, w, h, type }, d, color, gold) => {
  const m = coat(color);
  for (const s of [-1, 1]) leaf.box(5, h, d, m, x + s * (w / 2 - 2.5), y);
  for (const at of [0, h - 5]) leaf.box(w - 10, 5, d, m, x, y + at);
  const [iw, ih] = [w - 10, h - 10];
  if (type === "bars") {
    const n = Math.max(Math.round(w / 13), 2);
    const bar = new THREE.CylinderGeometry(1.2, 1.2, h, 10);
    const spike = new THREE.ConeGeometry(2.4, 9, 10);
    const hoop = new THREE.TorusGeometry(4, 0.6, 8, 24);
    for (let i = 1; i < n; i++) {
      const at = x - w / 2 + (i * w) / n;
      leaf.add(bar, m, at, y + h / 2, 0);
      leaf.add(spike, m, at, y + h + 4, 0);
      leaf.add(hoop, m, at, y + h / 2, 0);
    }
  } else if (type === "slats") {
    const n = Math.max(Math.round(ih / 14), 1);
    for (let i = 0; i < n; i++) leaf.box(iw, (ih / n) * 0.82, d / 2, m, x, y + 5 + (i * ih) / n);
  } else if (type === "mesh") wires(leaf, iw, ih, m, x, y + 5);
  else {
    leaf.box(iw, ih, 1.2, m, x, y + 5);
    const raised = coat(dark(color, 0.2));
    const panels = h > 120 ? [[0.06, 0.42], [0.54, 0.38]] : [[0.12, 0.76]];
    for (const side of [1, -1])
      for (const [at, ph] of panels) {
        leaf.box(iw - 24, h * ph, 1.2, raised, x, y + h * at, side * 1.2);
        leaf.add(new THREE.TorusGeometry(Math.min(iw, h * ph) * 0.24, 1, 10, 40), gold, x, y + h * (at + ph / 2), side * 2.4);
      }
  }
};

const gateModel = (g, w, h, d, { style, color, grid }, flat, moves) => {
  const gold = metal(GOLD);
  for (const s of [-1, 1]) {
    g.box(30, h + 25, 30, matt("#E6D9C0"), s * (w / 2 + 16));
    g.box(36, 6, 36, matt("#C9B997"), s * (w / 2 + 16), h + 25);
  }
  const cells = cellSpots(grid || startGrid("gate", style, w, h), w, h);
  // It opens in two where a join runs from top to bottom near the middle.
  const joins = cells.map((q) => q.x + q.w / 2).filter((x) => Math.abs(x) < w * 0.3 && cells.every((q) => x <= q.x - q.w / 2 + 0.1 || x >= q.x + q.w / 2 - 0.1));
  const join = joins.sort((a, b) => Math.abs(a) - Math.abs(b))[0];
  const leaves = join === undefined ? [[-1, w / 2]] : [[-1, join], [1, join]];
  for (const [side, edge] of leaves) {
    const hinge = (side * w) / 2;
    const leaf = g.inner(hinge, 2, 0);
    for (const q of cells)
      if (leaves.length === 1 || (q.x - join) * side > 0) gatePanel(leaf, { ...q, x: q.x - hinge, h: q.h - (q.y + q.h > h - 1 ? 10 : 0) }, d, q.color || color, gold);
    leaf.box(2.4, 22, 5, gold, edge - hinge + side * 12, h * 0.42, d / 2 + 2);
    moves.push((t) => { leaf.group.rotation.y = side * t * 1.45; });
  }
};

const railingModel = (g, w, h, d, { style, color, grid, cell }) => {
  if (grid) {
    for (const q of cellSpots(grid, w, h)) railingModel(g.inner(q.x, q.y, 0), q.w, q.h, d, { style: q.type, color: q.color || color, cell: true });
    return;
  }
  const [m, steel] = [coat(color), metal(STEEL)];
  const posts = cell ? 1 : Math.max(Math.round(w / 110), 1);
  for (let i = 0; i <= posts; i++) {
    const x = Math.min(Math.max((i * w) / posts - w / 2, -w / 2 + 2.5), w / 2 - 2.5);
    g.box(5, h - 4, d, m, x);
    g.box(12, 1.2, 12, m, x);
    if (style === "glass" && i < posts) g.box(w / posts - 8, h - 18, 1.2, clear(0.28), x + w / posts / 2, 8);
  }
  g.soft(w + 4, 4.5, d + 2, style === "glass" ? steel : m, 0, h - 4.5, 0, 2);
  if (style === "slats") for (let y = 8; y < h - 14; y += 13) g.box(w, 9, 2, m, 0, y);
  if (style === "solid") g.box(w, h - 8, 1.6, m, 0, 4);
  if (style === "mesh") wires(g, w, h - 9, m, 0, 5);
  if (style === "cable") for (let y = 12; y < h - 8; y += 11) g.rod([-w / 2, y, 0], [w / 2, y, 0], 0.4, steel);
  if (style === "bars") {
    g.box(w, 3, d * 0.7, m, 0, 6);
    for (let x = 10; x < w - 4; x += 11) g.tube(0.9, h - 12, m, x - w / 2, 8);
  }
};

/* ── Furniture ────────────────────────────────────────────── */

const sofaModel = (g, w, h, d, o) => {
  const { style, color } = o;
  const loose = howMany(o, "cushions", w, h);
  const [m, pale, deeper] = [cloth(color), cloth(light(color, 0.08)), cloth(dark(color, 0.14))];
  if (style === "majlis") {
    const n = howMany(o, "seats", w, h);
    const deep = Math.min(d, 90);
    const gold = cloth("#D9BE86");
    g.soft(w, h * 0.18, deep, deeper, 0, 0, 0, 4);
    g.soft(w, h * 0.26, deep, pale, 0, h * 0.18, 0, 6);
    for (let i = 0; i < n; i++) g.soft(w / n - 1, h * 0.58, 20, m, -w / 2 + ((i + 0.5) * w) / n, h * 0.42, -deep / 2 + 10, 6);
    for (let i = 1; i <= loose; i++) g.soft(24, 24, 22, gold, -w / 2 + (i * w) / (loose + 1), h * 0.44, -deep / 2 + 32, 5);
    return;
  }
  const corner = style === "corner";
  const arm = Math.min(w * 0.09, 22);
  const deep = corner ? Math.min(d, 95) : d;
  const seats = howMany(o, "seats", w, h);
  const sw = (w - 2 * arm) / seats;
  const back = -d / 2;
  const feet = woody("#3A2A20");
  for (const s of [-1, 1]) for (const z of [8, deep - 8]) g.tube(2, 8, feet, s * (w / 2 - 10), 0, back + z);
  g.soft(w - 2, h * 0.28, deep - 2, deeper, 0, 7, back + deep / 2, 5);
  g.soft(w - arm, h * 0.82, 22, m, 0, h * 0.18, back + 11, 8);
  for (let i = 0; i < seats; i++) {
    const x = -w / 2 + arm + (i + 0.5) * sw;
    const chaise = corner && i === seats - 1;
    const len = (chaise ? d : deep) - 24;
    if (chaise && d > deep) g.soft(sw + arm, h * 0.28, d - deep + 10, deeper, x + arm / 2, 7, back + deep + (d - deep) / 2 - 5, 5);
    g.soft((chaise ? sw + arm : sw) - 1, h * 0.2, len, pale, chaise ? x + arm / 2 : x, 7 + h * 0.27, back + 22 + len / 2, 7);
    g.soft(sw - 3, h * 0.46, 18, m, x, 7 + h * 0.44, back + 28, 9).rotation.x = -0.16;
  }
  for (const s of corner ? [-1] : [-1, 1]) g.soft(arm, h * 0.62, deep, m, s * (w / 2 - arm / 2), 7, back + deep / 2, 8);
  const pillow = cloth(light(color, 0.45));
  const reach = w / 2 - arm - 24;
  for (let i = 0; i < loose; i++) {
    const s = loose > 1 ? (2 * i) / (loose - 1) - 1 : -1;
    g.soft(38, 38, 13, pillow, s * reach, 7 + h * 0.47, back + 44, 6).rotation.set(-0.3, s * -0.25, 0);
  }
};

const bedModel = (g, w, h, d, o) => {
  const { style, color } = o;
  const [cols, rows, pillows] = ["headCols", "headRows", "pillows"].map((key) => howMany(o, key, w, h));
  const m = cloth(color);
  const back = -d / 2;
  g.soft(w, h, 12, m, 0, 0, back + 6, 5);
  if (style === "panel")
    for (let i = 0; i < cols; i++) for (let r = 0; r < rows; r++) g.soft(w / cols - 1.5, (h - 34) / rows - 1, 7, m, -w / 2 + ((i + 0.5) * w) / cols, 30 + (r * (h - 34)) / rows, back + 13, 3);
  if (style === "tufted") {
    const button = new THREE.SphereGeometry(1, 20, 14);
    for (let r = 0; r < rows; r++) for (let x = r % 2 ? 22 : 11; x < w - 5; x += 22) g.add(button, m, x - w / 2, h - 14 - r * 13, back + 11).scale.set(12, 8.5, 5);
  }
  const feet = woody("#2F231B");
  for (const s of [-1, 1]) for (const z of [back + 22, d / 2 - 12]) g.box(7, 10, 7, feet, s * (w / 2 - 10), 0, z);
  const white = matt("#FBF9F5");
  g.soft(w, 25, d - 12, m, 0, 9, 6, 4);
  g.soft(w - 6, 24, d - 20, white, 0, 32, 6, 8);
  g.soft(w - 2, 12, d * 0.62, cloth(light(color, 0.28)), 0, 46.5, d / 2 - d * 0.31 - 2, 5);
  g.soft(w - 1, 5, 24, white, 0, 54.5, d / 2 - d * 0.62 + 10, 2.4);
  const pillow = cloth(light(color, 0.35));
  const room = (w * 0.94) / Math.max(pillows, 1);
  const pw = Math.min(room * 0.9, w * 0.45);
  for (let i = 0; i < pillows; i++) {
    const x = w * -0.47 + (i + 0.5) * room;
    g.soft(pw, 14, 46, white, x, 56, back + 42, 7).rotation.x = 0.35;
    g.soft(pw * 0.7, 11, 34, pillow, x, 62, back + 60, 5).rotation.x = 0.55;
  }
};

const deskModel = (g, w, h, d, o, flat, moves) => {
  const { style, color } = o;
  const steel = metal("#3C3F44");
  if (style === "chair") {
    const m = cloth(color);
    const seat = h * 0.4;
    for (let i = 0; i < 5; i++) {
      const a = (i * 2 * PI) / 5 + 0.3;
      const [x, z] = [Math.cos(a) * w * 0.42, Math.sin(a) * w * 0.42];
      g.rod([0, 11, 0], [x, 7, z], 2, steel);
      g.ball(3, matt("#1B1C1F"), x, 0, z);
    }
    g.tube(2.6, seat - 12, steel, 0, 10);
    g.soft(w * 0.78, 9, d * 0.74, m, 0, seat, 2, 4.4);
    g.soft(w * 0.7, h * 0.48, 8, m, 0, h * 0.52, -d * 0.36, 4).rotation.x = -0.12;
    g.box(5, h * 0.2, 2.5, steel, 0, h * 0.4, -d * 0.37);
    for (const s of [-1, 1]) {
      g.box(3, 20, 3, steel, s * w * 0.42, seat);
      g.soft(6, 3, 28, matt("#2B2C30"), s * w * 0.42, seat + 20, 0, 1.4);
    }
    return;
  }
  const m = woody(color);
  g.box(w, 4, d, m, 0, h - 4);
  if (style === "meeting") {
    const legs = Math.max(howMany(o, "legs", w, h), 2);
    for (let i = 0; i < legs; i++) g.box(8, h - 4, d * 0.6, m, w * ((i * 0.68) / (legs - 1) - 0.34));
    g.box(w * 0.68, 14, 4, m, 0, h * 0.4);
    g.box(26, 0.8, 12, matt(BLACK), 0, h);
    return;
  }
  for (const s of [-1, 1]) {
    for (const z of [-1, 1]) g.box(4, h - 4, 4, steel, s * (w / 2 - 4), 0, z * (d / 2 - 4));
    g.box(3.9, 4, d - 8, steel, s * (w / 2 - 4));
  }
  g.box(w - 12, h * 0.45, 1.8, m, 0, h * 0.48, -d / 2 + 5);
  const rows = howMany(o, "drawers", w, h);
  if (!rows) return;
  const uw = Math.min(w * 0.27, 45);
  const uh = h * 0.75;
  const front = d / 2 - 9;
  for (const side of [1, -1].slice(0, howMany(o, "units", w, h))) {
    const x = side * (w / 2 - 8 - uw / 2);
    g.box(uw, uh, d - 16, matt(dark(color, 0.35)), x, h - 4 - uh, -1.5);
    for (let i = 0; i < rows; i++) {
      const drawer = g.inner(x, h - 4 - ((i + 1) * uh) / rows, front);
      drawer.box(uw - 0.6, uh / rows - 0.6, 2, m, 0, 0.3, 1);
      drawer.box(uw * 0.4, 1.2, 1.2, metal(STEEL), 0, uh / rows / 2, 3);
      drawer.box(uw - 5, uh / rows / 2, d - 24, matt(light(color, 0.2)), 0, 2, -(d - 24) / 2);
      moves.push((t) => { drawer.group.position.z = front + (t * (i + 1) * d) / (2 * rows); });
    }
  }
};

/* ── Outdoor ──────────────────────────────────────────────── */

const tentRoof = (g, tw, d, wall, high, x, color) => {
  // Four curved sides that meet at a peak.
  const outline = Array.from({ length: 14 }, (_, k) => {
    const t = k / 13;
    return new THREE.Vector2(Math.SQRT1_2 * (1 - t) + 0.004, (high - wall) * (t * 0.45 + 0.55 * t ** 3));
  });
  const roof = new THREE.LatheGeometry(outline, 4, PI / 4).toNonIndexed();
  roof.computeVertexNormals();
  g.add(roof, cloth(color), x, wall, 0).scale.set(tw, 1, d);
};

const shadeModel = (g, w, h, d, o) => {
  const { style, color } = o;
  if (style === "pergola") {
    const m = woody(color);
    for (const x of [-1, 1]) for (const z of [-1, 1]) g.box(14, h - 18, 14, m, x * (w / 2 - 20), 0, z * (d / 2 - 20));
    for (const z of [-1, 1]) g.box(w, 18, 7, m, 0, h - 30, z * (d / 2 - 20));
    const n = Math.max(howMany(o, "beams", w, h), 1);
    for (let i = 0; i <= n; i++) g.box(5, 12, d, m, -w / 2 + 6 + (i * (w - 12)) / n, h - 12);
    return;
  }
  if (style === "canopy") {
    const n = howMany(o, "bays", w, h);
    const cw = w / n;
    const m = metal("#8F959B");
    for (let i = 0; i <= n; i++) {
      const x = -w / 2 + i * cw;
      g.rod([x, 0, -d / 2 + 10], [x, h * 0.86, -d / 2 + 10], 5, m);
      g.rod([x, h * 0.55, -d / 2 + 10], [x, h * 0.84, d / 4], 3, m);
      g.rod([x, h * 0.86, -d / 2], [x, h * 0.82, d / 2], 3.5, m);
    }
    for (let i = 0; i < n; i++) {
      const geometry = new THREE.PlaneGeometry(cw, d, 24, 10);
      const at = geometry.attributes.position;
      for (let k = 0; k < at.count; k++) {
        const x = at.getX(k);
        const back = 0.5 - at.getY(k) / d;
        at.setXYZ(k, x, Math.cos((x / cw) * PI) * h * 0.13 - back * h * 0.04, (back - 0.5) * d);
      }
      geometry.computeVertexNormals();
      g.add(geometry, cloth(color), -w / 2 + (i + 0.5) * cw, h * 0.865, 0);
    }
    return;
  }
  const majlis = style === "majlis";
  const n = majlis ? 1 : howMany(o, "bays", w, h);
  const tw = w / n;
  const wall = h * 0.66;
  const [pole, gold] = [metal("#D8D9DB"), metal(GOLD)];
  const flaps = [cloth(light(color, 0.5)), cloth(dark(color, 0.1))];
  const count = Math.max(Math.round(tw / 25), 2);
  const flap = new THREE.CircleGeometry(tw / count / 2, 16, PI, PI);
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + (i + 0.5) * tw;
    tentRoof(g, tw, d, wall, h, x, color);
    g.ball(5, gold, x, h - 3, 0);
    for (const z of [-1, 1]) {
      for (const s of [-1, 1]) {
        g.tube(3.5, wall, pole, x + s * (tw / 2 - 3), 0, z * (d / 2 - 3));
        pleats(g, tw * 0.11, wall - 6, light(color, majlis ? 0.55 : 0.3), { x: x + s * tw * 0.44, z: z * (d / 2 - 8) });
      }
      for (let k = 0; k < count; k++) g.add(flap, flaps[k % 2], x - tw / 2 + ((k + 0.5) * tw) / count, wall, z * (d / 2 + 0.5));
    }
  }
  const lining = image(painted(w, wall, 700, (c) => {
    rect(c, light(color, 0.75), 0, 0, w, wall);
    if (majlis) for (let x = 0; x < w; x += 60) rect(c, color, x, 0, 30, wall);
  }), { side: THREE.DoubleSide });
  g.sheet(w - 6, wall, lining, 0, 0, -d / 2 + 3);
  if (majlis) {
    for (const s of [-1, 1]) g.sheet(d - 6, wall, lining, s * (w / 2 - 3), 0, 0).rotation.y = PI / 2;
    g.box(w - 16, 1.5, d - 16, matt("#6B2231"));
    sofaModel(g.inner(0, 0, -d / 2 + 48), w - 40, 75, 80, { style, color });
    for (const s of [-1, 1]) {
      const side = g.inner(s * (w / 2 - 48), 0, 40);
      side.group.rotation.y = (-s * PI) / 2;
      sofaModel(side, Math.max(d - 130, 80), 75, 80, { style, color });
    }
    return;
  }
  const [linen, seat] = [cloth("#F7F4EC"), matt("#FFFFFF")];
  const r = Math.min(tw, d) * 0.36;
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + (i + 0.5) * tw;
    g.tube(Math.min(tw, d) * 0.22, 74, linen, x);
    for (let a = 0; a < 6; a++) {
      const chair = g.inner(x + Math.cos((a * PI) / 3) * r, 0, Math.sin((a * PI) / 3) * r);
      chair.group.rotation.y = PI / 2 - (a * PI) / 3;
      chair.soft(38, 45, 38, seat, 0, 0, 0, 4);
      chair.soft(38, 45, 5, seat, 0, 42, 17, 2);
    }
  }
};

/* ── Events ───────────────────────────────────────────────── */

const stageModel = (g, w, h, d, o) => {
  const { style, color } = o;
  const floor = h * 0.13;
  const top = floor + 1;
  const back = -d / 2;
  g.box(w, floor, d, matt(dark(color, 0.25)));
  g.box(w, 1, d, matt(light(color, 0.35)), 0, floor);
  for (let i = 0; i < 2; i++) g.box(120, (floor * (i + 1)) / 3, 30, matt(dark(color, 0.35)), w * 0.3, 0, d / 2 + 45 - i * 30);
  pleats(g, w * 0.94, h - top, style === "wedding" ? light(color, 0.75) : color, { y: top, z: back + 12 });
  if (style === "stage") {
    const [box, truss] = [matt("#1D1E22"), metal("#8F959B")];
    g.box(w * 0.54, h * 0.52, 10, matt("#101115"), 0, top + h * 0.2, back + 30);
    g.sheet(w * 0.52, h * 0.49, sign(o, w * 0.52, h * 0.49, { back: "#1A2030", color: "#FFFFFF", fallback: "Your event" }), 0, top + h * 0.215, back + 35.3);
    for (const s of [-1, 1]) {
      g.box(w * 0.07, h * 0.5, 40, box, s * w * 0.4, top, back + 50);
      g.rod([s * w * 0.48, 0, d / 2 - 12], [s * w * 0.48, h, d / 2 - 12], 4, truss);
    }
    g.rod([-w * 0.48, h, d / 2 - 12], [w * 0.48, h, d / 2 - 12], 4, truss);
    const lights = howMany(o, "lights", w, h);
    for (let i = 0; i < lights; i++) g.tube(8, 16, box, w * (((i + 0.5) / lights - 0.5) * 0.9), h - 20, d / 2 - 12);
    return;
  }
  const r = h * 0.33;
  const cy = top + r + 14;
  g.add(new THREE.TorusGeometry(r, 3, 12, 80), metal(GOLD), 0, cy, back + 36);
  const next = random(9);
  const petals = [color, light(color, 0.5), "#FFFFFF", "#7F9A72"].map((c) => matt(c));
  const flower = (i, x, y, z, size) => g.add(new THREE.IcosahedronGeometry(size, 1), petals[i % 4], x, y, z);
  for (let i = 0; i < 110; i++) {
    const a = PI * (-0.15 + (i / 110) * 1.35);
    const out = r + (next() - 0.5) * 20;
    flower(i, Math.cos(a) * out, cy + Math.sin(a) * out, back + 36 + next() * 14, 5 + next() * 6);
  }
  sofaModel(g.inner(0, top, back + 100), 170, 85, 80, { style: "straight", color: "#F3EDE2" });
  for (const s of [-1, 1]) {
    g.tube(12, 70, matt("#FFFFFF"), s * w * 0.34, top, back + 80);
    for (let i = 0; i < 16; i++) flower(i, s * w * 0.34 + (next() - 0.5) * 34, top + 78 + next() * 24, back + 80 + (next() - 0.5) * 34, 8);
  }
  if (o.art || o.text) g.sheet(r, r * 0.8, sign(o, 100, 80, { color: dark(color, 0.35) }), 0, cy, back + 42);
};

const boothModel = (g, w, h, d, o) => {
  if (o.style === "stage" || o.style === "wedding") {
    stageModel(g, w, h, d, o);
    return;
  }
  const { color } = o;
  const kiosk = o.style === "kiosk";
  const m = coat(color);
  const paper = matt(light(color, 0.9));
  const label = { back: color, color: ink(color), fallback: "Your brand" };
  const back = -d / 2;
  const shelves = howMany(o, "shelves", w, h);
  const head = h * 0.18;
  g.box(w, 4, d, matt(kiosk ? "#B9B2A6" : light(color, 0.6)));
  if (kiosk) {
    const post = coat(dark(color, 0.35));
    for (const s of [-1, 1]) for (const z of [-1, 1]) g.box(9, h - head - 4, 9, post, s * (w / 2 - 8), 4, z * (d / 2 - 8));
    g.box(w - 16, h - head - 4, 3, paper, 0, 4, back + 8);
    for (let i = 1; i <= shelves; i++) g.box(w * 0.7, 3, 25, woody("#C9A97C"), 0, h * (0.36 + (i * 0.42) / (shelves + 1)), back + 22);
    g.box(w, head, d, m, 0, h - head);
  } else {
    g.box(w, h - 4, 8, paper, 0, 4, back + 4);
    g.box(8, h - 4, d * 0.8, paper, -w / 2 + 4, 4, -d * 0.1);
    g.box(w * 0.2, h - 4, 3, m, -w * 0.35, 4, back + 10);
    g.box(w, head, 12, m, 0, h - head, d / 2 - 6);
    for (const s of [-1, 1]) {
      g.box(9, h - 4, 9, m, s * (w / 2 - 5), 4, d / 2 - 6);
      g.box(9, 9, d - 10, m, s * (w / 2 - 5), h - 9);
    }
    g.box(w * 0.26, w * 0.15, 5, matt("#15171C"), w * 0.25, h * 0.42, back + 11);
    g.sheet(w * 0.25, w * 0.14, sign(o, 50, 28, { back: "#1F2A3D", color: "#FFFFFF", fallback: "Your video", fill: true }), w * 0.25, h * 0.42 + w * 0.005, back + 13.8);
    for (let i = 1; i <= shelves; i++) g.box(w * 0.28, 2.5, 22, m, -w * 0.08, h * (0.16 + (i * 0.6) / (shelves + 1)), back + 20);
  }
  g.sheet(w * 0.9, head * 0.85, sign(o, w * 0.9, head * 0.85, label), 0, h - head * 0.92, d / 2 + 0.3);
  const [cw, cx, cd, cz] = kiosk ? [w * 0.96, 0, 45, d / 2 - 22] : [w * 0.36, w * 0.05, 50, d / 2 - 70];
  g.box(cw, 96, cd, m, cx, 4, cz);
  g.box(cw + 8, 4, cd + 8, matt("#F3EFE7", { roughness: 0.3 }), cx, 100, cz);
  g.sheet(cw * 0.8, 60, sign(o, cw * 0.8, 60, label), cx, 22, cz + cd / 2 + 0.4);
};

/* ── Printing, screens and gifts ──────────────────────────── */

const printModel = (g, w, h, d, o, flat) => {
  const { style, color } = o;
  if (style === "banner") {
    const m = metal("#9BA1A7");
    const up = h * 0.35;
    g.box(w, h, 0.6, matt("#FFFFFF"), 0, up);
    g.sheet(w, h, image(flat()), 0, up, 0.4);
    for (const s of [-1, 1]) {
      const x = s * (w / 2 + 4);
      g.rod([x, 0, 0], [x, h + up + 4, 0], 1.8, m);
      g.rod([x, 1.5, -h * 0.3], [x, 1.5, h * 0.3], 1.8, m);
    }
    for (const y of [up - 2, h + up + 2]) g.rod([-w / 2 - 4, y, 0], [w / 2 + 4, y, 0], 1.4, m);
  } else if (style === "card") {
    const face = image(flat(), { roughness: 0.4 });
    const edge = matt("#F4F2EC");
    const sides = [edge, edge, edge, edge, face, face];
    // A stack lying flat, and one card standing behind it.
    const stack = g.add(new THREE.BoxGeometry(w, h, w * 0.16), sides, -w * 0.2, w * 0.08, h * 0.3);
    stack.rotation.x = -PI / 2;
    const one = g.add(new THREE.BoxGeometry(w, h, w * 0.006), sides, w * 0.25, h * 0.5, -h * 0.75);
    one.rotation.set(-0.2, -0.12, 0);
  } else if (style === "frame") {
    const t = Math.min(w, h) * 0.07;
    const m = coat(color);
    g.box(w, h, 1.5, matt("#E8E4DA"));
    g.sheet(w, h, image(flat()), 0, 0, 0.9);
    for (const s of [-1, 1]) g.box(t, h, 3.5, m, s * (w / 2 - t / 2), 0, 0.8);
    for (const y of [0, h - t]) g.box(w - 2 * t, t, 3.5, m, 0, y, 0.8);
    g.box(w - 2 * t, h - 2 * t, 0.1, clear(0.08), 0, t, 1.6);
  } else if (style === "mug") {
    const r = w * 0.36;
    const m = matt(color, { roughness: 0.18, side: THREE.DoubleSide });
    const cup = [[0, 0], [0.86, 0], [0.96, 0.03], [1, 0.1], [1, 1], [0.92, 1], [0.92, 0.1], [0, 0.08]].map(([a, b]) => new THREE.Vector2(a * r, b * h));
    g.add(new THREE.LatheGeometry(cup, 64), m, 0, 0, 0);
    g.add(new THREE.TorusGeometry(h * 0.27, h * 0.065, 16, 40), m, r * 1.12, h * 0.52, 0).scale.x = 0.8;
    const wrap = PI * 0.84;
    g.add(new THREE.CylinderGeometry(r * 1.004, r * 1.004, h * 0.66, 48, 1, true, -wrap / 2, wrap), sign(o, wrap * r, h * 0.66, { color: ink(color), fallback: "Your logo" }), 0, h * 0.52, 0);
    g.add(new THREE.CircleGeometry(r * 0.91, 40), matt("#4A2C1C", { roughness: 0.2 }), 0, h * 0.86, 0).rotation.x = -PI / 2;
  } else {
    // A T-shirt as if worn: two bulging halves cut to the drawing's outline.
    const back = drawFlat(products.print, w, h, { ...o, across: 1, up: 1, art: null, text: " " });
    for (const s of [1, -1]) {
      const geometry = new THREE.PlaneGeometry(w, h, 48, 48);
      const at = geometry.attributes.position;
      for (let i = 0; i < at.count; i++) {
        const [x, y] = [at.getX(i) / w, at.getY(i) / h];
        const body = Math.sqrt(Math.max(0, 1 - (x / 0.31) ** 2));
        const sleeve = y > 0.08 ? Math.sqrt(Math.max(0, 1 - ((Math.abs(x) - 0.36) / 0.16) ** 2)) * 0.4 : 0;
        at.setZ(i, Math.max(body, sleeve) * 9 * (0.75 + 0.35 * Math.cos(y * 2.2)) + Math.sin(x * 26 + y * 5) * 0.36 * (0.5 - y) * body);
      }
      geometry.computeVertexNormals();
      const half = g.add(geometry, image(s > 0 ? flat() : back, { alphaTest: 0.5, roughness: 0.95, side: THREE.DoubleSide }), 0, h / 2, 0);
      if (s < 0) half.rotation.y = PI;
    }
  }
};

const roundedSlab = (w, h, r) => {
  const s = new THREE.Shape();
  const [a, b] = [w / 2, h / 2];
  s.moveTo(-a + r, -b);
  s.absarc(a - r, -b + r, r, -PI / 2, 0);
  s.absarc(a - r, b - r, r, 0, PI / 2);
  s.absarc(-a + r, b - r, r, PI / 2, PI);
  s.absarc(-a + r, -b + r, r, PI, PI * 1.5);
  return s;
};

const digitalModel = (g, w, h, d, o, flat, moves) => {
  const { style, color } = o;
  if (style === "website") {
    const [sw, sh] = [w * 0.86, h * 0.9];
    const deep = sw * 0.66;
    g.soft(sw, 1.1, deep, metal("#C5C9CE"), 0, 0, deep / 2, 0.5);
    g.box(sw * 0.86, 0.1, deep * 0.45, matt("#26282D"), 0, 1.1, deep * 0.32);
    g.box(sw * 0.32, 0.1, deep * 0.28, matt("#AEB3B9"), 0, 1.1, deep * 0.76);
    const lid = g.inner(0, 1.1, 0);
    lid.soft(sw, sh, 0.7, matt("#23252B", { roughness: 0.3 }), 0, 0, -0.35, 0.34);
    lid.add(crop(new THREE.PlaneGeometry(sw * 0.96, sh * 0.92), 0.1, 0.035, 0.9, 0.855), new THREE.MeshBasicMaterial({ map: texture(flat()) }), 0, sh * 0.51, 0.05);
    // 0 is the laptop in use; opening further lays the screen back.
    moves.push((t) => { lid.group.rotation.x = -0.28 - t * 0.6; });
    return;
  }
  const post = style === "post";
  const [pw, ph] = post ? [w * 0.94, w * 1.95] : [w, h];
  const body = new THREE.ExtrudeGeometry(roundedSlab(pw - 0.16, ph - 0.16, pw * 0.14), { depth: 0.8, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 3, curveSegments: 16 });
  const face = (inset) => new THREE.ShapeGeometry(roundedSlab(pw - inset * 2, ph - inset * 2, pw * 0.14 - inset), 16);
  const at = ph / 2;
  if (post) {
    g.add(body, matt("#17181C", { roughness: 0.3 }), 0, at, -0.4);
    g.add(face(0.3), new THREE.MeshBasicMaterial({ color: "#FFFFFF" }), 0, at, 0.52);
    const scale = Math.min((pw - 0.9) / w, (ph - 2) / h);
    g.sheet(w * scale, h * scale, new THREE.MeshBasicMaterial({ map: texture(flat()), transparent: true }), 0, (ph - h * scale) / 2, 0.56);
    return;
  }
  g.add(body, matt(dark(color, 0.25), { roughness: 0.5 }), 0, at, -0.4);
  const back = face(0.15);
  const { position, uv } = back.attributes;
  for (let i = 0; i < position.count; i++) uv.setXY(i, position.getX(i) / pw + 0.5, position.getY(i) / ph + 0.5);
  g.add(back, image(flat(), { roughness: 0.45 }), 0, at, 0.52);
  g.soft(w * 0.42, w * 0.42, 0.3, matt("#1B1C20", { roughness: 0.25 }), -w * 0.21, h * 0.965 - w * 0.42, 0.62, 0.14);
  for (const [x, y] of [[0.19, 0.075], [0.19, 0.155], [0.38, 0.115]])
    g.add(new THREE.CylinderGeometry(w * 0.075, w * 0.075, 0.22, 28), matt("#0B0C0F", { roughness: 0.08 }), (x - 0.5) * w, (1 - y) * h, 0.85).rotation.x = PI / 2;
  g.add(face(0.35), matt("#0E0F12", { roughness: 0.1 }), 0, at, -0.52).rotation.y = PI;
};

const watchModel = (g, w, h, o) => {
  // The strap is a closed loop, as if worn, with the dial at the front.
  const r = w * 0.47;
  const loop = h * 0.26;
  for (const [radius, color] of [[loop, o.color], [loop * 0.94, dark(o.color, 0.35)]])
    g.add(new THREE.CylinderGeometry(radius, radius, w * 0.5, 64, 1, true), cloth(color, { roughness: 0.6 }), 0, loop, -loop).rotation.z = PI / 2;
  const [gold, black] = [metal(GOLD), matt("#1F1D24")];
  const face = g.inner(0, loop, 0.1);
  const disc = (radius, deep, m, z) => { face.add(new THREE.CylinderGeometry(radius, radius, deep, 56), m, 0, 0, z).rotation.x = PI / 2; };
  disc(r, 0.8, gold, 0.1);
  disc(r * 0.88, 0.1, matt("#FBFAF5"), 0.5);
  disc(r * 0.06, 0.1, gold, 0.62);
  const mark = (len, thick, from, a, z) => {
    const at = from + (r * len) / 2;
    face.add(new THREE.BoxGeometry(r * len, r * thick, 0.04), black, Math.cos(a) * at, Math.sin(a) * at, z).rotation.z = a;
  };
  for (let i = 0; i < 12; i++) mark(0.12, i % 3 ? 0.025 : 0.06, r * 0.68, (i * PI) / 6, 0.57);
  mark(0.42, 0.06, 0, 2.55, 0.6);
  mark(0.62, 0.04, 0, 0.6, 0.61);
  if (o.art || o.text) face.add(new THREE.PlaneGeometry(r * 0.6, r * 0.28), sign(o, 60, 28, { color: "#1F1D24" }), 0, r * 0.36, 0.58);
  face.add(new THREE.CylinderGeometry(0.22, 0.22, 0.4, 16), gold, r + 0.15, 0, 0.1).rotation.z = PI / 2;
};

const giftModel = (g, w, h, d, o) => {
  const { style, color } = o;
  if (style === "perfume") {
    const deep = w * 0.45;
    g.soft(w, h * 0.75, deep, clear(0.35, "#E3EEF2"), 0, 0, 0, 0.35);
    g.soft(w * 0.84, h * 0.58, deep * 0.78, matt(color, { transparent: true, opacity: 0.82, roughness: 0.1 }), 0, h * 0.06, 0, 0.3);
    g.tube(w * 0.12, h * 0.06, metal(STEEL), 0, h * 0.75);
    g.soft(w * 0.38, h * 0.19, w * 0.38, metal(GOLD), 0, h * 0.81, 0, 0.15);
    g.sheet(w * 0.5, h * 0.28, sign(o, 50, 44, { back: "#FBF8F0", color: "#1F1D24", fallback: "Your name" }), 0, h * 0.22, deep / 2 + 0.04);
  } else if (style === "watch") watchModel(g, w, h, o);
  else if (style === "wallet") {
    g.soft(w, h, 0.7, matt(color, { roughness: 0.55 }), 0, 0, 0.4, 0.3);
    g.soft(w, h, 0.7, matt(dark(color, 0.15), { roughness: 0.55 }), 0, 0, -0.4, 0.3);
    [STEEL, "#8A1538", GOLD].forEach((c, i) => g.box(w * 0.75, h * 0.3, 0.06, matt(c), 0.2 * i, h * 0.72 + i * 0.3, -0.07 + i * 0.07));
    g.sheet(w - 0.6, h - 0.6, image(painted(w, h, 900, (c) => {
      rect(c, color, 0, 0, w, h);
      c.setLineDash([0.28, 0.18]);
      c.strokeStyle = light(color, 0.5);
      c.lineWidth = 0.06;
      c.strokeRect(0.3, 0.3, w - 0.6, h - 0.6);
      brand(c, { art: o.art, place: o.place, size: o.size, text: o.text || (o.art ? "" : "Your name") }, w * 0.5, h * 0.58, w * 0.4, h * 0.26, light(color, 0.6));
    }), { roughness: 0.55 }), 0, 0.3, 0.77);
  } else {
    const m = matt(color, { roughness: 0.2 });
    const lens = matt("#15181D", { roughness: 0.05, metalness: 0.5, transparent: true, opacity: 0.88, side: THREE.DoubleSide });
    for (const s of [-1, 1]) {
      g.add(new THREE.TorusGeometry(1, 0.09, 14, 56), m, s * w * 0.25, h * 0.48, 0).scale.set(w * 0.215, h * 0.43, 2.4);
      g.add(new THREE.CircleGeometry(1, 48), lens, s * w * 0.25, h * 0.48, 0).scale.set(w * 0.215, h * 0.43, 1);
      g.box(w * 0.06, 0.6, 0.3, m, s * w * 0.475, h * 0.62);
      g.box(0.28, 0.6, w * 0.95, m, s * w * 0.495, h * 0.62, -w * 0.475);
      g.rod([s * w * 0.495, h * 0.66, -w * 0.94], [s * w * 0.49, h * 0.2, -w * 1.06], 0.25, m);
    }
    g.box(w * 0.1, 0.5, 0.35, m, 0, h * 0.62);
  }
};

// Air conditioners, lights and stairs are in a file of their own.
const kit = { matt, metal, coat, clear, glow, woody };
const builders = {
  ac: acModel(kit), lights: lightsModel(kit), stairs: stairsModel(kit),
  curtain: curtainModel, door: doorModel, glass: glassModel, gate: gateModel, railing: railingModel, shade: shadeModel,
  sofa: sofaModel, bed: bedModel, desk: deskModel, booth: boothModel, print: printModel, digital: digitalModel, gift: giftModel,
};

/** Copies side by side and on top of each other. They share shapes with the first, and open with it. */
const repeat = (group, [w, h], { across, up, gap }, moves) => {
  const all = new THREE.Group();
  const parts = (root) => { const list = []; root.traverse((part) => list.push(part)); return list; };
  const first = parts(group);
  const copies = [];
  for (let r = 0; r < up; r++)
    for (let i = 0; i < across; i++) {
      const one = r || i ? group.clone() : group;
      const holder = new THREE.Group();
      holder.position.set((i - (across - 1) / 2) * (w + gap), r * (h + gap), 0);
      holder.add(one);
      all.add(holder);
      if (one !== group) copies.push(parts(one));
    }
  if (moves.length)
    moves.push(() => {
      for (const copy of copies)
        copy.forEach((part, k) => {
          part.position.copy(first[k].position);
          part.quaternion.copy(first[k].quaternion);
        });
    });
  return all;
};

/**
 * The model of a product layer: { name, style, size, depth, color, ... }.
 * Returns { group, open }. open(0 to 1) moves doors and drawers; null if none do.
 */
export function buildModel(layer) {
  const { name, size: [w, h], depth } = layer;
  const group = new THREE.Group();
  const g = into(group);
  const moves = [];
  const flat = () => drawFlat(products[name], w, h, { ...layer, across: 1, up: 1 });
  if (builders[name]) builders[name](g, w, h, depth, layer, flat, moves);
  else if (products[name].kind === "surface") surfaceModel(g, name, w, h, layer, flat);
  else {
    const shared = {};
    joineryModel(g.inner(-w / 2, 0, -depth / 2), joinery(name, w, h, depth, layer), w, h, moves, (key, make) => (shared[key] ||= make()));
  }
  const copies = copiesOf(layer);
  const whole = copies.across * copies.up > 1 ? repeat(group, [w, h], copies, moves) : group;
  const open = moves.length ? (t) => moves.forEach((move) => move(t)) : null;
  open?.(0);
  return { group: whole, open };
}

/** Frees the graphics memory of a model. */
export function disposeModel(group) {
  group.traverse((mesh) => {
    mesh.geometry?.dispose();
    for (const m of [mesh.material].flat()) {
      m?.map?.dispose();
      m?.dispose();
    }
  });
}
