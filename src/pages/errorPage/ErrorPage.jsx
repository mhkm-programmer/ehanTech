import { Link } from "react-router-dom";
import PageTitle from "../reusable/PageTitle";
import { t } from "../../i18n";
import { motion } from "framer-motion";
import { FaHardHat, FaHome, FaBuilding, FaWhatsapp } from "react-icons/fa";

const ErrorPage = () => {
  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="bg-white"
    >
      <PageTitle title="404 Page Not Found | Ehan Tech Qatar" />

      <motion.div
        className="max-w-screen-xl mx-auto px-4 flex items-center justify-start min-h-screen md:px-8"
        initial={{ x: -100, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: -100, opacity: 0 }}
      >
        <div className="max-w-6xl mx-auto w-full flex flex-col-reverse md:flex-row items-center gap-12">
          {/* Image / Icon Section */}
          <div className="w-full md:w-1/2 flex justify-center">
            <div className="relative">
              {/* Large 404 background */}
              <div className="text-[180px] md:text-[250px] font-black text-[#8A1538]/5 select-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                404
              </div>
              {/* Icon */}
              <div className="relative z-10 w-64 h-64 md:w-80 md:h-80 bg-gradient-to-br from-[#8A1538]/10 to-[#5a0e24]/10 rounded-full flex items-center justify-center">
                <FaHardHat className="text-[#8A1538] text-8xl md:text-9xl" />
              </div>
            </div>
          </div>

          {/* Text Content */}
          <div className="w-full md:w-1/2 text-center md:text-start space-y-6">
            <span className="text-[#8A1538] text-xs font-bold uppercase tracking-[0.25em]">Ehan Tech</span>

            <div className="inline-block bg-[#8A1538]/5 text-[#8A1538] text-xs font-bold uppercase tracking-[0.25em] px-4 py-1.5 rounded-full">
              {t(["Error 404", "خطأ 404"])}
            </div>

            <h1 className="text-gray-900 text-3xl md:text-5xl font-black leading-tight">
              {t(["Page not found", "الصفحة غير موجودة"])}
            </h1>

            <p className="text-gray-500 text-base md:text-lg leading-relaxed">
              {t([
                "This page does not exist or has moved. Go back to the homepage, or message us and we will point you to the right place.",
                "هذه الصفحة غير موجودة أو تم نقلها. عد إلى الصفحة الرئيسية أو راسلنا وسنرشدك إلى المكان الصحيح.",
              ])}
            </p>

            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                to="/"
                className="inline-flex items-center justify-center gap-2 text-white bg-[#8A1538] hover:bg-[#6b102b] px-6 py-3 rounded-xl font-bold uppercase text-xs tracking-wider transition-all duration-300 shadow-lg"
              >
                <FaHome size={16} />
                {t(["Go to homepage", "الصفحة الرئيسية"])}
              </Link>
              <a
                href="https://wa.me/97450755702"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 text-white bg-[#0b0c10] hover:bg-gray-800 px-6 py-3 rounded-xl font-bold uppercase text-xs tracking-wider transition-all duration-300"
              >
                <FaWhatsapp size={16} className="text-[#25D366]" />
                {t(["Message us", "راسلنا"])}
              </a>
            </div>

            <div className="pt-4 flex items-center gap-2 justify-center md:justify-start">
              <FaBuilding className="text-[#8A1538] text-sm" />
              <span className="text-gray-400 text-xs">
                {t(["Serving all of Qatar", "نخدم جميع أنحاء قطر"])}
              </span>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.main>
  );
};

export default ErrorPage;
