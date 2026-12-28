import { FaBuilding, FaTools, FaRulerCombined, FaPalette, FaLaptop, FaLightbulb, FaCouch, FaPaintBrush, FaCheckCircle, FaVectorSquare } from "react-icons/fa";
import WorkPhotos from "../../reusable/WorkPhotos";
import PageTitle from "../../reusable/PageTitle";
import ParallaxSection from "../../reusable/Parallax";

const Exhibition_Booth_Design = () => {
  return (
    <div className="font-sans text-gray-800 bg-white">
      <PageTitle title="Exhibition Booth Design | Ehan Tech Qatar" />

      <ParallaxSection
        title="Exhibition Booth Design Qatar"
        subTitle="Creative Booths. Professional Setup. Delivered Across Qatar."
      />

      <section className="max-w-7xl mx-auto px-5 sm:px-6 py-12 md:py-20 text-center">
        <span className="text-maroon text-xs font-bold uppercase tracking-[0.25em]">Ehan Tech</span>
        <h2 className="text-2xl md:text-5xl font-black text-gray-900 mt-3 md:mt-4 mb-4 md:mb-6 leading-tight">
          Professional Exhibition Booth Design <span className="text-maroon">in Qatar</span>
        </h2>
        <p className="text-gray-500 text-base md:text-lg max-w-4xl mx-auto leading-relaxed">
          Ehan Tech provides exhibition booth design and installation services in Qatar. We specialize in custom booth design, modular booth systems, backdrop design, signage, lighting, and complete exhibition stand setup for trade shows and expos.
        </p>
      </section>

      <section className="bg-cream py-12 md:py-16 px-5 sm:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 text-center">
          {[
            { icon: <FaVectorSquare size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Custom Booth Design", desc: "Bespoke exhibition booth designs." },
            { icon: <FaPalette size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Modular Booths", desc: "Flexible modular booth systems." },
            { icon: <FaBuilding size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Booth Installation", desc: "Professional on-site booth setup." },
            { icon: <FaLightbulb size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Booth Lighting", desc: "Spotlights, LED & accent lighting." },
            { icon: <FaLaptop size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Digital Displays", desc: "LED screens & interactive displays." },
            { icon: <FaPaintBrush size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Backdrop Design", desc: "Custom branded backdrop walls." },
            { icon: <FaCouch size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Booth Furniture", desc: "Furniture & seating for booths." },
            { icon: <FaRulerCombined size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Signage & Graphics", desc: "Banners, signs & vinyl graphics." },
            { icon: <FaTools size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Booth Dismantling", desc: "Safe dismantling & storage." },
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
            Our Booth Design Services
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6">
            {[
              "Custom Booth Design",
              "Modular Booth Systems",
              "Booth Installation",
              "Booth Dismantling",
              "Backdrop Design",
              "Branded Walls",
              "Booth Lighting",
              "LED Screen Setup",
              "Interactive Displays",
              "Signage & Banners",
              "Vinyl Graphics",
              "Booth Furniture",
              "Carpet & Flooring",
              "Storage Solutions",
              "Booth Maintenance",
              "Design Consultation",
              "3D Booth Rendering",
              "On-Site Support",
            ].slice(0, 8).map((service, index) => (
              <div key={index} className="bg-cream p-6 rounded-xl shadow hover:shadow-lg transition">
                <FaCheckCircle className="text-maroon mb-3" size={28} />
                <h3 className="font-semibold text-lg text-gray-900">{service}</h3>
                <p className="text-sm text-gray-500 mt-2">
                  Professional booth design in Qatar.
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

export default Exhibition_Booth_Design;
