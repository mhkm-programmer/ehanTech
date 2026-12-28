import { FaBuilding, FaHardHat, FaShieldAlt, FaTools, FaRulerCombined, FaTint, FaHome, FaWater, FaFillDrip } from "react-icons/fa";
import WorkPhotos from "../../reusable/WorkPhotos";
import PageTitle from "../../reusable/PageTitle";
import HeroSliderMultiPage from "../../reusable/HeroSliderMultiPage";

const Water_Proofing = () => {
  return (
    <div className="font-sans text-gray-800 bg-white">
      <PageTitle title="Waterproofing Services | Ehan Tech Construction & Trading Services Qatar" />

      {/* Hero */}
      <HeroSliderMultiPage
        slides={[
          {
            tag: "Ehan Tech — Waterproofing Specialists",
            title: "Professional<br/><span class='text-[#fbe29f]'>Waterproofing</span> Solutions Qatar",
            subtitle: "Terrace, bathroom, basement, roof, swimming pool & structural waterproofing — protecting your property from water damage across Qatar.",
            bg: "bg-gradient-to-br from-maroon to-maroon-deep",
            buttonText: "Get Free Quote",
            buttonLink: "https://wa.me/97450755702",
            secondButtonText: "Our Services",
            secondButtonLink: "#services",
          },
          {
            tag: "Leak-Free Guaranteed • 10-Year Warranty",
            title: "Complete Water<br/><span class='text-[#fbe29f]'>Protection Systems</span>",
            subtitle: "Liquid membrane, sheet membrane, epoxy coating, crack injection & drainage systems — engineered for Qatar's harsh climate.",
            bg: "bg-gradient-to-br from-[#0b0c10] to-[#1a1c23]",
            buttonText: "View Our Work",
            buttonLink: "/gallery",
            secondButtonText: "Contact Us",
            secondButtonLink: "/contact",
          },
          {
            tag: "Free site visit • Written quotation",
            title: "Emergency Leak<br/><span class='text-[#fbe29f]'>Repair Services</span>",
            subtitle: "Swimming pools, balconies, water tanks, foundations, retaining walls — we detect, repair and prevent water ingress permanently.",
            bg: "bg-gradient-to-br from-maroon-dark to-maroon",
            buttonText: "Book Free Inspection",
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
          Professional Waterproofing <span className="text-maroon">Solutions in Qatar</span>
        </h2>
        <p className="text-gray-500 text-base md:text-lg max-w-4xl mx-auto leading-relaxed">
          Ehan Tech Construction and Trading Services provides complete waterproofing solutions in Qatar. We specialize in terrace waterproofing, bathroom waterproofing, basement waterproofing, roof coating, and structural water protection for residential and commercial properties.
        </p>
      </section>

      {/* Features */}
      <section className="bg-cream py-12 md:py-16 px-5 sm:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 text-center">
          {[
            { icon: <FaHome size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Terrace Waterproofing", desc: "Complete terrace & rooftop waterproofing with UV-protected coatings." },
            { icon: <FaTint size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Bathroom Waterproofing", desc: "Liquid membrane & sheet membrane waterproofing for wet areas." },
            { icon: <FaBuilding size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Basement Waterproofing", desc: "Below-grade waterproofing for basements, parking & foundations." },
            { icon: <FaFillDrip size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Roof Coating", desc: "Elastomeric roof coatings for heat reflection & leak prevention." },
            { icon: <FaWater size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Swimming Pool Waterproofing", desc: "Specialized pool waterproofing with ceramic & epoxy systems." },
            { icon: <FaShieldAlt size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Crack Injection", desc: "Epoxy & polyurethane injection for structural crack repair." },
            { icon: <FaTools size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Joint Sealants", desc: "Expansion joint sealing with high-performance sealants." },
            { icon: <FaRulerCombined size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Drainage Systems", desc: "Surface & subsurface drainage installation for water management." },
            { icon: <FaHardHat size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Inspection & Testing", desc: "Leak detection, moisture testing & quality verification." },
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

export default Water_Proofing;
