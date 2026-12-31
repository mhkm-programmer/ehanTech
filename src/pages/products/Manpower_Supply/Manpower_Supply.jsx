import { FaHardHat, FaWrench, FaBolt, FaTint, FaFill, FaUserCog, FaCheckCircle } from "react-icons/fa";
import WorkPhotos from "../../reusable/WorkPhotos";
import PageTitle from "../../reusable/PageTitle";
import ParallaxSection from "../../reusable/Parallax";

const Manpower_Supply = () => {
  return (
    <div className="font-sans text-gray-800 bg-white">
      <PageTitle title="Group Work | Ehan Tech Qatar" />

      <ParallaxSection
        title="Group Work in Qatar"
        subTitle="One team. One job. One written price."
      />

      <section className="max-w-7xl mx-auto px-5 sm:px-6 py-12 md:py-20 text-center">
        <span className="text-maroon text-xs font-bold uppercase tracking-[0.25em]">Ehan Tech</span>
        <h2 className="text-2xl md:text-5xl font-black text-gray-900 mt-3 md:mt-4 mb-4 md:mb-6 leading-tight">
          Group Work, Done by One Team <span className="text-maroon">in Qatar</span>
        </h2>
        <p className="text-gray-500 text-base md:text-lg max-w-4xl mx-auto leading-relaxed">
          Tell us the job, and our team comes with a team leader and tools, finishes it and hands it over. You pay a written price for the work. We do not hire out workers.
        </p>
      </section>

      <section className="bg-cream py-12 md:py-16 px-5 sm:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 text-center">
          {[
            { icon: <FaHardHat size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "General Work Team", desc: "Loading, moving, site cleaning and setting up." },
            { icon: <FaUserCog size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Skilled Work Team", desc: "Block work, tiling, welding and fixing." },
            { icon: <FaWrench size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Carpentry Work", desc: "Doors, cabinets, furniture and repairs." },
            { icon: <FaBolt size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Electrical Work", desc: "Wiring, lights, panels and fault finding." },
            { icon: <FaTint size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Plumbing Work", desc: "Pipes, drains, bathrooms and leaks." },
            { icon: <FaFill size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Painting Work", desc: "Inside and outside walls, prepared and painted." },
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
            Jobs Our Team Can Take
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6">
            {[
              "Move an Office or Shop",
              "Load or Unload a Truck",
              "Clean Up After Building Work",
              "Set Up and Clear an Event",
              "Paint a Whole Building",
              "Repair a Villa Before Moving In",
              "Fit Out a Shop",
              "Fix Furniture and Doors",
            ].map((service, index) => (
              <div key={index} className="bg-cream p-6 rounded-xl shadow hover:shadow-lg transition">
                <FaCheckCircle className="text-maroon mb-3" size={28} />
                <h3 className="font-semibold text-lg text-gray-900">{service}</h3>
                <p className="text-sm text-gray-500 mt-2">
                  Our team leader is in charge from start to handover.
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
