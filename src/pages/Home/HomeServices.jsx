import { useState } from "react";
import { Link } from "react-router-dom";
import { FaArrowRight } from "react-icons/fa";
import { needs } from "../../data/homeNeeds";
import { getPageMedia } from "../../data/media";
import { t } from "../../i18n";

/** Our services by where they are needed. */
const HomeServices = () => {
  const [open, setOpen] = useState(needs[0][0]);
  const [, , list] = needs.find(([key]) => key === open);
  return (
    <section className="bg-limestone py-10 md:py-16" aria-labelledby="services-heading">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex items-end justify-between gap-4">
          <h2 id="services-heading" className="text-2xl sm:text-4xl font-bold text-ink tracking-tight">{t(["What do you need done?", "ما الذي تحتاج إليه؟"])}</h2>
          <Link to="/service" className="shrink-0 min-h-[44px] inline-flex items-center gap-2 font-semibold text-maroon underline underline-offset-4 hover:no-underline">{t(["All services", "كل الخدمات"])}</Link>
        </div>
        <div role="group" aria-label={t(["Where is it for?", "لأي مكان؟"])} className="mt-5 -mx-5 px-5 sm:mx-0 sm:px-0 flex gap-2 overflow-x-auto no-scrollbar">
          {needs.map(([key, name]) => <button key={key} type="button" aria-pressed={open === key} onClick={() => setOpen(key)} className={`shrink-0 min-h-[46px] px-4 sm:px-5 rounded-full border font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-maroon ${open === key ? "bg-maroon border-maroon text-white" : "bg-white border-gray-300 text-gray-800 hover:border-maroon hover:text-maroon"}`}>{t(name)}</button>)}
        </div>
        <ul key={open} className="mt-5 md:mt-7 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5" data-still="">
          {list.map(([to, name]) => (
            <li key={to}>
              <Link to={to} className="group h-full flex flex-col rounded-lg overflow-hidden bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-maroon">
                <span className="block overflow-hidden bg-gray-200"><img src={getPageMedia(to).thumb.replace("w=800", "w=480").replace("h=600", "h=320")} alt="" width="480" height="320" loading="lazy" decoding="async" className="w-full aspect-[3/2] object-cover transition-transform duration-500 group-hover:scale-[1.04]" /></span>
                <span className="flex-1 px-3.5 sm:px-4 py-3 sm:py-4 flex items-center justify-between gap-2 font-semibold text-[15px] sm:text-lg leading-snug text-ink group-hover:text-maroon">{t(name)} <FaArrowRight size={12} aria-hidden="true" className="shrink-0 text-maroon transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" /></span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default HomeServices;
