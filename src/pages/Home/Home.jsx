import { memo, useState } from "react";
import { Link } from "react-router-dom";
import { FaChevronDown, FaMapMarkerAlt } from "react-icons/fa";
import PageTitle from "../reusable/PageTitle";
import KeyFigures from "../reusable/KeyFigures";
import ProcessSteps from "../reusable/ProcessSteps";
import OfficeMap from "../reusable/OfficeMap";
import WorkPhotos from "../reusable/WorkPhotos";
import HomeHero from "./HomeHero";
import HomeServices from "./HomeServices";
import HomeDesign from "./HomeDesign";
import HomeCompanies from "./HomeCompanies";
import FreeHelpRow from "./FreeHelpRow";
import { faqs } from "../../data/faqs";
import { toolMenu } from "../../data/light";
import { site } from "../../data/site";
import { t } from "../../i18n";

const wanted = ["What do I get before the work starts?", "How do I order?", "Do your products come with warranty?", "What payment options do you accept?"];
const asked = faqs.flatMap((topic) => topic.items).filter(({ q }) => wanted.includes(q[0]));

const Home = () => {
  const [map, setMap] = useState(false); // Google's map is heavy, so it comes when it is asked for
  return (
    <>
      <PageTitle title="Construction, Interiors & Trading Company in Doha, Qatar" />
      <HomeHero />
      <HomeServices />
      <WorkPhotos className="bg-white" />
      <ProcessSteps />
      <HomeDesign />
      <HomeCompanies />
      <section className="bg-white py-10 md:py-16" aria-label={t(["Ehan Tech in numbers", "إيهان تيك بالأرقام"])}>
        <div className="max-w-7xl mx-auto px-5 sm:px-8"><KeyFigures more={[{ value: String(toolMenu.length), label: ["free tools on this website", "أداة مجانية في هذا الموقع"] }]} className="border border-gray-200" /></div>
      </section>
      <FreeHelpRow />
      <section className="bg-white py-10 md:py-16">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid lg:grid-cols-2 gap-10 lg:gap-16">
          <div>
            <h2 className="text-2xl sm:text-4xl font-bold text-ink tracking-tight">{t(["Before you ask", "أسئلة قبل أن تطلب"])}</h2>
            <div className="mt-5 border-t border-gray-200">
              {asked.map(({ q, a }) => (
                <details key={q[0]} className="group border-b border-gray-200">
                  <summary className="min-h-[58px] py-2 flex items-center justify-between gap-4 cursor-pointer list-none text-lg font-semibold text-ink hover:text-maroon">{t(q)} <FaChevronDown size={12} aria-hidden="true" className="shrink-0 transition-transform group-open:rotate-180" /></summary>
                  <p className="pb-4 text-gray-700 leading-relaxed">{t(a)}</p>
                </details>
              ))}
            </div>
            <Link to="/faq" className="mt-4 min-h-[44px] inline-flex items-center font-semibold text-maroon underline underline-offset-4 hover:no-underline">{t(["All questions", "كل الأسئلة"])}</Link>
          </div>
          <div>
            <h2 className="text-2xl sm:text-4xl font-bold text-ink tracking-tight">{t(["Visit us in Najma", "زرنا في نجمة"])}</h2>
            <address className="mt-4 not-italic text-lg text-gray-700 leading-relaxed">{t(site.address.street)}{t([", Doha, Qatar", "، الدوحة، قطر"])}<br />{t(site.hours)}<br />{t(site.friday)}</address>
            {map ? <OfficeMap className="mt-5" /> : (
              <button type="button" onClick={() => setMap(true)} className="mt-5 w-full min-h-[200px] rounded-lg bg-limestone border border-gray-200 flex flex-col items-center justify-center gap-3 font-semibold text-ink hover:border-maroon hover:text-maroon focus-visible:outline focus-visible:outline-2 focus-visible:outline-maroon"><FaMapMarkerAlt size={30} aria-hidden="true" className="text-maroon" /> {t(["Show the map", "اعرض الخريطة"])}</button>
            )}
          </div>
        </div>
      </section>
    </>
  );
};

export default memo(Home);
