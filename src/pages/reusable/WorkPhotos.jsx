import { Link, useLocation } from "react-router-dom";
import { gallery } from "../../data/gallery";
import { getTrail } from "../../data/navigation";
import { t } from "../../i18n";

// Which gallery photos suit each division. Divisions that are not listed
// (cleaning, manpower, events, digital) have no photos of our own yet.
const categories = {
  "/construction-maintenance-qatar": ["doors", "walls"],
  "/aluminium-glass-metal-works-qatar": ["doors"],
  "/tents-outdoor-works-qatar": ["outdoor", "majlis"],
  "/flooring-interior-qatar": ["walls", "outdoor"],
  "/curtains-blinds-qatar": ["curtains"],
  "/furniture-qatar": ["joinery", "majlis", "office"],
};
const mixed = ["majlis", "joinery", "walls", "curtains"];

/** `count` photos taken in turn from each category, so a mix stays a mix. */
const pick = (keys, count) => {
  const groups = keys.map((key) => gallery.filter((p) => p.category === key));
  const photos = [];
  for (let i = 0; photos.length < count && groups.some((g) => g[i]); i++) {
    for (const g of groups) if (g[i] && photos.length < count) photos.push(g[i]);
  }
  return photos;
};

/** Photos of our own jobs, chosen to suit the page they are shown on. */
const WorkPhotos = ({ className = "bg-limestone" }) => {
  const { pathname } = useLocation();
  const [division] = getTrail(pathname);
  const keys = division ? categories[division.to] : mixed;
  if (!keys) return null;

  return (
    <section className={`${className} py-12 md:py-24`} aria-labelledby="work-heading">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="work-heading" className="text-2xl sm:text-4xl font-bold text-ink tracking-tight">
            {t(["Work we have done", "من أعمالنا المنفذة"])}
          </h2>
          <Link
            to="/gallery"
            className="font-semibold text-maroon underline underline-offset-4 hover:no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-maroon"
          >
            {t(["See all photos", "شاهد جميع الصور"])}
          </Link>
        </div>
        <ul className="mt-6 md:mt-10 -mx-5 px-5 sm:mx-0 sm:px-0 flex sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-x-4 sm:gap-y-8 overflow-x-auto snap-x snap-mandatory no-scrollbar">
          {pick(keys, 4).map((p) => (
            <li key={p.src} className="w-[70%] shrink-0 snap-start sm:w-auto">
              <figure>
                <img
                  src={p.thumb}
                  alt={t(p.caption)}
                  width="560"
                  height="560"
                  loading="lazy"
                  decoding="async"
                  className="w-full aspect-square object-cover rounded"
                />
                <figcaption className="mt-2 sm:mt-3 text-sm sm:text-base text-gray-600 line-clamp-1 sm:line-clamp-none">{t(p.caption)}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default WorkPhotos;
