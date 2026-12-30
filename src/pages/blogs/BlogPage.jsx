import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import PageTitle from "../reusable/PageTitle";
import PageHero from "../reusable/PageHero";
import ContactCta from "../reusable/ContactCta";
import FilterBar from "../reusable/FilterBar";
import { articleGroups, articles } from "../../data/articles";
import { getPageMedia } from "../../data/media";
import { t } from "../../i18n";

const groups = articleGroups.map(([key, label]) => ({ key, label }));
/** One of each group in turn, so the first page shows something of everything. */
const mixed = (() => { const piles = articleGroups.map(([key]) => articles.filter((a) => a.group === key)); const out = []; for (let i = 0; out.length < articles.length; i += 1) for (const pile of piles) if (pile[i]) out.push(pile[i]); return out; })();

const BlogPage = () => {
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState("");
  const [most, setMost] = useState(18);
  const group = articleGroups.some(([key]) => key === params.get("group")) ? params.get("group") : "all";
  const words = search.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const found = (group === "all" ? mixed : articles.filter((a) => a.group === group)).filter((a) => { const all = [...a.title, ...a.summary, a.slug].join(" ").toLowerCase(); return words.every((w) => all.includes(w)); });
  return (
    <>
      <PageTitle />
      <PageHero
        title={["Guides for homes, offices and shops in Qatar", "أدلة للمنازل والمكاتب والمحلات في قطر"]}
        subtitle={[`${articles.length} short guides, one for each of our services: what to choose, what to check and what to ask.`, `${articles.length} دليلاً قصيراً، دليل لكل خدمة من خدماتنا: ماذا تختار وماذا تفحص وماذا تسأل.`]}
      />

      <section className="py-14 md:py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <h2 className="sr-only">{t(["All guides", "كل الأدلة"])}</h2>
          <input type="search" value={search} onChange={(e) => { setSearch(e.target.value); setMost(18); }} aria-label={t(["Search the guides", "ابحث في الأدلة"])} placeholder={t(["Search: marble, sofa, cheque…", "ابحث: رخام، كنبة، شيك…"])} className="mb-4 w-full sm:max-w-md min-h-[48px] px-4 rounded-md border border-gray-300 text-ink focus:outline-none focus:border-maroon focus:ring-2 focus:ring-maroon/20" />
          <FilterBar options={groups} value={group} onChange={(key) => { setParams(key === "all" ? {} : { group: key }, { replace: true, preventScrollReset: true }); setMost(18); }} label={["Kind of guide", "نوع الدليل"]} />
          <ul data-still className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
            {found.slice(0, most).map((a) => (
              <li key={a.slug}>
                <Link to={`/blog/${a.slug}`} className="group block">
                  <img src={getPageMedia(`/blog/${a.slug}`).thumb} alt="" width="800" height="600" loading="lazy" decoding="async" className="w-full aspect-[16/10] object-cover rounded" />
                  <h3 className="mt-5 text-xl font-semibold text-ink leading-snug group-hover:text-maroon">{t(a.title)}</h3>
                  <p className="mt-2 text-gray-600 leading-relaxed">{t(a.summary)}</p>
                </Link>
              </li>
            ))}
          </ul>
          {!found.length && <p className="py-10 text-lg text-gray-700">{t(["No guide has these words. Try another, or ask us on WhatsApp.", "لا يوجد دليل بهذه الكلمات. جرّب غيرها أو اسألنا على واتساب."])}</p>}
          {found.length > most && <button type="button" onClick={() => setMost(most + 24)} className="mt-12 min-h-[50px] px-6 rounded-md bg-maroon text-white font-semibold hover:bg-maroon-deep">{t(["Show more guides", "عرض المزيد من الأدلة"])}</button>}
        </div>
      </section>

      <ContactCta />
    </>
  );
};

export default BlogPage;
