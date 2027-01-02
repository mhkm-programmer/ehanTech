import { FaWarehouse, FaHome, FaUmbrella, FaShieldAlt, FaTools, FaRulerCombined, FaChair, FaHardHat, FaCampground } from "react-icons/fa";
import WorkPhotos from "../../reusable/WorkPhotos";
import PageTitle from "../../reusable/PageTitle";
import ParallaxSection from "../../reusable/Parallax";

const Tent_Making_Installation = () => {
  return (
    <div className="font-sans text-gray-800 bg-white">
      <PageTitle title="Tent Making & Installation | Ehan Tech Qatar" />

      {/* Hero */}
      <ParallaxSection
        title="Tent Making & Installation Qatar"
        subTitle="Custom Tents. Premium Quality. Delivered Across Qatar."
      />

      {/* Intro */}
      <section className="max-w-7xl mx-auto px-5 sm:px-6 py-12 md:py-20 text-center">
        <span className="text-maroon text-xs font-bold uppercase tracking-[0.25em]">Ehan Tech</span>
        <h2 className="text-2xl md:text-5xl font-black text-gray-900 mt-3 md:mt-4 mb-4 md:mb-6 leading-tight">
          Expert Tent Making & Installation <span className="text-maroon">in Qatar</span>
        </h2>
        <p className="text-gray-500 text-base md:text-lg max-w-4xl mx-auto leading-relaxed">
          Ehan Tech provides complete tent making and installation services in Qatar. We specialize in custom tent fabrication, majlis tents, event tents, warehouse tents, and shade structures for residential, commercial, and event spaces.
        </p>
      </section>

      {/* Features */}
      <section className="bg-cream py-12 md:py-16 px-5 sm:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 text-center">
          {[
            { icon: <FaWarehouse size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Custom Tent Fabrication", desc: "Bespoke tents designed & fabricated to your requirements." },
            { icon: <FaHome size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Majlis Tents", desc: "Luxury Arabic majlis tents with AC & premium furnishings." },
            { icon: <FaUmbrella size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Event Tents", desc: "Large-scale tents for weddings, galas & exhibitions." },
            { icon: <FaCampground size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Warehouse Tents", desc: "Heavy-duty industrial tents for storage & logistics." },
            { icon: <FaChair size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Outdoor Tents", desc: "Garden, poolside & outdoor event tent solutions." },
            { icon: <FaTools size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Custom Sizes", desc: "Tents manufactured to any size or specification." },
            { icon: <FaRulerCombined size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Site Measurement", desc: "Professional on-site measurement & assessment." },
            { icon: <FaShieldAlt size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Weather Resistant", desc: "Durable materials built for Qatar's climate." },
            { icon: <FaHardHat size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Professional Installation", desc: "Expert installation by experienced technicians." },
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

export default Tent_Making_Installation;
