// The front of a unit (modelUnit.js) in 3D: which door or shelf is under the finger, and the
// box that marks it. The 3D maker and the home designer both work on units this way.

import { boxes, openLine } from "./grid";
import { boundsOfAll } from "./modelParts";
import { planOf } from "./modelUnit";

const sum = (list) => list.reduce((a, b) => a + b, 0);

/** The front of some cells of a unit as [box, axis, side], for a stage to colour. */
export const cellBox = (unit, { size: [uw, uh], grid }, { c, r, cs, rs }) => {
  const { cols, rows } = grid, [min, max] = boundsOfAll(unit), { turn } = unit[0], a = (turn * Math.PI) / 180;
  const [wide, high] = [sum(cols), sum(rows)], x = ((sum(cols.slice(0, c)) + sum(cols.slice(c, c + cs)) / 2) / wide - 0.5) * uw;
  const ch = (sum(rows.slice(r, r + rs)) / high) * uh, low = uh - (sum(rows.slice(0, r)) / high) * uh - ch;
  const deep = Math.max(...unit.map((p) => p.size[2])) + 4;
  return [{ size: [(sum(cols.slice(c, c + cs)) / wide) * uw, ch, deep], at: [(min[0] + max[0]) / 2 + x * Math.cos(a), min[1] + low, (min[2] + max[2]) / 2 - x * Math.sin(a)], turn }, 2, 1];
};
/** A place in 3D as shares of the width and height of a unit, from its top left. */
export const placeOn = (unit, { x: px, y: py, z: pz }) => {
  const [min, max] = boundsOfAll(unit), turn = (unit[0].turn * Math.PI) / 180, { size: [uw, uh] } = planOf(unit);
  const x = (px - (min[0] + max[0]) / 2) * Math.cos(turn) - (pz - (min[2] + max[2]) / 2) * Math.sin(turn);
  return [Math.min(Math.max(x / uw + 0.5, 0.001), 0.999), Math.min(Math.max(1 - (py - min[1]) / uh, 0.001), 0.999)];
};
export const cellOn = (grid, [x, y]) => boxes(grid, [0, 0, 1, 1]).find((q) => x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h);
/** The line between two columns or rows under the finger, or nothing. */
export const lineOn = (grid, [x, y], [uw, uh]) => {
  for (const [way, at, across, long] of [["cols", x, y, uw], ["rows", y, x, uh]]) {
    const sizes = grid[way], other = grid[way === "cols" ? "rows" : "cols"], all = sum(sizes), rest = sum(other);
    for (let i = 1; i < sizes.length; i += 1) {
      if (Math.abs(sum(sizes.slice(0, i)) / all - at) * long > Math.max(2, long * 0.012)) continue;
      const edge = (k) => sum(other.slice(0, k)) / rest;
      if (openLine(grid, way, i).some(([a, b]) => across >= edge(a) && across <= edge(b))) return { way, i };
    }
  }
  return null;
};
