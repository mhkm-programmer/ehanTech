import { FaHome, FaChair, FaShieldAlt, FaTools, FaRulerCombined, FaSnowflake, FaLightbulb, FaCheckCircle, FaHardHat, FaBorderAll } from "react-icons/fa";
import WorkPhotos from "../../reusable/WorkPhotos";
import PageTitle from "../../reusable/PageTitle";
import ParallaxSection from "../../reusable/Parallax";

const Majlis_Tents = () => {
  return (
    <div className="font-sans text-gray-800 bg-white">
      <PageTitle title="Majlis Tents | Ehan Tech Qatar" />

      <ParallaxSection
        title="Majlis Tents Qatar"
        subTitle="Luxury Majlis. Premium Craftsmanship. Delivered Across Qatar."
      />

      <section className="max-w-7xl mx-auto px-5 sm:px-6 py-12 md:py-20 text-center">
        <span className="text-maroon text-xs font-bold uppercase tracking-[0.25em]">Ehan Tech</span>
        <h2 className="text-2xl md:text-5xl font-black text-gray-900 mt-3 md:mt-4 mb-4 md:mb-6 leading-tight">
          Luxury Majlis Tents <span className="text-maroon">in Qatar</span>
        </h2>
        <p className="text-gray-500 text-base md:text-lg max-w-4xl mx-auto leading-relaxed">
          Ehan Tech provides premium majlis tent solutions in Qatar. We specialize in luxury Arabic majlis tents with centralized AC, premium lighting, custom carpets, and elegant furnishings for villas, palaces, and events.
        </p>
      </section>

      <section className="bg-cream py-12 md:py-16 px-5 sm:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 text-center">
          {[
            { icon: <FaHome size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Luxury Majlis Tents", desc: "Premium Arabic majlis tents with elegant interiors." },
            { icon: <FaSnowflake size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Centralized AC", desc: "Powerful AC systems for comfort in any season." },
            { icon: <FaLightbulb size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Premium Lighting", desc: "Chandeliers, LED & ambient lighting design." },
            { icon: <FaBorderAll size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Custom Carpets", desc: "Premium carpeting & flooring for majlis tents." },
            { icon: <FaChair size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Luxury Furnishings", desc: "Comfortable seating, cushions & furniture." },
            { icon: <FaTools size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Custom Design", desc: "Bespoke majlis design to match your style." },
            { icon: <FaRulerCombined size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "All Sizes", desc: "From small family majlis to large event tents." },
            { icon: <FaShieldAlt size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Weather Proof", desc: "Durable materials built for Qatar's climate." },
            { icon: <FaHardHat size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Full Installation", desc: "Complete setup including AC, lighting & furniture." },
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
            <h2 className="text-2xl md:text-4xl font-black text-gray-900 mt-4">Majlis Tent Services</h2>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {["Luxury Majlis Tents","Family Majlis Tents","Large Majlis Tents","Palace Majlis Tents","Villa Majlis Tents","Event Majlis Tents","Custom Majlis Design","AC Installation","Lighting Design","Carpet Installation","Furniture Supply","Curtains & Drapes","Sound System Setup","Majlis Repair","AC Maintenance","Tent Maintenance","Decoration Services","Full Turnkey Setup"].slice(0, 8).map((s, i) => (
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

export default Majlis_Tents;
