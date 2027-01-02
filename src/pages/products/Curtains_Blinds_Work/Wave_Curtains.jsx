import { FaWindowRestore, FaBuilding, FaTools, FaShieldAlt, FaRulerCombined, FaStar, FaEye, FaCheckCircle, FaHardHat, FaWaveSquare } from "react-icons/fa";
import WorkPhotos from "../../reusable/WorkPhotos";
import PageTitle from "../../reusable/PageTitle";
import ParallaxSection from "../../reusable/Parallax";

const Wave_Curtains = () => {
  return (
    <div className="font-sans text-gray-800 bg-white">
      <PageTitle title="Wave Curtains | Ehan Tech Qatar" />

      <ParallaxSection
        title="Wave Curtains Qatar"
        subTitle="Modern Waves. Clean Lines. Delivered Across Qatar."
      />

      <section className="max-w-7xl mx-auto px-5 sm:px-6 py-12 md:py-20 text-center">
        <span className="text-maroon text-xs font-bold uppercase tracking-[0.25em]">Ehan Tech</span>
        <h2 className="text-2xl md:text-5xl font-black text-gray-900 mt-3 md:mt-4 mb-4 md:mb-6 leading-tight">
          Premium Wave Curtains <span className="text-maroon">in Qatar</span>
        </h2>
        <p className="text-gray-500 text-base md:text-lg max-w-4xl mx-auto leading-relaxed">
          Ehan Tech provides complete wave curtain solutions in Qatar. We specialize in modern wave-pleat curtains, wave fold drapes, ripple fold curtains, and custom wave curtains for villas, hotels, offices, and contemporary interiors.
        </p>
      </section>

      <section className="bg-cream py-12 md:py-16 px-5 sm:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 text-center">
          {[
            { icon: <FaWaveSquare size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Wave Pleat Curtains", desc: "Modern wave-pleat design for clean architectural lines." },
            { icon: <FaWindowRestore size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Ripple Fold", desc: "Ripple fold curtains for contemporary spaces." },
            { icon: <FaEye size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Sheer Waves", desc: "Light sheer wave curtains for soft elegance." },
            { icon: <FaStar size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Blackout Waves", desc: "Wave curtains with blackout lining." },
            { icon: <FaBuilding size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Commercial Waves", desc: "Wave curtains for hotels & offices." },
            { icon: <FaTools size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Custom Made", desc: "Bespoke wave curtains to your size." },
            { icon: <FaRulerCombined size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Free Measurement", desc: "Professional on-site measurement." },
            { icon: <FaShieldAlt size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Quality Fabrics", desc: "Premium wave curtain materials." },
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
            <h2 className="text-2xl md:text-4xl font-black text-gray-900 mt-4">Wave Curtain Services</h2>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {["Wave Pleat Curtains","Ripple Fold Curtains","Sheer Wave Curtains","Blackout Wave Curtains","Villa Wave Curtains","Hotel Wave Curtains","Office Wave Curtains","Living Room Waves","Bedroom Waves","Custom Wave Curtains","Wave Track System","Wave Repair","Track Installation","Free Measurement","Free Consultation","Wave Curtain Fabrics","Motorized Waves","Wave Solutions"].slice(0, 8).map((s, i) => (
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

export default Wave_Curtains;
