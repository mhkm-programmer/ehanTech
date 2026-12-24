import { Link, Navigate, useParams } from "react-router-dom";
import { FaWhatsapp } from "react-icons/fa";
import PageTitle from "../reusable/PageTitle";
import PageHero from "../reusable/PageHero";
import ContactCta from "../reusable/ContactCta";
import Designs3D from "../reusable/Designs3D";
import LinkPicture from "../reusable/LinkPicture";
import PortfolioTiles from "./PortfolioTiles";
import { gallery } from "../../data/gallery";
import { portfolioPages } from "../../data/portfolio";
import { stepLink } from "../../data/nextSteps";
import { site } from "../../data/site";
import { primaryButton } from "../../tools/ui";
import { t } from "../../i18n";

const h2 = "text-2xl sm:text-4xl font-bold text-ink tracking-tight";

/** One kind of work: our own photos, what the customer decides, and what to send for a price. */
const PortfolioDetail = () => {
  const { slug } = useParams();
  const page = portfolioPages.find((p) => p.slug === slug);
  if (!page) return <Navigate to="/portfolio" replace />;
  const photos = gallery.filter((p) => p.category === page.category);
  const ask = `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(t([`Hello Ehan Tech, I saw your work "${page.title[0]}" and would like a price. My sizes: `, `مرحباً إيهان تيك، شاهدت أعمالكم في ${page.title[1]} وأرغب في معرفة السعر. المقاسات: `]))}`;

  return (
    <>
      <PageTitle />
      <PageHero title={page.title} subtitle={page.summary} image={photos[0].src} imageAlt={t(photos[0].caption)} video={null} primaryLink={ask} />

      <section className="py-12 md:py-24" aria-labelledby="photos-heading">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <h2 id="photos-heading" className={h2}>{t(["Our own work", "من أعمالنا"])}</h2>
          <ul className="mt-8 columns-2 lg:columns-3 gap-4">
            {photos.map((p) => (
              <li key={p.src} className="break-inside-avoid mb-6">
                <figure>
                  <img src={p.thumb} srcSet={`${p.thumb} 560w, ${p.src} 1080w`} sizes="(min-width: 1024px) 400px, 50vw" alt={t(p.caption)} loading="lazy" decoding="async" className="w-full h-auto rounded bg-limestone" />
                  <figcaption className="mt-2 text-sm sm:text-base text-gray-600">{t(p.caption)}</figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-limestone py-12 md:py-24">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid md:grid-cols-2 gap-10 lg:gap-16">
          {[[["What you decide", "ما تختاره أنت"], page.choose], [["What to send for a price", "ما ترسله لمعرفة السعر"], page.send]].map(([title, points], i) => (
            <div key={title[0]}>
              <h2 className="text-2xl sm:text-3xl font-bold text-ink tracking-tight">{t(title)}</h2>
              <ul className="mt-5 border-b border-gray-300">
                {points.map((p) => <li key={p[0]} className="py-3.5 border-t border-gray-300 text-lg text-gray-700">{t(p)}</li>)}
              </ul>
              {i === 1 && <a href={ask} target="_blank" rel="noopener noreferrer" className={`${primaryButton} mt-6`}><FaWhatsapp size={18} aria-hidden="true" /> {t(["Send my sizes", "أرسل مقاساتي"])}</a>}
            </div>
          ))}
        </div>
      </section>

      <Designs3D
        key={slug}
        films={page.films.map((key) => [key, "tour"])}
        title={["Try an example in 3D", "جرّب مثالاً ثلاثي الأبعاد"]}
        text={["These are example designs, not photos of finished jobs. Change the size and colour, then send yours.", "هذه تصاميم توضيحية وليست صوراً لأعمال منفذة. غيّر المقاس واللون ثم أرسل تصميمك."]}
      />

      <section className="pb-12 md:pb-24" aria-labelledby="services-heading">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <h2 id="services-heading" className={h2}>{t(["Services behind this work", "الخدمات المرتبطة"])}</h2>
          <ul className="mt-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {page.links.map(stepLink).map((l) => (
              <li key={l.to}><Link to={l.to} className="flex items-center gap-4 font-semibold text-ink hover:text-maroon"><LinkPicture to={l.to} size={72} /> {t(l.label)}</Link></li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-t border-gray-200 py-12 md:py-24" aria-labelledby="more-heading">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <h2 id="more-heading" className={h2}>{t(["More of our work", "المزيد من أعمالنا"])}</h2>
          <PortfolioTiles without={slug} />
        </div>
      </section>
      <ContactCta title={["Want something like this?", "هل تريد شيئاً مشابهاً؟"]} />
    </>
  );
};

export default PortfolioDetail;
