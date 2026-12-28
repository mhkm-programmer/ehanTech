import { FaBuilding, FaHardHat, FaShieldAlt, FaTools, FaWrench, FaBolt, FaHome, FaPaintRoller, FaSnowflake } from "react-icons/fa";
import WorkPhotos from "../../reusable/WorkPhotos";
import PageTitle from "../../reusable/PageTitle";
import HeroSliderMultiPage from "../../reusable/HeroSliderMultiPage";

const Building_Maintenance = () => {
  return (
    <div className="font-sans text-gray-800 bg-white">
      <PageTitle title="Building Maintenance | Ehan Tech Construction & Trading Services Qatar" />

      {/* Hero */}
      <HeroSliderMultiPage
        slides={[
          {
            tag: "Ehan Tech — Building Maintenance Experts",
            title: "Professional<br/><span class='text-[#fbe29f]'>Building Maintenance</span> Qatar",
            subtitle: "Preventive maintenance, repairs, painting, plumbing, electrical, AC servicing, facade care & facility management across Qatar.",
            bg: "bg-gradient-to-br from-maroon to-maroon-deep",
            buttonText: "Get Free Quote",
            buttonLink: "https://wa.me/97450755702",
            secondButtonText: "Our Services",
            secondButtonLink: "#services",
          },
          {
            tag: "24/7 Emergency Repairs Available",
            title: "Keep Your Building<br/><span class='text-[#fbe29f]'>Running Smoothly</span>",
            subtitle: "Scheduled preventive care, same-day emergency repairs, and comprehensive facility management for villas, offices, and commercial buildings.",
            bg: "bg-gradient-to-br from-[#0b0c10] to-[#1a1c23]",
            buttonText: "Book Inspection",
            buttonLink: "https://wa.me/97450755702",
            secondButtonText: "Contact Us",
            secondButtonLink: "/contact",
          },
          {
            tag: "Free site visit • Written quotation",
            title: "Trusted Facility<br/><span class='text-[#fbe29f]'>Management</span> Qatar",
            subtitle: "One-stop building maintenance — painting, plumbing, electrical, AC, waterproofing, facade cleaning & emergency repairs under one roof.",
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
          Professional Building Maintenance <span className="text-maroon">in Qatar</span>
        </h2>
        <p className="text-gray-500 text-base md:text-lg max-w-4xl mx-auto leading-relaxed">
          Ehan Tech Construction and Trading Services provides complete building maintenance in Qatar. We specialize in preventive maintenance, repairs, painting, plumbing, electrical, AC maintenance, and facility management for residential and commercial properties.
        </p>
      </section>

      {/* Features */}
      <section className="bg-cream py-12 md:py-16 px-5 sm:px-6" id="services">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 text-center">
          {[
            { icon: <FaBuilding size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Preventive Maintenance", desc: "Scheduled inspections & maintenance to prevent costly repairs." },
            { icon: <FaPaintRoller size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Painting & Repairs", desc: "Interior & exterior painting, plastering, and wall repairs." },
            { icon: <FaWrench size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Plumbing Maintenance", desc: "Pipe repairs, drain cleaning, faucet & fixture maintenance." },
            { icon: <FaBolt size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Electrical Maintenance", desc: "Wiring checks, switchboard repairs, lighting & safety inspections." },
            { icon: <FaSnowflake size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "AC Maintenance", desc: "AC servicing, coil cleaning, gas refill & filter replacement." },
            { icon: <FaTools size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "General Repairs", desc: "Door, window, ceiling, flooring & fixture repair services." },
            { icon: <FaHome size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Facade Maintenance", desc: "Building facade cleaning, sealing & exterior maintenance." },
            { icon: <FaShieldAlt size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Waterproofing Repairs", desc: "Leak detection, sealant application & waterproofing restoration." },
            { icon: <FaHardHat size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Emergency Repairs", desc: "24/7 emergency maintenance for urgent property issues." },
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

export default Building_Maintenance;
