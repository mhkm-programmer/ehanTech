import { FaBorderAll, FaBuilding, FaTools, FaShieldAlt, FaRulerCombined, FaHammer, FaTree, FaHardHat, FaThLarge } from "react-icons/fa";
import WorkPhotos from "../../reusable/WorkPhotos";
import PageTitle from "../../reusable/PageTitle";
import ParallaxSection from "../../reusable/Parallax";

const Parquet_Flooring = () => {
  return (
    <div className="font-sans text-gray-800 bg-white">
      <PageTitle title="Parquet Flooring | Ehan Tech Qatar" />

      {/* Hero */}
      <ParallaxSection
        title="Parquet Flooring Qatar"
        subTitle="Elegant Wood. Premium Quality. Delivered Across Qatar."
      />

      {/* Intro */}
      <section className="max-w-7xl mx-auto px-5 sm:px-6 py-12 md:py-20 text-center">
        <span className="text-maroon text-xs font-bold uppercase tracking-[0.25em]">Ehan Tech</span>
        <h2 className="text-2xl md:text-5xl font-black text-gray-900 mt-3 md:mt-4 mb-4 md:mb-6 leading-tight">
          Premium Parquet Flooring <span className="text-maroon">in Qatar</span>
        </h2>
        <p className="text-gray-500 text-base md:text-lg max-w-4xl mx-auto leading-relaxed">
          Ehan Tech provides complete parquet flooring solutions in Qatar. We specialize in wooden parquet flooring, engineered wood flooring, herringbone patterns, and custom wood floor installation for villas, offices, hotels, and luxury residences.
        </p>
      </section>

      {/* Features */}
      <section className="bg-cream py-12 md:py-16 px-5 sm:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 text-center">
          {[
            { icon: <FaThLarge size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Wooden Parquet", desc: "Premium solid wood parquet for elegant interiors." },
            { icon: <FaTree size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Engineered Wood", desc: "Stable engineered wood flooring for Qatar's climate." },
            { icon: <FaHammer size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Herringbone Pattern", desc: "Classic herringbone & chevron parquet patterns." },
            { icon: <FaBorderAll size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Custom Designs", desc: "Bespoke parquet patterns made to order." },
            { icon: <FaBuilding size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Commercial Parquet", desc: "Durable wood flooring for hotels & offices." },
            { icon: <FaTools size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Professional Installation", desc: "Expert fitting by experienced wood floor specialists." },
            { icon: <FaRulerCombined size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Precision Cutting", desc: "Custom cutting for perfect fit around obstacles." },
            { icon: <FaShieldAlt size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Sealing & Finishing", desc: "Protective sealing & finishing for long life." },
            { icon: <FaHardHat size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Restoration", desc: "Parquet sanding, polishing & restoration services." },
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

export default Parquet_Flooring;
