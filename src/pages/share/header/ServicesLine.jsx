import { Link, useLocation } from "react-router-dom";
import { mainServices } from "../../../data/navigation";
import { t } from "../../../i18n";

/** Phones and tablets: our regular services, one tap away on every page. Slides sideways. */
const ServicesLine = () => {
  const { pathname } = useLocation();
  return (
    <nav aria-label={t(["Our services", "خدماتنا"])} className="xl:hidden bg-limestone border-b border-gray-200">
      <ul className="h-12 px-4 flex items-center gap-1 overflow-x-auto no-scrollbar text-[15px] font-semibold whitespace-nowrap">
        {mainServices.map(({ to, label }) => { const on = pathname === to; return (
          <li key={to} className="shrink-0"><Link to={to} aria-current={on ? "page" : undefined} className={`h-12 px-2.5 inline-flex items-center border-b-[3px] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-maroon ${on ? "border-maroon text-maroon" : "border-transparent text-gray-800"}`}>{t(label)}</Link></li>
        ); })}
      </ul>
    </nav>
  );
};

export default ServicesLine;
