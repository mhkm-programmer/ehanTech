import { Suspense, lazy } from "react";
import { Link, useLocation } from "react-router-dom";
import { FaArrowRight } from "react-icons/fa";
import PageTitle from "../../reusable/PageTitle";
import PageHero from "../../reusable/PageHero";
import WorkPhotos from "../../reusable/WorkPhotos";
import { TAWLA, getFurniturePage, officePages } from "../../../data/furniturePages";
import { morePages } from "../../../data/morePages";
import { designs } from "../../../data/designs";
import { getPageMedia } from "../../../data/media";
import { normalizePath } from "../../../data/paths";
import { workPhotos } from "../../../data/workPhotos";
import { t } from "../../../i18n";

const TawlaMaker = lazy(() => import("../../../tools/TawlaMaker"));
const byKey = new Map(designs.map((d) => [d.key, d]));
const h2 = "text-3xl sm:text-4xl font-bold text-ink tracking-tight";

/** The made-to-measure table, office furniture and the newer services. The words are in data/furniturePages.js and data/morePages.js. */
const FurniturePage = () => {
  const path = normalizePath(useLocation().pathname);
  const page = getFurniturePage(path);
  const tawla = path === TAWLA;
  const others = tawla ? officePages.slice(0, 4) : page.inMenu ? [...morePages.filter((f) => f.inMenu === page.inMenu && f !== page), ...morePages.filter((f) => f.inMenu !== page.inMenu)].slice(0, 8) : officePages.filter((f) => f.to !== path);
  return (
    <>
      <PageTitle />
      <PageHero title={page.title} subtitle={page.description} imageAlt={t(page.label)} primaryLink={tawla ? "#make" : undefined} primaryText={tawla ? ["Design your tawla", "صمّم طاولتك"] : undefined} />
      <section id="make" className="py-12 md:py-20 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <h2 className={h2}>{t(page.heading)}</h2>
          <p className="mt-4 max-w-3xl text-lg text-gray-700 leading-relaxed">{t(page.intro)}</p>
          {tawla && <div data-still className="mt-8 min-h-[640px]"><Suspense fallback={null}><TawlaMaker /></Suspense></div>}
        </div>
      </section>
      <section aria-labelledby="types-heading" className={tawla ? "bg-limestone py-12 md:py-20" : "pb-12 md:pb-20"}>
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <h2 id="types-heading" className={tawla ? h2 : "sr-only"}>{t(tawla ? ["Tawlas people ask for", "الطاولات الأكثر طلباً"] : ["Types", "الأنواع"])}</h2>
          <ul className={`${tawla ? "mt-8 lg:grid-cols-4" : "lg:grid-cols-3"} grid sm:grid-cols-2 gap-x-6 gap-y-10`}>
            {page.types.map(([key, name, text]) => {
              const design = byKey.get(key);
              return (
                <li key={key}>
                  <Link to={design.path} className="group block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-maroon">
                    <img src={design.picture} alt={t([`${name[0]}: 3D design, Ehan Tech Qatar`, `${name[1]}: تصميم ثلاثي الأبعاد، إيهان تيك قطر`])} width="800" height="600" loading="lazy" decoding="async" className="w-full h-auto rounded-md border border-gray-200 bg-white" />
                    <h3 className="mt-4 text-xl font-bold text-ink group-hover:text-maroon">{t(name)}</h3>
                    <p className="mt-1.5 text-gray-700 leading-relaxed">{t(text)}</p>
                    <span className="mt-2 inline-flex items-center gap-2 font-semibold text-maroon">{t(["Open and change it", "افتحه وعدّله"])} <FaArrowRight size={11} aria-hidden="true" className="rtl:rotate-180" /></span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
      <section aria-labelledby="choose-heading" className={`${tawla ? "" : "bg-limestone"} py-12 md:py-20`}>
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid lg:grid-cols-12 gap-8">
          <h2 id="choose-heading" className={`${h2} lg:col-span-4`}>{t(["Good to know before you order", "معلومات مفيدة قبل الطلب"])}</h2>
          <dl className="lg:col-span-8 border-t border-gray-300">
            {page.choose.map(([name, text]) => <div key={name[0]} className="py-5 sm:grid sm:grid-cols-[13rem_1fr] gap-6 border-b border-gray-300"><dt className="font-bold text-ink">{t(name)}</dt><dd className="mt-1 sm:mt-0 text-gray-700 leading-relaxed">{t(text)}</dd></div>)}
          </dl>
        </div>
      </section>
      {workPhotos[path] && <WorkPhotos className="bg-white" />}
      <section aria-labelledby="other-heading" className="py-12 md:py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <h2 id="other-heading" className={h2}>{t(tawla ? ["For the office", "للمكتب"] : page.inMenu ? ["More of our work", "المزيد من أعمالنا"] : ["More office furniture", "المزيد من الأثاث المكتبي"])}</h2>
          <ul className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
            {others.map((f) => <li key={f.to}><Link to={f.to} className="group block"><img src={getPageMedia(f.to).thumb} alt="" width="800" height="600" loading="lazy" decoding="async" className="w-full h-auto rounded-md" /><span className="mt-2.5 block font-semibold text-ink group-hover:text-maroon">{t(f.label)}</span></Link></li>)}
          </ul>
        </div>
      </section>
    </>
  );
};

export default FurniturePage;
