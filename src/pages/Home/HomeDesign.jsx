import { Suspense, lazy, useState } from "react";
import { Link } from "react-router-dom";
import { FaArrowRight, FaCube, FaHome, FaImage, FaPencilRuler, FaPlay } from "react-icons/fa";
import { homeFilms } from "../../data/films";
import { t } from "../../i18n";

const load = () => import("../../tools/FilmShow");
const FilmShow = lazy(load);
const ways = [
  ["/3d-model-maker-qatar", FaCube, ["Furniture or a product", "أثاث أو منتج"], ["Pick one, change size, doors and colour.", "اختر وغيّر المقاس والأبواب واللون."]],
  ["/home-design-3d-qatar", FaHome, ["A room, flat or villa", "غرفة أو شقة أو فيلا"], ["Draw it, furnish it and walk inside.", "ارسمها وافرشها وتجوّل داخلها."]],
  ["/redesign-photo-qatar", FaImage, ["A photo of your place", "صورة لمكانك"], ["New floor, walls, doors and curtains.", "أرضية وجدران وأبواب وستائر جديدة."]],
  ["/floor-plan-drawing-qatar", FaPencilRuler, ["A drawing with sizes", "رسم بالمقاسات"], ["For your carpenter or contractor.", "للنجار أو المقاول."]],
];

/** See it in 3D first: a design that plays, and the tools to make one. */
const HomeDesign = () => {
  const [playing, setPlaying] = useState(false);
  const films = homeFilms.slice(0, 4);
  return (
    <section aria-labelledby="designs-heading" className="bg-white py-10 md:py-16">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <h2 id="designs-heading" className="text-2xl sm:text-4xl font-bold text-ink tracking-tight">{t(["See it in 3D before we make it", "شاهده بأبعاد ثلاثية قبل أن نصنعه"])}</h2>
        <p className="mt-3 text-lg text-gray-700 leading-relaxed max-w-2xl">{t(["Design it yourself, free, and send it to us for a price.", "صمّمه بنفسك مجاناً ثم أرسله إلينا لمعرفة السعر."])}</p>
        {playing ? <div className="mt-6 md:mt-8"><Suspense fallback={<p role="status" className="text-gray-700">{t(["Loading…", "جارٍ التحميل…"])}</p>}><FilmShow films={films} /></Suspense></div> : (
          <div className="mt-6 md:mt-8 grid lg:grid-cols-12 gap-6 lg:gap-10">
            <button type="button" onPointerEnter={load} onFocus={load} onClick={() => setPlaying(true)} className="group relative lg:col-span-7 min-w-0 rounded-lg overflow-hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-maroon">
              <img src={`/designs/${films[0][0]}.webp`} alt="" width="800" height="600" loading="lazy" decoding="async" className="block w-full h-full min-h-[240px] aspect-[3/2] object-cover" />
              <span className="absolute bottom-4 start-4 inline-flex items-center gap-3 min-h-[50px] px-5 rounded-md bg-maroon text-white font-semibold group-hover:bg-maroon-deep"><FaPlay size={14} aria-hidden="true" /> {t(["Play in 3D", "شغّل العرض ثلاثي الأبعاد"])}</span>
            </button>
            <ul className="lg:col-span-5 self-center divide-y divide-gray-200 border-y border-gray-200">
              {[...ways, ["/designs", null, ["Ready designs", "تصاميم جاهزة"], ["Kitchens, majlis, shops, doors and more.", "مطابخ ومجالس ومحلات وأبواب وغيرها."]]].map(([to, Icon, name, text]) => (
                <li key={to}><Link to={to} className="group py-3.5 flex items-center gap-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-maroon">
                  {Icon ? <span className="w-12 h-12 shrink-0 grid place-items-center rounded-md bg-maroon/10 text-maroon"><Icon size={20} aria-hidden="true" /></span> : <img src="/designs/run-kitchen-l.webp" alt="" width="48" height="48" loading="lazy" className="w-12 h-12 shrink-0 rounded-md object-cover bg-limestone" />}
                  <span className="flex-1"><span className="block text-lg font-semibold text-ink group-hover:text-maroon">{t(name)}</span><span className="block text-gray-700 text-[15px]">{t(text)}</span></span>
                  <FaArrowRight size={13} aria-hidden="true" className="text-maroon transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
                </Link></li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
};

export default HomeDesign;
