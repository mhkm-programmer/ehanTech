import { useState } from "react";
import { MOST, cellsIn, cover, even, fill, insert, merge, mirrored, remove, resizeTo, split, unmerge } from "./grid";

const sum = (list) => list.reduce((a, b) => a + b, 0);

/**
 * Choosing and changing the cells of a grid (grid.js). The drawing in the panel, the picture
 * itself and the bar under it can share one: `picked` and `onPicked` keep the choice outside.
 */
export const useGridEdit = (grid, onChange, picked, onPicked) => {
  const own = useState(null);
  const [chosenRect, setPicked] = onPicked ? [picked, onPicked] : own;
  // Undo, or a new style, can leave the choice outside the grid.
  const fits = grid && chosenRect && chosenRect.c + chosenRect.cs <= grid.cols.length && chosenRect.r + chosenRect.rs <= grid.rows.length;
  const rect = fits ? cover(grid, chosenRect, chosenRect) : null;
  const chosen = grid ? cellsIn(grid, rect) : [];
  const one = chosen.length === 1 ? chosen[0] : null;
  const save = (next, pick = null, key) => { onChange(next, key); setPicked(pick); };
  const ends = { cols: ["c", "cs"], rows: ["r", "rs"] };
  const last = (way) => (rect ? rect[ends[way][0]] + rect[ends[way][1]] - 1 : grid[way].length - 1);
  const shareOf = (way) => { const [at, span] = ends[way]; return sum(grid[way].slice(rect[at], rect[at] + rect[span])) / sum(grid[way]); };
  return {
    grid, rect, chosen, one, first: chosen[0], save, setPicked, shareOf,
    /** From one cell or rectangle to another, with everything between them. */
    range: (from, to) => setPicked(cover(grid, from, to)),
    add: (way, atEnd) => save(insert(grid, way, atEnd ? grid[way].length - 1 : last(way)), rect),
    take: (way) => save(remove(grid, way, last(way))),
    canAdd: (way) => grid[way].length < MOST,
    canTake: (way) => grid[way].length > 1,
    merge: () => save(merge(grid, rect), rect),
    split: (way) => save(split(grid, one, way)),
    canSplit: (way) => Boolean(one) && (one[ends[way][1]] > 1 || grid[way].length < MOST),
    unmerge: () => save(unmerge(grid, one), rect),
    even: () => save(even(grid), rect),
    mirror: () => save(mirrored(grid)),
    /** Wider, narrower, higher or lower by a factor. */
    scale: (way, by) => save(resizeTo(grid, way, rect[ends[way][0]], rect[ends[way][1]], shareOf(way) * by), rect, `scale ${way} ${rect.c} ${rect.r}`),
    resize: (way, share) => save(resizeTo(grid, way, rect[ends[way][0]], rect[ends[way][1]], share), rect),
    canScale: (way) => Boolean(rect) && rect[ends[way][1]] < grid[way].length,
    set: (values, key) => save(fill(grid, rect, values), rect, key),
    /** Gives every other part the filling and colour of the chosen one. */
    setAll: ({ type, n, color, look }) => save({ ...grid, cells: grid.cells.map((q) => ({ ...q, type, n, color, look })) }, rect),
  };
};
