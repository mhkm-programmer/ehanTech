import { Link, Navigate, useParams } from "react-router-dom";
import { FaWhatsapp } from "react-icons/fa";
import PageTitle from "../reusable/PageTitle";
import PageHero from "../reusable/PageHero";
import ContactCta from "../reusable/ContactCta";
import Designs3D from "../reusable/Designs3D";
import LinkPicture from "../reusable/LinkPicture";
import PortfolioTiles, { IdeaTiles, designsOf } from "./PortfolioTiles";
import DesignCard from "../designs/DesignCard";
import { gallery } from "../../data/gallery";
import { allPortfolio } from "../../data/portfolio";
import { getPageMedia } from "../../data/media";
import { getLocalSeo } from "../../i18n/localSeo";
import { stepLink } from "../../data/nextSteps";
import { site } from "../../data/site";
import { primaryButton } from "../../tools/ui";
import { t } from "../../i18n";

const h2 = "text-2xl sm:text-4xl font-bold text-ink tracking-tight";

/** One kind of work: our own photos, what the customer decides, and what to send for a price. */
const PortfolioDetail = () => {
  const { slug } = useParams();
  const page = allPortfolio.find((p) => p.slug === slug);
  if (!page) return <Navigate to="/portfolio" replace />;
  const photos = page.from ? [] : gallery.filter((p) => p.category === page.category);
  const ideas = page.from ? designsOf(page).slice(0, 24) : [];
  const ask = `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(t([`Hello Ehan Tech, I saw "${page.title[0]}" in your portfolio and would like a price. My sizes: `, `مرحباً إيهان تيك، شاهدت ${page.title[1]} في موقعكم وأرغب في معرفة السعر. المقاسات: `]))}`;

  return (
    <>
      <PageTitle />
      <PageHero title={page.title} subtitle={page.summary} {...(photos.length && { image: photos[0].src, imageAlt: t(photos[0].caption), video: null })} primaryLink={ask} />

      {ideas.length > 0 && (
        <section className="py-12 md:py-24" aria-labelledby="ideas-heading">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <h2 id="ideas-heading" className={h2}>{t(["Design ideas you can change", "أفكار يمكنك تعديلها"])}</h2>
            <p className="mt-3 text-lg text-gray-700 max-w-3xl">{t(["These are 3D designs, not photos of finished jobs. Open one, change its size, columns, rows and colour, and send it for a price.", "هذه تصاميم ثلاثية الأبعاد وليست صور أعمال منفذة. افتح أحدها وغيّر المقاس والأعمدة والصفوف واللون وأرسله لمعرفة السعر."])}</p>
            <ul className="mt-8 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">{ideas.map((d) => <li key={d.key}><DesignCard design={d} className="h-full" /></li>)}</ul>
          </div>
        </section>
      )}
      {page.from && (
        <section className={`${ideas.length ? "border-t border-gray-200 " : ""}py-12 md:py-24`} aria-labelledby="kinds-heading">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <h2 id="kinds-heading" className={h2}>{t(["What we do here", "ما نقدمه هنا"])}</h2>
            <p className="mt-3 text-gray-600">{t(["Some pictures come from photo libraries and show the kind of work.", "بعض الصور من مكتبات صور وتوضح نوع العمل."])}</p>
            <ul className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-9">
              {page.services.map((to) => { const s = getLocalSeo(to), photo = getPageMedia(to); return (
                <li key={to}><Link to={to} className="group block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-maroon">
                  <img src={photo.image} srcSet={photo.srcSet} sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw" alt="" loading="lazy" decoding="async" className="w-full aspect-[16/10] object-cover rounded bg-limestone" />
                  <span className="mt-3 block text-lg font-semibold text-ink group-hover:text-maroon">{t(stepLink(to)?.label) || s.title}</span>
                  <span className="mt-1 block text-gray-700 line-clamp-2">{s.description}</span>
                </Link></li>
              ); })}
            </ul>
          </div>
        </section>
      )}
      {photos.length > 0 && <section className="py-12 md:py-24" aria-labelledby="photos-heading">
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
      </section>}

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

      {page.films && <Designs3D
        key={slug}
        films={page.films.map((key) => [key, "tour"])}
        title={["Try an example in 3D", "جرّب مثالاً ثلاثي الأبعاد"]}
        text={["These are example designs, not photos of finished jobs. Change the size and colour, then send yours.", "هذه تصاميم توضيحية وليست صوراً لأعمال منفذة. غيّر المقاس واللون ثم أرسل تصميمك."]}
      />}

      {page.links && <section className="pb-12 md:pb-24" aria-labelledby="services-heading">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <h2 id="services-heading" className={h2}>{t(["Services behind this work", "الخدمات المرتبطة"])}</h2>
          <ul className="mt-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {page.links.map(stepLink).map((l) => (
              <li key={l.to}><Link to={l.to} className="flex items-center gap-4 font-semibold text-ink hover:text-maroon"><LinkPicture to={l.to} size={72} /> {t(l.label)}</Link></li>
            ))}
          </ul>
        </div>
      </section>}

      <section className="border-t border-gray-200 py-12 md:py-24" aria-labelledby="more-heading">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <h2 id="more-heading" className={h2}>{t(["More of our work", "المزيد من أعمالنا"])}</h2>
          <PortfolioTiles without={slug} />
          <h2 className={`${h2} mt-14`}>{t(["Design ideas for every service", "أفكار تصميم لكل خدمة"])}</h2>
          <IdeaTiles without={slug} />
        </div>
      </section>
      <ContactCta title={["Want something like this?", "هل تريد شيئاً مشابهاً؟"]} />
    </>
  );
};

export default PortfolioDetail;
