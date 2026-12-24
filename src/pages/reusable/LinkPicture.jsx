import {
  FaBatteryFull, FaBatteryHalf, FaBolt, FaBook, FaBroom, FaBullhorn, FaCalculator, FaCamera, FaCameraRetro, FaCar, FaCopy,
  FaCropAlt, FaCube, FaDatabase, FaDesktop, FaDownload, FaDraftingCompass, FaEnvelopeOpenText, FaEraser, FaFan, FaFileAlt,
  FaFileInvoiceDollar, FaFilePdf, FaFileWord, FaFire, FaGamepad, FaGift, FaHdd, FaHeadphones, FaHistory, FaIdCard, FaImage,
  FaKeyboard, FaLanguage, FaLayerGroup, FaMagic, FaMemory, FaMicrochip, FaMobileAlt, FaMoneyCheckAlt, FaNetworkWired, FaPalette,
  FaPen, FaPencilRuler, FaPlug, FaPortrait, FaPrint, FaQrcode, FaReceipt, FaRing, FaRulerCombined, FaSearch, FaServer, FaShieldAlt,
  FaShoppingCart, FaSmile, FaTachometerAlt, FaTint, FaTools, FaTruck, FaTv, FaUserCircle, FaUserTie, FaVideo, FaVirusSlash, FaVolumeUp, FaWifi,
  FaWindows,
} from "react-icons/fa";
import { getPageMedia } from "../../data/media";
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

const icons = {
  phone: FaMobileAlt, charger: FaPlug, cable: FaBolt, earphones: FaHeadphones, speaker: FaVolumeUp, powerbank: FaBatteryFull, "engraved-powerbank": FaBatteryFull,
  holder: FaCar, screen: FaShieldAlt, lens: FaCamera, ring: FaRing, popsocket: FaRing, "airpods-case": FaHeadphones, "charging-stand": FaBolt, strap: FaMobileAlt,
  desktop: FaDesktop, "gaming-pc": FaGamepad, "all-in-one": FaTv, "custom-pc": FaServer, keyboard: FaKeyboard, monitor: FaTv, printer: FaPrint, headset: FaHeadphones,
  webcam: FaVideo, drive: FaHdd, ram: FaMemory, gpu: FaMicrochip, board: FaMicrochip, battery: FaBatteryHalf, cooling: FaFan, router: FaWifi, hdmi: FaPlug,
  "screen-repair": FaMobileAlt, "battery-repair": FaBatteryHalf, port: FaPlug, water: FaTint, "keyboard-repair": FaKeyboard, "board-repair": FaMicrochip, windows: FaWindows,
  software: FaDownload, virus: FaVirusSlash, data: FaDatabase, ssd: FaHdd, "ram-upgrade": FaMemory, cleaning: FaBroom, hardware: FaTools, network: FaNetworkWired,
  "printer-repair": FaPrint, speed: FaTachometerAlt, oud: FaFire, "leather-gift": FaGift, "gift-boxes": FaGift, "car-stickers": FaCar, pens: FaPen,
  "passport-photos": FaPortrait, editing: FaMagic, restoration: FaHistory, background: FaEraser, "photo-cushion": FaImage, "photo-shoot": FaCameraRetro,
  typing: FaKeyboard, translation: FaLanguage, forms: FaFileAlt, "pdf-word": FaFileWord, "id-card": FaIdCard, "cv-service": FaUserTie, "print-bw": FaPrint,
  "print-colour": FaPalette, scan: FaSearch, lamination: FaLayerGroup, binding: FaBook, "kitchen-cabinet": FaTools, "storage-cabinet": FaServer, dressing: FaUserCircle, table: FaPencilRuler,
};

const toolIcons = {
  "/tools": FaTools, "/design-your-product-qatar": FaPalette, "/3d-model-maker-qatar": FaCube, "/material-calculator-qatar": FaCalculator, "/measuring-tools-qatar": FaRulerCombined,
  "/floor-plan-drawing-qatar": FaDraftingCompass, "/get-quotation-qatar": FaFileInvoiceDollar, "/quotation-invoice-receipt-maker-qatar": FaReceipt, "/cv-maker-qatar": FaUserTie,
  "/letter-maker-qatar": FaEnvelopeOpenText, "/passport-photo-maker-qatar": FaPortrait, "/background-remover-qatar": FaEraser, "/image-tools-qatar": FaImage,
  "/image-resize-pdf-tools-qatar": FaCropAlt, "/salary-slip-wps-qatar": FaMoneyCheckAlt, "/text-qr-barcode-tools-qatar": FaQrcode, "/photo-restoration-qatar": FaHistory,
  "/print-design-quotation-qatar": FaPrint, "/social-media-ads-maker-qatar": FaBullhorn, "/pdf-word-converter-qatar": FaFilePdf, "/language-converter-qatar": FaLanguage,
  "/daily-calculators-qatar": FaCalculator, "/text-avatar-maker-qatar": FaSmile,
};
const paperIcons = { invoice: FaFileInvoiceDollar, quotation: FaFileAlt, receipt: FaReceipt, delivery: FaTruck, order: FaShoppingCart };

/** What to show for an address: { src } or { Icon }. `width` is the width of the photo to fetch. */
const pictureOf = (to, width) => {
  const [path, rest = ""] = to.split(/[?#]/);
  const id = /[?&]item=([\w-]+)/.exec(to)?.[1];
  if (id) {
    if (drawn.has(id)) return { src: `/photos/shop/${id}.webp` };
    if (solid[id]) return { src: `/photos/3d/${solid[id]}.webp` };
    return { Icon: icons[id] || FaCopy };
  }
  if (getToolPage(path)) return { Icon: paperIcons[rest] || toolIcons[path] || FaTools };
  return { src: getPageMedia(path).thumb.replace("w=800", `w=${width}`).replace("h=600", `h=${width}`) };
};

/** Decorative: the link's own words say what it is. `size` is in pixels; without it the picture fills its box. */
const LinkPicture = ({ to, size, className = "rounded" }) => {
  const { src, Icon } = pictureOf(to, size ? Math.min(size * 2, 480) : 360);
  const style = size ? { width: size, height: size } : undefined;
  const fit = size ? "shrink-0" : "w-full aspect-square";
  return src ? (
    <img src={src} alt="" width={size || 360} height={size || 360} style={style} loading="lazy" decoding="async" className={`object-cover bg-limestone ${fit} ${className}`} />
  ) : (
    <span aria-hidden="true" style={style} className={`flex items-center justify-center bg-maroon/10 text-maroon ${fit} ${className}`}>
      <Icon className={size ? "w-1/2 h-1/2" : "w-1/3 h-1/3"} />
    </span>
  );
};

export default LinkPicture;
