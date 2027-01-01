import { Link } from "react-router-dom";
import { quickHelp } from "../../data/tools";
import { site } from "../../data/site";
import LinkPicture from "../reusable/LinkPicture";
import { t } from "../../i18n";

/** The free help, in one row; the rest is on its own page. */
const FreeHelpRow = () => (
  <section className="bg-limestone py-9 md:py-16" aria-labelledby="help-heading">
    <div className="max-w-7xl mx-auto px-5 sm:px-8 grid lg:grid-cols-12 gap-6 lg:gap-12 items-center">
      <div className="lg:col-span-4">
        <h2 id="help-heading" className="text-2xl sm:text-4xl font-bold text-ink tracking-tight">{t(site.helpName)}</h2>
        <p className="mt-3 text-lg text-gray-700 leading-relaxed">{t(["Free help for everyone in Qatar, without sign-up. If you get stuck, our typing center does it with you.", "خدمات مجانية للجميع في قطر ودون تسجيل. وإذا احتجت إلى مساعدة فمركز الطباعة لدينا ينجزها معك."])}</p>
        <Link to="/free-help-qatar" className="mt-4 min-h-[48px] px-5 inline-flex items-center rounded-md bg-maroon text-white font-semibold hover:bg-maroon-deep">{t(["Open the hub", "افتح الدليل"])}</Link>
      </div>
      <ul className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-3">
        {quickHelp.map(([to, label]) => (
          <li key={to}><Link to={to} className="group h-full p-3.5 flex items-center gap-3 rounded-md bg-white font-semibold text-[15px] leading-snug text-ink hover:text-maroon focus-visible:outline focus-visible:outline-2 focus-visible:outline-maroon"><LinkPicture to={to} size={40} className="rounded-md" /> {t(label)}</Link></li>
        ))}
      </ul>
    </div>
  </section>
);

export default FreeHelpRow;
