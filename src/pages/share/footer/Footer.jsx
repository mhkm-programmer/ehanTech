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
  FaTruck,
} from "react-icons/fa";
import { site } from "../../../data/site";
import { navGroups, companyLinks, toolLinks, areasServed } from "../../../data/navigation";
import { documentMenu } from "../../../data/tools";
import { guides } from "../../../data/guides";
import { t } from "../../../i18n";
import Phone from "../../reusable/Phone";

const socialIcons = { facebook: FaFacebookF, instagram: FaInstagram, whatsapp: FaWhatsapp };
const socialNames = { facebook: "Facebook", instagram: "Instagram", whatsapp: "WhatsApp" };

const linkClass =
  "text-white/80 hover:text-white focus-visible:text-white focus-visible:underline transition-colors";

/** A link column: always open from md, a fold-out on phones so the footer stays short. */
const Column = ({ title, children }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-white/15 md:border-0">
      <h3>
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="w-full md:pointer-events-none flex items-center justify-between min-h-[52px] md:min-h-0 font-semibold text-white text-start">
          {title}
          <FaChevronDown size={12} className={`md:hidden transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
        </button>
      </h3>
      <ul className={`${open ? "block" : "hidden"} md:block pb-4 md:pb-0 md:mt-4 space-y-3 text-[15px]`}>{children}</ul>
    </div>
  );
};

const Footer = () => {
  const year = new Date().getFullYear();
  const list = (links) =>
    links.map((l) => (
      <li key={l.to}>
        <Link to={l.to} className={linkClass}>{t(l.label)}</Link>
      </li>
    ));
  const contact = [
    [FaPhoneAlt, ["Phone", "الهاتف"], <Phone key="phone" />, `tel:${site.phone}`],
    [FaEnvelope, ["Email", "البريد الإلكتروني"], <span key="email" className="break-all">{site.email}</span>, `mailto:${site.email}`],
    [FaMapMarkerAlt, ["Office", "المكتب"], `${t(site.address.street)}${t([", Doha, Qatar", "، الدوحة، قطر"])}`, "https://g.co/kgs/s1RK9fh"],
    [FaClock, ["Opening hours", "ساعات العمل"], <span key="hours">{t(site.hours)}<br />{t(site.friday)}<br />{t(site.whatsappHours)}</span>],
    [FaTruck, ["Delivery", "التوصيل"], t(site.delivery)],
  ];

  return (
    <footer className="bg-maroon-deep text-white mt-16 md:mt-24" aria-labelledby="footer-heading">
      <h2 id="footer-heading" className="sr-only">{t(["Site footer", "تذييل الموقع"])}</h2>

      <div className="max-w-[1400px] mx-auto px-5 sm:px-6">
        <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,2.6fr)] gap-8 lg:gap-16 py-10 md:py-16">
          {/* The company and how to reach it */}
          <div>
            <Link to="/" className="inline-flex items-center gap-3">
              <img src={site.logo} alt="" width="48" height="48" className="w-12 h-12" loading="lazy" />
              <span>
                <span className="block text-xl font-bold leading-tight">{t(site.shortName)}</span>
                <span className="block text-sm text-white/75">{t(site.tagline)}</span>
              </span>
            </Link>
            <address className="mt-6 not-italic grid sm:grid-cols-2 lg:grid-cols-1 gap-x-8 gap-y-4 text-[15px] leading-relaxed">
              {contact.map(([Icon, label, text, href]) => {
                const inside = (
                  <>
                    <Icon size={14} className="mt-1.5 shrink-0 text-pearl" aria-hidden="true" />
                    <span><span className="sr-only">{t(label)}: </span>{text}</span>
                  </>
                );
                return href ? (
                  <a key={label[0]} href={href} {...(href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })} className="flex gap-3 text-white/85 hover:text-white">{inside}</a>
                ) : (
                  <p key={label[0]} className="flex gap-3 text-white/85">{inside}</p>
                );
              })}
            </address>
            <div className="mt-6 flex gap-3">
              {[...Object.entries(site.social).filter(([key, url]) => url && socialIcons[key]), ["whatsapp", `https://wa.me/${site.whatsapp}`]].map(([key, url]) => {
                const Icon = socialIcons[key];
                return (
                  <a key={key} href={url} target="_blank" rel="noopener noreferrer" aria-label={`${site.shortName} ${socialNames[key]}`} className="w-11 h-11 rounded-md border border-white/25 flex items-center justify-center hover:bg-white hover:text-maroon-deep transition-colors">
                    <Icon size={17} aria-hidden="true" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Links */}
          <nav aria-label={t(["Footer", "روابط التذييل"])} className="border-t border-white/15 md:border-0 grid md:grid-cols-4 md:gap-x-6 md:gap-y-10 content-start">
            {navGroups.map((group) => (
              <Column key={group.label} title={t(group.label)}>{list(group.divisions)}</Column>
            ))}
            <Column title={t("Documents")}>{list([...documentMenu[0].items, documentMenu[1].items[0]])}</Column>
            <Column title={t("Tools")}>
              {list([...toolLinks.slice(1, 6), { to: "/tools", label: ["All free tools", "جميع الأدوات المجانية"] }])}
            </Column>
            <Column title={t("Company")}>{list([...companyLinks, { label: "Contact Us", to: "/contact" }])}</Column>
            <Column title={t(["Your language", "لغتك"])}>
              {guides.slice(0, 7).map((g) => <li key={g.code}><Link to={`/services-in-your-language-qatar#${g.code}`} lang={g.code} className={linkClass}>{g.name}</Link></li>)}
            </Column>
          </nav>
        </div>

        {/* Areas served: plain text helps local search */}
        <p className="py-6 border-t border-white/15 text-sm text-white/75 leading-relaxed">
          <span className="font-semibold text-white">{t(["Areas we serve:", "المناطق التي نخدمها:"])}</span>{" "}
          {areasServed.map((a) => t(a)).join(t([", ", "، "]))}{t([" and across the State of Qatar.", " وجميع أنحاء دولة قطر."])}
        </p>
        <div className="py-6 border-t border-white/15 flex flex-col md:flex-row gap-4 md:items-center md:justify-between text-sm text-white/75">
          <p>© {year} {t(site.name)}. {t(["All rights reserved.", "جميع الحقوق محفوظة."])}</p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            <li><Link to="/privacy-policy" className={linkClass}>{t(["Privacy Policy", "سياسة الخصوصية"])}</Link></li>
            <li><Link to="/terms" className={linkClass}>{t(["Terms & Conditions", "الشروط والأحكام"])}</Link></li>
            <li><a href="/sitemap.xml" className={linkClass}>{t(["Sitemap", "خريطة الموقع"])}</a></li>
          </ul>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
