import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Outlet, ScrollRestoration, useLocation } from "react-router-dom";
import { getArabicService, t } from "../i18n";
import { getBusinessPage } from "../data/businessList";
import { normalizePath } from "../data/seo";
import { navGroups } from "../data/navigation";
import { useMotion } from "./useMotion";
import { pageFilms } from "../data/films";
import Designs3D from "../pages/reusable/Designs3D";
import { relatedTools, serviceTools } from "../data/tools";
import Header from "../pages/share/header/HeaderCurtainsFurniture";
import ServicesLine from "../pages/share/header/ServicesLine";
import Loader, { Ready } from "../pages/reusable/Loader";
import ServiceTools, { ServiceToolsLink } from "../tools/ServiceTools";

// Lazy-loaded layout components
const Footer = lazy(() => import("../pages/share/footer/Footer"));
const ArabicServicePage = lazy(() => import("../pages/reusable/ArabicServicePage"));
const ReadAloud = lazy(() => import("../pages/share/ReadAloud"));
const QuickEnquiry = lazy(() => import("../pages/share/QuickEnquiry"));
const ServiceMore = lazy(() => import("../pages/reusable/ServiceMore"));
const ContactBubble = lazy(() => import("../pages/share/ContactBubble"));

const servicePaths = new Set(navGroups.flatMap((g) => g.divisions.flatMap((d) => [d.to, ...d.items.map((i) => i.to)])));

const Main = () => {
  const { pathname } = useLocation();
  const tools = serviceTools[normalizePath(pathname)];
  const films = pageFilms[normalizePath(pathname)];

  // Screen readers are told when another page opens, and reading starts at its top.
  const main = useRef(null);
  const page = useRef(null);
  useMotion(page, pathname);
  const before = useRef(pathname);
  const [opened, setOpened] = useState("");
  useEffect(() => {
    if (before.current === pathname) return undefined;
    before.current = pathname;
    if (!window.location.hash) main.current?.focus({ preventScroll: true });
    const timer = setTimeout(() => setOpened(document.title), 500);
    return () => clearTimeout(timer);
  }, [pathname]);

  return (
    <div ref={page} className="min-h-screen flex flex-col bg-white text-ink antialiased">
      {/* New pages open at the top; Back returns to where you were */}
      <ScrollRestoration />
      <a href="#main" onClick={(e) => { e.preventDefault(); main.current?.focus(); main.current?.scrollIntoView(); }} className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:start-3 focus:z-[1200] focus:px-5 focus:py-3 focus:rounded-md focus:bg-white focus:text-maroon focus:font-semibold focus:shadow-2xl focus:outline focus:outline-2 focus:outline-maroon">
        {t(["Skip to the page content", "انتقل إلى محتوى الصفحة"])}
      </a>
      <p role="status" className="sr-only">{opened}</p>
      {/* Header */}
      <Header />
      <ServicesLine />

      {/* Main Content */}
      <main id="main" ref={main} tabIndex={-1} className="flex-grow outline-none scroll-mt-20">
        <Suspense fallback={<Loader />}>
          <Ready />
          {tools && !getBusinessPage(normalizePath(pathname)) && <ServiceToolsLink product={tools[1]} />}
          {getArabicService(pathname) && !getBusinessPage(normalizePath(pathname)) ? <ArabicServicePage /> : <Outlet />}
          {films && (
            <Designs3D
              key={`3d ${pathname}`}
              films={films.map((key) => [key, "tour"])}
              title={["See it in 3D", "شاهده بعرض ثلاثي الأبعاد"]}
              text={["Example designs, playing in 3D. Change the size, material and colour, then send it to us for a price.", "تصاميم توضيحية بعرض ثلاثي الأبعاد. غيّر المقاس والخامة واللون ثم أرسلها إلينا للحصول على السعر."]}
            />
          )}
          {tools && <ServiceTools key={pathname} tools={tools} related={relatedTools[normalizePath(pathname)]} />}
          {servicePaths.has(normalizePath(pathname)) && <ServiceMore key={`more ${pathname}`} path={normalizePath(pathname)} />}
        </Suspense>
      </main>

      {/* Footer */}
      <Suspense fallback={null}>
        <QuickEnquiry key={pathname} />
        <Footer />
      </Suspense>

      {/* Floating Contact Shortcut */}
      <Suspense fallback={null}>
        <ContactBubble />
        <ReadAloud />
      </Suspense>
    </div>
  );
};

export default Main;
