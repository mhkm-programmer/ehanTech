import { FaLaptop, FaCode, FaGlobe, FaTools, FaCertificate, FaMobileAlt, FaShoppingCart, FaPaintBrush, FaSearch, FaCog, FaWhatsapp, FaCheckCircle } from "react-icons/fa";
import { NavLink } from "react-router-dom";
import WorkPhotos from "../../reusable/WorkPhotos";
import PageTitle from "../../reusable/PageTitle";
import ParallaxSection from "../../reusable/Parallax";

const Website_Development = () => {
  return (
    <div className="font-sans text-gray-800 bg-white">
      <PageTitle title="Website Development | Ehan Tech Qatar" />

      <ParallaxSection
        title="Website Development Qatar"
        subTitle="Modern Websites. Powerful Solutions. Delivered Across Qatar."
      />

      <section className="max-w-7xl mx-auto px-5 sm:px-6 py-12 md:py-20 text-center">
        <span className="text-maroon text-xs font-bold uppercase tracking-[0.25em]">Ehan Tech</span>
        <h2 className="text-2xl md:text-5xl font-black text-gray-900 mt-3 md:mt-4 mb-4 md:mb-6 leading-tight">
          Professional Website Development <span className="text-maroon">in Qatar</span>
        </h2>
        <p className="text-gray-500 text-base md:text-lg max-w-4xl mx-auto leading-relaxed">
          Ehan Tech provides website development services in Qatar. We specialize in custom website design, e-commerce development, responsive web development, CMS solutions, and web applications for businesses across Qatar.
        </p>
      </section>

      <section className="bg-cream py-12 md:py-16 px-5 sm:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 text-center">
          {[
            { icon: <FaLaptop size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Custom Websites", desc: "Bespoke website design & development." },
            { icon: <FaShoppingCart size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "E-Commerce Sites", desc: "Online stores & shopping platforms." },
            { icon: <FaMobileAlt size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Responsive Design", desc: "Mobile-friendly & responsive websites." },
            { icon: <FaPaintBrush size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "UI/UX Design", desc: "User-friendly interface & experience." },
            { icon: <FaCog size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "CMS Development", desc: "WordPress, Shopify & custom CMS." },
            { icon: <FaCode size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Web Applications", desc: "Custom web apps & portals." },
            { icon: <FaSearch size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "SEO Optimization", desc: "Search engine friendly websites." },
            { icon: <FaGlobe size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Domain & Hosting", desc: "Domain registration & hosting setup." },
            { icon: <FaTools size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Maintenance & Support", desc: "Website updates & technical support." },
          ].slice(0, 6).map(({ icon, title, desc }, i) => (
            <div key={i} className="bg-white dark:bg-gray-900 p-8 rounded-2xl shadow-md hover:shadow-xl transition">
              {icon}
              <h3 className="text-sm sm:text-xl font-semibold sm:mb-2 text-gray-900">{title}</h3>
              <p className="hidden sm:block text-gray-500 text-sm">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="py-14 md:py-20 px-5 sm:px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-10 text-gray-900">
            Our Website Development Services
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6">
            {[
              "Custom Website Design",
              "Responsive Websites",
              "E-Commerce Development",
              "WordPress Development",
              "Shopify Development",
              "Web Application Development",
              "Landing Page Design",
              "Business Websites",
              "Portfolio Websites",
              "Corporate Websites",
              "CMS Integration",
              "Payment Gateway Integration",
              "API Integration",
              "Website Redesign",
              "SEO Optimization",
              "Website Maintenance",
              "Domain Registration",
              "Web Hosting Setup",
            ].slice(0, 8).map((service, index) => (
              <div key={index} className="bg-cream p-6 rounded-xl shadow hover:shadow-lg transition">
                <FaCertificate className="text-maroon mb-3" size={28} />
                <h3 className="font-semibold text-lg text-gray-900">{service}</h3>
                <p className="text-sm text-gray-500 mt-2">
                  Professional web development in Qatar.
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <WorkPhotos className="bg-white" />

      <section className="bg-cream py-14 md:py-20 px-5 sm:px-6">
        <div className="max-w-6xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-6 text-gray-900">
            Why Choose Ehan Tech?
          </h2>
          <p className="max-w-3xl mx-auto text-gray-500 mb-10">
            We deliver modern, responsive websites with clean code and professional design.
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-8">
            {[
              "Modern Design",
              "Responsive Layouts",
              "Clean Code",
              "SEO Friendly",
              "E-Commerce Ready",
              "MME Approved",
              "Ongoing Support",
              "Satisfaction Guaranteed",
            ].slice(0, 4).map((item, index) => (
              <div key={index} className="bg-white p-4 sm:p-6 rounded-xl shadow">
                <FaCheckCircle className="text-maroon mx-auto mb-3" size={28} />
                <h3 className="font-semibold text-gray-900">{item}</h3>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-gradient-to-r from-maroon to-maroon-dark text-white text-center px-6">
        <h2 className="text-2xl md:text-4xl font-bold mb-4">
          Need a Website in Qatar?
        </h2>
        <p className="text-lg mb-6 max-w-xl mx-auto text-gray-200">
          Contact Ehan Tech for professional website development across all of Qatar.
        </p>
        <div className="flex justify-center gap-4 flex-wrap">
          <a
            href="https://wa.me/97450755702"
            className="inline-flex items-center gap-2 bg-white text-maroon font-bold px-5 py-3 sm:px-8 sm:py-4 rounded-xl uppercase text-sm tracking-wider hover:bg-gray-100 transition-all shadow-xl"
          >
            <FaWhatsapp size={20} className="text-[#25D366]" /> Start Your Website
          </a>
          <NavLink
            to="/contact"
            className="border-2 border-white text-white px-5 py-3 sm:px-8 sm:py-4 rounded-xl font-bold uppercase tracking-wider hover:bg-white hover:text-maroon transition-all"
          >
            Contact Us
          </NavLink>
        </div>
        <p className="mt-6 text-gray-200 text-sm">Serving all of Qatar • MME Licensed • ISO Certified</p>
      </section>
    </div>
  );
};

export default Website_Development;
