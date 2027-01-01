import { Link } from "react-router-dom";
import PageTitle from "../reusable/PageTitle";
import PageHero from "../reusable/PageHero";
import ProcessSteps from "../reusable/ProcessSteps";
import ContactCta from "../reusable/ContactCta";
import { navGroups } from "../../data/navigation";
import { groupIntros } from "../../data/company";
import { getPageMedia } from "../../data/media";
import { isArabic, t } from "../../i18n";

const idOf = (group) => group.label.toLowerCase().replace(/[^a-z]+/g, "-");

// The full service directory: every division with its photo and services,
// straight from the same menu data as the header.
const ServicePage = () => (
  <>
    <PageTitle />
    <PageHero
      title={["Our services", "خدماتنا"]}
      subtitle={[
        "Building, interiors, business services and shops, from one company in Doha. Choose a service to see what it includes.",
        "البناء والديكور وخدمات الأعمال والمتاجر من شركة واحدة في الدوحة. اختر خدمة لمعرفة ما تشمله.",
      ]}
    />

    <nav aria-label={t(["Service groups", "مجموعات الخدمات"])} className="border-b border-gray-200">
      <ul className="max-w-7xl mx-auto px-5 sm:px-8 py-4 flex flex-wrap gap-x-8 gap-y-2">
        {navGroups.map((g) => (
          <li key={g.label}>
            <a href={`#${idOf(g)}`} className="inline-block py-1.5 font-semibold text-maroon hover:underline underline-offset-4">
              {t(g.label)}
            </a>
          </li>
        ))}
      </ul>
    </nav>

    {navGroups.map((group, index) => (
      <section
        key={group.label}
        id={idOf(group)}
        className={`scroll-mt-24 lg:scroll-mt-28 py-12 md:py-20 ${index % 2 ? "bg-limestone" : "bg-white"}`}
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="w-12 h-[3px] bg-pearl mb-5" />
          <h2 className="text-3xl sm:text-4xl font-bold text-ink tracking-tight">{t(group.label)}</h2>
          <p className="mt-4 text-lg text-gray-600 leading-relaxed max-w-3xl">{t(groupIntros[group.label])}</p>

          <div className="mt-12">
            {group.divisions.map((d) => {
              const media = getPageMedia(d.to);
              return (
                <article key={d.to} className="grid md:grid-cols-12 gap-6 md:gap-10 py-10 border-t border-gray-300">
                  <Link to={d.to} className="md:col-span-4 block overflow-hidden rounded" tabIndex={-1} aria-hidden="true">
                    <img
                      src={media.thumb}
                      alt=""
                      loading="lazy"
                      className="w-full aspect-[16/10] object-cover transition-transform duration-500 hover:scale-[1.03] motion-reduce:transition-none"
                    />
                  </Link>
                  <div className="md:col-span-8">
                    <h3 className="text-2xl font-bold">
                      <Link to={d.to} className="text-maroon hover:underline underline-offset-4">{t(d.label)}</Link>
                    </h3>
                    <ul className={`mt-5 grid sm:grid-cols-2 gap-x-8 ${isArabic ? "" : "lg:grid-cols-3"}`}>
                      {d.items.map((i) => (
                        <li key={i.to}>
                          <Link to={i.to} className="block py-2 text-gray-700 hover:text-maroon focus-visible:text-maroon focus-visible:underline">
                            {t(i.label)}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    ))}

    <ProcessSteps />
    <ContactCta
      title={["Not sure which service you need?", "لست متأكداً من الخدمة المناسبة؟"]}
      text={[
        "Describe the job in your own words and we will point you to the right team.",
        "صف لنا العمل بكلماتك وسنوجهك إلى الفريق المناسب.",
      ]}
    />
  </>
);

export default ServicePage;
