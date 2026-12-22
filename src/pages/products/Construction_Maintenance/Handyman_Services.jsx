import { FaHammer, FaHardHat, FaTools, FaWrench, FaBolt, FaTint, FaWhatsapp, FaCheckCircle, FaHome, FaPaintRoller, FaScrewdriver } from "react-icons/fa";
import { NavLink } from "react-router-dom";
import WorkPhotos from "../../reusable/WorkPhotos";
import PageTitle from "../../reusable/PageTitle";
import HeroSliderMultiPage from "../../reusable/HeroSliderMultiPage";

const Handyman_Services = () => {
  return (
    <div className="font-sans text-gray-800 bg-white">
      <PageTitle title="Handyman Services | Ehan Tech Construction & Trading Services Qatar" />

      {/* Hero */}
      <HeroSliderMultiPage
        slides={[
          {
            tag: "Ehan Tech — Professional Handyman Services",
            title: "Reliable<br/><span class='text-[#fbe29f]'>Handyman Services</span> Qatar",
            subtitle: "General repairs, furniture assembly, TV mounting, plumbing fixes, electrical work, painting touch-ups & same-day emergency solutions across Qatar.",
            bg: "bg-gradient-to-br from-maroon to-maroon-deep",
            buttonText: "Book a Handyman",
            buttonLink: "https://wa.me/97450755702",
            secondButtonText: "Our Services",
            secondButtonLink: "#services",
          },
          {
            tag: "Same-Day Service • One Call Fixes All",
            title: "Quick Fixes &<br/><span class='text-[#fbe29f]'>Expert Repairs</span>",
            subtitle: "Door repairs, window fixes, furniture assembly, shelving, curtain rods, light fixtures, faucets, drains — all trades, one call, fast response.",
            bg: "bg-gradient-to-br from-[#0b0c10] to-[#1a1c23]",
            buttonText: "Get Free Quote",
            buttonLink: "https://wa.me/97450755702",
            secondButtonText: "Contact Us",
            secondButtonLink: "/contact",
          },
          {
            tag: "Free site visit • Written quotation",
            title: "Your Trusted<br/><span class='text-[#fbe29f]'>Handyman</span> in Qatar",
            subtitle: "Villas, apartments, offices & commercial properties — multi-trade skilled handymen available 7 days a week across all areas of Qatar.",
            bg: "bg-gradient-to-br from-maroon-dark to-maroon",
            buttonText: "Book a Handyman",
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
          Professional Handyman Services <span className="text-maroon">in Qatar</span>
        </h2>
        <p className="text-gray-500 text-base md:text-lg max-w-4xl mx-auto leading-relaxed">
          Ehan Tech Construction and Trading Services provides complete handyman services in Qatar. We specialize in general repairs, maintenance, installation, and fix-it solutions for residential and commercial properties — one call fixes it all.
        </p>
      </section>

      {/* Features */}
      <section id="services" className="bg-cream py-12 md:py-16 px-5 sm:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 text-center">
          {[
            { icon: <FaWrench size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "General Repairs", desc: "Door, window, furniture & fixture repairs for any property." },
            { icon: <FaHome size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Home Maintenance", desc: "Complete home maintenance from top to bottom." },
            { icon: <FaTools size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Assembly Services", desc: "Furniture assembly, shelving, rack & equipment setup." },
            { icon: <FaPaintRoller size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Painting & Touch-ups", desc: "Minor painting, touch-ups & wall repair services." },
            { icon: <FaBolt size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Minor Electrical", desc: "Switch, socket, light fixture & fan installation." },
            { icon: <FaTint size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Minor Plumbing", desc: "Faucet repair, drain unclogging & pipe fixes." },
            { icon: <FaScrewdriver size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Installation Services", desc: "TV mounting, curtain rods, shelves & hardware installation." },
            { icon: <FaHammer size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Carpentry Work", desc: "Custom shelving, cabinet repairs & woodwork fixes." },
            { icon: <FaHardHat size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Emergency Fixes", desc: "Same-day emergency repair services for urgent issues." },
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
      <section className="py-14 md:py-20 px-5 sm:px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-6 md:mb-12">
            <span className="text-maroon text-xs font-bold uppercase tracking-[0.25em]">Our Services</span>
            <h2 className="text-2xl md:text-4xl font-black text-gray-900 mt-4">Handyman Services</h2>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {[
              "Door Repairs", "Window Repairs", "Furniture Assembly",
              "Furniture Repair", "TV Mounting", "Curtain Rod Installation",
              "Shelving Installation", "Cabinet Repair", "Drawer Fixing",
              "Painting Touch-ups", "Wall Repair", "Tile Repair",
              "Light Fixture Installation", "Fan Installation", "Socket Repair",
              "Faucet Repair", "Drain Unclogging", "General Maintenance",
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
          <p className="text-gray-500 max-w-3xl mx-auto mb-6 md:mb-10 hidden sm:block">We deliver handyman excellence with skilled professionals, fast response, and guaranteed work.</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6">
            {[
              { title: "Written Quotation", desc: "Clear scope, materials and price" },
              { title: "Free Estimate", desc: "No-cost assessment & quote" },
              { title: "Same-Day Service", desc: "Fast response for urgent repairs" },
              { title: "Skilled Team", desc: "Multi-trade experienced handymen" },
              { title: "One Call Fixes All", desc: "All trades covered under one roof" },
              { title: "Competitive Pricing", desc: "Transparent rates, no hidden costs" },
              { title: "All of Qatar", desc: "Serving all areas of Doha & beyond" },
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
        <h2 className="text-2xl md:text-4xl font-black text-white mb-4">Need a Handyman in Qatar?</h2>
        <p className="text-[#fbe29f] text-base md:text-lg mb-6 md:mb-8 max-w-xl mx-auto">Contact Ehan Tech for a free quote — one call fixes it all.</p>
        <div className="flex gap-4 justify-center flex-wrap">
          <a href="https://wa.me/97450755702" target="_blank" rel="noopener noreferrer" className="bg-white text-maroon px-5 py-3 sm:px-8 sm:py-4 rounded-xl font-bold uppercase text-sm tracking-wider hover:bg-[#fbe29f] hover:-translate-y-0.5 transition-all shadow-xl flex items-center gap-2">
            <FaWhatsapp size={20} className="text-[#25D366]" /> Book a Handyman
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

export default Handyman_Services;
