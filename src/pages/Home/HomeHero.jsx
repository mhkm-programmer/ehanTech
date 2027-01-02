import { Suspense, lazy } from "react";
import { Link } from "react-router-dom";
import { FaFileAlt, FaMapMarkerAlt, FaPhoneAlt, FaRegBuilding, FaWhatsapp } from "react-icons/fa";
import { heroSizes, heroText, heroWork } from "../../data/homeNeeds";
import { site } from "../../data/site";
import Phone from "../reusable/Phone";
import { t } from "../../i18n";

// The search knows every product, so it comes a moment after the page.
const SiteSearch = lazy(() => import("../share/SiteSearch"));
const facts = [
  [FaRegBuilding, ["Registered in Doha since 2025", "مسجلون في الدوحة منذ 2025"]],
  [FaMapMarkerAlt, ["We visit anywhere in Qatar", "نزورك في أي مكان في قطر"]],
  [FaFileAlt, ["Written quote before work starts", "عرض سعر مكتوب قبل البدء"]],
  [FaWhatsapp, ["WhatsApp open 24 hours", "واتساب على مدار 24 ساعة"]],
];
const button = "inline-flex items-center justify-center gap-2.5 min-h-[52px] px-6 rounded-md font-semibold whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-maroon";

/** What we do, a search, and photos of our own jobs. */
const HomeHero = () => (
  <section className="bg-white">
    <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-8 pb-8 lg:py-12 grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
      <div className="lg:col-span-5">
        <h1 className="text-[2.15rem] leading-[1.1] sm:text-5xl xl:text-[3.4rem] font-bold tracking-tight text-ink">{t(heroText.title)}</h1>
        <p className="mt-4 text-lg text-gray-700 leading-relaxed max-w-xl">{t(heroText.text)}</p>
        <div className="relative z-10 mt-6 max-w-xl"><Suspense fallback={<div className="h-12 rounded-md border border-gray-300" />}><SiteSearch /></Suspense></div>
        <div className="mt-4 grid sm:flex gap-3">
          <a href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(t(["Hello Ehan Tech, I would like a quote for:", "مرحباً إيهان تيك، أرغب في عرض سعر بخصوص:"]))}`} target="_blank" rel="noopener noreferrer" className={`${button} bg-maroon text-white hover:bg-maroon-dark`}><FaWhatsapp size={20} aria-hidden="true" /> {t(["Get a free quote", "عرض سعر مجاني"])}</a>
          <a href={`tel:${site.phone}`} className={`${button} border border-gray-300 text-ink hover:border-maroon hover:text-maroon`}><FaPhoneAlt size={15} aria-hidden="true" /> <Phone /></a>
        </div>
      </div>
      <Link to="/gallery" aria-label={t(["Photos of work we have done", "صور من أعمالنا المنفذة"])} className="group lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-maroon">
        {heroWork.map(([name, label], i) => (
          <span key={name} className={`relative block overflow-hidden rounded-lg bg-limestone ${i ? "aspect-[4/3] sm:aspect-auto" : "col-span-2 row-span-2 aspect-[5/4] sm:aspect-square"}`}>
            <img src={`/photos/${name}-s.webp`} srcSet={i ? undefined : `/photos/${name}-s.webp 560w, /photos/${name}.webp 1080w`} sizes={i ? undefined : heroSizes} alt={t(label)} width="560" height="560" {...(i ? { loading: "lazy" } : { fetchpriority: "high" })} decoding="async" className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
            <span className="absolute bottom-2 start-2 sm:bottom-3 sm:start-3 px-2.5 py-1 rounded bg-white/95 text-ink text-xs sm:text-sm font-semibold">{t(label)}</span>
          </span>
        ))}
      </Link>
    </div>
    <ul className="border-y border-gray-200 max-w-none">
      <li className="max-w-7xl mx-auto px-5 sm:px-8 py-4 grid grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-3">
        {facts.map(([Icon, text]) => <span key={text[0]} className="flex items-center gap-2.5 text-sm sm:text-base font-medium text-gray-800 leading-snug"><Icon size={17} aria-hidden="true" className="shrink-0 text-maroon" /> {t(text)}</span>)}
      </li>
    </ul>
  </section>
);

export default HomeHero;
