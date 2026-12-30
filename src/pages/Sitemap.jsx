import { Link } from "react-router-dom";
import PageTitle from "./reusable/PageTitle";
import PageHero from "./reusable/PageHero";
import LinkPicture from "./reusable/LinkPicture";
import SiteSearch from "./share/SiteSearch";
import { articles } from "../data/articles";
import { makePages } from "../data/makePages";
import { shopNames } from "../data/shop";
import { companyLinks, navGroups } from "../data/navigation";
import { portfolioPages, portfolioPath } from "../data/portfolio";
import { getToolPage, toolGroups } from "../data/tools";
import { t } from "../i18n";

const more = [
  { label: "Company", items: [{ label: "Home", to: "/" }, ...companyLinks, { label: "Contact Us", to: "/contact" }, { label: ["Privacy Policy", "سياسة الخصوصية"], to: "/privacy-policy" }, { label: ["Terms & Conditions", "الشروط والأحكام"], to: "/terms" }] },
  { label: "Portfolio", items: portfolioPages.map((p) => ({ label: p.title, to: portfolioPath(p) })) },
  ...toolGroups.map((g) => ({ label: g.label, items: g.tools.map(getToolPage).map((p) => ({ label: p.label, to: p.to })) })),
  { label: "Blog", items: articles.map((a) => ({ label: a.title, to: `/blog/${a.slug}` })) },
];
const groups = [...navGroups.map((g) => ({ label: g.label, parts: g.divisions })), { label: ["Design and order online", "صمّم واطلب أونلاين"], parts: [...new Set(makePages.map((m) => m.shop))].map((shop) => ({ label: shopNames[shop], to: makePages.find((m) => m.shop === shop).home, items: makePages.filter((m) => m.shop === shop) })) }, { label: ["Tools, work and company", "الأدوات والأعمال والشركة"], parts: more }];

/** Every page of the site, for people. The one for search engines is /sitemap.xml. */
const Sitemap = () => (
  <>
    <PageTitle />
    <PageHero />
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 md:py-20">
      <div className="max-w-2xl"><SiteSearch /></div>
      {groups.map((g) => (
        <section key={t(g.label)} className="mt-14">
          <h2 className="text-3xl font-bold text-ink tracking-tight pb-4 border-b-2 border-maroon">{t(g.label)}</h2>
          <div className="mt-8 columns-1 sm:columns-2 lg:columns-3 gap-10">
            {g.parts.map((d) => (
              <div key={t(d.label)} className="break-inside-avoid mb-10">
                <h3 className="text-lg font-semibold text-maroon">
                  {d.to ? <Link to={d.to} className="flex items-center gap-3 hover:underline underline-offset-4"><LinkPicture to={d.to} size={44} /> {t(d.label)}</Link> : t(d.label)}
                </h3>
                <ul className="mt-2">
                  {d.items.map((i) => <li key={i.to}><Link to={i.to} className="block py-1.5 text-gray-700 hover:text-maroon hover:underline underline-offset-4">{t(i.label)}</Link></li>)}
                </ul>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  </>
);

export default Sitemap;
