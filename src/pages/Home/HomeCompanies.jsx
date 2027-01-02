import { Link } from "react-router-dom";
import { FaFilePdf } from "react-icons/fa";
import { isArabic, t } from "../../i18n";

const files = [
  ["construction-interiors", ["Construction and interiors", "البناء والديكور"]],
  ["business-services", ["Business services", "خدمات الأعمال"]],
  ["digital-services", ["Digital services", "الخدمات الرقمية"]],
  ["retail-shops", ["Shops and printing", "المحلات والطباعة"]],
];

/** For companies: one quote from drawings, and our profiles to download. */
const HomeCompanies = () => (
  <section aria-labelledby="companies-heading" className="bg-limestone py-10 md:py-16">
    <div className="max-w-7xl mx-auto px-5 sm:px-8 grid lg:grid-cols-12 gap-7 lg:gap-12 items-center">
      <div className="lg:col-span-5">
        <h2 id="companies-heading" className="text-2xl sm:text-4xl font-bold text-ink tracking-tight">{t(["For companies and contractors", "للشركات والمقاولين"])}</h2>
        <p className="mt-3 text-lg text-gray-700 leading-relaxed">{t(["Send drawings or quantities and get one written quote for building, furniture, signs and printing together.", "أرسل المخططات أو الكميات واحصل على عرض سعر مكتوب واحد للبناء والأثاث واللافتات والطباعة."])}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link to="/get-quotation-qatar" className="min-h-[50px] px-5 inline-flex items-center rounded-md bg-maroon text-white font-semibold hover:bg-maroon-dark">{t(["Ask for a quotation", "اطلب عرض سعر"])}</Link>
          <Link to="/portfolio" className="min-h-[50px] px-5 inline-flex items-center rounded-md border border-gray-400 font-semibold text-ink hover:border-maroon hover:text-maroon">{t(["Portfolio", "الأعمال"])}</Link>
        </div>
      </div>
      <ul className="lg:col-span-7 grid sm:grid-cols-2 gap-3">
        {files.map(([name, label]) => (
          <li key={name}><a href={`/downloads/ehan-tech-${name}${isArabic ? "-ar" : ""}.pdf`} target="_blank" rel="noopener noreferrer" className="group h-full p-4 sm:p-5 flex items-center gap-4 rounded-lg bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-maroon"><FaFilePdf size={26} aria-hidden="true" className="shrink-0 text-maroon" /><span><span className="block font-semibold text-ink group-hover:text-maroon">{t(label)}</span><span className="block text-sm text-gray-700">{t(["Company profile, PDF", "ملف الشركة، PDF"])}</span></span></a></li>
        ))}
      </ul>
    </div>
  </section>
);

export default HomeCompanies;
