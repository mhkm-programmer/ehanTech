import { FaCalendarAlt, FaBuilding, FaUsers, FaMusic, FaMicrophone, FaBullhorn, FaChair, FaCouch, FaLightbulb, FaCheckCircle } from "react-icons/fa";
import WorkPhotos from "../../reusable/WorkPhotos";
import PageTitle from "../../reusable/PageTitle";
import ParallaxSection from "../../reusable/Parallax";

const Events_Exhibitions = () => {
  return (
    <div className="font-sans text-gray-800 bg-white">
      <PageTitle title="Events & Exhibitions | Ehan Tech Qatar" />

      <ParallaxSection
        title="Events & Exhibitions Qatar"
        subTitle="Memorable Events. Professional Setup. Delivered Across Qatar."
      />

      <section className="max-w-7xl mx-auto px-5 sm:px-6 py-12 md:py-20 text-center">
        <span className="text-maroon text-xs font-bold uppercase tracking-[0.25em]">Ehan Tech</span>
        <h2 className="text-2xl md:text-5xl font-black text-gray-900 mt-3 md:mt-4 mb-4 md:mb-6 leading-tight">
          Professional Events & Exhibitions <span className="text-maroon">in Qatar</span>
        </h2>
        <p className="text-gray-500 text-base md:text-lg max-w-4xl mx-auto leading-relaxed">
          Ehan Tech provides complete events and exhibitions services in Qatar. We specialize in event setup, exhibition booth installation, stage setup, lighting, sound system, seating arrangement, and event management for corporate events, conferences, and exhibitions.
        </p>
      </section>

      <section className="bg-cream py-12 md:py-16 px-5 sm:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 text-center">
          {[
            { icon: <FaCalendarAlt size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Event Setup", desc: "Full event setup & decoration services." },
            { icon: <FaBuilding size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Exhibition Booths", desc: "Custom booth design & installation." },
            { icon: <FaMicrophone size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Stage Setup", desc: "Stage construction & decoration." },
            { icon: <FaLightbulb size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Lighting Systems", desc: "Event lighting & special effects." },
            { icon: <FaMusic size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Sound Systems", desc: "PA systems & audio equipment." },
            { icon: <FaChair size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Seating Arrangement", desc: "Chair & table setup for events." },
            { icon: <FaBullhorn size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Event Management", desc: "End-to-end event coordination." },
            { icon: <FaUsers size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Conference Setup", desc: "Conference hall preparation." },
            { icon: <FaCouch size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Corporate Events", desc: "Corporate gathering & gala setup." },
          ].slice(0, 6).map(({ icon, title, desc }, i) => (
            <div key={i} className="bg-white dark:bg-gray-900 p-8 rounded-2xl shadow-md hover:shadow-xl transition">
              {icon}
              <h3 className="text-sm sm:text-xl font-semibold sm:mb-2 text-gray-900">{title}</h3>
              <p className="hidden sm:block text-gray-500 text-sm">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="py-14 md:py-20 px-5 sm:px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-10 text-gray-900">
            Our Events & Exhibitions Services
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6">
            {[
              "Event Setup & Decoration",
              "Exhibition Booth Installation",
              "Stage Construction",
              "Lighting Systems",
              "Sound System Setup",
              "Seating Arrangement",
              "Conference Setup",
              "Corporate Event Setup",
              "Wedding Decoration",
              "Party Setup",
              "Tent & Canopy Setup",
              "Red Carpet Setup",
              "Backdrop Design",
              "Signage & Banners",
              "AV Equipment Setup",
              "Event Staffing",
              "Event Coordination",
              "Post-Event Cleanup",
            ].slice(0, 8).map((service, index) => (
              <div key={index} className="bg-cream p-6 rounded-xl shadow hover:shadow-lg transition">
                <FaCheckCircle className="text-maroon mb-3" size={28} />
                <h3 className="font-semibold text-lg text-gray-900">{service}</h3>
                <p className="text-sm text-gray-500 mt-2">
                  Professional events services in Qatar.
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <WorkPhotos className="bg-white" />

    </div>
  );
};

export default Events_Exhibitions;
