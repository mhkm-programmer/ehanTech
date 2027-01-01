import { useRef } from "react";
import { MOST, boxes, countFor, usualCount } from "./grid";
import { useGridEdit } from "./useGridEdit";
import { LateField, Stepper, classes } from "./controls";
import { SelectField, plainButton } from "./ui";
import { t } from "../i18n";

export const gridTool = `${plainButton} !px-3 text-sm`;

/**
 * The rows and columns of a product, over a drawing of it. Cells are chosen on the
 * drawing: a click takes one, a drag (or Shift and a click) takes several.
 *   grid, onChange(grid, key)   see grid.js
 *   size, area                  the product's width and height, and the part that is divided
 *   kinds, countAs              what a cell can be, and the product name its counts go by
 *   drawing, tools              the drawing, and more buttons beside Merge and Split
 *   picked, onPicked            the choice, when something else shows it too
 *   children(chosen)            settings of the chosen cells: { rect, first, cells, set(values, key) }
 */
const GridBoard = ({ grid, onChange, size: [w, h], area, kinds, countAs, drawing, tools, children, picked, onPicked }) => {
  const cells = boxes(grid, area);
  const board = useRef(null);
  const from = useRef(null);
  const edit = useGridEdit(grid, onChange, picked, onPicked);
  const { rect, chosen, one, first, set, range } = edit;

  const cellAt = (e) => {
    const box = board.current.getBoundingClientRect();
    const [x, y] = [((e.clientX - box.left) / box.width) * w, ((e.clientY - box.top) / box.height) * h];
    return cells.find((q) => x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h);
  };
  const pick = (cell, more) => range(more && rect ? rect : cell, cell);
  const addOrRemove = (way) => (n) => (n > grid[way].length ? edit.add(way) : edit.take(way));
  const label = (type) => t(kinds.find(([key]) => key === type)[1]);

  const place = cells.find((q) => first && q.c === first.c && q.r === first.r);
  const counted = first && chosen.every((q) => q.type === first.type) ? countFor(countAs, first.type) : null;
  const sizeOf = (way) => {
    const long = area[way === "cols" ? 2 : 3];
    return { value: Math.round(edit.shareOf(way) * long * 10) / 10, onChange: (cm) => edit.resize(way, cm / long) };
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
          range(from.current, cell);
        }}
        onPointerMove={(e) => {
          const cell = from.current && cellAt(e);
          if (cell) range(from.current, cell);
        }}
        onPointerUp={() => { from.current = null; }}
        onPointerCancel={() => { from.current = null; }}
      >
        {drawing}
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
        <button type="button" disabled={chosen.length < 2} onClick={edit.merge} className={gridTool}>{t(["Merge", "دمج"])}</button>
        <button type="button" disabled={!edit.canSplit("cols")} onClick={() => edit.split("cols")} className={gridTool}>{t(["Split into columns", "تقسيم إلى أعمدة"])}</button>
        <button type="button" disabled={!edit.canSplit("rows")} onClick={() => edit.split("rows")} className={gridTool}>{t(["Split into rows", "تقسيم إلى صفوف"])}</button>
        {one && one.cs * one.rs > 1 && <button type="button" onClick={edit.unmerge} className={gridTool}>{t(["Unmerge", "إلغاء الدمج"])}</button>}
        <button type="button" onClick={edit.even} className={gridTool}>{t(["Equal sizes", "مقاسات متساوية"])}</button>
        <button type="button" onClick={edit.mirror} className={gridTool}>{t(["Mirror", "عكس"])}</button>
        {tools}
      </div>

      {first && (
        <div className="bg-limestone rounded p-4 flex flex-col gap-4">
          <SelectField
            label={chosen.length > 1 ? [`${chosen.length} parts chosen`, `${chosen.length} أجزاء محددة`] : ["This part", "هذا الجزء"]}
            value={first.type}
            options={kinds}
            onChange={(type) => set({ type, n: undefined })}
          />
          <div className="grid grid-cols-2 gap-4">
            {rect.cs < grid.cols.length && <LateField key={`w ${rect.c} ${rect.cs}`} label={["Width", "العرض"]} min={1} max={Math.floor(area[2])} {...sizeOf("cols")} />}
            {rect.rs < grid.rows.length && <LateField key={`h ${rect.r} ${rect.rs}`} label={["Height", "الارتفاع"]} min={1} max={Math.floor(area[3])} {...sizeOf("rows")} />}
            {counted && <Stepper label={counted[0]} value={first.n ?? Math.max(usualCount(first.type, place.w, place.h), counted[1])} min={counted[1]} max={MOST} onChange={(n) => set({ n })} />}
          </div>
          {children({ rect, first, cells: chosen, set })}
        </div>
      )}
    </>
  );
};

export default GridBoard;
