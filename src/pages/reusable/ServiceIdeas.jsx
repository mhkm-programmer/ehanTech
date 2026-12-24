import { useState } from "react";
import { Link } from "react-router-dom";
import FilterBar from "./FilterBar";
import { getPageMedia } from "../../data/media";
import { navGroups } from "../../data/navigation";
import { t } from "../../i18n";

const divisions = navGroups.flatMap((g) => g.divisions);
const options = divisions.map((d) => ({ key: d.to, label: d.label }));

/** A picture for every service we offer. They are stock photos, and the page says so. */
const ServiceIdeas = () => {
  const [filter, setFilter] = useState(divisions[0].to);
  const items = divisions.filter((d) => filter === "all" || d.to === filter).flatMap((d) => d.items);
  return (
    <section className="bg-limestone py-16 md:py-24" aria-labelledby="ideas-heading">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <h2 id="ideas-heading" className="text-3xl sm:text-4xl font-bold text-ink tracking-tight">{t(["Ideas for every service", "أفكار لكل خدمة"])}</h2>
        <p className="mt-4 mb-8 text-lg text-gray-600 max-w-2xl">{t(["Example pictures from a photo library, to help you choose. Tap one to design it, order it or ask for a price.", "صور توضيحية من مكتبة صور لمساعدتك على الاختيار. اضغط على الصورة لتصميم الخدمة أو طلبها أو السؤال عن السعر."])}</p>
        <FilterBar options={options} value={filter} onChange={setFilter} label={["Filter services", "تصفية الخدمات"]} />
        <ul className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-8">
          {items.map((i) => (
            <li key={i.to}>
              <Link to={i.to} className="group block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-maroon">
                <img src={getPageMedia(i.to).thumb.replace("w=800", "w=480").replace("h=600", "h=360")} alt="" width="480" height="360" loading="lazy" decoding="async" className="w-full aspect-[4/3] object-cover rounded bg-gray-200" />
                <span className="mt-3 block font-semibold text-ink group-hover:text-maroon">{t(i.label)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default ServiceIdeas;
