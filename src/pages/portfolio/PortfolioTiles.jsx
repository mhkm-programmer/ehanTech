import { Link } from "react-router-dom";
import { gallery } from "../../data/gallery";
import { portfolioPages, portfolioPath } from "../../data/portfolio";
import { ideaPages } from "../../data/portfolioIdeas";
import { designs } from "../../data/designs";
import { getPageMedia } from "../../data/media";
import { Counted } from "../reusable/CountUp";
import { t } from "../../i18n";

/** The ready 3D designs of a page of ideas, one of each service first. */
export const designsOf = (page) => { const all = page.from.map((to) => designs.filter((d) => d.service === to)); return Array.from({ length: Math.max(0, ...all.map((l) => l.length)) }, (_, i) => all.map((l) => l[i])).flat().filter(Boolean); };

/** The kinds of work, each with one of our own photos, leading to its page. */
const PortfolioTiles = ({ without }) => (
  <ul className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-8">
    {portfolioPages.filter((p) => p.slug !== without).map((p) => {
      const photos = gallery.filter((g) => g.category === p.category);
      return (
        <li key={p.slug}>
          <Link to={portfolioPath(p)} className="group block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-maroon">
            <img src={photos[0].thumb} alt="" loading="lazy" decoding="async" className="w-full aspect-[4/3] object-cover rounded bg-limestone" />
            <span className="mt-3 block text-lg font-semibold text-ink group-hover:text-maroon">{t(p.title)}</span>
            <span className="block text-gray-600"><Counted>{t([`${photos.length} photos`, `عدد الصور: ${photos.length}`])}</Counted></span>
          </Link>
        </li>
      );
    })}
  </ul>
);

/** The other kinds of work, each with a picture of one of its designs, or of its service. */
export const IdeaTiles = ({ without }) => (
  <ul className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-8">
    {ideaPages.filter((p) => p.slug !== without).map((p) => {
      const own = designsOf(p);
      return (
        <li key={p.slug}>
          <Link to={portfolioPath(p)} className="group block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-maroon">
            <img src={(designs.find((d) => d.key === p.cover) || own[0])?.picture || getPageMedia(p.photoOf).image} alt="" loading="lazy" decoding="async" className="w-full aspect-[4/3] object-cover rounded bg-limestone" />
            <span className="mt-3 block text-lg font-semibold text-ink group-hover:text-maroon">{t(p.title)}</span>
            <span className="block text-gray-600"><Counted>{own.length > 3 ? t([`${own.length} designs`, `عدد التصاميم: ${own.length}`]) : t([`${p.services.length} services`, `عدد الخدمات: ${p.services.length}`])}</Counted></span>
          </Link>
        </li>
      );
    })}
  </ul>
);

export default PortfolioTiles;
