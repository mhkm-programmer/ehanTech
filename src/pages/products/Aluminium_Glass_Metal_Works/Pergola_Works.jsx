import { FaDoorOpen, FaBuilding, FaShieldAlt, FaTools, FaRulerCombined, FaHammer, FaTree, FaHardHat, FaSun } from "react-icons/fa";
import WorkPhotos from "../../reusable/WorkPhotos";
import PageTitle from "../../reusable/PageTitle";
import HeroSliderMultiPage from "../../reusable/HeroSliderMultiPage";

const Pergola_Works = () => {
  return (
    <div className="font-sans text-gray-800 bg-white">
      <PageTitle title="Pergola Works | Ehan Tech Construction & Trading Services Qatar" />

      {/* Hero */}
      <HeroSliderMultiPage
        slides={[
          {
            tag: "Ehan Tech — Outdoor Living Specialists",
            title: "Premium<br/><span class='text-[#fbe29f]'>Pergolas</span> Qatar",
            subtitle: "Wooden pergolas, aluminium pergolas, motorized louvered roofs & custom outdoor structures for villas, gardens, and commercial spaces across Qatar.",
            bg: "bg-gradient-to-br from-maroon to-maroon-deep",
            buttonText: "Get Free Quote",
            buttonLink: "https://wa.me/97450755702",
            secondButtonText: "Our Services",
            secondButtonLink: "#services",
          },
          {
            tag: "Custom Design • Weather Resistant",
            title: "Transform Your<br/><span class='text-[#fbe29f]'>Outdoor Space</span>",
            subtitle: "Garden pergolas, poolside shading, patio covers & motorized louvered systems — built with premium materials to withstand Qatar's climate.",
            bg: "bg-gradient-to-br from-[#0b0c10] to-[#1a1c23]",
            buttonText: "View Our Work",
            buttonLink: "/gallery",
            secondButtonText: "Contact Us",
            secondButtonLink: "/contact",
          },
          {
            tag: "Free site visit • Written quotation",
            title: "Elegant<br/><span class='text-[#fbe29f]'>Outdoor Living</span>",
            subtitle: "Commercial pergolas for restaurants & hotels, villa garden structures, integrated LED lighting, custom fabrication & expert installation across Qatar.",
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
          Premium Pergola Works <span className="text-maroon">in Qatar</span>
        </h2>
        <p className="text-gray-500 text-base md:text-lg max-w-4xl mx-auto leading-relaxed">
          Ehan Tech provides complete pergola solutions in Qatar. We specialize in wooden pergolas, aluminium pergolas, motorized pergolas, garden pergolas, and custom outdoor structures for villas, gardens, restaurants, and commercial properties.
        </p>
      </section>

      {/* Features */}
      <section className="bg-cream py-12 md:py-16 px-5 sm:px-6" id="services">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 text-center">
          {[
            { icon: <FaTree size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Wooden Pergolas", desc: "Classic wooden pergolas for gardens & outdoor spaces." },
            { icon: <FaBuilding size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Aluminium Pergolas", desc: "Modern aluminium pergolas — rust-proof & low maintenance." },
            { icon: <FaSun size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Motorized Pergolas", desc: "Automatic louvered pergolas with adjustable roof." },
            { icon: <FaHammer size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Garden Pergolas", desc: "Beautiful garden pergolas for outdoor dining & lounging." },
            { icon: <FaTools size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Custom Design", desc: "Bespoke pergolas made to your exact specifications." },
            { icon: <FaShieldAlt size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Weather Resistant", desc: "Built to withstand Qatar's climate conditions." },
            { icon: <FaRulerCombined size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Precision Fitting", desc: "Accurate measurement and professional installation." },
            { icon: <FaDoorOpen size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Commercial Pergolas", desc: "Pergola systems for restaurants, cafes & hotels." },
            { icon: <FaHardHat size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Integrated Lighting", desc: "Pergolas with built-in LED lighting & fans." },
          ].slice(0, 6).map(({ icon, title, desc }, i) => (
            <div key={i} className="bg-white p-3 sm:p-8 rounded-2xl shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border border-gray-100">
              {icon}
              <h3 className="text-sm sm:text-lg font-bold text-gray-900 sm:mb-2">{title}</h3>
              <p className="hidden sm:block text-gray-500 text-sm">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Services */}
      <WorkPhotos className="bg-white" />

    </div>
  );
};

export default Pergola_Works;
