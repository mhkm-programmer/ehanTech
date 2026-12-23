import { useEffect, useRef, useState } from "react";

/** A ref for a box, and whether the visitor has come near it: heavy things are only fetched then. */
export const useNear = () => {
  const box = useRef(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const watcher = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); watcher.disconnect(); } }, { rootMargin: "200px" });
    watcher.observe(box.current);
    return () => watcher.disconnect();
  }, []);
  return [box, near];
};
