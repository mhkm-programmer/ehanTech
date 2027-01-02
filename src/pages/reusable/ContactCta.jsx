import { FaWhatsapp, FaPhoneAlt, FaEnvelope } from "react-icons/fa";
import { site } from "../../data/site";
import { t } from "../../i18n";
import Phone from "./Phone";

const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";
const outline = `inline-flex items-center justify-center gap-2.5 border border-white/50 px-4 sm:px-6 py-3.5 rounded-md font-semibold whitespace-nowrap hover:bg-white/10 transition-colors ${focusRing}`;

// Closing band on Home, the company pages and the Arabic service pages.
const ContactCta = ({
  title = ["Planning work in Qatar?", "هل تخطط لمشروع في قطر؟"],
  text = [
    "Send us the details and we will get back to you with next steps and a time for a site visit.",
    "أرسل لنا التفاصيل وسنعود إليك بالخطوات التالية وموعد لزيارة الموقع.",
  ],
}) => (
  <section className="bg-maroon text-white">
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-10 md:py-20 grid lg:grid-cols-12 gap-6 md:gap-8 items-center">
      <div className="lg:col-span-6">
        <h2 className="text-2xl sm:text-4xl font-bold tracking-tight">{t(title)}</h2>
        <p className="mt-3 md:mt-4 text-base md:text-lg text-white/85 max-w-xl">{t(text)}</p>
      </div>
      <div className="lg:col-span-6 grid grid-cols-2 sm:flex sm:flex-row sm:flex-wrap gap-3 lg:justify-end">
        <a
          href={`https://wa.me/${site.whatsapp}`}
          target="_blank"
          rel="noopener noreferrer"
          className={`col-span-2 inline-flex items-center justify-center gap-2.5 bg-white text-maroon px-6 py-3.5 rounded-md font-semibold whitespace-nowrap hover:bg-limestone transition-colors ${focusRing}`}
        >
          <FaWhatsapp size={20} className="text-[#1DA851]" /> {t(["WhatsApp us", "راسلنا عبر واتساب"])}
        </a>
        <a href={`tel:${site.phone}`} className={outline}>
          <FaPhoneAlt size={15} /> <span className="sm:hidden">{t(["Call", "اتصل"])}</span><span className="hidden sm:inline"><Phone /></span>
        </a>
        <a href={`mailto:${site.email}`} className={outline}>
          <FaEnvelope size={15} /> {t(["Email", "البريد"])}
        </a>
      </div>
    </div>
  </section>
);

export default ContactCta;
