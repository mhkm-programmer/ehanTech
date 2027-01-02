import { FaBuilding, FaShieldAlt, FaTools, FaRulerCombined, FaLock, FaHardHat, FaCar, FaWifi, FaDoorOpen } from "react-icons/fa";
import WorkPhotos from "../../reusable/WorkPhotos";
import PageTitle from "../../reusable/PageTitle";
import HeroSliderMultiPage from "../../reusable/HeroSliderMultiPage";

const Automatic_Gates = () => {
  return (
    <div className="font-sans text-gray-800 bg-white">
      <PageTitle title="Automatic Gates | Ehan Tech Construction & Trading Services Qatar" />

      {/* Hero */}
      <HeroSliderMultiPage
        slides={[
          {
            tag: "Ehan Tech — Automatic Gate Specialists",
            title: "Smart<br/><span class='text-[#fbe29f]'>Automatic Gates</span> Qatar",
            subtitle: "Motorized sliding gates, swing gates, barrier gates, access control systems & smart gate automation for villas, compounds and commercial properties across Qatar.",
            bg: "bg-gradient-to-br from-maroon to-maroon-deep",
            buttonText: "Get Free Quote",
            buttonLink: "https://wa.me/97450755702",
            secondButtonText: "Our Services",
            secondButtonLink: "#services",
          },
          {
            tag: "Remote • Keypad • Fingerprint Access",
            title: "Automated Entry<br/><span class='text-[#fbe29f]'>Solutions</span>",
            subtitle: "BFT, FAAC, CAME & premium gate motors — sliding, swing, barrier & boom gates with remote, card, keypad & biometric access control.",
            bg: "bg-gradient-to-br from-[#0b0c10] to-[#1a1c23]",
            buttonText: "View Our Work",
            buttonLink: "/gallery",
            secondButtonText: "Contact Us",
            secondButtonLink: "/contact",
          },
          {
            tag: "Free site visit • Written quotation",
            title: "Secure &<br/><span class='text-[#fbe29f]'>Convenient</span> Gates",
            subtitle: "Villa gate automation, compound entry systems, parking barriers, CCTV integration, intercom systems & 24/7 emergency gate repair — complete gate solutions for Qatar.",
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
          Premium Automatic Gates <span className="text-maroon">in Qatar</span>
        </h2>
        <p className="text-gray-500 text-base md:text-lg max-w-4xl mx-auto leading-relaxed">
          Ehan Tech provides complete automatic gate solutions in Qatar. We specialize in automatic sliding gates, automatic swing gates, barrier gates, access control systems, and smart gate automation for villas, compounds, and commercial properties.
        </p>
      </section>

      {/* Features */}
      <section className="bg-cream py-12 md:py-16 px-5 sm:px-6" id="services">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 text-center">
          {[
            { icon: <FaLock size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Auto Sliding Gates", desc: "Motorized sliding gates with remote & sensor access." },
            { icon: <FaDoorOpen size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Auto Swing Gates", desc: "Automatic swing gates for villas & compounds." },
            { icon: <FaCar size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Barrier Gates", desc: "Barrier arm gates for parking & access control." },
            { icon: <FaWifi size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Access Control", desc: "Keypad, card, fingerprint & remote access systems." },
            { icon: <FaShieldAlt size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Security Systems", desc: "Integrated security with CCTV & intercom." },
            { icon: <FaTools size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Gate Motors", desc: "High-quality gate motors from leading brands." },
            { icon: <FaRulerCombined size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Custom Fabrication", desc: "Bespoke automatic gates made to your specs." },
            { icon: <FaBuilding size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Commercial Systems", desc: "Heavy-duty automation for commercial use." },
            { icon: <FaHardHat size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Installation & Service", desc: "Professional installation & maintenance." },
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

export default Automatic_Gates;
