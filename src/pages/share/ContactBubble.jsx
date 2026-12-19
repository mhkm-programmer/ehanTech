import { useEffect, useState } from "react";
import { FaWhatsapp, FaPhoneAlt, FaArrowUp } from "react-icons/fa";
import { site } from "../../data/site";
import { t } from "../../i18n";

// Quick contact: a slim Call / WhatsApp bar fixed to the bottom of phones,
// and a single WhatsApp button (plus back-to-top) on larger screens.
const ContactBubble = () => {
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 600);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const whatsapp = `https://wa.me/${site.whatsapp}`;

  return (
    <>
      {/* Phones: bottom bar, with a spacer so it never covers the footer */}
      <div className="h-14 md:hidden" aria-hidden="true" />
      <nav
        aria-label={t(["Quick contact", "تواصل سريع"])}
        className="md:hidden fixed inset-x-0 bottom-0 z-50 grid grid-cols-2 h-14 bg-white border-t border-gray-200 shadow-[0_-2px_10px_rgba(0,0,0,0.06)]"
      >
        <a href={`tel:${site.phone}`} className="flex items-center justify-center gap-2 font-semibold text-maroon">
          <FaPhoneAlt size={15} /> {t(["Call", "اتصل"])}
        </a>
        <a
          href={whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 font-semibold text-white bg-[#1DA851]"
        >
          <FaWhatsapp size={19} /> {t(["WhatsApp", "واتساب"])}
        </a>
      </nav>

      {/* Tablet and desktop */}
      <div className="hidden md:flex fixed bottom-6 end-6 z-50 flex-col items-center gap-3">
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
        <a
          href={whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t([`Chat with ${site.shortName} on WhatsApp`, "تحدث معنا عبر واتساب"])}
          className="w-14 h-14 rounded-full bg-[#1DA851] text-white shadow-lg flex items-center justify-center hover:bg-[#178f45] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1DA851]"
        >
          <FaWhatsapp size={28} />
        </a>
      </div>
    </>
  );
};

export default ContactBubble;
