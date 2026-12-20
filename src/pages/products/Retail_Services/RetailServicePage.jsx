import { FaWhatsapp, FaCheckCircle, FaCertificate, FaArrowRight } from "react-icons/fa";
import { NavLink } from "react-router-dom";
import WorkPhotos from "../../reusable/WorkPhotos";
import PageTitle from "../../reusable/PageTitle";
import ParallaxSection from "../../reusable/Parallax";
import ErrorPage from "../../errorPage/ErrorPage";
import { retailPages } from "./retailServicesData";

const WHATSAPP = "97450755702";

const whyChoose = [
  "Quality Products",
  "Fair Prices",
  "Friendly Staff",
  "Fast Service",
];

/**
 * Shared page for the retail & business-service sections
 * (mobile & computer, typing & printing, lifestyle accessories) and for the
 * stairs and lighting pages.
 * Content comes from retailServicesData.jsx, keyed by `slug`.
 */
const RetailServicePage = ({ slug }) => {
  const page = retailPages[slug];
  if (!page) return <ErrorPage />;

  const children = (page.children || []).map((s) => ({ slug: s, ...retailPages[s] }));
  const whatsappLink = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(
    `Hello Ehan Tech, I'm interested in ${page.title}.`
  )}`;

  return (
    <div className="font-sans text-gray-800 bg-white">
      <PageTitle title={page.title} description={page.intro} />

      {/* Brand gradient shows behind the banner when no photo is set */}
      <div className="bg-gradient-to-br from-[#8A1538] via-[#5a0e24] to-[#1a0a10]">
        <ParallaxSection imagePath={page.image} title={`${page.title} Qatar`} subTitle={page.tagline} />
      </div>

      <section className="max-w-7xl mx-auto px-6 py-20 text-center">
        <span className="text-[#8A1538] text-xs font-bold uppercase tracking-[0.25em]">Ehan Tech</span>
        <h2 className="text-3xl md:text-5xl font-black text-gray-900 mt-4 mb-6 leading-tight">
          {page.heading} <span className="text-[#8A1538]">in Qatar</span>
        </h2>
        <p className="text-gray-500 text-lg max-w-4xl mx-auto leading-relaxed">{page.intro}</p>
      </section>

      {/* Division page: cards linking to each service */}
      {children.length > 0 && (
        <section className="bg-[#f9f5f0] py-16 px-6">
          <div className={`max-w-6xl mx-auto grid gap-6 md:grid-cols-2 ${children.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4"}`}>
            {children.map((child) => (
              <NavLink
                key={child.slug}
                to={`/${child.slug}`}
                onClick={() => window.scrollTo(0, 0)}
                className="group bg-white p-8 rounded-2xl shadow-md hover:shadow-xl transition flex flex-col"
              >
                <div className="text-[#8A1538] text-4xl mb-4">{child.features?.[0]?.icon}</div>
                <h3 className="text-xl font-semibold mb-2 text-gray-900">{child.title}</h3>
                <p className="text-gray-500 text-sm flex-1">{child.tagline}</p>
                <span className="mt-6 inline-flex items-center gap-2 text-[#8A1538] font-bold text-sm uppercase tracking-wider group-hover:gap-3 transition-all">
                  Explore <FaArrowRight size={12} />
                </span>
              </NavLink>
            ))}
          </div>
        </section>
      )}

      {/* Service page: highlights and full list */}
      {page.features && (
        <section className="bg-[#f9f5f0] py-16 px-6">
          <div className="max-w-6xl mx-auto grid md:grid-cols-2 lg:grid-cols-3 gap-6 text-center">
            {page.features.map(({ icon, title, desc }) => (
              <div key={title} className="bg-white p-8 rounded-2xl shadow-md hover:shadow-xl transition">
                <div className="flex justify-center mb-4 text-4xl text-[#8A1538]">{icon}</div>
                <h3 className="text-xl font-semibold mb-2 text-gray-900">{title}</h3>
                <p className="text-gray-500 text-sm">{desc}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {page.services && (
        <section className="py-20 px-6 bg-white">
          <div className="max-w-7xl mx-auto">
            <h2 className="text-3xl font-bold text-center mb-10 text-gray-900">What We Offer</h2>
            <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-6">
              {page.services.map((service) => (
                <div key={service} className="bg-[#f9f5f0] p-6 rounded-xl shadow hover:shadow-lg transition">
                  <FaCertificate className="text-[#8A1538] mb-3" size={24} />
                  <h3 className="font-semibold text-lg text-gray-900">{service}</h3>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {page.photos && <WorkPhotos className="bg-white" />}

      <section className="bg-[#f9f5f0] py-20 px-6">
        <div className="max-w-6xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-10 text-gray-900">Why Choose Ehan Tech?</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {(page.why || whyChoose).map((item) => (
              <div key={item} className="bg-white p-6 rounded-xl shadow">
                <FaCheckCircle className="text-[#8A1538] mx-auto mb-3" size={28} />
                <h3 className="font-semibold text-gray-900">{item}</h3>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-gradient-to-r from-[#8A1538] to-[#5a0e24] text-white text-center px-6">
        <h2 className="text-3xl md:text-4xl font-bold mb-4">Looking for {page.title}?</h2>
        <p className="text-lg mb-6 max-w-xl mx-auto text-gray-200">
          Message us on WhatsApp for prices and availability, or visit our contact page.
        </p>
        <div className="flex justify-center gap-4 flex-wrap">
          <a
            href={whatsappLink}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 bg-white text-[#8A1538] font-bold px-8 py-4 rounded-xl uppercase text-sm tracking-wider hover:bg-gray-100 transition-all shadow-xl"
          >
            <FaWhatsapp size={20} className="text-[#25D366]" /> Chat on WhatsApp
          </a>
          <NavLink
            to="/contact"
            onClick={() => window.scrollTo(0, 0)}
            className="border-2 border-white text-white px-8 py-4 rounded-xl font-bold uppercase tracking-wider hover:bg-white hover:text-[#8A1538] transition-all"
          >
            Contact Us
          </NavLink>
        </div>
      </section>
    </div>
  );
};

export default RetailServicePage;
