import { FaBuilding, FaHardHat, FaShieldAlt, FaTools, FaBolt, FaLightbulb, FaHome, FaPlug, FaVideo } from "react-icons/fa";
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
      <WorkPhotos className="bg-white" />

    </div>
  );
};

export default Electrical_Services;
