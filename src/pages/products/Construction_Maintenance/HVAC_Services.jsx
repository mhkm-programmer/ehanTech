import { FaBuilding, FaHardHat, FaShieldAlt, FaTools, FaWrench, FaWhatsapp, FaCheckCircle, FaHome, FaSnowflake, FaWind, FaThermometerHalf } from "react-icons/fa";
import { NavLink } from "react-router-dom";
import WorkPhotos from "../../reusable/WorkPhotos";
import PageTitle from "../../reusable/PageTitle";
import HeroSliderMultiPage from "../../reusable/HeroSliderMultiPage";

const HVAC_Services = () => {
  return (
    <div className="font-sans text-gray-800 bg-white">
      <PageTitle title="HVAC Services | Ehan Tech Construction & Trading Services Qatar" />

      {/* Hero */}
      <HeroSliderMultiPage
        slides={[
          {
            tag: "Ehan Tech — HVAC Solutions Specialists",
            title: "Complete<br/><span class='text-[#fbe29f]'>HVAC Solutions</span> Qatar",
            subtitle: "Expert AC installation, ventilation systems, heating solutions, ductwork, energy audits & maintenance for residential, commercial & industrial properties across Qatar.",
            bg: "bg-gradient-to-br from-maroon to-maroon-deep",
            buttonText: "Get Free Quote",
            buttonLink: "https://wa.me/97450755702",
            secondButtonText: "Our Services",
            secondButtonLink: "#services",
          },
          {
            tag: "Energy Efficient • Premium Brands",
            title: "Engineered<br/><span class='text-[#fbe29f]'>Climate Control</span>",
            subtitle: "Daikin, LG, Carrier, Trane — split, ducted, cassette & VRV/VRF systems designed, installed and maintained by experienced HVAC engineers.",
            bg: "bg-gradient-to-br from-[#0b0c10] to-[#1a1c23]",
            buttonText: "Book Consultation",
            buttonLink: "https://wa.me/97450755702",
            secondButtonText: "Contact Us",
            secondButtonLink: "/contact",
          },
          {
            tag: "Free site visit • Written quotation",
            title: "Your Comfort<br/><span class='text-[#fbe29f]'>Is Our Mission</span>",
            subtitle: "HVAC design, installation, maintenance, repair, ductwork fabrication, air quality testing & 24/7 emergency service — complete climate solutions for Qatar.",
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
          Professional HVAC Services <span className="text-maroon">in Qatar</span>
        </h2>
        <p className="text-gray-500 text-base md:text-lg max-w-4xl mx-auto leading-relaxed">
          Ehan Tech Construction and Trading Services provides complete HVAC solutions in Qatar. We specialize in heating, ventilation, and air conditioning systems for residential, commercial, and industrial properties.
        </p>
      </section>

      {/* Features */}
      <section id="services" className="bg-cream py-12 md:py-16 px-5 sm:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 text-center">
          {[
            { icon: <FaSnowflake size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "AC System Installation", desc: "Split, ducted, cassette & VRV/VRF system installation." },
            { icon: <FaWind size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Ventilation Systems", desc: "Fresh air ventilation, exhaust fans & air handling units." },
            { icon: <FaThermometerHalf size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Heating Solutions", desc: "Central heating, heat pumps & electric heating installation." },
            { icon: <FaTools size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "HVAC Maintenance", desc: "Preventive maintenance & servicing for all HVAC systems." },
            { icon: <FaWrench size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "HVAC Repairs", desc: "Expert diagnosis & repair for all HVAC equipment." },
            { icon: <FaBuilding size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Commercial HVAC", desc: "HVAC systems for offices, hotels, malls & hospitals." },
            { icon: <FaHome size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Residential HVAC", desc: "Home AC & heating solutions for villas & apartments." },
            { icon: <FaShieldAlt size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Ductwork Installation", desc: "Custom ductwork design, fabrication & installation." },
            { icon: <FaHardHat size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Energy Optimization", desc: "HVAC energy audits & efficiency optimization." },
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
            <h2 className="text-2xl md:text-4xl font-black text-gray-900 mt-4">HVAC Services</h2>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {[
              "AC Installation", "Split AC System", "Ducted AC System",
              "Cassette AC System", "VRV/VRF Systems", "Air Handling Units",
              "Ventilation Installation", "Exhaust Fan Installation", "Heating Systems",
              "Heat Pump Installation", "Ductwork Fabrication", "Duct Cleaning",
              "HVAC Maintenance", "HVAC Repair", "Thermostat Installation",
              "Air Quality Testing", "Energy Audit", "HVAC Replacement",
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
          <p className="text-gray-500 max-w-3xl mx-auto mb-6 md:mb-10 hidden sm:block">We deliver HVAC excellence with experienced engineers and quality service.</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6">
            {[
              { title: "Written Quotation", desc: "Clear scope, materials and price" },
              { title: "Free Consultation", desc: "No-cost assessment & quote" },
              { title: "Experienced Engineers", desc: "Trained HVAC professionals" },
              { title: "All Brands", desc: "Daikin, LG, Carrier, Trane & more" },
              { title: "Energy Efficient", desc: "Optimized for lower energy costs" },
              { title: "Competitive Pricing", desc: "Transparent rates, no hidden costs" },
              { title: "Emergency Service", desc: "24/7 HVAC emergency repair" },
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
        <h2 className="text-2xl md:text-4xl font-black text-white mb-4">Need HVAC Services in Qatar?</h2>
        <p className="text-[#fbe29f] text-base md:text-lg mb-6 md:mb-8 max-w-xl mx-auto">Contact Ehan Tech for a free consultation and competitive quote.</p>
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

export default HVAC_Services;
