import { FaHammer, FaBuilding, FaHardHat, FaShieldAlt, FaTools, FaRulerCombined, FaWrench, FaTint, FaHome } from "react-icons/fa";
import WorkPhotos from "../../reusable/WorkPhotos";
import PageTitle from "../../reusable/PageTitle";
import HeroSliderMultiPage from "../../reusable/HeroSliderMultiPage";

const Plumbing_Services = () => {
  return (
    <div className="font-sans text-gray-800 bg-white">
      <PageTitle title="Plumbing Services | Ehan Tech Construction & Trading Services Qatar" />

      {/* Hero */}
      <HeroSliderMultiPage
        slides={[
          {
            tag: "Ehan Tech — Plumbing Specialists",
            title: "Professional<br/><span class='text-[#fbe29f]'>Plumbing Services</span> Qatar",
            subtitle: "Pipe installation, drainage systems, water supply, sanitary fixtures, leak detection & emergency plumbing repairs for homes and businesses across Qatar.",
            bg: "bg-gradient-to-br from-maroon to-maroon-deep",
            buttonText: "Get Free Quote",
            buttonLink: "https://wa.me/97450755702",
            secondButtonText: "Our Services",
            secondButtonLink: "#services",
          },
          {
            tag: "24/ Emergency Plumbing • Quick Response",
            title: "Reliable Plumbing<br/><span class='text-[#fbe29f]'>You Can Trust</span>",
            subtitle: "Grohe, Roca & premium brands — CPVC, PPR, UPVC pipe systems, bathroom plumbing, kitchen plumbing, water tanks & pump installation.",
            bg: "bg-gradient-to-br from-[#0b0c10] to-[#1a1c23]",
            buttonText: "Book Inspection",
            buttonLink: "https://wa.me/97450755702",
            secondButtonText: "Contact Us",
            secondButtonLink: "/contact",
          },
          {
            tag: "Free site visit • Written quotation",
            title: "Expert Leak<br/><span class='text-[#fbe29f]'>Detection & Repair</span>",
            subtitle: "Advanced thermal & acoustic leak detection, pipe repair, drain cleaning, sewer line installation, water heater setup & commercial plumbing — 24/7 emergency service.",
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
          Professional Plumbing Services <span className="text-maroon">in Qatar</span>
        </h2>
        <p className="text-gray-500 text-base md:text-lg max-w-4xl mx-auto leading-relaxed">
          Ehan Tech Construction and Trading Services provides complete plumbing solutions in Qatar. We specialize in pipe installation, drainage systems, water supply, sanitary fixtures, and emergency plumbing repairs for residential and commercial properties.
        </p>
      </section>

      {/* Features */}
      <section className="bg-cream py-12 md:py-16 px-5 sm:px-6" id="services">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 text-center">
          {[
            { icon: <FaTint size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Pipe Installation", desc: "CPVC, PPR, UPVC & galvanized pipe installation for water supply." },
            { icon: <FaWrench size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Drainage Systems", desc: "Sewer line installation, drainage pipes & manhole construction." },
            { icon: <FaHammer size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Fixture Installation", desc: "Sinks, faucets, toilets, showers & water heater installation." },
            { icon: <FaTools size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Plumbing Repairs", desc: "Leak repair, pipe replacement & fixture troubleshooting." },
            { icon: <FaHome size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Bathroom Plumbing", desc: "Complete bathroom plumbing for new builds & renovations." },
            { icon: <FaBuilding size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Commercial Plumbing", desc: "Plumbing systems for offices, hotels, restaurants & malls." },
            { icon: <FaRulerCombined size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Water Tank Installation", desc: "Overhead & underground water tank supply & installation." },
            { icon: <FaShieldAlt size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Leak Detection", desc: "Advanced leak detection using thermal & acoustic technology." },
            { icon: <FaHardHat size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Emergency Plumbing", desc: "24/7 emergency plumbing services for urgent repairs." },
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

export default Plumbing_Services;
