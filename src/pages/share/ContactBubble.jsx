import { Suspense, lazy, useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { FaWhatsapp, FaPhoneAlt, FaArrowUp } from "react-icons/fa";
import { site } from "../../data/site";
import { t } from "../../i18n";

const ChatPanel = lazy(() => import("./ChatPanel"));

// Quick contact: a Call / Chat / quote bar fixed to the bottom of phones, and a chat
// button (plus back-to-top) on larger screens. The chat goes on in WhatsApp.
const ContactBubble = () => {
  const [showTop, setShowTop] = useState(false);
  const [chat, setChat] = useState(false);
  const opener = useRef(null);
  const openChat = (e) => {
    opener.current = e.currentTarget;
    setChat(true);
  };
  const closeChat = useCallback(() => {
    setChat(false);
    opener.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 600);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      {/* Phones: bottom bar, with a spacer so it never covers the footer */}
      <div className="h-16 md:hidden bg-maroon-deep" aria-hidden="true" />
      <nav aria-label={t(["Quick contact", "تواصل سريع"])} className="md:hidden fixed inset-x-0 bottom-0 z-50 h-16 px-3 grid grid-cols-[1fr_1fr_1.4fr] items-center gap-2 bg-white border-t border-gray-200 text-sm font-semibold">
        <a href={`tel:${site.phone}`} className="h-11 flex items-center justify-center gap-2 text-gray-800"><FaPhoneAlt size={14} aria-hidden="true" /> {t(["Call", "اتصل"])}</a>
        <button type="button" aria-haspopup="dialog" onClick={openChat} className="h-11 flex items-center justify-center gap-2 text-gray-800"><FaWhatsapp size={19} className="text-[#1DA851]" aria-hidden="true" /> {t(["Chat", "محادثة"])}</button>
        <Link to="/get-quotation-qatar" className="h-11 flex items-center justify-center rounded-md bg-maroon text-white">{t(["Get a quote", "اطلب عرض سعر"])}</Link>
      </nav>

      {/* Tablet and desktop */}
      <div className="hidden md:flex fixed bottom-6 end-6 z-50 flex-col items-end gap-3">
        {showTop && (
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label={t(["Back to top", "العودة إلى الأعلى"])}
            className="w-11 h-11 rounded-full bg-white text-maroon border border-gray-200 shadow-md flex items-center justify-center hover:bg-limestone focus-visible:outline focus-visible:outline-2 focus-visible:outline-maroon"
          >
            <FaArrowUp size={14} />
          </button>
        )}
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={openChat}
          className="h-14 px-5 rounded-full bg-[#157A3C] text-white font-semibold shadow-lg flex items-center gap-2.5 hover:bg-[#11642F] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#157A3C]"
        >
          <FaWhatsapp size={24} aria-hidden="true" /> {t(["Chat with us", "تحدث معنا"])}
        </button>
      </div>

      {chat && <Suspense fallback={null}><ChatPanel onClose={closeChat} /></Suspense>}
    </>
  );
};

export default ContactBubble;
