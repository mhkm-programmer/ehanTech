import { FaBroom, FaBuilding, FaCouch, FaTint, FaTrashAlt, FaCheckCircle, FaHardHat, FaSprayCan, FaWind } from "react-icons/fa";
import WorkPhotos from "../../reusable/WorkPhotos";
import PageTitle from "../../reusable/PageTitle";
import ParallaxSection from "../../reusable/Parallax";

const Housekeeping_Services = () => {
  return (
    <div className="font-sans text-gray-800 bg-white">
      <PageTitle title="Housekeeping Services | Ehan Tech Qatar" />

      <ParallaxSection
        title="Housekeeping Services Qatar"
        subTitle="Clean Spaces. Professional Service. Delivered Across Qatar."
      />

      <section className="max-w-7xl mx-auto px-5 sm:px-6 py-12 md:py-20 text-center">
        <span className="text-maroon text-xs font-bold uppercase tracking-[0.25em]">Ehan Tech</span>
        <h2 className="text-2xl md:text-5xl font-black text-gray-900 mt-3 md:mt-4 mb-4 md:mb-6 leading-tight">
          Professional Housekeeping Services <span className="text-maroon">in Qatar</span>
        </h2>
        <p className="text-gray-500 text-base md:text-lg max-w-4xl mx-auto leading-relaxed">
          Ehan Tech provides complete housekeeping services in Qatar. We specialize in daily, weekly & monthly housekeeping for villas, apartments, offices, and commercial properties with trained professional staff.
        </p>
      </section>

      <section className="bg-cream py-12 md:py-16 px-5 sm:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 text-center">
          {[
            { icon: <FaBroom size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Daily Housekeeping", desc: "Regular daily cleaning for homes & offices." },
            { icon: <FaBuilding size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Weekly Housekeeping", desc: "Scheduled weekly cleaning service." },
            { icon: <FaCouch size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Monthly Housekeeping", desc: "Deep monthly cleaning for properties." },
            { icon: <FaSprayCan size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Villa Housekeeping", desc: "Full-service villa cleaning & care." },
            { icon: <FaBuilding size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Office Housekeeping", desc: "Professional office cleaning." },
            { icon: <FaWind size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Dusting & Polishing", desc: "Thorough dusting & surface polishing." },
            { icon: <FaTint size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Floor Cleaning", desc: "Mopping, vacuuming & floor care." },
            { icon: <FaTrashAlt size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Waste Removal", desc: "Regular waste collection & disposal." },
            { icon: <FaHardHat size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Trained Staff", desc: "Professional, vetted housekeeping staff." },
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
            <h2 className="text-2xl md:text-4xl font-black text-gray-900 mt-4">Housekeeping Services</h2>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {["Daily Housekeeping","Weekly Housekeeping","Monthly Housekeeping","Villa Housekeeping","Apartment Housekeeping","Office Housekeeping","Commercial Cleaning","Dusting","Mopping","Vacuuming","Floor Polishing","Bathroom Cleaning","Kitchen Cleaning","Window Cleaning","Waste Removal","Deep Cleaning","Staff Training","Consultation"].slice(0, 8).map((s, i) => (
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

export default Housekeeping_Services;
