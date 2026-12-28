import { FaBuilding, FaHardHat, FaShieldAlt, FaRulerCombined, FaWrench, FaHome, FaPaintRoller, FaChair, FaLaptop } from "react-icons/fa";
import WorkPhotos from "../../reusable/WorkPhotos";
import PageTitle from "../../reusable/PageTitle";
import HeroSliderMultiPage from "../../reusable/HeroSliderMultiPage";

const Office_Renovation = () => {
  return (
    <div className="font-sans text-gray-800 bg-white">
      <PageTitle title="Office Renovation | Ehan Tech Construction & Trading Services Qatar" />

      {/* Hero */}
      <HeroSliderMultiPage
        slides={[
          {
            tag: "Ehan Tech — Office Renovation Specialists",
            title: "Premium Office<br/><span class='text-[#fbe29f]'>Renovation</span> in Qatar",
            subtitle: "Corporate fit-outs, open-plan offices, meeting rooms, reception areas, and complete workspace transformations across Qatar.",
            bg: "bg-gradient-to-br from-maroon to-maroon-deep",
            buttonText: "Get Free Quote",
            buttonLink: "https://wa.me/97450755702",
            secondButtonText: "Our Services",
            secondButtonLink: "#services",
          },
          {
            tag: "Minimal Disruption • Maximum Impact",
            title: "Modern Workspace<br/><span class='text-[#fbe29f]'>Redesign</span>",
            subtitle: "We work around your schedule — evenings, weekends, or holidays — to deliver your dream office with zero business disruption.",
            bg: "bg-gradient-to-br from-[#0b0c10] to-[#1a1c23]",
            buttonText: "View Our Work",
            buttonLink: "/gallery",
            secondButtonText: "Contact Us",
            secondButtonLink: "/contact",
          },
          {
            tag: "Free site visit • Written quotation",
            title: "Your Dream Office<br/><span class='text-[#fbe29f]'>Starts Here</span>",
            subtitle: "Flooring, painting, gypsum ceilings, glass partitions, IT cabling, fire safety — we handle every detail of your office renovation.",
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
          Expert Office Renovation <span className="text-maroon">in Qatar</span>
        </h2>
        <p className="text-gray-500 text-base md:text-lg max-w-4xl mx-auto leading-relaxed">
          Ehan Tech Construction and Trading Services specializes in complete office renovation in Qatar. From corporate fit-outs to workspace remodeling, we transform your office with modern designs, premium materials, and professional project management.
        </p>
      </section>

      {/* Features */}
      <section className="bg-cream py-12 md:py-16 px-5 sm:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 text-center">
          {[
            { icon: <FaBuilding size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Full Office Fit-out", desc: "Complete office interior fit-out from layout design to finishing." },
            { icon: <FaChair size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Workspace Design", desc: "Ergonomic workspace planning with modern office layouts." },
            { icon: <FaLaptop size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "IT & AV Integration", desc: "Structured cabling, AV systems & smart office setup." },
            { icon: <FaPaintRoller size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Painting & Finishing", desc: "Premium interior painting with long-lasting professional finishes." },
            { icon: <FaRulerCombined size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Flooring Solutions", desc: "SPC, carpet tiles, vinyl & parquet flooring for offices." },
            { icon: <FaHome size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Gypsum & Partitions", desc: "Gypsum ceilings, partition walls & meeting room enclosures." },
            { icon: <FaWrench size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "MEP Upgrades", desc: "Electrical, plumbing & AC system upgrades for offices." },
            { icon: <FaShieldAlt size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Fire Safety Compliance", desc: "Fire alarm, sprinkler systems & emergency exits." },
            { icon: <FaHardHat size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Project Management", desc: "End-to-end project management with minimal business disruption." },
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

export default Office_Renovation;
