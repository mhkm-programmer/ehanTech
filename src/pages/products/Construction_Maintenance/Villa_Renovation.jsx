import { FaHammer, FaBuilding, FaHardHat, FaShieldAlt, FaTools, FaRulerCombined, FaWrench, FaHome, FaPaintRoller } from "react-icons/fa";
import WorkPhotos from "../../reusable/WorkPhotos";
import PageTitle from "../../reusable/PageTitle";
import HeroSliderMultiPage from "../../reusable/HeroSliderMultiPage";

const Villa_Renovation = () => {
  return (
    <div className="font-sans text-gray-800 bg-white">
      <PageTitle title="Villa Renovation | Ehan Tech Construction & Trading Services Qatar" />

      {/* Hero */}
      <HeroSliderMultiPage
        slides={[
          {
            tag: "Ehan Tech — Villa Renovation Experts",
            title: "Premium Villa<br/><span class='text-[#fbe29f]'>Renovation</span> in Qatar",
            subtitle: "Complete villa renovation, interior remodeling, exterior facades, flooring, painting, and MEP upgrades across Qatar.",
            bg: "bg-gradient-to-br from-maroon to-maroon-deep",
            buttonText: "Get Free Quote",
            buttonLink: "https://wa.me/97450755702",
            secondButtonText: "Our Services",
            secondButtonLink: "#services",
          },
          {
            tag: "Transform Your Villa",
            title: "From Old to<br/><span class='text-[#fbe29f]'>Stunning</span>",
            subtitle: "Modern designs, premium materials, and flawless craftsmanship across the State of Qatar.",
            bg: "bg-gradient-to-br from-[#0b0c10] to-[#1a1c23]",
            buttonText: "View Our Work",
            buttonLink: "/gallery",
            secondButtonText: "Contact Us",
            secondButtonLink: "/contact",
          },
          {
            tag: "Free site visit • Written quotation",
            title: "Your Dream Villa<br/><span class='text-[#fbe29f]'>Starts Here</span>",
            subtitle: "Kitchen, bathroom, flooring, painting, waterproofing — we handle every detail of your villa renovation.",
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
          Expert Villa Renovation <span className="text-maroon">in Qatar</span>
        </h2>
        <p className="text-gray-500 text-base md:text-lg max-w-4xl mx-auto leading-relaxed">
          Ehan Tech Construction and Trading Services specializes in complete villa renovation in Qatar. From interior remodeling to exterior facades, we transform your villa with premium materials, modern designs, and professional craftsmanship.
        </p>
      </section>

      {/* Features */}
      <section className="bg-cream py-12 md:py-16 px-5 sm:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 text-center">
          {[
            { icon: <FaHammer size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Full Villa Renovation", desc: "Complete interior & exterior renovation from floor to ceiling." },
            { icon: <FaHome size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Interior Remodeling", desc: "Living rooms, bedrooms, kitchens, bathrooms — fully remodeled." },
            { icon: <FaBuilding size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Exterior Facades", desc: "Facade renovation, cladding, painting, and exterior finishes." },
            { icon: <FaPaintRoller size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Painting & Finishing", desc: "Premium interior & exterior painting with long-lasting finishes." },
            { icon: <FaRulerCombined size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Flooring & Tiling", desc: "SPC, vinyl, parquet flooring & marble/tile installation." },
            { icon: <FaWrench size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "MEP Renovation", desc: "Complete electrical, plumbing & AC system upgrades." },
            { icon: <FaTools size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Kitchen & Bathroom", desc: "Custom kitchen cabinets, countertops & bathroom fittings." },
            { icon: <FaShieldAlt size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Waterproofing", desc: "Terrace, bathroom & basement waterproofing solutions." },
            { icon: <FaHardHat size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Structural Changes", desc: "Wall removal, extensions, and structural modifications." },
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

export default Villa_Renovation;
