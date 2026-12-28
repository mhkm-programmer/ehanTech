import { FaFill, FaBuilding, FaTools, FaRulerCombined, FaPalette, FaBrush, FaPaintBrush, FaCheckCircle, FaHardHat, FaSprayCan } from "react-icons/fa";
import WorkPhotos from "../../reusable/WorkPhotos";
import PageTitle from "../../reusable/PageTitle";
import ParallaxSection from "../../reusable/Parallax";

const Painters = () => {
  return (
    <div className="font-sans text-gray-800 bg-white">
      <PageTitle title="Painters | Ehan Tech Qatar" />

      <ParallaxSection
        title="Painters Qatar"
        subTitle="Professional Painting. Perfect Finishing. Delivered Across Qatar."
      />

      <section className="max-w-7xl mx-auto px-5 sm:px-6 py-12 md:py-20 text-center">
        <span className="text-maroon text-xs font-bold uppercase tracking-[0.25em]">Ehan Tech</span>
        <h2 className="text-2xl md:text-5xl font-black text-gray-900 mt-3 md:mt-4 mb-4 md:mb-6 leading-tight">
          Professional Painters <span className="text-maroon">in Qatar</span>
        </h2>
        <p className="text-gray-500 text-base md:text-lg max-w-4xl mx-auto leading-relaxed">
          Ehan Tech provides professional painters across Qatar. We specialize in interior painting, exterior painting, decorative painting, industrial coating, wall finishing, and paint restoration for residential and commercial properties.
        </p>
      </section>

      <section className="bg-cream py-12 md:py-16 px-5 sm:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 text-center">
          {[
            { icon: <FaFill size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Interior Painting", desc: "Professional interior wall painting." },
            { icon: <FaBuilding size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Exterior Painting", desc: "Durable exterior paint for buildings." },
            { icon: <FaPalette size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Decorative Painting", desc: "Texture & decorative wall finishes." },
            { icon: <FaBrush size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Wall Finishing", desc: "Smooth wall prep & finishing." },
            { icon: <FaSprayCan size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Spray Painting", desc: "Efficient spray painting for large areas." },
            { icon: <FaPaintBrush size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Industrial Coating", desc: "Heavy-duty coating for industrial sites." },
            { icon: <FaRulerCombined size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Color Consultation", desc: "Expert color matching & advice." },
            { icon: <FaTools size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Paint Restoration", desc: "Restoration of old painted surfaces." },
            { icon: <FaHardHat size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Commercial Painting", desc: "Painting for offices & shops." },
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
            Our Painting Services
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6">
            {[
              "Interior Painting",
              "Exterior Painting",
              "Wall Preparation",
              "Ceiling Painting",
              "Wood Painting",
              "Metal Painting",
              "Spray Painting",
              "Texture Finishing",
              "Decorative Painting",
              "Industrial Coating",
              "Anti-Corrosion Coating",
              "Waterproof Coating",
              "Paint Restoration",
              "Color Consultation",
              "Villa Painting",
              "Office Painting",
              "Commercial Painting",
              "Maintenance Painting",
            ].slice(0, 8).map((service, index) => (
              <div key={index} className="bg-cream p-6 rounded-xl shadow hover:shadow-lg transition">
                <FaCheckCircle className="text-maroon mb-3" size={28} />
                <h3 className="font-semibold text-lg text-gray-900">{service}</h3>
                <p className="text-sm text-gray-500 mt-2">
                  Professional painting services in Qatar.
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

export default Painters;
