import {
  FaHammer,
  FaBuilding,
  FaHardHat,
  FaShieldAlt,
  FaTools,
  FaRulerCombined,
  FaWrench,
  FaPaintRoller,
  FaHome,
  FaWhatsapp,
  FaCheckCircle,
} from "react-icons/fa";
import { NavLink } from "react-router-dom";
import WorkPhotos from "../../reusable/WorkPhotos";
import PageTitle from "../../reusable/PageTitle";
import HeroSliderMultiPage from "../../reusable/HeroSliderMultiPage";

const Painting_Services = () => {
  return (
    <div className="font-sans text-gray-800 bg-white">
      <PageTitle title="Painting Services | Ehan Tech Construction & Trading Services Qatar" />

      {/* Hero */}
      <HeroSliderMultiPage
        slides={[
          {
            tag: "Ehan Tech — Painting Specialists",
            title: "Professional<br/><span class='text-[#fbe29f]'>Painting Services</span> Qatar",
            subtitle: "Interior, exterior, decorative finishes, waterproof coatings, wallpaper installation & industrial painting for villas, offices and commercial properties across Qatar.",
            bg: "bg-gradient-to-br from-maroon to-maroon-deep",
            buttonText: "Get Free Quote",
            buttonLink: "https://wa.me/97450755702",
            secondButtonText: "Our Services",
            secondButtonLink: "#services",
          },
          {
            tag: "Premium Brands • Flawless Finishes",
            title: "Transform Your<br/><span class='text-[#fbe29f]'>Space</span> Today",
            subtitle: "Jotun, Caparol & premium paints — color consultation, texture walls, faux finishes, and expert surface preparation by skilled craftsmen.",
            bg: "bg-gradient-to-br from-[#0b0c10] to-[#1a1c23]",
            buttonText: "View Our Work",
            buttonLink: "/gallery",
            secondButtonText: "Contact Us",
            secondButtonLink: "/contact",
          },
          {
            tag: "Free site visit • Written quotation",
            title: "Every Stroke<br/><span class='text-[#fbe29f]'>Perfection</span> Qatar",
            subtitle: "Villa painting, office painting, facade coating, waterproof protection, wallpaper, plastering & crack repair — complete painting solutions under one roof.",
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
          Professional Painting Services <span className="text-maroon">in Qatar</span>
        </h2>
        <p className="text-gray-500 text-base md:text-lg max-w-4xl mx-auto leading-relaxed">
          Ehan Tech Construction and Trading Services provides complete painting services in Qatar. We specialize in interior painting, exterior painting, decorative finishes, waterproof coatings, and industrial painting for residential and commercial properties.
        </p>
      </section>

      {/* Features */}
      <section id="services" className="bg-cream py-12 md:py-16 px-5 sm:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 text-center">
          {[
            { icon: <FaHome size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Interior Painting", desc: "Premium interior painting for villas, apartments, and offices." },
            { icon: <FaBuilding size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Exterior Painting", desc: "Durable exterior paints with UV protection for Qatar's climate." },
            { icon: <FaPaintRoller size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Decorative Finishes", desc: "Textured walls, faux finishes, and decorative painting techniques." },
            { icon: <FaTools size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Waterproof Coatings", desc: "Elastomeric & waterproof coatings for roofs and external walls." },
            { icon: <FaShieldAlt size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Wood & Metal Painting", desc: "Specialized paints for wooden furniture, doors & metal structures." },
            { icon: <FaWrench size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Industrial Painting", desc: "Heavy-duty coatings for warehouses, factories & commercial facilities." },
            { icon: <FaRulerCombined size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Wallpaper Installation", desc: "Premium wallpaper & wall covering installation with seamless finish." },
            { icon: <FaHammer size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Plastering & Patching", desc: "Wall plastering, crack repair & surface preparation before painting." },
            { icon: <FaHardHat size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Color Consultation", desc: "Professional color advice to match your style and vision." },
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
            <h2 className="text-2xl md:text-4xl font-black text-gray-900 mt-4">Painting Services</h2>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {[
              "Interior Painting", "Exterior Painting", "Villa Painting",
              "Office Painting", "Apartment Painting", "Commercial Painting",
              "Decorative Finishes", "Texture Painting", "Waterproof Coating",
              "Industrial Painting", "Wood Painting", "Metal Painting",
              "Wallpaper Installation", "Plastering Works", "Crack Repair",
              "Ceiling Painting", "Facade Painting", "Color Consultation",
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
          <p className="text-gray-500 max-w-3xl mx-auto mb-6 md:mb-10 hidden sm:block">We deliver painting excellence with premium materials, skilled craftsmen, and guaranteed finishes.</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6">
            {[
              { title: "Written Quotation", desc: "Clear scope, materials and price" },
              { title: "Free Inspection", desc: "No-cost assessment & quote" },
              { title: "Premium Paints", desc: "Jotun, Caparol & global brands" },
              { title: "Skilled Team", desc: "Experienced painting professionals" },
              { title: "On-Time Delivery", desc: "Projects completed on schedule" },
              { title: "Competitive Pricing", desc: "Transparent rates, no hidden costs" },
              { title: "Clean Work Sites", desc: "Tidy workspace during & after" },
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
        <h2 className="text-2xl md:text-4xl font-black text-white mb-4">Need Painting Services in Qatar?</h2>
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

export default Painting_Services;
