import { FaBuilding, FaGlassMartini, FaShieldAlt, FaTools, FaRulerCombined, FaHammer, FaArrowUp, FaHardHat, FaWindowRestore } from "react-icons/fa";
import WorkPhotos from "../../reusable/WorkPhotos";
import PageTitle from "../../reusable/PageTitle";
import HeroSliderMultiPage from "../../reusable/HeroSliderMultiPage";

const Stair_Railings = () => {
  return (
    <div className="font-sans text-gray-800 bg-white">
      <PageTitle title="Stair Railings | Ehan Tech Construction & Trading Services Qatar" />

      {/* Hero */}
      <HeroSliderMultiPage
        slides={[
          {
            tag: "Ehan Tech — Stair Railing Specialists",
            title: "Premium<br/><span class='text-[#fbe29f]'>Stair Railings</span> Qatar",
            subtitle: "Stainless steel railings, glass railings, wooden handrails, aluminium systems & custom balustrades for stairs, balconies and commercial properties across Qatar.",
            bg: "bg-gradient-to-br from-maroon to-maroon-deep",
            buttonText: "Get Free Quote",
            buttonLink: "https://wa.me/97450755702",
            secondButtonText: "Our Services",
            secondButtonLink: "#services",
          },
          {
            tag: "Spiral • Curved • Straight Stairs",
            title: "Elegant & Safe<br/><span class='text-[#fbe29f]'>Railing Solutions</span>",
            subtitle: "Frameless glass, polished stainless steel, natural wood & lightweight aluminium — precision-fabricated and professionally installed for stunning staircases.",
            bg: "bg-gradient-to-br from-[#0b0c10] to-[#1a1c23]",
            buttonText: "View Our Work",
            buttonLink: "/gallery",
            secondButtonText: "Contact Us",
            secondButtonLink: "/contact",
          },
          {
            tag: "Free site visit • Written quotation",
            title: "Every Staircase<br/><span class='text-[#fbe29f]'>Built for Safety</span>",
            subtitle: "Spiral stair railings, curved staircases, mezzanine systems, balcony railings, commercial handrails & complete railing repair services across Qatar.",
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
          Premium Stair Railings <span className="text-maroon">in Qatar</span>
        </h2>
        <p className="text-gray-500 text-base md:text-lg max-w-4xl mx-auto leading-relaxed">
          Ehan Tech provides complete stair railing solutions in Qatar. We specialize in stainless steel railings, glass railings, wooden railings, aluminium railings, and custom balustrades for villas, offices, hotels, and commercial properties.
        </p>
      </section>

      {/* Features */}
      <section className="bg-cream py-12 md:py-16 px-5 sm:px-6" id="services">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 text-center">
          {[
            { icon: <FaShieldAlt size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Stainless Steel Railings", desc: "Durable SS railings for modern staircases & balconies." },
            { icon: <FaGlassMartini size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Glass Railings", desc: "Frameless glass railings with sleek stainless fittings." },
            { icon: <FaHammer size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Wooden Railings", desc: "Classic wooden handrails for traditional & modern homes." },
            { icon: <FaBuilding size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Aluminium Railings", desc: "Lightweight, rust-proof aluminium railings for outdoors." },
            { icon: <FaArrowUp size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Spiral Stair Railings", desc: "Custom railings for spiral & curved staircases." },
            { icon: <FaTools size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Custom Fabrication", desc: "Bespoke railings made to your exact specifications." },
            { icon: <FaRulerCombined size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Precision Fitting", desc: "Accurate measurement and professional installation." },
            { icon: <FaWindowRestore size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Balcony Railings", desc: "Safety railings for balconies, terraces & mezzanines." },
            { icon: <FaHardHat size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Commercial Railings", desc: "Heavy-duty railings for malls, hotels & offices." },
          ].slice(0, 6).map(({ icon, title, desc }, i) => (
            <div key={i} className="bg-white p-3 sm:p-8 rounded-2xl shadow-md hover:shadow-xl hover:-translate-y-1 transition-all border border-gray-100">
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

export default Stair_Railings;
