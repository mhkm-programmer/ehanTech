import { memo } from "react";
import PageTitle from "../reusable/PageTitle";
import ContactCta from "../reusable/ContactCta";
import ProcessSteps from "../reusable/ProcessSteps";
import OfficeMap from "../reusable/OfficeMap";
import KeyFigures from "../reusable/KeyFigures";
import HomeHero from "./HomeHero";
import TodayInDoha from "./TodayInDoha";
import HomeServices from "./HomeServices";
import { Link } from "react-router-dom";
import { getToolPage, toolPages } from "../../data/tools";
import Designs3D from "../reusable/Designs3D";
import DesignBand from "../designs/DesignBand";
import { homeFilms } from "../../data/films";
import WorkPhotos from "../reusable/WorkPhotos";
import { site } from "../../data/site";
import { areasServed } from "../../data/navigation";
import { t } from "../../i18n";

/** The tools people come for most; the rest are on the tools page and in the menu. */
const homeTools = [
  "/home-design-3d-qatar", "/3d-model-maker-qatar", "/redesign-photo-qatar", "/design-your-product-qatar",
  "/cheque-writer-qatar", "/quotation-invoice-receipt-maker-qatar", "/passport-photo-maker-qatar", "/cv-maker-qatar",
];

const Home = () => (
  <>
    <PageTitle title="Construction, Interiors & Trading Company in Doha, Qatar" />

    <HomeHero />
    <TodayInDoha />

    {/* Introduction and key figures */}
    <section className="bg-limestone py-16 md:py-20">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 grid lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6">
          <h2 className="text-3xl sm:text-4xl font-bold text-ink tracking-tight leading-tight">
            {t([
              "A Qatari contracting and trading company you can reach directly",
              "شركة قطرية للمقاولات والتجارة يمكنك التواصل معها مباشرة",
            ])}
          </h2>
          <p className="mt-5 text-lg text-gray-600 leading-relaxed">
            {t([
              "Ehan Tech Construction and Trading Services works for homeowners, landlords, offices, shops and event organisers across the State of Qatar. Our office and team are based in Souq Al Haraz, Najma, Doha.",
              "تعمل إيهان تيك مع أصحاب المنازل والملاك والمكاتب والمتاجر ومنظمي الفعاليات في جميع أنحاء دولة قطر. يقع مكتبنا وفريقنا في سوق الحراج بمنطقة نجمة في الدوحة.",
            ])}
          </p>
        </div>
        <KeyFigures className="lg:col-span-6" />
      </div>
    </section>

    <HomeServices />

    <Designs3D
      films={homeFilms}
      title={["See it in 3D before we make it", "شاهده بعرض ثلاثي الأبعاد قبل التنفيذ"]}
      text={["Play a design, open its doors, look at every part, then change it to suit your home or shop.", "شغّل التصميم وافتح أبوابه وشاهد كل قطعة، ثم عدّله ليناسب منزلك أو محلك."]}
    />

    <DesignBand />

    {/* Free planning tools */}
    <section className="bg-white py-16 md:py-24" aria-labelledby="tools-heading">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <h2 id="tools-heading" className="text-3xl sm:text-4xl font-bold text-ink tracking-tight">
          {t(["Free online tools", "أدوات مجانية عبر الإنترنت"])}
        </h2>
        <p className="mt-4 mb-10 text-lg text-gray-600 leading-relaxed max-w-2xl">
          {t([
            "Design, measure, make documents and fix photos in your browser. Free, and nothing to install.",
            "صمّم وقِس وأنشئ المستندات وأصلح الصور في متصفحك، مجاناً ودون تثبيت.",
          ])}
        </p>
        <ul className="grid sm:grid-cols-2 lg:grid-cols-4 gap-x-8 border-t border-gray-200">
          {homeTools.map(getToolPage).map((p) => (
            <li key={p.to} className="border-b border-gray-200">
              <Link to={p.to} className="block py-4 font-semibold text-maroon hover:underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-maroon">{t(p.label)}</Link>
            </li>
          ))}
        </ul>
        <Link to="/tools" className="mt-8 inline-block font-semibold text-ink underline underline-offset-4 hover:text-maroon">{t([`All ${toolPages.length - 1} free tools`, `جميع الأدوات المجانية (${toolPages.length - 1})`])}</Link>
      </div>
    </section>

    <ProcessSteps />

    {/* Where we work */}
    <section className="bg-white py-20 md:py-24" aria-labelledby="areas-heading">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 grid lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5">
          <h2 id="areas-heading" className="text-3xl sm:text-4xl font-bold text-ink tracking-tight">
            {t(["Serving all of Qatar from Doha", "نخدم قطر كلها من الدوحة"])}
          </h2>
          <p className="mt-5 text-lg text-gray-600 leading-relaxed">
            {t([
              "Our teams travel daily to homes, offices and sites across the country, including:",
              "تنتقل فرقنا يومياً إلى المنازل والمكاتب والمواقع في أنحاء البلاد، ومنها:",
            ])}
          </p>
          <ul className="mt-6 flex flex-wrap gap-2">
            {areasServed.map((a) => (
              <li key={a} className="px-3.5 py-1.5 rounded-full bg-limestone text-ink text-sm">
                {t(a)}
              </li>
            ))}
          </ul>
          <address className="not-italic mt-8 text-gray-700 leading-relaxed">
            <strong className="block text-ink">{t(site.name)}</strong>
            {t(site.address.street)}
            {t([", Doha, Qatar", "، الدوحة، قطر"])}
          </address>
        </div>
        <OfficeMap className="lg:col-span-7" />
      </div>
    </section>

    <WorkPhotos />

    <ContactCta />
  </>
);

export default memo(Home);
