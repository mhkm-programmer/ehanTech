import { useState } from "react";
import { Link } from "react-router-dom";
import { FaFilePdf } from "react-icons/fa";
import PageTitle from "../reusable/PageTitle";
import PageHero from "../reusable/PageHero";
import FilterBar from "../reusable/FilterBar";
import ContactCta from "../reusable/ContactCta";
import PortfolioTiles, { IdeaTiles } from "./PortfolioTiles";
import { designs } from "../../data/designs";
import RoomsPlanner from "../../tools/RoomsPlanner";
import { categories, projects } from "../../data/projects";
import { plainButton } from "../../tools/ui";
import { profiles } from "../../data/profiles";
import { t } from "../../i18n";

const book = profiles.find((p) => p.book);
const cover = ["set-family", "kitchengreen", "home-beach", "villadoor", "bookladder", "karakstand", "pergolalouvre", "kosha", "home-courtyard", "unit-entrance", "floatstairs", "set-library"].map((key) => designs.find((d) => d.key === key)).filter(Boolean);

// Our own work by kind, then the kinds of project we take on, each linked to its service page, and the project calculator.
const PortfolioPage = () => {
  const [filter, setFilter] = useState("all");
  const shown = projects.filter((p) => filter === "all" || p.category === filter);

  return (
    <>
      <PageTitle />
      <PageHero
        title={["Our portfolio", "أعمالنا"]}
        subtitle={[
          "Our own photos first, then design ideas for every service and our Design Book to download.",
          "صورنا أولاً، ثم أفكار تصميم لكل خدمة وكتاب التصاميم للتحميل.",
        ]}
      />

      <section className="py-12 md:py-24">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-3xl sm:text-4xl font-bold text-ink tracking-tight">{t(["Our work, in our own photos", "أعمالنا بصورنا"])}</h2>
            <Link to="/gallery" className="font-semibold text-maroon underline underline-offset-4 hover:no-underline">{t(["All photos", "جميع الصور"])}</Link>
          </div>
          <PortfolioTiles />
        </div>
      </section>

      <section className="bg-maroon text-white py-12 md:py-20" aria-labelledby="book-heading">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid lg:grid-cols-12 gap-8 lg:gap-14 items-center">
          <div className="lg:col-span-5">
            <h2 id="book-heading" className="text-3xl sm:text-4xl font-bold tracking-tight">{t(book.title)}</h2>
            <p className="mt-4 text-lg text-white/90 leading-relaxed">{t(book.text)}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              {[["en", "English"], ["ar", "العربية"]].map(([key, label]) => <a key={key} href={book.file[key]} download hrefLang={key} className="min-h-[50px] px-6 inline-flex items-center gap-2.5 rounded-md bg-white text-maroon font-semibold hover:bg-limestone focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"><FaFilePdf size={17} aria-hidden="true" /> <span lang={key}>{label}</span></a>)}
              <Link to="/designs" className="min-h-[50px] px-6 inline-flex items-center rounded-md border border-white/60 font-semibold hover:bg-white/10">{t(["Look through it here", "تصفحه هنا"])}</Link>
            </div>
          </div>
          <ul aria-hidden="true" className="lg:col-span-7 grid grid-cols-3 sm:grid-cols-4 gap-2 sm:gap-3">{cover.map((d, i) => <li key={d.key} className={i > 8 ? "hidden sm:block" : ""}><img src={d.picture} alt="" width="800" height="600" loading="lazy" className="w-full rounded bg-white" /></li>)}</ul>
        </div>
      </section>

      <section className="py-12 md:py-24" aria-labelledby="ideas-heading">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <h2 id="ideas-heading" className="text-3xl sm:text-4xl font-bold text-ink tracking-tight">{t(["Design ideas for every service", "أفكار تصميم لكل خدمة"])}</h2>
          <p className="mt-3 text-lg text-gray-700 max-w-3xl">{t(["3D designs and the services behind them. They show what we can make, not finished jobs.", "تصاميم ثلاثية الأبعاد والخدمات المرتبطة بها. توضح ما يمكننا تنفيذه وليست أعمالاً منفذة."])}</p>
          <IdeaTiles />
        </div>
      </section>

      <section className="border-t border-gray-200 py-12 md:py-24">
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

      <section id="profiles" className="py-12 md:py-20 border-t border-gray-200 scroll-mt-28">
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

      <ContactCta title={["Have a project in mind?", "هل لديك مشروع؟"]} />
    </>
  );
};

export default PortfolioPage;
