import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { FaSearch } from "react-icons/fa";
import PageTitle from "../reusable/PageTitle";
import PageHero from "../reusable/PageHero";
import ContactCta from "../reusable/ContactCta";
import DesignCard from "./DesignCard";
import { designGroups, designs } from "../../data/designs";
import { t } from "../../i18n";

const plain = (s) => s.toLowerCase().replace(/[\u064B-\u0652]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");
const FEW = 8;

/** Every ready 3D design, by group, with a search. */
const DesignsPage = () => {
  const [query, setQuery] = useSearchParams();
  const wanted = query.get("group");
  const group = designGroups.some(([key]) => key === wanted) ? wanted : "";
  const [search, setSearch] = useState("");
  const words = plain(search.trim());
  const found = useMemo(() => (words ? designs.filter((d) => d.name.some((n) => plain(n).includes(words))) : []), [words]);
  const choose = (key) => { setSearch(""); setQuery(key ? { group: key } : {}, { replace: true, preventScrollReset: true }); };
  // A link from the menu to a group brings the visitor to it.
  useEffect(() => { if (group) document.getElementById("design-list")?.scrollIntoView({ block: "start" }); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const chip = (on) => `shrink-0 min-h-[42px] px-4 rounded-full border text-sm font-semibold ${on ? "bg-maroon border-maroon text-white" : "bg-white border-gray-300 text-gray-800 hover:border-maroon hover:text-maroon"}`;
  return (
    <>
      <PageTitle />
      <PageHero
        title={["Ready 3D designs", "تصاميم ثلاثية الأبعاد جاهزة"]}
        subtitle={[`${designs.length} kitchens, wardrobes, majlis, doors, tents, shops, signs, flats and villas. Open one, change it free, and ask us for the price.`, `${designs.length} من المطابخ والخزائن والمجالس والأبواب والخيام والمحلات واللافتات والشقق والفلل. افتح أي تصميم وعدّله مجاناً واطلب السعر.`]}
      />
      <section id="design-list" aria-label={t(["Designs", "التصاميم"])} className="scroll-mt-16 lg:scroll-mt-20 py-10 md:py-16">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <label className="relative block max-w-xl">
            <span className="sr-only">{t(["Search the designs", "ابحث في التصاميم"])}</span>
            <FaSearch size={15} className="absolute start-4 top-1/2 -translate-y-1/2 text-maroon" aria-hidden="true" />
            <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t(["Kitchen, majlis, tent, sign…", "مطبخ، مجلس، خيمة، لافتة…"])} className="w-full min-h-[50px] ps-11 pe-4 rounded-md border border-gray-300 bg-white text-ink focus:outline-none focus:border-maroon focus:ring-2 focus:ring-maroon/20" />
          </label>
          <div className="mt-5 flex gap-2 relative overflow-x-auto no-scrollbar md:flex-wrap pb-1">
            <button type="button" aria-pressed={!group && !words} onClick={() => choose("")} className={chip(!group && !words)}>{t(["All", "الكل"])}</button>
            {designGroups.map(([key, name]) => <button key={key} type="button" aria-pressed={group === key && !words} onClick={() => choose(key)} className={chip(group === key && !words)}>{t(name)}</button>)}
          </div>
          {words ? (
            <div className="mt-8">
              <p role="status" className="mb-4 font-medium text-gray-700">{found.length ? t([`${found.length} designs`, `${found.length} تصميماً`]) : t(["Nothing matches. Try a shorter word, or tell us what you need.", "لا توجد نتائج. جرّب كلمة أقصر أو أخبرنا بما تحتاجه."])}</p>
              <ul className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">{found.map((d) => <li key={d.key}><DesignCard design={d} className="h-full" /></li>)}</ul>
            </div>
          ) : designGroups.filter(([key]) => !group || key === group).map(([key, name]) => {
            const list = designs.filter((d) => d.group === key);
            return (
              <div key={key} className="mt-12">
                <div className="flex flex-wrap items-baseline justify-between gap-3 pb-3 mb-5 border-b border-gray-200">
                  <h2 className="text-2xl sm:text-3xl font-bold text-ink tracking-tight">{t(name)}</h2>
                  {!group && list.length > FEW && <button type="button" onClick={() => { choose(key); document.getElementById("design-list")?.scrollIntoView({ block: "start" }); }} className="min-h-[44px] font-semibold text-maroon hover:underline">{t([`All ${list.length}`, `الكل (${list.length})`])}</button>}
                </div>
                <ul className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">{(group ? list : list.slice(0, FEW)).map((d) => <li key={d.key}><DesignCard design={d} className="h-full" /></li>)}</ul>
              </div>
            );
          })}
          <p className="mt-12 text-lg text-gray-700">{t(["Not what you had in mind?", "لم تجد ما تريد؟"])} <Link to="/3d-model-maker-qatar" className="font-semibold text-maroon underline underline-offset-4">{t(["Make your own design in 3D", "أنشئ تصميمك بنفسك"])}</Link></p>
        </div>
      </section>
      <ContactCta />
    </>
  );
};

export default DesignsPage;
