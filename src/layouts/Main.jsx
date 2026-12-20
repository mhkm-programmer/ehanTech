import { lazy, Suspense } from "react";
import { Outlet, ScrollRestoration, useLocation } from "react-router-dom";
import { getArabicService } from "../i18n";
import { normalizePath } from "../data/seo";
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
