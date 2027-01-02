import { Link } from "react-router-dom";
import { FaChevronDown } from "react-icons/fa";
import DesignCard from "../designs/DesignCard";
import { designsFor } from "../../data/designs";
import { answersFor, neighbours } from "../../data/serviceWords";
import { navGroups } from "../../data/light";
import { getTrail } from "../../data/trail";
import { guidesFor } from "../../data/articles";
import { t } from "../../i18n";

/** At the end of a service page: its ready 3D designs, short answers, and the services beside it. */
const ServiceMore = ({ path }) => {
  const name = getTrail(path).at(-1).label;
  const designs = designsFor(path);
  const shown = designs.slice(0, 8);
  const guides = guidesFor(path, navGroups.flatMap((g) => g.divisions).find((d) => d.to === path)?.items.map((l) => l.to)).slice(0, 12);
  return (
    <>
      {shown.length > 0 && (
        <section aria-labelledby="ready-heading" className="bg-white py-14 md:py-20">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <h2 id="ready-heading" className="text-3xl sm:text-4xl font-bold text-ink tracking-tight">{t(["Ready 3D designs", "تصاميم ثلاثية الأبعاد جاهزة"])}</h2>
            <p className="mt-3 text-lg text-gray-700">{t(["Choose one, change its size and colour, and send it to us for a price.", "اختر تصميماً وغيّر مقاسه ولونه وأرسله إلينا للحصول على السعر."])}</p>
            <ul className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">{shown.map((d) => <li key={d.key}><DesignCard design={d} className="h-full" /></li>)}</ul>
            {designs.length > shown.length && <Link to={`/designs?group=${shown[0].group}`} className="mt-6 inline-block font-semibold text-maroon underline underline-offset-4">{t(["See more designs", "شاهد المزيد من التصاميم"])}</Link>}
          </div>
        </section>
      )}
      <section aria-labelledby="answers-heading" className="bg-limestone py-14 md:py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7">
            <h2 id="answers-heading" className="text-3xl font-bold text-ink tracking-tight">{t([`${t(name)}: quick answers`, `${t(name)}: إجابات سريعة`])}</h2>
            <div className="mt-6 border-t border-gray-300">
              {answersFor(path, t(name), t).map(({ q, a }, i) => (
                <details key={q[0]} open={!i} className="group border-b border-gray-300">
                  <summary className="py-4 min-h-[56px] flex items-center justify-between gap-4 cursor-pointer list-none font-semibold text-ink">{t(q)} <FaChevronDown size={12} aria-hidden="true" className="shrink-0 text-maroon transition-transform group-open:rotate-180" /></summary>
                  <p className="pb-5 text-gray-700 leading-relaxed">{t(a)}</p>
                </details>
              ))}
            </div>
          </div>
          <nav aria-labelledby="beside-heading" className="lg:col-span-5">
            {guides.length > 0 && (
              <div className="mb-10">
                <h2 className="text-3xl font-bold text-ink tracking-tight">{t(guides.length > 1 ? ["Read our guides", "اقرأ أدلتنا"] : ["Read our guide", "اقرأ دليلنا"])}</h2>
                <ul className="mt-5 border-b border-gray-300">{guides.map((a) => <li key={a.slug} className="border-t border-gray-300"><Link to={`/blog/${a.slug}`} className="block py-3.5 font-semibold text-maroon hover:underline underline-offset-4">{t(a.title)}</Link></li>)}</ul>
              </div>
            )}
            <h2 id="beside-heading" className="text-3xl font-bold text-ink tracking-tight">{t(["People also look for", "يبحث الناس أيضاً عن"])}</h2>
            <ul className="mt-6 flex flex-wrap gap-2">
              {neighbours(path, t).map((l) => <li key={l.to}><Link to={l.to} className="min-h-[44px] px-4 inline-flex items-center rounded-full border border-gray-300 bg-white text-[15px] font-medium text-ink hover:border-maroon hover:text-maroon">{t(l.words)}</Link></li>)}
            </ul>
          </nav>
        </div>
      </section>
    </>
  );
};

export default ServiceMore;
