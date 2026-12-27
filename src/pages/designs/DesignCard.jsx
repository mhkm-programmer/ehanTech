import { Link } from "react-router-dom";
import { t } from "../../i18n";

/** A ready design with its picture. `still` keeps it out of the way of the keyboard, for a copy of a moving row. */
const DesignCard = ({ design, still, className = "" }) => (
  <Link to={design.path} {...(still && { tabIndex: -1, "aria-hidden": true })} className={`design-card group block rounded-md overflow-hidden border border-gray-200 bg-white hover:border-maroon focus-visible:outline focus-visible:outline-2 focus-visible:outline-maroon ${className}`}>
    <span className="block overflow-hidden bg-white"><img src={design.picture} alt={still ? "" : t([`${design.name[0]}, 3D design`, `${design.name[1]}، تصميم ثلاثي الأبعاد`])} width="800" height="600" loading="lazy" decoding="async" className="w-full h-auto transition-transform duration-500 group-hover:scale-[1.06]" /></span>
    <span className="block px-3 py-2.5 text-sm sm:text-[15px] font-semibold leading-snug text-ink group-hover:text-maroon">{t(design.name)}</span>
  </Link>
);

export default DesignCard;
