import {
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
  FaWifi,
  FaDoorOpen,
} from "react-icons/fa";
import { NavLink } from "react-router-dom";
import CustomerReviews from "../../Home/CustomerReviews";
import PageTitle from "../../reusable/PageTitle";
import HeroSliderMultiPage from "../../reusable/HeroSliderMultiPage";

const Automatic_Gates = () => {
  return (
    <div className="font-sans text-gray-800 bg-white">
      <PageTitle title="Automatic Gates | Ehan Tech Construction & Trading Services Qatar" />

      {/* Hero */}
      <HeroSliderMultiPage
        slides={[
          {
            tag: "Ehan Tech — Automatic Gate Specialists",
            title: "Smart<br/><span class='text-[#fbe29f]'>Automatic Gates</span> Qatar",
            subtitle: "Motorized sliding gates, swing gates, barrier gates, access control systems & smart gate automation for villas, compounds and commercial properties across Qatar.",
            bg: "bg-gradient-to-br from-[#8A1538] to-[#3d0917]",
            buttonText: "Get Free Quote",
            buttonLink: "https://wa.me/97450755702",
            secondButtonText: "Our Services",
            secondButtonLink: "#services",
          },
          {
            tag: "Remote • Keypad • Fingerprint Access",
            title: "Automated Entry<br/><span class='text-[#fbe29f]'>Solutions</span>",
            subtitle: "BFT, FAAC, CAME & premium gate motors — sliding, swing, barrier & boom gates with remote, card, keypad & biometric access control.",
            bg: "bg-gradient-to-br from-[#0b0c10] to-[#1a1c23]",
            buttonText: "View Our Work",
            buttonLink: "/gallery",
            secondButtonText: "Contact Us",
            secondButtonLink: "/contact",
          },
          {
            tag: "MME Licensed • ISO Certified",
            title: "Secure &<br/><span class='text-[#fbe29f]'>Convenient</span> Gates",
            subtitle: "Villa gate automation, compound entry systems, parking barriers, CCTV integration, intercom systems & 24/7 emergency gate repair — complete gate solutions for Qatar.",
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
          Premium Automatic Gates <span className="text-[#8A1538]">in Qatar</span>
        </h2>
        <p className="text-gray-500 text-lg max-w-4xl mx-auto leading-relaxed">
          Ehan Tech provides complete automatic gate solutions in Qatar. We specialize in automatic sliding gates, automatic swing gates, barrier gates, access control systems, and smart gate automation for villas, compounds, and commercial properties.
        </p>
      </section>

      {/* Features */}
      <section className="bg-[#f9f5f0] py-16 px-6" id="services">
        <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-6 text-center">
          {[
            { icon: <FaLock size={36} className="mx-auto mb-4 text-[#8A1538]" />, title: "Auto Sliding Gates", desc: "Motorized sliding gates with remote & sensor access." },
            { icon: <FaDoorOpen size={36} className="mx-auto mb-4 text-[#8A1538]" />, title: "Auto Swing Gates", desc: "Automatic swing gates for villas & compounds." },
            { icon: <FaCar size={36} className="mx-auto mb-4 text-[#8A1538]" />, title: "Barrier Gates", desc: "Barrier arm gates for parking & access control." },
            { icon: <FaWifi size={36} className="mx-auto mb-4 text-[#8A1538]" />, title: "Access Control", desc: "Keypad, card, fingerprint & remote access systems." },
            { icon: <FaShieldAlt size={36} className="mx-auto mb-4 text-[#8A1538]" />, title: "Security Systems", desc: "Integrated security with CCTV & intercom." },
            { icon: <FaTools size={36} className="mx-auto mb-4 text-[#8A1538]" />, title: "Gate Motors", desc: "High-quality gate motors from leading brands." },
            { icon: <FaRulerCombined size={36} className="mx-auto mb-4 text-[#8A1538]" />, title: "Custom Fabrication", desc: "Bespoke automatic gates made to your specs." },
            { icon: <FaBuilding size={36} className="mx-auto mb-4 text-[#8A1538]" />, title: "Commercial Systems", desc: "Heavy-duty automation for commercial use." },
            { icon: <FaHardHat size={36} className="mx-auto mb-4 text-[#8A1538]" />, title: "Installation & Service", desc: "Professional installation & maintenance." },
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
            <h2 className="text-3xl md:text-4xl font-black text-gray-900 mt-4">Automatic Gate Services</h2>
          </div>
          <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {["Auto Sliding Gates","Auto Swing Gates","Barrier Gates","Gate Motor Installation","Remote Control Systems","Keypad Access","Card Access Systems","Fingerprint Access","Intercom Systems","CCTV Integration","Access Control","Villa Automation","Compound Gates","Commercial Barriers","Parking Systems","Gate Motor Repair","Gate Automation","Smart Gate Systems"].map((s, i) => (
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
          <p className="text-gray-500 max-w-3xl mx-auto mb-10">Quality automatic gates, smart technology and professional installation.</p>
          <div className="grid md:grid-cols-4 gap-6">
            {[{title:"Free Inspection",desc:"No-cost assessment"},{title:"Smart Technology",desc:"Latest automation"},{title:"Quality Motors",desc:"Leading brands"},{title:"Professional Team",desc:"Skilled technicians"},{title:"On-Time Delivery",desc:"On schedule"},{title:"Fair Pricing",desc:"No hidden costs"},{title:"After-Service",desc:"Warranty & support"},{title:"Fully Insured",desc:"Full coverage"}].map((item, i) => (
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
        <h2 className="text-3xl md:text-4xl font-black text-white mb-4">Need Automatic Gates in Qatar?</h2>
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

export default Automatic_Gates;
