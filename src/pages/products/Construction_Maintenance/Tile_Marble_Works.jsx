import { FaHammer, FaBuilding, FaHardHat, FaShieldAlt, FaTools, FaRulerCombined, FaHome, FaThLarge, FaCrop } from "react-icons/fa";
import WorkPhotos from "../../reusable/WorkPhotos";
import PageTitle from "../../reusable/PageTitle";
import HeroSliderMultiPage from "../../reusable/HeroSliderMultiPage";

const Tile_Marble_Works = () => {
  return (
    <div className="font-sans text-gray-800 bg-white">
      <PageTitle title="Tile & Marble Works | Ehan Tech Construction & Trading Services Qatar" />

      {/* Hero */}
      <HeroSliderMultiPage
        slides={[
          {
            tag: "Ehan Tech — Tile & Marble Specialists",
            title: "Premium Tile &<br/><span class='text-[#fbe29f]'>Marble Works</span> in Qatar",
            subtitle: "Expert ceramic, porcelain, marble & granite flooring, wall tiling, cladding, and stone works for villas, offices, hotels & commercial spaces.",
            bg: "bg-gradient-to-br from-maroon to-maroon-deep",
            buttonText: "Get Free Quote",
            buttonLink: "https://wa.me/97450755702",
            secondButtonText: "Our Services",
            secondButtonLink: "#services",
          },
          {
            tag: "Precision Crafting • Flawless Finishing",
            title: "Luxury Marble &<br/><span class='text-[#fbe29f]'>Stone Flooring</span>",
            subtitle: "From Italian marble to premium granite — we deliver precision-cut, professionally installed flooring that transforms any space.",
            bg: "bg-gradient-to-br from-[#0b0c10] to-[#1a1c23]",
            buttonText: "View Our Work",
            buttonLink: "/gallery",
            secondButtonText: "Contact Us",
            secondButtonLink: "/contact",
          },
          {
            tag: "Free site visit • Written quotation",
            title: "Expert Installation<br/><span class='text-[#fbe29f]'>Every Detail Matters</span>",
            subtitle: "Floor tiling, wall cladding, bathroom fitting, kitchen backsplash, waterproofing, polishing & restoration — complete tile & marble solutions.",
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
          Expert Tile & Marble Works <span className="text-maroon">in Qatar</span>
        </h2>
        <p className="text-gray-500 text-base md:text-lg max-w-4xl mx-auto leading-relaxed">
          Ehan Tech Construction and Trading Services specializes in premium tile and marble installation in Qatar. We provide expert flooring, wall tiling, marble cladding, and stone works for villas, offices, hotels, and commercial spaces.
        </p>
      </section>

      {/* Features */}
      <section className="bg-cream py-12 md:py-16 px-5 sm:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 text-center">
          {[
            { icon: <FaThLarge size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Floor Tiling", desc: "Premium ceramic, porcelain & vitrified tile installation for all spaces." },
            { icon: <FaBuilding size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Marble Flooring", desc: "Luxury marble flooring installation for villas, lobbies & showrooms." },
            { icon: <FaCrop size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Wall Tiling", desc: "Bathroom, kitchen & feature wall tiling with precision finishing." },
            { icon: <FaRulerCombined size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Marble Cladding", desc: "Exterior & interior marble cladding for facades and feature walls." },
            { icon: <FaTools size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Stone Works", desc: "Granite, limestone & natural stone installation for floors and walls." },
            { icon: <FaHome size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Bathroom Tiling", desc: "Complete bathroom tiling including floors, walls & shower areas." },
            { icon: <FaHammer size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Skirting & Trim", desc: "Custom skirting boards, trim & edge profiling for perfect finishes." },
            { icon: <FaShieldAlt size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Waterproofing", desc: "Pre-installation waterproofing for bathrooms, terraces & wet areas." },
            { icon: <FaHardHat size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Polishing & Sealing", desc: "Marble polishing, sealing & restoration for long-lasting beauty." },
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

export default Tile_Marble_Works;
