import { FaBorderAll, FaBuilding, FaTools, FaShieldAlt, FaRulerCombined, FaHammer, FaHardHat, FaLayerGroup, FaWater } from "react-icons/fa";
import WorkPhotos from "../../reusable/WorkPhotos";
import PageTitle from "../../reusable/PageTitle";
import ParallaxSection from "../../reusable/Parallax";

const Vinyl_Flooring = () => {
  return (
    <div className="font-sans text-gray-800 bg-white">
      <PageTitle title="Vinyl Flooring | Ehan Tech Qatar" />

      {/* Hero */}
      <ParallaxSection
        title="Vinyl Flooring Qatar"
        subTitle="Luxury Vinyl. Waterproof. Beautiful. Delivered Across Qatar."
      />

      {/* Intro */}
      <section className="max-w-7xl mx-auto px-5 sm:px-6 py-12 md:py-20 text-center">
        <span className="text-maroon text-xs font-bold uppercase tracking-[0.25em]">Ehan Tech</span>
        <h2 className="text-2xl md:text-5xl font-black text-gray-900 mt-3 md:mt-4 mb-4 md:mb-6 leading-tight">
          Premium Vinyl Flooring <span className="text-maroon">in Qatar</span>
        </h2>
        <p className="text-gray-500 text-base md:text-lg max-w-4xl mx-auto leading-relaxed">
          Ehan Tech provides complete vinyl flooring solutions in Qatar. We specialize in luxury vinyl tiles (LVT), vinyl planks, sheet vinyl, and waterproof vinyl flooring for villas, offices, hotels, retail spaces, and commercial properties.
        </p>
      </section>

      {/* Features */}
      <section className="bg-cream py-12 md:py-16 px-5 sm:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 text-center">
          {[
            { icon: <FaLayerGroup size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Luxury Vinyl Tiles", desc: "Premium LVT with realistic wood & stone visuals." },
            { icon: <FaWater size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Waterproof Vinyl", desc: "100% waterproof — perfect for kitchens & bathrooms." },
            { icon: <FaHammer size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Durable & Strong", desc: "Wear layers for high-traffic residential & commercial use." },
            { icon: <FaBorderAll size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Click & Glue Down", desc: "Both click-lock & glue-down installation options." },
            { icon: <FaBuilding size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Commercial Grade", desc: "Heavy-duty vinyl for offices, retail & hospitality." },
            { icon: <FaTools size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Professional Installation", desc: "Expert installation by experienced flooring team." },
            { icon: <FaRulerCombined size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Precision Cutting", desc: "Custom cutting for perfect fit around obstacles." },
            { icon: <FaShieldAlt size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Scratch Resistant", desc: "Protective wear layer for long-lasting beauty." },
            { icon: <FaHardHat size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Wide Selection", desc: "Many colors, patterns & textures available." },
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

export default Vinyl_Flooring;
