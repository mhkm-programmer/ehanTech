import { useEffect } from "react";
import { site } from "../../data/site";
import { t } from "../../i18n";

// Our mark with a moving line under it. The same one is in index.html, where it shows while
// the site itself is downloading; its styles (.brand-loader) are there too.
const Loader = () => (
  <div className="brand-loader min-h-screen" role="status">
    <img src={site.logo} alt="" width="64" height="64" />
    <i />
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
