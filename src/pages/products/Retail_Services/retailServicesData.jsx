import {
  FaMobileAlt, FaLaptop, FaTools, FaKeyboard, FaPrint, FaCamera, FaHeadphones,
  FaBatteryFull, FaMicrochip, FaDesktop, FaFileAlt, FaIdCard, FaLanguage, FaTshirt,
  FaMugHot, FaImage, FaPassport, FaGem, FaGift, FaShieldAlt, FaTags, FaUserTie,
  FaSun, FaPlug, FaMouse, FaHdd, FaBook, FaIdBadge, FaShoppingBag, FaClock,
  FaTree, FaGripLines, FaSyncAlt, FaLightbulb, FaStore, FaBuilding,
} from "react-icons/fa";
import { GiPerfumeBottle, GiWallet, GiSunglasses, GiPocketWatch } from "react-icons/gi";

/**
 * Content for the retail & business-service pages.
 *
 * Each entry becomes one route rendered by RetailServicePage.
 *  - `children` (division pages only) lists the slugs of its service pages.
 *  - `image` is optional: without it the banner uses the brand gradient.
 *    Add a photo URL here to show a picture instead.
 */
export const retailPages = {
  /* ═══════════════════ INTERIOR WORKS ═══════════════════ */
  "stairs-service-qatar": {
    title: "Stairs Service",
    heading: "Staircases Designed, Built & Renewed",
    tagline: "Wood, Steel, Marble & Glass Staircases in Qatar.",
    intro:
      "We design, build and renew indoor staircases for villas, offices and shops. Choose solid wood, steel with wooden steps, marble cladding or a floating stair, then add glass or steel railings and soft lighting under each step.",
    photos: true,
    why: ["Measured on Site", "3D View Before Work", "Even, Safe Steps", "Railings Included"],
    features: [
      { icon: <FaTree />, title: "Wooden Staircases", desc: "Oak, walnut and beech steps, finished to match your floor." },
      { icon: <FaGripLines />, title: "Steel Staircases", desc: "Straight, L-shaped and spiral steel frames with wood or stone steps." },
      { icon: <FaGem />, title: "Marble & Stone Steps", desc: "Marble, granite and porcelain cladding for concrete stairs." },
      { icon: <FaShieldAlt />, title: "Railings", desc: "Glass, stainless steel and wooden handrails." },
      { icon: <FaLightbulb />, title: "Step Lighting", desc: "LED profiles and motion sensors for safe steps at night." },
      { icon: <FaSyncAlt />, title: "Repair & Renewal", desc: "Loose steps, worn edges, sanding, polishing and anti-slip strips." },
    ],
    services: [
      "Wooden Stairs", "Steel Stairs", "Floating Stairs", "Spiral Stairs", "Marble Stair Cladding",
      "Wood Stair Cladding", "Glass Railings", "Steel Handrails", "LED Step Lights", "Under-Stair Storage",
      "Anti-Slip Strips", "Stair Repair",
    ],
  },
  "lighting-work-qatar": {
    title: "Lighting Work",
    heading: "Lighting Designed & Installed",
    tagline: "Chandeliers, Spotlights, LED Profiles & Outdoor Lights in Qatar.",
    intro:
      "We plan, supply and install lighting for homes, majlis rooms, shops, offices and gardens. We set out the positions, run the wiring and fit every light, from a single chandelier to the lighting of a whole villa.",
    photos: true,
    why: ["Light Plan First", "Neat Hidden Wiring", "Tested Before Handover", "Energy-Saving LEDs"],
    features: [
      { icon: <FaGem />, title: "Chandeliers & Pendants", desc: "Safe hanging and wiring, including high ceilings." },
      { icon: <FaLightbulb />, title: "Spotlights", desc: "Recessed and surface spotlights, evenly spaced." },
      { icon: <FaGripLines />, title: "LED Profiles & Strips", desc: "Clean lines of light in ceilings, walls and cabinets." },
      { icon: <FaStore />, title: "Shop & Track Lighting", desc: "Adjustable lights that show products at their best." },
      { icon: <FaTree />, title: "Garden & Facade Lights", desc: "Weatherproof lights for gardens, paths and building fronts." },
      { icon: <FaBuilding />, title: "Switches & Smart Control", desc: "Dimmers, sensors, timers and phone control." },
    ],
    services: [
      "Chandelier Installation", "Pendant Lights", "Spotlights", "Cove Lighting", "LED Strip Lights",
      "LED Profiles", "Track Lights", "Wall Lights", "Garden Lighting", "Facade Lighting",
      "Dimmers & Sensors", "Light Repair",
    ],
  },

  /* ═══════════════════ MOBILE & COMPUTER ═══════════════════ */
  "mobile-computer-qatar": {
    title: "Mobile & Computer",
    heading: "Mobiles, Computers & Repairs",
    tagline: "Devices, Accessories & Expert Repairs in Qatar.",
    intro:
      "Ehan Tech brings together mobile phones, computers, accessories and repair services under one roof. Shop for new devices and accessories, or bring your phone or laptop in for a fast, reliable repair.",
    children: [
      "mobile-accessories-shop-qatar",
      "computer-accessories-shop-qatar",
      "mobile-computer-repair-qatar",
    ],
  },
  "mobile-accessories-shop-qatar": {
    title: "Mobile & Accessories Shop",
    heading: "Mobile Phones & Accessories",
    tagline: "Smartphones, Accessories & Gadgets in Qatar.",
    intro:
      "Find smartphones, tablets and everyday mobile accessories at our shop. From chargers and cases to earphones and power banks, we stock what you need to keep your phone protected and powered.",
    features: [
      { icon: <FaMobileAlt />, title: "Smartphones", desc: "New phones and tablets from popular brands." },
      { icon: <FaShieldAlt />, title: "Cases & Screen Guards", desc: "Covers and tempered glass for most models." },
      { icon: <FaBatteryFull />, title: "Chargers & Power Banks", desc: "Fast chargers, cables and power banks." },
      { icon: <FaHeadphones />, title: "Audio", desc: "Earphones, headphones and Bluetooth speakers." },
      { icon: <FaHdd />, title: "Memory & Storage", desc: "Memory cards, USB drives and OTG adapters." },
      { icon: <FaGift />, title: "Gadgets", desc: "Smart watches, holders and handy add-ons." },
    ],
    services: [
      "Smartphones", "Tablets", "Phone Covers & Cases", "Custom Name & Photo Covers",
      "Screen & Camera Protectors", "Chargers & Adapters", "USB & Type-C Cables", "Power Banks",
      "Earphones & Headphones", "Bluetooth Speakers", "Smart Watches", "Car & Desk Holders",
      "Phone Rings & Grips", "Custom AirPods Cases", "Engraved Accessories", "SIM & Recharge Cards",
    ],
  },
  "computer-accessories-shop-qatar": {
    title: "Computer & Accessories Shop",
    heading: "Computers & Accessories",
    tagline: "Laptops, Desktops & Peripherals in Qatar.",
    intro:
      "Shop laptops, desktops and computer accessories for home, school and office. We help you choose the right machine and the peripherals to go with it, from keyboards and mice to printers and storage.",
    features: [
      { icon: <FaLaptop />, title: "Laptops", desc: "Laptops for study, business and gaming." },
      { icon: <FaDesktop />, title: "Desktops & Monitors", desc: "Complete desktop setups and displays." },
      { icon: <FaMouse />, title: "Keyboards & Mice", desc: "Wired and wireless input devices." },
      { icon: <FaHdd />, title: "Storage", desc: "SSDs, hard drives and external storage." },
      { icon: <FaPrint />, title: "Printers & Ink", desc: "Printers, toner and ink cartridges." },
      { icon: <FaPlug />, title: "Networking", desc: "Routers, cables and Wi-Fi extenders." },
    ],
    services: [
      "Laptops", "Desktop PCs", "Gaming PCs", "All-in-One PCs",
      "Custom PC Builds", "Monitors", "Keyboards & Mice", "Printers & Scanners",
      "SSDs & Hard Drives", "RAM & Graphics Cards", "Motherboards & Processors", "Routers & Wi-Fi Adapters",
      "Webcams & Microphones", "Laptop Chargers & Batteries", "Cooling Fans & Stands", "Laptop Bags",
    ],
  },
  "mobile-computer-repair-qatar": {
    title: "Mobile and Computer Repairing",
    heading: "Mobile & Computer Repair",
    tagline: "Fast, Reliable Device Repairs in Qatar.",
    intro:
      "Cracked screen, weak battery or a slow laptop? Our technicians diagnose and repair mobile phones, tablets, laptops and desktops, and explain the problem and the cost before starting work.",
    features: [
      { icon: <FaMobileAlt />, title: "Screen Replacement", desc: "Broken phone and tablet screens replaced." },
      { icon: <FaBatteryFull />, title: "Battery Replacement", desc: "New batteries for phones and laptops." },
      { icon: <FaMicrochip />, title: "Board-Level Repair", desc: "Charging port, motherboard and IC faults." },
      { icon: <FaLaptop />, title: "Laptop Repair", desc: "Keyboards, hinges, screens and overheating." },
      { icon: <FaTools />, title: "Software Fixes", desc: "OS installation, virus removal and updates." },
      { icon: <FaHdd />, title: "Data Recovery", desc: "Recover files from damaged devices." },
    ],
    services: [
      "Screen Replacement", "Battery Replacement", "Charging Port Repair", "Water Damage Repair",
      "Speaker & Mic Repair", "Camera Repair", "Keyboard Replacement", "Motherboard Repair",
      "Windows Installation", "Software Installation", "Virus & Malware Removal", "Data Recovery",
      "SSD & RAM Upgrades", "Cleaning & Maintenance", "Network & Internet Setup", "Printer Installation & Repair",
    ],
  },

  /* ═══════════════════ TYPING, PRINTING & STUDIO ═══════════════════ */
  "typing-printing-studio-qatar": {
    title: "Typing, Printing & Studio",
    heading: "Typing, Printing & Photo Studio",
    tagline: "Documents, Prints & Photos — Done Right in Qatar.",
    intro:
      "Ehan Tech's business service centre handles your paperwork, printing and photography. Get documents typed and applications prepared, order custom printing for your business, or have your photos taken in our studio.",
    children: ["typing-center-qatar", "printing-services-qatar", "photo-studio-qatar"],
  },
  "typing-center-qatar": {
    title: "Typing Center Services",
    heading: "Typing Center Services",
    tagline: "Applications, Documents & Translation in Qatar.",
    intro:
      "Our typing center helps individuals and companies prepare applications and documents accurately. Bring your papers and we will type, check and print them, so your submissions are complete the first time.",
    features: [
      { icon: <FaKeyboard />, title: "Application Typing", desc: "Government and company application forms." },
      { icon: <FaIdCard />, title: "ID & Residency Papers", desc: "Help preparing ID and residency documents." },
      { icon: <FaPassport />, title: "Visa Applications", desc: "Visa forms filled and printed correctly." },
      { icon: <FaLanguage />, title: "Translation", desc: "Arabic and English document translation. Ask us about other languages." },
      { icon: <FaFileAlt />, title: "Letters & Contracts", desc: "Business letters, agreements and CVs." },
      { icon: <FaUserTie />, title: "Company Documents", desc: "Paperwork support for businesses." },
    ],
    services: [
      "Document Typing", "Arabic, English & Bangla Translation", "Online Form Filling", "CV & Cover Letters",
      "Salary Certificates & NOC", "Experience Certificates", "Resignation Letters", "Bank Balance Certificate Requests",
      "Salary Slips & WPS Files", "Invoices & Quotations", "PDF Merge, Split & Convert", "Image to PDF",
      "Passport Photos", "ID Card Printing", "QR Codes & Barcodes", "Printing, Scanning & Lamination",
    ],
  },
  "printing-services-qatar": {
    title: "Printing Services",
    heading: "Printing Services",
    tagline: "Banners, Bill Books, Visiting Cards, T-Shirts, Mugs & More.",
    intro:
      "From business stationery to promotional gifts, we print it. Order banners, bill books, visiting cards, custom T-shirts, mugs and more, with design help available if you don't have artwork ready.",
    features: [
      { icon: <FaImage />, title: "Banners & Flex", desc: "Indoor and outdoor banners in any size." },
      { icon: <FaBook />, title: "Bill Books", desc: "Invoice, receipt and delivery note books." },
      { icon: <FaIdBadge />, title: "Visiting Cards", desc: "Business cards on quality card stock." },
      { icon: <FaTshirt />, title: "T-Shirt Printing", desc: "Custom T-shirts for teams and events." },
      { icon: <FaMugHot />, title: "Mug Printing", desc: "Photo and logo mugs for gifts and promos." },
      { icon: <FaPrint />, title: "Flyers & Brochures", desc: "Marketing prints for your business." },
    ],
    services: [
      "Business Cards", "Flyers", "Brochures", "Posters",
      "Roll-Up Banners", "Banners & Signs", "Stickers & Labels", "Letterheads & Envelopes",
      "Bill Books", "T-Shirt Printing", "Mug Printing", "Paper Shopping Bags",
      "ID Cards", "Stamps", "Graphic Design", "Bulk Printing",
    ],
  },
  "photo-studio-qatar": {
    title: "Photo Studio",
    heading: "Photo Studio",
    tagline: "Passport Photos, Portraits & Photo Prints in Qatar.",
    intro:
      "Our photo studio takes passport and ID photos to official sizes, professional portraits and product shots. We also print, enlarge and frame your photos.",
    features: [
      { icon: <FaPassport />, title: "Passport & Visa Photos", desc: "Official sizes for passports and visas." },
      { icon: <FaIdCard />, title: "ID Photos", desc: "Photos for ID cards and applications." },
      { icon: <FaUserTie />, title: "Portraits", desc: "Professional, family and profile portraits." },
      { icon: <FaShoppingBag />, title: "Product Photography", desc: "Clean product shots for shops and online." },
      { icon: <FaImage />, title: "Photo Printing", desc: "Prints, enlargements and photo editing." },
      { icon: <FaCamera />, title: "Event Photography", desc: "Photography for small events and functions." },
    ],
    services: [
      "Passport & Visa Photos", "ID Card Photos", "Portrait Photography", "Family Photos",
      "Product Photography", "Photo Editing & Retouching", "Background Change", "Old Photo Restoration",
      "Photo Collages", "Photo Printing", "Photo Enlargement", "Frames & Canvas Prints",
      "Photo Mugs & Cushions", "Event Photography", "Instant Prints", "Upload & Order Online",
    ],
  },

  /* ═══════════════════ LIFESTYLE & ACCESSORIES ═══════════════════ */
  "lifestyle-accessories-qatar": {
    title: "Lifestyle & Accessories",
    heading: "Lifestyle & Accessories",
    tagline: "Perfumes, Watches, Leather & Sunglasses in Qatar.",
    intro:
      "Discover our lifestyle collection: fragrances and traditional attar, watches, wallets and leather goods, and sunglasses. Quality pieces for everyday wear and thoughtful gifts.",
    children: ["perfume-attar-qatar", "watches-qatar", "wallets-leather-qatar", "sunglasses-qatar"],
  },
  "perfume-attar-qatar": {
    title: "Perfume & Attar",
    heading: "Perfume & Attar",
    tagline: "Fragrances, Oud & Traditional Attar in Qatar.",
    intro:
      "Explore perfumes, oud and traditional attar oils for every taste. From fresh daily scents to rich oriental blends, find a fragrance for yourself or a gift set for someone special.",
    features: [
      { icon: <GiPerfumeBottle />, title: "Perfumes", desc: "Eau de parfum and sprays for men and women." },
      { icon: <FaGem />, title: "Attar Oils", desc: "Alcohol-free traditional attar." },
      { icon: <FaTags />, title: "Oud & Bakhoor", desc: "Oud, bakhoor and incense." },
      { icon: <FaGift />, title: "Gift Sets", desc: "Ready-packed fragrance gift boxes." },
    ],
    services: [
      "Men's Perfumes", "Women's Perfumes", "Unisex Fragrances", "Attar Oils",
      "Oud Oils", "Bakhoor & Incense", "Body Mists", "Gift Sets",
      "Perfume Gifts with Name", "Custom Labels & Boxes",
    ],
  },
  "watches-qatar": {
    title: "Watches",
    heading: "Watches",
    tagline: "Classic, Sports & Smart Watches in Qatar.",
    intro:
      "Browse watches for men and women, from classic dress watches to sports and smart watches. We also fit straps, replace batteries and adjust bracelets.",
    features: [
      { icon: <GiPocketWatch />, title: "Classic Watches", desc: "Elegant analog watches for every occasion." },
      { icon: <FaClock />, title: "Sports Watches", desc: "Durable, water-resistant designs." },
      { icon: <FaMobileAlt />, title: "Smart Watches", desc: "Fitness tracking and notifications." },
      { icon: <FaTools />, title: "Watch Service", desc: "Battery, strap and bracelet fitting." },
    ],
    services: [
      "Men's Watches", "Women's Watches", "Smart Watches", "Sports Watches",
      "Couple Watch Sets", "Engraved Watches", "Watch Straps", "Battery Replacement",
      "Bracelet Adjustment", "Gift Boxes",
    ],
  },
  "wallets-leather-qatar": {
    title: "Wallets & Leather",
    heading: "Wallets & Leather Goods",
    tagline: "Wallets, Belts & Leather Accessories in Qatar.",
    intro:
      "Shop wallets, card holders, belts and other leather accessories. Practical, well-made pieces that last, available in a range of styles and colours.",
    features: [
      { icon: <GiWallet />, title: "Wallets", desc: "Bi-fold, tri-fold and slim wallets." },
      { icon: <FaIdCard />, title: "Card Holders", desc: "Compact holders for cards and IDs." },
      { icon: <FaTags />, title: "Belts", desc: "Leather belts for formal and casual wear." },
      { icon: <FaShoppingBag />, title: "Bags & Pouches", desc: "Leather bags, pouches and organisers." },
    ],
    services: [
      "Men's Wallets", "Women's Wallets", "Card Holders", "Passport Covers",
      "Leather Belts", "Key Holders", "Leather Bags", "Name & Logo Engraving",
      "Corporate Gift Sets", "Gift Sets",
    ],
  },
  "sunglasses-qatar": {
    title: "Sunglasses",
    heading: "Sunglasses",
    tagline: "Stylish UV-Protection Sunglasses in Qatar.",
    intro:
      "Protect your eyes from the Qatar sun in style. Choose from classic, sporty and fashion sunglasses for men, women and kids, with UV-protective lenses.",
    features: [
      { icon: <GiSunglasses />, title: "Fashion Sunglasses", desc: "On-trend frames for every face shape." },
      { icon: <FaSun />, title: "UV Protection", desc: "Lenses that block harmful UV rays." },
      { icon: <FaShieldAlt />, title: "Polarized Lenses", desc: "Less glare for driving and outdoors." },
      { icon: <FaGift />, title: "Cases & Care", desc: "Cases, cleaning cloths and straps." },
    ],
    services: [
      "Men's Sunglasses", "Women's Sunglasses", "Kids' Sunglasses", "Polarized Sunglasses",
      "Sports Sunglasses", "Aviator Styles", "Cases with Your Name", "Lens Cleaning Kits",
    ],
  },
};
