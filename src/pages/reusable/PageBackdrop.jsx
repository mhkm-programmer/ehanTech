import { useLocation } from "react-router-dom";
import { getPageMedia, getPageVideo } from "../../data/media";
import BackgroundVideo from "./BackgroundVideo";

// Drop inside any `relative overflow-hidden` hero to give it the photo (or
// clip) chosen for the current route in src/data/media.js, under a
// translucent brand gradient. Hero content needs `relative z-10`.
const PageBackdrop = () => {
  const { pathname } = useLocation();
  const media = getPageMedia(pathname);
  return (
    <>
      <BackgroundVideo src={getPageVideo(pathname)} poster={media.image} alt={media.alt} />
      <div className="absolute inset-0 bg-gradient-to-br from-[#8A1538]/85 to-[#3d0917]/90" />
    </>
  );
};

export default PageBackdrop;
