import { FaBorderAll, FaBuilding, FaTools, FaShieldAlt, FaRulerCombined, FaHammer, FaThLarge, FaHardHat, FaHotel } from "react-icons/fa";
import WorkPhotos from "../../reusable/WorkPhotos";
import PageTitle from "../../reusable/PageTitle";
import ParallaxSection from "../../reusable/Parallax";

const Carpet_Installation = () => {
  return (
    <div className="font-sans text-gray-800 bg-white">
      <PageTitle title="Carpet Installation | Ehan Tech Qatar" />

      {/* Hero */}
      <ParallaxSection
        title="Carpet Installation Qatar"
        subTitle="Premium Carpets. Expert Fitting. Delivered Across Qatar."
      />

      {/* Intro */}
      <section className="max-w-7xl mx-auto px-5 sm:px-6 py-12 md:py-20 text-center">
        <span className="text-maroon text-xs font-bold uppercase tracking-[0.25em]">Ehan Tech</span>
        <h2 className="text-2xl md:text-5xl font-black text-gray-900 mt-3 md:mt-4 mb-4 md:mb-6 leading-tight">
          Expert Carpet Installation <span className="text-maroon">in Qatar</span>
        </h2>
        <p className="text-gray-500 text-base md:text-lg max-w-4xl mx-auto leading-relaxed">
          Ehan Tech provides complete carpet installation services in Qatar. We specialize in broadloom carpet, modular carpet tiles, luxury carpets, and commercial-grade carpet for hotels, offices, villas, and retail spaces.
        </p>
      </section>

      {/* Features */}
      <section className="bg-cream py-12 md:py-16 px-5 sm:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 text-center">
          {[
            { icon: <FaThLarge size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Broadloom Carpet", desc: "Wall-to-wall broadloom carpet for any space." },
            { icon: <FaBorderAll size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Carpet Tiles", desc: "Modular carpet tiles for offices & commercial use." },
            { icon: <FaHotel size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Luxury Carpet", desc: "Premium carpets for hotels, villas & residences." },
            { icon: <FaHammer size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Commercial Carpet", desc: "Heavy-duty carpet for high-traffic areas." },
            { icon: <FaBuilding size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Office Carpet", desc: "Professional carpet solutions for corporate offices." },
            { icon: <FaTools size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Expert Installation", desc: "Professional fitting by experienced carpet installers." },
            { icon: <FaRulerCombined size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Custom Cutting", desc: "Precision cutting for perfect fit around obstacles." },
            { icon: <FaShieldAlt size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Stain Resistant", desc: "Stain-protected carpets for easy maintenance." },
            { icon: <FaHardHat size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Underlay & Padding", desc: "Quality underlay for comfort & durability." },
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

export default Carpet_Installation;
