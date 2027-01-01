import { Suspense, lazy } from "react";
import { Link, useLocation } from "react-router-dom";
import { FaChevronRight } from "react-icons/fa";
import PageTitle from "../reusable/PageTitle";
import LinkPicture from "../reusable/LinkPicture";
import ErrorPage from "../errorPage/ErrorPage";
import { getMakePage, makePages } from "../../data/makePages";
import { getTrail } from "../../data/navigation";
import { getToolPage } from "../../data/tools";
import { normalizePath } from "../../data/seo";
import { site } from "../../data/site";
import { t } from "../../i18n";

const OrderBuilder = lazy(() => import("../../tools/OrderBuilder"));
/** The free tool beside a service we also do by hand: [component, its own page]. */
const live = {
  memory: [lazy(() => import("../../tools/MemoryBook"))],
  letter: [lazy(() => import("../../tools/LetterMaker")), "/letter-maker-qatar"], cv: [lazy(() => import("../../tools/CvMaker")), "/cv-maker-qatar"], language: [lazy(() => import("../../tools/LanguageTools")), "/language-converter-qatar"],
  pdf: [lazy(() => import("../../tools/PdfEditor")), "/pdf-editor-qatar"], convert: [lazy(() => import("../../tools/FileConverter")), "/pdf-word-converter-qatar"], images: [lazy(() => import("../../tools/ImageTools")), "/image-resize-pdf-tools-qatar"],
  passport: [lazy(() => import("../../tools/PassportPhoto")), "/passport-photo-maker-qatar"], lab: [lazy(() => import("../../tools/ImageLab")), "/image-tools-qatar"], restore: [lazy(() => import("../../tools/PhotoRestore")), "/photo-restoration-qatar"], background: [lazy(() => import("../../tools/BackgroundRemover")), "/background-remover-qatar"],
};

/** One product of the typing centre, the printing shop or the photo studio, made live on its own page. */
const MakePage = () => {
  const path = normalizePath(useLocation().pathname);
  const page = getMakePage(path);
  if (!page) return <ErrorPage />;
  const [Tool, toolTo] = live[page.tool] || [];
  const at = makePages.indexOf(page);
  const near = [...makePages.slice(at + 1), ...makePages.slice(0, at)];
  const beside = [...near.filter((p) => p.shop === page.shop), ...near.filter((p) => p.shop !== page.shop)].slice(0, 12);
  const shop = getTrail(page.home).at(-1);
  const order = (
    <Suspense fallback={<div className="min-h-[640px]" />}><OrderBuilder key={page.id} shopKeys={[page.shop]} only={page.id} /></Suspense>
  );
  return (
    <>
      <PageTitle title={t(page.title)} description={t(page.description)} image={page.picture ? `${site.url}${page.picture}` : undefined} />
      <section className="pt-6 md:pt-10 pb-12 md:pb-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <nav aria-label={t(["You are here", "موقعك الحالي"])}>
            <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-gray-700">
              {[[t("Home"), "/"], [t(shop.label), page.home]].map(([name, to]) => <li key={to} className="flex items-center gap-2"><Link to={to} className="hover:text-maroon hover:underline">{name}</Link><FaChevronRight size={9} aria-hidden="true" className="text-gray-400 rtl:rotate-180" /></li>)}
              <li aria-current="page" className="font-medium text-ink">{t(page.label)}</li>
            </ol>
          </nav>
          <h1 className="mt-4 text-3xl sm:text-4xl font-bold text-ink tracking-tight">{t(page.title)}</h1>
          <p className="mt-3 max-w-3xl text-lg text-gray-700 leading-relaxed">{t(page.about)}</p>
          {Tool && (
            <div data-still className="mt-8">
              {toolTo && <><h2 className="text-2xl font-bold text-ink">{t(["Do it yourself, free", "أنجزها بنفسك مجاناً"])}</h2>
              <p className="mt-1 mb-6 text-gray-700"><Link to={toolTo} className="font-semibold text-maroon underline underline-offset-4">{t(getToolPage(toolTo).label)}</Link></p></>}
              <Suspense fallback={<div className="min-h-[640px]" />}><Tool /></Suspense>
            </div>
          )}
          {!Tool && <div data-still className="mt-8">{order}</div>}
        </div>
      </section>
      {Tool && (
        <section id="order" className="border-t border-gray-200 py-12 md:py-20 scroll-mt-20">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-ink tracking-tight">{t(["Or let us do it", "أو دعنا ننجزها لك"])}</h2>
            <p className="mt-2 mb-8 text-lg text-gray-700">{t(["Add your files and send them. We reply with the price and when it is ready.", "أضف ملفاتك وأرسلها، ونرد بالسعر وموعد التجهيز."])}</p>
            <div data-still>{order}</div>
          </div>
        </section>
      )}
      <section aria-labelledby="beside-heading" className="bg-limestone py-12 md:py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <h2 id="beside-heading" className="text-2xl sm:text-3xl font-bold text-ink tracking-tight">{t(page.studio || page.tool ? ["Make something else", "اصنع شيئاً آخر"] : ["More from this shop", "المزيد من هذا المتجر"])}</h2>
          <ul className="mt-6 grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-x-4 gap-y-6">
            {beside.map((p) => <li key={p.id}><Link to={p.to} className="group block"><LinkPicture to={p.to} className="rounded-md bg-white" /><span className="mt-2 block text-[15px] font-semibold leading-snug text-ink group-hover:text-maroon">{t(p.label)}</span></Link></li>)}
          </ul>
        </div>
      </section>
    </>
  );
};

export default MakePage;
