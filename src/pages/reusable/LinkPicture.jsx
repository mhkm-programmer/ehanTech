import { useEffect, useState } from "react";
import { getPageMedia } from "../../data/media";
import { getMakePage } from "../../data/makePages";
import { getToolPage } from "../../data/tools";

// The small picture beside a link in the menus, the search, the footer and the tools:
// a drawing of the product, a photo of the service, or an icon where neither exists.

/** Products drawn by tools/shopPreview.js and saved in public/photos/shop. */
const drawn = new Set(
  ("case custom-case smartwatch bag watch engraved-watch smart-watch perfume attar perfume-gift glasses glasses-case wallet belt " +
    "business-cards bill-book letterheads envelopes stamps id-cards certificates notebooks calendars flyers brochures menus invitations stickers posters " +
    "rollup flex signboard vinyl acrylic tshirts uniforms mugs bottles bags laptop usb photo-mug photo-calendar framed collage photo-prints files").split(" "),
);
/** Products shown by one of our 3D designs, in public/photos/3d. */
const solid = { wardrobe: "wardrobe", "tv-cabinet": "tv", "show-rack": "shoewall", bed: "set-bedroom", sofa: "sofa3", office: "desk", curtain: "curtainset" };

const groupPicture = { sets: "set-living", runs: "run-kitchen-l", homes: "home-villa", living: "sofa3", bedroom: "tuftedbed", kitchen: "islandmarble", bath: "ledvanity", office: "executivel", kids: "housebed", doors: "archdoor", building: "stairs", outdoor: "pergola", shop: "cashdesk", signs: "entrancearch", gifts: "mug", digital: "gamingdesk" };

let drawings = null; // linkIcons.js, once it is here
let coming = null;
/** The icons, or null until they have arrived. */
const useIcons = (needed) => {
  const [icons, setIcons] = useState(drawings);
  useEffect(() => {
    if (!needed || drawings) return undefined;
    let live = true;
    coming ||= import("./linkIcons").then((m) => { drawings = m; });
    coming.then(() => live && setIcons(drawings), () => {});
    return () => { live = false; };
  }, [needed]);
  return drawings || icons;
};

/** What to show for an address: { src } or { icon }, which picks a drawing from linkIcons.js. `width` is the width of the photo to fetch. */
const pictureOf = (to, width) => {
  const [path, rest = ""] = to.split(/[?#]/);
  const id = (/[?&]item=([\w-]+)/.exec(to) || /^\/make\/([\w-]+)-qatar$/.exec(path))?.[1];
  if (id) {
    if (drawn.has(id)) return { src: `/photos/shop/${id}.webp` };
    if (getMakePage(id)?.picture) return { src: getMakePage(id).picture };
    if (id === "tawla") return { src: "/designs/tawlasteel.webp" };
    if (solid[id]) return { src: `/photos/3d/${solid[id]}.webp` };
    return { icon: (all) => all.icons[id] || all.FaCopy };
  }
  // Ready 3D designs show themselves; a group shows one of its own.
  if (path === "/designs") return { src: `/designs/${groupPicture[/group=(\w+)/.exec(rest)?.[1]] || "set-majlis"}.webp` };
  if (getToolPage(path)) return { icon: (all) => all.paperIcons[rest] || all.toolIcons[path] || all.FaTools };
  return { src: getPageMedia(path).thumb.replace("w=800", `w=${width}`).replace("h=600", `h=${width}`) };
};

/** Decorative: the link's own words say what it is. `size` is in pixels; without it the picture fills its box. */
const LinkPicture = ({ to, size, className = "rounded" }) => {
  const { src, icon } = pictureOf(to, size ? Math.min(size * 2, 480) : 360);
  const all = useIcons(!src);
  const Icon = icon && all && icon(all);
  const style = size ? { width: size, height: size } : undefined;
  const fit = size ? "shrink-0" : "w-full aspect-square";
  return src ? (
    <img src={src} alt="" width={size || 360} height={size || 360} style={style} loading="lazy" decoding="async" className={`object-cover bg-limestone ${fit} ${className}`} />
  ) : (
    <span aria-hidden="true" style={style} className={`flex items-center justify-center bg-maroon/10 text-maroon ${fit} ${className}`}>
      {Icon && <Icon className={size ? "w-1/2 h-1/2" : "w-1/3 h-1/3"} />}
    </span>
  );
};

export default LinkPicture;
