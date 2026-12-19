import { lazy, Suspense } from "react";
import { Outlet, ScrollRestoration } from "react-router-dom";

// Lazy-loaded layout components
const Header = lazy(() => import("../pages/share/header/HeaderCurtainsFurniture"));
const Footer = lazy(() => import("../pages/share/footer/Footer"));
const ContactBubble = lazy(() => import("../pages/share/ContactBubble"));

const Main = () => {
  return (
    <div className="min-h-screen flex flex-col bg-white text-ink antialiased">
      {/* New pages open at the top; Back returns to where you were */}
      <ScrollRestoration />
      {/* Header */}
      <Suspense fallback={<div className="text-center py-6 text-gray-400">Loading...</div>}>
        <Header />
      </Suspense>

      {/* Main Content */}
      <main className="flex-grow">
        <Suspense
          fallback={
            <div className="flex min-h-[60vh] items-center justify-center">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-[#8A1538]" />
            </div>
          }
        >
          <Outlet />
        </Suspense>
      </main>

      {/* Footer */}
      <Suspense fallback={<div className="text-center py-6 text-gray-400">Loading...</div>}>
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
