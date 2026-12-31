import { Link, useLocation } from "react-router-dom";
import { FaBell, FaBriefcase, FaExchangeAlt, FaLandmark, FaMapMarkedAlt, FaMapSigns, FaPhoneAlt, FaUserTie } from "react-icons/fa";
import { quickHelp } from "../../../data/tools";
import { t } from "../../../i18n";

const icons = [FaBriefcase, FaLandmark, FaMapSigns, FaPhoneAlt, FaBell, FaExchangeAlt, FaUserTie, FaMapMarkedAlt];

/** The free help people come for, one tap away on every page. Slides sideways on phones. */
const HelpLine = () => {
  const { pathname } = useLocation();
  return (
    <nav aria-label={t(["Free help", "خدمات مجانية"])} className="help-line bg-limestone border-b border-gray-200">
      <ul className="max-w-[1400px] h-12 mx-auto px-4 sm:px-6 flex items-center gap-1 overflow-x-auto no-scrollbar text-[15px] font-semibold whitespace-nowrap">
        <li className="shrink-0"><Link to="/free-help-qatar" className="me-1 px-3 h-8 inline-flex items-center rounded-full bg-maroon text-white hover:bg-maroon-deep">{t(["Free help", "خدمات مجانية"])}</Link></li>
        {quickHelp.map(([to, label], i) => { const Icon = icons[i], on = pathname === to; return (
          <li key={to} className="shrink-0"><Link to={to} aria-current={on ? "page" : undefined} className={`h-12 px-2.5 inline-flex items-center gap-2 border-b-[3px] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-maroon ${on ? "border-maroon text-maroon" : "border-transparent text-gray-800 hover:text-maroon"}`}><Icon size={14} aria-hidden="true" className="text-maroon" /> {t(label)}</Link></li>); })}
      </ul>
    </nav>
  );
};

export default HelpLine;
