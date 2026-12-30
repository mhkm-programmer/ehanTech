// The drawing tools of the 3D maker: rectangles, circles and free outlines drawn on the floor or
// on a side of a part, measuring, painting and typed sizes. Used by ModelMaker.jsx.

import { newPart } from "./modelParts";

const THIN = 1; // a drawn shape is this thick until it is pulled
const even = (n, step) => Math.round(n / step) * step;

/** The face that a shape is drawn on: { from, axis, side }, the floor when nothing is under the finger. */
export const planeOf = (hit, floor) => (hit ? { from: hit.point, axis: hit.whole.axis, side: hit.whole.side } : floor && { from: floor, axis: 1, side: 1 });

/** A new part between two points of a face: a rectangle, or a circle round the first point. */
export const drawn = (kind, plane, a, b, step, more) => {
  const [from, to] = [a.toArray(), b.toArray()].map((p) => p.map((n) => even(n, step)));
  const { axis, side } = plane;
  const level = plane.from.toArray()[axis];
  const size = [0, 1, 2].map((i) => (i === axis ? THIN : Math.abs(to[i] - from[i])));
  const mid = [0, 1, 2].map((i) => (i === axis ? level + (side * THIN) / 2 : (from[i] + to[i]) / 2));
  if (kind === "circle") {
    const r = Math.max(even(Math.hypot(...[0, 1, 2].filter((i) => i !== axis).map((i) => to[i] - from[i])), step), 0);
    if (r < step) return null;
    const at = [0, 1, 2].map((i) => (i === axis ? mid[i] : from[i]));
    // A round post stands up; on a wall it is an upright disc that faces out.
    if (axis === 1) return newPart("cylinder", [r * 2, THIN, r * 2], [at[0], at[1] - THIN / 2, at[2]], more);
    return newPart("disc", [r * 2, r * 2, THIN], [at[0], Math.max(at[1] - r, 0), at[2]], { ...more, turn: axis === 0 ? 90 : 0 });
  }
  if ([0, 1, 2].some((i) => i !== axis && size[i] < step)) return null;
  return newPart("box", size, [mid[0], Math.max(mid[1] - size[1] / 2, 0), mid[2]], more);
};

/** A flat board with the outline of these points on the floor or a table. */
export const outlined = (points, more) => {
  const [xs, zs] = [points.map((p) => p.x), points.map((p) => p.z)];
  const [x0, z0] = [Math.min(...xs), Math.min(...zs)];
  const [w, d] = [Math.max(...xs) - x0, Math.max(...zs) - z0];
  if (points.length < 3 || w < 1 || d < 1) return null;
  const share = (n) => Math.round(n * 10000) / 10000;
  return newPart("plate", [w, THIN, d], [x0 + w / 2, points[0].y, z0 + d / 2], { ...more, outline: points.map((p) => [share((p.x - x0) / w), share((p.z - z0) / d)]) });
};

/** Keeps a point on the red or the blue line from the last one when it is nearly there. */
export const straightFrom = (last, p, step) => {
  const q = p.clone();
  [q.x, q.z] = [even(q.x, step), even(q.z, step)];
  if (!last) return q;
  const [dx, dz] = [Math.abs(q.x - last.x), Math.abs(q.z - last.z)];
  if (dx < dz * 0.08) q.x = last.x; else if (dz < dx * 0.08) q.z = last.z;
  return q;
};

/** "120, 75, 60" or "120x75x60" in centimetres; "1.2m" and "600mm" are understood too. Null for anything else. */
export const typedSizes = (text) => {
  const digits = String(text).replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/،/g, ",");
  const list = digits.trim().toLowerCase().split(/\s*[,;x×*]\s*|\s+(?=[\d.-])/).filter(Boolean).map((part) => {
    const m = /^(-?\d+(?:\.\d+)?|-?\.\d+)\s*(mm|cm|m|in|"|ft|')?$/.exec(part);
    return m ? Number(m[1]) * ({ mm: 0.1, m: 100, in: 2.54, '"': 2.54, ft: 30.48, "'": 30.48 }[m[2]] || 1) : NaN;
  });
  return list.length && list.length < 4 && list.every((n) => Number.isFinite(n) && Math.abs(n) <= 3000) ? list.map((n) => Math.round(n * 100) / 100) : null;
};

/** The design as a file for SketchUp, AutoCAD, Blender or a 3D printer. */
export const modelFile = async (stage, kind) => {
  if (kind === "glb") {
    const { GLTFExporter } = await import("three/addons/exporters/GLTFExporter.js");
    return new Blob([await new GLTFExporter().parseAsync(stage.solid(0.01), { binary: true })], { type: "model/gltf-binary" });
  }
  if (kind === "stl") {
    const { STLExporter } = await import("three/addons/exporters/STLExporter.js");
    const group = stage.solid(10);
    group.rotation.x = Math.PI / 2; // up is Z in these programs
    group.updateMatrixWorld(true);
    return new Blob([new STLExporter().parse(group, { binary: true })], { type: "model/stl" });
  }
  const { OBJExporter } = await import("three/addons/exporters/OBJExporter.js");
  return new Blob([new OBJExporter().parse(stage.solid(1))], { type: "text/plain" });
};
