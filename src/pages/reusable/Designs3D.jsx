import { Suspense, lazy, useState } from "react";
import { Link } from "react-router-dom";
import { FaPlay } from "react-icons/fa";
import { Counted } from "./CountUp";
import { t } from "../../i18n";

const load = () => import("../../tools/FilmShow");
const FilmShow = lazy(load);

/**
 * Designs that play in 3D. Until the visitor presses play there is only a picture of the
 * first one, so a page does not carry the 3D code for nothing.
 */
const Designs3D = ({ films, title, text, className = "bg-white" }) => {
  const [playing, setPlaying] = useState(false);
  const picture = `/designs/${films[0][0]}.webp`;
  const still = (busy) => (
    <div className="grid lg:grid-cols-12 gap-6 lg:gap-10">
      <button type="button" disabled={busy} onPointerEnter={load} onFocus={load} onClick={() => setPlaying(true)} className="group relative lg:col-span-8 min-w-0 rounded overflow-hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-maroon">
        <img src={picture} alt="" width="800" height="600" loading="lazy" decoding="async" className="block w-full aspect-[5/3] object-cover" />
        <span className={`absolute bottom-3 start-3 sm:bottom-5 sm:start-5 inline-flex items-center gap-3 min-h-[48px] px-5 rounded-md bg-maroon text-white font-semibold group-hover:bg-maroon-deep ${busy ? "opacity-70" : ""}`}>
          <FaPlay size={14} aria-hidden="true" /> {busy ? t(["Loading…", "جارٍ التحميل…"]) : t(["Play in 3D", "شغّل العرض ثلاثي الأبعاد"])}
        </span>
      </button>
      <div className="lg:col-span-4 min-w-0 self-center">
        <p className="text-lg text-gray-700 leading-relaxed"><Counted>{films.length > 1 ? t([`${films.length} designs to look at from every side, with doors and drawers that open.`, `${films.length} تصاميم تشاهدها من كل الجهات مع فتح الأبواب والأدراج.`]) : t(["Look at it from every side, with doors and drawers that open.", "شاهده من كل الجهات مع فتح الأبواب والأدراج."])}</Counted></p>
        <Link to="/3d-model-maker-qatar" className="mt-4 inline-block font-semibold text-maroon underline underline-offset-4">{t(["Make your own design", "أنشئ تصميمك الخاص"])}</Link>
      </div>
    </div>
  );
  return (
    <section aria-labelledby="designs-heading" className={`${className} py-9 md:py-16`}>
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <h2 id="designs-heading" className="text-2xl sm:text-4xl font-bold text-ink tracking-tight">{t(title)}</h2>
        <p className="mt-3 mb-5 md:mb-8 text-lg text-gray-600 leading-relaxed max-w-2xl">{t(text)}</p>
        {playing ? <Suspense fallback={still(true)}><FilmShow films={films} /></Suspense> : still(false)}
      </div>
    </section>
  );
};

export default Designs3D;
