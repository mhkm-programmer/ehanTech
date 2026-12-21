import { useState } from "react";
import { Link } from "react-router-dom";
import { FaChevronDown } from "react-icons/fa";
import {
  FaFacebookF,
  FaInstagram,
  FaWhatsapp,
  FaPhoneAlt,
  FaEnvelope,
  FaMapMarkerAlt,
  FaClock,
} from "react-icons/fa";
import Serration from "../../reusable/Serration";
import { site } from "../../../data/site";
import { navGroups, companyLinks, toolLinks, areasServed } from "../../../data/navigation";
import { t } from "../../../i18n";
import Phone from "../../reusable/Phone";

const socialIcons = { facebook: FaFacebookF, instagram: FaInstagram };
const socialNames = { facebook: "Facebook", instagram: "Instagram" };

const linkClass =
  "text-white/70 hover:text-white focus-visible:text-white focus-visible:underline transition-colors";

/** A link column: always open from md, a fold-out on phones so the footer stays short. */
const Column = ({ title, children }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-white/10 md:border-0">
      <h3>
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="w-full md:pointer-events-none flex items-center justify-between py-3 md:py-0 font-semibold text-white text-start">
          {title}
          <FaChevronDown size={12} className={`md:hidden transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
        </button>
      </h3>
      <ul className={`${open ? "block" : "hidden"} md:block pb-4 md:pb-0 md:mt-4 space-y-2.5 text-sm`}>{children}</ul>
    </div>
  );
};

const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="relative bg-maroon-deep text-white mt-16 md:mt-24" aria-labelledby="footer-heading">
      <h2 id="footer-heading" className="sr-only">{t(["Site footer", "تذييل الموقع"])}</h2>
      {/* Serrated top edge, as on the national flag */}
      <Serration side="top" color="#4E0D22" className="absolute -top-6 left-0 w-full h-6" />

      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-12 md:pt-16 pb-24 md:pb-10">
        {/* Contact strip */}
        <div className="grid lg:grid-cols-12 gap-8 md:gap-10 pb-8 md:pb-12 border-b border-white/15">
          <div className="lg:col-span-5">
            <Link to="/" className="inline-flex items-center gap-3">
              <img
                src={site.logo}
                alt=""
                width="56"
                height="56"
                className="w-14 h-14"
                loading="lazy"
              />
              <span>
                <span className="block text-xl font-bold">{t(site.shortName)}</span>
                <span className="block text-sm text-pearl">{t(site.tagline)}</span>
              </span>
            </Link>
            <p className="hidden md:block mt-5 text-white/70 leading-relaxed max-w-md">
              {t([
                `${site.name} delivers construction, interiors, business services and retail across the State of Qatar from our base in Souq Al Haraz, Najma, Doha.`,
                "تقدم إيهان تيك خدمات البناء والديكور وخدمات الأعمال والمتاجر في جميع أنحاء دولة قطر من مقرها في سوق الحراج بمنطقة نجمة في الدوحة.",
              ])}
            </p>
            <div className="mt-5 md:mt-6 flex gap-3">
              {Object.entries(site.social)
                .filter(([, url]) => url)
                .map(([key, url]) => {
                  const Icon = socialIcons[key];
                  return Icon ? (
                    <a
                      key={key}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${site.shortName} on ${socialNames[key]}`}
                      className="w-10 h-10 rounded-full border border-white/25 flex items-center justify-center hover:bg-white hover:text-maroon transition-colors"
                    >
                      <Icon size={15} />
                    </a>
                  ) : null;
                })}
              <a
                href={`https://wa.me/${site.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${site.shortName} on WhatsApp`}
                className="w-10 h-10 rounded-full border border-white/25 flex items-center justify-center hover:bg-white hover:text-maroon transition-colors"
              >
                <FaWhatsapp size={16} />
              </a>
            </div>
          </div>

          <address className="lg:col-span-7 not-italic grid grid-cols-2 gap-x-4 sm:gap-x-8 gap-y-4 sm:gap-y-5 text-sm sm:text-base text-white/80">
            <a href={`tel:${site.phone}`} className="flex gap-3 hover:text-white">
              <FaPhoneAlt className="text-pearl mt-1 shrink-0" />
              <span>
                <span className="block text-sm text-white/55">{t(["Call", "اتصل"])}</span>
                <Phone />
              </span>
            </a>
            <a href={`mailto:${site.email}`} className="flex gap-3 hover:text-white">
              <FaEnvelope className="text-pearl mt-1 shrink-0" />
              <span>
                <span className="block text-sm text-white/55">{t(["Email", "البريد الإلكتروني"])}</span>
                <span className="break-all">{site.email}</span>
              </span>
            </a>
            <a
              href="https://g.co/kgs/s1RK9fh"
              target="_blank"
              rel="noopener noreferrer"
              className="flex gap-3 hover:text-white"
            >
              <FaMapMarkerAlt className="text-pearl mt-1 shrink-0" />
              <span>
                <span className="block text-sm text-white/55">{t(["Office", "المكتب"])}</span>
                <span className="sm:hidden">{t(["Shop 304, Souq Al Haraz, Najma, Doha", "محل 304، سوق الحراج، نجمة، الدوحة"])}</span>
                <span className="hidden sm:inline">{t(site.address.street)}{t([", Doha, Qatar", "، الدوحة، قطر"])}</span>
              </span>
            </a>
            <div className="flex gap-3">
              <FaClock className="text-pearl mt-1 shrink-0" />
              <span>
                <span className="block text-sm text-white/55">{t(["Opening hours", "ساعات العمل"])}</span>
                {t(site.hours)}
              </span>
            </div>
          </address>
        </div>

        {/* Link columns */}
        <nav aria-label="Footer" className="grid md:grid-cols-3 lg:grid-cols-5 md:gap-x-8 md:gap-y-10 py-4 md:py-12">
          {navGroups.map((group) => (
            <Column key={group.label} title={t(group.label)}>
                {group.divisions.map((d) => (
                  <li key={d.to}>
                    <Link to={d.to} className={linkClass}>
                      {t(d.label)}
                    </Link>
                  </li>
                ))}
            </Column>
          ))}
          <Column title={t("Tools")}>
              {toolLinks.slice(1, 7).map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className={linkClass}>{t(l.label)}</Link>
                </li>
              ))}
              <li>
                <Link to="/tools" className={`${linkClass} font-semibold`}>{t(["All free tools", "جميع الأدوات المجانية"])}</Link>
              </li>
          </Column>
          <Column title={t("Company")}>
              {companyLinks.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className={linkClass}>
                    {t(l.label)}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/contact" className={linkClass}>
                  {t("Contact Us")}
                </Link>
              </li>
          </Column>
        </nav>

        {/* Areas served: plain text helps local search */}
        <div className="pt-6 md:pt-0 pb-8 md:pb-10 border-b border-white/15">
          <h3 className="font-semibold text-white">{t(["Areas we serve", "المناطق التي نخدمها"])}</h3>
          <p className="mt-3 text-sm text-white/65 leading-relaxed line-clamp-2 md:line-clamp-none">
            {areasServed.map((a) => t(a)).join(t([", ", "، "]))}
            {t([" and across the State of Qatar.", " وجميع أنحاء دولة قطر."])}
          </p>
        </div>

        <div className="pt-8 flex flex-col md:flex-row gap-4 md:items-center md:justify-between text-sm text-white/55">
          <p>
            © {year} {t(site.name)}. {t(["All rights reserved.", "جميع الحقوق محفوظة."])}
          </p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            <li>
              <Link to="/privacy-policy" className={linkClass}>{t(["Privacy Policy", "سياسة الخصوصية"])}</Link>
            </li>
            <li>
              <Link to="/terms" className={linkClass}>{t(["Terms & Conditions", "الشروط والأحكام"])}</Link>
            </li>
            <li>
              <a href="/sitemap.xml" className={linkClass}>{t(["Sitemap", "خريطة الموقع"])}</a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
