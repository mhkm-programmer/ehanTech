import { FaBolt, FaBuilding, FaTools, FaRulerCombined, FaCog, FaPlug, FaLightbulb, FaFan, FaCheckCircle, FaSolarPanel } from "react-icons/fa";
import WorkPhotos from "../../reusable/WorkPhotos";
import PageTitle from "../../reusable/PageTitle";
import ParallaxSection from "../../reusable/Parallax";

const Electricians = () => {
  return (
    <div className="font-sans text-gray-800 bg-white">
      <PageTitle title="Electricians | Ehan Tech Qatar" />

      <ParallaxSection
        title="Electricians Qatar"
        subTitle="Experienced Electricians. Safe Installations. Delivered Across Qatar."
      />

      <section className="max-w-7xl mx-auto px-5 sm:px-6 py-12 md:py-20 text-center">
        <span className="text-maroon text-xs font-bold uppercase tracking-[0.25em]">Ehan Tech</span>
        <h2 className="text-2xl md:text-5xl font-black text-gray-900 mt-3 md:mt-4 mb-4 md:mb-6 leading-tight">
          Experienced Electricians <span className="text-maroon">in Qatar</span>
        </h2>
        <p className="text-gray-500 text-base md:text-lg max-w-4xl mx-auto leading-relaxed">
          Ehan Tech provides experienced electricians across Qatar. We specialize in electrical installation, wiring, maintenance, troubleshooting, panel upgrades, lighting, and generator connections for residential and commercial projects.
        </p>
      </section>

      <section className="bg-cream py-12 md:py-16 px-5 sm:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 text-center">
          {[
            { icon: <FaBolt size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Electrical Installation", desc: "Wiring & installation for new buildings." },
            { icon: <FaCog size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Maintenance & Repair", desc: "Electrical troubleshooting & repairs." },
            { icon: <FaLightbulb size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Lighting Installation", desc: "Indoor & outdoor lighting solutions." },
            { icon: <FaPlug size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Switchboard Upgrades", desc: "Panel upgrades & circuit breakers." },
            { icon: <FaFan size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Ceiling Fan Installation", desc: "Fan installation & replacement." },
            { icon: <FaSolarPanel size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Solar Panel Wiring", desc: "Solar electrical connections." },
            { icon: <FaRulerCombined size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Generator Connections", desc: "Generator installation & transfer switches." },
            { icon: <FaTools size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Security System Wiring", desc: "CCTV & alarm system cabling." },
            { icon: <FaBuilding size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Commercial Electrical", desc: "Electrical work for offices & shops." },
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
            Our Electrical Services
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6">
            {[
              "Electrical Installation",
              "Wiring & Rewiring",
              "Lighting Installation",
              "Switchboard Upgrades",
              "Circuit Breaker Installation",
              "Ceiling Fan Installation",
              "Exhaust Fan Installation",
              "Generator Connections",
              "Solar Panel Wiring",
              "CCTV Wiring",
              "Alarm System Wiring",
              "Electrical Maintenance",
              "Troubleshooting & Repair",
              "Emergency Electrical",
              "Commercial Electrical",
              "Industrial Electrical",
              "Electrical Inspections",
              "Smart Home Wiring",
            ].slice(0, 8).map((service, index) => (
              <div key={index} className="bg-cream p-6 rounded-xl shadow hover:shadow-lg transition">
                <FaCheckCircle className="text-maroon mb-3" size={28} />
                <h3 className="font-semibold text-lg text-gray-900">{service}</h3>
                <p className="text-sm text-gray-500 mt-2">
                  Professional electrical services in Qatar.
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

export default Electricians;
