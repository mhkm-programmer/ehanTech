import { FaBed, FaTools, FaRulerCombined, FaCouch, FaBoxOpen, FaLock, FaCheckCircle, FaHardHat, FaStar } from "react-icons/fa";
import PageTitle from "../../../reusable/PageTitle";
import ParallaxSection from "../../../reusable/Parallax";
import WorkPhotos from "../../../reusable/WorkPhotos";

const Custom_Beds = () => {
  return (
    <div className="font-sans text-gray-800 bg-white">
      <PageTitle title="Custom Beds | Ehan Tech Qatar" />

      <ParallaxSection
        title="Custom Beds Qatar"
        subTitle="Handcrafted Beds. Premium Comfort. Delivered Across Qatar."
      />

      <section className="max-w-7xl mx-auto px-5 sm:px-6 py-12 md:py-20 text-center">
        <span className="text-maroon text-xs font-bold uppercase tracking-[0.25em]">Ehan Tech</span>
        <h2 className="text-2xl md:text-5xl font-black text-gray-900 mt-3 md:mt-4 mb-4 md:mb-6 leading-tight">
          Premium Custom Beds <span className="text-maroon">in Qatar</span>
        </h2>
        <p className="text-gray-500 text-base md:text-lg max-w-4xl mx-auto leading-relaxed">
          Ehan Tech provides custom bed solutions in Qatar. We specialize in handcrafted wooden beds, upholstered beds, king-size beds, double beds, single beds, platform beds, and custom headboards for homes, villas, and hotels.
        </p>
      </section>

      <section className="bg-cream py-12 md:py-16 px-5 sm:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 text-center">
          {[
            { icon: <FaBed size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "King Size Beds", desc: "Luxurious king-size beds with premium finishes." },
            { icon: <FaStar size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Double Beds", desc: "Comfortable double beds for master bedrooms." },
            { icon: <FaBed size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Single Beds", desc: "Space-saving single beds for guest rooms." },
            { icon: <FaCouch size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Upholstered Beds", desc: "Soft padded headboards with fabric finishes." },
            { icon: <FaLock size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Wooden Beds", desc: "Solid wood beds in various finishes." },
            { icon: <FaBoxOpen size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Storage Beds", desc: "Beds with built-in storage drawers." },
            { icon: <FaRulerCombined size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Custom Sizes", desc: "Beds made to any size or shape." },
            { icon: <FaTools size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Custom Headboards", desc: "Bespoke headboard designs." },
            { icon: <FaHardHat size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Delivery & Setup", desc: "Professional delivery & assembly." },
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
            <h2 className="text-2xl md:text-4xl font-black text-gray-900 mt-4">Custom Bed Services</h2>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {["King Size Beds","Double Beds","Single Beds","Upholstered Beds","Wooden Beds","Storage Beds","Platform Beds","Sleigh Beds","Panel Beds","Poster Beds","Custom Headboards","Bedside Tables","Bed Repair","Bed Assembly","Headboard Repair","Frame Repair","Custom Sizes","Bed Consultation"].slice(0, 8).map((s, i) => (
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

export default Custom_Beds;
