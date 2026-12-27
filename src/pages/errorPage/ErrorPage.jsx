import { Suspense, lazy } from "react";
import { Link } from "react-router-dom";
import { FaRedo, FaWhatsapp } from "react-icons/fa";
import PageTitle from "../reusable/PageTitle";
import LinkPicture from "../reusable/LinkPicture";
import Serration from "../reusable/Serration";
import { Ready } from "../reusable/Loader";
import { popular } from "../../data/navigation";
import { site } from "../../data/site";
import { t } from "../../i18n";

const SiteSearch = lazy(() => import("../share/SiteSearch"));
const button = "inline-flex items-center justify-center gap-2.5 min-h-[48px] px-5 rounded-md font-semibold";

/** Unknown addresses, inside the normal page. `broken`: the page itself failed, so it stands alone. */
const ErrorPage = ({ broken = false }) => {
  const Box = broken ? "main" : "div";
  return (
    <Box>
      <Ready />
      <PageTitle title={t(broken ? ["Something went wrong", "حدث خطأ"] : ["Page not found", "الصفحة غير موجودة"])} />
      <section className="relative bg-maroon text-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14 md:py-24">
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">{broken ? t(["This page did not open", "لم تُفتح هذه الصفحة"]) : t(["We cannot find that page", "لم نجد هذه الصفحة"])}</h1>
          <p className="mt-4 text-lg text-white/90 max-w-xl leading-relaxed">
            {broken
              ? t(["Reload to try again. If it stays like this, message us and tell us which page it was.", "أعد التحميل للمحاولة مرة أخرى. وإذا استمرت المشكلة فأخبرنا بالصفحة التي كنت تفتحها."])
              : t(["The address may have a typing mistake, or the page has moved. Search for what you need, or pick one of these.", "قد يكون في العنوان خطأ أو أن الصفحة نُقلت. ابحث عما تحتاجه أو اختر مما يلي."])}
          </p>
          {!broken && <div className="mt-8 max-w-xl"><Suspense fallback={null}><SiteSearch /></Suspense></div>}
          <div className="mt-6 flex flex-wrap gap-3">
            {broken && <button type="button" onClick={() => window.location.reload()} className={`${button} bg-white text-maroon`}><FaRedo size={14} aria-hidden="true" /> {t(["Reload the page", "أعد تحميل الصفحة"])}</button>}
            <a href={t(["/", "/ar"])} className={`${button} border border-white/50`}>{t("Home")}</a>
            <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noopener noreferrer" className={`${button} border border-white/50 hover:bg-white/10`}><FaWhatsapp size={18} aria-hidden="true" /> {t(["Ask us on WhatsApp", "اسألنا على واتساب"])}</a>
          </div>
        </div>
        <Serration side="bottom" className="text-maroon absolute inset-x-0 top-full w-full h-5" />
      </section>
      {!broken && (
        <section className="max-w-7xl mx-auto px-5 sm:px-8 py-16 md:py-20" aria-labelledby="popular-heading">
          <h2 id="popular-heading" className="text-2xl sm:text-3xl font-bold text-ink tracking-tight">{t(["Often looked for", "الأكثر طلباً"])}</h2>
          <ul className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-8">
            {popular.map((l) => (
              <li key={l.to}><Link to={l.to} className="group block font-semibold text-ink hover:text-maroon"><LinkPicture to={l.to} className="rounded mb-3" />{t(l.label)}</Link></li>
            ))}
          </ul>
          <Link to="/sitemap" className="mt-10 inline-block font-semibold text-maroon underline underline-offset-4 hover:no-underline">{t(["All pages of the site", "جميع صفحات الموقع"])}</Link>
        </section>
      )}
    </Box>
  );
};

export default ErrorPage;
