// The icons LinkPicture.jsx shows for products and tools that have no picture. They are fetched
// after the page itself, as they are only seen in menus and further down.
import {
  FaBriefcase, FaExchangeAlt, FaBell, FaPhoneAlt, FaClipboardCheck, FaPlaneArrival, FaPassport, FaHandsHelping, FaLandmark, FaMapMarkedAlt, FaMapSigns, FaBatteryFull, FaBatteryHalf, FaBolt, FaBook, FaBroom, FaBullhorn, FaCalculator, FaCamera, FaCameraRetro, FaCar, FaChartLine, FaCopy,
  FaCropAlt, FaCube, FaDatabase, FaDesktop, FaDownload, FaDraftingCompass, FaEdit, FaEnvelopeOpenText, FaEraser, FaFan, FaFileAlt,
  FaFileInvoiceDollar, FaFilePdf, FaFileWord, FaFire, FaGamepad, FaGift, FaHdd, FaHeadphones, FaHistory, FaHome, FaIdCard, FaImage,
  FaKeyboard, FaLanguage, FaLayerGroup, FaMagic, FaMemory, FaMicrochip, FaMobileAlt, FaMoneyCheck, FaMoneyCheckAlt, FaNetworkWired, FaPalette,
  FaPen, FaPencilRuler, FaPlug, FaPortrait, FaPrint, FaQrcode, FaReceipt, FaRing, FaRulerCombined, FaSearch, FaServer, FaShieldAlt,
  FaShoppingCart, FaSmile, FaTachometerAlt, FaTint, FaTools, FaTruck, FaTv, FaUserCircle, FaUserTie, FaVideo, FaVirusSlash, FaVolumeUp, FaWifi,
  FaWindows, FaEyeDropper, FaCalendarAlt,
} from "react-icons/fa";

export const icons = {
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

export const toolIcons = {
  "/tools": FaTools, "/design-your-product-qatar": FaPalette, "/3d-model-maker-qatar": FaCube, "/home-design-3d-qatar": FaHome, "/pdf-editor-qatar": FaEdit, "/material-calculator-qatar": FaCalculator, "/measuring-tools-qatar": FaRulerCombined,
  "/floor-plan-drawing-qatar": FaDraftingCompass, "/redesign-photo-qatar": FaMagic, "/colour-finder-qatar": FaEyeDropper, "/work-schedule-planner-qatar": FaCalendarAlt, "/get-quotation-qatar": FaFileInvoiceDollar, "/quotation-invoice-receipt-maker-qatar": FaReceipt, "/cv-maker-qatar": FaUserTie,
  "/letter-maker-qatar": FaEnvelopeOpenText, "/passport-photo-maker-qatar": FaPortrait, "/background-remover-qatar": FaEraser, "/image-tools-qatar": FaImage,
  "/image-resize-pdf-tools-qatar": FaCropAlt, "/cheque-writer-qatar": FaMoneyCheck, "/salary-slip-wps-qatar": FaMoneyCheckAlt, "/text-qr-barcode-tools-qatar": FaQrcode, "/photo-restoration-qatar": FaHistory,
  "/print-design-quotation-qatar": FaPrint, "/social-media-ads-maker-qatar": FaBullhorn, "/social-media-ads-manager-qatar": FaChartLine, "/pdf-word-converter-qatar": FaFilePdf, "/language-converter-qatar": FaLanguage,
  "/daily-calculators-qatar": FaCalculator, "/text-avatar-maker-qatar": FaSmile,
  "/free-help-qatar": FaHandsHelping, "/embassies-visas-qatar": FaPassport, "/important-numbers-qatar": FaPhoneAlt, "/renewal-reminders-qatar": FaBell, "/currency-converter-qatar": FaExchangeAlt, "/new-in-qatar-checklist": FaPlaneArrival, "/home-check-qatar": FaClipboardCheck, "/qatar-map-places-visited": FaMapMarkedAlt, "/address-finder-qatar": FaMapSigns, "/jobs-careers-qatar": FaBriefcase, "/official-forms-links-qatar": FaLandmark,
};
export const paperIcons = { invoice: FaFileInvoiceDollar, quotation: FaFileAlt, receipt: FaReceipt, delivery: FaTruck, order: FaShoppingCart };

export { FaCopy, FaTools };
