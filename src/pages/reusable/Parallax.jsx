import PageHero from "./PageHero";

// The old shared banner that most pages passed in. When a page still uses it
// (or passes nothing), the hero shows the photo chosen for that page instead.
const GENERIC_BANNER = "https://8upload.com/image/685c9a9746ecf/IMG-20250625-WA0038.jpg";

// Kept under its old name so the 60+ pages that import it need no changes.
const ParallaxSection = ({ imagePath, title, subTitle, video }) => (
  <PageHero
    title={title}
    subtitle={subTitle}
    image={!imagePath || imagePath === GENERIC_BANNER ? undefined : imagePath}
    video={video}
  />
);

export default ParallaxSection;
