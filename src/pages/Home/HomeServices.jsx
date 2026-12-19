import { Link } from "react-router-dom";
import { navGroups } from "../../data/navigation";
import { getPageMedia } from "../../data/media";
import { groupIntros } from "../../data/company";
import { isArabic, t } from "../../i18n";

// One block per menu group: the group's name and summary beside
// a photo tile for each division.
const HomeServices = () => (
  <section className="bg-white py-20 md:py-28" aria-labelledby="services-heading">
    <div className="max-w-7xl mx-auto px-5 sm:px-8">
      <div className="max-w-2xl">
        <h2 id="services-heading" className="text-3xl sm:text-4xl font-bold text-ink tracking-tight">
          {t(["What we do in Qatar", "ماذا نقدم في قطر"])}
        </h2>
        <p className="mt-4 text-lg text-gray-600 leading-relaxed">
          {t([
            "Thirteen divisions and one team, so a single call covers the build, the fit-out and the people who keep it running.",
            "ثلاثة عشر قسماً وفريق واحد، فمكالمة واحدة تغطي البناء والتجهيز ومن يحافظ على سير العمل.",
          ])}
        </p>
      </div>

      <div className="mt-16 space-y-20">
        {navGroups.map((group) => (
          <div key={group.label} className="grid lg:grid-cols-12 gap-8 lg:gap-12">
            <div className="lg:col-span-4">
              <div className="lg:sticky lg:top-40">
                <div className="w-12 h-[3px] bg-pearl mb-5" />
                <h3 className="text-2xl font-bold text-maroon">{t(group.label)}</h3>
                <p className="mt-3 text-gray-600 leading-relaxed">{t(groupIntros[group.label])}</p>
              </div>
            </div>

            <ul className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {group.divisions.map((div) => {
                const media = getPageMedia(div.to);
                return (
                  <li key={div.to}>
                    <Link
                      to={div.to}
                      className="group block relative aspect-[4/3] overflow-hidden rounded bg-maroon-deep focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-maroon"
                    >
                      <img
                        src={media.thumb}
                        alt={isArabic ? "" : media.alt}
                        loading="lazy"
                        decoding="async"
                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04] motion-reduce:transition-none"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                      <div className="absolute inset-x-0 bottom-0 p-5">
                        <span className="block text-lg font-semibold text-white leading-snug">{t(div.label)}</span>
                        <span className="block mt-1 text-sm text-white/75">
                          {t([`${div.items.length} services`, `عدد الخدمات: ${div.items.length}`])}
                        </span>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default HomeServices;
