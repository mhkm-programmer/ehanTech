import { useState } from "react";
import { Link } from "react-router-dom";
import PageTitle from "../reusable/PageTitle";
import PageHero from "../reusable/PageHero";
import FilterBar from "../reusable/FilterBar";
import ContactCta from "../reusable/ContactCta";
import RoomsPlanner from "../../tools/RoomsPlanner";
import { categories, projects } from "../../data/projects";
import { gallery } from "../../data/gallery";
import { t } from "../../i18n";

const strip = ["Project_2.jpg", "Door1-min.jpg", "Mojlish1-min.jpg"].map((name) =>
  gallery.find((p) => p.src.endsWith(name))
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
                  <img src={p.src} alt={t(p.caption)} loading="lazy" className="w-full aspect-[4/3] object-cover rounded" />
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
