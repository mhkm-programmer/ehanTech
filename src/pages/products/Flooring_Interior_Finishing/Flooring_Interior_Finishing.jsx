import { FaBorderAll, FaPaintRoller, FaShieldAlt, FaTools, FaHammer, FaLayerGroup, FaHardHat, FaThLarge, FaImage, FaLightbulb, FaSortAmountUp } from "react-icons/fa";
import WorkPhotos from "../../reusable/WorkPhotos";
import PageTitle from "../../reusable/PageTitle";
import ParallaxSection from "../../reusable/Parallax";

const Flooring_Interior_Finishing = () => {
  return (
    <div className="font-sans text-gray-800 bg-white">
      <PageTitle title="Flooring & Interior Finishing | Ehan Tech Qatar" />

      {/* Hero */}
      <ParallaxSection
        title="Flooring & Interior Finishing Qatar"
        subTitle="Beautiful Floors. Perfect Finishes. Delivered Across Qatar."
      />

      {/* Intro */}
      <section className="max-w-7xl mx-auto px-5 sm:px-6 py-12 md:py-20 text-center">
        <span className="text-maroon text-xs font-bold uppercase tracking-[0.25em]">Ehan Tech</span>
        <h2 className="text-2xl md:text-5xl font-black text-gray-900 mt-3 md:mt-4 mb-4 md:mb-6 leading-tight">
          Premium Flooring & Interior Finishing <span className="text-maroon">in Qatar</span>
        </h2>
        <p className="text-gray-500 text-base md:text-lg max-w-4xl mx-auto leading-relaxed">
          Ehan Tech provides complete flooring and interior finishing solutions in Qatar. We specialize in SPC flooring, vinyl flooring, parquet flooring, carpet installation, wallpaper, gypsum ceilings, wall panels, and partitions for residential and commercial properties.
        </p>
      </section>

      {/* Features */}
      <section className="bg-cream py-12 md:py-16 px-5 sm:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 text-center">
          {[
            { icon: <FaBorderAll size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "SPC Flooring", desc: "Stone Plastic Composite — waterproof, durable & stylish." },
            { icon: <FaLayerGroup size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Vinyl Flooring", desc: "Luxury vinyl tiles & planks for any space." },
            { icon: <FaThLarge size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Parquet Flooring", desc: "Premium wooden parquet for elegant interiors." },
            { icon: <FaHammer size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Carpet Installation", desc: "Broadloom & modular carpet for hotels & offices." },
            { icon: <FaImage size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Wallpaper Installation", desc: "Premium wallpaper & wall coverings for any room." },
            { icon: <FaPaintRoller size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Gypsum Ceilings", desc: "Decorative false ceilings with LED lighting." },
            { icon: <FaTools size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Gypsum Partitions", desc: "Lightweight partition walls for offices." },
            { icon: <FaShieldAlt size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Wall Panels", desc: "3D wall panels & feature wall installations." },
            { icon: <FaSortAmountUp size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Stairs Service", desc: "Wooden, steel and marble stairs with railings." },
            { icon: <FaLightbulb size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Lighting Work", desc: "Chandeliers, spotlights and hidden LED lighting." },
            { icon: <FaHardHat size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Interior Finishing", desc: "Complete interior finishing for new builds & renovations." },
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

export default Flooring_Interior_Finishing;
