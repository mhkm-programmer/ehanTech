import { FaBlind, FaBuilding, FaTools, FaShieldAlt, FaRulerCombined, FaSun, FaEyeSlash, FaCheckCircle, FaHardHat, FaWindowRestore } from "react-icons/fa";
import WorkPhotos from "../../reusable/WorkPhotos";
import PageTitle from "../../reusable/PageTitle";
import ParallaxSection from "../../reusable/Parallax";

const Vertical_Blinds = () => {
  return (
    <div className="font-sans text-gray-800 bg-white">
      <PageTitle title="Vertical Blinds | Ehan Tech Qatar" />

      <ParallaxSection
        title="Vertical Blinds Qatar"
        subTitle="Practical Blinds. Modern Style. Delivered Across Qatar."
      />

      <section className="max-w-7xl mx-auto px-5 sm:px-6 py-12 md:py-20 text-center">
        <span className="text-maroon text-xs font-bold uppercase tracking-[0.25em]">Ehan Tech</span>
        <h2 className="text-2xl md:text-5xl font-black text-gray-900 mt-3 md:mt-4 mb-4 md:mb-6 leading-tight">
          Premium Vertical Blinds <span className="text-maroon">in Qatar</span>
        </h2>
        <p className="text-gray-500 text-base md:text-lg max-w-4xl mx-auto leading-relaxed">
          Ehan Tech provides complete vertical blind solutions in Qatar. We specialize in fabric vertical blinds, PVC vertical blinds, blackout vertical blinds, and custom vertical blinds for offices, hotels, villas, and commercial spaces.
        </p>
      </section>

      <section className="bg-cream py-12 md:py-16 px-5 sm:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 text-center">
          {[
            { icon: <FaBlind size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Vertical Blinds", desc: "Practical vertical blinds for large windows & doors." },
            { icon: <FaEyeSlash size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Blackout Vertical", desc: "Light-blocking vertical blinds for privacy." },
            { icon: <FaSun size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Sunscreen Vertical", desc: "UV-protected vertical blinds for sun control." },
            { icon: <FaBuilding size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Office Vertical", desc: "Professional vertical blinds for corporate offices." },
            { icon: <FaWindowRestore size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Sliding Door Blinds", desc: "Perfect for patio & sliding glass doors." },
            { icon: <FaTools size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Custom Made", desc: "Bespoke vertical blinds to your size." },
            { icon: <FaRulerCombined size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Free Measurement", desc: "Professional on-site measurement." },
            { icon: <FaShieldAlt size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Quality Materials", desc: "Premium fabric & PVC materials." },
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
            <h2 className="text-2xl md:text-4xl font-black text-gray-900 mt-4">Vertical Blind Services</h2>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {["Fabric Vertical Blinds","PVC Vertical Blinds","Blackout Vertical Blinds","Sunscreen Vertical Blinds","Office Vertical Blinds","Hotel Vertical Blinds","Villa Vertical Blinds","Sliding Door Blinds","Patio Door Blinds","Large Window Blinds","Custom Vertical Blinds","Vertical Blind Repair","Slat Replacement","Track Repair","Chain Replacement","Free Measurement","Free Consultation","Vertical Blind Solutions"].slice(0, 8).map((s, i) => (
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

export default Vertical_Blinds;
