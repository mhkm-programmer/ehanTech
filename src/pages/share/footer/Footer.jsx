import { useState } from "react";
import { Link } from "react-router-dom";
import { FaChevronDown, FaClock, FaEnvelope, FaFacebookF, FaGoogle, FaInstagram, FaMapMarkerAlt, FaPhoneAlt, FaWhatsapp } from "react-icons/fa";
import { site } from "../../../data/site";
import { mainServices } from "../../../data/navigation";
import { policies } from "../../../data/policies";
import { quickHelp } from "../../../data/tools";
import { t } from "../../../i18n";
import AccessMenu from "../AccessMenu";
import Phone from "../../reusable/Phone";

const linkClass = "text-white/80 hover:text-white focus-visible:text-white focus-visible:underline transition-colors";
const map = "https://g.co/kgs/s1RK9fh";
const social = [["Facebook", FaFacebookF, site.social.facebook], ["Instagram", FaInstagram, site.social.instagram], ["Google", FaGoogle, map]];
const company = [["/about-us", ["About us", "من نحن"]], ["/service", ["All services", "كل الخدمات"]], ["/gallery", ["Our work", "أعمالنا"]], ["/blog", ["Guides", "أدلة"]], ["/faq", ["Questions", "الأسئلة الشائعة"]], ["/contact", ["Contact", "اتصل بنا"]]].map(([to, label]) => ({ to, label }));

/** A column of links: always open from md, a fold-out on phones so the footer stays short. */
const Column = ({ title, links }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-white/15 md:border-0">
      <h3>
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="w-full md:pointer-events-none flex items-center justify-between min-h-[52px] md:min-h-0 text-base font-bold text-white text-start">
          {title}
          <FaChevronDown size={12} className={`md:hidden transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
        </button>
      </h3>
      <ul className={`${open ? "block" : "hidden"} md:block pb-4 md:pb-0 md:mt-4 text-[15px]`}>
        {links.map((l) => <li key={l.to} className="break-inside-avoid"><Link to={l.to} className={`${linkClass} inline-block py-1.5 md:py-1`}>{t(l.label)}</Link></li>)}
      </ul>
    </div>
  );
};

const Footer = () => {
  const reach = [
    [FaWhatsapp, `https://wa.me/${site.whatsapp}`, t(["WhatsApp, 24 hours", "واتساب، 24 ساعة"])],
    [FaPhoneAlt, `tel:${site.phone}`, <Phone key="phone" />],
    [FaEnvelope, `mailto:${site.email}`, site.email],
    [FaMapMarkerAlt, map, `${t(site.address.street)}${t([", Doha, Qatar", "، الدوحة، قطر"])}`],
  ];
  return (
    <footer className="bg-maroon-deep text-white mt-16 md:mt-24" aria-labelledby="footer-heading">
      <h2 id="footer-heading" className="sr-only">{t(["Site footer", "تذييل الموقع"])}</h2>
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="py-10 md:py-14 grid md:grid-cols-12 gap-8 lg:gap-12">
          <div className="md:col-span-5 lg:col-span-4">
            <Link to="/" className="inline-flex items-center gap-3">
              <img src={site.logo} alt="" width="48" height="48" className="w-12 h-12" loading="lazy" />
              <span>
                <span className="block text-xl font-bold leading-tight">{t(site.shortName)}</span>
                <span className="block text-sm text-white/75">{t(site.tagline)}</span>
              </span>
            </Link>
            <address className="mt-5 not-italic text-[15px] leading-relaxed">
              {reach.map(([Icon, href, text]) => <a key={href} href={href} {...(href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })} className={`${linkClass} flex gap-3 py-1.5`}><Icon size={15} className="mt-1 shrink-0 text-pearl" aria-hidden="true" /> <span>{text}</span></a>)}
              <p className="flex gap-3 py-1.5 text-white/80"><FaClock size={15} className="mt-1 shrink-0 text-pearl" aria-hidden="true" /> <span>{t(site.hours)}</span></p>
            </address>
          </div>
          <nav aria-label={t(["Footer", "روابط التذييل"])} className="md:col-span-7 lg:col-span-8 border-t border-white/15 md:border-0 grid md:grid-cols-3 md:gap-x-8 content-start">
            <Column title={t(["Services", "الخدمات"])} links={mainServices.slice(0, 8)} />
            <Column title={t(site.helpName)} links={[...quickHelp.slice(0, 7).map(([to, label]) => ({ to, label })), { to: "/tools", label: ["All free tools", "كل الأدوات المجانية"] }]} />
            <Column title={t("Company")} links={company} />
          </nav>
        </div>
        <nav aria-label={t(["Policies", "السياسات"])} className="py-5 border-t border-white/15">
          <ul className="flex flex-wrap gap-x-6 gap-y-1 text-[15px]">{policies.map(([to, name]) => <li key={to}><Link to={to} className={`${linkClass} inline-block py-1.5`}>{t(name)}</Link></li>)}</ul>
        </nav>
        <div className="py-5 md:pe-44 border-t border-white/15 flex flex-wrap gap-x-6 gap-y-3 items-center text-sm text-white/85">
          <p className="me-auto">© {new Date().getFullYear()} {t(site.name)}</p>
          <Link to="/sitemap" className={linkClass}>{t(["Sitemap", "خريطة الموقع"])}</Link>
          <div className="flex gap-1">{social.map(([name, Icon, url]) => <a key={name} href={url} target="_blank" rel="noopener noreferrer" aria-label={`${site.shortName} ${name}`} className="w-11 h-11 grid place-items-center rounded-md hover:bg-white hover:text-maroon-deep transition-colors"><Icon size={17} aria-hidden="true" /></a>)}</div>
          <AccessMenu up />
        </div>
      </div>
    </footer>
  );
};

export default Footer;
