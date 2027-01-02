import { isArabic } from "../../i18n";

// The nine-point serrated edge from Qatar's flag, used as the site's
// signature divider. `side` is the edge the points face.
//   vertical:   side="right" | "left"  (fills the full height of its parent)
//               (mirrored automatically on right-to-left pages)
//   horizontal: side="top"   | "bottom" (fills the full width)
const POINTS = 9;

const zigzag = (side) => {
  const step = 100 / POINTS;
  const pts = [];
  if (side === "right" || side === "left") {
    // Base on x=0 for "right" (points to x=100), mirrored for "left".
    for (let i = 0; i <= POINTS; i++) {
      pts.push(`0,${i * step}`);
      if (i < POINTS) pts.push(`100,${i * step + step / 2}`);
    }
    const shape = side === "right" ? pts : pts.map((p) => {
      const [x, y] = p.split(",");
      return `${100 - Number(x)},${y}`;
    });
    return side === "right" ? ["0,0", ...shape, "0,100"] : ["100,0", ...shape, "100,100"];
  }
  for (let i = 0; i <= POINTS; i++) {
    pts.push(`${i * step},100`);
    if (i < POINTS) pts.push(`${i * step + step / 2},0`);
  }
  const shape = side === "top" ? pts : pts.map((p) => {
    const [x, y] = p.split(",");
    return `${x},${100 - Number(y)}`;
  });
  return side === "top" ? ["0,100", ...shape, "100,100"] : ["0,0", ...shape, "100,0"];
};

const mirrored = { right: "left", left: "right" };

const Serration = ({ side = "right", className = "", color = "currentColor" }) => (
  <svg
    className={className}
    viewBox="0 0 100 100"
    preserveAspectRatio="none"
    aria-hidden="true"
    focusable="false"
  >
    <polygon points={zigzag((isArabic && mirrored[side]) || side).join(" ")} fill={color} />
  </svg>
);

export default Serration;
