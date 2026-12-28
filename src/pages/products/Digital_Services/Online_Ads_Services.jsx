import { FaBullhorn, FaChartLine, FaFacebook, FaInstagram, FaTwitter, FaSearch, FaMousePointer, FaEnvelope, FaCamera, FaCheckCircle } from "react-icons/fa";
import WorkPhotos from "../../reusable/WorkPhotos";
import PageTitle from "../../reusable/PageTitle";
import ParallaxSection from "../../reusable/Parallax";

const Online_Ads_Services = () => {
  return (
    <div className="font-sans text-gray-800 bg-white">
      <PageTitle title="Online Ads Services | Ehan Tech Qatar" />

      <ParallaxSection
        title="Online Ads Services Qatar"
        subTitle="Targeted Ads. Real Results. Delivered Across Qatar."
      />

      <section className="max-w-7xl mx-auto px-5 sm:px-6 py-12 md:py-20 text-center">
        <span className="text-maroon text-xs font-bold uppercase tracking-[0.25em]">Ehan Tech</span>
        <h2 className="text-2xl md:text-5xl font-black text-gray-900 mt-3 md:mt-4 mb-4 md:mb-6 leading-tight">
          Results-Driven Online Ads <span className="text-maroon">in Qatar</span>
        </h2>
        <p className="text-gray-500 text-base md:text-lg max-w-4xl mx-auto leading-relaxed">
          Ehan Tech provides professional online advertising services in Qatar. We specialize in Google Ads, Facebook Ads, Instagram Ads, LinkedIn Ads, display advertising, retargeting campaigns, and PPC management to help businesses reach their target audience.
        </p>
      </section>

      <section className="bg-cream py-12 md:py-16 px-5 sm:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 text-center">
          {[
            { icon: <FaSearch size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Google Ads", desc: "Search & display advertising campaigns." },
            { icon: <FaFacebook size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Facebook Ads", desc: "Targeted Facebook & Instagram ads." },
            { icon: <FaInstagram size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Instagram Ads", desc: "Visual ads for Instagram audience." },
            { icon: <FaTwitter size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "LinkedIn Ads", desc: "B2B advertising on LinkedIn." },
            { icon: <FaMousePointer size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Display Advertising", desc: "Banner & display ad campaigns." },
            { icon: <FaBullhorn size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Retargeting", desc: "Re-engage website visitors with ads." },
            { icon: <FaEnvelope size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "PPC Management", desc: "Pay-per-click campaign management." },
            { icon: <FaChartLine size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Ad Analytics", desc: "Performance tracking & optimization." },
            { icon: <FaCamera size={36} className="mx-auto mb-2 sm:mb-4 text-maroon" />, title: "Ad Creative Design", desc: "Eye-catching ad visuals & copy." },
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
            Our Online Ads Services
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6">
            {[
              "Google Search Ads",
              "Google Display Ads",
              "Google Shopping Ads",
              "YouTube Advertising",
              "Facebook Ads",
              "Instagram Ads",
              "LinkedIn Ads",
              "Twitter Ads",
              "Snapchat Ads",
              "TikTok Advertising",
              "Display Advertising",
              "Retargeting Campaigns",
              "PPC Management",
              "Ad Copywriting",
              "Ad Creative Design",
              "A/B Testing",
              "Performance Analytics",
              "Ad Strategy Consulting",
            ].slice(0, 8).map((service, index) => (
              <div key={index} className="bg-cream p-6 rounded-xl shadow hover:shadow-lg transition">
                <FaCheckCircle className="text-maroon mb-3" size={28} />
                <h3 className="font-semibold text-lg text-gray-900">{service}</h3>
                <p className="text-sm text-gray-500 mt-2">
                  Professional online ads in Qatar.
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <WorkPhotos className="bg-white" />

    </div>
  );
};

export default Online_Ads_Services;
