import { FaBuilding, FaShieldAlt, FaTools, FaRulerCombined, FaHammer, FaCar, FaHardHat, FaSun } from "react-icons/fa";
import WorkPhotos from "../../reusable/WorkPhotos";
import PageTitle from "../../reusable/PageTitle";
import HeroSliderMultiPage from "../../reusable/HeroSliderMultiPage";

const Car_Parking_Shades = () => {
  return (
    <div className="font-sans text-gray-800 bg-white">
      <PageTitle title="Car Parking Shades | Ehan Tech Construction & Trading Services Qatar" />

      {/* Hero */}
      <HeroSliderMultiPage
        slides={[
          {
            tag: "Ehan Tech — Parking Shade Specialists",
            title: "Premium<br/><span class='text-[#fbe29f]'>Car Parking Shades</span> Qatar",
            subtitle: "Metal carport shades, tensile fabric shades, aluminium parking structures & custom shade solutions for villas, compounds, commercial lots & public parking areas across Qatar.",
            bg: "bg-gradient-to-br from-maroon to-maroon-deep",
            buttonText: "Get Free Quote",
            buttonLink: "https://wa.me/97450755702",
            secondButtonText: "Our Services",
            secondButtonLink: "#services",
          },
          {
            tag: "UV Protection • Premium Materials",
            title: "Protect Your Vehicle<br/><span class='text-[#fbe29f]'>From the Heat</span>",
            subtitle: "Steel, aluminium & tensile fabric carports — UV-blocking, weather-resistant, precision-fabricated and professionally installed for Qatar's extreme climate.",
            bg: "bg-gradient-to-br from-[#0b0c10] to-[#1a1c23]",
            buttonText: "View Our Work",
            buttonLink: "/gallery",
            secondButtonText: "Contact Us",
            secondButtonLink: "/contact",
          },
          {
            tag: "Free site visit • Written quotation",
            title: "Villa to Commercial<br/><span class='text-[#fbe29f]'>Shade Solutions</span>",
            subtitle: "Residential carports, compound parking, hotel & mall parking shades, school & mosque shade structures, fabric replacement & maintenance — complete parking shade services.",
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
          Premium Car Parking Shades <span className="text-maroon">in Qatar</span>
        </h2>
        <p className="text-gray-500 text-base md:text-lg max-w-4xl mx-auto leading-relaxed">
          Ehan Tech provides complete car parking shade solutions in Qatar. We specialize in metal carport shades, tensile fabric shades, aluminium parking shades, and custom shade structures for villas, compounds, commercial lots, and public parking areas.
        </p>
      </section>

      {/* Features */}
      <section className="bg-cream py-12 md:py-16 px-5 sm:px-6" id="services">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 text-center">
          {[
            { icon: <FaCar size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Metal Carport Shades", desc: "Durable steel & aluminium carport structures for long-term use." },
            { icon: <FaSun size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Tensile Fabric Shades", desc: "Modern tensile fabric shades with UV protection coating." },
            { icon: <FaBuilding size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Aluminium Shades", desc: "Lightweight aluminium parking shades, rust-proof & strong." },
            { icon: <FaHammer size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Custom Structures", desc: "Bespoke parking shade designs for any space or requirement." },
            { icon: <FaShieldAlt size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "UV Protection", desc: "High-quality UV-blocking materials for maximum protection." },
            { icon: <FaTools size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Expert Fabrication", desc: "Professional design, cutting & welding for perfect fitment." },
            { icon: <FaRulerCombined size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Precision Installation", desc: "Accurate measurement and professional on-site installation." },
            { icon: <FaHardHat size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Commercial Lots", desc: "Large-scale shading for commercial & public parking areas." },
            { icon: <FaHardHat size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Villa Parking", desc: "Elegant parking shades for villas & residential compounds." },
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

export default Car_Parking_Shades;
