import { FaImage, FaBuilding, FaTools, FaShieldAlt, FaRulerCombined, FaHammer, FaPaintRoller, FaHardHat, FaLeaf } from "react-icons/fa";
import WorkPhotos from "../../reusable/WorkPhotos";
import PageTitle from "../../reusable/PageTitle";
import ParallaxSection from "../../reusable/Parallax";

const Wallpaper_Installation = () => {
  return (
    <div className="font-sans text-gray-800 bg-white">
      <PageTitle title="Wallpaper Installation | Ehan Tech Qatar" />

      {/* Hero */}
      <ParallaxSection
        title="Wallpaper Installation Qatar"
        subTitle="Beautiful Walls. Expert Installation. Delivered Across Qatar."
      />

      {/* Intro */}
      <section className="max-w-7xl mx-auto px-5 sm:px-6 py-12 md:py-20 text-center">
        <span className="text-maroon text-xs font-bold uppercase tracking-[0.25em]">Ehan Tech</span>
        <h2 className="text-2xl md:text-5xl font-black text-gray-900 mt-3 md:mt-4 mb-4 md:mb-6 leading-tight">
          Expert Wallpaper Installation <span className="text-maroon">in Qatar</span>
        </h2>
        <p className="text-gray-500 text-base md:text-lg max-w-4xl mx-auto leading-relaxed">
          Ehan Tech provides complete wallpaper installation services in Qatar. We specialize in premium wallpaper, wall coverings, textured wallpapers, custom prints, and wall mural installation for villas, offices, hotels, and commercial spaces.
        </p>
      </section>

      {/* Features */}
      <section className="bg-cream py-12 md:py-16 px-5 sm:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 text-center">
          {[
            { icon: <FaImage size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Premium Wallpaper", desc: "High-quality wallpapers from top international brands." },
            { icon: <FaPaintRoller size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Textured Wallpaper", desc: "Textured & embossed wallpapers for feature walls." },
            { icon: <FaLeaf size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Vinyl Wallpaper", desc: "Durable vinyl wallpapers for high-traffic areas." },
            { icon: <FaHammer size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Custom Prints", desc: "Custom-designed wallpapers & wall murals." },
            { icon: <FaBuilding size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Commercial Wallpaper", desc: "Wallpaper solutions for hotels, offices & retail." },
            { icon: <FaTools size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Expert Installation", desc: "Professional fitting by experienced wallpaper installers." },
            { icon: <FaRulerCombined size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Pattern Matching", desc: "Precision pattern matching for seamless finish." },
            { icon: <FaShieldAlt size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Washable", desc: "Washable & durable wallpapers for easy care." },
            { icon: <FaHardHat size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Wall Preparation", desc: "Surface preparation & wall repair before installation." },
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

export default Wallpaper_Installation;
