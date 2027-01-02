import { Link } from "react-router-dom";
import { Counted } from "../reusable/CountUp";
import DesignCard from "./DesignCard";
import { designs } from "../../data/designs";
import { t } from "../../i18n";

const best = ["set-majlis", "run-kitchen-l", "home-villa", "tuftedbed", "cashdesk", "ramadantent", "glasswardrobe", "home-flat2", "entrancearch", "slattv", "bifold", "islandmarble", "carbed", "executivel", "outdoorkitchen", "home-cafe"];

/** A row of ready designs that moves slowly along and stops under the pointer. */
const DesignBand = ({ title = ["Ready 3D designs", "تصاميم ثلاثية الأبعاد جاهزة"], text = [`${designs.length} designs to open, change and order.`, `${designs.length} تصميماً تفتحه وتعدّله وتطلبه.`] }) => {
  const row = best.map((key) => designs.find((d) => d.key === key)).filter(Boolean);
  return (
    <section aria-labelledby="band-heading" className="bg-limestone py-14 md:py-20 overflow-hidden">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="band-heading" className="text-3xl sm:text-4xl font-bold text-ink tracking-tight">{t(title)}</h2>
          <p className="mt-3 text-lg text-gray-700"><Counted>{t(text)}</Counted></p>
        </div>
        <Link to="/designs" className="min-h-[48px] px-5 inline-flex items-center rounded-md bg-maroon text-white font-semibold hover:bg-maroon-deep">{t(["See all designs", "شاهد كل التصاميم"])}</Link>
      </div>
      <div className="band mt-8" dir="ltr">
        <div className="band-row">
          {[false, true].map((copy) => row.map((d) => <DesignCard key={`${d.key}${copy}`} design={d} still={copy} className={`w-56 sm:w-64 shrink-0 ${copy ? "band-copy" : ""}`} />))}
        </div>
      </div>
    </section>
  );
};

export default DesignBand;
