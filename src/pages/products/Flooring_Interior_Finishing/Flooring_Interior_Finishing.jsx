import { FaBorderAll, FaPaintRoller, FaShieldAlt, FaTools, FaHammer, FaLayerGroup, FaWhatsapp, FaCheckCircle, FaHardHat, FaThLarge, FaImage, FaLightbulb, FaSortAmountUp } from "react-icons/fa";
import { NavLink } from "react-router-dom";
import WorkPhotos from "../../reusable/WorkPhotos";
import PageTitle from "../../reusable/PageTitle";
import ParallaxSection from "../../reusable/Parallax";

const Flooring_Interior_Finishing = () => {
  return (
    <div className="font-sans text-gray-800 bg-white">
      <PageTitle title="Flooring & Interior Finishing | Ehan Tech Qatar" />

      {/* Hero */}
      <ParallaxSection
        title="Flooring & Interior Finishing Qatar"
        subTitle="Beautiful Floors. Perfect Finishes. Delivered Across Qatar."
      />

      {/* Intro */}
      <section className="max-w-7xl mx-auto px-5 sm:px-6 py-12 md:py-20 text-center">
        <span className="text-maroon text-xs font-bold uppercase tracking-[0.25em]">Ehan Tech</span>
        <h2 className="text-2xl md:text-5xl font-black text-gray-900 mt-3 md:mt-4 mb-4 md:mb-6 leading-tight">
          Premium Flooring & Interior Finishing <span className="text-maroon">in Qatar</span>
        </h2>
        <p className="text-gray-500 text-base md:text-lg max-w-4xl mx-auto leading-relaxed">
          Ehan Tech provides complete flooring and interior finishing solutions in Qatar. We specialize in SPC flooring, vinyl flooring, parquet flooring, carpet installation, wallpaper, gypsum ceilings, wall panels, and partitions for residential and commercial properties.
        </p>
      </section>

      {/* Features */}
      <section className="bg-cream py-12 md:py-16 px-5 sm:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 text-center">
          {[
            { icon: <FaBorderAll size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "SPC Flooring", desc: "Stone Plastic Composite — waterproof, durable & stylish." },
            { icon: <FaLayerGroup size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Vinyl Flooring", desc: "Luxury vinyl tiles & planks for any space." },
            { icon: <FaThLarge size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Parquet Flooring", desc: "Premium wooden parquet for elegant interiors." },
            { icon: <FaHammer size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Carpet Installation", desc: "Broadloom & modular carpet for hotels & offices." },
            { icon: <FaImage size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Wallpaper Installation", desc: "Premium wallpaper & wall coverings for any room." },
            { icon: <FaPaintRoller size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Gypsum Ceilings", desc: "Decorative false ceilings with LED lighting." },
            { icon: <FaTools size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Gypsum Partitions", desc: "Lightweight partition walls for offices." },
            { icon: <FaShieldAlt size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Wall Panels", desc: "3D wall panels & feature wall installations." },
            { icon: <FaSortAmountUp size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Stairs Service", desc: "Wooden, steel and marble stairs with railings." },
            { icon: <FaLightbulb size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Lighting Work", desc: "Chandeliers, spotlights and hidden LED lighting." },
            { icon: <FaHardHat size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Interior Finishing", desc: "Complete interior finishing for new builds & renovations." },
          ].slice(0, 6).map(({ icon, title, desc }, i) => (
            <div key={i} className="bg-white p-3 sm:p-8 rounded-2xl shadow-md hover:shadow-xl hover:-translate-y-1 transition-all border border-gray-100">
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
            <h2 className="text-2xl md:text-4xl font-black text-gray-900 mt-4">Flooring & Interior Services</h2>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {["SPC Flooring","Vinyl Flooring","Parquet Flooring","Carpet Installation","Wallpaper Installation","Gypsum Ceiling","Gypsum Partition","False Ceiling","Wall Panels","3D Wall Panels","Stairs Service","Lighting Work","Feature Walls","Skirting Installation","Floor Preparation","Underlayment","Ceiling Repair","Flooring Repair","Wall Repair","Interior Consultation"].slice(0, 8).map((s, i) => (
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
          <p className="text-gray-500 max-w-3xl mx-auto mb-6 md:mb-10 hidden sm:block">Quality flooring, expert installation and professional finishing.</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6">
            {[{title:"Free Inspection",desc:"No-cost site visit"},{title:"Premium Materials",desc:"Top brand flooring"},{title:"Expert Installation",desc:"Skilled craftsmen"},{title:"Wide Selection",desc:"SPC, vinyl, parquet & more"},{title:"On-Time Delivery",desc:"On schedule"},{title:"Fair Pricing",desc:"No hidden costs"},{title:"After-Service",desc:"Warranty support"},{title:"Fully Insured",desc:"Full coverage"}].slice(0, 4).map((item, i) => (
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
        <h2 className="text-2xl md:text-4xl font-black text-white mb-4">Need Flooring or Interior Finishing in Qatar?</h2>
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

export default Flooring_Interior_Finishing;
