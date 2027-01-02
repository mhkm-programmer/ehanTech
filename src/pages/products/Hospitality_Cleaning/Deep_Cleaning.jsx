import { FaSprayCan, FaBuilding, FaShieldAlt, FaBroom, FaTint, FaCouch, FaTrashAlt, FaCheckCircle, FaHardHat, FaWind } from "react-icons/fa";
import WorkPhotos from "../../reusable/WorkPhotos";
import PageTitle from "../../reusable/PageTitle";
import ParallaxSection from "../../reusable/Parallax";

const Deep_Cleaning = () => {
  return (
    <div className="font-sans text-gray-800 bg-white">
      <PageTitle title="Deep Cleaning Team | Ehan Tech Qatar" />

      <ParallaxSection
        title="Deep Cleaning Team in Qatar"
        subTitle="Thorough Cleaning. Spotless Results. Delivered Across Qatar."
      />

      <section className="max-w-7xl mx-auto px-5 sm:px-6 py-12 md:py-20 text-center">
        <span className="text-maroon text-xs font-bold uppercase tracking-[0.25em]">Ehan Tech</span>
        <h2 className="text-2xl md:text-5xl font-black text-gray-900 mt-3 md:mt-4 mb-4 md:mb-6 leading-tight">
          Deep Cleaning Team <span className="text-maroon">in Qatar</span>
        </h2>
        <p className="text-gray-500 text-base md:text-lg max-w-4xl mx-auto leading-relaxed">
          Ehan Tech provides complete deep cleaning services in Qatar. We specialize in move-in/move-out cleaning, post-construction cleaning, spring cleaning, and intensive cleaning for villas, apartments, offices, and commercial properties.
        </p>
      </section>

      <section className="bg-cream py-12 md:py-16 px-5 sm:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 text-center">
          {[
            { icon: <FaSprayCan size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Move-In/Move-Out", desc: "thorough cleaning for moving in or out." },
            { icon: <FaBuilding size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Post-Construction", desc: "Complete cleaning after construction work." },
            { icon: <FaBroom size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Spring Cleaning", desc: "Seasonal deep cleaning for homes & offices." },
            { icon: <FaCouch size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Villa Deep Clean", desc: "Intensive cleaning for entire villas." },
            { icon: <FaWind size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Carpet Deep Clean", desc: "Professional carpet shampooing & extraction." },
            { icon: <FaTint size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Kitchen Deep Clean", desc: "Deep cleaning of appliances & surfaces." },
            { icon: <FaShieldAlt size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Bathroom Deep Clean", desc: "Sanitization & deep cleaning of bathrooms." },
            { icon: <FaTrashAlt size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Waste Removal", desc: "Debris & waste removal included." },
            { icon: <FaHardHat size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Eco-Friendly", desc: "Green cleaning products used." },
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
            <h2 className="text-2xl md:text-4xl font-black text-gray-900 mt-4">Deep Cleaning Services</h2>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {["Move-In Cleaning","Move-Out Cleaning","Post-Construction","Spring Cleaning","Villa Deep Clean","Apartment Deep Clean","Office Deep Clean","Commercial Deep Clean","Carpet Deep Clean","Upholstery Deep Clean","Kitchen Deep Clean","Bathroom Deep Clean","Window Deep Clean","Floor Deep Clean","Pressure Washing","Sanitization","Eco-Friendly Clean","Deep Cleaning Package"].slice(0, 8).map((s, i) => (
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

export default Deep_Cleaning;
