import { FaBlind, FaBuilding, FaTools, FaShieldAlt, FaRulerCombined, FaSun, FaEyeSlash, FaCheckCircle, FaHardHat, FaWindowRestore } from "react-icons/fa";
import WorkPhotos from "../../reusable/WorkPhotos";
import PageTitle from "../../reusable/PageTitle";
import ParallaxSection from "../../reusable/Parallax";

const Roller_Blinds = () => {
  return (
    <div className="font-sans text-gray-800 bg-white">
      <PageTitle title="Roller Blinds | Ehan Tech Qatar" />

      <ParallaxSection
        title="Roller Blinds Qatar"
        subTitle="Modern Blinds. Clean Design. Delivered Across Qatar."
      />

      <section className="max-w-7xl mx-auto px-5 sm:px-6 py-12 md:py-20 text-center">
        <span className="text-maroon text-xs font-bold uppercase tracking-[0.25em]">Ehan Tech</span>
        <h2 className="text-2xl md:text-5xl font-black text-gray-900 mt-3 md:mt-4 mb-4 md:mb-6 leading-tight">
          Premium Roller Blinds <span className="text-maroon">in Qatar</span>
        </h2>
        <p className="text-gray-500 text-base md:text-lg max-w-4xl mx-auto leading-relaxed">
          Ehan Tech provides complete roller blind solutions in Qatar. We specialize in blackout roller blinds, sunscreen blinds, motorized roller blinds, and custom roller blinds for homes, offices, hotels, and commercial spaces.
        </p>
      </section>

      <section className="bg-cream py-12 md:py-16 px-5 sm:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 text-center">
          {[
            { icon: <FaBlind size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Roller Blinds", desc: "Clean and minimal roller blinds for any space." },
            { icon: <FaEyeSlash size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Blackout Rollers", desc: "Total blackout roller blinds for bedrooms." },
            { icon: <FaSun size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Sunscreen Blinds", desc: "UV-blocking sunscreen roller blinds." },
            { icon: <FaWindowRestore size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Motorized Rollers", desc: "Smart motorized roller blinds with remote." },
            { icon: <FaBuilding size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Commercial Rollers", desc: "Heavy-duty roller blinds for offices." },
            { icon: <FaTools size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Custom Made", desc: "Bespoke roller blinds to your size." },
            { icon: <FaRulerCombined size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Free Measurement", desc: "Professional on-site measurement." },
            { icon: <FaShieldAlt size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Quality Fabrics", desc: "Premium roller blind materials." },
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
            <h2 className="text-2xl md:text-4xl font-black text-gray-900 mt-4">Roller Blind Services</h2>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {["Roller Blinds","Blackout Roller Blinds","Sunscreen Roller Blinds","Motorized Roller Blinds","Remote Control Blinds","Smart Blinds","Battery Operated Blinds","Villa Roller Blinds","Office Roller Blinds","Hotel Roller Blinds","Custom Roller Blinds","Roller Blind Repair","Fabric Replacement","Chain Replacement","Motor Repair","Free Measurement","Free Consultation","Roller Blind Solutions"].slice(0, 8).map((s, i) => (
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

export default Roller_Blinds;
