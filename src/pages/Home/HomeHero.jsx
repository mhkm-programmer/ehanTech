import { FaWhatsapp, FaPhoneAlt } from "react-icons/fa";
import BackgroundVideo from "../reusable/BackgroundVideo";
import PanelEdge from "../reusable/PanelEdge";
import { getPageMedia, getPageVideo } from "../../data/media";
import { site } from "../../data/site";
import { isArabic, t } from "../../i18n";
import Phone from "../reusable/Phone";
import SiteSearch from "../share/SiteSearch";

// Split hero: a maroon panel with a slanted edge over a live clip
// of Doha. On phones the panel sits on top of the photo instead.
const HomeHero = () => {
  const media = getPageMedia("/");
  const quoteText = encodeURIComponent(
    t(["Hello Ehan Tech, I would like a quote for:", "مرحباً إيهان تيك، أرغب في عرض سعر بخصوص:"])
  );

  return (
    <section className="relative z-20 bg-maroon-deep text-white">
      {/* Photo / clip: full-bleed on phones, beside the panel from md */}
      <div className="absolute inset-0 overflow-hidden md:start-[42%] lg:start-[40%]">
        <BackgroundVideo src={getPageVideo("/")} poster={media.image} srcSet={media.srcSet} alt={isArabic ? "أبراج الدوحة نهاراً" : media.alt} />
        <div className="absolute inset-0 bg-maroon-deep/70 md:bg-transparent md:bg-gradient-to-r md:rtl:bg-gradient-to-l md:from-maroon-deep/40 md:to-transparent" />
      </div>

      <div className="relative grid md:grid-cols-12 md:min-h-[68vh]">
        <div className="relative md:col-span-6 lg:col-span-5 md:bg-maroon flex items-center">
          <PanelEdge className="hidden md:block absolute top-0 start-[calc(100%-1px)] h-full w-20 lg:w-36 text-[#8A1538]" />

          <div className="w-full px-5 sm:px-8 lg:ps-[max(2rem,calc((100vw-80rem)/2+2rem))] lg:pe-6 py-9 md:py-16">
            <h1 style={{ animationDelay: "80ms" }} className="rise text-[2.1rem] leading-[1.1] sm:text-5xl lg:text-[3.6rem] font-bold tracking-tight max-w-xl">
              {t(["Build it, furnish it, print it. One team in Doha.", "نبني ونؤثث ونطبع. فريق واحد في الدوحة."])}
            </h1>

            <p style={{ animationDelay: "160ms" }} className="rise mt-5 text-base sm:text-lg text-white/85 leading-relaxed max-w-lg">
              {t([
                "Repairs, renovation, furniture, curtains, printing and typing, anywhere in Qatar.",
                "صيانة وتجديد وأثاث وستائر وطباعة ومعاملات في جميع أنحاء قطر.",
              ])}
            </p>

            <div style={{ animationDelay: "200ms" }} className="rise relative z-10 mt-6 max-w-lg text-ink">
              <SiteSearch />
            </div>

            <div style={{ animationDelay: "240ms" }} className="rise mt-5 flex flex-col sm:flex-row sm:flex-wrap gap-3">
              <a
                href={`https://wa.me/${site.whatsapp}?text=${quoteText}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex whitespace-nowrap items-center justify-center gap-2.5 bg-white text-maroon px-6 py-3.5 rounded-md font-semibold hover:bg-limestone focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white transition-colors"
              >
                <FaWhatsapp size={20} className="text-[#1DA851]" />
                {t(["Get a free quote", "عرض سعر مجاني"])}
              </a>
              <a
                href={`tel:${site.phone}`}
                className="inline-flex whitespace-nowrap items-center justify-center gap-2.5 border border-white/50 px-6 py-3.5 rounded-md font-semibold hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white transition-colors"
              >
                <FaPhoneAlt size={15} />
                <span className="whitespace-nowrap">{t(["Call", "اتصل"])} <Phone /></span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HomeHero;
