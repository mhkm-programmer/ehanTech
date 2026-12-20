import { useState } from "react";
import { Link } from "react-router-dom";
import { FaFilePdf } from "react-icons/fa";
import PageTitle from "../reusable/PageTitle";
import PageHero from "../reusable/PageHero";
import FilterBar from "../reusable/FilterBar";
import ContactCta from "../reusable/ContactCta";
import RoomsPlanner from "../../tools/RoomsPlanner";
import { categories, projects } from "../../data/projects";
import { plainButton } from "../../tools/ui";
import { profiles } from "../../data/profiles";
import { gallery } from "../../data/gallery";
import { t } from "../../i18n";

const strip = ["project-2", "door1", "majlis1"].map((name) =>
  gallery.find((p) => p.src === `/photos/${name}.webp`)
);

// Kinds of project, each linked to its service page, and the project calculator.
const PortfolioPage = () => {
  const [filter, setFilter] = useState("all");
  const shown = projects.filter((p) => filter === "all" || p.category === filter);

  return (
    <>
      <PageTitle />
      <PageHero
        title={["Our portfolio", "أعمالنا"]}
        subtitle={[
          "Construction, interiors, aluminium and glass, tents and events across Qatar.",
          "مشاريع بناء وديكور وألمنيوم وزجاج وخيام وفعاليات في أنحاء قطر.",
        ]}
      />

      <section className="py-20 md:py-24">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <h2 className="text-3xl sm:text-4xl font-bold text-ink tracking-tight">
            {t(["Projects we take on", "المشاريع التي ننفذها"])}
          </h2>
          <div className="mt-8">
            <FilterBar options={categories} value={filter} onChange={setFilter} label={["Filter projects", "تصفية المشاريع"]} />
          </div>
          <p className="mt-4 text-sm text-gray-500" aria-live="polite">
            {t([`${shown.length} projects`, `عدد المشاريع: ${shown.length}`])}
          </p>

          <ul className="mt-8 border-b border-gray-200">
            {shown.map((p) => (
              <li key={p.title[0]} className="grid md:grid-cols-12 gap-3 md:gap-8 py-8 border-t border-gray-200">
                <div className="md:col-span-4">
                  <h3 className="text-xl font-semibold text-maroon leading-snug">{t(p.title)}</h3>
                </div>
                <p className="md:col-span-5 text-gray-700 leading-relaxed">{t(p.text)}</p>
                <p className="md:col-span-3">
                  <Link to={p.to} className="font-semibold text-maroon underline underline-offset-4 hover:no-underline">
                    {t(["Service and calculator", "الخدمة والحاسبة"])}
                  </Link>
                </p>
              </li>
            ))}
          </ul>
          <div className="mt-16">
            <RoomsPlanner />
          </div>
        </div>
      </section>

      <section id="profiles" className="py-20 md:py-24 border-t border-gray-200 scroll-mt-28">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4">
            <h2 className="text-3xl sm:text-4xl font-bold text-ink tracking-tight">{t(["Company profiles to download", "ملفات الشركة للتحميل"])}</h2>
            <p className="mt-4 text-lg text-gray-600 leading-relaxed">
              {t(["PDF files for your tender, your manager or your records, in English and Arabic.", "ملفات PDF لمناقصتك أو إدارتك أو سجلاتك، بالعربية والإنجليزية."])}
            </p>
          </div>
          <ul className="lg:col-span-8 border-b border-gray-200">
            {profiles.map((p) => (
              <li key={p.file.en} className="py-6 border-t border-gray-200 flex flex-wrap items-center justify-between gap-5">
                <div className="flex-1 basis-72">
                  <h3 className="text-xl font-semibold text-maroon">{t(p.title)}</h3>
                  <p className="mt-1 text-gray-700">{t(p.text)}</p>
                </div>
                <div className="flex gap-3">
                  {[["en", "English"], ["ar", "العربية"]].map(([key, label]) => (
                    <a key={key} href={p.file[key]} download hrefLang={key} aria-label={`${t(p.title)}, PDF, ${label}`} className={plainButton}>
                      <FaFilePdf size={15} aria-hidden="true" className="text-maroon" /> <span lang={key}>{label}</span>
                    </a>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-limestone py-20 md:py-24">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-3xl font-bold text-ink tracking-tight">{t(["Photos from our sites", "صور من مواقعنا"])}</h2>
            <Link to="/gallery" className="font-semibold text-maroon underline underline-offset-4 hover:no-underline">
              {t(["Open the gallery", "افتح معرض الصور"])}
            </Link>
          </div>
          <ul className="mt-10 grid sm:grid-cols-3 gap-4">
            {strip.map((p) => (
              <li key={p.src}>
                <figure>
                  <img src={p.thumb} alt={t(p.caption)} loading="lazy" className="w-full aspect-[4/3] object-cover rounded" />
                  <figcaption className="mt-3 text-gray-600">{t(p.caption)}</figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <ContactCta title={["Have a project in mind?", "هل لديك مشروع؟"]} />
    </>
  );
};

export default PortfolioPage;
