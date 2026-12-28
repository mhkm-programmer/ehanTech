import { FaLock, FaBuilding, FaTools, FaRulerCombined, FaBed, FaBoxOpen, FaChair, FaCheckCircle, FaHardHat, FaCouch } from "react-icons/fa";
import PageTitle from "../../../reusable/PageTitle";
import ParallaxSection from "../../../reusable/Parallax";
import WorkPhotos from "../../../reusable/WorkPhotos";

const Wardrobes_Cabinets = () => {
  return (
    <div className="font-sans text-gray-800 bg-white">
      <PageTitle title="Wardrobes & Cabinets | Ehan Tech Qatar" />

      <ParallaxSection
        title="Wardrobes & Cabinets Qatar"
        subTitle="Custom Storage. Premium Quality. Delivered Across Qatar."
      />

      <section className="max-w-7xl mx-auto px-5 sm:px-6 py-12 md:py-20 text-center">
        <span className="text-maroon text-xs font-bold uppercase tracking-[0.25em]">Ehan Tech</span>
        <h2 className="text-2xl md:text-5xl font-black text-gray-900 mt-3 md:mt-4 mb-4 md:mb-6 leading-tight">
          Premium Wardrobes & Cabinets <span className="text-maroon">in Qatar</span>
        </h2>
        <p className="text-gray-500 text-base md:text-lg max-w-4xl mx-auto leading-relaxed">
          Ehan Tech provides complete wardrobe and cabinet solutions in Qatar. We specialize in built-in wardrobes, freestanding wardrobes, sliding door wardrobes, kitchen cabinets, and custom storage solutions for homes, villas, and offices.
        </p>
      </section>

      <section className="bg-cream py-12 md:py-16 px-5 sm:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 text-center">
          {[
            { icon: <FaLock size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Built-in Wardrobes", desc: "Custom built-in wardrobes for any space." },
            { icon: <FaBoxOpen size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Freestanding Wardrobes", desc: "Ready-to-use freestanding wardrobe units." },
            { icon: <FaBuilding size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Sliding Wardrobes", desc: "Space-saving sliding door wardrobes." },
            { icon: <FaCouch size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Kitchen Cabinets", desc: "Custom kitchen cabinet designs." },
            { icon: <FaBed size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Bedroom Cabinets", desc: "Cabinets & drawers for bedrooms." },
            { icon: <FaChair size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Living Room Cabinets", desc: "TV units, entertainment cabinets & shelving." },
            { icon: <FaRulerCombined size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Custom Sizes", desc: "Made to fit your space perfectly." },
            { icon: <FaTools size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Custom Design", desc: "Bespoke designs with your choice of finish." },
            { icon: <FaHardHat size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Expert Installation", desc: "Professional installation & assembly." },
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
            <h2 className="text-2xl md:text-4xl font-black text-gray-900 mt-4">Wardrobe & Cabinet Services</h2>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {["Built-in Wardrobes","Freestanding Wardrobes","Sliding Wardrobes","Mirror Wardrobes","Kitchen Cabinets","Bedroom Cabinets","Living Room Cabinets","TV Units","Entertainment Units","Bookshelves","Storage Cabinets","Office Cabinets","Custom Wardrobes","Wardrobe Repair","Cabinet Repair","Door Replacement","Drawer Repair","Installation Service"].slice(0, 8).map((s, i) => (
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

export default Wardrobes_Cabinets;
