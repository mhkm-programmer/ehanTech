// 3D models of air conditioners, lights and stairs. `kit` gives the materials
// and helpers of models.js.

import * as THREE from "three";
import { dark, light } from "./paint";
import { lampCount, lampHeads, stairSize } from "./fittings";

const { PI } = Math;

export const acModel = ({ matt, coat, metal }) => (g, w, h, d, { style, color }, flat, moves) => {
  const body = coat(color);
  const deep = matt("#25272C");
  if (style === "ducted") {
    g.box(w - 5, h - 5, 1, deep, 0, 2.5, -1);
    for (const s of [-1, 1]) g.box(2.5, h, 4, body, s * (w / 2 - 1.25));
    for (const y of [0, h - 2.5]) g.box(w - 5, 2.5, 4, body, 0, y);
    const n = Math.max(Math.round((h - 5) / 4), 2);
    for (let i = 0; i < n; i++) g.box(w - 5, 0.6, 3.4, body, 0, 2.5 + ((i + 0.5) * (h - 5)) / n, 0.2).rotation.x = 0.5;
    return;
  }
  if (style === "cassette") {
    // Set in a ceiling, seen from below.
    g.box(w, 5, h, body);
    g.box(w * 0.46, 0.8, h * 0.46, matt(dark(color, 0.2)), 0, -0.5);
    for (let i = 0; i < 14; i++) g.box(0.8, 0.8, h * 0.46, matt(dark(color, 0.45)), -w * 0.23 + ((i + 0.5) * w * 0.46) / 14, -1);
    for (const [x, z, sw, sd] of [[0, -0.365, 0.46, 0.09], [0, 0.365, 0.46, 0.09], [-0.365, 0, 0.09, 0.46], [0.365, 0, 0.09, 0.46]]) {
      g.box(w * sw, 0.8, h * sd, deep, x * w, -0.5, z * h);
      const flap = g.inner(x * w, -0.9, z * h);
      flap.box(w * sw, 0.7, h * sd, body);
      moves.push((t) => { flap.group.rotation.set(Math.sign(z) * t * 0.7, 0, -Math.sign(x) * t * 0.7); });
    }
    return;
  }
  if (style === "standing") {
    g.soft(w, h, d, body, 0, 0, 0, 4);
    g.box(w * 0.76, h * 0.2, 1, deep, 0, h * 0.75, d / 2);
    for (let i = 0; i < 9; i++) g.box(w * 0.72, 0.8, 1.6, matt("#4A4E57"), 0, h * (0.765 + i * 0.02), d / 2 + 0.4);
    g.box(w * 0.32, h * 0.035, 0.6, deep, 0, h * 0.675, d / 2 + 0.2);
    for (let y = h * 0.08; y < h * 0.36; y += 4) g.box(w * 0.72, 1.2, 0.6, matt(dark(color, 0.35)), 0, y, d / 2 + 0.2);
    return;
  }
  g.soft(w, h, d, body, 0, 0, 0, Math.min(h, d) * 0.28);
  g.box(w * 0.9, h * 0.14, d * 0.5, deep, 0, h * 0.04, d * 0.24);
  const flap = g.inner(0, h * 0.19, d * 0.5);
  flap.box(w * 0.9, h * 0.2, 1, body, 0, -h * 0.2, 0);
  moves.push((t) => { flap.group.rotation.x = -t * 1.1; });
  g.box(w * 0.05, 1.2, 0.5, new THREE.MeshBasicMaterial({ color: "#6FD6C6" }), w * 0.39, h * 0.45, d / 2);
  g.box(w * 0.5, 3, d * 0.5, metal("#B4B9BE"), 0, h * 0.3, -d * 0.24);
};

export const lightsModel = ({ matt, metal, glow }) => (g, w, h, d, o) => {
  const { style, color } = o;
  const lit = o.lit !== "off";
  const frame = metal(color);
  const shine = lit ? glow("#FFF1CC") : matt("#DADBDC");
  const n = o.heads ?? lampCount(w, h, style);
  // One real lamp lights what stands round it in the room view.
  const lamp = (x, y, z, far = 350) => {
    if (!lit) return;
    const bulb = new THREE.PointLight("#FFDFA8", 1.2, far, 0);
    bulb.position.set(x, y, z);
    bulb.userData.reach = far;
    g.group.add(bulb);
  };
  if (style === "profile") {
    const m = Math.min(w, h) * 0.12;
    for (const s of [-1, 1]) {
      g.box(w - 2 * m, 4, 6, frame, 0, 0, s * (h / 2 - m));
      g.box(w - 2 * m, 1, 4.4, shine, 0, -0.8, s * (h / 2 - m));
      g.box(6, 4, h - 2 * m, frame, s * (w / 2 - m), 0);
      g.box(4.4, 1, h - 2 * m, shine, s * (w / 2 - m), -0.8);
    }
    for (const x of [-1, 1]) for (const z of [-1, 1]) g.tube(0.25, 40, frame, x * (w / 2 - m), 4, z * (h / 2 - m));
    lamp(0, -10, 0);
    return;
  }
  if (style === "floor") {
    g.tube(w * 0.32, 2, frame);
    g.tube(1.2, h * 0.8, frame, 0, 2);
    const shade = matt(lit ? "#FFE9BE" : "#EFEAE0", { side: THREE.DoubleSide, emissive: lit ? "#FFD892" : "#000000", emissiveIntensity: 0.7 });
    g.add(new THREE.CylinderGeometry(w * 0.2, w * 0.4, h * 0.21, 40, 1, true), shade, 0, h * 0.875, 0);
    g.ball(4, shine, 0, h * 0.84);
    lamp(0, h * 0.86, 0, 250);
    return;
  }
  if (style === "wall") {
    g.box(w * 0.25, h * 0.3, 2, frame, 0, h * 0.35, -d / 2 + 1);
    g.tube(w * 0.2, h * 0.6, frame, 0, h * 0.2, 0);
    for (const y of [0.195, 0.79]) g.tube(w * 0.17, h * 0.02, shine, 0, h * y, 0);
    lamp(0, h * 1.05, d, 200);
    return;
  }
  if (style === "track") {
    g.box(w, 4, 4, frame, 0, h - 4);
    for (let i = 0; i < n; i++) {
      const x = -w / 2 + ((i + 0.5) * w) / n;
      g.tube(0.8, h * 0.2, frame, x, h - 4 - h * 0.2);
      const head = g.inner(x, h * 0.6, 0);
      head.tube(5, h * 0.34, frame, 0, -h * 0.17);
      head.tube(4.2, 0.8, shine, 0, -h * 0.175);
      head.group.rotation.set(-0.35, 0, i % 2 ? 0.3 : -0.3);
    }
    lamp(0, h * 0.3, 20);
    return;
  }
  if (style === "chandelier") {
    g.tube(6, 3, frame, 0, h - 3);
    g.tube(0.8, h * 0.5, frame, 0, h * 0.48);
    g.ball(h * 0.1, frame, 0, h * 0.28).scale.set(0.7, 1, 0.7);
    const crystal = new THREE.MeshStandardMaterial({ color: "#F2FAFF", roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.75 });
    const r = w * 0.42;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * PI * 2;
      const [x, z] = [Math.cos(a) * r, Math.sin(a) * r];
      const arm = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, h * 0.34, 0), new THREE.Vector3(x * 0.6, h * 0.14, z * 0.6), new THREE.Vector3(x, h * 0.48, z));
      g.add(new THREE.TubeGeometry(arm, 20, 0.8, 8), frame, 0, 0, 0);
      g.tube(3.4, 1, frame, x, h * 0.48, z);
      g.tube(1.2, h * 0.1, matt("#F3EEE2"), x, h * 0.49, z);
      g.ball(2.2, shine, x, h * 0.6, z);
      for (let k = 0; k < 3; k++) g.ball(1.1, crystal, x, h * (0.42 - k * 0.045), z);
    }
    for (let k = 0; k < 6; k++) g.ball(2.6 - k * 0.3, crystal, 0, h * (0.22 - k * 0.04));
    lamp(0, h * 0.5, 0);
    return;
  }
  const r = Math.min((w / n) * 0.42, h * 0.2, 26);
  g.box(n > 1 ? w * 0.8 : 14, 3, 8, frame, 0, h - 3);
  const dome = matt(color, { side: THREE.DoubleSide, roughness: 0.4, metalness: 0.4 });
  for (const [fx, fy] of lampHeads(style, n)) {
    const [x, y] = [(fx - 0.5) * w, (1 - fy) * h];
    g.tube(0.35, h - y - r, matt("#2B2C30"), x, y + r - 1);
    g.add(new THREE.SphereGeometry(r, 36, 18, 0, PI * 2, 0, PI / 2), dome, x, y, 0);
    g.ball(r * 0.3, shine, x, y - r * 0.05);
  }
  lamp(0, h * 0.1, 0);
};

export const stairsModel = ({ matt, metal, clear, woody }) => (g, w, h, d, o) => {
  const { style, color, color2 } = o;
  const { n, high, over, rise, run } = stairSize(w, h, o);
  const wood = woody(color);
  const steel = metal(color2);
  const pane = clear(0.3);
  if (style === "spiral") {
    const r = w * 0.47;
    const step = (PI * 2 * 1.1) / n;
    g.tube(6, h, steel);
    const wedge = new THREE.Shape();
    wedge.moveTo(0, 0);
    wedge.absarc(0, 0, r, 0, step * 1.12, false);
    const tread = new THREE.ExtrudeGeometry(wedge, { depth: 5, bevelEnabled: false, curveSegments: 6 });
    const rail = [];
    for (let i = 0; i < n; i++) {
      const a = i * step - PI / 2;
      const y = (i + 1) * rise;
      const mesh = g.add(tread, wood, 0, y, 0);
      mesh.rotation.set(PI / 2, 0, a);
      const [x, z] = [Math.cos(a + step / 2) * (r - 2), Math.sin(a + step / 2) * (r - 2)];
      if (o.rail !== "none") {
        g.tube(1, over, steel, x, y, z);
        rail.push(new THREE.Vector3(x, y + over, z));
      }
    }
    if (rail.length > 1) g.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rail), n * 8, 2.2, 10), steel, 0, 0, 0);
    return;
  }
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + (i + 0.5) * run;
    const y = (i + 1) * rise;
    g.box(run + 3, style === "closed" ? 4 : 6, d, wood, x, y - (style === "closed" ? 4 : 6));
    if (style === "closed") g.box(run, y - 4, d - 2, matt(light(color2, 0.45)), x, 0);
  }
  if (style === "beam") for (const z of [-d * 0.22, d * 0.22]) g.rod([-w / 2 + run * 0.6, 2, z], [w / 2, high - 10, z], 5, steel);
  if (style === "floating") g.box(w, 2, 2, steel, 0, 0, -d / 2); // marks the wall the steps are fixed to
  if (o.rail === "none") return;
  for (const z of style === "floating" ? [d / 2 - 3] : [d / 2 - 3, -d / 2 + 3]) {
    const [from, to] = [[-w / 2 + run * 0.4, rise], [w / 2 - run * 0.4, high]];
    const at = (p) => [from[0] + (to[0] - from[0]) * p, from[1] + (to[1] - from[1]) * p];
    g.rod([from[0], from[1] + over - 2, z], [to[0], to[1] + over - 2, z], 2.4, steel);
    const posts = o.rail === "glass" ? Math.max(Math.round(n / 4), 2) : Math.min(n * 2, 60);
    for (let i = 0; i <= posts; i++) {
      const [x, y] = at(i / posts);
      g.tube(o.rail === "glass" || i === 0 || i === posts ? 1.6 : 0.8, over - 2, steel, x, y, z);
    }
    if (o.rail === "glass") {
      const sheet = new THREE.Shape([[from[0], from[1] + 6], [to[0], to[1] + 6], [to[0], to[1] + over - 6], [from[0], from[1] + over - 6]].map(([x, y]) => new THREE.Vector2(x, y)));
      g.add(new THREE.ShapeGeometry(sheet), pane, 0, 0, z).castShadow = false;
    }
  }
};
