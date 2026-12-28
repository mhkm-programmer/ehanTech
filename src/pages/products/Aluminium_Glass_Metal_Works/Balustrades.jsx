import { FaBuilding, FaGlassMartini, FaShieldAlt, FaTools, FaRulerCombined, FaHammer, FaArrowUp, FaHardHat, FaWindowRestore } from "react-icons/fa";
import WorkPhotos from "../../reusable/WorkPhotos";
import PageTitle from "../../reusable/PageTitle";
import HeroSliderMultiPage from "../../reusable/HeroSliderMultiPage";

const Balustrades = () => {
  return (
    <div className="font-sans text-gray-800 bg-white">
      <PageTitle title="Balustrades | Ehan Tech Construction & Trading Services Qatar" />

      {/* Hero */}
      <HeroSliderMultiPage
        slides={[
          {
            tag: "Ehan Tech — Balustrade Specialists",
            title: "Premium<br/><span class='text-[#fbe29f]'>Balustrades</span> Qatar",
            subtitle: "Glass balustrades, stainless steel balustrades, aluminium balustrades & custom railing systems for stairs, balconies, terraces and commercial properties across Qatar.",
            bg: "bg-gradient-to-br from-maroon to-maroon-deep",
            buttonText: "Get Free Quote",
            buttonLink: "https://wa.me/97450755702",
            secondButtonText: "Our Services",
            secondButtonLink: "#services",
          },
          {
            tag: "Frameless Glass • Polished Steel",
            title: "Elegant Safety<br/><span class='text-[#fbe29f]'>Railings</span>",
            subtitle: "Frameless glass, polished stainless steel, lightweight aluminium & wire balustrades — precision-fabricated and professionally installed for stunning results.",
            bg: "bg-gradient-to-br from-[#0b0c10] to-[#1a1c23]",
            buttonText: "View Our Work",
            buttonLink: "/gallery",
            secondButtonText: "Contact Us",
            secondButtonLink: "/contact",
          },
          {
            tag: "Free site visit • Written quotation",
            title: "Every Railing<br/><span class='text-[#fbe29f]'>Built to Last</span>",
            subtitle: "Pool balustrades, roof railings, villa balconies, commercial handrails, stair railings, terrace systems & custom fabrication — complete balustrade solutions for Qatar.",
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
          Premium Balustrades <span className="text-maroon">in Qatar</span>
        </h2>
        <p className="text-gray-500 text-base md:text-lg max-w-4xl mx-auto leading-relaxed">
          Ehan Tech provides complete balustrade solutions in Qatar. We specialize in glass balustrades, stainless steel balustrades, aluminium balustrades, and custom balustrade systems for stairs, balconies, terraces, and commercial properties.
        </p>
      </section>

      {/* Features */}
      <section className="bg-cream py-12 md:py-16 px-5 sm:px-6" id="services">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 text-center">
          {[
            { icon: <FaGlassMartini size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Glass Balustrades", desc: "Frameless glass balustrades for modern, open views." },
            { icon: <FaShieldAlt size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "SS Balustrades", desc: "Stainless steel balustrades with sleek polished finish." },
            { icon: <FaBuilding size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Aluminium Balustrades", desc: "Lightweight, rust-proof aluminium balustrade systems." },
            { icon: <FaHammer size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Balcony Balustrades", desc: "Safety balustrades for balconies & terraces." },
            { icon: <FaArrowUp size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Stair Balustrades", desc: "Elegant balustrades for straight & spiral stairs." },
            { icon: <FaTools size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Custom Fabrication", desc: "Bespoke balustrades made to your specifications." },
            { icon: <FaRulerCombined size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Precision Fitting", desc: "Accurate measurement and professional installation." },
            { icon: <FaWindowRestore size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Pool Balustrades", desc: "Balustrade systems for swimming pool areas." },
            { icon: <FaHardHat size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Commercial Balustrades", desc: "Heavy-duty balustrades for malls, hotels & offices." },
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

export default Balustrades;
