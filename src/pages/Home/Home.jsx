import { memo } from "react";
import { Link } from "react-router-dom";
import PageTitle from "../reusable/PageTitle";
import ProcessSteps from "../reusable/ProcessSteps";
import OfficeMap from "../reusable/OfficeMap";
import HomeHero from "./HomeHero";
import HomeServices from "./HomeServices";
import FreeHelpRow from "./FreeHelpRow";
import Designs3D from "../reusable/Designs3D";
import { homeFilms } from "../../data/films";
import WorkPhotos from "../reusable/WorkPhotos";
import { site } from "../../data/site";
import { t } from "../../i18n";

const Home = () => (
  <>
    <PageTitle title="Construction, Interiors & Trading Company in Doha, Qatar" />
    <HomeHero />
    <HomeServices />
    <WorkPhotos />
    <ProcessSteps />
    <Designs3D
      films={homeFilms.slice(0, 4)}
      title={["See it in 3D before we make it", "شاهده بعرض ثلاثي الأبعاد قبل التنفيذ"]}
      text={["Open the doors, change the size and colour, then send it to us for a price.", "افتح الأبواب وغيّر المقاس واللون ثم أرسله إلينا لمعرفة السعر."]}
    />
    <FreeHelpRow />

    <section className="bg-white py-9 md:py-16" aria-labelledby="visit-heading">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 grid lg:grid-cols-12 gap-6 lg:gap-12 items-center">
        <div className="lg:col-span-5">
          <h2 id="visit-heading" className="text-2xl sm:text-4xl font-bold text-ink tracking-tight">{t(["Visit us in Najma", "زرنا في نجمة"])}</h2>
          <address className="mt-4 not-italic text-lg text-gray-700 leading-relaxed">
            {t(site.address.street)}{t([", Doha, Qatar", "، الدوحة، قطر"])}<br />
            {t(site.hours)}<br />
            {t(site.friday)}
          </address>
          <Link to="/about-us" className="mt-4 inline-block font-semibold text-maroon underline underline-offset-4 hover:no-underline">{t(["About Ehan Tech", "عن إيهان تيك"])}</Link>
        </div>
        <OfficeMap className="lg:col-span-7" />
      </div>
    </section>
  </>
);

export default memo(Home);
