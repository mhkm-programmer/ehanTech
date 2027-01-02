import { FaDoorOpen, FaBuilding, FaGlassMartini, FaShieldAlt, FaTools, FaRulerCombined, FaEye, FaArrowsAlt, FaWindowRestore } from "react-icons/fa";
import WorkPhotos from "../../reusable/WorkPhotos";
import PageTitle from "../../reusable/PageTitle";
import HeroSliderMultiPage from "../../reusable/HeroSliderMultiPage";

const Mirror_Works = () => {
  return (
    <div className="font-sans text-gray-800 bg-white">
      <PageTitle title="Mirror Works | Ehan Tech Construction & Trading Services Qatar" />

      {/* Hero */}
       <HeroSliderMultiPage
        slides={[
          {
            tag: "Ehan Tech — Custom Mirror Specialists",
            title: "Premium<br/><span class='text-[#fbe29f]'>Mirror Works</span> Qatar",
            subtitle: "Custom mirrors, wall mirrors, gym mirrors, bathroom vanities & decorative mirror solutions for residential and commercial properties across Qatar.",
            bg: "bg-gradient-to-br from-maroon to-maroon-deep",
            buttonText: "Get Free Quote",
            buttonLink: "https://wa.me/97450755702",
            secondButtonText: "Our Services",
            secondButtonLink: "#services",
          },
          {
            tag: "Precision Cutting • Edge Polishing",
            title: "Reflect Your<br/><span class='text-[#fbe29f]'>Style & Space</span>",
            subtitle: "Framed and frameless mirrors, wardrobe sliding mirrors & safety-backed mirrors — custom made to measure and expertly installed.",
            bg: "bg-gradient-to-br from-[#0b0c10] to-[#1a1c23]",
            buttonText: "View Our Work",
            buttonLink: "/gallery",
            secondButtonText: "Contact Us",
            secondButtonLink: "/contact",
          },
          {
            tag: "Free site visit • Written quotation",
            title: "Flawless Mirrors<br/><span class='text-[#fbe29f]'>Built to Last</span>",
            subtitle: "Hotel mirrors, dance studios, commercial gyms & complete mirror replacement services — premium glass with expert finishing.",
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
          Premium Mirror Works <span className="text-maroon">in Qatar</span>
        </h2>
        <p className="text-gray-500 text-base md:text-lg max-w-4xl mx-auto leading-relaxed">
          Ehan Tech provides complete mirror installation services in Qatar. We specialize in custom mirrors, wall mirrors, bathroom mirrors, gym mirrors, hotel mirrors, and decorative mirror solutions for residential and commercial properties.
        </p>
      </section>

      {/* Features */}
      <section className="bg-cream py-12 md:py-16 px-5 sm:px-6" id="services">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 text-center">
          {[
            { icon: <FaEye size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Custom Mirrors", desc: "Bespoke mirrors cut to any size and shape." },
            { icon: <FaBuilding size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Wall Mirrors", desc: "Full-length & decorative wall mirrors for interiors." },
            { icon: <FaGlassMartini size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Bathroom Mirrors", desc: "Vanity mirrors, cabinet mirrors & fog-free mirrors." },
            { icon: <FaArrowsAlt size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Gym Mirrors", desc: "Large wall mirrors for fitness centers & gyms." },
            { icon: <FaDoorOpen size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Wardrobe Mirrors", desc: "Sliding door mirrors & wardrobe mirror installation." },
            { icon: <FaTools size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Mirror Framing", desc: "Custom mirror frames in wood, metal & aluminium." },
            { icon: <FaRulerCombined size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Precision Cutting", desc: "Accurate mirror cutting to exact measurements." },
            { icon: <FaShieldAlt size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Safety Backing", desc: "Safety film backing for added protection." },
            { icon: <FaWindowRestore size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Mirror Polishing", desc: "Edge polishing, bevelling & surface finishing." },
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

export default Mirror_Works;
