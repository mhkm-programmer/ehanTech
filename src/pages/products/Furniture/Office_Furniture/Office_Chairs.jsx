import { FaChair, FaBuilding, FaTools, FaRulerCombined, FaLaptop, FaStar, FaCog, FaCheckCircle, FaHardHat, FaUserTie } from "react-icons/fa";
import PageTitle from "../../../reusable/PageTitle";
import ParallaxSection from "../../../reusable/Parallax";
import WorkPhotos from "../../../reusable/WorkPhotos";

const Office_Chairs = () => {
  return (
    <div className="font-sans text-gray-800 bg-white">
      <PageTitle title="Office Chairs | Ehan Tech Qatar" />

      <ParallaxSection
        title="Office Chairs Qatar"
        subTitle="Ergonomic Comfort. Premium Quality. Delivered Across Qatar."
      />

      <section className="max-w-7xl mx-auto px-5 sm:px-6 py-12 md:py-20 text-center">
        <span className="text-maroon text-xs font-bold uppercase tracking-[0.25em]">Ehan Tech</span>
        <h2 className="text-2xl md:text-5xl font-black text-gray-900 mt-3 md:mt-4 mb-4 md:mb-6 leading-tight">
          Premium Office Chairs <span className="text-maroon">in Qatar</span>
        </h2>
        <p className="text-gray-500 text-base md:text-lg max-w-4xl mx-auto leading-relaxed">
          Ehan Tech provides complete office chair solutions in Qatar. We specialize in ergonomic executive chairs, visitor chairs, meeting room chairs, task chairs, and custom seating for corporate offices and commercial spaces.
        </p>
      </section>

      <section className="bg-cream py-12 md:py-16 px-5 sm:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 text-center">
          {[
            { icon: <FaUserTie size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Executive Chairs", desc: "Premium high-back chairs for executives." },
            { icon: <FaStar size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Ergonomic Chairs", desc: "Adjustable ergonomic chairs for comfort." },
            { icon: <FaChair size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Visitor Chairs", desc: "Stylish seating for reception & waiting areas." },
            { icon: <FaLaptop size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Task Chairs", desc: "Functional chairs for daily office work." },
            { icon: <FaCog size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Meeting Chairs", desc: "Comfortable chairs for meeting rooms." },
            { icon: <FaBuilding size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Conference Chairs", desc: "Stackable chairs for conference halls." },
            { icon: <FaTools size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Custom Chairs", desc: "Bespoke chair designs for any space." },
            { icon: <FaRulerCombined size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Bulk Supply", desc: "Volume supply for large offices." },
            { icon: <FaHardHat size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Chair Repair", desc: "Professional repair & maintenance." },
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
            <h2 className="text-2xl md:text-4xl font-black text-gray-900 mt-4">Office Chair Services</h2>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {["Executive Chairs","Ergonomic Chairs","Visitor Chairs","Task Chairs","Meeting Chairs","Conference Chairs","Reception Chairs","Boardroom Chairs","Guest Chairs","Mesh Chairs","Leather Chairs","Fabric Chairs","Custom Chairs","Bulk Supply","Chair Repair","Gas Lift Repair","Caster Replacement","Chair Assembly"].slice(0, 8).map((s, i) => (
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

export default Office_Chairs;
