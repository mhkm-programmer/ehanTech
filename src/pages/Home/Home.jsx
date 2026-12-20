import { memo } from "react";
import PageTitle from "../reusable/PageTitle";
import ContactCta from "../reusable/ContactCta";
import ProcessSteps from "../reusable/ProcessSteps";
import OfficeMap from "../reusable/OfficeMap";
import KeyFigures from "../reusable/KeyFigures";
import HomeHero from "./HomeHero";
import HomeServices from "./HomeServices";
import ToolList from "../reusable/ToolList";
import WorkPhotos from "../reusable/WorkPhotos";
import { site } from "../../data/site";
import { areasServed } from "../../data/navigation";
import { t } from "../../i18n";

const Home = () => (
  <>
    <PageTitle title="Construction, Interiors & Trading Company in Doha, Qatar" />

    <HomeHero />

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

    {/* Free planning tools */}
    <section className="bg-white pb-20 md:pb-28" aria-labelledby="tools-heading">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <h2 id="tools-heading" className="text-3xl sm:text-4xl font-bold text-ink tracking-tight">
          {t(["Plan it yourself, free", "خطط بنفسك مجاناً"])}
        </h2>
        <p className="mt-4 mb-10 text-lg text-gray-600 leading-relaxed max-w-2xl">
          {t([
            "See a product on your own photo, work out quantities, measure and draw, all in your browser.",
            "شاهد المنتج على صورتك واحسب الكميات وقِس وارسم، وكل ذلك في متصفحك.",
          ])}
        </p>
        <ToolList />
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
