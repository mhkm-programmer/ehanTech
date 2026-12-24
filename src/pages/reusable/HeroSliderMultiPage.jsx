import PageHero from "./PageHero";

// Pages used to pass several marketing slides here. For a calmer, corporate
// look the page now shows one hero built from the first slide; the props
// stay the same so no page needs changing.
//
// Slide shape: { title (may contain simple HTML), subtitle, buttonText,
// buttonLink, secondButtonText, secondButtonLink, ... }

const toPlainText = (html = "") =>
  html
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();

const usable = (href) => (href && href !== "#" ? href : undefined);

const HeroSliderMultiPage = ({ slides = [] }) => {
  const slide = slides[0];
  if (!slide) return null;

  return (
    <PageHero
      title={toPlainText(slide.title)}
      subtitle={slide.subtitle}
      image={slide.backgroundImage}
      primaryText={slide.buttonText || undefined}
      primaryLink={usable(slide.buttonLink)}
      secondaryText={slide.secondButtonText || undefined}
      secondaryLink={usable(slide.secondButtonLink)}
    />
  );
};

export default HeroSliderMultiPage;
