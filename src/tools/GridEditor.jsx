import { useEffect, useRef, useState } from "react";
import { products } from "./products";
import { drawFlat } from "./render";
import { MOST, boxes, cellsIn, countFor, cover, even, fill, gridArea, insert, merge, mirrored, remove, resizeTo, split, startGrid, unmerge, usualCount } from "./grid";
import { LateField, Stepper, Swatches, classes } from "./controls";
import { useShape } from "./useShape";
import { SelectField, plainButton } from "./ui";
import { t } from "../i18n";

const tool = `${plainButton} !px-3 text-sm`;

/**
 * Divides a product into rows and columns. Cells are chosen on a drawing of the
 * product: a click takes one, a drag (or Shift and a click) takes several.
 */
const GridEditor = ({ layer, change }) => {
  const { name, style, size: [w, h] } = layer;
  const product = products[name];
  const grid = layer.grid || startGrid(name, style, w, h);
  const area = gridArea(name, style, w, h);
  const cells = boxes(grid, area);
  const shape = useShape(layer);
  const canvas = useRef(null);
  const board = useRef(null);
  const from = useRef(null);
  const [picked, setPicked] = useState(null);

  // Undo, or a new style, can leave the choice outside the grid.
  const rect = picked && picked.c + picked.cs <= grid.cols.length && picked.r + picked.rs <= grid.rows.length ? cover(grid, picked, picked) : null;
  const chosen = cellsIn(grid, rect);
  const one = chosen.length === 1 ? chosen[0] : null;
  const first = chosen[0];

  useEffect(() => {
    const picture = drawFlat(products[shape.name], ...shape.size, { ...shape, across: 1, up: 1 }, 700);
    [canvas.current.width, canvas.current.height] = [picture.width, picture.height];
    canvas.current.getContext("2d").drawImage(picture, 0, 0);
  }, [shape]);

  const save = (next, pick = null, key) => {
    change({ grid: next }, key);
    setPicked(pick);
  };
  const cellAt = (e) => {
    const box = board.current.getBoundingClientRect();
    const [x, y] = [((e.clientX - box.left) / box.width) * w, ((e.clientY - box.top) / box.height) * h];
    return cells.find((q) => x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h);
  };
  const pick = (cell, more) => setPicked(cover(grid, more && rect ? rect : cell, cell));
  const addOrRemove = (way) => {
    const [at, span] = way === "cols" ? ["c", "cs"] : ["r", "rs"];
    const i = rect ? rect[at] + rect[span] - 1 : grid[way].length - 1;
    return (n) => save(n > grid[way].length ? insert(grid, way, i) : remove(grid, way, i));
  };
  const label = (type) => t(product.grid.find(([key]) => key === type)[1]);

  const place = boxes(grid, area).find((q) => first && q.c === first.c && q.r === first.r);
  const counted = first && chosen.every((q) => q.type === first.type) ? countFor(name, first.type) : null;
  const sizeOf = (way) => {
    const list = grid[way];
    const [at, span, long] = way === "cols" ? [rect.c, rect.cs, area[2]] : [rect.r, rect.rs, area[3]];
    const part = list.slice(at, at + span).reduce((a, b) => a + b, 0) / list.reduce((a, b) => a + b, 0);
    return { value: Math.round(part * long * 10) / 10, onChange: (cm) => save(resizeTo(grid, way, at, span, cm / long), rect) };
  };

  return (
    <>
      <p className="text-sm text-gray-600">
        {t(["Click a part of the drawing to change it. Drag across several parts to choose them together, then merge them.", "انقر على جزء من الرسم لتغييره. اسحب فوق عدة أجزاء لاختيارها معاً ثم ادمجها."])}
      </p>
      <div
        ref={board}
        dir="ltr"
        role="group"
        aria-label={t(["Rows and columns of the product", "صفوف وأعمدة المنتج"])}
        className="relative mx-auto w-full touch-none select-none bg-limestone"
        style={{ maxWidth: `calc(46vh * ${w / h})` }}
        onPointerDown={(e) => {
          const cell = cellAt(e);
          if (!cell || e.button) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          from.current = e.shiftKey && rect ? rect : cell;
          setPicked(cover(grid, from.current, cell));
        }}
        onPointerMove={(e) => {
          const cell = from.current && cellAt(e);
          if (cell) setPicked(cover(grid, from.current, cell));
        }}
        onPointerUp={() => { from.current = null; }}
        onPointerCancel={() => { from.current = null; }}
      >
        <canvas ref={canvas} aria-hidden="true" className="block w-full h-auto" />
        {cells.map((q, i) => {
          const on = chosen.includes(grid.cells[i]);
          return (
            <button
              key={`${q.c} ${q.r}`}
              type="button"
              aria-pressed={on}
              aria-label={t([`Column ${q.c + 1}, row ${q.r + 1}: ${label(q.type)}`, `العمود ${q.c + 1}، الصف ${q.r + 1}: ${label(q.type)}`])}
              onClick={(e) => { if (e.detail === 0) pick(grid.cells[i], e.shiftKey); }}
              className={`absolute border ${on ? "z-10 border-2 border-maroon bg-maroon/25" : "border-dashed border-maroon/50 hover:bg-maroon/10"} ${classes.focus}`}
              style={{ left: `${(q.x / w) * 100}%`, top: `${(q.y / h) * 100}%`, width: `${(q.w / w) * 100}%`, height: `${(q.h / h) * 100}%` }}
            />
          );
        })}
      </div>

      <div className="flex flex-wrap gap-x-6 gap-y-4">
        <Stepper label={["Columns", "الأعمدة"]} value={grid.cols.length} min={1} max={MOST} onChange={addOrRemove("cols")} />
        <Stepper label={["Rows", "الصفوف"]} value={grid.rows.length} min={1} max={MOST} onChange={addOrRemove("rows")} />
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={chosen.length < 2} onClick={() => save(merge(grid, rect), rect)} className={tool}>{t(["Merge", "دمج"])}</button>
        <button type="button" disabled={!one || (one.cs === 1 && grid.cols.length >= MOST)} onClick={() => save(split(grid, one, "cols"))} className={tool}>{t(["Split into columns", "تقسيم إلى أعمدة"])}</button>
        <button type="button" disabled={!one || (one.rs === 1 && grid.rows.length >= MOST)} onClick={() => save(split(grid, one, "rows"))} className={tool}>{t(["Split into rows", "تقسيم إلى صفوف"])}</button>
        {one && one.cs * one.rs > 1 && <button type="button" onClick={() => save(unmerge(grid, one), rect)} className={tool}>{t(["Unmerge", "إلغاء الدمج"])}</button>}
        <button type="button" onClick={() => save(even(grid), rect)} className={tool}>{t(["Equal sizes", "مقاسات متساوية"])}</button>
        <button type="button" onClick={() => save(mirrored(grid))} className={tool}>{t(["Mirror", "عكس"])}</button>
        {layer.grid && <button type="button" onClick={() => save(null)} className={tool}>{t(["Standard layout", "التصميم الأساسي"])}</button>}
      </div>

      {first && (
        <div className="bg-limestone rounded p-4 flex flex-col gap-4">
          <SelectField
            label={chosen.length > 1 ? [`${chosen.length} parts chosen`, `${chosen.length} أجزاء محددة`] : ["This part", "هذا الجزء"]}
            value={first.type}
            options={product.grid}
            onChange={(type) => save(fill(grid, rect, { type, n: undefined }), rect)}
          />
          <div className="grid grid-cols-2 gap-4">
            {rect.cs < grid.cols.length && <LateField key={`w ${rect.c} ${rect.cs}`} label={["Width", "العرض"]} min={1} max={Math.floor(area[2])} {...sizeOf("cols")} />}
            {rect.rs < grid.rows.length && <LateField key={`h ${rect.r} ${rect.rs}`} label={["Height", "الارتفاع"]} min={1} max={Math.floor(area[3])} {...sizeOf("rows")} />}
            {counted && <Stepper label={counted[0]} value={first.n ?? Math.max(usualCount(first.type, place.w, place.h), counted[1])} min={counted[1]} max={MOST} onChange={(n) => save(fill(grid, rect, { n }), rect)} />}
          </div>
          <Swatches label={["Colour of this part", "لون هذا الجزء"]} colors={product.colors} value={first.color || layer.color} onChange={(color) => save(fill(grid, rect, { color }), rect, `part colour ${rect.c} ${rect.r}`)} />
          {chosen.some((q) => q.color) && <button type="button" onClick={() => save(fill(grid, rect, { color: undefined }), rect)} className={`${tool} self-start`}>{t(["Same colour as the rest", "نفس لون الباقي"])}</button>}
        </div>
      )}
    </>
  );
};

export default GridEditor;
