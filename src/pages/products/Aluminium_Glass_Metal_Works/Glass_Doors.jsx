import { FaDoorOpen, FaBuilding, FaGlassMartini, FaShieldAlt, FaTools, FaRulerCombined, FaEye, FaLock, FaWindowRestore } from "react-icons/fa";
import WorkPhotos from "../../reusable/WorkPhotos";
import PageTitle from "../../reusable/PageTitle";
import HeroSliderMultiPage from "../../reusable/HeroSliderMultiPage";

const Glass_Doors = () => {
  return (
    <div className="font-sans text-gray-800 bg-white">
      <PageTitle title="Glass Doors | Ehan Tech Construction & Trading Services Qatar" />

      {/* Hero */}
      <HeroSliderMultiPage
        slides={[
          {
            tag: "Ehan Tech — Glass Door Specialists",
            title: "Premium<br/><span class='text-[#fbe29f]'>Glass Doors</span> Qatar",
            subtitle: "Sliding glass doors, swing doors, frameless systems, automatic doors & custom glass solutions for villas, offices, and commercial properties across Qatar.",
            bg: "bg-gradient-to-br from-maroon to-maroon-deep",
            buttonText: "Get Free Quote",
            buttonLink: "https://wa.me/97450755702",
            secondButtonText: "Our Services",
            secondButtonLink: "#services",
          },
          {
            tag: "Tempered & Laminated Safety Glass",
            title: "Elegant & Modern<br/><span class='text-[#fbe29f]'>Glass Solutions</span>",
            subtitle: "Patio, entrance, balcony, shower & commercial glass doors — custom made with premium safety glass and expert precision installation.",
            bg: "bg-gradient-to-br from-[#0b0c10] to-[#1a1c23]",
            buttonText: "View Our Work",
            buttonLink: "/gallery",
            secondButtonText: "Contact Us",
            secondButtonLink: "/contact",
          },
          {
            tag: "Free site visit • Written quotation",
            title: "Every Door<br/><span class='text-[#fbe29f]'>Built for Safety</span>",
            subtitle: "Heavy-duty commercial glass doors, sensor-activated automatic doors, frameless designs & complete glass door repair and replacement services.",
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
          Premium Glass Doors <span className="text-maroon">in Qatar</span>
        </h2>
        <p className="text-gray-500 text-base md:text-lg max-w-4xl mx-auto leading-relaxed">
          Ehan Tech provides complete glass door solutions in Qatar. We specialize in sliding glass doors, swing glass doors, framed & frameless glass doors for villas, offices, shops, and commercial properties.
        </p>
      </section>

      {/* Features */}
      <section className="bg-cream py-12 md:py-16 px-5 sm:px-6" id="services">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 text-center">
          {[
            { icon: <FaDoorOpen size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Sliding Glass Doors", desc: "Smooth-glide glass doors for patios, balconies & entrances." },
            { icon: <FaGlassMartini size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Swing Glass Doors", desc: "Elegant hinged glass doors for interiors & exteriors." },
            { icon: <FaEye size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Frameless Glass Doors", desc: "Sleek frameless glass doors for a modern minimalist look." },
            { icon: <FaBuilding size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Commercial Glass Doors", desc: "Heavy-duty glass doors for shops, offices & hotels." },
            { icon: <FaLock size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Automatic Glass Doors", desc: "Sensor-activated automatic glass doors for commercial use." },
            { icon: <FaTools size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Custom Glass Doors", desc: "Bespoke glass doors made to your exact specifications." },
            { icon: <FaRulerCombined size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Precision Fitting", desc: "Accurate measurement and professional installation." },
            { icon: <FaShieldAlt size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Safety Glass", desc: "Tempered & laminated safety glass for all doors." },
            { icon: <FaWindowRestore size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Door Repair", desc: "Expert repair & replacement for all glass door types." },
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

export default Glass_Doors;
