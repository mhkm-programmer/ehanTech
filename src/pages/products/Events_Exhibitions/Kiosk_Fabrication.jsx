import { FaStore, FaBuilding, FaTools, FaRulerCombined, FaCog, FaPaintBrush, FaCut, FaHammer, FaCheckCircle, FaHardHat } from "react-icons/fa";
import WorkPhotos from "../../reusable/WorkPhotos";
import PageTitle from "../../reusable/PageTitle";
import ParallaxSection from "../../reusable/Parallax";

const Kiosk_Fabrication = () => {
  return (
    <div className="font-sans text-gray-800 bg-white">
      <PageTitle title="Kiosk Fabrication | Ehan Tech Qatar" />

      <ParallaxSection
        title="Kiosk Fabrication Qatar"
        subTitle="Custom Kiosks. Quality Build. Delivered Across Qatar."
      />

      <section className="max-w-7xl mx-auto px-5 sm:px-6 py-12 md:py-20 text-center">
        <span className="text-maroon text-xs font-bold uppercase tracking-[0.25em]">Ehan Tech</span>
        <h2 className="text-2xl md:text-5xl font-black text-gray-900 mt-3 md:mt-4 mb-4 md:mb-6 leading-tight">
          Custom Kiosk Fabrication <span className="text-maroon">in Qatar</span>
        </h2>
        <p className="text-gray-500 text-base md:text-lg max-w-4xl mx-auto leading-relaxed">
          Ehan Tech provides custom kiosk fabrication services in Qatar. We specialize in retail kiosks, food kiosks, information kiosks, mall kiosks, display counters, and custom booth fabrication for shopping malls, exhibitions, and commercial spaces.
        </p>
      </section>

      <section className="bg-cream py-12 md:py-16 px-5 sm:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 text-center">
          {[
            { icon: <FaStore size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Retail Kiosks", desc: "Custom retail & brand kiosk fabrication." },
            { icon: <FaCut size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Food Kiosks", desc: "Kiosks for food & beverage outlets." },
            { icon: <FaBuilding size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Mall Kiosks", desc: "Kiosks designed for shopping malls." },
            { icon: <FaHammer size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Information Kiosks", desc: "Digital & display information kiosks." },
            { icon: <FaPaintBrush size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Display Counters", desc: "Custom display counters & showcases." },
            { icon: <FaCog size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Modular Kiosks", desc: "Flexible modular kiosk systems." },
            { icon: <FaRulerCombined size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Custom Designs", desc: "Bespoke kiosk designs for any brand." },
            { icon: <FaTools size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "On-Site Installation", desc: "Professional installation & setup." },
            { icon: <FaHardHat size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Turnkey Solutions", desc: "Complete fabrication to installation." },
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
            Our Kiosk Fabrication Services
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6">
            {[
              "Retail Kiosks",
              "Food Kiosks",
              "Mall Kiosks",
              "Information Kiosks",
              "Display Counters",
              "Modular Kiosks",
              "Custom Kiosk Design",
              "Metal Fabrication",
              "Wood Fabrication",
              "Aluminum Framework",
              "Glass Fitting",
              "Lighting Installation",
              "Signage Installation",
              "Painting & Finishing",
              "On-Site Installation",
              "Dismantling Services",
              "Maintenance Services",
              "Turnkey Solutions",
            ].slice(0, 8).map((service, index) => (
              <div key={index} className="bg-cream p-6 rounded-xl shadow hover:shadow-lg transition">
                <FaCheckCircle className="text-maroon mb-3" size={28} />
                <h3 className="font-semibold text-lg text-gray-900">{service}</h3>
                <p className="text-sm text-gray-500 mt-2">
                  Professional kiosk fabrication in Qatar.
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

export default Kiosk_Fabrication;
