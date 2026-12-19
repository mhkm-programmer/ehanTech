import Calculator from "./Calculator";
import RoomsPlanner from "./RoomsPlanner";
import { t } from "../i18n";

// The calculator at the end of a service page. `name` comes from
// serviceTools in src/data/tools.js; "rooms" is the whole-project planner.
const ServiceTools = ({ name }) => (
  <section id="calculator" className="py-20 md:py-24">
    <div className="max-w-7xl mx-auto px-5 sm:px-8">
      <h2 className="text-3xl sm:text-4xl font-bold text-ink tracking-tight">
        {t(["Work out what you need", "احسب ما تحتاجه"])}
      </h2>
      <p className="mt-4 mb-10 text-lg text-gray-600 leading-relaxed max-w-2xl">
        {t(["Enter your sizes to see quantities straight away, then send them to us for a quote.", "أدخل المقاسات لعرض الكميات فوراً، ثم أرسلها إلينا للحصول على عرض سعر."])}
      </p>
      {name === "rooms" ? <RoomsPlanner /> : <Calculator key={name} name={name} />}
    </div>
  </section>
);

export default ServiceTools;
