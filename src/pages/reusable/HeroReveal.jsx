import { getTrail } from "../../data/navigation";

// How the photo at the top of a page is uncovered, by what the page is about:
// curtains are drawn, a glass door slides, tiles turn, a screen comes on.
// The movements are in index.css; none of them runs for visitors who want no motion.
const kinds = {
  "/construction-maintenance-qatar": "bricks",
  "/aluminium-glass-metal-works-qatar": "door",
  "/tents-outdoor-works-qatar": "tent",
  "/flooring-interior-qatar": "tiles",
  "/curtains-blinds-qatar": "curtains",
  "/furniture-qatar": "doors",
  "/hospitality-cleaning-qatar": "wipe",
  "/events-exhibitions-qatar": "spot",
  "/digital-services-qatar": "screen",
  "/mobile-computer-qatar": "screen",
  "/typing-printing-studio-qatar": "paper",
  "/lifestyle-accessories-qatar": "mist",
  // Pages that suit another movement than the rest of their division
  "/tile-marble-works-qatar": "tiles",
  "/photo-studio-qatar": "spot",
  "/wedding-decoration-qatar": "curtains",
  "/ac-maintenance-qatar": "mist",
  "/hvac-services-qatar": "mist",
  "/portfolio": "doors",
  "/gallery": "spot",
};
const pieces = { bricks: 24, tiles: 24, curtains: 2, tent: 2, doors: 2, screen: 2 };

const HeroReveal = ({ path }) => {
  const clean = path.replace(/\/+$/, "") || "/";
  const kind = kinds[clean] || kinds[getTrail(clean)[0]?.to] || "slide";
  return (
    <div className={`reveal reveal-${kind}`} aria-hidden="true">
      {Array.from({ length: pieces[kind] || 1 }, (_, i) => {
        const [x, y] = [i % 4, Math.floor(i / 4)];
        return <i key={i} style={{ "--x": x, "--y": y, "--n": kind === "bricks" ? (5 - y) * 2 + x : pieces[kind] === 24 ? x + y : 0 }} />;
      })}
    </div>
  );
};

export default HeroReveal;
