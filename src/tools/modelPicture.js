// Pictures of 3D products with nothing behind them, to lay on a photo or show as a small choice.

import { createModelStage } from "./modelStage";

let stage = null;
let host = null;
let rest = 0;
const ready = (w, h) => {
  if (!stage) {
    host = document.createElement("div");
    document.body.append(host);
    host.style.cssText = "position:fixed;left:-9999px;top:0";
    stage = createModelStage(host, 1, true);
  }
  Object.assign(host.style, { width: `${w}px`, height: `${h}px` });
  stage.resize();
  stage.clear();
  // Given back when nothing has been drawn for a while: a browser allows only a few 3D views.
  clearTimeout(rest);
  rest = setTimeout(() => { stage?.dispose(); host.remove(); stage = null; }, 6000);
  return stage;
};

/** The canvas without its empty edges. */
const trim = (canvas) => {
  const { width: w, height: h } = canvas;
  const { data } = canvas.getContext("2d").getImageData(0, 0, w, h);
  let [x0, y0, x1, y1] = [w, h, 0, 0];
  for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) if (data[(y * w + x) * 4 + 3] > 8) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  if (x1 <= x0 || y1 <= y0) return canvas;
  const cut = Object.assign(document.createElement("canvas"), { width: x1 - x0 + 1, height: y1 - y0 + 1 });
  cut.getContext("2d").drawImage(canvas, -x0, -y0);
  return cut;
};

/** A product seen from `turn` degrees round it and `high` degrees above. Throws where there is no 3D. */
export const modelPicture = (parts, { turn = 30, high = 14, w = 1000, h = 800, whole = false } = {}) => {
  const s = ready(w, h);
  s.show(parts);
  const [a, b] = [(turn * Math.PI) / 180, (high * Math.PI) / 180];
  const canvas = s.picture([Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)]);
  return whole ? canvas : trim(canvas);
};
