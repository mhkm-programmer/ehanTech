import { FaBuilding, FaHardHat, FaShieldAlt, FaTools, FaBolt, FaLightbulb, FaWhatsapp, FaCheckCircle, FaHome, FaPlug, FaVideo } from "react-icons/fa";
import { NavLink } from "react-router-dom";
import WorkPhotos from "../../reusable/WorkPhotos";
import PageTitle from "../../reusable/PageTitle";
import HeroSliderMultiPage from "../../reusable/HeroSliderMultiPage";

const Electrical_Services = () => {
  return (
    <div className="font-sans text-gray-800 bg-white">
      <PageTitle title="Electrical Services | Ehan Tech Construction & Trading Services Qatar" />

      {/* Hero */}
      <HeroSliderMultiPage
        slides={[
          {
            tag: "Ehan Tech — Electrical Services Experts",
            title: "Professional<br/><span class='text-[#fbe29f]'>Electrical Services</span> Qatar",
            subtitle: "Expert wiring, installation, switchboards, lighting, CCTV, home automation & emergency electrical repairs for homes and businesses across Qatar.",
            bg: "bg-gradient-to-br from-maroon to-maroon-deep",
            buttonText: "Get Free Quote",
            buttonLink: "https://wa.me/97450755702",
            secondButtonText: "Our Services",
            secondButtonLink: "#services",
          },
          {
            tag: "Experienced electricians • Safe installation",
            title: "Powering Qatar<br/><span class='text-[#fbe29f]'>With Precision</span>",
            subtitle: "From residential rewiring to commercial power distribution — Schneider, Legrand & premium components installed by experienced electricians.",
            bg: "bg-gradient-to-br from-[#0b0c10] to-[#1a1c23]",
            buttonText: "Book Inspection",
            buttonLink: "https://wa.me/97450755702",
            secondButtonText: "Contact Us",
            secondButtonLink: "/contact",
          },
          {
            tag: "Free site visit • Written quotation",
            title: "Smart Electrical<br/><span class='text-[#fbe29f]'>Solutions</span> Qatar",
            subtitle: "CCTV, access control, home automation, generator connection, UPS, data cabling & 24/7 emergency electrical repair — complete electrical solutions.",
            bg: "bg-gradient-to-br from-maroon-dark to-maroon",
            buttonText: "Get Free Quote",
            buttonLink: "https://wa.me/97450755702",
            secondButtonText: "About Us",
            secondButtonLink: "/about-us",
          },
        ]}
      />

      {/* Intro */}
      <section className="max-w-7xl mx-auto px-5 sm:px-6 py-12 md:py-20 text-center">
        <span className="text-maroon text-xs font-bold uppercase tracking-[0.25em]">Ehan Tech</span>
        <h2 className="text-2xl md:text-5xl font-black text-gray-900 mt-3 md:mt-4 mb-4 md:mb-6 leading-tight">
          Professional Electrical Services <span className="text-maroon">in Qatar</span>
        </h2>
        <p className="text-gray-500 text-base md:text-lg max-w-4xl mx-auto leading-relaxed">
          Ehan Tech Construction and Trading Services provides complete electrical solutions in Qatar. We specialize in wiring, installation, maintenance, switchboards, lighting, and emergency electrical services for residential and commercial properties.
        </p>
      </section>

      {/* Features */}
      <section id="services" className="bg-cream py-12 md:py-16 px-5 sm:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 text-center">
          {[
            { icon: <FaBolt size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Electrical Installation", desc: "Complete wiring & installation for new builds and renovations." },
            { icon: <FaLightbulb size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Lighting Solutions", desc: "Indoor & outdoor lighting design, installation & automation." },
            { icon: <FaPlug size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Switchboard Installation", desc: "DB board installation, upgrades & circuit breaker setup." },
            { icon: <FaTools size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Electrical Maintenance", desc: "Scheduled inspections, testing & preventive maintenance." },
            { icon: <FaHome size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Home Automation", desc: "Smart home systems, lighting control & automation." },
            { icon: <FaBuilding size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Commercial Electrical", desc: "Electrical systems for offices, shops, hotels & malls." },
            { icon: <FaVideo size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "CCTV & Security", desc: "CCTV installation, security systems & access control." },
            { icon: <FaShieldAlt size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Safety Inspections", desc: "Electrical safety audits & compliance testing." },
            { icon: <FaHardHat size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Emergency Repairs", desc: "24/7 emergency electrical repair services." },
          ].slice(0, 6).map(({ icon, title, desc }, i) => (
            <div key={i} className="bg-white p-3 sm:p-8 rounded-2xl shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border border-gray-100">
              {icon}
              <h3 className="text-sm sm:text-lg font-bold text-gray-900 sm:mb-2">{title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Services */}
      <section className="py-14 md:py-20 px-5 sm:px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-6 md:mb-12">
            <span className="text-maroon text-xs font-bold uppercase tracking-[0.25em]">Our Services</span>
            <h2 className="text-2xl md:text-4xl font-black text-gray-900 mt-4">Electrical Services</h2>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {[
              "Electrical Installation", "Wiring & Rewiring", "Switchboard Installation",
              "Lighting Design", "Lighting Installation", "Smart Home Systems",
              "Home Automation", "CCTV Installation", "Security Systems",
              "Access Control", "Electrical Maintenance", "Safety Inspections",
              "Power Distribution", "Generator Connection", "UPS Installation",
              "Emergency Lighting", "Data Cabling", "Electrical Repairs",
            ].slice(0, 8).map((service, i) => (
              <div key={i} className="bg-cream p-3 sm:p-5 rounded-xl hover:shadow-md hover:-translate-y-0.5 transition-all border border-gray-100 flex items-center gap-3">
                <FaCheckCircle className="text-maroon shrink-0" size={18} />
                <span className="font-semibold text-gray-800 text-sm">{service}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <WorkPhotos className="bg-white" />

      {/* Why Choose */}
      <section className="bg-cream py-14 md:py-20 px-5 sm:px-6">
        <div className="max-w-6xl mx-auto text-center">
          <span className="text-maroon text-xs font-bold uppercase tracking-[0.25em]">Why Ehan Tech</span>
          <h2 className="text-2xl md:text-4xl font-black text-gray-900 mt-4 mb-6">Why Choose Ehan Tech?</h2>
          <p className="text-gray-500 max-w-3xl mx-auto mb-6 md:mb-10 hidden sm:block">We deliver electrical excellence with experienced electricians, quality components, and guaranteed safety.</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6">
            {[
              { title: "Written Quotation", desc: "Clear scope, materials and price" },
              { title: "Free Inspection", desc: "No-cost assessment & quote" },
              { title: "Experienced Electricians", desc: "Skilled and experienced team" },
              { title: "Quality Components", desc: "Schneider, Legrand & global brands" },
              { title: "Safety First", desc: "Strict adherence to safety codes" },
              { title: "Competitive Pricing", desc: "Transparent rates, no hidden costs" },
              { title: "Emergency Service", desc: "24/7 emergency electrical" },
              { title: "Fully Insured", desc: "Complete insurance coverage" },
            ].slice(0, 4).map((item, i) => (
              <div key={i} className="bg-white p-4 sm:p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow border border-gray-100">
                <FaHardHat className="text-maroon text-2xl mx-auto mb-3" />
                <h3 className="font-bold text-gray-900 mb-1">{item.title}</h3>
                <p className="hidden sm:block text-gray-500 text-xs">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-br from-maroon to-maroon-dark py-10 md:py-20 px-5 sm:px-6 text-center">
        <h2 className="text-2xl md:text-4xl font-black text-white mb-4">Need Electrical Services in Qatar?</h2>
        <p className="text-[#fbe29f] text-base md:text-lg mb-6 md:mb-8 max-w-xl mx-auto">Contact Ehan Tech for a free inspection and competitive quote.</p>
        <div className="flex gap-4 justify-center flex-wrap">
          <a href="https://wa.me/97450755702" target="_blank" rel="noopener noreferrer" className="bg-white text-maroon px-5 py-3 sm:px-8 sm:py-4 rounded-xl font-bold uppercase text-sm tracking-wider hover:bg-[#fbe29f] hover:-translate-y-0.5 transition-all shadow-xl flex items-center gap-2">
            <FaWhatsapp size={20} className="text-[#25D366]" /> Get a Free Quote
          </a>
          <NavLink to="/contact" className="border-2 border-white text-white px-5 py-3 sm:px-8 sm:py-4 rounded-xl font-bold uppercase text-sm tracking-wider hover:bg-white hover:text-maroon hover:-translate-y-0.5 transition-all">
            Contact Us
          </NavLink>
        </div>
        <p className="mt-6 text-gray-200 text-sm">Serving all of Doha and Qatar • Free site visit • Written quotation</p>
      </section>
    </div>
  );
};

export default Electrical_Services;
