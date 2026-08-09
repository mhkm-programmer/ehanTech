import React, { useRef, useMemo } from "react";
import Slider from "react-slick";
import { FaWhatsapp, FaPhoneAlt, FaMapMarkerAlt, FaEnvelope, FaChevronLeft, FaChevronRight, FaBuilding } from "react-icons/fa";

/**
 * ══════════════════════════════════════════════════════════════
 *  REUSABLE HERO SLIDER — Ehan Tech Qatar
 * ══════════════════════════════════════════════════════════════
 *  Zero hardcoded text. Every slide's content is passed via props.
 *
 *  Props:
 *    slides        — array of slide objects (required)
 *    phone         — WhatsApp / phone number
 *    email         — email address
 *    mapUrl        — Google Maps URL
 *    showCtaStrip  — show bottom CTA bar
 *    showArrows    — show left/right navigation
 *    showDots      — show dot indicators
 *    autoPlay      — auto-rotate slides
 *    interval      — ms between slide transitions
 */

/* ─── SLIDE PROPS SHAPE ────────────────────────────────────────
{
  tag:           "string — badge above title",
  title:         "string — main heading (supports HTML)",
  subtitle:      "string — description paragraph",
  bg:            "string — Tailwind gradient class",
  backgroundImage: "string — image URL (optional, overlays gradient)",
  buttonText:    "string — primary CTA label",
  buttonLink:    "string — primary CTA URL",
  buttonIcon:    <JSX>   — icon before button text",
  secondButtonText:  "string — secondary CTA label",
  secondButtonLink:  "string — secondary CTA URL",
  secondButtonIcon:  <JSX>   — icon before secondary text",
  children:      <JSX>   — extra custom content
}
─────────────────────────────────────────────────────────────── */

const HeroSliderMultiPage = ({
  slides = [],
  phone = "97450755702",
  email = "info.etcts@gmail.com",
  mapUrl = "https://g.co/kgs/s1RK9fh",
  showCtaStrip = true,
  showArrows = true,
  showDots = true,
  autoPlay = true,
  interval = 5000,
}) => {
  const sliderRef = useRef(null);

  /* ── Arrow Components ─────────────────────────────────────── */
  const PrevArrow = useMemo(
    () =>
      ({ onClick }) =>
        (
          <button
            onClick={onClick}
            aria-label="Previous slide"
            className="absolute left-4 md:left-6 top-1/2 -translate-y-1/2 z-20 w-12 h-12 md:w-14 md:h-14 bg-white/10 backdrop-blur-md border border-white/20 rounded-full flex items-center justify-center text-white hover:bg-white/25 hover:scale-110 active:scale-95 transition-all duration-300 shadow-lg"
          >
            <FaChevronLeft size={18} />
          </button>
        ),
    []
  );

  const NextArrow = useMemo(
    () =>
      ({ onClick }) =>
        (
          <button
            onClick={onClick}
            aria-label="Next slide"
            className="absolute right-4 md:right-6 top-1/2 -translate-y-1/2 z-20 w-12 h-12 md:w-14 md:h-14 bg-white/10 backdrop-blur-md border border-white/20 rounded-full flex items-center justify-center text-white hover:bg-white/25 hover:scale-110 active:scale-95 transition-all duration-300 shadow-lg"
          >
            <FaChevronRight size={18} />
          </button>
        ),
    []
  );

  /* ── Slider Settings ──────────────────────────────────────── */
  const settings = useMemo(
    () => ({
      dots: showDots,
      infinite: true,
      speed: 900,
      slidesToShow: 1,
      slidesToScroll: 1,
      autoplay: autoPlay,
      autoplaySpeed: interval,
      arrows: showArrows,
      nextArrow: <NextArrow />,
      prevArrow: <PrevArrow />,
      adaptiveHeight: false,
      pauseOnHover: false,
      fade: true,
      cssEase: "cubic-bezier(0.4, 0, 0.2, 1)",
      appendDots: (dots) => (
        <div className="absolute bottom-6 md:bottom-10 left-1/2 -translate-x-1/2 z-20">
          <ul className="flex gap-3 m-0 list-none p-0">{dots}</ul>
        </div>
      ),
      customPaging: (i) => (
        <div
          className={`h-2 rounded-full transition-all duration-500 ${
            i === 0
              ? "w-8 bg-white"
              : "w-2 bg-white/40 hover:bg-white/60"
          }`}
        />
      ),
    }),
    [showDots, autoPlay, interval, showArrows, NextArrow, PrevArrow]
  );

  /* ── Don't render if no slides ────────────────────────────── */
  if (!slides.length) return null;

  return (
    <div className="w-full relative overflow-hidden">
      <Slider ref={sliderRef} {...settings}>
        {slides.map((slide, i) => (
          <div key={i} className="relative min-h-[65vh] md:min-h-[80vh] lg:min-h-[85vh] w-full outline-none">
            {/* ── BACKGROUND ─────────────────────────────────── */}
            <div
              className={`absolute inset-0 ${slide.bg || "bg-gradient-to-br from-[#8A1538] to-[#3d0917]"}`}
            >
              {/* Radial glow */}
              <div className="absolute inset-0 opacity-[0.07] bg-[radial-gradient(circle_at_20%_50%,_white_0%,_transparent_60%)]" />
              {/* Grid pattern */}
              <div
                className="absolute inset-0 opacity-[0.04]"
                style={{
                  backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
                }}
              />
              {/* Background image overlay */}
              {slide.backgroundImage && (
                <div
                  className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-20 mix-blend-overlay"
                  style={{ backgroundImage: `url(${slide.backgroundImage})` }}
                />
              )}
            </div>

            {/* ── CONTENT ────────────────────────────────────── */}
            <div className="relative z-10 h-full min-h-[65vh] md:min-h-[80vh] lg:min-h-[85vh] flex items-center">
              <div className="max-w-7xl mx-auto px-6 md:px-12 w-full">
                <div className="max-w-3xl">
                  {/* Tag / Badge */}
                  {slide.tag && (
                    <span className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 text-[#fbe29f] text-[10px] md:text-xs font-bold uppercase tracking-[0.25em] px-4 md:px-5 py-2 rounded-full mb-6 shadow-sm">
                      <FaBuilding size={10} />
                      {slide.tag}
                    </span>
                  )}

                  {/* Title */}
                  {slide.title && (
                    <h1
                      className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-black text-white leading-[1.1] mb-5 md:mb-6"
                      dangerouslySetInnerHTML={{ __html: slide.title }}
                    />
                  )}

                  {/* Accent Line */}
                  {slide.title && (
                    <div className="w-16 h-1 bg-[#fbe29f] rounded-full mb-5 md:mb-6" />
                  )}

                  {/* Subtitle */}
                  {slide.subtitle && (
                    <p className="text-gray-200 text-sm sm:text-base md:text-lg lg:text-xl max-w-2xl mb-8 md:mb-10 leading-relaxed">
                      {slide.subtitle}
                    </p>
                  )}

                  {/* Custom Children (extra content) */}
                  {slide.children}

                  {/* Buttons */}
                  {(slide.buttonText || slide.secondButtonText) && (
                    <div className="flex gap-4 flex-wrap">
                      {/* Primary Button */}
                      {slide.buttonText && (
                        <a
                          href={slide.buttonLink || "#"}
                          target={slide.buttonLink?.startsWith("http") ? "_blank" : undefined}
                          rel={slide.buttonLink?.startsWith("http") ? "noopener noreferrer" : undefined}
                          className="group inline-flex items-center gap-3 bg-white text-[#8A1538] px-7 md:px-8 py-3.5 md:py-4 rounded-xl font-bold uppercase text-xs md:text-sm tracking-wider hover:bg-[#fbe29f] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 shadow-2xl"
                        >
                          {slide.buttonIcon || (
                            <FaWhatsapp size={20} className="text-[#25D366]" />
                          )}
                          {slide.buttonText}
                          <FaChevronRight size={12} className="opacity-0 -ml-3 group-hover:opacity-100 group-hover:ml-0 transition-all duration-300" />
                        </a>
                      )}

                      {/* Secondary Button */}
                      {slide.secondButtonText && (
                        <a
                          href={slide.secondButtonLink || "#"}
                          target={slide.secondButtonLink?.startsWith("http") ? "_blank" : undefined}
                          rel={slide.secondButtonLink?.startsWith("http") ? "noopener noreferrer" : undefined}
                          className="inline-flex items-center gap-2 border-2 border-white/30 text-white px-7 md:px-8 py-3.5 md:py-4 rounded-xl font-bold uppercase text-xs md:text-sm tracking-wider hover:bg-white hover:text-[#8A1538] hover:border-white transition-all duration-300"
                        >
                          {slide.secondButtonIcon || <FaPhoneAlt size={16} />}
                          {slide.secondButtonText}
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </Slider>

      {/* ── BOTTOM CTA STRIP ────────────────────────────────── */}
      {/* {showCtaStrip && (
        <div className="bg-white border-b border-gray-200 py-3 md:py-4">
          <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row justify-center items-center gap-3 md:gap-4">
            <a
              href={mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0b0c10] text-white rounded-xl hover:bg-[#8A1538] transition-all duration-300 font-bold text-[10px] md:text-xs uppercase tracking-wider"
            >
              <FaMapMarkerAlt size={12} /> Visit Our Office
            </a>
            <a
              href={`https://wa.me/${phone}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#8A1538] text-white rounded-xl hover:bg-[#6b102b] transition-all duration-300 font-bold text-[10px] md:text-xs uppercase tracking-wider"
            >
              <FaWhatsapp size={14} className="text-[#25D366]" /> Chat on WhatsApp
            </a>
            <a
              href={`mailto:${email}`}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-gray-100 text-gray-800 rounded-xl hover:bg-gray-200 transition-all duration-300 font-bold text-[10px] md:text-xs uppercase tracking-wider"
            >
              <FaEnvelope size={12} /> {email}
            </a>
          </div>
        </div>
      )} */}
    </div>
  );
};

export default HeroSliderMultiPage;
