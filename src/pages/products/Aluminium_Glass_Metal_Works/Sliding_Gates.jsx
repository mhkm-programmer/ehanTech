import {
  FaDoorOpen,
  FaBuilding,
  FaShieldAlt,
  FaTools,
  FaRulerCombined,
  FaHammer,
  FaLock,
  FaWhatsapp,
  FaCheckCircle,
  FaHardHat,
  FaCar,
  FaArrowsAltH,
} from "react-icons/fa";
import { NavLink } from "react-router-dom";
import CustomerReviews from "../../Home/CustomerReviews";
import PageTitle from "../../reusable/PageTitle";
import HeroSliderMultiPage from "../../reusable/HeroSliderMultiPage";

const Sliding_Gates = () => {
  return (
    <div className="font-sans text-gray-800 bg-white">
      <PageTitle title="Sliding Gates | Ehan Tech Construction & Trading Services Qatar" />

      {/* Hero */}
      <HeroSliderMultiPage
        slides={[
          {
            tag: "Ehan Tech — Sliding Gate Specialists",
            title: "Premium<br/><span class='text-[#fbe29f]'>Sliding Gates</span> Qatar",
            subtitle: "Manual sliding gates, automatic sliding gates, cantilever gates & custom sliding gate systems for villas, compounds and commercial properties across Qatar.",
            bg: "bg-gradient-to-br from-[#8A1538] to-[#3d0917]",
            buttonText: "Get Free Quote",
            buttonLink: "https://wa.me/97450755702",
            secondButtonText: "Our Services",
            secondButtonLink: "#services",
          },
          {
            tag: "Track & Trackless • Remote Control Access",
            title: "Smooth & Secure<br/><span class='text-[#fbe29f]'>Gate Solutions</span>",
            subtitle: "Cantilever, track, security & parking sliding gates — built with premium steel, precision-fabricated and professionally installed.",
            bg: "bg-gradient-to-br from-[#0b0c10] to-[#1a1c23]",
            buttonText: "View Our Work",
            buttonLink: "/gallery",
            secondButtonText: "Contact Us",
            secondButtonLink: "/contact",
          },
          {
            tag: "MME Licensed • ISO Certified",
            title: "Every Gate<br/><span class='text-[#fbe29f]'>Built to Last</span>",
            subtitle: "Villa & compound sliding gates, commercial & industrial sliding gates, motor installation, gate automation & complete sliding gate repair services.",
            bg: "bg-gradient-to-br from-[#5a0e24] to-[#8A1538]",
            buttonText: "Book Free Inspection",
            buttonLink: "https://wa.me/97450755702",
            secondButtonText: "About Us",
            secondButtonLink: "/about-us",
          },
        ]}
      />

      {/* Intro */}
      <section className="max-w-7xl mx-auto px-6 py-20 text-center">
        <span className="text-[#8A1538] text-xs font-bold uppercase tracking-[0.25em]">Ehan Tech</span>
        <h2 className="text-3xl md:text-5xl font-black text-gray-900 mt-4 mb-6 leading-tight">
          Premium Sliding Gates <span className="text-[#8A1538]">in Qatar</span>
        </h2>
        <p className="text-gray-500 text-lg max-w-4xl mx-auto leading-relaxed">
          Ehan Tech provides complete sliding gate solutions in Qatar. We specialize in manual sliding gates, automatic sliding gates, cantilever gates, and custom sliding gate systems for villas, compounds, and commercial properties.
        </p>
      </section>

      {/* Features */}
      <section className="bg-[#f9f5f0] py-16 px-6" id="services">
        <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-6 text-center">
          {[
            { icon: <FaArrowsAltH size={36} className="mx-auto mb-4 text-[#8A1538]" />, title: "Manual Sliding Gates", desc: "Smooth manual sliding gates for residential use." },
            { icon: <FaLock size={36} className="mx-auto mb-4 text-[#8A1538]" />, title: "Automatic Sliding Gates", desc: "Motorized sliding gates with remote control access." },
            { icon: <FaHammer size={36} className="mx-auto mb-4 text-[#8A1538]" />, title: "Cantilever Gates", desc: "Track-less cantilever sliding gates for modern entrances." },
            { icon: <FaShieldAlt size={36} className="mx-auto mb-4 text-[#8A1538]" />, title: "Security Gates", desc: "Heavy-duty sliding gates for maximum property security." },
            { icon: <FaCar size={36} className="mx-auto mb-4 text-[#8A1538]" />, title: "Parking Sliding Gates", desc: "Sliding gate systems for parking lots & garages." },
            { icon: <FaTools size={36} className="mx-auto mb-4 text-[#8A1538]" />, title: "Custom Fabrication", desc: "Bespoke sliding gates made to your dimensions." },
            { icon: <FaRulerCombined size={36} className="mx-auto mb-4 text-[#8A1538]" />, title: "Precision Fitting", desc: "Accurate measurement and professional installation." },
            { icon: <FaBuilding size={36} className="mx-auto mb-4 text-[#8A1538]" />, title: "Commercial Gates", desc: "Heavy-duty sliding gates for industrial & commercial use." },
            { icon: <FaHardHat size={36} className="mx-auto mb-4 text-[#8A1538]" />, title: "Gate Automation", desc: "Motor, rail & control system installation." },
          ].map(({ icon, title, desc }, i) => (
            <div key={i} className="bg-white p-8 rounded-2xl shadow-md hover:shadow-xl hover:-translate-y-1 transition-all border border-gray-100">
              {icon}
              <h3 className="text-lg font-bold text-gray-900 mb-2">{title}</h3>
              <p className="text-gray-500 text-sm">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Services */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <span className="text-[#8A1538] text-xs font-bold uppercase tracking-[0.25em]">Our Services</span>
            <h2 className="text-3xl md:text-4xl font-black text-gray-900 mt-4">Sliding Gate Services</h2>
          </div>
          <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {["Manual Sliding Gates","Automatic Sliding Gates","Cantilever Gates","Track Sliding Gates","Security Sliding Gates","Villa Sliding Gates","Compound Sliding Gates","Parking Sliding Gates","Commercial Sliding Gates","Industrial Sliding Gates","Custom Sliding Gates","Sliding Gate Motors","Remote Control Systems","Gate Track Repair","Gate Motor Repair","Gate Rail Replacement","Gate Automation","Sliding Gate Installation"].map((s, i) => (
              <div key={i} className="bg-[#f9f5f0] p-5 rounded-xl hover:shadow-md hover:-translate-y-0.5 transition-all border border-gray-100 flex items-center gap-3">
                <FaCheckCircle className="text-[#8A1538] shrink-0" size={18} />
                <span className="font-semibold text-gray-800 text-sm">{s}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CustomerReviews />

      {/* Why Choose */}
      <section className="bg-[#f9f5f0] py-20 px-6">
        <div className="max-w-6xl mx-auto text-center">
          <span className="text-[#8A1538] text-xs font-bold uppercase tracking-[0.25em]">Why Ehan Tech</span>
          <h2 className="text-3xl md:text-4xl font-black text-gray-900 mt-4 mb-6">Why Choose Ehan Tech?</h2>
          <p className="text-gray-500 max-w-3xl mx-auto mb-10">Quality sliding gates, expert fabrication and professional installation.</p>
          <div className="grid md:grid-cols-4 gap-6">
            {[{title:"Free Inspection",desc:"No-cost assessment"},{title:"Custom Design",desc:"Made to your specs"},{title:"Quality Steel",desc:"Premium materials"},{title:"Professional Team",desc:"Skilled fabricators"},{title:"On-Time Delivery",desc:"On schedule"},{title:"Fair Pricing",desc:"No hidden costs"},{title:"After-Service",desc:"Warranty support"},{title:"Fully Insured",desc:"Full coverage"}].map((item, i) => (
              <div key={i} className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow border border-gray-100">
                <FaHardHat className="text-[#8A1538] text-2xl mx-auto mb-3" />
                <h3 className="font-bold text-gray-900 mb-1">{item.title}</h3>
                <p className="text-gray-500 text-xs">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-br from-[#8A1538] to-[#5a0e24] py-20 px-6 text-center">
        <h2 className="text-3xl md:text-4xl font-black text-white mb-4">Need Sliding Gates in Qatar?</h2>
        <p className="text-[#fbe29f] text-lg mb-8 max-w-xl mx-auto">Contact Ehan Tech for a free quote.</p>
        <div className="flex gap-4 justify-center flex-wrap">
          <a href="https://wa.me/97450755702" target="_blank" rel="noopener noreferrer" className="bg-white text-[#8A1538] px-8 py-4 rounded-xl font-bold uppercase text-sm tracking-wider hover:bg-[#fbe29f] transition-all shadow-xl flex items-center gap-2">
            <FaWhatsapp size={20} className="text-[#25D366]" /> Get a Free Quote
          </a>
          <NavLink to="/contact" className="border-2 border-white text-white px-8 py-4 rounded-xl font-bold uppercase tracking-wider hover:bg-white hover:text-[#8A1538] transition-all">
            Contact Us
          </NavLink>
        </div>
        <p className="mt-6 text-gray-200 text-sm">Serving all of Qatar • MME Licensed • ISO Certified</p>
      </section>
    </div>
  );
};

export default Sliding_Gates;
