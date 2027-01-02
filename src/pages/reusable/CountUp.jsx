import { useEffect, useRef, useState } from "react";
import { calm } from "../../calm";

const TIME = 1400;
/**
 * A number that counts up the first time the visitor sees it. The whole number keeps its place
 * from the start, so nothing moves, and it is what screen readers and search engines get.
 */
export const CountUp = ({ value, from = 0 }) => {
  const end = Number(String(value).replace(/,/g, ""));
  const [now, setNow] = useState(null);
  const ref = useRef(null);
  useEffect(() => {
    if (calm() || !("IntersectionObserver" in window) || !Number.isFinite(end)) return undefined;
    let job = 0;
    const watcher = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      watcher.disconnect();
      const start = performance.now();
      const step = (time) => {
        const done = Math.min(1, Math.max(0, (time - start) / TIME));
        setNow(done < 1 ? Math.round(from + (end - from) * (1 - (1 - done) ** 3)) : null);
        if (done < 1) job = requestAnimationFrame(step);
      };
      setNow(from);
      job = requestAnimationFrame(step);
    }, { threshold: 0.4 });
    watcher.observe(ref.current);
    return () => { watcher.disconnect(); cancelAnimationFrame(job); setNow(null); };
  }, [end, from]);
  return (
    <span ref={ref} className="relative inline-block tabular-nums">
      <span className={now === null ? "" : "opacity-0"}>{value}</span>
      {now !== null && <span aria-hidden="true" className="absolute inset-0 text-center">{String(value).includes(",") ? now.toLocaleString("en") : now}</span>}
    </span>
  );
};

/** True for a count such as "499 designs", and not for a year, a size, a phone number or 24/7. */
const isCount = (text, at, word) => {
  const n = Number(word.replace(/,/g, "")), before = text.slice(0, at), after = text.slice(at + word.length);
  if (!(n >= 20 && n < 100000) || (n >= 1900 && n <= 2100 && !word.includes(","))) return false;
  return !/[\dA-Za-z+/:.,x×–-]$|[+\d]\d* $/.test(before) && !/^(?:[\dA-Za-z/:×]|[.,]\d| \d| ?(?:x|cm|mm|m|km|km²|m²|%|°|am|pm|hours?|سم|م)(?![A-Za-z\u0600-\u06FF]))/.test(after);
};
/** A sentence whose counts run up. */
export const Counted = ({ children }) => {
  if (typeof children !== "string") return children;
  const parts = [];
  let last = 0;
  for (const found of children.matchAll(/\d+(?:,\d{3})*/g)) {
    if (!isCount(children, found.index, found[0])) continue;
    parts.push(children.slice(last, found.index), <CountUp key={found.index} value={found[0]} />);
    last = found.index + found[0].length;
  }
  return <>{parts}{children.slice(last)}</>;
};
