import { FaChair, FaBuilding, FaTools, FaShieldAlt, FaHammer, FaSun, FaHardHat, FaUmbrella, FaTree } from "react-icons/fa";
import WorkPhotos from "../../reusable/WorkPhotos";
import PageTitle from "../../reusable/PageTitle";
import ParallaxSection from "../../reusable/Parallax";

const Outdoor_Seating = () => {
  return (
    <div className="font-sans text-gray-800 bg-white">
      <PageTitle title="Outdoor Seating | Ehan Tech Qatar" />

      {/* Hero */}
      <ParallaxSection
        title="Outdoor Seating Qatar"
        subTitle="Comfortable Outdoors. Premium Quality. Delivered Across Qatar."
      />

      {/* Intro */}
      <section className="max-w-7xl mx-auto px-5 sm:px-6 py-12 md:py-20 text-center">
        <span className="text-maroon text-xs font-bold uppercase tracking-[0.25em]">Ehan Tech</span>
        <h2 className="text-2xl md:text-5xl font-black text-gray-900 mt-3 md:mt-4 mb-4 md:mb-6 leading-tight">
          Premium Outdoor Seating <span className="text-maroon">in Qatar</span>
        </h2>
        <p className="text-gray-500 text-base md:text-lg max-w-4xl mx-auto leading-relaxed">
          Ehan Tech provides complete outdoor seating solutions in Qatar. We specialize in weather-resistant garden furniture, patio seating, terrace furniture, restaurant outdoor dining, and custom outdoor seating for villas, hotels, cafes, and commercial spaces.
        </p>
      </section>

      {/* Features */}
      <section className="bg-cream py-12 md:py-16 px-5 sm:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 text-center">
          {[
            { icon: <FaChair size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Garden Furniture", desc: "Weather-resistant sofas, chairs & tables for gardens." },
            { icon: <FaUmbrella size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Patio Seating", desc: "Comfortable patio seating sets with umbrellas." },
            { icon: <FaBuilding size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Restaurant Seating", desc: "Outdoor dining furniture for restaurants & cafes." },
            { icon: <FaTree size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Terrace Furniture", desc: "Premium terrace furniture for villas & hotels." },
            { icon: <FaSun size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Poolside Seating", desc: "Sun loungers, daybeds & seating for pool areas." },
            { icon: <FaHammer size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Custom Furniture", desc: "Bespoke outdoor furniture made to order." },
            { icon: <FaTools size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Furniture Installation", desc: "Professional assembly & placement service." },
            { icon: <FaShieldAlt size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Weather Resistant", desc: "Materials built for Qatar's sun & heat." },
            { icon: <FaHardHat size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Commercial Solutions", desc: "High-volume seating for hotels & resorts." },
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

export default Outdoor_Seating;
