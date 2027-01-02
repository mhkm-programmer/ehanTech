import { Link } from "react-router-dom";
import PageTitle from "../reusable/PageTitle";
import PageHero from "../reusable/PageHero";
import KeyFigures from "../reusable/KeyFigures";
import ContactCta from "../reusable/ContactCta";
import ProcessSteps from "../reusable/ProcessSteps";
import { registration, leadership } from "../../data/company";
import { designs } from "../../data/designs";
import { employers } from "../../data/employers";
import { gallery } from "../../data/gallery";
import { navGroups, quickHelp, toolMenu } from "../../data/light";
import { site } from "../../data/site";
import { updates } from "../../data/updates";
import { t } from "../../i18n";

const more = [
  { value: String(designs.length), label: ["ready designs to open and change", "تصميماً جاهزاً للفتح والتعديل"] },
  { value: String(toolMenu.length), label: ["free tools on this website", "أداة مجانية في هذا الموقع"] },
  { value: String(employers.length), label: ["employers in our Qatar jobs list", "جهة عمل في قائمة وظائف قطر"] },
];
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

const featured = ["project-2", "majlis5", "cabinet-5", "tv-wall3"].map((name) =>
  gallery.find((p) => p.src === `/photos/${name}.webp`)
);

const h2 = "text-3xl sm:text-4xl font-bold text-ink tracking-tight";

const AboutMePage = () => (
  <>
    <PageTitle />
    <PageHero
      title={["About Ehan Tech", "عن إيهان تيك"]}
      subtitle={[
        "A Doha company for building, interiors, furniture, cleaning, typing, printing and digital work, registered in February 2025.",
        "شركة في الدوحة للبناء والديكور والأثاث والتنظيف والطباعة والخدمات الرقمية، مسجلة منذ فبراير 2025.",
      ]}
    />

    {/* Profile */}
    <section className="py-12 md:py-20">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12">
          <h2 className={`${h2} lg:col-span-5 leading-tight`}>
            {t(["One company for the build, the fit-out and the upkeep", "شركة واحدة للبناء والتجهيز والصيانة"])}
          </h2>
          <div className="lg:col-span-7 space-y-5 text-lg text-gray-600 leading-relaxed">
            <p>
              {t([
                `${site.name} brings civil works, interior fit-outs, aluminium and glass, tents, furniture, cleaning, group work, events and digital services together in one Doha team.`,
                "تجمع إيهان تيك كونستركشن آند تريدينغ سيرفيسز أعمال البناء والديكور والألمنيوم والزجاج والخيام والأثاث والتنظيف وأعمال الفريق والفعاليات والخدمات الرقمية في فريق واحد بالدوحة.",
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
        <KeyFigures more={more} className="mt-14 border border-gray-200" />
      </div>
    </section>

    {/* Mission, vision, values */}
    <section className="bg-limestone py-12 md:py-20">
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

    {/* Registration */}
    <section className="bg-maroon-deep text-white py-12 md:py-20">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">{t(["Company registration", "بيانات الشركة"])}</h2>
        <dl className="mt-12 grid md:grid-cols-2 gap-x-12">
          {registration.map((r) => (
            <div key={r.label[0]} className="border-t border-pearl/50 py-6">
              <dt className="text-pearl">{t(r.label)}</dt>
              <dd className="mt-2 text-xl font-semibold leading-snug"><bdi>{t(r.value)}</bdi></dd>
            </div>
          ))}
        </dl>
      </div>
    </section>

    {/* Leadership */}
    <section className="py-12 md:py-20">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {[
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
    <section className="bg-limestone py-12 md:py-20">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <h2 className={h2}>{t(["What we do", "ماذا نقدم"])}</h2>
        <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-10">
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

    <ProcessSteps />

    {/* Free help */}
    <section className="bg-limestone py-12 md:py-20">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <h2 className={h2}>{t(["Free for everyone in Qatar", "مجاناً للجميع في قطر"])}</h2>
        <p className="mt-4 text-lg text-gray-700 max-w-3xl">{t(["You do not have to be a customer. Use these on any phone, with no sign-up.", "لا يلزم أن تكون عميلاً. استخدمها من أي هاتف ودون تسجيل."])}</p>
        <ul className="mt-6 flex flex-wrap gap-3">
          {quickHelp.map(([to, label]) => <li key={to}><Link to={to} className="min-h-[48px] px-5 inline-flex items-center rounded-md bg-white border border-gray-300 font-semibold text-maroon hover:border-maroon">{t(label)}</Link></li>)}
          <li><Link to="/free-help-qatar" className="min-h-[48px] px-5 inline-flex items-center rounded-md bg-maroon text-white font-semibold hover:bg-maroon-deep">{t(["See all", "عرض الكل"])}</Link></li>
        </ul>
      </div>
    </section>

    {/* News */}
    <section className="pt-12 md:pt-20">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className={h2}>{t(["What is new", "آخر المستجدات"])}</h2>
          <Link to="/updates" className="font-semibold text-maroon underline underline-offset-4 hover:no-underline">{t(["All news", "جميع الأخبار"])}</Link>
        </div>
        <ul className="mt-10 grid md:grid-cols-3 gap-8">
          {updates.slice(0, 3).map((u) => (
            <li key={u.title[0]} className="border-t-2 border-maroon pt-5">
              <h3 className="text-xl font-semibold text-ink">{t(u.title)}</h3>
              <p className="mt-2 text-gray-600 leading-relaxed">{t(u.text)}</p>
              <Link to={u.to} className="mt-3 inline-block font-semibold text-maroon underline underline-offset-4 hover:no-underline">{t(u.link)}</Link>
            </li>
          ))}
        </ul>
      </div>
    </section>

    {/* Work */}
    <section className="py-12 md:py-20">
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
