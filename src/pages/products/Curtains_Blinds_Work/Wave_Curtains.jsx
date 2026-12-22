import { FaWindowRestore, FaBuilding, FaTools, FaShieldAlt, FaRulerCombined, FaStar, FaEye, FaWhatsapp, FaCheckCircle, FaHardHat, FaWaveSquare } from "react-icons/fa";
import { NavLink } from "react-router-dom";
import WorkPhotos from "../../reusable/WorkPhotos";
import PageTitle from "../../reusable/PageTitle";
import ParallaxSection from "../../reusable/Parallax";

const Wave_Curtains = () => {
  return (
    <div className="font-sans text-gray-800 bg-white">
      <PageTitle title="Wave Curtains | Ehan Tech Qatar" />

      <ParallaxSection
        title="Wave Curtains Qatar"
        subTitle="Modern Waves. Clean Lines. Delivered Across Qatar."
      />

      <section className="max-w-7xl mx-auto px-5 sm:px-6 py-12 md:py-20 text-center">
        <span className="text-maroon text-xs font-bold uppercase tracking-[0.25em]">Ehan Tech</span>
        <h2 className="text-2xl md:text-5xl font-black text-gray-900 mt-3 md:mt-4 mb-4 md:mb-6 leading-tight">
          Premium Wave Curtains <span className="text-maroon">in Qatar</span>
        </h2>
        <p className="text-gray-500 text-base md:text-lg max-w-4xl mx-auto leading-relaxed">
          Ehan Tech provides complete wave curtain solutions in Qatar. We specialize in modern wave-pleat curtains, wave fold drapes, ripple fold curtains, and custom wave curtains for villas, hotels, offices, and contemporary interiors.
        </p>
      </section>

      <section className="bg-cream py-12 md:py-16 px-5 sm:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 text-center">
          {[
            { icon: <FaWaveSquare size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Wave Pleat Curtains", desc: "Modern wave-pleat design for clean architectural lines." },
            { icon: <FaWindowRestore size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Ripple Fold", desc: "Ripple fold curtains for contemporary spaces." },
            { icon: <FaEye size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Sheer Waves", desc: "Light sheer wave curtains for soft elegance." },
            { icon: <FaStar size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Blackout Waves", desc: "Wave curtains with blackout lining." },
            { icon: <FaBuilding size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Commercial Waves", desc: "Wave curtains for hotels & offices." },
            { icon: <FaTools size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Custom Made", desc: "Bespoke wave curtains to your size." },
            { icon: <FaRulerCombined size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Free Measurement", desc: "Professional on-site measurement." },
            { icon: <FaShieldAlt size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Quality Fabrics", desc: "Premium wave curtain materials." },
            { icon: <FaHardHat size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Expert Installation", desc: "Professional fitting by experts." },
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
            <h2 className="text-2xl md:text-4xl font-black text-gray-900 mt-4">Wave Curtain Services</h2>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {["Wave Pleat Curtains","Ripple Fold Curtains","Sheer Wave Curtains","Blackout Wave Curtains","Villa Wave Curtains","Hotel Wave Curtains","Office Wave Curtains","Living Room Waves","Bedroom Waves","Custom Wave Curtains","Wave Track System","Wave Repair","Track Installation","Free Measurement","Free Consultation","Wave Curtain Fabrics","Motorized Waves","Wave Solutions"].slice(0, 8).map((s, i) => (
              <div key={i} className="bg-cream p-3 sm:p-5 rounded-xl hover:shadow-md hover:-translate-y-0.5 transition-all border border-gray-100 flex items-center gap-3">
                <FaCheckCircle className="text-maroon shrink-0" size={18} />
                <span className="font-semibold text-gray-800 text-sm">{s}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <WorkPhotos className="bg-white" />

      <section className="bg-cream py-14 md:py-20 px-5 sm:px-6">
        <div className="max-w-6xl mx-auto text-center">
          <span className="text-maroon text-xs font-bold uppercase tracking-[0.25em]">Why Ehan Tech</span>
          <h2 className="text-2xl md:text-4xl font-black text-gray-900 mt-4 mb-6">Why Choose Ehan Tech?</h2>
          <p className="text-gray-500 max-w-3xl mx-auto mb-6 md:mb-10 hidden sm:block">Quality wave curtains, expert fitting and professional service.</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6">
            {[{title:"Free Measurement",desc:"No-cost site visit"},{title:"Custom Made",desc:"Made to your size"},{title:"Modern Design",desc:"Contemporary styles"},{title:"Expert Fitting",desc:"Skilled installers"},{title:"On-Time Delivery",desc:"On schedule"},{title:"Fair Pricing",desc:"No hidden costs"},{title:"After-Service",desc:"Warranty support"},{title:"Fully Insured",desc:"Full coverage"}].slice(0, 4).map((item, i) => (
              <div key={i} className="bg-white p-4 sm:p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow border border-gray-100">
                <FaHardHat className="text-maroon text-2xl mx-auto mb-3" />
                <h3 className="font-bold text-gray-900 mb-1">{item.title}</h3>
                <p className="hidden sm:block text-gray-500 text-xs">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-gradient-to-br from-maroon to-maroon-dark py-10 md:py-20 px-5 sm:px-6 text-center">
        <h2 className="text-2xl md:text-4xl font-black text-white mb-4">Need Wave Curtains in Qatar?</h2>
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

export default Wave_Curtains;
