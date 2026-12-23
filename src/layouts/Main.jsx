import { lazy, Suspense } from "react";
import { Outlet, ScrollRestoration, useLocation } from "react-router-dom";
import { getArabicService } from "../i18n";
import { normalizePath } from "../data/seo";
import { pageFilms } from "../data/films";
import Designs3D from "../pages/reusable/Designs3D";
import { relatedTools, serviceTools } from "../data/tools";
import Header from "../pages/share/header/HeaderCurtainsFurniture";
import Loader, { Ready } from "../pages/reusable/Loader";
import ServiceTools, { ServiceToolsLink } from "../tools/ServiceTools";

// Lazy-loaded layout components
const Footer = lazy(() => import("../pages/share/footer/Footer"));
const ArabicServicePage = lazy(() => import("../pages/reusable/ArabicServicePage"));
const ContactBubble = lazy(() => import("../pages/share/ContactBubble"));

const Main = () => {
  const { pathname } = useLocation();
  const tools = serviceTools[normalizePath(pathname)];
  const films = pageFilms[normalizePath(pathname)];

  return (
    <div className="min-h-screen flex flex-col bg-white text-ink antialiased">
      {/* New pages open at the top; Back returns to where you were */}
      <ScrollRestoration />
      {/* Header */}
      <Header />

      {/* Main Content */}
      <main className="flex-grow">
        <Suspense fallback={<Loader />}>
          <Ready />
          {tools && <ServiceToolsLink product={tools[1]} />}
          {getArabicService(pathname) ? <ArabicServicePage /> : <Outlet />}
          {films && (
            <Designs3D
              key={`3d ${pathname}`}
              films={films.map((key) => [key, "tour"])}
              title={["See it in 3D", "شاهده بعرض ثلاثي الأبعاد"]}
              text={["Example designs, playing in 3D. Change the size, material and colour, then send it to us for a price.", "تصاميم توضيحية بعرض ثلاثي الأبعاد. غيّر المقاس والخامة واللون ثم أرسلها إلينا للحصول على السعر."]}
            />
          )}
          {tools && <ServiceTools key={pathname} tools={tools} related={relatedTools[normalizePath(pathname)]} />}
        </Suspense>
      </main>

      {/* Footer */}
      <Suspense fallback={null}>
        <Footer />
      </Suspense>

      {/* Floating Contact Shortcut */}
      <Suspense fallback={null}>
        <ContactBubble />
      </Suspense>
    </div>
  );
};

export default Main;
