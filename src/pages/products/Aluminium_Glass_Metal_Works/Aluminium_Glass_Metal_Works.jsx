import { FaDoorOpen, FaBuilding, FaGlassMartini, FaShieldAlt, FaTools, FaRulerCombined, FaLock, FaArrowUp, FaCheckCircle, FaWindowRestore } from "react-icons/fa";
import WorkPhotos from "../../reusable/WorkPhotos";
import PageTitle from "../../reusable/PageTitle";
import HeroSliderMultiPage from "../../reusable/HeroSliderMultiPage";

const Aluminium_Glass_Metal_Works = () => {
  return (
    <div className="font-sans text-gray-800 bg-white">
      <PageTitle title="Aluminium, Glass & Metal Works | Ehan Tech Qatar" />

      <HeroSliderMultiPage
        slides={[
          {
            tag: "Ehan Tech — Fabrication Specialists",
            title: "Premium<br/><span class='text-[#fbe29f]'>Aluminium, Glass & Metal</span>",
            subtitle: "Comprehensive fabrication services including aluminium doors, glass partitions, steel gates, pergolas, and custom metal structures for properties across Qatar.",
            bg: "bg-gradient-to-br from-maroon to-maroon-deep",
            buttonText: "Get Free Quote",
            buttonLink: "https://wa.me/97450755702",
            secondButtonText: "Our Services",
            secondButtonLink: "#services",
          },
          {
            tag: "Custom Fabrication • Precision Engineering",
            title: "Complete<br/><span class='text-[#fbe29f]'>Architectural Solutions</span>",
            subtitle: "From frameless shower glass to heavy-duty steel gates and energy-efficient aluminium windows — expertly manufactured and installed to the highest standards.",
            bg: "bg-gradient-to-br from-[#0b0c10] to-[#1a1c23]",
            buttonText: "View Our Work",
            buttonLink: "/gallery",
            secondButtonText: "Contact Us",
            secondButtonLink: "/contact",
          },
          {
            tag: "Free site visit • Written quotation",
            title: "Built for Strength<br/><span class='text-[#fbe29f]'>& Elegance</span>",
            subtitle: "Providing robust metalworks, elegant glass installations, and reliable aluminium structures with full maintenance and repair services across Qatar.",
            bg: "bg-gradient-to-br from-maroon-dark to-maroon",
            buttonText: "Book Free Inspection",
            buttonLink: "https://wa.me/97450755702",
            secondButtonText: "About Us",
            secondButtonLink: "/about-us",
          }
        ]}
      />

      <section className="max-w-7xl mx-auto px-5 sm:px-6 py-12 md:py-20 text-center">
        <span className="text-maroon text-xs font-bold uppercase tracking-[0.25em]">Ehan Tech</span>
        <h2 className="text-2xl md:text-5xl font-black text-gray-900 mt-3 md:mt-4 mb-4 md:mb-6 leading-tight">
          Premium Aluminium & Glass Solutions <span className="text-maroon">in Qatar</span>
        </h2>
        <p className="text-gray-500 text-base md:text-lg max-w-4xl mx-auto leading-relaxed">
          Ehan Tech provides complete aluminium, glass and metal fabrication services in Qatar.
        </p>
      </section>

      <section id="services" className="bg-cream py-12 md:py-16 px-5 sm:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 text-center">
          {[
            { icon: <FaDoorOpen size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Aluminium Doors & Windows", desc: "Strong, stylish and energy-efficient solutions." },
            { icon: <FaGlassMartini size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Premium Glass Installation", desc: "Glass partitions, shower glass, doors and mirrors." },
            { icon: <FaShieldAlt size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Metal Fabrication", desc: "Custom steel gates, railings and structures." },
            { icon: <FaRulerCombined size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Custom Measurement", desc: "Professional site measurement & fabrication." },
            { icon: <FaTools size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Expert Installation", desc: "Experienced technicians for perfect fitting." },
            { icon: <FaBuilding size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "All Properties", desc: "Villas, offices, shops, hotels & industrial." },
            { icon: <FaLock size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Automatic Gates", desc: "Sliding & swing gates with remote access." },
            { icon: <FaArrowUp size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Railings & Balustrades", desc: "Stainless steel, glass & aluminium railings." },
            { icon: <FaWindowRestore size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Pergolas & Shading", desc: "Custom pergolas, parking shades & outdoor." },
          ].slice(0, 6).map(({ icon, title, desc }, i) => (
            <div key={i} className="bg-white p-3 sm:p-8 rounded-2xl shadow-md hover:shadow-xl hover:-translate-y-1 transition-all border border-gray-100">
              {icon}
              <h3 className="text-sm sm:text-lg font-bold text-gray-900 sm:mb-2">{title}</h3>
              <p className="hidden sm:block text-gray-500 text-sm">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="py-14 md:py-20 px-5 sm:px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-6 md:mb-12">
            <span className="text-maroon text-xs font-bold uppercase tracking-[0.25em]">Our Services</span>
            <h2 className="text-2xl md:text-4xl font-black text-gray-900 mt-4">Our Services</h2>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {["Aluminium Doors","Aluminium Windows","Glass Partitions","Glass Doors","Shower Glass","Mirror Works","Steel Gates","Sliding Gates","Automatic Gates","Stair Railings","Balustrades","Pergola Works","Car Parking Shades","Facade Cladding","Curtain Walling","Aluminium Composite Panels","Steel Fabrication","Custom Metal Works"].slice(0, 8).map((s, i) => (
              <div key={i} className="bg-cream p-3 sm:p-5 rounded-xl hover:shadow-md hover:-translate-y-0.5 transition-all border border-gray-100 flex items-center gap-3">
                <FaCheckCircle className="text-maroon shrink-0" size={18} />
                <span className="font-semibold text-gray-800 text-sm">{s}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <WorkPhotos className="bg-white" />

    </div>
  );
};

export default Aluminium_Glass_Metal_Works;
