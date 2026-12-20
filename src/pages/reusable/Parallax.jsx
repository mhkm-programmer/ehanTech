import PageHero from "./PageHero";

// Kept under its old name so the 60+ pages that import it need no changes.
// Without imagePath the hero shows the photo chosen for the page in media.js.
const ParallaxSection = ({ imagePath, title, subTitle, video }) => (
  <PageHero title={title} subtitle={subTitle} image={imagePath || undefined} video={video} />
);

export default ParallaxSection;
