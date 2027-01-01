import { boxes, countFor, usualCount, MOST } from "./grid";
import { classes } from "./controls";
import { t } from "../i18n";

const button = `shrink-0 min-h-[48px] min-w-[60px] px-2 flex flex-col items-center justify-center gap-1 rounded-md border border-gray-300 bg-white text-xs font-semibold text-ink whitespace-nowrap enabled:hover:border-maroon enabled:hover:text-maroon disabled:opacity-35 ${classes.focus}`;
/** Small drawings of what each button does: lines of a 20 × 16 box. */
const shapes = {
  addcol: "M1 1h11v14H1zM6.5 1v14M16 5v6M13 8h6", takecol: "M1 1h11v14H1zM6.5 1v14M13.5 8h6",
  addrow: "M1 1h11v14H1zM1 8h11M16 5v6M13 8h6", takerow: "M1 1h11v14H1zM1 8h11M13.5 8h6",
  splitcol: "M2 1h16v14H2zM10 1v14", splitrow: "M2 1h16v14H2zM2 8h16", merge: "M2 1h16v14H2zM5 8h4M7 6l2 2-2 2M15 8h-4M13 6l-2 2 2 2",
  unmerge: "M2 1h16v14H2zM10 1v14M2 8h16", wide: "M4 8h12M7 5L4 8l3 3M13 5l3 3-3 3M1 2v12M19 2v12", thin: "M1 8h6M5 5l3 3-3 3M19 8h-6M15 5l-3 3 3 3",
  high: "M10 3v10M7 6l3-3 3 3M7 10l3 3 3-3M4 1h12M4 15h12", low: "M10 1v5M7 4l3 3 3-3M10 15v-5M7 12l3-3 3 3", even: "M1 2h18v12H1zM7 2v12M13 2v12", mirror: "M10 1v14M7 4L2 8l5 4zM13 4l5 4-5 4z",
  same: "M2 1h7v6H2zM11 1h7v6h-7zM2 9h7v6H2zM11 9h7v6h-7z",
};
const Glyph = ({ name }) => <svg viewBox="0 0 20 16" width="20" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={shapes[name]} /></svg>;
const row = "flex lg:flex-wrap gap-1.5 relative overflow-x-auto no-scrollbar py-0.5";

/**
 * The tools for columns and rows, right under the picture. `edit` comes from useGridEdit.
 *   kinds, countAs, size   what a part can be, and the product its counts go by
 *   colours, colour        [[hex, name], ...] and the colour the chosen part has now
 *   onColour(hex)          leave out where parts have no colour of their own
 */
const PartsBar = ({ edit, kinds, countAs, size = [100, 100], colours = [], colour, onColour, onDone, hint, children }) => {
  const { grid, rect, first, chosen, one } = edit;
  const place = first && boxes(grid, [0, 0, ...size]).find((q) => q.c === first.c && q.r === first.r);
  const counted = first && countAs && chosen.every((q) => q.type === first.type) ? countFor(countAs, first.type) : null;
  const n = counted && (first.n ?? Math.max(usualCount(first.type, place.w, place.h), counted[1]));
  const tools = [
    ["addcol", ["Add column", "إضافة عمود"], () => edit.add("cols"), edit.canAdd("cols")],
    ["addrow", ["Add row", "إضافة صف"], () => edit.add("rows"), edit.canAdd("rows")],
    ["splitcol", ["Split across", "تقسيم عرضي"], () => edit.split("cols"), edit.canSplit("cols")],
    ["splitrow", ["Split down", "تقسيم طولي"], () => edit.split("rows"), edit.canSplit("rows")],
    ["merge", ["Merge", "دمج"], edit.merge, chosen.length > 1],
    ...(one && one.cs * one.rs > 1 ? [["unmerge", ["Unmerge", "إلغاء الدمج"], edit.unmerge, true]] : []),
    ["wide", ["Wider", "أعرض"], () => edit.scale("cols", 1.12), edit.canScale("cols")],
    ["thin", ["Narrower", "أضيق"], () => edit.scale("cols", 1 / 1.12), edit.canScale("cols")],
    ["high", ["Taller", "أطول"], () => edit.scale("rows", 1.12), edit.canScale("rows")],
    ["low", ["Shorter", "أقصر"], () => edit.scale("rows", 1 / 1.12), edit.canScale("rows")],
    ["takecol", ["Delete column", "حذف عمود"], () => edit.take("cols"), edit.canTake("cols")],
    ["takerow", ["Delete row", "حذف صف"], () => edit.take("rows"), edit.canTake("rows")],
    ["even", ["Equal sizes", "مقاسات متساوية"], edit.even, true],
    ["mirror", ["Mirror", "عكس"], edit.mirror, true],
    ["same", ["All like this", "الكل مثله"], () => edit.setAll(first), Boolean(one)],
  ];
  return (
    <div className="parts-bar rounded-md border-2 border-maroon bg-white p-2 flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <p aria-live="polite" className="text-sm text-ink">
          {rect
            ? <strong>{chosen.length > 1 ? t([`${chosen.length} parts chosen`, `${chosen.length} أجزاء محددة`]) : t([`Column ${rect.c + 1}, row ${rect.r + 1}`, `العمود ${rect.c + 1}، الصف ${rect.r + 1}`])}</strong>
            : t(hint || ["Tap a part. Slide over several to merge them. Drag a line to move it.", "اضغط على جزء. مرّر فوق عدة أجزاء لدمجها. اسحب الخط لتحريكه."])}
        </p>
        {onDone && <button type="button" onClick={onDone} className={`shrink-0 min-h-[40px] px-4 rounded-md bg-maroon text-white text-sm font-semibold hover:bg-maroon-deep ${classes.focus}`}>{t(["Done", "تم"])}</button>}
      </div>
      <div role="group" aria-label={t(["Columns and rows", "الأعمدة والصفوف"])} className={row}>
        {tools.map(([key, label, act, can]) => <button key={key} type="button" data-part-tool={key} disabled={!can} onClick={act} className={button}><Glyph name={key} /> {t(label)}</button>)}
      </div>
      {first && kinds.length > 1 && (
        <div role="group" aria-label={t(["What fills this part", "محتوى هذا الجزء"])} className={row}>
          {kinds.map(([key, label]) => { const on = chosen.every((q) => q.type === key); return <button key={key} type="button" aria-pressed={on} onClick={() => edit.set({ type: key, n: undefined })} className={`shrink-0 min-h-[42px] px-3 rounded-full border text-sm font-semibold whitespace-nowrap ${classes.focus} ${on ? "bg-maroon border-maroon text-white" : "bg-white border-gray-300 text-ink hover:border-maroon"}`}>{t(label)}</button>; })}
        </div>
      )}
      {first && (counted || onColour || children) && (
        <div className={`${row} items-center`}>
          {counted && (
            <div role="group" aria-label={t(counted[0])} className="shrink-0 inline-flex items-center gap-1 pe-2 text-sm font-medium text-gray-700">
              {t(counted[0])}
              <button type="button" aria-label={t(["Less", "أقل"])} disabled={n <= counted[1]} onClick={() => edit.set({ n: n - 1 })} className={`${classes.iconButton} border border-gray-300 text-lg`}>−</button>
              <output className="w-6 text-center font-bold text-ink">{n}</output>
              <button type="button" aria-label={t(["More", "أكثر"])} disabled={n >= MOST} onClick={() => edit.set({ n: n + 1 })} className={`${classes.iconButton} border border-gray-300 text-lg`}>+</button>
            </div>
          )}
          {onColour && colours.map(([hex, name]) => <button key={hex} type="button" title={t(name)} aria-label={t(name)} aria-pressed={colour === hex} onClick={() => onColour(hex)} className={`shrink-0 w-9 h-9 rounded-full border border-gray-400 ${classes.focus} ${colour === hex ? "ring-2 ring-offset-1 ring-maroon" : ""}`} style={{ backgroundColor: hex }} />)}
          {onColour && <input type="color" aria-label={t(["Another colour", "لون آخر"])} value={colour} onChange={(e) => onColour(e.target.value)} className="shrink-0 w-11 h-10 rounded border border-gray-300 bg-white" />}
          {children}
        </div>
      )}
    </div>
  );
};

export default PartsBar;
