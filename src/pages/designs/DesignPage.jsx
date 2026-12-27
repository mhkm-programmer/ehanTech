import { Suspense, lazy, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { FaChevronRight, FaEnvelope, FaPen, FaPhoneAlt, FaPlay, FaWhatsapp } from "react-icons/fa";
import PageTitle from "../reusable/PageTitle";
import ProcessSteps from "../reusable/ProcessSteps";
import Phone from "../reusable/Phone";
import ErrorPage from "../errorPage/ErrorPage";
import DesignCard from "./DesignCard";
import { getDesign, groupOf, designKeywords, similar, wordsAbout } from "../../data/designs";
import { getTrail } from "../../data/navigation";
import { normalizePath } from "../../data/seo";
import { site } from "../../data/site";
import { mailLink } from "../share/contact";
import { lang, pathIn, t } from "../../i18n";

const load = () => import("../../tools/DesignPlayer");
const DesignPlayer = lazy(load);
const button = "inline-flex items-center justify-center gap-2.5 min-h-[50px] px-5 rounded-md font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-maroon";

/** One ready 3D design: its picture, its facts, and the ways to change it or ask for it. */
const DesignPage = () => {
  const path = normalizePath(useLocation().pathname);
  const design = getDesign(path);
  const [playing, setPlaying] = useState("");
  if (!design) return <ErrorPage />;
  const { title, description, about, facts } = wordsAbout(design);
  const [groupKey, group] = groupOf(design);
  const service = getTrail(design.service).at(-1);
  const url = `${site.url}${pathIn(lang, path)}`;
  const text = `${t(["Hello Ehan Tech, please send me a price for this design:", "مرحباً إيهان تيك، أرجو إرسال سعر هذا التصميم:"])}\n${t(design.name)}\n${url}`;
  const plays = !design.home;
  return (
    <>
      <PageTitle title={t(title)} description={t(description)} keywords={designKeywords(design)} image={`${site.url}${design.picture}`} />
      <section className="py-6 md:py-10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <nav aria-label={t(["You are here", "موقعك الحالي"])}>
            <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-gray-700">
              {[[t("Home"), "/"], [t(["3D Designs", "تصاميم ثلاثية الأبعاد"]), "/designs"], [t(group), `/designs?group=${groupKey}`]].map(([name, to]) => <li key={to} className="flex items-center gap-2"><Link to={to} className="hover:text-maroon hover:underline">{name}</Link><FaChevronRight size={9} aria-hidden="true" className="text-gray-400 rtl:rotate-180" /></li>)}
              <li aria-current="page" className="font-medium text-ink">{t(design.name)}</li>
            </ol>
          </nav>
          <div className="mt-5 grid lg:grid-cols-12 gap-6 lg:gap-12 items-start">
            <div className="lg:col-span-7 rounded-md border border-gray-200 overflow-hidden bg-white relative">
              {playing === path ? (
                <Suspense fallback={<img src={design.picture} alt="" width="800" height="600" className="w-full h-auto" />}><DesignPlayer id={design.key} /></Suspense>
              ) : (
                <>
                  <img src={design.picture} alt={t([`${design.name[0]}, 3D design by Ehan Tech Qatar`, `${design.name[1]}، تصميم ثلاثي الأبعاد من إيهان تيك قطر`])} width="800" height="600" {...{ fetchpriority: "high" }} className="w-full h-auto" />
                  {plays && <button type="button" onPointerEnter={load} onFocus={load} onClick={() => setPlaying(path)} className={`${button} absolute bottom-4 start-4 bg-maroon text-white hover:bg-maroon-deep shadow-lg`}><FaPlay size={13} aria-hidden="true" /> {t(["Play in 3D", "شغّل العرض ثلاثي الأبعاد"])}</button>}
                </>
              )}
            </div>
            <div className="lg:col-span-5">
              <h1 className="text-3xl sm:text-4xl font-bold text-ink tracking-tight leading-tight">{t(design.name)}</h1>
              <p className="mt-4 text-lg text-gray-700 leading-relaxed">{t(about)}</p>
              <dl className="mt-6 border-t border-gray-200">
                {facts.map(([name, value]) => <div key={name[0]} className="py-3 grid grid-cols-[9rem_1fr] gap-4 border-b border-gray-200"><dt className="text-gray-600">{t(name)}</dt><dd className="font-medium text-ink">{t(value)}</dd></div>)}
              </dl>
              <div className="mt-6 flex flex-col gap-3">
                <a href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer" className={`${button} bg-[#157A3C] text-white hover:bg-[#11642F]`}><FaWhatsapp size={20} aria-hidden="true" /> {t(["Ask the price on WhatsApp", "اسأل عن السعر على واتساب"])}</a>
                <Link to={design.edit} className={`${button} bg-maroon text-white hover:bg-maroon-deep`}><FaPen size={14} aria-hidden="true" /> {t(["Change this design in 3D", "عدّل هذا التصميم بعرض ثلاثي الأبعاد"])}</Link>
                <div className="grid grid-cols-2 gap-3">
                  <a href={mailLink(t(design.name), text)} className={`${button} border border-gray-300 text-ink hover:border-maroon hover:text-maroon`}><FaEnvelope size={15} aria-hidden="true" /> {t(["Email", "بريد"])}</a>
                  <a href={`tel:${site.phone}`} className={`${button} border border-gray-300 text-ink hover:border-maroon hover:text-maroon`}><FaPhoneAlt size={13} aria-hidden="true" /> <Phone /></a>
                </div>
              </div>
              {service && <p className="mt-6 text-gray-700">{t(["Part of our service:", "ضمن خدمتنا:"])} <Link to={design.service} className="font-semibold text-maroon underline underline-offset-4">{t(service.label)}</Link></p>}
            </div>
          </div>
        </div>
      </section>
      <section aria-labelledby="similar-heading" className="bg-limestone py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <h2 id="similar-heading" className="text-2xl sm:text-3xl font-bold text-ink tracking-tight">{t(["Similar designs", "تصاميم مشابهة"])}</h2>
          <ul className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">{similar(design).map((d) => <li key={d.key}><DesignCard design={d} className="h-full" /></li>)}</ul>
        </div>
      </section>
      <ProcessSteps />
    </>
  );
};

export default DesignPage;
