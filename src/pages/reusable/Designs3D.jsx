import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { t } from "../../i18n";

const FilmShow = lazy(() => import("../../tools/FilmShow"));

/** Designs playing in 3D. The 3D code is only fetched once the visitor gets near it. */
const Designs3D = ({ films, title, text, className = "bg-white" }) => {
  const box = useRef(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const watcher = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); watcher.disconnect(); } }, { rootMargin: "400px" });
    watcher.observe(box.current);
    return () => watcher.disconnect();
  }, []);
  const space = <div className="min-h-[360px] lg:min-h-[580px]" />;
  return (
    <section ref={box} aria-labelledby="designs-heading" className={`${className} py-14 md:py-20`}>
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <h2 id="designs-heading" className="text-3xl sm:text-4xl font-bold text-ink tracking-tight">{t(title)}</h2>
        <p className="mt-4 mb-8 text-lg text-gray-600 leading-relaxed max-w-2xl">{t(text)}</p>
        {near ? <Suspense fallback={space}><FilmShow films={films} /></Suspense> : space}
      </div>
    </section>
  );
};

export default Designs3D;
