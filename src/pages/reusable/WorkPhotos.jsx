import { Link, useLocation } from "react-router-dom";
import { gallery } from "../../data/gallery";
import { getPageMedia } from "../../data/media";
import { navGroups } from "../../data/light";
import { getTrail } from "../../data/trail";
import { workPhotos } from "../../data/workPhotos";
import { t } from "../../i18n";

const byName = Object.fromEntries(gallery.map((p) => [p.src.match(/([^/]+)\.webp$/)[1], p]));
const divisions = navGroups.flatMap((g) => g.divisions);

/** Up to four neighbours of this service, the ones after it first. */
const neighbours = (path) => {
  const [step] = getTrail(path);
  const division = step && divisions.find((d) => d.to === step.to);
  if (!division) return [];
  const at = division.items.findIndex((i) => i.to === path);
  return [...division.items.slice(at + 1), ...division.items.slice(0, Math.max(at, 0))].slice(0, 4);
};

const list = "mt-6 md:mt-10 -mx-5 px-5 sm:mx-0 sm:px-0 flex sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-x-4 sm:gap-y-8 overflow-x-auto snap-x snap-mandatory no-scrollbar";
const cell = "w-[70%] shrink-0 snap-start sm:w-auto";
const caption = "mt-2 sm:mt-3 text-sm sm:text-base";
const more = "font-semibold text-maroon underline underline-offset-4 hover:no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-maroon";

/**
 * Photos of our own jobs that match the page they are shown on. A service without
 * photos yet shows related services, never someone else's picture as our work.
 */
const WorkPhotos = ({ className = "bg-limestone" }) => {
  const { pathname } = useLocation();
  const path = pathname.replace(/\/+$/, "") || "/";
  const photos = (workPhotos[path] || []).map((name) => byName[name]).filter(Boolean);
  const related = photos.length ? [] : neighbours(path);
  if (!photos.length && !related.length) return null;

  return (
    <section className={`${className} py-9 md:py-16`} aria-labelledby="work-heading">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="work-heading" className="text-2xl sm:text-4xl font-bold text-ink tracking-tight">
            {photos.length ? t(["Work we have done", "من أعمالنا المنفذة"]) : t(["Related services", "خدمات ذات صلة"])}
          </h2>
          {photos.length > 0 && <Link to="/gallery" className={more}>{t(["See all photos", "شاهد جميع الصور"])}</Link>}
        </div>
        <ul className={list}>
          {photos.map((p) => (
            <li key={p.src} className={cell}>
              <figure>
                <img src={p.thumb} alt={t(p.caption)} width="560" height="560" loading="lazy" decoding="async" className="w-full aspect-square object-cover rounded" />
                <figcaption className={`${caption} text-gray-600 line-clamp-1 sm:line-clamp-none`}>{t(p.caption)}</figcaption>
              </figure>
            </li>
          ))}
          {related.map((r) => (
            <li key={r.to} className={cell}>
              <Link to={r.to} className="group block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-maroon">
                <img src={getPageMedia(r.to).thumb} alt="" width="800" height="600" loading="lazy" decoding="async" className="w-full aspect-[4/3] object-cover rounded" />
                <span className={`${caption} block font-semibold text-ink group-hover:text-maroon`}>{t(r.label)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default WorkPhotos;
