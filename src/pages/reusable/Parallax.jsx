import { Parallax } from "react-parallax";
import { useLocation } from "react-router-dom";
import { FaBuilding } from "react-icons/fa";
import { getPageMedia, getPageVideo } from "../../data/media";
import BackgroundVideo from "./BackgroundVideo";

// The old shared banner that most pages passed in. When a page still uses it
// (or passes nothing), the banner shows the photo chosen for that page instead.
const GENERIC_BANNER = "https://8upload.com/image/685c9a9746ecf/IMG-20250625-WA0038.jpg";

const ParallaxSection = ({ imagePath, title, subTitle, video }) => {
  const { pathname } = useLocation();
  const media = getPageMedia(pathname);
  const image = !imagePath || imagePath === GENERIC_BANNER ? media.image : imagePath;
  const clip = video === undefined ? getPageVideo(pathname) : video;

  const content = (
    <div className="h-[300px] md:h-[400px] lg:h-[500px] relative">
      {clip && <BackgroundVideo src={clip} poster={image} alt={media.alt} />}

      {/* Dark overlay for text readability */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/45 to-black/65" />

      <div className="relative z-10 flex items-center justify-center h-full text-center px-4">
        <div className="max-w-3xl mx-auto">
          {/* Accent badge */}
          <div className="inline-flex items-center gap-2 bg-[#8A1538]/80 backdrop-blur-sm text-white text-[10px] font-bold uppercase tracking-[0.25em] px-4 py-1.5 rounded-full mb-4 border border-white/10">
            <FaBuilding size={10} />
            Ehan Tech Qatar
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-white leading-tight">
            {title}
          </h1>

          {/* Maroon accent line */}
          <div className="w-16 h-1 bg-[#8A1538] mx-auto mt-4 rounded-full" />

          <p className="mt-4 text-base sm:text-lg md:text-xl text-gray-200 max-w-2xl mx-auto leading-relaxed">
            {subTitle}
          </p>
        </div>
      </div>
    </div>
  );

  // Pages with a clip get a fixed video banner; the rest keep the parallax photo.
  if (clip) return <section className="relative bg-[#3d0917]">{content}</section>;

  return (
    <Parallax bgImage={image} bgImageAlt={media.alt} strength={400} className="bg-[#3d0917]">
      {content}
    </Parallax>
  );
};

export default ParallaxSection;
