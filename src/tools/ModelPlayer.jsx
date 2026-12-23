import { useEffect, useRef, useState } from "react";
import { FaExpand, FaPause, FaPlay } from "react-icons/fa";
import { createModelStage } from "./modelStage";
import { playModel } from "./modelMoves";
import { t } from "../i18n";

const button = "w-11 h-11 shrink-0 grid place-items-center rounded-full bg-maroon text-white hover:bg-maroon-deep focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-maroon";
const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Plays a 3D design like a video, over and over, while it is on the screen. Dragging it
 * sideways stops the film and turns the design by hand. `move` is one of modelMoves.js.
 */
const ModelPlayer = ({ parts, place = "room", photo = null, move = "tour", seconds = 12, still = false, className = "h-[52vw] max-h-[60vh] min-h-[260px]" }) => {
  const box = useRef(null);
  const host = useRef(null);
  const slider = useRef(null);
  const stage = useRef(null);
  const film = useRef(null);
  const at = useRef(0); // where the film is, 0 to 1
  const seen = useRef(false);
  const waiting = useRef(null); // a design that came in while the player was off the screen
  const drag = useRef(null);
  const [playing, setPlaying] = useState(() => !calm());
  const [failed, setFailed] = useState(false);
  const running = playing && !still;

  useEffect(() => {
    let made;
    try { made = createModelStage(host.current, Math.min(window.devicePixelRatio, 1.5)); } catch { setFailed(true); return undefined; }
    stage.current = made;
    Object.assign(made.controls, { enableZoom: false, enablePan: false });
    made.canvas.style.touchAction = "pan-y"; // a finger moving up or down still scrolls the page
    const sizes = new ResizeObserver(() => { made.resize(); if (seen.current) film.current?.(at.current); });
    const watcher = new IntersectionObserver(([e]) => {
      seen.current = e.isIntersecting;
      if (seen.current) { waiting.current?.(); waiting.current = null; }
    }, { rootMargin: "100px" });
    sizes.observe(host.current);
    watcher.observe(host.current);
    return () => { sizes.disconnect(); watcher.disconnect(); made.dispose(); stage.current = null; film.current = null; };
  }, []);

  useEffect(() => {
    if (!stage.current) return;
    const load = () => {
      if (!stage.current) return;
      film.current = playModel(stage.current, { parts, place, photo, move }).frame;
      film.current(at.current);
    };
    if (seen.current) load();
    else waiting.current = load;
  }, [parts, place, photo, move]);
  useEffect(() => { at.current = 0; }, [move]);

  useEffect(() => {
    if (!running) return undefined;
    let last = performance.now();
    let job = requestAnimationFrame(function step(now) {
      job = requestAnimationFrame(step);
      const gone = now - last;
      if (gone < 28) return; // about 30 pictures a second is enough, and kinder to a phone
      last = now;
      if (!seen.current || !film.current) return;
      at.current = (at.current + Math.min(gone, 100) / (seconds * 1000)) % 1;
      film.current(at.current);
      if (slider.current) slider.current.value = at.current * 1000;
    });
    return () => cancelAnimationFrame(job);
  }, [running, seconds]);

  if (failed) return <p className="p-6 bg-limestone rounded text-gray-700">{t(["This device or browser cannot show 3D.", "لا يدعم هذا الجهاز أو المتصفح العرض ثلاثي الأبعاد."])}</p>;
  return (
    <div ref={box} className="bg-white flex flex-col min-w-0">
      <div
        ref={host}
        dir="ltr"
        onPointerDown={(e) => { drag.current = e.clientX; }}
        onPointerMove={(e) => { if (drag.current !== null && e.buttons && Math.abs(e.clientX - drag.current) > 6) { drag.current = null; setPlaying(false); } }}
        onPointerUp={() => { drag.current = null; }}
        className={`w-full grow [:fullscreen>&]:h-0 [:fullscreen>&]:max-h-none overflow-hidden rounded bg-limestone cursor-grab ${className}`}
      />
      <div dir="ltr" className="flex items-center gap-3 py-2">
        <button type="button" onClick={() => setPlaying(!playing)} aria-label={playing ? t(["Pause", "إيقاف"]) : t(["Play", "تشغيل"])} className={button}>{playing ? <FaPause size={14} aria-hidden="true" /> : <FaPlay size={14} className="ms-0.5" aria-hidden="true" />}</button>
        <input ref={slider} type="range" min="0" max="1000" defaultValue="0" aria-label={t(["Place in the video", "موضع الفيديو"])} onChange={(e) => { setPlaying(false); at.current = Math.min(e.target.value / 1000, 0.999); film.current?.(at.current); }} className="flex-1 min-w-0 h-11 accent-maroon cursor-pointer" />
        {document.fullscreenEnabled && <button type="button" onClick={() => (document.fullscreenElement ? document.exitFullscreen() : box.current.requestFullscreen())} aria-label={t(["Full screen", "ملء الشاشة"])} className="w-11 h-11 shrink-0 grid place-items-center rounded-full text-gray-700 hover:text-maroon focus-visible:outline focus-visible:outline-2 focus-visible:outline-maroon"><FaExpand size={16} aria-hidden="true" /></button>}
      </div>
    </div>
  );
};

export default ModelPlayer;
