import { Link, useLocation } from "react-router-dom";
import { FaWhatsapp, FaPhoneAlt, FaChevronRight } from "react-icons/fa";
import HeroReveal from "./HeroReveal";
import BackgroundVideo from "./BackgroundVideo";
import Serration from "./Serration";
import { getPageMedia, getPageVideo } from "../../data/media";
import { getTrail } from "../../data/navigation";
import { site } from "../../data/site";
import { getLocalSeo, isArabic, t } from "../../i18n";
import Phone from "./Phone";

// The banner at the top of every inner page: a maroon panel with the
// flag's serrated edge, the page photo (or clip) beside it, breadcrumbs,
// one h1 and two ways to get in touch. Text props may be a string or an
// [english, arabic] pair.
const PageHero = ({
  title: titleProp,
  subtitle: subtitleProp,
  image,
  imageAlt, // describes `image`, in the visitor's language
  video,
  primaryText = ["Get a free quote", "عرض سعر مجاني"],
  primaryLink,
  secondaryText,
  secondaryLink,
}) => {
  const { pathname } = useLocation();
  const seo = getLocalSeo(pathname);
  const title = t(titleProp) || seo?.title || "";
  const subtitle = t(subtitleProp) ?? seo?.description;
  const media = getPageMedia(pathname);
  const photo = image || media.image;
  const clip = video === undefined ? getPageVideo(pathname) : video;
  const found = getTrail(pathname);
  // Pages outside the menu (legal pages, etc.) still show where you are
  const trail = found.length || pathname === "/"
    ? found
    : [...(pathname.startsWith("/blog/") ? getTrail("/blog") : []), { label: title, to: pathname }];

  const quoteLink =
    primaryLink ||
    `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(
      t([`Hello Ehan Tech, I would like a quote for ${title}.`, `مرحباً إيهان تيك، أرغب في عرض سعر بخصوص: ${title}`])
    )}`;
  const isExternal = (href) => /^(https?:|tel:|mailto:)/.test(href);

  return (
    <section className="relative bg-maroon-deep text-white overflow-hidden">
      <div className="absolute inset-0 md:start-[48%] lg:start-[46%]">
        <BackgroundVideo src={clip} poster={photo} srcSet={image ? undefined : media.srcSet} alt={imageAlt || (isArabic ? media.altAr || title : image ? title : media.alt)} />
        <div className="absolute inset-0 bg-maroon-deep/70 md:bg-transparent md:bg-gradient-to-r md:rtl:bg-gradient-to-l md:from-maroon-deep/35 md:to-transparent" />
        <HeroReveal key={pathname} path={pathname} />
      </div>

      <div className="relative grid md:grid-cols-12 md:min-h-[440px] lg:min-h-[480px]">
        <div className="relative md:col-span-7 lg:col-span-6 md:bg-maroon flex items-center">
          <Serration
            side="right"
            color="#8A1538"
            className="hidden md:block absolute top-0 -end-8 lg:-end-10 h-full w-8 lg:w-10"
          />

          <div className="w-full px-5 sm:px-8 lg:ps-[max(2rem,calc((100vw-80rem)/2+2rem))] lg:pe-8 py-8 md:py-16">
            {/* Breadcrumbs */}
            <nav aria-label={t(["You are here", "موقعك الحالي"])}>
              <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-white/70">
                <li>
                  <Link to="/" className="hover:text-white focus-visible:underline">{t("Home")}</Link>
                </li>
                {trail.map((step, i) => (
                  <li key={step.to} className="flex items-center gap-2">
                    <FaChevronRight size={9} className="text-pearl rtl:rotate-180" aria-hidden="true" />
                    {i === trail.length - 1 ? (
                      <span aria-current="page" className="text-white">{t(step.label)}</span>
                    ) : (
                      <Link to={step.to} className="hover:text-white focus-visible:underline">{t(step.label)}</Link>
                    )}
                  </li>
                ))}
              </ol>
            </nav>

            <h1 className="mt-5 text-[2rem] leading-[1.12] sm:text-[2.6rem] lg:text-5xl font-bold tracking-tight max-w-xl">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-4 text-base sm:text-lg text-white/85 leading-relaxed max-w-lg">{subtitle}</p>
            )}

            <div className="mt-8 flex flex-col sm:flex-row sm:flex-wrap gap-3">
              <a
                href={quoteLink}
                {...(isExternal(quoteLink) ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="inline-flex whitespace-nowrap items-center justify-center gap-2.5 bg-white text-maroon px-5 py-3 rounded-md font-semibold hover:bg-limestone focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white transition-colors"
              >
                {quoteLink.includes("wa.me") && <FaWhatsapp size={19} className="text-[#1DA851]" />}
                {t(primaryText)}
              </a>
              <a
                href={secondaryLink || `tel:${site.phone}`}
                {...(secondaryLink && isExternal(secondaryLink) && !secondaryLink.startsWith("tel:")
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : {})}
                className="inline-flex whitespace-nowrap items-center justify-center gap-2.5 border border-white/50 px-5 py-3 rounded-md font-semibold hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white transition-colors"
              >
                {(!secondaryLink || secondaryLink.startsWith("tel:")) && <FaPhoneAlt size={14} />}
                {t(secondaryText) || <span className="whitespace-nowrap">{t(["Call", "اتصل"])} <Phone /></span>}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PageHero;
