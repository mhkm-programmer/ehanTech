import { useEffect, useRef } from "react";
import {
  FaBatteryFull, FaBatteryHalf, FaBroom, FaBug, FaCamera, FaCameraRetro, FaCogs, FaCut, FaDatabase, FaDesktop, FaDownload, FaExpand, FaFan, FaFileAlt, FaFilePdf, FaGamepad, FaHdd,
  FaHistory, FaIdBadge, FaKeyboard, FaLanguage, FaLayerGroup, FaMagic, FaMemory, FaMicrochip, FaMobileAlt, FaNetworkWired, FaPalette, FaPlug, FaPrint, FaTabletAlt, FaTachometerAlt,
  FaTint, FaTools, FaTv, FaUsb, FaUserTie, FaVideo, FaWifi, FaWindows,
} from "react-icons/fa";
import { drawItem, previewColours } from "./shopPreview";
import { t } from "../i18n";

// Items that are not printed on have no drawing of their own, so they get a sign.
const signs = {
  phone: FaMobileAlt, charger: FaPlug, cable: FaUsb, holder: FaMobileAlt, screen: FaTabletAlt, lens: FaCamera,
  desktop: FaDesktop, "gaming-pc": FaGamepad, "all-in-one": FaDesktop, "custom-pc": FaCogs, keyboard: FaKeyboard, monitor: FaTv, printer: FaPrint, webcam: FaVideo, ram: FaMemory, gpu: FaMicrochip, board: FaMicrochip, battery: FaBatteryFull, cooling: FaFan, router: FaWifi, hdmi: FaPlug,
  "screen-repair": FaMobileAlt, "battery-repair": FaBatteryHalf, port: FaPlug, water: FaTint, "keyboard-repair": FaKeyboard, "board-repair": FaMicrochip, windows: FaWindows, software: FaDownload, virus: FaBug, data: FaDatabase, ssd: FaHdd, "ram-upgrade": FaMemory, cleaning: FaBroom, hardware: FaTools, network: FaNetworkWired, "printer-repair": FaPrint, speed: FaTachometerAlt,
  "passport-photos": FaIdBadge, editing: FaMagic, restoration: FaHistory, background: FaCut, "photo-shoot": FaCameraRetro,
  typing: FaKeyboard, translation: FaLanguage, forms: FaFileAlt, "pdf-word": FaFilePdf, "cv-service": FaUserTie, "print-bw": FaPrint, "print-colour": FaPalette, scan: FaExpand, lamination: FaLayerGroup,
};

/** A sample drawing of a product, made when it comes near the screen. */
const Drawing = ({ item, index }) => {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const watcher = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      watcher.disconnect();
      const big = document.createElement("canvas");
      const colour = previewColours[[2, 3, 0, 4][index % 4]][0];
      drawItem(big, item.shape, { colour, text: t(["Your name", "اسمك"]), line2: "", images: [], choices: {}, title: t(item.label), rows: [] });
      canvas.getContext("2d").drawImage(big, 0, 0, canvas.width, canvas.height);
    }, { rootMargin: "300px" });
    watcher.observe(canvas);
    return () => watcher.disconnect();
  }, [item, index]);
  return <canvas ref={ref} width="320" height="320" aria-hidden="true" className="block w-full h-full rounded-t-xl" />;
};

const ItemPicture = ({ item, index = 0 }) => {
  if (item.shape !== "slip") return <Drawing item={item} index={index} />;
  const Sign = signs[item.id] || FaTools;
  return <span aria-hidden="true" className="flex w-full h-full items-center justify-center rounded-t-xl bg-gradient-to-b from-[#F4F4F2] to-[#E4E5E7] text-maroon"><Sign className="w-2/5 h-2/5" /></span>;
};

export default ItemPicture;
