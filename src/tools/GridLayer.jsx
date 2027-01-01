import { FaImage } from "react-icons/fa";
import { Slider, Swatches } from "./controls";
import { startLayouts } from "./designLayers";
import { boxes } from "./grid";
import PartsBar from "./PartsBar";
import { useGridEdit } from "./useGridEdit";
import { FileButton, TextField, photoToCanvas, plainButton } from "./ui";
import { t } from "../i18n";

const kinds = [["photo", ["Photo", "صورة"]], ["fill", ["Colour", "لون"]], ["words", ["Words", "كلمات"]], ["space", ["Empty", "فارغ"]]];

/** The ready layouts to begin a photo grid with. */
export const LayoutTray = ({ onPick }) => (
  <div className="grid grid-cols-3 min-[420px]:grid-cols-4 gap-2">
    {startLayouts.map(([key, label, make]) => {
      const { cols, rows, cells } = make(), [w, h] = [cols, rows].map((list) => list.reduce((a, b) => a + b, 0));
      return (
        <button key={key} type="button" onClick={() => onPick(make())} className={`${plainButton} !flex-col !px-1 py-2 text-xs`}>
          <svg viewBox={`-0.05 -0.05 ${w + 0.1} ${h + 0.1}`} width="44" height="36" fill="none" stroke="currentColor" aria-hidden="true">{boxes({ cols, rows, cells }, [0, 0, w, h]).map((q) => <rect key={`${q.c} ${q.r}`} x={q.x} y={q.y} width={q.w} height={q.h} strokeWidth="1.5" vectorEffect="non-scaling-stroke" />)}</svg>
          {t(label)}
        </button>
      );
    })}
  </div>
);

/** Columns, rows, photos, colours and words of a photo grid on a product. `update(change)` changes the layer. */
const GridLayer = ({ layer, colours, update, onProblem }) => {
  const edit = useGridEdit(layer.grid, (grid) => update((l) => ({ ...l, grid })), layer.pick, (pick) => update((l) => ({ ...l, pick })));
  const { first } = edit;
  /** The first goes in the chosen part, the rest in the empty ones after it. */
  const addPhotos = async (files) => {
    try {
      const images = await Promise.all([...files].map((file) => photoToCanvas(file, 1400)));
      update((l) => {
        const order = [...l.grid.cells].sort((a, b) => a.r - b.r || a.c - b.c), mine = first && order.find((q) => q.c === first.c && q.r === first.r);
        const room = [...(mine ? [mine] : []), ...order.filter((q) => q !== mine && q.type === "photo" && !q.image)];
        return { ...l, grid: { ...l.grid, cells: l.grid.cells.map((q) => { const image = images[room.indexOf(q)]; return image && room.includes(q) ? { ...q, type: "photo", image } : q; }) } };
      });
    } catch { onProblem(true); }
  };
  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <FileButton multiple onFile={addPhotos} className={plainButton}><FaImage size={13} aria-hidden="true" /> {first ? t(["Photo for this part", "صورة لهذا الجزء"]) : t(["Add photos", "أضف صوراً"])}</FileButton>
        <p className="flex-1 min-w-[12rem] text-sm text-gray-700">{t(["Tap a part on the product or a button below. Press Done to move the whole grid.", "اضغط على جزء في المنتج أو على زر في الأسفل. اضغط تم لتحريك الشبكة كلها."])}</p>
      </div>
      <PartsBar hint={["Tap a part, then slide over others to merge them.", "اضغط على جزء ثم مرّر فوق أجزاء أخرى لدمجها."]} edit={edit} kinds={kinds} colours={colours} colour={first?.color || "#C8A464"} onColour={first && first.type !== "photo" && first.type !== "space" ? (color) => edit.set({ color }) : undefined} onDone={layer.pick ? () => update((l) => ({ ...l, pick: null })) : undefined} />
      {first?.type === "words" && (
        <>
          <TextField label={["Words in this part", "الكلمات في هذا الجزء"]} rows={2} maxLength={160} value={first.text || ""} onChange={(text) => edit.set({ text })} />
          <Swatches label={["Colour of the words", "لون الكلمات"]} colors={colours} value={first.ink || "#1F1D24"} onChange={(ink) => edit.set({ ink })} />
        </>
      )}
      <div className="grid grid-cols-3 gap-4">
        <Slider label={["Gap", "الفراغ"]} max={20} step={1} value={layer.gap} onChange={(gap) => update((l) => ({ ...l, gap }))} />
        <Slider label={["Corners", "الزوايا"]} max={30} step={1} value={layer.corner} onChange={(corner) => update((l) => ({ ...l, corner }))} />
        <Slider label={["Height", "الارتفاع"]} min={0.2} max={2.5} value={layer.ratio} onChange={(ratio) => update((l) => ({ ...l, ratio }))} />
      </div>
    </>
  );
};

export default GridLayer;
