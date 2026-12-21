import { Link, useLocation } from "react-router-dom";
import { FaCheck } from "react-icons/fa";
import PageHero from "./PageHero";
import PageTitle from "./PageTitle";
import ProcessSteps from "./ProcessSteps";
import ContactCta from "./ContactCta";
import { navGroups } from "../../data/navigation";
import { getPageMedia } from "../../data/media";
import { normalizePath } from "../../data/seo";
import { getArabicService, t } from "../../i18n";

const divisions = navGroups.flatMap((g) => g.divisions);

// One Arabic layout for every service and division page. The English pages
// keep their own components; the Arabic copy is in src/i18n/servicesAr.js.
const ArabicServicePage = () => {
  const path = normalizePath(useLocation().pathname);
  const [intro, offers] = getArabicService(path);
  const division = divisions.find((d) => d.to === path || d.items.some((i) => i.to === path));
  const service = division.items.find((i) => i.to === path);
  const others = division.items.filter((i) => i.to !== path);

  return (
    <>
      <PageTitle />
      <PageHero />

      {service && (
        <section className="py-12 md:py-24">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 grid lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-7">
              <h2 className="text-3xl sm:text-4xl font-bold text-ink">ما نقدمه</h2>
              <p className="mt-5 text-lg text-gray-600 leading-loose">{intro}</p>
              <ul className="mt-8 grid sm:grid-cols-2 gap-x-8">
                {offers.map((o) => (
                  <li key={o} className="flex items-center gap-3 py-4 border-t border-gray-200 text-ink font-medium">
                    <FaCheck size={13} className="text-maroon shrink-0" /> {o}
                  </li>
                ))}
              </ul>
            </div>
            <img
              src={getPageMedia(path).thumb}
              alt={t(service.label)}
              loading="lazy"
              className="lg:col-span-5 w-full aspect-[4/3] object-cover rounded"
            />
          </div>
        </section>
      )}

      <section className={`${service ? "bg-limestone" : "bg-white"} py-12 md:py-24`}>
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <h2 className="text-3xl font-bold text-ink">
            {service ? `خدمات أخرى في قسم ${t(division.label)}` : "خدمات هذا القسم"}
          </h2>
          <ul className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {others.map((i) => (
              <li key={i.to}>
                <Link
                  to={i.to}
                  className="group flex items-center gap-4 bg-white border border-gray-200 rounded overflow-hidden hover:border-maroon focus-visible:outline focus-visible:outline-2 focus-visible:outline-maroon"
                >
                  <img src={getPageMedia(i.to).thumb} alt="" loading="lazy" className="w-28 h-20 object-cover shrink-0" />
                  <span className="font-semibold text-ink group-hover:text-maroon pe-3">{t(i.label)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <ProcessSteps />
      <ContactCta />
    </>
  );
};

export default ArabicServicePage;
