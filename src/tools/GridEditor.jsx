import { useEffect, useRef } from "react";
import { products } from "./products";
import { drawFlat } from "./render";
import { gridArea, startGrid } from "./grid";
import { Swatches } from "./controls";
import { useShape } from "./useShape";
import GridBoard, { gridTool } from "./GridBoard";
import { t } from "../i18n";

/** Divides a product of the designer into rows and columns. */
const GridEditor = ({ layer, change, picked, onPicked }) => {
  const { name, style, size } = layer;
  const product = products[name];
  const shape = useShape(layer);
  const canvas = useRef(null);

  useEffect(() => {
    const picture = drawFlat(products[shape.name], ...shape.size, { ...shape, across: 1, up: 1 }, 700);
    [canvas.current.width, canvas.current.height] = [picture.width, picture.height];
    canvas.current.getContext("2d").drawImage(picture, 0, 0);
  }, [shape]);

  return (
    <GridBoard
      grid={layer.grid || startGrid(name, style, ...size)}
      onChange={(grid, key) => change({ grid }, key)}
      size={size}
      area={gridArea(name, style, ...size)}
      picked={picked}
      onPicked={onPicked}
      kinds={product.grid}
      countAs={name}
      drawing={<canvas ref={canvas} aria-hidden="true" className="block w-full h-auto" />}
      tools={layer.grid && <button type="button" onClick={() => change({ grid: null })} className={gridTool}>{t(["Standard layout", "التصميم الأساسي"])}</button>}
    >
      {({ rect, first, cells, set }) => (
        <>
          <Swatches label={["Colour of this part", "لون هذا الجزء"]} colors={product.colors} value={first.color || layer.color} onChange={(color) => set({ color }, `part colour ${rect.c} ${rect.r}`)} />
          {cells.some((q) => q.color) && <button type="button" onClick={() => set({ color: undefined })} className={`${gridTool} self-start`}>{t(["Same colour as the rest", "نفس لون الباقي"])}</button>}
        </>
      )}
    </GridBoard>
  );
};

export default GridEditor;
