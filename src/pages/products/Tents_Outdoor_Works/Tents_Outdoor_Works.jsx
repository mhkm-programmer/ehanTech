import { FaWarehouse, FaHome, FaUmbrella, FaTree, FaSun, FaChair, FaCampground, FaCar, FaTools, FaCheckCircle } from "react-icons/fa";
import WorkPhotos from "../../reusable/WorkPhotos";
import PageTitle from "../../reusable/PageTitle";
import ParallaxSection from "../../reusable/Parallax";

const Tents_Outdoor_Works = () => {
  return (
    <div className="font-sans text-gray-800 bg-white">
      <PageTitle title="Tents & Outdoor Works | Ehan Tech Qatar" />

      <ParallaxSection
        title="Tents & Outdoor Works Qatar"
        subTitle="Premium Outdoor Solutions. Quality Craftsmanship. Delivered Across Qatar."
      />

      <section className="max-w-7xl mx-auto px-5 sm:px-6 py-12 md:py-20 text-center">
        <span className="text-maroon text-xs font-bold uppercase tracking-[0.25em]">Ehan Tech</span>
        <h2 className="text-2xl md:text-5xl font-black text-gray-900 mt-3 md:mt-4 mb-4 md:mb-6 leading-tight">
          Premium Tents & Outdoor <span className="text-maroon">Solutions in Qatar</span>
        </h2>
        <p className="text-gray-500 text-base md:text-lg max-w-4xl mx-auto leading-relaxed">
          Ehan Tech provides complete tents and outdoor structure solutions in Qatar. We specialize in majlis tents, event tents, warehouse tents, pergolas, parking shades, outdoor seating, and custom shade structures for residential, commercial, and event spaces.
        </p>
      </section>

      <section className="bg-cream py-12 md:py-16 px-5 sm:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 text-center">
          {[
            { icon: <FaWarehouse size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Tent Making & Installation", desc: "Custom tent fabrication for events, weddings & commercial use." },
            { icon: <FaHome size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Majlis Tents", desc: "Luxury Arabic majlis tents with AC, lighting & premium furnishings." },
            { icon: <FaUmbrella size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Event Tents", desc: "Large-scale event tents for weddings, galas & exhibitions." },
            { icon: <FaCampground size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Warehouse Tents", desc: "Heavy-duty industrial tents for storage & logistics." },
            { icon: <FaCar size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Parking Shades", desc: "Durable car parking shade structures for villas & lots." },
            { icon: <FaTree size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Pergola Installation", desc: "Custom wooden & aluminium pergolas with integrated lighting." },
            { icon: <FaChair size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Outdoor Seating", desc: "Weather-resistant furniture for gardens & terraces." },
            { icon: <FaSun size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Shade Sails & Canopies", desc: "Custom shade structures for schools, cafes & public spaces." },
            { icon: <FaTools size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Custom Structures", desc: "Bespoke outdoor structures made to your specifications." },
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
            <h2 className="text-2xl md:text-4xl font-black text-gray-900 mt-4">Tents & Outdoor Services</h2>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {["Tent Making & Installation","Majlis Tents","Event Tents","Warehouse Tents","Parking Shades","Pergola Installation","Outdoor Seating","Shade Sails","Canopy Structures","Garden Tents","Poolside Tents","Corporate Event Tents","Wedding Tents","Custom Tents","Tent Repair","Tent Maintenance","Shade Structure Repair","Outdoor Consultation"].slice(0, 8).map((s, i) => (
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

export default Tents_Outdoor_Works;
