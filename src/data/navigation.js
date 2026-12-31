/**
 * Site navigation — the single source for the header menus, the footer,
 * the site search and the sitemap/SEO build script (scripts/prerender.mjs).
 * Plain data only (no JSX) so Node can import it at build time.
 */

import { toolLinks } from "./tools.js";
import { portfolioPages, portfolioPath } from "./portfolio.js";
import { officePages } from "./furniturePages.js";
import { morePages } from "./morePages.js";
import { DIGITAL, GOVERNMENT, businessGroup } from "./businessList.js";

export { toolLinks };

/** The newer services of a division, from morePages.js. */
const more = (division) => morePages.filter((f) => f.inMenu === division).map((f) => ({ label: f.label[0], to: f.to }));

/** The pages of businessList.js, without the first, which is the group itself. */
const links = (group) => businessGroup(group).slice(1).map((d) => ({ label: d.label[0], to: d.to }));

/** Service menus, grouped into the header mega menus. */
export const navGroups = [
  {
    label: "Construction",
    divisions: [
      {
        label: "Construction & Maintenance",
        to: "/construction-maintenance-qatar",
        items: [
          { label: "Construction Work", to: "/construction-work-qatar" },
          { label: "Villa Renovation", to: "/villa-renovation-qatar" },
          { label: "Office Renovation", to: "/office-renovation-qatar" },
          { label: "Tile & Marble Works", to: "/tile-marble-works-qatar" },
          { label: "Waterproofing", to: "/waterproofing-qatar" },
          { label: "Building Maintenance", to: "/building-maintenance-qatar" },
          { label: "Painting Services", to: "/painting-services-qatar" },
          { label: "Plumbing Services", to: "/plumbing-services-qatar" },
          { label: "Electrical Services", to: "/electrical-services-qatar" },
          { label: "Handyman Services", to: "/handyman-services-qatar" },
          { label: "AC Maintenance", to: "/ac-maintenance-qatar" },
          { label: "HVAC Services", to: "/hvac-services-qatar" },
          ...more("/construction-maintenance-qatar"),
        ],
      },
      {
        label: "Aluminium, Glass & Metal Works",
        to: "/aluminium-glass-metal-works-qatar",
        items: [
          { label: "Aluminium Doors", to: "/aluminium-doors-qatar" },
          { label: "Aluminium Windows", to: "/aluminium-windows-qatar" },
          { label: "Glass Partitions", to: "/glass-partitions-qatar" },
          { label: "Glass Doors", to: "/glass-doors-qatar" },
          { label: "Shower Glass", to: "/shower-glass-qatar" },
          { label: "Mirror Works", to: "/mirror-installation-qatar" },
          { label: "Steel Gates", to: "/steel-gates-qatar" },
          { label: "Sliding Gates", to: "/sliding-gates-qatar" },
          { label: "Automatic Gates", to: "/automatic-gates-qatar" },
          { label: "Stair Railings", to: "/stair-railings-qatar" },
          { label: "Balustrades", to: "/balustrades-qatar" },
          { label: "Pergola Works", to: "/pergola-works-qatar" },
          { label: "Car Parking Shades", to: "/car-parking-shades-qatar" },
          ...more("/aluminium-glass-metal-works-qatar"),
        ],
      },
      {
        label: "Tents & Outdoor Works",
        to: "/tents-outdoor-works-qatar",
        items: [
          { label: "Tent Making & Installation", to: "/tent-making-installation-qatar" },
          { label: "Majlis Tents", to: "/majlis-tents-qatar" },
          { label: "Event Tents", to: "/event-tents-qatar" },
          { label: "Warehouse Tents", to: "/warehouse-tents-qatar" },
          { label: "Parking Shades", to: "/parking-shades-qatar" },
          { label: "Pergola Installation", to: "/pergola-installation-qatar" },
          { label: "Outdoor Seating", to: "/outdoor-seating-qatar" },
          ...more("/tents-outdoor-works-qatar"),
        ],
      },
    ],
  },
  {
    label: "Interiors",
    divisions: [
      {
        label: "Flooring & Interior",
        to: "/flooring-interior-qatar",
        items: [
          { label: "SPC Flooring", to: "/spc-flooring-qatar" },
          { label: "Vinyl Flooring", to: "/vinyl-flooring-qatar" },
          { label: "Parquet Flooring", to: "/parquet-flooring-qatar" },
          { label: "Carpet Installation", to: "/carpet-installation-qatar" },
          { label: "Wallpaper Installation", to: "/wallpaper-installation-qatar" },
          { label: "Gypsum Ceiling", to: "/gypsum-ceiling-qatar" },
          { label: "Gypsum Partition", to: "/gypsum-partition-qatar" },
          { label: "False Ceiling", to: "/false-ceiling-qatar" },
          { label: "Wall Panels", to: "/wall-panels-qatar" },
          { label: "Stairs Service", to: "/stairs-service-qatar" },
          { label: "Lighting Work", to: "/lighting-work-qatar" },
          ...more("/flooring-interior-qatar"),
        ],
      },
      {
        label: "Curtains & Blinds",
        to: "/curtains-blinds-qatar",
        items: [
          { label: "Blackout Curtains", to: "/blackout-curtains-qatar" },
          { label: "Bedroom Curtains", to: "/bedroom-curtains-qatar" },
          { label: "Living Room Curtains", to: "/living-room-curtains-qatar" },
          { label: "Office Curtains", to: "/office-curtains-qatar" },
          { label: "Hotel Curtains", to: "/hotel-curtains-qatar" },
          { label: "Wave Curtains", to: "/wave-curtains-qatar" },
          { label: "Roller Blinds", to: "/roller-blinds-qatar" },
          { label: "Vertical Blinds", to: "/vertical-blinds-qatar" },
          { label: "Venetian Blinds", to: "/venetian-blinds-qatar" },
        ],
      },
      {
        label: "Furniture",
        to: "/furniture-qatar",
        items: [
          { label: "Home Furniture", to: "/home-furniture-qatar" },
          { label: "Sofa Sets", to: "/sofa-sets-qatar" },
          { label: "Custom Beds", to: "/custom-beds-qatar" },
          { label: "Wardrobes & Cabinets", to: "/wardrobes-cabinets-qatar" },
          { label: "Custom Tawla Tables", to: "/custom-tawla-tables-qatar" },
          ...more("/furniture-qatar"),
        ],
      },
      {
        label: "Office Furniture",
        to: "/office-furniture-qatar",
        items: [
          { label: "Office Chairs", to: "/office-chairs-qatar" },
          { label: "Office Tables", to: "/office-tables-qatar" },
          ...officePages.map((f) => ({ label: f.label[0], to: f.to })),
        ],
      },
    ],
  },
  {
    label: "Business",
    divisions: [
      {
        label: "Hospitality & Cleaning",
        to: "/hospitality-cleaning-qatar",
        items: [
          { label: "Housekeeping Services", to: "/housekeeping-services-qatar" },
          { label: "Office Cleaning", to: "/office-cleaning-qatar" },
          { label: "Deep Cleaning", to: "/deep-cleaning-qatar" },
          { label: "Villa Cleaning", to: "/villa-cleaning-qatar" },
        ],
      },
      {
        label: "Group Work",
        to: "/group-work-qatar",
        items: [
          { label: "General Work Team", to: "/general-work-team-qatar" },
          { label: "Skilled Work Team", to: "/skilled-work-team-qatar" },
          { label: "Carpenters", to: "/carpenters-qatar" },
          { label: "Electricians", to: "/electricians-qatar" },
          { label: "Plumbers", to: "/plumbers-qatar" },
          { label: "Painters", to: "/painters-qatar" },
        ],
      },
      {
        label: "Events & Exhibitions",
        to: "/events-exhibitions-qatar",
        items: [
          { label: "Exhibition Booth Design", to: "/exhibition-booth-design-qatar" },
          { label: "Exhibition Stall Fabrication", to: "/exhibition-stall-fabrication-qatar" },
          { label: "Kiosk Fabrication", to: "/kiosk-fabrication-qatar" },
          { label: "Wedding Decoration", to: "/wedding-decoration-qatar" },
          { label: "Stage Setup", to: "/stage-setup-qatar" },
          ...more("/events-exhibitions-qatar"),
        ],
      },
      {
        label: "Digital Services",
        to: DIGITAL,
        items: links("digital"),
      },
      {
        label: "Government Services Typing",
        to: GOVERNMENT,
        items: links("government"),
      },
    ],
  },
  {
    label: "Shops",
    divisions: [
      {
        label: "Mobile & Computer",
        to: "/mobile-computer-qatar",
        items: [
          { label: "Mobile & Accessories Shop", to: "/mobile-accessories-shop-qatar" },
          { label: "Computer & Accessories Shop", to: "/computer-accessories-shop-qatar" },
          { label: "Mobile and Computer Repairing", to: "/mobile-computer-repair-qatar" },
        ],
      },
      {
        label: "Typing & Printing",
        to: "/typing-printing-studio-qatar",
        items: [
          { label: "Typing Center Services", to: "/typing-center-qatar" },
          { label: "Printing Services", to: "/printing-services-qatar" },
          { label: "Photo Studio", to: "/photo-studio-qatar" },
        ],
      },
      {
        label: "Lifestyle",
        to: "/lifestyle-accessories-qatar",
        items: [
          { label: "Perfume & Attar", to: "/perfume-attar-qatar" },
          { label: "Watch", to: "/watches-qatar" },
          { label: "Wallets & Leather", to: "/wallets-leather-qatar" },
          { label: "Sunglass", to: "/sunglasses-qatar" },
        ],
      },
    ],
  },
];

/** The groups of the gallery of ready 3D designs (designs.js), for the menus: a link opens the group. */
export const designLinks = [
  ["sets", "Whole rooms and shops", "غرف ومحلات كاملة"], ["runs", "L and U shape kitchens", "مطابخ L وU"], ["homes", "Flats, villas and plans", "شقق وفلل ومخططات"], ["living", "Living room and majlis", "المعيشة والمجلس"],
  ["bedroom", "Bedroom", "غرفة النوم"], ["kitchen", "Kitchen and dining", "المطبخ والطعام"], ["bath", "Bathroom", "الحمام"], ["office", "Office and school", "المكتب والمدرسة"], ["kids", "Children", "الأطفال"],
  ["doors", "Doors, windows and gates", "الأبواب والنوافذ"], ["building", "Stairs and building", "السلالم والبناء"], ["outdoor", "Garden, tents and shades", "الحديقة والخيام"], ["shop", "Shop and restaurant", "المحل والمطعم"],
  ["signs", "Signs and events", "اللافتات والفعاليات"], ["gifts", "Printing and gifts", "الطباعة والهدايا"], ["digital", "Phones and electronics", "الإلكترونيات"],
].map(([key, en, ar]) => ({ label: [en, ar], to: `/designs?group=${key}` }));

/** Company pages, shown in the header "Company" menu. */
export const companyLinks = [
  { label: "About Us", to: "/about-us" },
  { label: "Our Services", to: "/service" },
  { label: ["3D Designs", "تصاميم ثلاثية الأبعاد"], to: "/designs" },
  { label: "Portfolio", to: "/portfolio" },
  { label: "Gallery", to: "/gallery" },
  { label: "News and Updates", to: "/updates" },
  { label: "Blog", to: "/blog" },
  { label: "FAQ", to: "/faq" },
];

/** Every service and company link as one flat list (used by search). */
export const allLinks = [
  ...navGroups.flatMap((g) =>
    g.divisions.flatMap((d) => [
      { label: d.label, to: d.to, group: g.label },
      ...d.items.map((i) => ({ ...i, group: d.label })),
    ])
  ),
  ...toolLinks.map((l) => ({ ...l, group: "Tools" })),
  ...companyLinks.map((l) => ({ ...l, group: "Company" })),
  ...portfolioPages.map((p) => ({ label: p.title, to: portfolioPath(p), group: "Portfolio" })),
  { label: "Contact Us", to: "/contact", group: "Company" },
];

/** Towns and districts served, shown in the footer and used for local SEO. */
export const areasServed = [
  "Doha", "Lusail", "Al Rayyan", "Al Wakrah", "The Pearl", "West Bay",
  "Al Sadd", "Umm Salal", "Al Khor", "Mesaieed", "Al Daayen", "Industrial Area",
];

/**
 * Where a route sits in the menus, as breadcrumb steps after Home:
 * division pages give [division], item pages give [division, item].
 */
export function getTrail(pathname) {
  const path = pathname.replace(/\/+$/, "") || "/";
  if (path === "/") return [];
  for (const group of navGroups) {
    for (const div of group.divisions) {
      if (div.to === path) return [{ label: div.label, to: div.to }];
      const item = div.items.find((i) => i.to === path);
      if (item) return [{ label: div.label, to: div.to }, { label: item.label, to: item.to }];
    }
  }
  const work = portfolioPages.find((p) => portfolioPath(p) === path);
  if (work) return [{ label: "Portfolio", to: "/portfolio" }, { label: work.title, to: path }];
  const company = [...toolLinks, ...companyLinks, { label: "Contact Us", to: "/contact" }].find((l) => l.to === path);
  return company ? [{ label: company.label, to: company.to }] : [];
}

/** The services people order most, with a short name: Home, the phone menu and the line under the phone header. */
export const mainServices = [
  ["/villa-renovation-qatar", ["Renovation", "تجديد المنازل"]],
  ["/ac-maintenance-qatar", ["AC repair and service", "صيانة المكيفات"]],
  ["/building-maintenance-qatar", ["Home and building repairs", "صيانة المنازل والمباني"]],
  ["/curtains-blinds-qatar", ["Curtains and blinds", "الستائر"]],
  ["/furniture-qatar", ["Furniture", "الأثاث"]],
  ["/aluminium-glass-metal-works-qatar", ["Aluminium and glass", "الألمنيوم والزجاج"]],
  ["/welding-fabrication-qatar", ["Welding and steel", "اللحام والحديد"]],
  ["/hospitality-cleaning-qatar", ["Cleaning", "التنظيف"]],
  ["/typing-center-qatar", ["Typing center", "مركز الطباعة"]],
  ["/printing-services-qatar", ["Printing", "الطباعة"]],
  ["/mobile-computer-repair-qatar", ["Phone and computer repair", "تصليح الجوال والكمبيوتر"]],
  ["/digital-services-qatar", ["Websites and ads", "المواقع والإعلانات"]],
].map(([to, label]) => ({ to, label }));

/** Shown before anything is typed, and on the "page not found" page. */
export const popular = [
  "/curtains-blinds-qatar", "/custom-tawla-tables-qatar", "/wardrobes-cabinets-qatar", "/office-furniture-qatar",
  "/mobile-computer-repair-qatar", "/printing-services-qatar", "/ac-maintenance-qatar", "/design-your-product-qatar",
].map((to) => allLinks.find((l) => l.to === to));
