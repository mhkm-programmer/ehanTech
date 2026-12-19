import { useEffect, useState } from "react";

// A muted, looping background clip with a photo poster.
// The clip only loads on tablet and desktop screens, and never when the
// visitor asks for reduced motion or has data saver turned on; everyone
// else sees the poster photo.
const canPlayVideo = () => {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  const saveData = navigator.connection && navigator.connection.saveData;
  return (
    !saveData &&
    window.matchMedia("(min-width: 768px)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
};

const BackgroundVideo = ({ src, poster, alt = "", className = "" }) => {
  const [play, setPlay] = useState(false);

  useEffect(() => {
    if (!src) return;
    const wide = window.matchMedia("(min-width: 768px)");
    const update = () => setPlay(canPlayVideo());
    update();
    wide.addEventListener("change", update);
    return () => wide.removeEventListener("change", update);
  }, [src]);

  return (
    <div className={`absolute inset-0 overflow-hidden ${className}`}>
      {poster && (
        <img
          src={poster}
          alt={alt}
          className="absolute inset-0 w-full h-full object-cover"
          loading="eager"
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
          preload="metadata"
          aria-hidden="true"
        />
      )}
    </div>
  );
};

export default BackgroundVideo;
