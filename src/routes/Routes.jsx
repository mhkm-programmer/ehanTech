import { lazy } from "react";
import { createBrowserRouter } from "react-router-dom";
import { basename } from "../i18n";
import { toolPages } from "../data/tools";
import { furniturePages } from "../data/furniturePages";

/** A page that downloads when it is first needed. `preload` starts that early (see prefetch.js). */
const page = (load) => Object.assign(lazy(load), { preload: load });

// Retail & business services (one shared page, content in retailServicesData.jsx)
const RetailServicePage = page(() => import("../pages/products/Retail_Services/RetailServicePage"));

// ============================================================================
// 00. LAYOUTS & ERROR HANDLING
// ============================================================================
import Main from "../layouts/Main";
import ErrorPage from "../pages/errorPage/ErrorPage";

// ============================================================================
// 01. CORE CORPORATE PAGES
// ============================================================================
import Home from "../pages/Home/Home";
const ToolPage = page(() => import("../pages/tools/ToolPage"));
const AboutMePage = page(() => import("../pages/about/AboutMePage"));
const ContactPage = page(() => import("../pages/contact/ContactPage"));
const ServicePage = page(() => import("../pages/service/ServicePage"));
const PortfolioPage = page(() => import("../pages/portfolio/PortfolioPage"));
const PortfolioDetail = page(() => import("../pages/portfolio/PortfolioDetail"));
const Updates = page(() => import("../pages/Updates"));
const Sitemap = page(() => import("../pages/Sitemap"));
const OrderPictures = page(() => import("../pages/OrderPictures"));
const Gallery = page(() => import("../pages/Gallery"));
const DesignsPage = page(() => import("../pages/designs/DesignsPage"));
const DesignPage = page(() => import("../pages/designs/DesignPage"));
const MakePage = page(() => import("../pages/make/MakePage"));
const FurniturePage = page(() => import("../pages/products/Furniture/FurniturePage"));
const BlogPage = page(() => import("../pages/blogs/BlogPage"));
const ArticlePage = page(() => import("../pages/blogs/ArticlePage"));
const FaqPage = page(() => import("../pages/FAQ/FaqPage"));
const Terms = page(() => import("../pages/terms/Terms"));
const PrivacyPolicy = page(() => import("../pages/terms/PrivacyPolicy"));

// ============================================================================
// 02. CONSTRUCTION & MAINTENANCE DIVISION
// ============================================================================
const Construction_Maintenance = page(() => import("../pages/products/Construction_Maintenance/Construction_Maintenance"));
const Construction_Work = page(() => import("../pages/products/Construction_Maintenance/Construction_Work"));
const Building_Maintenance = page(() => import("../pages/products/Construction_Maintenance/Building_Maintenance"));
const Villa_Renovation = page(() => import("../pages/products/Construction_Maintenance/Villa_Renovation"));
const Office_Renovation = page(() => import("../pages/products/Construction_Maintenance/Office_Renovation"));
const Painting_Services = page(() => import("../pages/products/Construction_Maintenance/Painting_Services"));
const Plumbing_Services = page(() => import("../pages/products/Construction_Maintenance/Plumbing_Services"));
const Electrical_Services = page(() => import("../pages/products/Construction_Maintenance/Electrical_Services"));
const Handyman_Services = page(() => import("../pages/products/Construction_Maintenance/Handyman_Services"));
const AC_Maintenance = page(() => import("../pages/products/Construction_Maintenance/AC_Maintenance"));
const HVAC_Services = page(() => import("../pages/products/Construction_Maintenance/HVAC_Services"));
const Water_Proofing = page(() => import("../pages/products/Construction_Maintenance/Water_Proofing"));
const Tile_Marble_Works = page(() => import("../pages/products/Construction_Maintenance/Tile_Marble_Works"));

// ============================================================================
// 03. ALUMINIUM, GLASS & METAL DIVISION
// ============================================================================
const Aluminium_Glass_Metal_Works = page(() => import("../pages/products/Aluminium_Glass_Metal_Works/Aluminium_Glass_Metal_Works"));
const Aluminium_Doors = page(() => import("../pages/products/Aluminium_Glass_Metal_Works/Aluminium_Doors"));
const Aluminium_Windows = page(() => import("../pages/products/Aluminium_Glass_Metal_Works/Aluminium_Windows"));
const Glass_Partitions = page(() => import("../pages/products/Aluminium_Glass_Metal_Works/Glass_Partitions"));
const Glass_Doors = page(() => import("../pages/products/Aluminium_Glass_Metal_Works/Glass_Doors"));
const Shower_Glass = page(() => import("../pages/products/Aluminium_Glass_Metal_Works/Shower_Glass"));
const Mirror_Works = page(() => import("../pages/products/Aluminium_Glass_Metal_Works/Mirror_Works"));
const Steel_Gates = page(() => import("../pages/products/Aluminium_Glass_Metal_Works/Steel_Gates"));
const Sliding_Gates = page(() => import("../pages/products/Aluminium_Glass_Metal_Works/Sliding_Gates"));
const Automatic_Gates = page(() => import("../pages/products/Aluminium_Glass_Metal_Works/Automatic_Gates"));
const Stair_Railings = page(() => import("../pages/products/Aluminium_Glass_Metal_Works/Stair_Railings"));
const Pergola_Works = page(() => import("../pages/products/Aluminium_Glass_Metal_Works/Pergola_Works"));
const Car_Parking_Shades = page(() => import("../pages/products/Aluminium_Glass_Metal_Works/Car_Parking_Shades"));
const Balustrades = page(() => import("../pages/products/Aluminium_Glass_Metal_Works/Balustrades"));

// ============================================================================
// 04. TENTS & OUTDOOR WORKS DIVISION
// ============================================================================

const Tent_Making_Installation = page(() => import("../pages/products/Tents_Outdoor_Works/Tent_Making_Installation"));
const Majlis_Tents = page(() => import("../pages/products/Tents_Outdoor_Works/Majlis_Tents"));
const Event_Tents = page(() => import("../pages/products/Tents_Outdoor_Works/Event_Tents"));
const Warehouse_Tents = page(() => import("../pages/products/Tents_Outdoor_Works/Warehouse_Tents"));
const Parking_Shades = page(() => import("../pages/products/Tents_Outdoor_Works/Parking_Shades"));
const Pergola_Installation = page(() => import("../pages/products/Tents_Outdoor_Works/Pergola_Installation"));
const Outdoor_Seating = page(() => import("../pages/products/Tents_Outdoor_Works/Outdoor_Seating"));

// ============================================================================
// 05. FLOORING & INTERIOR FINISHING DIVISION
// ============================================================================
const Flooring_Interior_Finishing = page(() => import("../pages/products/Flooring_Interior_Finishing/Flooring_Interior_Finishing"));
const SPC_Flooring = page(() => import("../pages/products/Flooring_Interior_Finishing/SPC_Flooring"));
const Vinyl_Flooring = page(() => import("../pages/products/Flooring_Interior_Finishing/Vinyl_Flooring"));
const Parquet_Flooring = page(() => import("../pages/products/Flooring_Interior_Finishing/Parquet_Flooring"));
const Carpet_Installation = page(() => import("../pages/products/Flooring_Interior_Finishing/Carpet_Installation"));
const Wallpaper_Installation = page(() => import("../pages/products/Flooring_Interior_Finishing/Wallpaper_Installation"));
const Gypsum_Ceiling = page(() => import("../pages/products/Flooring_Interior_Finishing/Gypsum_Ceiling"));
const Gypsum_Partition = page(() => import("../pages/products/Flooring_Interior_Finishing/Gypsum_Partition"));
const False_Ceiling = page(() => import("../pages/products/Flooring_Interior_Finishing/False_Ceiling"));
const Wall_Panels = page(() => import("../pages/products/Flooring_Interior_Finishing/Wall_Panels"));

// ============================================================================
// 06. CURTAINS & BLINDS DIVISION
// ============================================================================
const Curtains_Blinds_Work = page(() => import("../pages/products/Curtains_Blinds_Work/Curtains_Blinds_Work"));
const Blackout_Curtains = page(() => import("../pages/products/Curtains_Blinds_Work/Blackout_Curtains"));
const Bedroom_Curtains = page(() => import("../pages/products/Curtains_Blinds_Work/Bedroom_Curtains"));
const Living_Room_Curtains = page(() => import("../pages/products/Curtains_Blinds_Work/Living_Room_Curtains"));
const Office_Curtains = page(() => import("../pages/products/Curtains_Blinds_Work/Office_Curtains"));
const Hotel_Curtains = page(() => import("../pages/products/Curtains_Blinds_Work/Hotel_Curtains"));
const Wave_Curtains = page(() => import("../pages/products/Curtains_Blinds_Work/Wave_Curtains"));
const Roller_Blinds = page(() => import("../pages/products/Curtains_Blinds_Work/Roller_Blinds"));
const Vertical_Blinds = page(() => import("../pages/products/Curtains_Blinds_Work/Vertical_Blinds"));
const Venetian_Blinds = page(() => import("../pages/products/Curtains_Blinds_Work/Venetian_Blinds"));

// ============================================================================
// 07. FURNITURE DIVISION
// ============================================================================
const Furniture = page(() => import("../pages/products/Furniture/Furniture"));
const Home_Furniture = page(() => import("../pages/products/Furniture/Home_Furniture/Home_Furniture"));
const Sofa_Sets = page(() => import("../pages/products/Furniture/Home_Furniture/Sofa_Sets"));
const Custom_Beds = page(() => import("../pages/products/Furniture/Home_Furniture/Custom_Beds"));
const Wardrobes_Cabinets = page(() => import("../pages/products/Furniture/Home_Furniture/Wardrobes_Cabinets"));
const Office_Furniture = page(() => import("../pages/products/Furniture/Office_Furniture/Office_Furniture"));
const Office_Tables = page(() => import("../pages/products/Furniture/Office_Furniture/Office_Tables"));
const Office_Chairs = page(() => import("../pages/products/Furniture/Office_Furniture/Office_Chairs"));

// ============================================================================
// 08. HOSPITALITY & CLEANING DIVISION
// ============================================================================
const Hospitality_Cleaning = page(() => import("../pages/products/Hospitality_Cleaning/Hospitality_Cleaning"));
const Housekeeping_Services = page(() => import("../pages/products/Hospitality_Cleaning/Housekeeping_Services"));
const Office_Cleaning = page(() => import("../pages/products/Hospitality_Cleaning/Office_Cleaning"));
const Deep_Cleaning = page(() => import("../pages/products/Hospitality_Cleaning/Deep_Cleaning"));
const Villa_Cleaning = page(() => import("../pages/products/Hospitality_Cleaning/Villa_Cleaning"));

// ============================================================================
// 09. MANPOWER SUPPLY DIVISION
// ============================================================================
const Manpower_Supply = page(() => import("../pages/products/Manpower_Supply/Manpower_Supply"));
const General_Labor_Supply = page(() => import("../pages/products/Manpower_Supply/General_Labor_Supply"));
const Skilled_Workers = page(() => import("../pages/products/Manpower_Supply/Skilled_Workers"));
const Carpenters = page(() => import("../pages/products/Manpower_Supply/Carpenters"));
const Electricians = page(() => import("../pages/products/Manpower_Supply/Electricians"));
const Plumbers = page(() => import("../pages/products/Manpower_Supply/Plumbers"));
const Painters = page(() => import("../pages/products/Manpower_Supply/Painters"));

// ============================================================================
// 10. EVENTS & EXHIBITIONS DIVISION
// ============================================================================
const Events_Exhibitions = page(() => import("../pages/products/Events_Exhibitions/Events_Exhibitions"));
const Exhibition_Booth_Design = page(() => import("../pages/products/Events_Exhibitions/Exhibition_Booth_Design"));
const Exhibition_Stall_Fabrication = page(() => import("../pages/products/Events_Exhibitions/Exhibition_Stall_Fabrication"));
const Kiosk_Fabrication = page(() => import("../pages/products/Events_Exhibitions/Kiosk_Fabrication"));
const Wedding_Decoration = page(() => import("../pages/products/Events_Exhibitions/Wedding_Decoration"));
const Stage_Setup = page(() => import("../pages/products/Events_Exhibitions/Stage_Setup"));

// ============================================================================
// 11. DIGITAL SERVICES DIVISION
// ============================================================================
const Digital_Services = page(() => import("../pages/products/Digital_Services/Digital_Services"));
const Website_Development = page(() => import("../pages/products/Digital_Services/Website_Development"));
const Digital_Marketing = page(() => import("../pages/products/Digital_Services/Digital_Marketing"));
const SEO_Services = page(() => import("../pages/products/Digital_Services/SEO_Services"));
const Online_Ads_Services = page(() => import("../pages/products/Digital_Services/Online_Ads_Services"));
const Tents_Outdoor_Works = page(() => import("../pages/products/Tents_Outdoor_Works/Tents_Outdoor_Works"));


// ============================================================================
// ROUTER CONFIGURATION
// ============================================================================
const router = createBrowserRouter([
  {
    path: "/",
    element: (
      <div className="bg-secondary-light dark:bg-primary-dark transition duration-300">
        <Main />
      </div>
    ),
    errorElement: <ErrorPage broken />,
    children: [

      // --- CORE PAGES ---
      { path: "/", element: <Home /> },
      { path: "/about-us", element: <AboutMePage /> },
      ...toolPages.map(({ to }) => ({ path: to, element: <ToolPage /> })),
      { path: "/contact", element: <ContactPage /> },
      { path: "/service", element: <ServicePage /> },
      { path: "/portfolio", element: <PortfolioPage /> },
      { path: "/portfolio/:slug", element: <PortfolioDetail /> },
      { path: "/gallery", element: <Gallery /> },
      { path: "/updates", element: <Updates /> },
      { path: "/sitemap", element: <Sitemap /> },
      { path: "/order-pictures", element: <OrderPictures /> },
      { path: "/make/:slug", element: <MakePage /> },
      { path: "/shop/:slug", element: <MakePage /> },
      { path: "/designs", element: <DesignsPage /> },
      { path: "/designs/:slug", element: <DesignPage /> },
      { path: "/blog", element: <BlogPage /> },
      { path: "/blog/:slug", element: <ArticlePage /> },
      { path: "/faq", element: <FaqPage /> },
      { path: "/terms", element: <Terms /> },
      { path: "/privacy-policy", element: <PrivacyPolicy /> },

      // --- CONSTRUCTION & MAINTENANCE ---
      { path: "/construction-maintenance-qatar", element: <Construction_Maintenance /> },

      { path: "/construction-work-qatar", element: <Construction_Work /> },
      { path: "/building-maintenance-qatar", element: <Building_Maintenance /> },
      { path: "/villa-renovation-qatar", element: <Villa_Renovation /> },
      { path: "/office-renovation-qatar", element: <Office_Renovation /> },
      { path: "/painting-services-qatar", element: <Painting_Services /> },
      { path: "/plumbing-services-qatar", element: <Plumbing_Services /> },
      { path: "/electrical-services-qatar", element: <Electrical_Services /> },
      { path: "/handyman-services-qatar", element: <Handyman_Services /> },
      { path: "/ac-maintenance-qatar", element: <AC_Maintenance /> },
      { path: "/hvac-services-qatar", element: <HVAC_Services /> },
      { path: "/waterproofing-qatar", element: <Water_Proofing /> },
      { path: "/tile-marble-works-qatar", element: <Tile_Marble_Works /> },

      // --- ALUMINIUM, GLASS & METAL ---
      { path: "/aluminium-glass-metal-works-qatar", element: <Aluminium_Glass_Metal_Works /> },
      { path: "/aluminium-doors-qatar", element: <Aluminium_Doors /> },
      { path: "/aluminium-windows-qatar", element: <Aluminium_Windows /> },
      { path: "/glass-partitions-qatar", element: <Glass_Partitions /> },
      { path: "/glass-doors-qatar", element: <Glass_Doors /> },
      { path: "/shower-glass-qatar", element: <Shower_Glass /> },
      { path: "/mirror-installation-qatar", element: <Mirror_Works /> },
      { path: "/steel-gates-qatar", element: <Steel_Gates /> },
      { path: "/sliding-gates-qatar", element: <Sliding_Gates /> },
      { path: "/automatic-gates-qatar", element: <Automatic_Gates /> },
      { path: "/stair-railings-qatar", element: <Stair_Railings /> },
      { path: "/pergola-works-qatar", element: <Pergola_Works /> },
      { path: "/car-parking-shades-qatar", element: <Car_Parking_Shades /> },
      { path: "/balustrades-qatar", element: <Balustrades /> },

      // --- TENTS & OUTDOOR WORKS ---
      { path: "/tents-outdoor-works-qatar", element: <Tents_Outdoor_Works /> },
      { path: "/tent-making-installation-qatar", element: <Tent_Making_Installation /> },
      { path: "/majlis-tents-qatar", element: <Majlis_Tents /> },
      { path: "/event-tents-qatar", element: <Event_Tents /> },
      { path: "/warehouse-tents-qatar", element: <Warehouse_Tents /> },
      { path: "/parking-shades-qatar", element: <Parking_Shades /> },
      { path: "/pergola-installation-qatar", element: <Pergola_Installation /> },
      { path: "/outdoor-seating-qatar", element: <Outdoor_Seating /> },

      // --- FLOORING & INTERIOR FINISHING ---
      { path: "/flooring-interior-qatar", element: <Flooring_Interior_Finishing /> },
      { path: "/spc-flooring-qatar", element: <SPC_Flooring /> },
      { path: "/vinyl-flooring-qatar", element: <Vinyl_Flooring /> },
      { path: "/parquet-flooring-qatar", element: <Parquet_Flooring /> },
      { path: "/carpet-installation-qatar", element: <Carpet_Installation /> },
      { path: "/wallpaper-installation-qatar", element: <Wallpaper_Installation /> },
      { path: "/gypsum-ceiling-qatar", element: <Gypsum_Ceiling /> },
      { path: "/gypsum-partition-qatar", element: <Gypsum_Partition /> },
      { path: "/false-ceiling-qatar", element: <False_Ceiling /> },
      { path: "/wall-panels-qatar", element: <Wall_Panels /> },
      { path: "/stairs-service-qatar", element: <RetailServicePage slug="stairs-service-qatar" /> },
      { path: "/lighting-work-qatar", element: <RetailServicePage slug="lighting-work-qatar" /> },

      // --- CURTAINS & BLINDS ---
      { path: "/curtains-blinds-qatar", element: <Curtains_Blinds_Work /> },
      { path: "/blackout-curtains-qatar", element: <Blackout_Curtains /> },
      { path: "/bedroom-curtains-qatar", element: <Bedroom_Curtains /> },
      { path: "/living-room-curtains-qatar", element: <Living_Room_Curtains /> },
      { path: "/hotel-curtains-qatar", element: <Hotel_Curtains /> },
      { path: "/wave-curtains-qatar", element: <Wave_Curtains /> },
      { path: "/roller-blinds-qatar", element: <Roller_Blinds /> },
      { path: "/vertical-blinds-qatar", element: <Vertical_Blinds /> },
      { path: "/venetian-blinds-qatar", element: <Venetian_Blinds /> },
      { path: "/office-curtains-qatar", element: <Office_Curtains /> },

      // --- FURNITURE ---
      { path: "/furniture-qatar", element: <Furniture /> },
      { path: "/home-furniture-qatar", element: <Home_Furniture /> },
      { path: "/office-furniture-qatar", element: <Office_Furniture /> },
      { path: "/sofa-sets-qatar", element: <Sofa_Sets /> },
      { path: "/custom-beds-qatar", element: <Custom_Beds /> },
      { path: "/wardrobes-cabinets-qatar", element: <Wardrobes_Cabinets /> },
      { path: "/office-tables-qatar", element: <Office_Tables /> },
      { path: "/office-chairs-qatar", element: <Office_Chairs /> },
      ...furniturePages.map(({ to }) => ({ path: to, element: <FurniturePage /> })),

      // --- HOSPITALITY & CLEANING ---
      { path: "/hospitality-cleaning-qatar", element: <Hospitality_Cleaning /> },
      { path: "/housekeeping-services-qatar", element: <Housekeeping_Services /> },
      { path: "/office-cleaning-qatar", element: <Office_Cleaning /> },
      { path: "/deep-cleaning-qatar", element: <Deep_Cleaning /> },
      { path: "/villa-cleaning-qatar", element: <Villa_Cleaning /> },

      // --- MANPOWER SUPPLY ---
      { path: "/manpower-supply-qatar", element: <Manpower_Supply /> },
      { path: "/general-labor-supply-qatar", element: <General_Labor_Supply /> },
      { path: "/skilled-workers-qatar", element: <Skilled_Workers /> },
      { path: "/carpenters-qatar", element: <Carpenters /> },
      { path: "/electricians-qatar", element: <Electricians /> }, // Removed the duplicate that existed in your previous code
      { path: "/painters-qatar", element: <Painters /> },
      { path: "/plumbers-qatar", element: <Plumbers /> },

      // --- EVENTS & EXHIBITIONS ---
      { path: "/events-exhibitions-qatar", element: <Events_Exhibitions /> },
      { path: "/exhibition-booth-design-qatar", element: <Exhibition_Booth_Design /> },
      { path: "/exhibition-stall-fabrication-qatar", element: <Exhibition_Stall_Fabrication /> },
      { path: "/kiosk-fabrication-qatar", element: <Kiosk_Fabrication /> },
      { path: "/wedding-decoration-qatar", element: <Wedding_Decoration /> },
      { path: "/stage-setup-qatar", element: <Stage_Setup /> },

      // --- DIGITAL SERVICES ---
      { path: "/digital-services-qatar", element: <Digital_Services /> },
      { path: "/website-development-qatar", element: <Website_Development /> },
      { path: "/digital-marketing-qatar", element: <Digital_Marketing /> },
      { path: "/online-ads-services-qatar", element: <Online_Ads_Services /> },
      { path: "/seo-services-qatar", element: <SEO_Services /> },

      // Retail & business services
      { path: "/mobile-computer-qatar", element: <RetailServicePage slug="mobile-computer-qatar" /> },
      { path: "/mobile-accessories-shop-qatar", element: <RetailServicePage slug="mobile-accessories-shop-qatar" /> },
      { path: "/computer-accessories-shop-qatar", element: <RetailServicePage slug="computer-accessories-shop-qatar" /> },
      { path: "/mobile-computer-repair-qatar", element: <RetailServicePage slug="mobile-computer-repair-qatar" /> },
      { path: "/typing-printing-studio-qatar", element: <RetailServicePage slug="typing-printing-studio-qatar" /> },
      { path: "/typing-center-qatar", element: <RetailServicePage slug="typing-center-qatar" /> },
      { path: "/printing-services-qatar", element: <RetailServicePage slug="printing-services-qatar" /> },
      { path: "/photo-studio-qatar", element: <RetailServicePage slug="photo-studio-qatar" /> },
      { path: "/lifestyle-accessories-qatar", element: <RetailServicePage slug="lifestyle-accessories-qatar" /> },
      { path: "/perfume-attar-qatar", element: <RetailServicePage slug="perfume-attar-qatar" /> },
      { path: "/watches-qatar", element: <RetailServicePage slug="watches-qatar" /> },
      { path: "/wallets-leather-qatar", element: <RetailServicePage slug="wallets-leather-qatar" /> },
      { path: "/sunglasses-qatar", element: <RetailServicePage slug="sunglasses-qatar" /> },

      // Unknown addresses, with the menus still there
      { path: "*", element: <ErrorPage /> },
    ],
  },
], { basename });

export default router;
