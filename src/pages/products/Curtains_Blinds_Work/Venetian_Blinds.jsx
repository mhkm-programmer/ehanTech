import { FaBlind, FaBuilding, FaTools, FaShieldAlt, FaRulerCombined, FaSun, FaTree, FaCheckCircle, FaHardHat, FaWindowRestore } from "react-icons/fa";
import WorkPhotos from "../../reusable/WorkPhotos";
import PageTitle from "../../reusable/PageTitle";
import ParallaxSection from "../../reusable/Parallax";

const Venetian_Blinds = () => {
  return (
    <div className="font-sans text-gray-800 bg-white">
      <PageTitle title="Venetian Blinds | Ehan Tech Qatar" />

      <ParallaxSection
        title="Venetian Blinds Qatar"
        subTitle="Classic Elegance. Modern Control. Delivered Across Qatar."
      />

      <section className="max-w-7xl mx-auto px-5 sm:px-6 py-12 md:py-20 text-center">
        <span className="text-maroon text-xs font-bold uppercase tracking-[0.25em]">Ehan Tech</span>
        <h2 className="text-2xl md:text-5xl font-black text-gray-900 mt-3 md:mt-4 mb-4 md:mb-6 leading-tight">
          Premium Venetian Blinds <span className="text-maroon">in Qatar</span>
        </h2>
        <p className="text-gray-500 text-base md:text-lg max-w-4xl mx-auto leading-relaxed">
          Ehan Tech provides complete venetian blind solutions in Qatar. We specialize in aluminium venetian blinds, wooden venetian blinds, blackout venetian blinds, and custom venetian blinds for homes, offices, hotels, and commercial spaces.
        </p>
      </section>

      <section className="bg-cream py-12 md:py-16 px-5 sm:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 text-center">
          {[
            { icon: <FaBlind size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Aluminium Venetian", desc: "Lightweight aluminium slats for modern interiors." },
            { icon: <FaTree size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Wooden Venetian", desc: "Premium wooden slats for warm, elegant look." },
            { icon: <FaSun size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Blackout Venetian", desc: "Light-control venetian blinds for privacy." },
            { icon: <FaBuilding size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Office Venetian", desc: "Professional venetian blinds for corporate offices." },
            { icon: <FaWindowRestore size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Custom Venetian", desc: "Bespoke venetian blinds to your size & color." },
            { icon: <FaTools size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Custom Made", desc: "Made to your exact measurements." },
            { icon: <FaRulerCombined size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Free Measurement", desc: "Professional on-site measurement." },
            { icon: <FaShieldAlt size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Quality Materials", desc: "Premium aluminium & wood materials." },
            { icon: <FaHardHat size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Expert Installation", desc: "Professional fitting by experts." },
          ].slice(0, 6).map(({ icon, title, desc }, i) => (
            <div key={i} className="bg-white p-3 sm:p-8 rounded-2xl shadow-md hover:shadow-xl hover:-translate-y-1 transition-all border border-gray-100">
              {icon}
              <h3 className="text-sm sm:text-lg font-bold text-gray-900 sm:mb-2">{title}</h3>
              <p className="hidden sm:block text-gray-500 text-sm">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="py-14 md:py-20 px-5 sm:px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-6 md:mb-12">
            <span className="text-maroon text-xs font-bold uppercase tracking-[0.25em]">Our Services</span>
            <h2 className="text-2xl md:text-4xl font-black text-gray-900 mt-4">Venetian Blind Services</h2>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {["Aluminium Venetian Blinds","Wooden Venetian Blinds","Blackout Venetian Blinds","Office Venetian Blinds","Hotel Venetian Blinds","Villa Venetian Blinds","Custom Venetian Blinds","Venetian Blind Repair","Slat Replacement","Tilt Mechanism Repair","String Replacement","Motorized Venetian","Bathroom Venetian","Kitchen Venetian","Free Measurement","Free Consultation","Blind Installation","Venetian Solutions"].slice(0, 8).map((s, i) => (
              <div key={i} className="bg-cream p-3 sm:p-5 rounded-xl hover:shadow-md hover:-translate-y-0.5 transition-all border border-gray-100 flex items-center gap-3">
                <FaCheckCircle className="text-maroon shrink-0" size={18} />
                <span className="font-semibold text-gray-800 text-sm">{s}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <WorkPhotos className="bg-white" />

    </div>
  );
};

export default Venetian_Blinds;
