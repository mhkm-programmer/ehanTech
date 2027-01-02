import { FaCar, FaBuilding, FaTools, FaShieldAlt, FaRulerCombined, FaHammer, FaSun, FaHardHat, FaWarehouse } from "react-icons/fa";
import WorkPhotos from "../../reusable/WorkPhotos";
import PageTitle from "../../reusable/PageTitle";
import ParallaxSection from "../../reusable/Parallax";

const Parking_Shades = () => {
  return (
    <div className="font-sans text-gray-800 bg-white">
      <PageTitle title="Parking Shades | Ehan Tech Qatar" />

      {/* Hero */}
      <ParallaxSection
        title="Parking Shades Qatar"
        subTitle="Protect Your Vehicles. Premium Quality. Delivered Across Qatar."
      />

      {/* Intro */}
      <section className="max-w-7xl mx-auto px-5 sm:px-6 py-12 md:py-20 text-center">
        <span className="text-maroon text-xs font-bold uppercase tracking-[0.25em]">Ehan Tech</span>
        <h2 className="text-2xl md:text-5xl font-black text-gray-900 mt-3 md:mt-4 mb-4 md:mb-6 leading-tight">
          Premium Parking Shades <span className="text-maroon">in Qatar</span>
        </h2>
        <p className="text-gray-500 text-base md:text-lg max-w-4xl mx-auto leading-relaxed">
          Ehan Tech provides complete parking shade solutions in Qatar. We specialize in car parking shades, metal carports, tensile fabric shades, aluminium parking structures, and custom shade solutions for villas, compounds, commercial lots, and public parking areas.
        </p>
      </section>

      {/* Features */}
      <section className="bg-cream py-12 md:py-16 px-5 sm:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 text-center">
          {[
            { icon: <FaCar size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Car Parking Shades", desc: "Durable shade structures to protect vehicles from sun." },
            { icon: <FaHammer size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Metal Carports", desc: "Steel & aluminium carport structures for long-term use." },
            { icon: <FaSun size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Tensile Fabric Shades", desc: "Modern fabric shades with UV protection coating." },
            { icon: <FaBuilding size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Aluminium Shades", desc: "Lightweight, rust-proof aluminium parking shades." },
            { icon: <FaWarehouse size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Commercial Shades", desc: "Large-scale shading for commercial & public lots." },
            { icon: <FaTools size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Custom Fabrication", desc: "Bespoke parking shades designed for your space." },
            { icon: <FaRulerCombined size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Precision Installation", desc: "Accurate measurement & professional installation." },
            { icon: <FaShieldAlt size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "UV Protection", desc: "UV-blocking materials for maximum vehicle protection." },
            { icon: <FaHardHat size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Villa Shades", desc: "Elegant parking shades for villas & residential compounds." },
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

export default Parking_Shades;
