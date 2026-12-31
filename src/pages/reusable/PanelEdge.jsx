import { isArabic } from "../../i18n";

/** The slanted edge of the maroon panel in the page banners. Mirrored on right-to-left pages. */
const PanelEdge = ({ className = "" }) => (
  <svg className={className} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
    <polygon points={isArabic ? "100,0 0,0 100,100" : "0,0 100,0 0,100"} fill="currentColor" />
  </svg>
);

export default PanelEdge;
