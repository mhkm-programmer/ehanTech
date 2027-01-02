import { Suspense, lazy, useMemo } from "react";
import { Link, useLocation } from "react-router-dom";
import { FaArrowRight, FaHome, FaWhatsapp } from "react-icons/fa";
import PageTitle from "../reusable/PageTitle";
import LinkPicture from "../reusable/LinkPicture";
import { Ready } from "../reusable/Loader";
import { navGroups, popular, toolMenu } from "../../data/light";
import { site } from "../../data/site";
import { t } from "../../i18n";

const SiteSearch = lazy(() => import("../share/SiteSearch"));
const button = "inline-flex items-center justify-center gap-2.5 min-h-[50px] px-5 rounded-md font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-maroon";

/** The pages whose address or name is most like the one that was typed. */
const closest = (path) => {
  const words = decodeURIComponent(path).toLowerCase().split(/[^a-z0-9\u0621-\u064A]+/).filter((w) => w.length > 2 && !["qatar", "html", "www", "page", "the", "and"].includes(w));
  if (!words.length) return [];
  const links = [...navGroups.flatMap((g) => g.divisions.flatMap((d) => [d, ...d.items])), ...toolMenu];
  return links
    .map((l) => { const name = `${l.to} ${Array.isArray(l.label) ? l.label.join(" ") : l.label}`.toLowerCase(); return [words.reduce((sum, w) => sum + (name.includes(w) ? 2 : name.includes(w.slice(0, Math.max(4, w.length - 2))) ? 1 : 0), 0), l]; })
    .filter(([score]) => score > 0).sort((a, b) => b[0] - a[0]).slice(0, 4).map(([, l]) => l);
};

/** An address that does not exist, with the pages that come closest to it. */
const NotFound = () => {
  const { pathname } = useLocation();
  const near = useMemo(() => closest(pathname), [pathname]);
  const list = near.length ? near : popular.slice(0, 4);
  return (
    <div>
      <Ready />
      <PageTitle title={t(["Page not found", "الصفحة غير موجودة"])} />
      <section className="bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-10 md:py-16 grid lg:grid-cols-12 gap-8 lg:gap-14 items-center">
          <div className="lg:col-span-7">
            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-ink">{t(["We cannot find that page", "لم نجد هذه الصفحة"])}</h1>
            <p className="mt-4 text-lg text-gray-700 max-w-xl leading-relaxed">{t(["The address may have a typing mistake, or the page has moved. Search for what you need.", "قد يكون في العنوان خطأ أو أن الصفحة نُقلت. ابحث عما تحتاجه."])}</p>
            <div className="mt-6 max-w-xl relative z-10"><Suspense fallback={<div className="h-12 rounded-md border border-gray-300" />}><SiteSearch /></Suspense></div>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link to="/" className={`${button} bg-maroon text-white hover:bg-maroon-dark`}><FaHome size={16} aria-hidden="true" /> {t("Home")}</Link>
              <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noopener noreferrer" className={`${button} border border-gray-300 text-ink hover:border-maroon hover:text-maroon`}><FaWhatsapp size={18} aria-hidden="true" className="text-[#1DA851]" /> {t(["Ask us on WhatsApp", "اسألنا على واتساب"])}</a>
            </div>
          </div>
          <img src="/designs/archdoor.webp" alt="" width="800" height="600" className="hidden lg:block lg:col-span-5 w-full h-auto" />
        </div>
      </section>
      <section className="bg-limestone" aria-labelledby="popular-heading">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-10 md:py-14">
          <h2 id="popular-heading" className="text-2xl sm:text-3xl font-bold text-ink tracking-tight">{near.length ? t(["Did you mean one of these?", "هل تقصد إحدى هذه الصفحات؟"]) : t(["Often looked for", "الأكثر طلباً"])}</h2>
          <ul className="mt-5 grid sm:grid-cols-2 gap-3">
            {list.map((l) => <li key={l.to}><Link to={l.to} className="group p-3 flex items-center gap-4 rounded-lg bg-white text-lg font-semibold text-ink hover:text-maroon focus-visible:outline focus-visible:outline-2 focus-visible:outline-maroon"><LinkPicture to={l.to} size={64} className="rounded-md" /><span className="flex-1">{t(l.label)}</span><FaArrowRight size={13} aria-hidden="true" className="me-2 text-maroon rtl:rotate-180" /></Link></li>)}
          </ul>
          <Link to="/sitemap" className="mt-5 min-h-[44px] inline-flex items-center font-semibold text-maroon underline underline-offset-4 hover:no-underline">{t(["All pages of the site", "جميع صفحات الموقع"])}</Link>
        </div>
      </section>
    </div>
  );
};

export default NotFound;
