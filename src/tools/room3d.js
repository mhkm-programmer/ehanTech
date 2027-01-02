// A whole design as one room in 3D: the walls, floor and ceiling with every
// product where it stands in the picture. Centimetres, like models.js.

import * as THREE from "three";
import { facesDown, products } from "./products";
import { dark, light } from "./paint";
import { drawFlat, fullSize } from "./render";
import { buildModel } from "./models";

const fits = new Set(["curtain", "wardrobe", "cabinet", "tv", "kitchen", "door", "glass", "railing", "sofa", "bed", "desk", "ac", "lights", "stairs", "wall", "floor", "ceiling"]);
/** The products that can be shown together in a room. */
export const inRoom = (layers) => layers.filter((l) => l.type === "product" && !l.hidden && (fits.has(l.name) || (l.name === "print" && l.style === "frame")));

const texture = (canvas) => {
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  return map;
};

// In the sample room the back wall runs from 12.5% to 87.5% of the picture and
// meets the floor at 75% of its height.
const LINE = 0.75;
const againstWall = new Set(["curtain", "wardrobe", "cabinet", "tv", "kitchen", "door", "glass", "bed", "print"]);

export function buildRoom(layers) {
  const list = inRoom(layers);
  const find = (name) => list.findLast((l) => l.name === name);
  const [wall, floor, ceiling] = ["wall", "floor", "ceiling"].map(find);
  const things = list.filter((l) => products[l.name].kind !== "surface");
  const widest = Math.max(...things.map((l) => fullSize(l)[0]), 0);
  const tallest = Math.max(...things.filter((l) => !facesDown(l)).map((l) => fullSize(l)[1]), 0);
  const W = Math.max(wall?.size[0] || floor?.size[0] || 500, widest + 10);
  const H = Math.max(wall?.size[1] || 272, tallest + 4);
  const D = Math.max(floor?.size[1] || 400, 250);

  const group = new THREE.Group();
  const face = (w, h, layer, plain, place) => {
    const map = layer && texture(drawFlat(products[layer.name], w, h, { ...layer, across: 1, up: 1, size: [w, h] }, 1600));
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ color: map ? "#FFFFFF" : plain, map, roughness: 0.85 }));
    place(mesh);
    mesh.receiveShadow = true;
    group.add(mesh);
  };
  const side = wall ? light(wall.color, wall.style === "paint" ? 0.06 : 0.45) : "#E6E1D8";
  face(W, H, wall, "#E9E5DD", (m) => m.position.set(0, H / 2, 0));
  face(W, D, floor, "#CFC6B8", (m) => { m.position.set(0, 0, D / 2); m.rotation.x = -Math.PI / 2; });
  face(W, D, ceiling, "#F7F5F1", (m) => { m.position.set(0, H, D / 2); m.rotation.x = Math.PI / 2; });
  for (const s of [-1, 1]) {
    // Seen only from inside, so turning the room never hides what is in it.
    const turn = (m) => { m.position.set((s * W) / 2, H / 2, D / 2); m.rotation.y = (-s * Math.PI) / 2; };
    if (wall?.style === "paint") face(D, H, { ...wall, grid: undefined }, side, turn);
    else face(D, H, null, side, turn);
  }
  const skirt = new THREE.MeshStandardMaterial({ color: dark(side, 0.04), roughness: 0.7 });
  const skirting = new THREE.Mesh(new THREE.BoxGeometry(W, 8, 1.5), skirt);
  skirting.position.set(0, 4, 0.8);
  group.add(skirting);

  const moves = [];
  const taken = []; // floor already used: [left, right, back, front]
  const order = [...things].sort((a, b) => Number(againstWall.has(b.name)) - Number(againstWall.has(a.name)));
  for (const l of order) {
    const model = buildModel(l);
    const [w, h] = fullSize(l);
    const deep = facesDown(l) ? h : l.name === "stairs" && l.style === "spiral" ? w : l.depth || 10;
    const cx = l.quad.reduce((s, p) => s + p[0], 0) / 4;
    const bottom = (l.quad[2][1] + l.quad[3][1]) / 2;
    const near = Math.min(Math.max(bottom, LINE), 1);
    let x = ((cx - 0.5) / near) * W;
    x = Math.min(Math.max(x, (w - W) / 2), (W - w) / 2);
    const hung = facesDown(l) || (l.name === "lights" && ["pendant", "chandelier", "track"].includes(l.style));
    let [y, z] = [0, deep / 2 + 1];
    if (hung) [y, z] = [facesDown(l) ? H - 5 : H - h, D * 0.5];
    else if (bottom < LINE - 0.015) y = Math.min(((LINE - bottom) / 0.6125) * H, H - h - 1);
    else {
      const front = (D * (1 / LINE - 1 / near)) / (1 / LINE - 1);
      if (!againstWall.has(l.name)) z = Math.max(Math.min(front - deep / 2, D - deep / 2), z);
      const box = () => [x - w / 2 + 2, x + w / 2 - 2, z - deep / 2, z + deep / 2];
      if (!["curtain", "door", "glass", "print"].includes(l.name)) {
        for (const used of [...taken].sort((a, b) => a[3] - b[3])) {
          const [x0, x1, z0, z1] = box();
          if (x0 < used[1] && x1 > used[0] && z0 < used[3] && z1 > used[2]) z = used[3] + deep / 2 + (l.name === "desk" ? 2 : 15);
        }
        z = Math.max(Math.min(z, D - deep / 2), deep / 2);
        taken.push(box());
      }
    }
    model.group.position.set(x, y, z);
    group.add(model.group);
    if (model.open) moves.push({ open: model.open, opened: l.opened });
  }
  const open = moves.length ? (t) => moves.forEach((m) => m.open(t)) : null;
  return { group, open, size: [W, H, D] };
}
