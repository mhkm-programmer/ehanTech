import { FaHeart, FaBuilding, FaRulerCombined, FaGlassCheers, FaRing, FaChair, FaPalette, FaLightbulb, FaMusic, FaCheckCircle } from "react-icons/fa";
import WorkPhotos from "../../reusable/WorkPhotos";
import PageTitle from "../../reusable/PageTitle";
import ParallaxSection from "../../reusable/Parallax";

const Wedding_Decoration = () => {
  return (
    <div className="font-sans text-gray-800 bg-white">
      <PageTitle title="Wedding Decoration | Ehan Tech Qatar" />

      <ParallaxSection
        title="Wedding Decoration Qatar"
        subTitle="Beautiful Weddings. Elegant Decor. Delivered Across Qatar."
      />

      <section className="max-w-7xl mx-auto px-5 sm:px-6 py-12 md:py-20 text-center">
        <span className="text-maroon text-xs font-bold uppercase tracking-[0.25em]">Ehan Tech</span>
        <h2 className="text-2xl md:text-5xl font-black text-gray-900 mt-3 md:mt-4 mb-4 md:mb-6 leading-tight">
          Elegant Wedding Decoration <span className="text-maroon">in Qatar</span>
        </h2>
        <p className="text-gray-500 text-base md:text-lg max-w-4xl mx-auto leading-relaxed">
          Ehan Tech provides professional wedding decoration services in Qatar. We specialize in stage decoration, floral arrangements, lighting, tent setup, seating, backdrop design, and complete wedding hall decoration for memorable celebrations.
        </p>
      </section>

      <section className="bg-cream py-12 md:py-16 px-5 sm:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 text-center">
          {[
            { icon: <FaHeart size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Stage Decoration", desc: "Elegant wedding stage designs." },
            { icon: <FaRing size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Floral Arrangements", desc: "Fresh flower decor & bouquets." },
            { icon: <FaGlassCheers size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Hall Decoration", desc: "Complete wedding hall setup." },
            { icon: <FaLightbulb size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Lighting Design", desc: "Ambient & accent wedding lighting." },
            { icon: <FaPalette size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Backdrop Design", desc: "Custom wedding backdrop walls." },
            { icon: <FaChair size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Seating & Tables", desc: "Guest seating & dining setup." },
            { icon: <FaMusic size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Tent & Canopy", desc: "Outdoor tent & canopy decoration." },
            { icon: <FaRulerCombined size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Custom Themes", desc: "Bespoke wedding themes & styles." },
            { icon: <FaBuilding size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Full Event Coordination", desc: "End-to-end wedding coordination." },
          ].slice(0, 6).map(({ icon, title, desc }, i) => (
            <div key={i} className="bg-white dark:bg-gray-900 p-8 rounded-2xl shadow-md hover:shadow-xl transition">
              {icon}
              <h3 className="text-sm sm:text-xl font-semibold sm:mb-2 text-gray-900">{title}</h3>
              <p className="hidden sm:block text-gray-500 text-sm">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="py-14 md:py-20 px-5 sm:px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-10 text-gray-900">
            Our Wedding Decoration Services
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6">
            {[
              "Stage Decoration",
              "Floral Arrangements",
              "Hall Decoration",
              "Lighting Design",
              "Backdrop Design",
              "Table Decoration",
              "Chair Decoration",
              "Entrance Decoration",
              "Tent Decoration",
              "Canopy Setup",
              "Carpet & Flooring",
              "Balloon Decoration",
              "Theme Decoration",
              "Traditional Decor",
              "Modern Decor",
              "Wedding Coordination",
              "Setup & Dismantling",
              "Custom Designs",
            ].slice(0, 8).map((service, index) => (
              <div key={index} className="bg-cream p-6 rounded-xl shadow hover:shadow-lg transition">
                <FaCheckCircle className="text-maroon mb-3" size={28} />
                <h3 className="font-semibold text-lg text-gray-900">{service}</h3>
                <p className="text-sm text-gray-500 mt-2">
                  Professional wedding decoration in Qatar.
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <WorkPhotos className="bg-white" />

    </div>
  );
};

export default Wedding_Decoration;
