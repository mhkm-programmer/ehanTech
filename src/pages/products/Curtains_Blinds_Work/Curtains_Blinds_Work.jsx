import { FaBed, FaBuilding, FaEye, FaTools, FaHotel, FaSun, FaEyeSlash, FaCheckCircle, FaHardHat, FaWindowRestore } from "react-icons/fa";
import WorkPhotos from "../../reusable/WorkPhotos";
import PageTitle from "../../reusable/PageTitle";
import ParallaxSection from "../../reusable/Parallax";

const Curtains_Blinds_Work = () => {
  return (
    <div className="font-sans text-gray-800 bg-white">
      <PageTitle title="Curtains & Blinds | Ehan Tech Qatar" />

      <ParallaxSection
        title="Curtains & Blinds Qatar"
        subTitle="Premium Window Treatments. Expert Installation. Delivered Across Qatar."
      />

      <section className="max-w-7xl mx-auto px-5 sm:px-6 py-12 md:py-20 text-center">
        <span className="text-maroon text-xs font-bold uppercase tracking-[0.25em]">Ehan Tech</span>
        <h2 className="text-2xl md:text-5xl font-black text-gray-900 mt-3 md:mt-4 mb-4 md:mb-6 leading-tight">
          Premium Curtains & Blinds <span className="text-maroon">in Qatar</span>
        </h2>
        <p className="text-gray-500 text-base md:text-lg max-w-4xl mx-auto leading-relaxed">
          Ehan Tech provides complete curtains and blinds solutions in Qatar. We specialize in blackout curtains, bedroom curtains, living room drapes, office curtains, hotel curtains, roller blinds, venetian blinds, and custom window treatments.
        </p>
      </section>

      <section className="bg-cream py-12 md:py-16 px-5 sm:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 text-center">
          {[
            { icon: <FaBed size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Blackout Curtains", desc: "100% light-blocking for bedrooms & media rooms." },
            { icon: <FaEye size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Living Room Curtains", desc: "Stylish drapes that add sophistication to any space." },
            { icon: <FaBuilding size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Office Curtains", desc: "Professional window treatments for corporate offices." },
            { icon: <FaHotel size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Hotel Curtains", desc: "Premium fire-retardant curtains for hospitality." },
            { icon: <FaWindowRestore size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Wave Curtains", desc: "Modern wave-pleat curtains with clean lines." },
            { icon: <FaEyeSlash size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Roller Blinds", desc: "Minimalist blinds for modern homes & offices." },
            { icon: <FaSun size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Venetian Blinds", desc: "Adjustable wooden & aluminium blinds." },
            { icon: <FaTools size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Custom Curtains", desc: "Bespoke curtains made to your measurements." },
            { icon: <FaHardHat size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Expert Installation", desc: "Professional fitting & installation." },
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
            <h2 className="text-2xl md:text-4xl font-black text-gray-900 mt-4">Curtains & Blinds Services</h2>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {["Blackout Curtains","Bedroom Curtains","Living Room Curtains","Office Curtains","Hotel Curtains","Wave Curtains","Roller Blinds","Venetian Blinds","Vertical Blinds","Motorized Blinds","Custom Curtains","Curtain Repair","Blinds Repair","Track Installation","Rod Installation","Free Measurement","Free Consultation","Window Treatment"].slice(0, 8).map((s, i) => (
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

export default Curtains_Blinds_Work;
