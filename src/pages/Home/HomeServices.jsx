import { Link } from "react-router-dom";
import { mainServices } from "../../data/navigation";
import { getPageMedia } from "../../data/media";
import { t } from "../../i18n";

/** The services people order most, each with its photo. */
const HomeServices = () => (
  <section className="bg-white py-9 md:py-16" aria-labelledby="services-heading">
    <div className="max-w-7xl mx-auto px-5 sm:px-8">
      <div className="flex items-end justify-between gap-4">
        <h2 id="services-heading" className="text-2xl sm:text-4xl font-bold text-ink tracking-tight">{t(["Our services", "خدماتنا"])}</h2>
        <Link to="/service" className="shrink-0 min-h-[44px] inline-flex items-center font-semibold text-maroon underline underline-offset-4 hover:no-underline">{t(["All services", "كل الخدمات"])}</Link>
      </div>
      <ul className="mt-5 md:mt-8 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-3 sm:gap-x-5 gap-y-5 md:gap-y-8">
        {mainServices.map(({ to, label }) => (
          <li key={to}>
            <Link to={to} className="group block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-maroon">
              <span className="block overflow-hidden rounded-md bg-limestone"><img src={getPageMedia(to).thumb} alt="" width="800" height="600" loading="lazy" decoding="async" className="w-full aspect-[4/3] object-cover transition-transform duration-500 group-hover:scale-[1.04] motion-reduce:transition-none" /></span>
              <span className="mt-2.5 block text-base sm:text-lg font-semibold leading-snug text-ink group-hover:text-maroon">{t(label)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  </section>
);

export default HomeServices;
