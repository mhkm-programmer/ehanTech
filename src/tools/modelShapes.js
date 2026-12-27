// The forms of the 3D maker's parts, each made to its real size in centimetres so edges stay
// evenly rounded and wood grain keeps its scale. They stand on the floor, middle at zero.

import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";

const flat = (points) => new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
/** An upright outline (x from -w/2 to w/2, y from the floor) with a depth. */
const slab = (shape, d, bevel = 0, curveSegments = 24) => {
  const b = Math.min(bevel, d / 3);
  return new THREE.ExtrudeGeometry(shape, { depth: d - b * 2, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: 2, curveSegments }).translate(0, 0, -d / 2 + b);
};
/** A turned form from [radius, height] points, as shares of the width and height. */
const turned = (points, [w, h, d]) => new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), 56).scale(w, h, d);

const square = [[0, 0], [1, 0], [1, 1], [0, 1]];
const makers = {
  box: ([w, h, d]) => new RoundedBoxGeometry(w, h, d, 1, Math.min(0.35, Math.min(w, h, d) * 0.12)).translate(0, h / 2, 0),
  soft: ([w, h, d]) => new RoundedBoxGeometry(w, h, d, 5, Math.min(w, h, d) * 0.36).translate(0, h / 2, 0),
  cylinder: ([w, h, d]) => {
    const [rx, ry] = [Math.min(0.03, 0.4 / w), Math.min(0.2, 0.4 / h)];
    return turned([[0.0001, 0], [0.5 - rx, 0], [0.5, ry], [0.5, 1 - ry], [0.5 - rx, 1], [0.0001, 1]], [w, h, d]);
  },
  tube: ([w, h, d]) => turned([[0.44, 0], [0.5, 0], [0.5, 1], [0.44, 1], [0.44, 0]], [w, h, d]),
  // Its round side is the front.
  half: ([w, h, d]) => new THREE.ExtrudeGeometry(new THREE.Shape().absellipse(0, d / 2, w / 2, d, Math.PI, Math.PI * 2), { depth: h, bevelEnabled: false, curveSegments: 40 }).rotateX(-Math.PI / 2),
  hexagon: ([w, h, d]) => new THREE.CylinderGeometry(0.5, 0.5, 1, 6).toNonIndexed().scale(w, h, d).translate(0, h / 2, 0),
  wedge: ([w, h, d]) => slab(flat([[-w / 2, 0], [w / 2, 0], [-w / 2, h]]), d, 0.3),
  roof: ([w, h, d]) => slab(flat([[-w / 2, 0], [w / 2, 0], [0, h]]), d, 0.3),
  pyramid: ([w, h, d]) => new THREE.ConeGeometry(Math.SQRT1_2, 1, 4).toNonIndexed().rotateY(Math.PI / 4).scale(w, h, d).translate(0, h / 2, 0),
  cone: ([w, h, d]) => new THREE.ConeGeometry(0.5, 1, 56).scale(w, h, d).translate(0, h / 2, 0),
  sphere: ([w, h, d]) => new THREE.SphereGeometry(0.5, 48, 32).scale(w, h, d).translate(0, h / 2, 0),
  dome: ([w, h, d]) => new THREE.SphereGeometry(0.5, 48, 20, 0, Math.PI * 2, 0, Math.PI / 2).scale(w, h * 2, d),
  // The bar keeps its thickness at any size.
  frame: ([w, h, d]) => {
    const bar = Math.min(6, w / 7, h / 7);
    const shape = flat([[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]]);
    shape.holes.push(new THREE.Path([[-w / 2 + bar, bar], [-w / 2 + bar, h - bar], [w / 2 - bar, h - bar], [w / 2 - bar, bar]].map(([x, y]) => new THREE.Vector2(x, y))));
    return slab(shape, d, 0.2);
  },
  arch: ([w, h, d]) => {
    const bar = Math.min(w * 0.14, h * 0.14);
    const outline = (r, foot, tall) => {
      const s = new THREE.Shape();
      const rise = Math.min(r, tall * 0.6);
      s.moveTo(-r, foot);
      s.lineTo(-r, foot + tall - rise);
      s.absellipse(0, foot + tall - rise, r, rise, Math.PI, 0, true);
      s.lineTo(r, foot);
      s.closePath();
      return s;
    };
    // The opening goes down to the floor, so the outline runs up and back round it.
    const along = (shape) => shape.getPoints(40).filter((p, i, all) => !i || (p.distanceTo(all[i - 1]) > 0.001 && p.distanceTo(all[0]) > 0.001));
    const points = [...along(outline(w / 2, 0, h)), ...along(outline(w / 2 - bar, 0, h - bar)).reverse()];
    return slab(new THREE.Shape(points), d, 0.2);
  },
  ring: ([w, h, d]) => {
    const shape = new THREE.Shape().absellipse(0, h / 2, w / 2, h / 2, 0, Math.PI * 2);
    const bar = Math.min(w, h) * 0.085;
    shape.holes.push(new THREE.Path().absellipse(0, h / 2, w / 2 - bar, h / 2 - bar, 0, Math.PI * 2, true));
    return slab(shape, d, Math.min(d * 0.25, bar * 0.3), 60);
  },
  disc: ([w, h, d]) => slab(new THREE.Shape().absellipse(0, h / 2, w / 2, h / 2, 0, Math.PI * 2), d, 0.15, 60),
  // Half a ring, joined on its left like the handle of a mug.
  handle: ([w, h, d]) => new THREE.TorusGeometry(0.42, 0.08, 14, 40, Math.PI).rotateZ(-Math.PI / 2).translate(-0.25, 0.5, 0).scale(w * 2 * 0.96, h, d / 0.16),
  steps: ([w, h, d]) => {
    const outline = [[-w / 2, 0]];
    const n = Math.max(2, Math.min(30, Math.round(h / 17)));
    for (let i = 0; i < n; i += 1) outline.push([-w / 2 + (w * i) / n, (h * (i + 1)) / n], [-w / 2 + (w * (i + 1)) / n, (h * (i + 1)) / n]);
    return slab(flat([...outline, [w / 2, 0]]), d, 0.2);
  },
  curtain: ([w, h, d]) => {
    const folds = Math.max(3, Math.round(w / 13));
    const across = folds * 10;
    const wave = Array.from({ length: across + 1 }, (_, i) => [-w / 2 + (w * i) / across, Math.sin((i / across) * folds * Math.PI * 2) * (d / 2 - 0.4)]);
    const shape = flat([...wave.map(([x, z]) => [x, z - 0.3]), ...wave.reverse().map(([x, z]) => [x, z + 0.3])]);
    return new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false }).rotateX(-Math.PI / 2);
  },
  cup: (s) => turned([[0.0001, 0], [0.4, 0], [0.43, 0.02], [0.5, 0.97], [0.5, 1], [0.465, 1], [0.46, 0.97], [0.4, 0.08], [0.0001, 0.06]], s),
  bowl: (s) => turned([[0.0001, 0], [0.16, 0], [0.2, 0.05], [0.38, 0.34], [0.48, 0.75], [0.5, 1], [0.47, 1], [0.44, 0.74], [0.34, 0.38], [0.16, 0.13], [0.0001, 0.1]], s),
  vase: (s) => turned([[0.0001, 0], [0.24, 0], [0.32, 0.05], [0.47, 0.28], [0.5, 0.42], [0.44, 0.6], [0.26, 0.8], [0.22, 0.9], [0.3, 1], [0.26, 1], [0.18, 0.9], [0.2, 0.8], [0.0001, 0.7]], s),
  bottle: (s) => turned([[0.0001, 0], [0.46, 0], [0.5, 0.03], [0.5, 0.68], [0.46, 0.76], [0.27, 0.87], [0.24, 0.9], [0.24, 1], [0.0001, 1]], s),
  bush: ([w, h, d]) => {
    const g = new THREE.IcosahedronGeometry(0.5, 14);
    const p = g.attributes.position;
    const v = new THREE.Vector3();
    for (let i = 0; i < p.count; i += 1) {
      v.fromBufferAttribute(p, i);
      const wave = Math.sin(v.x * 31 + v.y * 17) * Math.sin(v.y * 29 + v.z * 13) * Math.sin(v.z * 33 + v.x * 11);
      const lump = Math.sin(v.x * 9 + 1) * Math.sin(v.y * 8) * Math.sin(v.z * 9 + 2);
      v.multiplyScalar(0.84 + wave * 0.13 + lump * 0.13);
      p.setXYZ(i, v.x, v.y, v.z);
    }
    g.deleteAttribute("normal");
    g.deleteAttribute("uv");
    const smooth = mergeVertices(g, 1e-4);
    smooth.computeVertexNormals();
    g.dispose();
    return smooth.scale(w, h, d).translate(0, h / 2, 0);
  },
  shirt: ([w, h, d]) => {
    const at = (x, y) => [x * w, y * h];
    const s = new THREE.Shape();
    s.moveTo(...at(-0.31, 0));
    s.lineTo(...at(-0.3, 0.66));
    s.lineTo(...at(-0.4, 0.58));
    s.lineTo(...at(-0.5, 0.74));
    s.quadraticCurveTo(...at(-0.34, 0.95), ...at(-0.14, 1));
    s.quadraticCurveTo(...at(0, 0.88), ...at(0.14, 1));
    s.quadraticCurveTo(...at(0.34, 0.95), ...at(0.5, 0.74));
    s.lineTo(...at(0.4, 0.58));
    s.lineTo(...at(0.3, 0.66));
    s.lineTo(...at(0.31, 0));
    s.closePath();
    return slab(s, d, d * 0.33);
  },
  heart: ([w, h, d]) => {
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.bezierCurveTo(-w * 0.75, h * 0.48, -w * 0.45, h * 1.2, 0, h * 0.76);
    s.bezierCurveTo(w * 0.45, h * 1.2, w * 0.75, h * 0.48, 0, 0);
    return slab(s, d, d * 0.25);
  },
  star: ([w, h, d]) => slab(flat(Array.from({ length: 10 }, (_, i) => {
    const [a, r] = [(i * Math.PI) / 5, i % 2 ? 0.21 : 0.5];
    return [Math.sin(a) * r * w, h / 2 + Math.cos(a) * r * h];
  })), d, d * 0.2),
  // Any outline: `plate` lies flat and is seen from above, `cutout` stands and is seen from the front.
  plate: ([w, h, d], outline = square) => new THREE.ExtrudeGeometry(flat(outline.map(([x, z]) => [(x - 0.5) * w, (0.5 - z) * d])), { depth: h, bevelEnabled: false }).rotateX(-Math.PI / 2),
  cutout: ([w, h, d], outline = square) => slab(flat(outline.map(([x, y]) => [(x - 0.5) * w, y * h])), d, 0.2),
};
/** Round forms keep the surface running round them; on the others it lies flat on each side. */
const wraps = new Set(["cylinder", "tube", "cone", "sphere", "dome", "cup", "bowl", "vase", "bottle", "handle"]);

/** Lays a surface that repeats every `cm` over a form, its grain along the longest side. */
export const cover = (geometry, kind, size, cm, shift) => {
  const { position: p, normal: n } = geometry.attributes;
  const uv = new Float32Array(p.count * 2);
  if (wraps.has(kind) && geometry.attributes.uv) {
    const round = Math.max(1, Math.round((Math.PI * (size[0] + size[2])) / 2 / cm));
    for (let i = 0; i < p.count; i += 1) {
      // Table tops and other flat ends are laid from above.
      const end = Math.abs(n.getY(i)) > 0.75;
      uv[i * 2] = (end ? p.getX(i) / cm : geometry.attributes.uv.getX(i) * round) + shift;
      uv[i * 2 + 1] = (end ? p.getZ(i) : p.getY(i)) / cm + shift;
    }
  } else {
    for (let i = 0; i < p.count; i += 1) {
      const facing = [n.getX(i), n.getY(i), n.getZ(i)].map(Math.abs);
      const out = facing.indexOf(Math.max(...facing));
      const [a, b] = [0, 1, 2].filter((k) => k !== out).sort((x, y) => size[y] - size[x]);
      uv[i * 2] = p.getComponent(i, a) / cm + shift;
      uv[i * 2 + 1] = p.getComponent(i, b) / cm + shift * 1.7;
    }
  }
  geometry.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
};

export const formOf = ({ kind, size, id, outline }, cm = 100) => {
  const geometry = (makers[kind] || makers.box)(size, outline);
  // A shift of its own, so two boards side by side do not show the same grain.
  let shift = 0;
  for (const letter of id) shift = (shift * 31 + letter.charCodeAt(0)) % 997;
  cover(geometry, kind, size, cm, shift / 997);
  return geometry;
};

const curved = new Set(["cylinder", "tube", "cup", "bottle", "vase"]);
/** The sheet just in front of a part that its words or picture are printed on, and its shape (width / height). */
export const printOf = ({ kind, size: [w, h, d], fill }) => {
  if (curved.has(kind)) {
    const tall = h * (kind === "bottle" ? 0.5 : 0.7);
    const round = Math.PI * (fill ? 1.2 : 0.6);
    // A cup is narrower at the bottom.
    const [upper, lower] = kind === "cup" ? [0.488, 0.45] : [0.5, 0.5];
    const g = new THREE.CylinderGeometry(upper, lower, 1, 40, 1, true, -round / 2, round).scale(w * 1.012 + 0.04, tall, d * 1.012 + 0.04).translate(0, h * (kind === "bottle" ? 0.36 : 0.5), 0);
    return [g, (((w + d) / 4) * round) / tall];
  }
  const share = { disc: [0.7, 0.6, 0.5], shirt: [0.42, 0.42, 0.5], heart: [0.6, 0.45, 0.58], star: [0.4, 0.34, 0.5] }[kind] || (fill ? [1, 1, 0.5] : [0.94, 0.94, 0.5]);
  const [pw, ph] = [w * share[0], h * share[1]];
  const out = kind === "sphere" || kind === "dome" ? d * 0.5 : d / 2;
  return [new THREE.PlaneGeometry(pw, ph).translate(0, h * share[2], out + Math.min(0.15, d * 0.02 + 0.02)), pw / ph];
};
