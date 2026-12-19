import { useEffect, useRef, useState } from "react";
import { FaDownload, FaImage, FaMinus, FaPlus } from "react-icons/fa";
import { backdrop, createStage, firstView } from "./stage3d";
import { useShape } from "./useShape";
import { download, plainButton, toBlob } from "./ui";
import { t } from "../i18n";

const views = [
  ["corner", ["Corner", "زاوية"], [0.65, 0.42, 1]],
  ["front", ["Front", "أمام"], [0, 0.02, 1]],
  ["side", ["Side", "جانب"], [1, 0.12, 0.02]],
  ["back", ["Back", "خلف"], [-0.5, 0.3, -1]],
  ["top", ["Top", "أعلى"], [0, 1, 0.01]],
];
/** The chosen product as a 3D model to turn round. `onPlace` gets the view as a cut-out picture. */
const Viewer3D = ({ layer, fontsReady, onPlace }) => {
  const host = useRef(null);
  const stage = useRef(null);
  const shown = useRef(null);
  const [failed, setFailed] = useState(false);
  const [opens, setOpens] = useState(false);
  const [amount, setAmount] = useState(0);
  const [sizes, setSizes] = useState(true);
  const settings = useRef({});
  settings.current = { amount, sizes };

  useEffect(() => {
    try {
      stage.current = createStage(host.current);
    } catch {
      setFailed(true); // no WebGL on this device
      return undefined;
    }
    const watcher = new ResizeObserver(() => stage.current.resize());
    watcher.observe(host.current);
    return () => {
      watcher.disconnect();
      stage.current.dispose();
      stage.current = shown.current = null;
    };
  }, []);

  // Moving the product on the photo does not change the model.
  const { id, name, style } = layer;
  const shape = useShape(layer);
  useEffect(() => {
    const s = stage.current;
    if (!s) return;
    setOpens(s.show(shape));
    s.open(settings.current.amount);
    s.rulers(settings.current.sizes);
    const kind = `${id} ${shape.name} ${shape.style} ${shape.across} ${shape.up}`;
    if (shown.current !== kind) {
      shown.current = kind;
      s.resize();
      s.look(firstView(shape));
    }
  }, [id, shape, fontsReady]);

  useEffect(() => stage.current?.open(amount), [amount]);
  useEffect(() => stage.current?.rulers(sizes), [sizes]);

  if (failed)
    return (
      <p role="alert" className="bg-white border border-gray-200 rounded p-6 text-gray-700">
        {t(["This device or browser cannot show 3D. The photo view works as usual.", "لا يدعم هذا الجهاز أو المتصفح العرض ثلاثي الأبعاد. معاينة الصورة تعمل كالمعتاد."])}
      </p>
    );

  return (
    <div>
      <div
        ref={host}
        dir="ltr"
        role="img"
        aria-label={t(["3D model. Drag to turn it.", "نموذج ثلاثي الأبعاد. اسحب لتدويره."])}
        className="w-full aspect-[4/5] sm:aspect-[3/2] max-h-[72vh] rounded-sm overflow-hidden cursor-grab active:cursor-grabbing"
        style={{ backgroundColor: backdrop }}
      />
      <div className="mt-4 flex flex-wrap gap-2">
        {views.map(([key, label, at]) => (
          <button key={key} type="button" onClick={() => stage.current.look(at)} className={`${plainButton} !px-3 text-sm`}>{t(label)}</button>
        ))}
        <button type="button" aria-label={t(["Zoom in", "تكبير"])} onClick={() => stage.current.zoom(0.82)} className={`${plainButton} !px-3.5`}><FaPlus size={12} aria-hidden="true" /></button>
        <button type="button" aria-label={t(["Zoom out", "تصغير"])} onClick={() => stage.current.zoom(1.22)} className={`${plainButton} !px-3.5`}><FaMinus size={12} aria-hidden="true" /></button>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
        {opens && (
          <label className="flex items-center gap-3 text-sm font-medium text-gray-700">
            {t(["Open it", "افتحه"])}
            <input type="range" min="0" max="1" step="0.02" value={amount} onChange={(e) => setAmount(Number(e.target.value))} className="w-40 accent-[#8A1538]" />
          </label>
        )}
        <label className="flex items-center gap-2 min-h-[44px] text-sm font-medium text-gray-700">
          <input type="checkbox" checked={sizes} onChange={(e) => setSizes(e.target.checked)} className="w-5 h-5 accent-[#8A1538]" />
          {t(["Show sizes", "إظهار المقاسات"])}
        </label>
      </div>
      <div className="mt-3 flex flex-wrap gap-3">
        <button type="button" onClick={() => { const picture = stage.current.picture(true); if (picture) onPlace(picture); }} className={plainButton}>
          <FaImage size={15} aria-hidden="true" /> {t(["Place this view on the photo", "ضع هذا المنظر على الصورة"])}
        </button>
        <button type="button" onClick={async () => download(await toBlob(stage.current.picture(false)), `ehan-tech-${name}-${style}-3d.png`)} className={plainButton}>
          <FaDownload size={14} aria-hidden="true" /> {t(["Save the 3D picture", "حفظ الصورة ثلاثية الأبعاد"])}
        </button>
      </div>
      <p className="mt-4 text-sm text-gray-600">{t(["Drag to turn the model. Pinch or use the buttons to zoom.", "اسحب لتدوير النموذج، واستخدم إصبعين أو الأزرار للتكبير."])}</p>
    </div>
  );
};

export default Viewer3D;
