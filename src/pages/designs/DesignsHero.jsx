import { Suspense, lazy, useState } from "react";
import { Link } from "react-router-dom";
import { FaArrowRight, FaCube, FaPlay, FaSearch } from "react-icons/fa";
import { designs } from "../../data/designs";
import { Counted } from "../reusable/CountUp";
import { t } from "../../i18n";

const load = () => import("../../tools/DesignPlayer");
const DesignPlayer = lazy(load);
const shown = ["set-majlis", "run-kitchen-l", "glasswardrobe", "cashdesk", "pergola"].map((key) => designs.find((d) => d.key === key)).filter(Boolean);
const ring = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

/** The top of the 3D design page: what it is, a search, and a design that turns. */
const DesignsHero = ({ search, onSearch, onFind }) => {
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);
  const design = shown[at];
  return (
    <section className="bg-maroon-deep text-white">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-10 md:py-14 grid lg:grid-cols-12 gap-8 lg:gap-14 items-center">
        <div className="lg:col-span-5">
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight leading-[1.1]">{t(["See it in 3D before we make it", "شاهده بأبعاد ثلاثية قبل أن نصنعه"])}</h1>
          <p className="mt-4 text-lg text-white/85 leading-relaxed max-w-lg"><Counted>{t([`Open one of ${designs.length} ready designs, change the size, colour and parts, and send it to us for a price.`, `افتح أحد ${designs.length} تصميماً جاهزاً وغيّر المقاس واللون والأجزاء ثم أرسله إلينا لمعرفة السعر.`])}</Counted></p>
          <form role="search" onSubmit={(e) => { e.preventDefault(); onFind(); }} className="mt-7 flex gap-2 max-w-lg">
            <label className="relative flex-1 min-w-0">
              <span className="sr-only">{t(["Search the designs", "ابحث في التصاميم"])}</span>
              <FaSearch size={15} className="absolute start-4 top-1/2 -translate-y-1/2 text-maroon" aria-hidden="true" />
              <input type="search" value={search} onChange={(e) => onSearch(e.target.value)} placeholder={t(["Kitchen, majlis, tent, sign…", "مطبخ، مجلس، خيمة، لافتة…"])} className="w-full min-h-[52px] ps-11 pe-3 rounded-md bg-white text-ink placeholder:text-gray-500 focus:outline-none focus:ring-4 focus:ring-white/30" />
            </label>
            <button className={`min-h-[52px] px-5 rounded-md bg-maroon border border-white/30 font-semibold hover:bg-maroon/80 ${ring}`}>{t(["Find", "ابحث"])}</button>
          </form>
          <div className="mt-4 flex flex-wrap gap-2 sm:gap-3">
            <Link to="/3d-model-maker-qatar" className={`min-h-[48px] px-4 sm:px-5 inline-flex items-center gap-2 rounded-md bg-white text-maroon font-semibold hover:bg-limestone ${ring}`}><FaCube size={16} aria-hidden="true" /> {t(["Start from empty", "ابدأ من الصفر"])}</Link>
            <Link to="/home-design-3d-qatar" className={`min-h-[48px] px-4 sm:px-5 inline-flex items-center gap-2 rounded-md border border-white/50 font-semibold hover:bg-white/10 ${ring}`}>{t(["Plan a home", "خطّط منزلاً"])} <FaArrowRight size={12} aria-hidden="true" className="rtl:rotate-180" /></Link>
          </div>
        </div>
        <div className="lg:col-span-7 min-w-0" data-still="">
          <div className="relative rounded-lg overflow-hidden bg-white text-ink">
            {playing ? <Suspense fallback={<img src={design.picture} alt="" width="800" height="600" className="w-full h-auto" />}><DesignPlayer key={design.key} id={design.key} /></Suspense> : (
              <>
                <img src={design.picture} alt={t([`${design.name[0]}, 3D design`, `${design.name[1]}، تصميم ثلاثي الأبعاد`])} width="800" height="600" {...{ fetchpriority: "high" }} className="w-full aspect-[16/10] object-cover" />
                <button type="button" onPointerEnter={load} onFocus={load} onClick={() => setPlaying(true)} className="absolute bottom-4 start-4 min-h-[50px] px-5 inline-flex items-center gap-2.5 rounded-md bg-maroon text-white font-semibold shadow-lg hover:bg-maroon-deep focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-maroon"><FaPlay size={13} aria-hidden="true" /> {t(["Turn it in 3D", "أدره بأبعاد ثلاثية"])}</button>
              </>
            )}
          </div>
          <div className="mt-3 flex items-center justify-between gap-4">
            <div role="group" aria-label={t(["Choose a design to look at", "اختر تصميماً لعرضه"])} className="flex gap-1.5 sm:gap-2">
              {shown.map((d, i) => <button key={d.key} type="button" aria-pressed={i === at} aria-label={t(d.name)} title={t(d.name)} onClick={() => setAt(i)} className={`w-12 sm:w-[4.5rem] rounded overflow-hidden border-2 ${i === at ? "border-white" : "border-transparent opacity-70 hover:opacity-100"} ${ring}`}><img src={d.picture} alt="" width="72" height="54" className="w-full aspect-[4/3] object-cover bg-white" /></button>)}
            </div>
            <Link to={design.path} className={`shrink-0 min-h-[44px] inline-flex items-center gap-2 font-semibold underline underline-offset-4 hover:no-underline ${ring}`}><span className="hidden sm:inline">{t(design.name)}</span><span className="sm:hidden">{t(["Open", "افتح"])}</span> <FaArrowRight size={11} aria-hidden="true" className="rtl:rotate-180" /></Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default DesignsHero;
