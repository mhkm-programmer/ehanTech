import { FaBuilding, FaHardHat, FaShieldAlt, FaTools, FaWrench, FaBolt, FaHome, FaSnowflake, FaWind } from "react-icons/fa";
import WorkPhotos from "../../reusable/WorkPhotos";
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
            bg: "bg-gradient-to-br from-maroon to-maroon-deep",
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
            tag: "Free site visit • Written quotation",
            title: "Experienced AC<br/><span class='text-[#fbe29f]'>Technicians</span> Qatar",
            subtitle: "Preventive maintenance plans, warranty repairs, energy-efficient solutions, and 24/7 emergency service — for homes and offices across Qatar.",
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
          Professional AC Maintenance <span className="text-maroon">in Qatar</span>
        </h2>
        <p className="text-gray-500 text-base md:text-lg max-w-4xl mx-auto leading-relaxed">
          Ehan Tech Construction and Trading Services provides complete AC maintenance and repair services in Qatar. We specialize in AC servicing, coil cleaning, gas refill, duct cleaning, installation, and emergency repairs for residential and commercial properties.
        </p>
      </section>

      {/* Features */}
      <section className="bg-cream py-12 md:py-16 px-5 sm:px-6" id="services">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 text-center">
          {[
            { icon: <FaSnowflake size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "AC Servicing", desc: "Complete AC service — cleaning, gas check & performance test." },
            { icon: <FaWind size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Coil Cleaning", desc: "Evaporator & condenser coil cleaning for optimal cooling." },
            { icon: <FaTools size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "AC Repair", desc: "Expert diagnosis and repair for all AC brands and models." },
            { icon: <FaWrench size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Gas Refill", desc: "Refrigerant gas refill & leak detection service." },
            { icon: <FaHome size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "AC Installation", desc: "Split, cassette & ducted AC installation by experienced technicians." },
            { icon: <FaBuilding size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Duct Cleaning", desc: "Air duct cleaning & sanitization for healthier indoor air." },
            { icon: <FaShieldAlt size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Preventive Maintenance", desc: "Scheduled maintenance plans to extend AC lifespan." },
            { icon: <FaBolt size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Thermostat Repair", desc: "Thermostat calibration, replacement & smart controller setup." },
            { icon: <FaHardHat size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Emergency Service", desc: "24/7 emergency AC repair for urgent breakdowns." },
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
      <WorkPhotos className="bg-white" />

    </div>
  );
};

export default AC_Maintenance;
