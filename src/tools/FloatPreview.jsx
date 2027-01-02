import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { t } from "../i18n";

/**
 * On phones, a small copy of the design that pops up when the big one has scrolled away,
 * and goes back to it when tapped. `source()` gives the canvas to copy; `area` is the ref
 * of the tool, so the copy goes away once the visitor leaves it.
 */
const FloatPreview = ({ source, area, label = ["Your design", "تصميمك"] }) => {
  const [on, setOn] = useState(false);
  const small = useRef(null);
  const latest = useRef(source);
  latest.current = source;

  useEffect(() => {
    let waiting = 0;
    const check = () => {
      waiting = 0;
      const big = latest.current()?.getBoundingClientRect();
      const tool = area.current?.getBoundingClientRect();
      if (!big?.height || !tool || window.innerWidth >= 1024) { setOn(false); return; }
      // Under the header counts as gone. Before the design is reached there is nothing to show.
      setOn(big.bottom < 110 && tool.bottom > 160);
    };
    const later = () => { waiting ||= requestAnimationFrame(check); };
    window.addEventListener("scroll", later, { passive: true });
    window.addEventListener("resize", later);
    check();
    return () => {
      window.removeEventListener("scroll", later);
      window.removeEventListener("resize", later);
      cancelAnimationFrame(waiting);
    };
  }, [area]);

  // Copied a few times a second while it shows, whatever kind of drawing it is.
  useEffect(() => {
    if (!on) return undefined;
    const copy = () => {
      const [from, to] = [latest.current(), small.current];
      if (!from?.width || !to) return;
      const width = 240;
      const height = Math.round((width * from.height) / from.width);
      if (to.width !== width || to.height !== height) Object.assign(to, { width, height });
      to.getContext("2d").drawImage(from, 0, 0, width, height);
    };
    copy();
    const timer = setInterval(copy, 400);
    return () => clearInterval(timer);
  }, [on]);

  if (!on) return null;
  return createPortal(
    <button
      type="button"
      aria-label={t(["Back to your design", "العودة إلى تصميمك"])}
      onClick={() => {
        const top = latest.current().getBoundingClientRect().top + window.scrollY - 90;
        window.scrollTo({ top, behavior: "smooth" });
      }}
      className="lg:hidden fixed start-3 bottom-[76px] z-[900] w-[104px] rounded-lg bg-white p-1 shadow-xl ring-1 ring-black/15 motion-safe:animate-[pop_.18s_ease-out] focus-visible:outline focus-visible:outline-2 focus-visible:outline-maroon"
    >
      <canvas ref={small} className="block w-full h-auto max-h-[140px] object-contain rounded" />
      <span className="block py-1 text-xs font-semibold text-maroon">{t(label)}</span>
    </button>,
    document.body,
  );
};

export default FloatPreview;
