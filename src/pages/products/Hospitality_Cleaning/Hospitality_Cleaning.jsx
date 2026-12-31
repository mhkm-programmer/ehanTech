import { FaBroom, FaBuilding, FaShieldAlt, FaWind, FaTint, FaCouch, FaTrashAlt, FaSprayCan, FaCheckCircle, FaHardHat } from "react-icons/fa";
import WorkPhotos from "../../reusable/WorkPhotos";
import PageTitle from "../../reusable/PageTitle";
import ParallaxSection from "../../reusable/Parallax";

const Hospitality_Cleaning = () => {
  return (
    <div className="font-sans text-gray-800 bg-white">
      <PageTitle title="Cleaning and Hospitality Team | Ehan Tech Qatar" />

      <ParallaxSection
        title="Cleaning and Hospitality Team in Qatar"
        subTitle="Professional Cleaning. Premium Service. Delivered Across Qatar."
      />

      <section className="max-w-7xl mx-auto px-5 sm:px-6 py-12 md:py-20 text-center">
        <span className="text-maroon text-xs font-bold uppercase tracking-[0.25em]">Ehan Tech</span>
        <h2 className="text-2xl md:text-5xl font-black text-gray-900 mt-3 md:mt-4 mb-4 md:mb-6 leading-tight">
          Cleaning and Hospitality Team <span className="text-maroon">in Qatar</span>
        </h2>
        <p className="text-gray-500 text-base md:text-lg max-w-4xl mx-auto leading-relaxed">
          One team cleans homes, offices and villas and helps with hospitality at events. You tell us the job and get a written price.
        </p>
      </section>

      <section className="bg-cream py-12 md:py-16 px-5 sm:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 text-center">
          {[
            { icon: <FaBroom size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Housekeeping", desc: "Daily, weekly & monthly housekeeping." },
            { icon: <FaBuilding size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Office Cleaning", desc: "Commercial cleaning for businesses." },
            { icon: <FaSprayCan size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Deep Cleaning", desc: "Thorough move-in/move-out cleaning." },
            { icon: <FaCouch size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Villa Cleaning", desc: "Full interior & exterior cleaning." },
            { icon: <FaWind size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "AC Cleaning", desc: "Coil cleaning & filter replacement." },
            { icon: <FaShieldAlt size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Sanitization", desc: "Disinfection for offices & facilities." },
            { icon: <FaTint size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Water Tank Cleaning", desc: "Tank cleaning & sterilization." },
            { icon: <FaTrashAlt size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Waste Management", desc: "Collection & disposal services." },
            { icon: <FaHardHat size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Maintenance", desc: "Building & facility maintenance." },
          ].slice(0, 6).map(({ icon, title, desc }, i) => (
            <div key={i} className="bg-white p-3 sm:p-8 rounded-2xl shadow-md hover:shadow-xl hover:-translate-y-1 transition-all border border-gray-100">
              {icon} <h3 className="text-sm sm:text-lg font-bold text-gray-900 sm:mb-2">{title}</h3>
              <p className="hidden sm:block text-gray-500 text-sm">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="py-14 md:py-20 px-5 sm:px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-6 md:mb-12">
            <span className="text-maroon text-xs font-bold uppercase tracking-[0.25em]">Our Services</span>
            <h2 className="text-2xl md:text-4xl font-black text-gray-900 mt-4">Cleaning Services</h2>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {["Housekeeping","Office Cleaning","Deep Cleaning","Villa Cleaning","AC Cleaning","AC Maintenance","Sanitization","Disinfection","Water Tank Cleaning","Waste Collection","Carpet Cleaning","Sofa Cleaning","Window Cleaning","Pool Cleaning","Facade Cleaning","Post-Construction","Pressure Washing","Maintenance"].slice(0, 8).map((s, i) => (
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

export default Hospitality_Cleaning;
