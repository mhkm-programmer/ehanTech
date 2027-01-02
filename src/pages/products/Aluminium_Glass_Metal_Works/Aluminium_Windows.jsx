import { FaDoorOpen, FaBuilding, FaGlassMartini, FaShieldAlt, FaTools, FaRulerCombined, FaHammer, FaSun, FaWindowRestore } from "react-icons/fa";
import WorkPhotos from "../../reusable/WorkPhotos";
import PageTitle from "../../reusable/PageTitle";
import HeroSliderMultiPage from "../../reusable/HeroSliderMultiPage";

const Aluminium_Windows = () => {
  return (
    <div className="font-sans text-gray-800 bg-white">
      <PageTitle title="Aluminium Windows | Ehan Tech Construction & Trading Services Qatar" />

      {/* Hero */}
      <HeroSliderMultiPage
        slides={[
          {
            tag: "Ehan Tech — Aluminium Window Specialists",
            title: "Premium<br/><span class='text-[#fbe29f]'>Aluminium Windows</span> Qatar",
            subtitle: "Sliding windows, casement windows, double-glazed windows, tinted glass & custom aluminium solutions for villas, offices and commercial properties across Qatar.",
            bg: "bg-gradient-to-br from-maroon to-maroon-deep",
            buttonText: "Get Free Quote",
            buttonLink: "https://wa.me/97450755702",
            secondButtonText: "Our Services",
            secondButtonLink: "#services",
          },
          {
            tag: "Energy Efficient • Thermal Break Technology",
            title: "Comfort &<br/><span class='text-[#fbe29f]'>Style Combined</span>",
            subtitle: "Double-glazed, tinted, bay, awning & fixed windows — precision-made with premium aluminium profiles and expert installation.",
            bg: "bg-gradient-to-br from-[#0b0c10] to-[#1a1c23]",
            buttonText: "View Our Work",
            buttonLink: "/gallery",
            secondButtonText: "Contact Us",
            secondButtonLink: "/contact",
          },
          {
            tag: "Free site visit • Written quotation",
            title: "Every Window<br/><span class='text-[#fbe29f]'>Built to Last</span>",
            subtitle: "Security windows, thermal break systems, window repair, glass replacement, handle & lock services — complete aluminium window solutions for Qatar.",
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
          Premium Aluminium Windows <span className="text-maroon">in Qatar</span>
        </h2>
        <p className="text-gray-500 text-base md:text-lg max-w-4xl mx-auto leading-relaxed">
          Ehan Tech provides complete aluminium window solutions in Qatar. We specialize in sliding windows, casement windows, double-glazed windows, and custom aluminium windows for villas, offices, and commercial properties.
        </p>
      </section>

      {/* Features */}
      <section className="bg-cream py-12 md:py-16 px-5 sm:px-6" id="services">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 text-center">
          {[
            { icon: <FaWindowRestore size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Sliding Windows", desc: "Smooth-glide aluminium sliding windows for modern homes." },
            { icon: <FaDoorOpen size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Casement Windows", desc: "Classic hinged casement windows with secure locking." },
            { icon: <FaBuilding size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Double Glazed", desc: "Energy-efficient double-glazed windows for insulation." },
            { icon: <FaSun size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Tinted Windows", desc: "UV-protected tinted windows for heat reduction." },
            { icon: <FaGlassMartini size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Fixed Windows", desc: "Fixed glass windows for facades and feature walls." },
            { icon: <FaHammer size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Custom Windows", desc: "Bespoke aluminium windows made to any size." },
            { icon: <FaRulerCombined size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Accurate Fitting", desc: "Precision measurement and professional installation." },
            { icon: <FaTools size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Window Repair", desc: "Expert repair & replacement for all window types." },
            { icon: <FaShieldAlt size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Thermal Break", desc: "Energy-efficient thermal break technology." },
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

export default Aluminium_Windows;
