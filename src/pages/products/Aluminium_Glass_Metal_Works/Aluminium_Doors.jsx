import {
  FaDoorOpen,
  FaBuilding,
  FaGlassMartini,
  FaShieldAlt,
  FaTools,
  FaRulerCombined,
  FaHammer,
  FaLock,
  FaWhatsapp,
  FaCheckCircle,
  FaHardHat,
  FaWindowRestore,
} from "react-icons/fa";
import { NavLink } from "react-router-dom";
import WorkPhotos from "../../reusable/WorkPhotos";
import PageTitle from "../../reusable/PageTitle";
import HeroSliderMultiPage from "../../reusable/HeroSliderMultiPage";

const Aluminium_Doors = () => {
  return (
    <div className="font-sans text-gray-800 bg-white">
      <PageTitle title="Aluminium Doors | Ehan Tech Construction & Trading Services Qatar" />

      {/* Hero */}
      <HeroSliderMultiPage
        slides={[
          {
            tag: "Ehan Tech — Aluminium Door Specialists",
            title: "Premium<br/><span class='text-[#fbe29f]'>Aluminium Doors</span> Qatar",
            subtitle: "Sliding doors, hinged doors, folding doors, security doors & custom aluminium solutions for villas, offices, shops and commercial properties across Qatar.",
            bg: "bg-gradient-to-br from-maroon to-maroon-deep",
            buttonText: "Get Free Quote",
            buttonLink: "https://wa.me/97450755702",
            secondButtonText: "Our Services",
            secondButtonLink: "#services",
          },
          {
            tag: "Custom Sizes • Thermal Break Technology",
            title: "Strong & Stylish<br/><span class='text-[#fbe29f]'>Door Solutions</span>",
            subtitle: "Bi-fold, patio, entrance, balcony & glass doors — made to measure with premium aluminium profiles and expert installation.",
            bg: "bg-gradient-to-br from-[#0b0c10] to-[#1a1c23]",
            buttonText: "View Our Work",
            buttonLink: "/gallery",
            secondButtonText: "Contact Us",
            secondButtonLink: "/contact",
          },
          {
            tag: "Free site visit • Written quotation",
            title: "Every Door<br/><span class='text-[#fbe29f]'>Built to Last</span>",
            subtitle: "Security doors with multi-point locking, automatic doors, commercial heavy-duty doors & complete door repair & glass replacement services.",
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
          Premium Aluminium Doors <span className="text-maroon">in Qatar</span>
        </h2>
        <p className="text-gray-500 text-base md:text-lg max-w-4xl mx-auto leading-relaxed">
          Ehan Tech provides complete aluminium door solutions in Qatar. We specialize in sliding doors, hinged doors, folding doors, and custom aluminium doors for villas, offices, shops, and commercial properties.
        </p>
      </section>

      {/* Features */}
      <section className="bg-cream py-12 md:py-16 px-5 sm:px-6" id="services">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 text-center">
          {[
            { icon: <FaDoorOpen size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Sliding Doors", desc: "Smooth-glide aluminium sliding doors for patios, balconies & rooms." },
            { icon: <FaHammer size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Hinged Doors", desc: "Classic hinged aluminium doors for entrances & interiors." },
            { icon: <FaWindowRestore size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Folding Doors", desc: "Space-saving bi-fold & multi-fold aluminium door systems." },
            { icon: <FaLock size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Security Doors", desc: "Reinforced aluminium security doors with multi-point locking." },
            { icon: <FaGlassMartini size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Glass Doors", desc: "Aluminium-framed glass doors for modern & commercial spaces." },
            { icon: <FaBuilding size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Commercial Doors", desc: "Heavy-duty aluminium doors for shops, offices & warehouses." },
            { icon: <FaRulerCombined size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Custom Sizes", desc: "Bespoke aluminium doors manufactured to any size." },
            { icon: <FaTools size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Expert Installation", desc: "Professional installation by experienced technicians." },
            { icon: <FaShieldAlt size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Thermal Break", desc: "Energy-efficient thermal break technology for insulation." },
          ].slice(0, 6).map(({ icon, title, desc }, i) => (
            <div key={i} className="bg-white p-3 sm:p-8 rounded-2xl shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border border-gray-100">
              {icon}
              <h3 className="text-sm sm:text-lg font-bold text-gray-900 sm:mb-2">{title}</h3>
              <p className="hidden sm:block text-gray-500 text-sm">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Services */}
      <section className="py-14 md:py-20 px-5 sm:px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-6 md:mb-12">
            <span className="text-maroon text-xs font-bold uppercase tracking-[0.25em]">Our Services</span>
            <h2 className="text-2xl md:text-4xl font-black text-gray-900 mt-4">Aluminium Door Services</h2>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {["Sliding Doors","Hinged Doors","Folding Doors","Bi-fold Doors","Security Doors","Glass Doors","French Doors","Patio Doors","Balcony Doors","Entrance Doors","Interior Doors","Commercial Doors","Custom Doors","Door Repair","Door Replacement","Glass Replacement","Handle & Lock","Automatic Doors"].slice(0, 8).map((s, i) => (
              <div key={i} className="bg-cream p-3 sm:p-5 rounded-xl hover:shadow-md hover:-translate-y-0.5 transition-all border border-gray-100 flex items-center gap-3">
                <FaCheckCircle className="text-maroon shrink-0" size={18} />
                <span className="font-semibold text-gray-800 text-sm">{s}</span>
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
          <p className="text-gray-500 max-w-3xl mx-auto mb-6 md:mb-10 hidden sm:block">Quality aluminium doors, modern designs and professional installation.</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6">
            {[
              {title:"Free Inspection",desc:"No-cost assessment"},
              {title:"Custom Design",desc:"Made to your size"},
              {title:"Quality Materials",desc:"Premium aluminium"},
              {title:"Professional Team",desc:"Skilled installers"},
              {title:"On-Time Delivery",desc:"On schedule"},
              {title:"Fair Pricing",desc:"No hidden costs"},
              {title:"After-Service",desc:"Warranty support"},
              {title:"Fully Insured",desc:"Full coverage"},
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
        <h2 className="text-2xl md:text-4xl font-black text-white mb-4">Need Aluminium Doors in Qatar?</h2>
        <p className="text-[#fbe29f] text-base md:text-lg mb-6 md:mb-8 max-w-xl mx-auto">Contact Ehan Tech for a free quote.</p>
        <div className="flex gap-4 justify-center flex-wrap">
          <a href="https://wa.me/97450755702" target="_blank" rel="noopener noreferrer" className="bg-white text-maroon px-5 py-3 sm:px-8 sm:py-4 rounded-xl font-bold uppercase text-sm tracking-wider hover:bg-[#fbe29f] transition-all shadow-xl flex items-center gap-2">
            <FaWhatsapp size={20} className="text-[#25D366]" /> Get a Free Quote
          </a>
          <NavLink to="/contact" className="border-2 border-white text-white px-5 py-3 sm:px-8 sm:py-4 rounded-xl font-bold uppercase tracking-wider hover:bg-white hover:text-maroon transition-all">
            Contact Us
          </NavLink>
        </div>
        <p className="mt-6 text-gray-200 text-sm">Serving all of Qatar • Free site visit • Written quotation</p>
      </section>
    </div>
  );
};

export default Aluminium_Doors;
