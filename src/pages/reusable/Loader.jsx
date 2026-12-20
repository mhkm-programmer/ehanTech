import { useEffect } from "react";
import { t } from "../../i18n";

// The flag of Qatar: nine white points against maroon. The same drawing is in
// index.html, where it shows while the site itself is downloading; its styles
// (.flag-loader) are there too.
const POINTS = 9;
const field = `M140 0V55H40${Array.from({ length: POINTS }, (_, i) => {
  const step = 55 / POINTS;
  const y = 55 - i * step;
  return `L54 ${(y - step / 2).toFixed(2)}L40 ${(y - step).toFixed(2)}`;
}).join("")}Z`;

const Loader = () => (
  <div className="flag-loader min-h-[60vh]" role="status">
    <svg viewBox="0 0 140 55" aria-hidden="true">
      <rect width="140" height="55" fill="#fff" />
      <path d={field} fill="#8A1538" />
    </svg>
    <span className="sr-only">{t(["Loading", "جارٍ التحميل"])}</span>
  </div>
);

/** Put next to a page: takes away the first loading screen once the page is there. */
export const Ready = () => {
  useEffect(() => {
    document.getElementById("loader")?.remove();
  }, []);
  return null;
};

export default Loader;
