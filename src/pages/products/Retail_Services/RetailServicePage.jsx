import { lazy, Suspense } from "react";
import { FaWhatsapp, FaCheckCircle, FaArrowRight } from "react-icons/fa";
import { Link, NavLink } from "react-router-dom";
import { pageShops, shops } from "../../../data/shop";
import PageTitle from "../../reusable/PageTitle";
import ParallaxSection from "../../reusable/Parallax";
import ErrorPage from "../../errorPage/ErrorPage";
import WorkPhotos from "../../reusable/WorkPhotos";
import { getPageMedia } from "../../../data/media";
import { retailPages } from "./retailServicesData";

const ItemPicture = lazy(() => import("../../../tools/ItemPicture"));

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
  // Shop pages list what can be ordered; each opens the order form with it chosen.
  const groups = (pageShops[`/${slug}`] || []).flatMap((key) => shops[key]);
  const whatsappLink = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(
    `Hello Ehan Tech, I'm interested in ${page.title}.`
  )}`;

  return (
    <div className="font-sans text-gray-800 bg-white">
      <PageTitle title={page.title} description={page.intro} />

      {/* Brand gradient shows behind the banner when no photo is set */}
      <div className="bg-gradient-to-br from-maroon via-maroon-dark to-[#1a0a10]">
        <ParallaxSection imagePath={page.image} title={`${page.title} Qatar`} subTitle={page.tagline} />
      </div>

      <section className="max-w-7xl mx-auto px-5 sm:px-6 py-12 md:py-20 text-center">
        <span className="text-maroon text-xs font-bold uppercase tracking-[0.25em]">Ehan Tech</span>
        <h2 className="text-2xl md:text-5xl font-black text-gray-900 mt-3 md:mt-4 mb-4 md:mb-6 leading-tight">
          {page.heading} <span className="text-maroon">in Qatar</span>
        </h2>
        <p className="text-gray-500 text-base md:text-lg max-w-4xl mx-auto leading-relaxed">{page.intro}</p>
      </section>

      {/* Division page: cards linking to each service */}
      {children.length > 0 && (
        <section className="bg-cream py-12 md:py-16 px-5 sm:px-6">
          <div className={`max-w-6xl mx-auto grid gap-4 sm:gap-6 md:grid-cols-2 ${children.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4"}`}>
            {children.map((child) => (
              <NavLink
                key={child.slug}
                to={`/${child.slug}`}
                onClick={() => window.scrollTo(0, 0)}
                className="group bg-white p-3 sm:p-5 rounded-2xl shadow-md hover:shadow-xl transition flex flex-col"
              >
                <img src={getPageMedia(`/${child.slug}`).thumb} alt="" width="800" height="600" loading="lazy" decoding="async" className="mb-4 w-full aspect-[4/3] object-cover rounded-lg" />
                <h3 className="text-sm sm:text-xl font-semibold sm:mb-2 text-gray-900">{child.title}</h3>
                <p className="text-gray-500 text-sm flex-1">{child.tagline}</p>
                <span className="mt-6 inline-flex items-center gap-2 text-maroon font-bold text-sm uppercase tracking-wider group-hover:gap-3 transition-all">
                  Explore <FaArrowRight size={12} />
                </span>
              </NavLink>
            ))}
          </div>
        </section>
      )}

      {/* Service page: highlights and full list */}
      {page.features && (
        <section className="bg-cream py-12 md:py-16 px-5 sm:px-6">
          <div className="max-w-6xl mx-auto grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6 text-center">
            {page.features.slice(0, 6).map(({ icon, title, desc }) => (
              <div key={title} className="bg-white p-3 sm:p-8 rounded-2xl shadow-md hover:shadow-xl transition">
                <div className="flex justify-center mb-4 text-4xl text-maroon">{icon}</div>
                <h3 className="text-sm sm:text-xl font-semibold sm:mb-2 text-gray-900">{title}</h3>
                <p className="hidden sm:block text-gray-500 text-sm">{desc}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {groups.length > 0 && (
        <section className="py-14 md:py-20 px-5 sm:px-6 bg-white">
          <div className="max-w-7xl mx-auto">
            <h2 className="text-3xl font-bold text-gray-900">What you can order</h2>
            <p className="mt-3 text-gray-600 max-w-2xl">Tap a product to choose its options, add your photo or logo, and send the order on WhatsApp. The pictures are samples.</p>
            <div className="mt-8 space-y-8">
              {groups.map((g) => (
                <div key={g.label[0]}>
                  {groups.length > 1 && <h3 className="text-sm font-bold text-gray-500 mb-3">{g.label[0]}</h3>}
                  <ul className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
                    {g.items.map((item, n) => (
                      <li key={item.id}>
                        <Link
                          to={`?item=${item.id}#order`}
                          className="group h-full block bg-cream rounded-xl border border-transparent hover:border-maroon transition-colors"
                        >
                          <span className="block aspect-square"><Suspense fallback={null}><ItemPicture item={item} index={n} /></Suspense></span>
                          <span className="flex items-center justify-between gap-2 px-3 py-2.5 font-semibold text-gray-900 text-sm leading-snug">{item.label[0]} <FaArrowRight size={11} className="text-maroon shrink-0 transition-transform group-hover:translate-x-0.5" /></span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {page.services && !groups.length && (
        <section className="py-14 md:py-20 px-5 sm:px-6 bg-white">
          <div className="max-w-7xl mx-auto">
            <h2 className="text-3xl font-bold text-center mb-10 text-gray-900">What We Offer</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6">
              {page.services.slice(0, 8).map((service) => (
                <div key={service} className="bg-cream p-4 sm:p-6 rounded-xl shadow hover:shadow-lg transition">
                  <FaCheckCircle className="text-maroon mb-3" size={24} />
                  <h3 className="font-semibold text-lg text-gray-900">{service}</h3>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="bg-cream py-14 md:py-20 px-5 sm:px-6">
        <div className="max-w-6xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-10 text-gray-900">Why Choose Ehan Tech?</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-8">
            {(page.why || whyChoose).map((item) => (
              <div key={item} className="bg-white p-4 sm:p-6 rounded-xl shadow">
                <FaCheckCircle className="text-maroon mx-auto mb-3" size={28} />
                <h3 className="font-semibold text-gray-900">{item}</h3>
              </div>
            ))}
          </div>
        </div>
      </section>

      <WorkPhotos className="bg-white" />

      <section className="py-14 md:py-20 bg-gradient-to-r from-maroon to-maroon-dark text-white text-center px-6">
        <h2 className="text-2xl md:text-4xl font-bold mb-4">Looking for {page.title}?</h2>
        <p className="text-lg mb-6 max-w-xl mx-auto text-gray-200">
          Message us on WhatsApp for prices and availability, or visit our contact page.
        </p>
        <div className="flex justify-center gap-4 flex-wrap">
          <a
            href={whatsappLink}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 bg-white text-maroon font-bold px-5 py-3 sm:px-8 sm:py-4 rounded-xl uppercase text-sm tracking-wider hover:bg-gray-100 transition-all shadow-xl"
          >
            <FaWhatsapp size={20} className="text-[#25D366]" /> Chat on WhatsApp
          </a>
          <NavLink
            to="/contact"
            onClick={() => window.scrollTo(0, 0)}
            className="border-2 border-white text-white px-5 py-3 sm:px-8 sm:py-4 rounded-xl font-bold uppercase tracking-wider hover:bg-white hover:text-maroon transition-all"
          >
            Contact Us
          </NavLink>
        </div>
      </section>
    </div>
  );
};

export default RetailServicePage;
