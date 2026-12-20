import { useEffect, useState } from "react";
import { bannerSizes } from "../../data/media";

// A muted, looping background clip with a photo poster.
// The clip only loads on tablet and desktop screens, after the page itself has
// finished, and never when the visitor asks for reduced motion, has data saver
// turned on or is on a slow connection; everyone else sees the poster photo.
const canPlayVideo = () => {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  const { saveData, effectiveType } = navigator.connection || {};
  return (
    !saveData &&
    (!effectiveType || effectiveType === "4g") &&
    window.matchMedia("(min-width: 768px)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
};

const BackgroundVideo = ({ src, poster, srcSet, alt = "", className = "" }) => {
  const [play, setPlay] = useState(false);

  useEffect(() => {
    if (!src) return;
    const wide = window.matchMedia("(min-width: 768px)");
    const update = () => setPlay(canPlayVideo());
    let timer;
    const afterLoad = () => { timer = setTimeout(update, 1200); };
    if (document.readyState === "complete") afterLoad();
    else window.addEventListener("load", afterLoad, { once: true });
    wide.addEventListener("change", update);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("load", afterLoad);
      wide.removeEventListener("change", update);
    };
  }, [src]);

  return (
    <div className={`absolute inset-0 overflow-hidden ${className}`}>
      {poster && (
        <img
          srcSet={srcSet}
          sizes={srcSet && bannerSizes}
          src={poster}
          alt={alt}
          className="absolute inset-0 w-full h-full object-cover"
          loading="eager"
          {...{ fetchpriority: "high" }} // React 18 only passes the lower-case spelling on
          decoding="async"
        />
      )}
      {src && play && (
        <video
          key={src}
          className="absolute inset-0 w-full h-full object-cover"
          src={src}
          poster={poster}
          autoPlay
          muted
          loop
          playsInline
          preload="none"
          aria-hidden="true"
        />
      )}
    </div>
  );
};

export default BackgroundVideo;
