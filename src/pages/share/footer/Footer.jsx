import { Link } from "react-router-dom";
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
import { navGroups, companyLinks, areasServed } from "../../../data/navigation";

const socialIcons = { facebook: FaFacebookF, instagram: FaInstagram };
const socialNames = { facebook: "Facebook", instagram: "Instagram" };

const linkClass =
  "text-white/70 hover:text-white focus-visible:text-white focus-visible:underline transition-colors";

const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="relative bg-maroon-deep text-white mt-24" aria-labelledby="footer-heading">
      <h2 id="footer-heading" className="sr-only">Site footer</h2>
      {/* Serrated top edge, as on the national flag */}
      <Serration side="top" color="#4E0D22" className="absolute -top-6 left-0 w-full h-6" />

      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-16 pb-10">
        {/* Contact strip */}
        <div className="grid lg:grid-cols-12 gap-10 pb-12 border-b border-white/15">
          <div className="lg:col-span-5">
            <Link to="/" className="inline-flex items-center gap-3">
              <img
                src={site.logo}
                alt=""
                className="w-12 h-12 rounded-md object-cover bg-white"
                loading="lazy"
              />
              <span>
                <span className="block text-xl font-bold">{site.shortName}</span>
                <span className="block text-sm text-pearl">{site.tagline}, Qatar</span>
              </span>
            </Link>
            <p className="mt-5 text-white/70 leading-relaxed max-w-md">
              {site.name} delivers construction, interiors, business services and retail
              across the State of Qatar from our base in Al Mansoura, Doha.
            </p>
            <div className="mt-6 flex gap-3">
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

          <address className="lg:col-span-7 not-italic grid sm:grid-cols-2 gap-x-8 gap-y-5 text-white/80">
            <a href={`tel:${site.phone}`} className="flex gap-3 hover:text-white">
              <FaPhoneAlt className="text-pearl mt-1 shrink-0" />
              <span>
                <span className="block text-sm text-white/55">Call</span>
                {site.phoneDisplay}
              </span>
            </a>
            <a href={`mailto:${site.email}`} className="flex gap-3 hover:text-white">
              <FaEnvelope className="text-pearl mt-1 shrink-0" />
              <span>
                <span className="block text-sm text-white/55">Email</span>
                {site.email}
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
                <span className="block text-sm text-white/55">Office</span>
                {site.address.street}, {site.address.city}, Qatar
              </span>
            </a>
            <div className="flex gap-3">
              <FaClock className="text-pearl mt-1 shrink-0" />
              <span>
                <span className="block text-sm text-white/55">Opening hours</span>
                {site.hours}
              </span>
            </div>
          </address>
        </div>

        {/* Link columns */}
        <nav aria-label="Footer" className="grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-10 py-12">
          {navGroups.map((group) => (
            <div key={group.label}>
              <h3 className="font-semibold text-white">{group.label}</h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                {group.divisions.map((d) => (
                  <li key={d.to}>
                    <Link to={d.to} className={linkClass}>
                      {d.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div>
            <h3 className="font-semibold text-white">Company</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {companyLinks.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className={linkClass}>
                    {l.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/contact" className={linkClass}>
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>
        </nav>

        {/* Areas served: plain text helps local search */}
        <div className="pb-10 border-b border-white/15">
          <h3 className="font-semibold text-white">Areas we serve</h3>
          <p className="mt-3 text-sm text-white/65 leading-relaxed">{areasServed.join(", ")} and across the State of Qatar.</p>
        </div>

        <div className="pt-8 flex flex-col md:flex-row gap-4 md:items-center md:justify-between text-sm text-white/55">
          <p>
            © {year} {site.name}. All rights reserved.
          </p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            <li>
              <Link to="/privacy-policy" className={linkClass}>Privacy Policy</Link>
            </li>
            <li>
              <Link to="/terms" className={linkClass}>Terms &amp; Conditions</Link>
            </li>
            <li>
              <a href="/sitemap.xml" className={linkClass}>Sitemap</a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
