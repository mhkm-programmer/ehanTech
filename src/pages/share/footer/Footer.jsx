import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { FaChevronDown, FaClock, FaEnvelope, FaFacebookF, FaInstagram, FaMapMarkerAlt, FaPhoneAlt, FaTruck, FaWhatsapp } from "react-icons/fa";
import { site } from "../../../data/site";
import { areasServed, companyLinks, navGroups, toolLinks } from "../../../data/navigation";
import { documentMenu } from "../../../data/tools";
import { mailLink } from "../contact";
import { lang, pathIn, t } from "../../../i18n";
import AccessMenu from "../AccessMenu";
import Phone from "../../reusable/Phone";

const socialIcons = { facebook: FaFacebookF, instagram: FaInstagram };
const socialNames = { facebook: "Facebook", instagram: "Instagram" };
const linkClass = "text-white/80 hover:text-white focus-visible:text-white focus-visible:underline transition-colors";
const map = "https://g.co/kgs/s1RK9fh";

/** A column of links: always open from md, a fold-out on phones so the footer stays short. */
const Column = ({ title, links, wide }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className={`border-b border-white/15 md:border-0 ${wide ? "md:col-span-2" : ""}`}>
      <h3>
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="w-full md:pointer-events-none flex items-center justify-between min-h-[52px] md:min-h-0 text-base font-bold text-white text-start">
          {title}
          <FaChevronDown size={12} className={`md:hidden transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
        </button>
      </h3>
      <ul className={`${open ? "block" : "hidden"} md:block pb-4 md:pb-0 md:mt-4 text-[15px] ${wide ? "md:columns-2 gap-x-6" : ""}`}>
        {links.map((l) => <li key={l.to} className="break-inside-avoid"><Link to={l.to} className={`${linkClass} inline-block py-1.5 md:py-1`}>{t(l.label)}</Link></li>)}
      </ul>
    </div>
  );
};

const Footer = () => {
  const { pathname } = useLocation();
  const divisions = navGroups.filter((g) => g.label !== "Shops").flatMap((g) => g.divisions);
  const shops = navGroups.find((g) => g.label === "Shops").divisions;
  const tool = (to) => toolLinks.find((l) => l.to === to);
  const here = `${site.url}${pathIn(lang, pathname)}`;
  // The four ways to reach us, large, as that is what most people come down here for.
  const ways = [
    [FaWhatsapp, ["WhatsApp us", "راسلنا على واتساب"], t(["Open 24 hours", "متاح 24 ساعة"]), `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(`${t(["Hello Ehan Tech, I need:", "مرحباً إيهان تيك، أحتاج إلى:"])}\n\n${here}`)}`],
    [FaPhoneAlt, ["Call us", "اتصل بنا"], <Phone key="p" />, `tel:${site.phone}`],
    [FaEnvelope, ["Email us", "راسلنا بالبريد"], <span key="e" className="break-all">{site.email}</span>, mailLink(t(["Enquiry from the website", "استفسار من الموقع"]), `${t(["Hello Ehan Tech,", "مرحباً إيهان تيك،"])}\n\n\n${here}`)],
    [FaMapMarkerAlt, ["Visit us", "زرنا"], t(["Souq Al Haraz, Najma, Doha", "سوق الحراج، نجمة، الدوحة"]), map],
  ];
  const facts = [[FaMapMarkerAlt, `${t(site.address.street)}${t([", Doha, Qatar", "، الدوحة، قطر"])}`], [FaClock, `${t(site.hours)}. ${t(site.friday)}`], [FaTruck, t(site.delivery)]];
  return (
    <footer className="bg-maroon-deep text-white mt-16 md:mt-24" aria-labelledby="footer-heading">
      <h2 id="footer-heading" className="sr-only">{t(["Site footer", "تذييل الموقع"])}</h2>

      <div className="bg-maroon">
        <ul className="max-w-[1400px] mx-auto px-4 sm:px-6 grid grid-cols-2 lg:grid-cols-4">
          {ways.map(([Icon, name, detail, href], i) => (
            <li key={name[0]} className={`rises ${i % 2 ? "" : "border-e"} ${i < 2 ? "border-b lg:border-b-0" : ""} ${i === 1 ? "lg:border-e" : ""} border-white/20`}>
              <a href={href} {...(href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })} className="group h-full px-3 sm:px-6 py-5 sm:py-7 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white">
                <span className="w-12 h-12 shrink-0 grid place-items-center rounded-full bg-white text-maroon transition-transform duration-300 group-hover:scale-110"><Icon size={20} aria-hidden="true" /></span>
                <span className="min-w-0"><span className="block text-lg font-bold leading-tight">{t(name)}</span><span className="block mt-1 text-sm text-white/85">{detail}</span></span>
              </a>
            </li>
          ))}
        </ul>
      </div>

      <div className="max-w-[1400px] mx-auto px-5 sm:px-6">
        <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,3fr)] gap-8 lg:gap-14 py-10 md:py-14">
          <div>
            <Link to="/" className="inline-flex items-center gap-3">
              <img src={site.logo} alt="" width="48" height="48" className="w-12 h-12" loading="lazy" />
              <span>
                <span className="block text-xl font-bold leading-tight">{t(site.shortName)}</span>
                <span className="block text-sm text-white/75">{t(site.tagline)}</span>
              </span>
            </Link>
            <address className="mt-6 not-italic flex flex-col gap-3.5 text-[15px] leading-relaxed text-white/85">
              {facts.map(([Icon, text]) => <p key={text} className="flex gap-3"><Icon size={14} className="mt-1.5 shrink-0 text-pearl" aria-hidden="true" /> <span>{text}</span></p>)}
            </address>
            <div className="mt-6 flex gap-3">
              {Object.entries(site.social).filter(([key, url]) => url && socialIcons[key]).map(([key, url]) => {
                const Icon = socialIcons[key];
                return <a key={key} href={url} target="_blank" rel="noopener noreferrer" aria-label={`${site.shortName} ${socialNames[key]}`} className="w-11 h-11 rounded-md border border-white/25 flex items-center justify-center hover:bg-white hover:text-maroon-deep transition-colors"><Icon size={17} aria-hidden="true" /></a>;
              })}
            </div>
          </div>

          <nav aria-label={t(["Footer", "روابط التذييل"])} className="border-t border-white/15 md:border-0 grid md:grid-cols-5 md:gap-x-6 md:gap-y-10 content-start">
            <Column wide title={t(["Services", "الخدمات"])} links={divisions} />
            <Column title={t(["Design in 3D", "صمّم بأبعاد ثلاثية"])} links={[{ to: "/designs", label: ["Ready 3D designs", "تصاميم جاهزة"] }, { to: "/custom-tawla-tables-qatar", label: ["Design a tawla", "صمّم طاولتك"] }, ...["/home-design-3d-qatar", "/3d-model-maker-qatar", "/redesign-photo-qatar", "/design-your-product-qatar", "/floor-plan-drawing-qatar"].map(tool)]} />
            <Column title={t(["Shops and papers", "المحلات والمستندات"])} links={[...shops, documentMenu[0].items[0], documentMenu[0].items[1], { to: "/make/business-cards-qatar", label: ["Design a business card", "صمّم كرت عمل"] }, tool("/cheque-writer-qatar"), tool("/pdf-editor-qatar"), { to: "/tools", label: ["All free tools", "كل الأدوات المجانية"] }]} />
            <Column title={t("Company")} links={[...companyLinks.filter((l) => l.to !== "/designs"), { label: "Contact Us", to: "/contact" }]} />
          </nav>
        </div>

        {/* Every service by name, for people who know what they are looking for */}
        <details className="group border-t border-white/15">
          <summary className="min-h-[56px] flex items-center justify-between gap-4 cursor-pointer list-none font-bold">{t(["Find a service from A to Z", "ابحث عن خدمة حسب الاسم"])} <FaChevronDown size={12} aria-hidden="true" className="transition-transform group-open:rotate-180" /></summary>
          <ul className="pb-6 columns-2 md:columns-3 lg:columns-5 gap-x-6 text-sm">
            {navGroups.flatMap((g) => g.divisions.flatMap((d) => d.items)).map((l) => ({ to: l.to, name: t(l.label) })).sort((a, b) => a.name.localeCompare(b.name, lang)).map((l) => <li key={l.to} className="break-inside-avoid"><Link to={l.to} className={`${linkClass} inline-block py-1.5`}>{l.name}</Link></li>)}
          </ul>
        </details>
        <p className="py-6 border-t border-white/15 text-sm text-white/75 leading-relaxed">
          <span className="font-semibold text-white">{t(["Areas we serve:", "المناطق التي نخدمها:"])}</span>{" "}
          {areasServed.map((a) => t(a)).join(t([", ", "، "]))}{t([" and across the State of Qatar.", " وجميع أنحاء دولة قطر."])}
        </p>
        <div className="py-6 md:pe-44 border-t border-white/15 flex flex-col md:flex-row gap-4 md:items-center md:justify-between text-sm text-white/85">
          <p>© {new Date().getFullYear()} {t(site.name)}. {t(["All rights reserved.", "جميع الحقوق محفوظة."])}</p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            <li><Link to="/privacy-policy" className={linkClass}>{t(["Privacy Policy", "سياسة الخصوصية"])}</Link></li>
            <li><Link to="/terms" className={linkClass}>{t(["Terms & Conditions", "الشروط والأحكام"])}</Link></li>
            <li><Link to="/sitemap" className={linkClass}>{t(["Sitemap", "خريطة الموقع"])}</Link></li>
          </ul>
          <AccessMenu up />
        </div>
      </div>
    </footer>
  );
};

export default Footer;
