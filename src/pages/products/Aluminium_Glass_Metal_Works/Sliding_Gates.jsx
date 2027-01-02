import { FaBuilding, FaShieldAlt, FaTools, FaRulerCombined, FaHammer, FaLock, FaHardHat, FaCar, FaArrowsAltH } from "react-icons/fa";
import WorkPhotos from "../../reusable/WorkPhotos";
import PageTitle from "../../reusable/PageTitle";
import HeroSliderMultiPage from "../../reusable/HeroSliderMultiPage";

const Sliding_Gates = () => {
  return (
    <div className="font-sans text-gray-800 bg-white">
      <PageTitle title="Sliding Gates | Ehan Tech Construction & Trading Services Qatar" />

      {/* Hero */}
      <HeroSliderMultiPage
        slides={[
          {
            tag: "Ehan Tech — Sliding Gate Specialists",
            title: "Premium<br/><span class='text-[#fbe29f]'>Sliding Gates</span> Qatar",
            subtitle: "Manual sliding gates, automatic sliding gates, cantilever gates & custom sliding gate systems for villas, compounds and commercial properties across Qatar.",
            bg: "bg-gradient-to-br from-maroon to-maroon-deep",
            buttonText: "Get Free Quote",
            buttonLink: "https://wa.me/97450755702",
            secondButtonText: "Our Services",
            secondButtonLink: "#services",
          },
          {
            tag: "Track & Trackless • Remote Control Access",
            title: "Smooth & Secure<br/><span class='text-[#fbe29f]'>Gate Solutions</span>",
            subtitle: "Cantilever, track, security & parking sliding gates — built with premium steel, precision-fabricated and professionally installed.",
            bg: "bg-gradient-to-br from-[#0b0c10] to-[#1a1c23]",
            buttonText: "View Our Work",
            buttonLink: "/gallery",
            secondButtonText: "Contact Us",
            secondButtonLink: "/contact",
          },
          {
            tag: "Free site visit • Written quotation",
            title: "Every Gate<br/><span class='text-[#fbe29f]'>Built to Last</span>",
            subtitle: "Villa & compound sliding gates, commercial & industrial sliding gates, motor installation, gate automation & complete sliding gate repair services.",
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
          Premium Sliding Gates <span className="text-maroon">in Qatar</span>
        </h2>
        <p className="text-gray-500 text-base md:text-lg max-w-4xl mx-auto leading-relaxed">
          Ehan Tech provides complete sliding gate solutions in Qatar. We specialize in manual sliding gates, automatic sliding gates, cantilever gates, and custom sliding gate systems for villas, compounds, and commercial properties.
        </p>
      </section>

      {/* Features */}
      <section className="bg-cream py-12 md:py-16 px-5 sm:px-6" id="services">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 text-center">
          {[
            { icon: <FaArrowsAltH size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Manual Sliding Gates", desc: "Smooth manual sliding gates for residential use." },
            { icon: <FaLock size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Automatic Sliding Gates", desc: "Motorized sliding gates with remote control access." },
            { icon: <FaHammer size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Cantilever Gates", desc: "Track-less cantilever sliding gates for modern entrances." },
            { icon: <FaShieldAlt size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Security Gates", desc: "Heavy-duty sliding gates for maximum property security." },
            { icon: <FaCar size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Parking Sliding Gates", desc: "Sliding gate systems for parking lots & garages." },
            { icon: <FaTools size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Custom Fabrication", desc: "Bespoke sliding gates made to your dimensions." },
            { icon: <FaRulerCombined size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Precision Fitting", desc: "Accurate measurement and professional installation." },
            { icon: <FaBuilding size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Commercial Gates", desc: "Heavy-duty sliding gates for industrial & commercial use." },
            { icon: <FaHardHat size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Gate Automation", desc: "Motor, rail & control system installation." },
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

export default Sliding_Gates;
