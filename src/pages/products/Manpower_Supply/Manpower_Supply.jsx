import { FaHardHat, FaBuilding, FaWrench, FaBolt, FaTint, FaFill, FaUsers, FaUserTie, FaUserCog, FaCheckCircle } from "react-icons/fa";
import WorkPhotos from "../../reusable/WorkPhotos";
import PageTitle from "../../reusable/PageTitle";
import ParallaxSection from "../../reusable/Parallax";

const Manpower_Supply = () => {
  return (
    <div className="font-sans text-gray-800 bg-white">
      <PageTitle title="Manpower Supply | Ehan Tech Qatar" />

      <ParallaxSection
        title="Manpower Supply Qatar"
        subTitle="Reliable Workforce. Professional Service. Delivered Across Qatar."
      />

      <section className="max-w-7xl mx-auto px-5 sm:px-6 py-12 md:py-20 text-center">
        <span className="text-maroon text-xs font-bold uppercase tracking-[0.25em]">Ehan Tech</span>
        <h2 className="text-2xl md:text-5xl font-black text-gray-900 mt-3 md:mt-4 mb-4 md:mb-6 leading-tight">
          Reliable Manpower Supply <span className="text-maroon">in Qatar</span>
        </h2>
        <p className="text-gray-500 text-base md:text-lg max-w-4xl mx-auto leading-relaxed">
          Ehan Tech provides complete manpower supply services in Qatar. We specialize in general laborers, skilled workers, carpenters, electricians, plumbers, painters, supervisors, and event crew for construction, maintenance, and industrial projects across Qatar.
        </p>
      </section>

      <section className="bg-cream py-12 md:py-16 px-5 sm:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 text-center">
          {[
            { icon: <FaHardHat size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "General Labor Supply", desc: "Reliable laborers for construction & sites." },
            { icon: <FaUserCog size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Skilled Workers", desc: "Technicians, masons & equipment operators." },
            { icon: <FaWrench size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Carpenters", desc: "Experienced carpenters for all woodwork." },
            { icon: <FaBolt size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Electricians", desc: "Experienced electricians for wiring & maintenance." },
            { icon: <FaTint size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Plumbers", desc: "Expert plumbers for drainage & water systems." },
            { icon: <FaFill size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Painters", desc: "Professional painters for interior & exterior." },
            { icon: <FaUserTie size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Supervisors & Foremen", desc: "Experienced site supervisors & coordinators." },
            { icon: <FaUsers size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Event Crew", desc: "Setup, stewards & hospitality staff." },
            { icon: <FaBuilding size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Bulk Manpower", desc: "Large teams for projects & shutdowns." },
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
            Our Manpower Supply Services
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6">
            {[
              "General Laborers",
              "Skilled Technicians",
              "Carpenters",
              "Electricians",
              "Plumbers",
              "Painters",
              "Masons",
              "Welders",
              "Fabricators",
              "Equipment Operators",
              "Site Supervisors",
              "Foremen",
              "Project Coordinators",
              "Event Staff",
              "Hospitality Crew",
              "Security Guards",
              "Drivers",
              "Cleaners",
            ].slice(0, 8).map((service, index) => (
              <div key={index} className="bg-cream p-6 rounded-xl shadow hover:shadow-lg transition">
                <FaCheckCircle className="text-maroon mb-3" size={28} />
                <h3 className="font-semibold text-lg text-gray-900">{service}</h3>
                <p className="text-sm text-gray-500 mt-2">
                  Professional manpower supply in Qatar.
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

export default Manpower_Supply;
