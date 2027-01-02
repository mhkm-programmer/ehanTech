import { FaHotel, FaBuilding, FaTools, FaRulerCombined, FaBed, FaFire, FaCheckCircle, FaHardHat, FaWindowRestore, FaMoon } from "react-icons/fa";
import WorkPhotos from "../../reusable/WorkPhotos";
import PageTitle from "../../reusable/PageTitle";
import ParallaxSection from "../../reusable/Parallax";

const Hotel_Curtains = () => {
  return (
    <div className="font-sans text-gray-800 bg-white">
      <PageTitle title="Hotel Curtains | Ehan Tech Qatar" />

      <ParallaxSection
        title="Hotel Curtains Qatar"
        subTitle="Hospitality Excellence. Premium Quality. Delivered Across Qatar."
      />

      <section className="max-w-7xl mx-auto px-5 sm:px-6 py-12 md:py-20 text-center">
        <span className="text-maroon text-xs font-bold uppercase tracking-[0.25em]">Ehan Tech</span>
        <h2 className="text-2xl md:text-5xl font-black text-gray-900 mt-3 md:mt-4 mb-4 md:mb-6 leading-tight">
          Premium Hotel Curtains <span className="text-maroon">in Qatar</span>
        </h2>
        <p className="text-gray-500 text-base md:text-lg max-w-4xl mx-auto leading-relaxed">
          Ehan Tech provides complete hotel curtain solutions in Qatar. We specialize in fire-retardant curtains, blackout hotel curtains, luxury drapes, and custom window treatments for hotels, resorts, serviced apartments, and hospitality venues.
        </p>
      </section>

      <section className="bg-cream py-12 md:py-16 px-5 sm:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 text-center">
          {[
            { icon: <FaHotel size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Hotel Curtains", desc: "Premium curtains for hotels & resorts." },
            { icon: <FaFire size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Fire Retardant", desc: "Fire-rated curtains for safety compliance." },
            { icon: <FaMoon size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Blackout Hotel", desc: "100% blackout for guest room comfort." },
            { icon: <FaBed size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Guest Rooms", desc: "Elegant curtains for hotel guest rooms." },
            { icon: <FaBuilding size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Lobby & Lounge", desc: "Grand drapes for lobbies & lounges." },
            { icon: <FaWindowRestore size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Suite Curtains", desc: "Luxury curtains for executive suites." },
            { icon: <FaTools size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Bulk Supply", desc: "Volume supply for hotel chains." },
            { icon: <FaRulerCombined size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Contract Packaging", desc: "Full installation for new hotel projects." },
            { icon: <FaHardHat size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Expert Installation", desc: "Professional fitting by experienced team." },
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
            <h2 className="text-2xl md:text-4xl font-black text-gray-900 mt-4">Hotel Curtain Services</h2>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {["Hotel Curtains","Fire Retardant Curtains","Blackout Hotel Curtains","Guest Room Curtains","Suite Curtains","Lobby Drapes","Restaurant Curtains","Conference Room","Hotel Blinds","Roller Blinds Hotel","Venetian Blinds Hotel","Bulk Supply","Contract Projects","Hotel Renovation","Curtain Repair","Track Installation","Free Consultation","Hospitality Solutions"].slice(0, 8).map((s, i) => (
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

export default Hotel_Curtains;
