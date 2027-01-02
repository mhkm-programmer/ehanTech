import { Link } from "react-router-dom";
import { FaBolt, FaBroom, FaBuilding, FaCheckCircle, FaFill, FaHardHat, FaHome, FaTint, FaUserCog, FaWrench } from "react-icons/fa";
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
          Cleaning, moving, repairs and trades. Tell us the job, and our team comes with a team leader and tools, finishes it and hands it over. You pay a written price for the work. We do not hire out workers.
        </p>
      </section>

      <section className="bg-cream py-12 md:py-16 px-5 sm:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 text-center">
          {[
            [FaBroom, "Cleaning and Hospitality Team", "Homes, offices, villas and events.", "/hospitality-cleaning-qatar"],
            [FaHome, "Housekeeping Team", "Rooms, kitchens and laundry in order.", "/housekeeping-services-qatar"],
            [FaBuilding, "Office Cleaning Team", "Clean desks, floors and windows.", "/office-cleaning-qatar"],
            [FaHardHat, "General Work Team", "Loading, moving, clearing and setting up.", "/general-work-team-qatar"],
            [FaUserCog, "Skilled Work Team", "Several trades in one project.", "/skilled-work-team-qatar"],
            [FaWrench, "Carpentry Team", "Doors, cabinets, furniture and repairs.", "/carpenters-qatar"],
            [FaBolt, "Electrical Team", "Wiring, lights, panels and faults.", "/electricians-qatar"],
            [FaTint, "Plumbing Team", "Pipes, drains, bathrooms and leaks.", "/plumbers-qatar"],
            [FaFill, "Painting Team", "Walls prepared and painted.", "/painters-qatar"],
          ].map(([Icon, title, desc, to]) => (
            <Link key={to} to={to} className="bg-white p-4 sm:p-8 rounded-lg border border-gray-200 hover:border-maroon transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-maroon">
              <Icon size={34} aria-hidden="true" className="mx-auto mb-2 sm:mb-4 text-maroon" />
              <h3 className="text-sm sm:text-xl font-semibold sm:mb-2 text-gray-900">{title}</h3>
              <p className="hidden sm:block text-gray-600 text-sm">{desc}</p>
            </Link>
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
