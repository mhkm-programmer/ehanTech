import { FaLaptop, FaBuilding, FaRulerCombined, FaChair, FaTable, FaBoxOpen, FaLock, FaCheckCircle, FaHardHat, FaCouch } from "react-icons/fa";
import PageTitle from "../../../reusable/PageTitle";
import ParallaxSection from "../../../reusable/Parallax";
import WorkPhotos from "../../../reusable/WorkPhotos";

const Office_Furniture = () => {
  return (
    <div className="font-sans text-gray-800 bg-white">
      <PageTitle title="Office Furniture | Ehan Tech Qatar" />

      <ParallaxSection
        title="Office Furniture Qatar"
        subTitle="Modern Workspaces. Premium Furniture. Delivered Across Qatar."
      />

      <section className="max-w-7xl mx-auto px-5 sm:px-6 py-12 md:py-20 text-center">
        <span className="text-maroon text-xs font-bold uppercase tracking-[0.25em]">Ehan Tech</span>
        <h2 className="text-2xl md:text-5xl font-black text-gray-900 mt-3 md:mt-4 mb-4 md:mb-6 leading-tight">
          Premium Office Furniture <span className="text-maroon">in Qatar</span>
        </h2>
        <p className="text-gray-500 text-base md:text-lg max-w-4xl mx-auto leading-relaxed">
          Ehan Tech provides complete office furniture solutions in Qatar. We specialize in executive desks, office chairs, meeting tables, reception desks, workstations, and custom office furniture for corporate offices, co-working spaces, and commercial properties.
        </p>
      </section>

      <section className="bg-cream py-12 md:py-16 px-5 sm:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 text-center">
          {[
            { icon: <FaLaptop size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Executive Desks", desc: "Premium desks for executives & managers." },
            { icon: <FaChair size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Office Chairs", desc: "Ergonomic chairs for all-day comfort." },
            { icon: <FaTable size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Meeting Tables", desc: "Conference & meeting room tables." },
            { icon: <FaBuilding size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Reception Desks", desc: "Stylish reception counters & desks." },
            { icon: <FaCouch size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Workstations", desc: "Modular workstations for open-plan offices." },
            { icon: <FaLock size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Filing Cabinets", desc: "Storage cabinets & filing systems." },
            { icon: <FaBoxOpen size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Bookshelves", desc: "Office shelving & bookcases." },
            { icon: <FaRulerCombined size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Custom Furniture", desc: "Bespoke office furniture solutions." },
            { icon: <FaHardHat size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Space Planning", desc: "Professional office layout & planning." },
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
            <h2 className="text-2xl md:text-4xl font-black text-gray-900 mt-4">Office Furniture Services</h2>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {["Executive Desks","Office Chairs","Meeting Tables","Conference Tables","Reception Desks","Workstations","Open Plan Desks","Filing Cabinets","Bookshelves","Office Storage","Breakout Furniture","Lobby Furniture","Visitor Chairs","Boardroom Furniture","Custom Furniture","Office Fit-out","Furniture Assembly","Space Planning"].slice(0, 8).map((s, i) => (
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

export default Office_Furniture;
