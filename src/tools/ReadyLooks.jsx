import { useEffect, useRef, useState } from "react";
import { restyle, styles } from "./modelStyles";
import { modelPicture } from "./modelPicture";
import { t } from "../i18n";

/** The chosen product in every ready style, each drawn in 3D: tap one to take it. */
const ReadyLooks = ({ parts, onPick }) => {
  const [pictures, setPictures] = useState({});
  // The product as it was when it was chosen: a tap changes its colours, not these pictures.
  const start = useRef(parts);
  const box = useRef(null);
  useEffect(() => {
    let job = 0;
    let live = true;
    const left = styles.map(([key]) => key);
    const next = () => {
      const key = left.shift();
      if (!live || !key) return;
      try {
        const url = modelPicture(restyle(start.current, key), { w: 220, h: 165, whole: true, high: 18 }).toDataURL("image/webp", 0.85);
        setPictures((p) => ({ ...p, [key]: url }));
      } catch { return; /* no 3D: the names are enough */ }
      job = setTimeout(next, 16);
    };
    const watcher = new IntersectionObserver(([e]) => { if (e.isIntersecting) { watcher.disconnect(); job = setTimeout(next, 120); } }, { rootMargin: "100px" });
    watcher.observe(box.current);
    return () => { live = false; clearTimeout(job); watcher.disconnect(); };
  }, []);
  return (
    <div ref={box} className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-3 gap-2">
      {styles.map(([key, name]) => (
        <button key={key} type="button" onClick={() => onPick(key)} className="p-1.5 flex flex-col rounded-md border border-gray-200 bg-white text-xs sm:text-sm leading-snug text-ink text-center hover:border-maroon focus-visible:outline focus-visible:outline-2 focus-visible:outline-maroon">
          {pictures[key] ? <img src={pictures[key]} alt="" width="220" height="165" className="w-full h-auto" /> : <span className="block w-full aspect-[4/3] bg-limestone rounded-sm" />}
          <span className="mt-1 m-auto">{t(name)}</span>
        </button>
      ))}
    </div>
  );
};

export default ReadyLooks;
