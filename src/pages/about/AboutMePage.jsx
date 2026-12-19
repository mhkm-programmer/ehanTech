import { Link } from "react-router-dom";
import PageTitle from "../reusable/PageTitle";
import PageHero from "../reusable/PageHero";
import KeyFigures from "../reusable/KeyFigures";
import ContactCta from "../reusable/ContactCta";
import { history, credentials, leadership } from "../../data/company";
import { gallery } from "../../data/gallery";
import { navGroups } from "../../data/navigation";
import { site } from "../../data/site";
import { t } from "../../i18n";

const principles = [
  {
    title: ["Mission", "رسالتنا"],
    text: [
      "To deliver contracting and business services across Qatar with precision and quality.",
      "تقديم خدمات المقاولات والأعمال في أنحاء قطر بدقة وجودة.",
    ],
  },
  {
    title: ["Vision", "رؤيتنا"],
    text: [
      "To be Qatar's most trusted multi-disciplinary contractor, known for good work and new ideas.",
      "أن نكون المقاول متعدد التخصصات الأكثر ثقة في قطر، والمعروف بجودة العمل والأفكار الجديدة.",
    ],
  },
  {
    title: ["Values", "قيمنا"],
    text: [
      "Integrity, quality, safety, on-time delivery, transparency and long-term partnerships.",
      "النزاهة والجودة والسلامة والالتزام بالمواعيد والشفافية والشراكات طويلة الأمد.",
    ],
  },
];

const featured = ["Project_2.jpg", "Mojlish5-min.jpg", "Cabinet_5.jpg", "Wallsheet3-min.jpg"].map((name) =>
  gallery.find((p) => p.src.endsWith(name))
);

const h2 = "text-3xl sm:text-4xl font-bold text-ink tracking-tight";

const AboutMePage = () => (
  <>
    <PageTitle />
    <PageHero
      title={["About Ehan Tech", "عن إيهان تك"]}
      subtitle={[
        "A Doha company delivering construction, interiors, business services and retail across Qatar since 2009.",
        "شركة في الدوحة تقدم خدمات البناء والديكور وخدمات الأعمال والمتاجر في أنحاء قطر منذ 2009.",
      ]}
    />

    {/* Profile */}
    <section className="py-20 md:py-24">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12">
          <h2 className={`${h2} lg:col-span-5 leading-tight`}>
            {t(["One company for the build, the fit-out and the upkeep", "شركة واحدة للبناء والتجهيز والصيانة"])}
          </h2>
          <div className="lg:col-span-7 space-y-5 text-lg text-gray-600 leading-relaxed">
            <p>
              {t([
                `${site.name} brings civil works, interior fit-outs, aluminium and glass, tents, furniture, cleaning, manpower, events and digital services together in one Doha team.`,
                "تجمع إيهان تك للإنشاءات والخدمات التجارية ذ.م.م أعمال البناء والديكور والألمنيوم والزجاج والخيام والأثاث والتنظيف والعمالة والفعاليات والخدمات الرقمية في فريق واحد بالدوحة.",
              ])}
            </p>
            <p>
              {t([
                "We work for government entities, private companies and homeowners across Qatar, and clients deal with the same people from the first visit to handover.",
                "نعمل مع الجهات الحكومية والشركات الخاصة وأصحاب المنازل في قطر، ويتعامل العميل مع الأشخاص أنفسهم من الزيارة الأولى حتى التسليم.",
              ])}
            </p>
          </div>
        </div>
        <KeyFigures className="mt-14 border border-gray-200" />
      </div>
    </section>

    {/* Mission, vision, values */}
    <section className="bg-limestone py-20 md:py-24">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <h2 className={h2}>{t(["What we work by", "ما نعمل وفقه"])}</h2>
        <dl className="mt-10">
          {principles.map((p) => (
            <div key={p.title[0]} className="grid md:grid-cols-12 gap-2 md:gap-8 py-7 border-t border-gray-300">
              <dt className="md:col-span-3 text-xl font-semibold text-maroon">{t(p.title)}</dt>
              <dd className="md:col-span-9 text-lg text-gray-700 leading-relaxed max-w-3xl">{t(p.text)}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>

    {/* History */}
    <section className="bg-maroon-deep text-white py-20 md:py-24">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">{t(["Our history", "مسيرتنا"])}</h2>
        <ol className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-12">
          {history.map((h) => (
            <li key={h.year} className="border-t border-pearl/50 pt-5">
              <span className="text-3xl font-bold text-pearl">{h.year}</span>
              <h3 className="mt-2 text-xl font-semibold">{t(h.title)}</h3>
              <p className="mt-2 text-white/75 leading-relaxed">{t(h.text)}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>

    {/* Licences and leadership */}
    <section className="py-20 md:py-24">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 grid lg:grid-cols-2 gap-16">
        {[
          { heading: ["Licences and certifications", "التراخيص والشهادات"], rows: credentials.map((c) => [c.name, c.note]) },
          { heading: ["Leadership", "الإدارة"], rows: leadership.map((p) => [p.name, p.role]) },
        ].map((block) => (
          <div key={block.heading[0]}>
            <h2 className="text-3xl font-bold text-ink tracking-tight">{t(block.heading)}</h2>
            <ul className="mt-8 border-b border-gray-200">
              {block.rows.map(([main, note]) => (
                <li key={main[0]} className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-6 py-5 border-t border-gray-200">
                  <span className="font-semibold text-ink">{t(main)}</span>
                  <span className="text-gray-600">{t(note)}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>

    {/* Divisions */}
    <section className="bg-limestone py-20 md:py-24">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <h2 className={h2}>{t(["Thirteen divisions", "ثلاثة عشر قسماً"])}</h2>
        <div className="mt-10 grid md:grid-cols-3 gap-10">
          {navGroups.map((g) => (
            <div key={g.label}>
              <h3 className="text-lg font-semibold text-maroon pb-3 border-b-2 border-maroon">{t(g.label)}</h3>
              <ul>
                {g.divisions.map((d) => (
                  <li key={d.to} className="border-b border-gray-300">
                    <Link to={d.to} className="block py-3 text-gray-700 hover:text-maroon focus-visible:text-maroon focus-visible:underline">
                      {t(d.label)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* Work */}
    <section className="py-20 md:py-24">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className={h2}>{t(["A look at our work", "نماذج من أعمالنا"])}</h2>
          <Link to="/gallery" className="font-semibold text-maroon underline underline-offset-4 hover:no-underline">
            {t(["Open the gallery", "افتح معرض الصور"])}
          </Link>
        </div>
        <ul className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {featured.map((p) => (
            <li key={p.src}>
              <img src={p.src} alt={t(p.caption)} loading="lazy" className="w-full aspect-[4/5] object-cover rounded" />
            </li>
          ))}
        </ul>
      </div>
    </section>

    <ContactCta />
  </>
);

export default AboutMePage;
