import { FaUmbrella, FaBuilding, FaChair, FaShieldAlt, FaTools, FaMusic, FaLightbulb, FaHardHat, FaGlassCheers } from "react-icons/fa";
import WorkPhotos from "../../reusable/WorkPhotos";
import PageTitle from "../../reusable/PageTitle";
import ParallaxSection from "../../reusable/Parallax";

const Event_Tents = () => {
  return (
    <div className="font-sans text-gray-800 bg-white">
      <PageTitle title="Event Tents | Ehan Tech Qatar" />

      {/* Hero */}
      <ParallaxSection
        title="Event Tents Qatar"
        subTitle="Stunning Events. Premium Tents. Delivered Across Qatar."
      />

      {/* Intro */}
      <section className="max-w-7xl mx-auto px-5 sm:px-6 py-12 md:py-20 text-center">
        <span className="text-maroon text-xs font-bold uppercase tracking-[0.25em]">Ehan Tech</span>
        <h2 className="text-2xl md:text-5xl font-black text-gray-900 mt-3 md:mt-4 mb-4 md:mb-6 leading-tight">
          Premium Event Tents <span className="text-maroon">in Qatar</span>
        </h2>
        <p className="text-gray-500 text-base md:text-lg max-w-4xl mx-auto leading-relaxed">
          Ehan Tech provides complete event tent solutions in Qatar. We specialize in large-scale event tents for weddings, corporate galas, exhibitions, festivals, and private parties — with full setup including flooring, lighting, AC, and furniture.
        </p>
      </section>

      {/* Features */}
      <section className="bg-cream py-12 md:py-16 px-5 sm:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 text-center">
          {[
            { icon: <FaUmbrella size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Wedding Tents", desc: "Elegant wedding tents with décor, lighting & flooring." },
            { icon: <FaGlassCheers size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Corporate Event Tents", desc: "Professional tents for galas, conferences & product launches." },
            { icon: <FaMusic size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Festival Tents", desc: "Large-scale tents for festivals, concerts & outdoor events." },
            { icon: <FaBuilding size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Exhibition Tents", desc: "Temporary exhibition spaces for trade shows & fairs." },
            { icon: <FaChair size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Seating & Furniture", desc: "Complete seating, tables & furniture setup." },
            { icon: <FaLightbulb size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Lighting & Sound", desc: "Professional lighting & sound system installation." },
            { icon: <FaTools size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Custom Sizes", desc: "Tents from 50 to 5000+ guests capacity." },
            { icon: <FaShieldAlt size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Weather Protected", desc: "All-weather tents with AC & temperature control." },
            { icon: <FaHardHat size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Full Event Setup", desc: "Turnkey solution — tent, flooring, AC, furniture & décor." },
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

export default Event_Tents;
