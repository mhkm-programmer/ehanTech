import { FaHardHat, FaBuilding, FaUsers, FaTruck, FaWarehouse, FaCheckCircle, FaClipboardList } from "react-icons/fa";
import WorkPhotos from "../../reusable/WorkPhotos";
import PageTitle from "../../reusable/PageTitle";
import ParallaxSection from "../../reusable/Parallax";

const General_Labor_Supply = () => {
  return (
    <div className="font-sans text-gray-800 bg-white">
      <PageTitle title="General Work Team | Ehan Tech Qatar" />

      <ParallaxSection
        title="General Work Team in Qatar"
        subTitle="We bring the team, you get the finished job."
      />

      <section className="max-w-7xl mx-auto px-5 sm:px-6 py-12 md:py-20 text-center">
        <span className="text-maroon text-xs font-bold uppercase tracking-[0.25em]">Ehan Tech</span>
        <h2 className="text-2xl md:text-5xl font-black text-gray-900 mt-3 md:mt-4 mb-4 md:mb-6 leading-tight">
          A Team for General Work <span className="text-maroon">in Qatar</span>
        </h2>
        <p className="text-gray-500 text-base md:text-lg max-w-4xl mx-auto leading-relaxed">
          Loading, moving, clearing, cleaning up and setting up, done as one job for a written price. Our team leader runs the work and checks the result with you. We do not hire out workers.
        </p>
      </section>

      <section className="bg-cream py-12 md:py-16 px-5 sm:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 text-center">
          {[
            { icon: <FaHardHat size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Site Clearing", desc: "Waste and leftovers removed from the site." },
            { icon: <FaWarehouse size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Warehouse Jobs", desc: "Sorting, stacking and moving stock." },
            { icon: <FaTruck size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Loading and Unloading", desc: "Trucks and containers, with care for the goods." },
            { icon: <FaBuilding size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Building Upkeep", desc: "Yards, stores and common areas put in order." },
            { icon: <FaUsers size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Event Setup", desc: "Chairs, tables and stands up and down again." },
            { icon: <FaClipboardList size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Moving Jobs", desc: "Offices, shops and homes, packed and placed." },
          ].map(({ icon, title, desc }, i) => (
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
            General Jobs We Do
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6">
            {[
              "Office Moving",
              "Truck Unloading",
              "Site Clean-Up",
              "Waste Removal",
              "Store Arranging",
              "Event Setup",
              "Garden Clearing",
              "Furniture Moving",
            ].map((service, index) => (
              <div key={index} className="bg-cream p-6 rounded-xl shadow hover:shadow-lg transition">
                <FaCheckCircle className="text-maroon mb-3" size={28} />
                <h3 className="font-semibold text-lg text-gray-900">{service}</h3>
                <p className="text-sm text-gray-500 mt-2">
                  One job, one written price.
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

export default General_Labor_Supply;
