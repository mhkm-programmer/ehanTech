import { FaHardHat, FaBuilding, FaTools, FaRulerCombined, FaCertificate, FaUsers, FaTruck, FaWarehouse, FaWhatsapp, FaCheckCircle, FaUserCog, FaClipboardList } from "react-icons/fa";
import { NavLink } from "react-router-dom";
import WorkPhotos from "../../reusable/WorkPhotos";
import PageTitle from "../../reusable/PageTitle";
import ParallaxSection from "../../reusable/Parallax";

const General_Labor_Supply = () => {
  return (
    <div className="font-sans text-gray-800 bg-white">
      <PageTitle title="General Labor Supply | Ehan Tech Qatar" />

      <ParallaxSection
        title="General Labor Supply Qatar"
        subTitle="Reliable Workforce. Quick Deployment. Delivered Across Qatar."
      />

      <section className="max-w-7xl mx-auto px-5 sm:px-6 py-12 md:py-20 text-center">
        <span className="text-maroon text-xs font-bold uppercase tracking-[0.25em]">Ehan Tech</span>
        <h2 className="text-2xl md:text-5xl font-black text-gray-900 mt-3 md:mt-4 mb-4 md:mb-6 leading-tight">
          Reliable General Labor Supply <span className="text-maroon">in Qatar</span>
        </h2>
        <p className="text-gray-500 text-base md:text-lg max-w-4xl mx-auto leading-relaxed">
          Ehan Tech provides general labor supply services in Qatar. We specialize in providing reliable general laborers for construction sites, warehouses, events, facilities management, and industrial projects across Qatar.
        </p>
      </section>

      <section className="bg-cream py-12 md:py-16 px-5 sm:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 text-center">
          {[
            { icon: <FaHardHat size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Construction Laborers", desc: "General laborers for construction sites." },
            { icon: <FaWarehouse size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Warehouse Workers", desc: "Labor for loading, unloading & stocking." },
            { icon: <FaTruck size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Loading & Unloading", desc: "Crew for logistics & material handling." },
            { icon: <FaBuilding size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Facility Maintenance", desc: "Laborers for cleaning & upkeep." },
            { icon: <FaUsers size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Event Laborers", desc: "Setup, breakdown & stewards for events." },
            { icon: <FaClipboardList size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Daily Labor Supply", desc: "On-demand daily laborers." },
            { icon: <FaTools size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Project Laborers", desc: "Teams for short & long-term projects." },
            { icon: <FaUserCog size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Semi-Skilled Labor", desc: "Helpers for trades & skilled workers." },
            { icon: <FaRulerCombined size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Bulk Labor Supply", desc: "Large teams for shutdowns & campaigns." },
          ].slice(0, 6).map(({ icon, title, desc }, i) => (
            <div key={i} className="bg-white dark:bg-gray-900 p-8 rounded-2xl shadow-md hover:shadow-xl transition">
              {icon}
              <h3 className="text-sm sm:text-xl font-semibold sm:mb-2 text-gray-900">{title}</h3>
              <p className="hidden sm:block text-gray-500 text-sm">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="py-14 md:py-20 px-5 sm:px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-10 text-gray-900">
            Our General Labor Services
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6">
            {[
              "Construction Laborers",
              "Warehouse Helpers",
              "Loading Crew",
              "Unloading Crew",
              "Facility Cleaners",
              "Event Setup Staff",
              "Stewards",
              "Gardening Laborers",
              "Painting Helpers",
              "Mason Helpers",
              "Carpenter Helpers",
              "Electrician Helpers",
              "Plumber Helpers",
              "HVAC Helpers",
              "Demolition Crew",
              "Scaffolding Laborers",
              "Road Work Laborers",
              "General Helpers",
            ].slice(0, 8).map((service, index) => (
              <div key={index} className="bg-cream p-6 rounded-xl shadow hover:shadow-lg transition">
                <FaCertificate className="text-maroon mb-3" size={28} />
                <h3 className="font-semibold text-lg text-gray-900">{service}</h3>
                <p className="text-sm text-gray-500 mt-2">
                  Professional labor supply in Qatar.
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <WorkPhotos className="bg-white" />

      <section className="bg-cream py-14 md:py-20 px-5 sm:px-6">
        <div className="max-w-6xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-6 text-gray-900">
            Why Choose Ehan Tech?
          </h2>
          <p className="max-w-3xl mx-auto text-gray-500 mb-10">
            We provide reliable general laborers with quick deployment and professional management.
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-8">
            {[
              "Quick Deployment",
              "Trained Laborers",
              "Flexible Hours",
              "24/7 Availability",
              "Safety Compliant",
              "MME Approved",
              "Bulk Supply",
              "Satisfaction Guaranteed",
            ].slice(0, 4).map((item, index) => (
              <div key={index} className="bg-white p-4 sm:p-6 rounded-xl shadow">
                <FaCheckCircle className="text-maroon mx-auto mb-3" size={28} />
                <h3 className="font-semibold text-gray-900">{item}</h3>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-gradient-to-r from-maroon to-maroon-dark text-white text-center px-6">
        <h2 className="text-2xl md:text-4xl font-bold mb-4">
          Need General Laborers for Your Project in Qatar?
        </h2>
        <p className="text-lg mb-6 max-w-xl mx-auto text-gray-200">
          Contact Ehan Tech for reliable general labor supply across all of Qatar.
        </p>
        <div className="flex justify-center gap-4 flex-wrap">
          <a
            href="https://wa.me/97450755702"
            className="inline-flex items-center gap-2 bg-white text-maroon font-bold px-5 py-3 sm:px-8 sm:py-4 rounded-xl uppercase text-sm tracking-wider hover:bg-gray-100 transition-all shadow-xl"
          >
            <FaWhatsapp size={20} className="text-[#25D366]" /> Request Labor
          </a>
          <NavLink
            to="/contact"
            className="border-2 border-white text-white px-5 py-3 sm:px-8 sm:py-4 rounded-xl font-bold uppercase tracking-wider hover:bg-white hover:text-maroon transition-all"
          >
            Contact Us
          </NavLink>
        </div>
        <p className="mt-6 text-gray-200 text-sm">Serving all of Qatar • MME Licensed • ISO Certified</p>
      </section>
    </div>
  );
};

export default General_Labor_Supply;
