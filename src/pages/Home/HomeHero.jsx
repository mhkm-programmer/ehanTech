import { FaWhatsapp, FaPhoneAlt, FaMapMarkerAlt, FaClock } from "react-icons/fa";
import BackgroundVideo from "../reusable/BackgroundVideo";
import Serration from "../reusable/Serration";
import { getPageMedia, getPageVideo } from "../../data/media";
import { site } from "../../data/site";

const quoteText = encodeURIComponent("Hello Ehan Tech, I would like a quote for:");

// Split hero: a maroon panel with the flag's serrated edge over a live clip
// of Doha. On phones the panel sits on top of the photo instead.
const HomeHero = () => {
  const media = getPageMedia("/");

  return (
    <section className="relative bg-maroon-deep text-white overflow-hidden">
      {/* Photo / clip: full-bleed on phones, right side from md */}
      <div className="absolute inset-0 md:left-[42%] lg:left-[40%]">
        <BackgroundVideo src={getPageVideo("/")} poster={media.image} alt={media.alt} />
        <div className="absolute inset-0 bg-maroon-deep/70 md:bg-transparent md:bg-gradient-to-r md:from-maroon-deep/40 md:to-transparent" />
      </div>

      <div className="relative grid md:grid-cols-12 min-h-[78vh] lg:min-h-[82vh]">
        <div className="relative md:col-span-6 lg:col-span-5 md:bg-maroon flex items-center">
          {/* Serrated edge, as on the national flag */}
          <Serration
            side="right"
            color="#8A1538"
            className="hidden md:block absolute top-0 -right-10 lg:-right-14 h-full w-10 lg:w-14"
          />

          <div className="w-full px-5 sm:px-8 lg:pl-[max(2rem,calc((100vw-80rem)/2+2rem))] lg:pr-6 py-16 md:py-20">
            <p className="text-pearl font-medium text-sm sm:text-base mb-5">
              Contracting and trading in Doha since 2009
            </p>

            <h1 className="text-[2.1rem] leading-[1.1] sm:text-5xl lg:text-[3.6rem] font-bold tracking-tight max-w-xl">
              Construction, interiors and trading services across Qatar
            </h1>

            <p className="mt-6 text-base sm:text-lg text-white/85 leading-relaxed max-w-lg">
              Villa renovation, aluminium and glass, tents, curtains, furniture, cleaning,
              manpower and events, handled by one Doha team with one point of contact.
            </p>

            <div className="mt-9 flex flex-col sm:flex-row gap-3">
              <a
                href={`https://wa.me/${site.whatsapp}?text=${quoteText}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2.5 bg-white text-maroon px-6 py-3.5 rounded-md font-semibold hover:bg-limestone focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white transition-colors"
              >
                <FaWhatsapp size={20} className="text-[#1DA851]" />
                Get a free quote
              </a>
              <a
                href={`tel:${site.phone}`}
                className="inline-flex items-center justify-center gap-2.5 border border-white/50 px-6 py-3.5 rounded-md font-semibold hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white transition-colors"
              >
                <FaPhoneAlt size={15} />
                Call {site.phoneDisplay}
              </a>
            </div>

            <dl className="mt-12 pt-6 border-t border-pearl/40 grid sm:grid-cols-2 gap-4 text-sm text-white/80 max-w-lg">
              <div className="flex gap-3">
                <FaMapMarkerAlt className="text-pearl mt-0.5 shrink-0" />
                <div>
                  <dt className="sr-only">Office</dt>
                  <dd>Al Mansoura, Zone 26, Doha</dd>
                </div>
              </div>
              <div className="flex gap-3">
                <FaClock className="text-pearl mt-0.5 shrink-0" />
                <div>
                  <dt className="sr-only">Opening hours</dt>
                  <dd>{site.hours}</dd>
                </div>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HomeHero;
