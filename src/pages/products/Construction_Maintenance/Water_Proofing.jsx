import { FaBuilding, FaHardHat, FaShieldAlt, FaTools, FaRulerCombined, FaTint, FaWhatsapp, FaCheckCircle, FaHome, FaWater, FaFillDrip } from "react-icons/fa";
import { NavLink } from "react-router-dom";
import WorkPhotos from "../../reusable/WorkPhotos";
import PageTitle from "../../reusable/PageTitle";
import HeroSliderMultiPage from "../../reusable/HeroSliderMultiPage";

const Water_Proofing = () => {
  return (
    <div className="font-sans text-gray-800 bg-white">
      <PageTitle title="Waterproofing Services | Ehan Tech Construction & Trading Services Qatar" />

      {/* Hero */}
      <HeroSliderMultiPage
        slides={[
          {
            tag: "Ehan Tech — Waterproofing Specialists",
            title: "Professional<br/><span class='text-[#fbe29f]'>Waterproofing</span> Solutions Qatar",
            subtitle: "Terrace, bathroom, basement, roof, swimming pool & structural waterproofing — protecting your property from water damage across Qatar.",
            bg: "bg-gradient-to-br from-maroon to-maroon-deep",
            buttonText: "Get Free Quote",
            buttonLink: "https://wa.me/97450755702",
            secondButtonText: "Our Services",
            secondButtonLink: "#services",
          },
          {
            tag: "Leak-Free Guaranteed • 10-Year Warranty",
            title: "Complete Water<br/><span class='text-[#fbe29f]'>Protection Systems</span>",
            subtitle: "Liquid membrane, sheet membrane, epoxy coating, crack injection & drainage systems — engineered for Qatar's harsh climate.",
            bg: "bg-gradient-to-br from-[#0b0c10] to-[#1a1c23]",
            buttonText: "View Our Work",
            buttonLink: "/gallery",
            secondButtonText: "Contact Us",
            secondButtonLink: "/contact",
          },
          {
            tag: "Free site visit • Written quotation",
            title: "Emergency Leak<br/><span class='text-[#fbe29f]'>Repair Services</span>",
            subtitle: "Swimming pools, balconies, water tanks, foundations, retaining walls — we detect, repair and prevent water ingress permanently.",
            bg: "bg-gradient-to-br from-maroon-dark to-maroon",
            buttonText: "Book Free Inspection",
            buttonLink: "https://wa.me/97450755702",
            secondButtonText: "About Us",
            secondButtonLink: "/about-us",
          },
        ]}
      />

      {/* Intro */}
      <section className="max-w-7xl mx-auto px-5 sm:px-6 py-12 md:py-20 text-center">
        <span className="text-maroon text-xs font-bold uppercase tracking-[0.25em]">Ehan Tech</span>
        <h2 className="text-2xl md:text-5xl font-black text-gray-900 mt-3 md:mt-4 mb-4 md:mb-6 leading-tight">
          Professional Waterproofing <span className="text-maroon">Solutions in Qatar</span>
        </h2>
        <p className="text-gray-500 text-base md:text-lg max-w-4xl mx-auto leading-relaxed">
          Ehan Tech Construction and Trading Services provides complete waterproofing solutions in Qatar. We specialize in terrace waterproofing, bathroom waterproofing, basement waterproofing, roof coating, and structural water protection for residential and commercial properties.
        </p>
      </section>

      {/* Features */}
      <section className="bg-cream py-12 md:py-16 px-5 sm:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 text-center">
          {[
            { icon: <FaHome size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Terrace Waterproofing", desc: "Complete terrace & rooftop waterproofing with UV-protected coatings." },
            { icon: <FaTint size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Bathroom Waterproofing", desc: "Liquid membrane & sheet membrane waterproofing for wet areas." },
            { icon: <FaBuilding size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Basement Waterproofing", desc: "Below-grade waterproofing for basements, parking & foundations." },
            { icon: <FaFillDrip size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Roof Coating", desc: "Elastomeric roof coatings for heat reflection & leak prevention." },
            { icon: <FaWater size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Swimming Pool Waterproofing", desc: "Specialized pool waterproofing with ceramic & epoxy systems." },
            { icon: <FaShieldAlt size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Crack Injection", desc: "Epoxy & polyurethane injection for structural crack repair." },
            { icon: <FaTools size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Joint Sealants", desc: "Expansion joint sealing with high-performance sealants." },
            { icon: <FaRulerCombined size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Drainage Systems", desc: "Surface & subsurface drainage installation for water management." },
            { icon: <FaHardHat size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Inspection & Testing", desc: "Leak detection, moisture testing & quality verification." },
          ].slice(0, 6).map(({ icon, title, desc }, i) => (
            <div key={i} className="bg-white p-3 sm:p-8 rounded-2xl shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border border-gray-100">
              {icon}
              <h3 className="text-sm sm:text-lg font-bold text-gray-900 sm:mb-2">{title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Services */}
      <section id="services" className="py-14 md:py-20 px-5 sm:px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-6 md:mb-12">
            <span className="text-maroon text-xs font-bold uppercase tracking-[0.25em]">Our Services</span>
            <h2 className="text-2xl md:text-4xl font-black text-gray-900 mt-4">Waterproofing Services</h2>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {[
              "Terrace Waterproofing", "Bathroom Waterproofing", "Basement Waterproofing",
              "Roof Coating", "Swimming Pool Waterproofing", "Balcony Waterproofing",
              "Crack Injection Repair", "Expansion Joint Sealing", "Foundation Waterproofing",
              "Retaining Wall Waterproofing", "Water Tank Coating", "Pipe Leak Repair",
              "Liquid Membrane Application", "Sheet Membrane Installation", "Epoxy Floor Coating",
              "Drainage System Installation", "Leak Detection Service", "Moisture Testing",
            ].slice(0, 8).map((service, i) => (
              <div key={i} className="bg-cream p-3 sm:p-5 rounded-xl hover:shadow-md hover:-translate-y-0.5 transition-all border border-gray-100 flex items-center gap-3">
                <FaCheckCircle className="text-maroon shrink-0" size={18} />
                <span className="font-semibold text-gray-800 text-sm">{service}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <WorkPhotos className="bg-white" />

      {/* Why Choose */}
      <section className="bg-cream py-14 md:py-20 px-5 sm:px-6">
        <div className="max-w-6xl mx-auto text-center">
          <span className="text-maroon text-xs font-bold uppercase tracking-[0.25em]">Why Ehan Tech</span>
          <h2 className="text-2xl md:text-4xl font-black text-gray-900 mt-4 mb-6">Why Choose Ehan Tech?</h2>
          <p className="text-gray-500 max-w-3xl mx-auto mb-6 md:mb-10 hidden sm:block">We deliver waterproofing excellence with proven systems, quality materials, and guaranteed workmanship.</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6">
            {[
              { title: "Written Quotation", desc: "Clear scope, materials and price" },
              { title: "Free Inspection", desc: "No-cost leak detection & quote" },
              { title: "Premium Materials", desc: "Sika, BASF & global brands" },
              { title: "Skilled Team", desc: "Trained waterproofing specialists" },
              { title: "10-Year Warranty", desc: "Long-term protection guarantee" },
              { title: "Competitive Pricing", desc: "Transparent rates, no hidden costs" },
              { title: "Quick Response", desc: "Emergency leak repair available" },
              { title: "Fully Insured", desc: "Complete insurance coverage" },
            ].slice(0, 4).map((item, i) => (
              <div key={i} className="bg-white p-4 sm:p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow border border-gray-100">
                <FaHardHat className="text-maroon text-2xl mx-auto mb-3" />
                <h3 className="font-bold text-gray-900 mb-1">{item.title}</h3>
                <p className="hidden sm:block text-gray-500 text-xs">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-br from-maroon to-maroon-dark py-10 md:py-20 px-5 sm:px-6 text-center">
        <h2 className="text-2xl md:text-4xl font-black text-white mb-4">Need Waterproofing in Qatar?</h2>
        <p className="text-[#fbe29f] text-base md:text-lg mb-6 md:mb-8 max-w-xl mx-auto">Contact Ehan Tech for a free inspection and competitive quote.</p>
        <div className="flex gap-4 justify-center flex-wrap">
          <a href="https://wa.me/97450755702" target="_blank" rel="noopener noreferrer" className="bg-white text-maroon px-5 py-3 sm:px-8 sm:py-4 rounded-xl font-bold uppercase text-sm tracking-wider hover:bg-[#fbe29f] hover:-translate-y-0.5 transition-all shadow-xl flex items-center gap-2">
            <FaWhatsapp size={20} className="text-[#25D366]" /> Get a Free Quote
          </a>
          <NavLink to="/contact" className="border-2 border-white text-white px-5 py-3 sm:px-8 sm:py-4 rounded-xl font-bold uppercase text-sm tracking-wider hover:bg-white hover:text-maroon hover:-translate-y-0.5 transition-all">
            Contact Us
          </NavLink>
        </div>
        <p className="mt-6 text-gray-200 text-sm">Serving all of Doha and Qatar • Free site visit • Written quotation</p>
      </section>
    </div>
  );
};

export default Water_Proofing;
