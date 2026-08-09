import {
  FaHammer,
  FaBuilding,
  FaHardHat,
  FaShieldAlt,
  FaTools,
  FaRulerCombined,
  FaWrench,
  FaBolt,
  FaTint,
  FaWhatsapp,
  FaCheckCircle,
  FaHome,
  FaSnowflake,
  FaWind,
} from "react-icons/fa";
import { NavLink } from "react-router-dom";
import CustomerReviews from "../../Home/CustomerReviews";
import PageTitle from "../../reusable/PageTitle";
import HeroSliderMultiPage from "../../reusable/HeroSliderMultiPage";

const AC_Maintenance = () => {
  return (
    <div className="font-sans text-gray-800 bg-white">
      <PageTitle title="AC Maintenance | Ehan Tech Construction & Trading Services Qatar" />

      {/* Hero */}
      <HeroSliderMultiPage
        slides={[
          {
            tag: "Ehan Tech — AC Maintenance Specialists",
            title: "Professional AC<br/><span class='text-[#fbe29f]'>Maintenance</span> in Qatar",
            subtitle: "Expert AC servicing, repair, gas refill, coil cleaning, duct cleaning, installation & emergency fixes for homes and businesses across Qatar.",
            bg: "bg-gradient-to-br from-[#8A1538] to-[#3d0917]",
            buttonText: "Book AC Service",
            buttonLink: "https://wa.me/97450755702",
            secondButtonText: "Our Services",
            secondButtonLink: "#services",
          },
          {
            tag: "24/7 Emergency AC Repair",
            title: "Beat the Qatar<br/><span class='text-[#fbe29f]'>Heat</span> Today",
            subtitle: "Split, cassette, ducted, window — we service all AC brands including Daikin, LG, Carrier, and Gree with same-day response.",
            bg: "bg-gradient-to-br from-[#0b0c10] to-[#1a1c23]",
            buttonText: "Emergency Repair",
            buttonLink: "https://wa.me/97450755702",
            secondButtonText: "Contact Us",
            secondButtonLink: "/contact",
          },
          {
            tag: "MME Licensed • ISO Certified",
            title: "Certified AC<br/><span class='text-[#fbe29f]'>Technicians</span> Qatar",
            subtitle: "Preventive maintenance plans, warranty repairs, energy-efficient solutions, and 24/7 emergency service — keeping Qatar cool since 2009.",
            bg: "bg-gradient-to-br from-[#5a0e24] to-[#8A1538]",
            buttonText: "Get Free Quote",
            buttonLink: "https://wa.me/97450755702",
            secondButtonText: "About Us",
            secondButtonLink: "/about-us",
          },
        ]}
      />

      {/* Intro */}
      <section className="max-w-7xl mx-auto px-6 py-20 text-center">
        <span className="text-[#8A1538] text-xs font-bold uppercase tracking-[0.25em]">Ehan Tech</span>
        <h2 className="text-3xl md:text-5xl font-black text-gray-900 mt-4 mb-6 leading-tight">
          Professional AC Maintenance <span className="text-[#8A1538]">in Qatar</span>
        </h2>
        <p className="text-gray-500 text-lg max-w-4xl mx-auto leading-relaxed">
          Ehan Tech Construction and Trading Services provides complete AC maintenance and repair services in Qatar. We specialize in AC servicing, coil cleaning, gas refill, duct cleaning, installation, and emergency repairs for residential and commercial properties.
        </p>
      </section>

      {/* Features */}
      <section className="bg-[#f9f5f0] py-16 px-6" id="services">
        <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-6 text-center">
          {[
            { icon: <FaSnowflake size={36} className="mx-auto mb-4 text-[#8A1538]" />, title: "AC Servicing", desc: "Complete AC service — cleaning, gas check & performance test." },
            { icon: <FaWind size={36} className="mx-auto mb-4 text-[#8A1538]" />, title: "Coil Cleaning", desc: "Evaporator & condenser coil cleaning for optimal cooling." },
            { icon: <FaTools size={36} className="mx-auto mb-4 text-[#8A1538]" />, title: "AC Repair", desc: "Expert diagnosis and repair for all AC brands and models." },
            { icon: <FaWrench size={36} className="mx-auto mb-4 text-[#8A1538]" />, title: "Gas Refill", desc: "Refrigerant gas refill & leak detection service." },
            { icon: <FaHome size={36} className="mx-auto mb-4 text-[#8A1538]" />, title: "AC Installation", desc: "Split, cassette & ducted AC installation by certified technicians." },
            { icon: <FaBuilding size={36} className="mx-auto mb-4 text-[#8A1538]" />, title: "Duct Cleaning", desc: "Air duct cleaning & sanitization for healthier indoor air." },
            { icon: <FaShieldAlt size={36} className="mx-auto mb-4 text-[#8A1538]" />, title: "Preventive Maintenance", desc: "Scheduled maintenance plans to extend AC lifespan." },
            { icon: <FaBolt size={36} className="mx-auto mb-4 text-[#8A1538]" />, title: "Thermostat Repair", desc: "Thermostat calibration, replacement & smart controller setup." },
            { icon: <FaHardHat size={36} className="mx-auto mb-4 text-[#8A1538]" />, title: "Emergency Service", desc: "24/7 emergency AC repair for urgent breakdowns." },
          ].map(({ icon, title, desc }, i) => (
            <div key={i} className="bg-white p-8 rounded-2xl shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border border-gray-100">
              {icon}
              <h3 className="text-lg font-bold text-gray-900 mb-2">{title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Services */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <span className="text-[#8A1538] text-xs font-bold uppercase tracking-[0.25em]">Our Services</span>
            <h2 className="text-3xl md:text-4xl font-black text-gray-900 mt-4">AC Maintenance Services</h2>
          </div>
          <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {[
              "AC Servicing", "AC Repair", "AC Installation",
              "Split AC Service", "Cassette AC Service", "Ducted AC Service",
              "Window AC Service", "Coil Cleaning", "Gas Refill",
              "Leak Detection", "Duct Cleaning", "Filter Replacement",
              "Thermostat Repair", "Drain Cleaning", "Preventive Maintenance",
              "Emergency Repair", "HVAC Maintenance", "AC Replacement",
            ].map((service, i) => (
              <div key={i} className="bg-[#f9f5f0] p-5 rounded-xl hover:shadow-md hover:-translate-y-0.5 transition-all border border-gray-100 flex items-center gap-3">
                <FaCheckCircle className="text-[#8A1538] shrink-0" size={18} />
                <span className="font-semibold text-gray-800 text-sm">{service}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CustomerReviews />

      {/* Why Choose */}
      <section className="bg-[#f9f5f0] py-20 px-6">
        <div className="max-w-6xl mx-auto text-center">
          <span className="text-[#8A1538] text-xs font-bold uppercase tracking-[0.25em]">Why Ehan Tech</span>
          <h2 className="text-3xl md:text-4xl font-black text-gray-900 mt-4 mb-6">Why Choose Ehan Tech?</h2>
          <p className="text-gray-500 max-w-3xl mx-auto mb-10">We deliver AC maintenance excellence with certified technicians and quality service.</p>
          <div className="grid md:grid-cols-4 gap-6">
            {[
              { title: "MME Licensed", desc: "Approved by Ministry of Municipality" },
              { title: "Free Inspection", desc: "No-cost assessment & quote" },
              { title: "Certified Technicians", desc: "Trained & experienced AC experts" },
              { title: "All Brands", desc: "Daikin, LG, Carrier, Gree & more" },
              { title: "Same-Day Service", desc: "Fast response for AC issues" },
              { title: "Competitive Pricing", desc: "Transparent rates, no hidden costs" },
              { title: "Emergency Service", desc: "24/7 emergency AC repair" },
              { title: "Fully Insured", desc: "Complete insurance coverage" },
            ].map((item, i) => (
              <div key={i} className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow border border-gray-100">
                <FaHardHat className="text-[#8A1538] text-2xl mx-auto mb-3" />
                <h3 className="font-bold text-gray-900 mb-1">{item.title}</h3>
                <p className="text-gray-500 text-xs">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-br from-[#8A1538] to-[#5a0e24] py-20 px-6 text-center">
        <h2 className="text-3xl md:text-4xl font-black text-white mb-4">Need AC Service in Qatar?</h2>
        <p className="text-[#fbe29f] text-lg mb-8 max-w-xl mx-auto">Contact Ehan Tech for a free inspection and competitive quote.</p>
        <div className="flex gap-4 justify-center flex-wrap">
          <a href="https://wa.me/97450755702" target="_blank" rel="noopener noreferrer" className="bg-white text-[#8A1538] px-8 py-4 rounded-xl font-bold uppercase text-sm tracking-wider hover:bg-[#fbe29f] hover:-translate-y-0.5 transition-all shadow-xl flex items-center gap-2">
            <FaWhatsapp size={20} className="text-[#25D366]" /> Book AC Service
          </a>
          <NavLink to="/contact" className="border-2 border-white text-white px-8 py-4 rounded-xl font-bold uppercase text-sm tracking-wider hover:bg-white hover:text-[#8A1538] hover:-translate-y-0.5 transition-all">
            Contact Us
          </NavLink>
        </div>
        <p className="mt-6 text-gray-200 text-sm">Serving all of Doha and Qatar • MME Licensed • ISO Certified</p>
      </section>
    </div>
  );
};

export default AC_Maintenance;
