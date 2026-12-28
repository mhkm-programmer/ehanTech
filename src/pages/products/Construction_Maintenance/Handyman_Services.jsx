import { FaHammer, FaHardHat, FaTools, FaWrench, FaBolt, FaTint, FaHome, FaPaintRoller, FaScrewdriver } from "react-icons/fa";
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
      <WorkPhotos className="bg-white" />

    </div>
  );
};

export default Handyman_Services;
