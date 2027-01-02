import { FaMicrophone, FaBuilding, FaTools, FaRulerCombined, FaMusic, FaChair, FaPalette, FaLightbulb, FaCog, FaCheckCircle } from "react-icons/fa";
import WorkPhotos from "../../reusable/WorkPhotos";
import PageTitle from "../../reusable/PageTitle";
import ParallaxSection from "../../reusable/Parallax";

const Stage_Setup = () => {
  return (
    <div className="font-sans text-gray-800 bg-white">
      <PageTitle title="Stage Setup | Ehan Tech Qatar" />

      <ParallaxSection
        title="Stage Setup Qatar"
        subTitle="Professional Stages. Perfect Events. Delivered Across Qatar."
      />

      <section className="max-w-7xl mx-auto px-5 sm:px-6 py-12 md:py-20 text-center">
        <span className="text-maroon text-xs font-bold uppercase tracking-[0.25em]">Ehan Tech</span>
        <h2 className="text-2xl md:text-5xl font-black text-gray-900 mt-3 md:mt-4 mb-4 md:mb-6 leading-tight">
          Professional Stage Setup <span className="text-maroon">in Qatar</span>
        </h2>
        <p className="text-gray-500 text-base md:text-lg max-w-4xl mx-auto leading-relaxed">
          Ehan Tech provides professional stage setup services in Qatar. We specialize in stage construction, decoration, lighting, sound system, backdrop design, and stage dismantling for weddings, conferences, concerts, and corporate events.
        </p>
      </section>

      <section className="bg-cream py-12 md:py-16 px-5 sm:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 text-center">
          {[
            { icon: <FaMicrophone size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Stage Construction", desc: "Custom stage builds for any event." },
            { icon: <FaPalette size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Stage Decoration", desc: "Elegant stage decor & themes." },
            { icon: <FaLightbulb size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Stage Lighting", desc: "Professional stage lighting systems." },
            { icon: <FaMusic size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Sound System Setup", desc: "PA & audio for stage events." },
            { icon: <FaChair size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Backdrop Design", desc: "Custom branded backdrop walls." },
            { icon: <FaCog size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "AV Equipment", desc: "Projectors, screens & AV setup." },
            { icon: <FaRulerCombined size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Stage Flooring", desc: "Dance floor & stage flooring." },
            { icon: <FaTools size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Stage Dismantling", desc: "Safe stage removal & storage." },
            { icon: <FaBuilding size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Event Coordination", desc: "Full stage & event coordination." },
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
            Our Stage Setup Services
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6">
            {[
              "Stage Construction",
              "Stage Decoration",
              "Stage Lighting",
              "Sound System Setup",
              "Backdrop Design",
              "AV Equipment Setup",
              "LED Screen Installation",
              "Stage Flooring",
              "Dance Floor Setup",
              "Curtain & Draping",
              "Stage Carpets",
              "Railing & Barriers",
              "Staircase Setup",
              "Red Carpet Setup",
              "Stage Dismantling",
              "Storage Services",
              "Transport & Logistics",
              "Event Coordination",
            ].slice(0, 8).map((service, index) => (
              <div key={index} className="bg-cream p-6 rounded-xl shadow hover:shadow-lg transition">
                <FaCheckCircle className="text-maroon mb-3" size={28} />
                <h3 className="font-semibold text-lg text-gray-900">{service}</h3>
                <p className="text-sm text-gray-500 mt-2">
                  Professional stage setup in Qatar.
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

export default Stage_Setup;
