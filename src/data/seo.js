// Search and social-share text for every route, keyed by pathname.
// PageTitle reads this in the browser, and scripts/prerender.mjs writes it
// into a static HTML file per route at build time, so Google, Facebook,
// Instagram, WhatsApp, X, TikTok, Snapchat and LinkedIn all see it without
// running JavaScript. Keep titles under ~60 characters and descriptions
// under ~160.

import { articles } from "./articles.js";
import { portfolioPages, portfolioPath } from "./portfolio.js";
import { getTrail } from "./navigation.js";
import { toolPages } from "./tools.js";
import { furniturePages } from "./furniturePages.js";
import { everyday } from "./searchWords.js";

export const seoPages = {
  "/": {
    title: "Construction, Interiors & Trading Company in Doha, Qatar",
    description: "Ehan Tech Construction and Trading Services in Doha: construction, aluminium & glass, tents, interiors, furniture, cleaning, manpower, events and retail.",
  },
  "/about-us": {
    title: "About Us",
    description: "Meet Ehan Tech Construction and Trading Services, a Doha-based company delivering construction, interiors, manpower and retail services across Qatar.",
  },
  "/contact": {
    title: "Contact Us",
    description: "Call, WhatsApp or visit Ehan Tech in Najma, Doha for free quotes on construction, interiors, furniture, cleaning, manpower, events and retail services.",
  },
  "/service": {
    title: "Our Services",
    description: "Every Ehan Tech service in Qatar: construction, aluminium & glass, tents, flooring, curtains, furniture, cleaning, manpower, events, digital and retail.",
  },
  "/portfolio": {
    title: "Portfolio",
    description: "Selected Ehan Tech projects across Qatar: villas, offices, interiors, aluminium & glass, tents and event fit-outs.",
  },
  "/gallery": {
    title: "Gallery",
    description: "Photos of Ehan Tech work in Qatar: majlis seating, curtains, kitchens, wardrobes, doors, feature walls and office furniture.",
  },
  "/designs": {
    title: "3D Designs in Qatar: Kitchens, Majlis, Shops, Villas",
    description: "Browse over 350 ready 3D designs of kitchens, wardrobes, majlis, doors, tents, shops, signs, flats and villas. Change any of them free and ask for a price.",
  },
  "/blog": {
    title: "Guides for Homes, Offices and Shops",
    description: "More than 100 practical guides for Qatar: building, glass, floors, curtains, furniture, cleaning, printing and more, one for each of our services.",
  },
  "/faq": {
    title: "FAQ",
    description: "Answers to common questions about Ehan Tech services, quotes, timelines, warranties and payment in Qatar.",
  },
  "/terms": {
    title: "Terms & Conditions",
    description: "Prices, orders, made-to-measure products, delivery, payment and use of the free tools at Ehan Tech in Qatar.",
  },
  "/updates": {
    title: "News and Updates",
    description: "What is new at Ehan Tech in Doha: new services, free tools, designs you can order and company news.",
  },
  "/sitemap": {
    title: "Sitemap: All Pages",
    description: "Every page of the Ehan Tech website in one list: services, shops, free tools, portfolio, guides and company pages.",
  },
  "/privacy-policy": {
    title: "Privacy Policy",
    description: "How Ehan Tech Construction and Trading Services uses the information you send, what stays on your device, and your rights in Qatar.",
  },
  "/construction-maintenance-qatar": {
    title: "Construction & Maintenance Services in Qatar",
    description: "Ehan Tech provides complete construction, renovation, and maintenance solutions in Qatar. We specialize in new builds, villa renovations, office fit-outs…",
  },
  "/construction-work-qatar": {
    title: "Construction Work in Qatar",
    description: "Ehan Tech provides complete construction solutions in Qatar. We specialize in new builds, villa renovations, office fit-outs, tile & marble works…",
  },
  "/building-maintenance-qatar": {
    title: "Building Maintenance in Qatar",
    description: "Ehan Tech provides complete building maintenance in Qatar. We specialize in preventive maintenance, repairs, painting, plumbing, electrical, AC maintenance…",
  },
  "/villa-renovation-qatar": {
    title: "Villa Renovation in Qatar",
    description: "Ehan Tech specializes in complete villa renovation in Qatar. From interior remodeling to exterior facades, we transform your villa with premium materials…",
  },
  "/office-renovation-qatar": {
    title: "Office Renovation in Qatar",
    description: "Ehan Tech specializes in complete office renovation in Qatar. From corporate fit-outs to workspace remodeling, we transform your office with modern designs…",
  },
  "/painting-services-qatar": {
    title: "Painting Services in Qatar",
    description: "Ehan Tech provides complete painting services in Qatar. We specialize in interior painting, exterior painting, decorative finishes, waterproof coatings, and…",
  },
  "/plumbing-services-qatar": {
    title: "Plumbing Services in Qatar",
    description: "Ehan Tech provides complete plumbing solutions in Qatar. We specialize in pipe installation, drainage systems, water supply, sanitary fixtures, and…",
  },
  "/electrical-services-qatar": {
    title: "Electrical Services in Qatar",
    description: "Ehan Tech provides complete electrical solutions in Qatar. We specialize in wiring, installation, maintenance, switchboards, lighting, and emergency…",
  },
  "/handyman-services-qatar": {
    title: "Handyman Services in Qatar",
    description: "Ehan Tech provides complete handyman services in Qatar. We specialize in general repairs, maintenance, installation, and fix-it solutions for residential…",
  },
  "/ac-maintenance-qatar": {
    title: "AC Maintenance in Qatar",
    description: "Ehan Tech provides complete AC maintenance and repair services in Qatar. We specialize in AC servicing, coil cleaning, gas refill, duct cleaning…",
  },
  "/hvac-services-qatar": {
    title: "HVAC Services in Qatar",
    description: "Ehan Tech provides complete HVAC solutions in Qatar. We specialize in heating, ventilation, and air conditioning systems for residential, commercial, and…",
  },
  "/waterproofing-qatar": {
    title: "Waterproofing Services in Qatar",
    description: "Ehan Tech provides complete waterproofing solutions in Qatar. We specialize in terrace waterproofing, bathroom waterproofing, basement waterproofing, roof…",
  },
  "/tile-marble-works-qatar": {
    title: "Tile & Marble Works in Qatar",
    description: "Ehan Tech specializes in premium tile and marble installation in Qatar. We provide expert flooring, wall tiling, marble cladding, and stone works for…",
  },
  "/aluminium-glass-metal-works-qatar": {
    title: "Aluminium, Glass & Metal Works in Qatar",
    description: "Ehan Tech provides complete aluminium, glass and metal fabrication services in Qatar.",
  },
  "/aluminium-doors-qatar": {
    title: "Aluminium Doors in Qatar",
    description: "Ehan Tech provides complete aluminium door solutions in Qatar. We specialize in sliding doors, hinged doors, folding doors, and custom aluminium doors for…",
  },
  "/aluminium-windows-qatar": {
    title: "Aluminium Windows in Qatar",
    description: "Ehan Tech provides complete aluminium window solutions in Qatar. We specialize in sliding windows, casement windows, double-glazed windows, and custom…",
  },
  "/glass-partitions-qatar": {
    title: "Glass Partitions in Qatar",
    description: "Ehan Tech provides complete glass partition solutions in Qatar. We specialize in office glass partitions, room dividers, tempered glass walls, and framed &…",
  },
  "/glass-doors-qatar": {
    title: "Glass Doors in Qatar",
    description: "Ehan Tech provides complete glass door solutions in Qatar. We specialize in sliding glass doors, swing glass doors, framed & frameless glass doors for…",
  },
  "/shower-glass-qatar": {
    title: "Shower Glass in Qatar",
    description: "Ehan Tech provides complete shower glass solutions in Qatar. We specialize in frameless shower enclosures, semi-frameless screens, sliding shower doors, and…",
  },
  "/mirror-installation-qatar": {
    title: "Mirror Works in Qatar",
    description: "Ehan Tech provides complete mirror installation services in Qatar. We specialize in custom mirrors, wall mirrors, bathroom mirrors, gym mirrors, hotel…",
  },
  "/steel-gates-qatar": {
    title: "Steel Gates in Qatar",
    description: "Ehan Tech provides complete steel gate solutions in Qatar. We specialize in manual steel gates, sliding gates, swing gates, automatic gates, and custom…",
  },
  "/sliding-gates-qatar": {
    title: "Sliding Gates in Qatar",
    description: "Ehan Tech provides complete sliding gate solutions in Qatar. We specialize in manual sliding gates, automatic sliding gates, cantilever gates, and custom…",
  },
  "/automatic-gates-qatar": {
    title: "Automatic Gates in Qatar",
    description: "Ehan Tech provides complete automatic gate solutions in Qatar. We specialize in automatic sliding gates, automatic swing gates, barrier gates, access…",
  },
  "/stair-railings-qatar": {
    title: "Stair Railings in Qatar",
    description: "Ehan Tech provides complete stair railing solutions in Qatar. We specialize in stainless steel railings, glass railings, wooden railings, aluminium…",
  },
  "/pergola-works-qatar": {
    title: "Pergola Works in Qatar",
    description: "Ehan Tech provides complete pergola solutions in Qatar. We specialize in wooden pergolas, aluminium pergolas, motorized pergolas, garden pergolas, and…",
  },
  "/car-parking-shades-qatar": {
    title: "Car Parking Shades in Qatar",
    description: "Ehan Tech provides complete car parking shade solutions in Qatar. We specialize in metal carport shades, tensile fabric shades, aluminium parking shades…",
  },
  "/balustrades-qatar": {
    title: "Balustrades in Qatar",
    description: "Ehan Tech provides complete balustrade solutions in Qatar. We specialize in glass balustrades, stainless steel balustrades, aluminium balustrades, and…",
  },
  "/tents-outdoor-works-qatar": {
    title: "Tents & Outdoor Works in Qatar",
    description: "Ehan Tech provides complete tents and outdoor structure solutions in Qatar. We specialize in majlis tents, event tents, warehouse tents, pergolas, parking…",
  },
  "/tent-making-installation-qatar": {
    title: "Tent Making & Installation in Qatar",
    description: "Ehan Tech provides complete tent making and installation services in Qatar. We specialize in custom tent fabrication, majlis tents, event tents, warehouse…",
  },
  "/majlis-tents-qatar": {
    title: "Majlis Tents in Qatar",
    description: "Ehan Tech provides premium majlis tent solutions in Qatar. We specialize in luxury Arabic majlis tents with centralized AC, premium lighting, custom…",
  },
  "/event-tents-qatar": {
    title: "Event Tents in Qatar",
    description: "Ehan Tech provides complete event tent solutions in Qatar. We specialize in large-scale event tents for weddings, corporate galas, exhibitions, festivals…",
  },
  "/warehouse-tents-qatar": {
    title: "Warehouse Tents in Qatar",
    description: "Ehan Tech provides heavy-duty warehouse tent solutions in Qatar. We specialize in industrial storage tents, workshop tents, logistics shelters, temporary…",
  },
  "/parking-shades-qatar": {
    title: "Parking Shades in Qatar",
    description: "Ehan Tech provides complete parking shade solutions in Qatar. We specialize in car parking shades, metal carports, tensile fabric shades, aluminium parking…",
  },
  "/pergola-installation-qatar": {
    title: "Pergola Installation in Qatar",
    description: "Ehan Tech provides professional pergola installation services in Qatar. We specialize in wooden pergolas, aluminium pergolas, motorized louvered pergolas…",
  },
  "/outdoor-seating-qatar": {
    title: "Outdoor Seating in Qatar",
    description: "Ehan Tech provides complete outdoor seating solutions in Qatar. We specialize in weather-resistant garden furniture, patio seating, terrace furniture…",
  },
  "/flooring-interior-qatar": {
    title: "Flooring & Interior Finishing in Qatar",
    description: "Ehan Tech provides complete flooring and interior finishing solutions in Qatar. We specialize in SPC flooring, vinyl flooring, parquet flooring, carpet…",
  },
  "/spc-flooring-qatar": {
    title: "SPC Flooring in Qatar",
    description: "Ehan Tech provides complete SPC (Stone Plastic Composite) flooring solutions in Qatar. We specialize in waterproof SPC flooring, luxury vinyl planks…",
  },
  "/vinyl-flooring-qatar": {
    title: "Vinyl Flooring in Qatar",
    description: "Ehan Tech provides complete vinyl flooring solutions in Qatar. We specialize in luxury vinyl tiles (LVT), vinyl planks, sheet vinyl, and waterproof vinyl…",
  },
  "/parquet-flooring-qatar": {
    title: "Parquet Flooring in Qatar",
    description: "Ehan Tech provides complete parquet flooring solutions in Qatar. We specialize in wooden parquet flooring, engineered wood flooring, herringbone patterns…",
  },
  "/carpet-installation-qatar": {
    title: "Carpet Installation in Qatar",
    description: "Ehan Tech provides complete carpet installation services in Qatar. We specialize in broadloom carpet, modular carpet tiles, luxury carpets, and…",
  },
  "/wallpaper-installation-qatar": {
    title: "Wallpaper Installation in Qatar",
    description: "Ehan Tech provides complete wallpaper installation services in Qatar. We specialize in premium wallpaper, wall coverings, textured wallpapers, custom…",
  },
  "/gypsum-ceiling-qatar": {
    title: "Gypsum Ceiling in Qatar",
    description: "Ehan Tech provides complete gypsum ceiling solutions in Qatar. We specialize in false ceilings, suspended ceilings, decorative gypsum ceilings, cove…",
  },
  "/gypsum-partition-qatar": {
    title: "Gypsum Partition in Qatar",
    description: "Ehan Tech provides complete gypsum partition solutions in Qatar. We specialize in lightweight partition walls, drywall partitions, fire-rated partitions…",
  },
  "/false-ceiling-qatar": {
    title: "False Ceiling in Qatar",
    description: "Ehan Tech provides complete false ceiling solutions in Qatar. We specialize in suspended ceilings, drop ceilings, grid ceilings, POP ceilings, and custom…",
  },
  "/wall-panels-qatar": {
    title: "Wall Panels in Qatar",
    description: "Ehan Tech provides complete wall panel solutions in Qatar. We specialize in 3D wall panels, decorative wall panels, wooden wall panels, PVC panels…",
  },
  "/stairs-service-qatar": {
    title: "Staircase Design & Installation in Qatar",
    description: "Wooden, steel, marble and floating staircases in Doha, Qatar. Design, steps, cladding, railings, LED step lights and stair repair for villas and offices.",
  },
  "/lighting-work-qatar": {
    title: "Lighting Work & Installation in Qatar",
    description: "Lighting design and installation in Doha, Qatar. Chandeliers, pendants, spotlights, LED profiles, cove, garden and facade lighting for homes and businesses.",
  },
  "/curtains-blinds-qatar": {
    title: "Curtains & Blinds in Qatar",
    description: "Ehan Tech provides complete curtains and blinds solutions in Qatar. We specialize in blackout curtains, bedroom curtains, living room drapes, office…",
  },
  "/blackout-curtains-qatar": {
    title: "Blackout Curtains in Qatar",
    description: "Ehan Tech provides complete blackout curtain solutions in Qatar. We specialize in 100% light-blocking curtains, thermal insulated curtains, night curtains…",
  },
  "/bedroom-curtains-qatar": {
    title: "Bedroom Curtains in Qatar",
    description: "Ehan Tech provides complete bedroom curtain solutions in Qatar. We specialize in soft fabric curtains, blackout bedroom curtains, sheer curtains, luxury…",
  },
  "/living-room-curtains-qatar": {
    title: "Living Room Curtains in Qatar",
    description: "Ehan Tech provides complete living room curtain solutions in Qatar. We specialize in elegant drapes, sheer curtains, blackout curtains, and custom window…",
  },
  "/hotel-curtains-qatar": {
    title: "Hotel Curtains in Qatar",
    description: "Ehan Tech provides complete hotel curtain solutions in Qatar. We specialize in fire-retardant curtains, blackout hotel curtains, luxury drapes, and custom…",
  },
  "/wave-curtains-qatar": {
    title: "Wave Curtains in Qatar",
    description: "Ehan Tech provides complete wave curtain solutions in Qatar. We specialize in modern wave-pleat curtains, wave fold drapes, ripple fold curtains, and custom…",
  },
  "/roller-blinds-qatar": {
    title: "Roller Blinds in Qatar",
    description: "Ehan Tech provides complete roller blind solutions in Qatar. We specialize in blackout roller blinds, sunscreen blinds, motorized roller blinds, and custom…",
  },
  "/vertical-blinds-qatar": {
    title: "Vertical Blinds in Qatar",
    description: "Ehan Tech provides complete vertical blind solutions in Qatar. We specialize in fabric vertical blinds, PVC vertical blinds, blackout vertical blinds, and…",
  },
  "/venetian-blinds-qatar": {
    title: "Venetian Blinds in Qatar",
    description: "Ehan Tech provides complete venetian blind solutions in Qatar. We specialize in aluminium venetian blinds, wooden venetian blinds, blackout venetian blinds…",
  },
  "/office-curtains-qatar": {
    title: "Office Curtains in Qatar",
    description: "Ehan Tech provides complete office curtain solutions in Qatar. We specialize in professional blinds, corporate curtains, blackout blinds, and window…",
  },
  "/furniture-qatar": {
    title: "Furniture in Qatar",
    description: "Ehan Tech provides complete furniture solutions in Qatar. We specialize in custom sofas, beds, wardrobes, home furniture, and office furniture.",
  },
  "/home-furniture-qatar": {
    title: "Home Furniture in Qatar",
    description: "Ehan Tech provides complete home furniture solutions in Qatar. We specialize in living room sets, bedroom furniture, dining sets, sofas, beds, wardrobes…",
  },
  "/office-furniture-qatar": {
    title: "Office Furniture in Qatar",
    description: "Ehan Tech provides complete office furniture solutions in Qatar. We specialize in executive desks, office chairs, meeting tables, reception desks…",
  },
  "/sofa-sets-qatar": {
    title: "Sofa Sets in Qatar",
    description: "Ehan Tech provides premium sofa set solutions in Qatar. We specialize in L-shaped sofas, sectional sofas, classic sofa sets, modern sofas, and custom…",
  },
  "/custom-beds-qatar": {
    title: "Custom Beds in Qatar",
    description: "Ehan Tech provides custom bed solutions in Qatar. We specialize in handcrafted wooden beds, upholstered beds, king-size beds, double beds, single beds…",
  },
  "/wardrobes-cabinets-qatar": {
    title: "Wardrobes & Cabinets in Qatar",
    description: "Ehan Tech provides complete wardrobe and cabinet solutions in Qatar. We specialize in built-in wardrobes, freestanding wardrobes, sliding door wardrobes…",
  },
  "/office-tables-qatar": {
    title: "Office Tables in Qatar",
    description: "Ehan Tech provides complete office table solutions in Qatar. We specialize in conference tables, meeting tables, reception desks, executive desks…",
  },
  "/office-chairs-qatar": {
    title: "Office Chairs in Qatar",
    description: "Ehan Tech provides complete office chair solutions in Qatar. We specialize in ergonomic executive chairs, visitor chairs, meeting room chairs, task chairs…",
  },
  "/hospitality-cleaning-qatar": {
    title: "Hospitality & Cleaning in Qatar",
    description: "Ehan Tech provides complete cleaning and hospitality services in Qatar.",
  },
  "/housekeeping-services-qatar": {
    title: "Housekeeping Services in Qatar",
    description: "Ehan Tech provides complete housekeeping services in Qatar. We specialize in daily, weekly & monthly housekeeping for villas, apartments, offices, and…",
  },
  "/office-cleaning-qatar": {
    title: "Office Cleaning in Qatar",
    description: "Ehan Tech provides complete office cleaning services in Qatar. We specialize in daily office cleaning, commercial cleaning, carpet cleaning, window…",
  },
  "/deep-cleaning-qatar": {
    title: "Deep Cleaning in Qatar",
    description: "Ehan Tech provides complete deep cleaning services in Qatar. We specialize in move-in/move-out cleaning, post-construction cleaning, spring cleaning, and…",
  },
  "/villa-cleaning-qatar": {
    title: "Villa Cleaning in Qatar",
    description: "Ehan Tech provides complete villa cleaning services in Qatar. We specialize in full-service villa cleaning, interior & exterior cleaning, window cleaning…",
  },
  "/manpower-supply-qatar": {
    title: "Manpower Supply in Qatar",
    description: "Ehan Tech provides complete manpower supply services in Qatar. We specialize in general laborers, skilled workers, carpenters, electricians, plumbers…",
  },
  "/general-labor-supply-qatar": {
    title: "General Labor Supply in Qatar",
    description: "Ehan Tech provides general labor supply services in Qatar. We specialize in providing reliable general laborers for construction sites, warehouses, events…",
  },
  "/skilled-workers-qatar": {
    title: "Skilled Workers in Qatar",
    description: "Ehan Tech provides skilled workers across Qatar. We specialize in qualified technicians, masons, welders, fabricators, equipment operators, and tradesmen…",
  },
  "/carpenters-qatar": {
    title: "Carpenters in Qatar",
    description: "Ehan Tech provides experienced carpenters across Qatar. We specialize in furniture making, joinery, formwork, finishing work, cabinet installation, and…",
  },
  "/electricians-qatar": {
    title: "Electricians in Qatar",
    description: "Ehan Tech provides experienced electricians across Qatar. We specialize in electrical installation, wiring, maintenance, troubleshooting, panel upgrades…",
  },
  "/painters-qatar": {
    title: "Painters in Qatar",
    description: "Ehan Tech provides professional painters across Qatar. We specialize in interior painting, exterior painting, decorative painting, industrial coating, wall…",
  },
  "/plumbers-qatar": {
    title: "Plumbers in Qatar",
    description: "Ehan Tech provides expert plumbers across Qatar. We specialize in pipe installation, drainage systems, water supply, bathroom fitting, water heater…",
  },
  "/events-exhibitions-qatar": {
    title: "Events & Exhibitions in Qatar",
    description: "Ehan Tech provides complete events and exhibitions services in Qatar. We specialize in event setup, exhibition booth installation, stage setup, lighting…",
  },
  "/exhibition-booth-design-qatar": {
    title: "Exhibition Booth Design in Qatar",
    description: "Ehan Tech provides exhibition booth design and installation services in Qatar. We specialize in custom booth design, modular booth systems, backdrop design…",
  },
  "/exhibition-stall-fabrication-qatar": {
    title: "Exhibition Stall Fabrication in Qatar",
    description: "Ehan Tech provides exhibition stall fabrication services in Qatar. We specialize in custom stall fabrication, aluminum framework, modular structures…",
  },
  "/kiosk-fabrication-qatar": {
    title: "Kiosk Fabrication in Qatar",
    description: "Ehan Tech provides custom kiosk fabrication services in Qatar. We specialize in retail kiosks, food kiosks, information kiosks, mall kiosks, display…",
  },
  "/wedding-decoration-qatar": {
    title: "Wedding Decoration in Qatar",
    description: "Ehan Tech provides professional wedding decoration services in Qatar. We specialize in stage decoration, floral arrangements, lighting, tent setup, seating…",
  },
  "/stage-setup-qatar": {
    title: "Stage Setup in Qatar",
    description: "Ehan Tech provides professional stage setup services in Qatar. We specialize in stage construction, decoration, lighting, sound system, backdrop design, and…",
  },
  "/digital-services-qatar": {
    title: "Digital Services in Qatar",
    description: "Ehan Tech provides complete digital services in Qatar. We specialize in web development, graphic design, social media management, SEO, digital marketing…",
  },
  "/website-development-qatar": {
    title: "Website Development in Qatar",
    description: "Ehan Tech provides website development services in Qatar. We specialize in custom website design, e-commerce development, responsive web development, CMS…",
  },
  "/digital-marketing-qatar": {
    title: "Digital Marketing in Qatar",
    description: "Ehan Tech provides complete digital marketing services in Qatar. We specialize in SEO, social media management, Google Ads, content marketing, email…",
  },
  "/online-ads-services-qatar": {
    title: "Online Ads Services in Qatar",
    description: "Ehan Tech provides professional online advertising services in Qatar. We specialize in Google Ads, Facebook Ads, Instagram Ads, LinkedIn Ads, display…",
  },
  "/seo-services-qatar": {
    title: "SEO Services in Qatar",
    description: "Ehan Tech provides complete SEO services in Qatar. We specialize in on-page SEO, off-page SEO, technical SEO, local SEO, keyword research, link building…",
  },
  "/mobile-computer-qatar": {
    title: "Mobile & Computer in Qatar",
    description: "Ehan Tech brings together mobile phones, computers, accessories and repair services under one roof. Shop for new devices and accessories, or bring your…",
  },
  "/mobile-accessories-shop-qatar": {
    title: "Mobile & Accessories Shop in Qatar",
    description: "Find smartphones, tablets and everyday mobile accessories at our shop. From chargers and cases to earphones and power banks, we stock what you need to keep…",
  },
  "/computer-accessories-shop-qatar": {
    title: "Computer & Accessories Shop in Qatar",
    description: "Shop laptops, desktops and computer accessories for home, school and office. We help you choose the right machine and the peripherals to go with it, from…",
  },
  "/mobile-computer-repair-qatar": {
    title: "Mobile and Computer Repairing in Qatar",
    description: "Cracked screen, weak battery or a slow laptop? Our technicians diagnose and repair mobile phones, tablets, laptops and desktops, and explain the problem and…",
  },
  "/typing-printing-studio-qatar": {
    title: "Typing, Printing & Studio in Qatar",
    description: "Ehan Tech's business service centre handles your paperwork, printing and photography. Get documents typed and applications prepared, order custom printing…",
  },
  "/typing-center-qatar": {
    title: "Typing Center Services in Qatar",
    description: "Our typing center helps individuals and companies prepare applications and documents accurately. Bring your papers and we will type, check and print them…",
  },
  "/printing-services-qatar": {
    title: "Printing Services in Qatar",
    description: "From business stationery to promotional gifts, we print it. Order banners, bill books, visiting cards, custom T-shirts, mugs and more, with design help…",
  },
  "/photo-studio-qatar": {
    title: "Photo Studio in Qatar",
    description: "Our photo studio takes passport and ID photos to official sizes, professional portraits and product shots. We also print, enlarge and frame your photos.",
  },
  "/lifestyle-accessories-qatar": {
    title: "Lifestyle & Accessories in Qatar",
    description: "Discover our lifestyle collection: fragrances and traditional attar, watches, wallets and leather goods, and sunglasses. Quality pieces for everyday wear…",
  },
  "/perfume-attar-qatar": {
    title: "Perfume & Attar in Qatar",
    description: "Explore perfumes, oud and traditional attar oils for every taste. From fresh daily scents to rich oriental blends, find a fragrance for yourself or a gift…",
  },
  "/watches-qatar": {
    title: "Watches in Qatar",
    description: "Browse watches for men and women, from classic dress watches to sports and smart watches. We also fit straps, replace batteries and adjust bracelets.",
  },
  "/wallets-leather-qatar": {
    title: "Wallets & Leather in Qatar",
    description: "Shop wallets, card holders, belts and other leather accessories. Practical, well-made pieces that last, available in a range of styles and colours.",
  },
  "/sunglasses-qatar": {
    title: "Sunglasses in Qatar",
    description: "Protect your eyes from the Qatar sun in style. Choose from classic, sporty and fashion sunglasses for men, women and kids, with UV-protective lenses.",
  },
};

for (const a of articles) {
  seoPages[`/blog/${a.slug}`] = { title: a.title[0], description: a.summary[0] };
}

for (const p of portfolioPages) {
  seoPages[portfolioPath(p)] = { title: `${p.title[0]} in Qatar: Our Work`, description: p.summary[0] };
}

for (const f of furniturePages) {
  seoPages[f.to] = { title: f.title[0], description: f.description[0] };
}

for (const p of toolPages) {
  seoPages[p.to] = { title: p.title[0], description: p.description[0] };
}

export const TITLE_SUFFIX = " | Ehan Tech Qatar";

export function normalizePath(pathname = "/") {
  return pathname.replace(/\.html$/, "").replace(/\/+$/, "") || "/";
}

// Full browser-tab title, with the brand suffix added only once.
export function fullTitle(title) {
  return /ehan tech/i.test(title) ? title : `${title}${TITLE_SUFFIX}`;
}

export function getSeo(pathname) {
  return seoPages[normalizePath(pathname)] || null;
}

/** Search words of a page, from where it stands in the menus: what it is, its division, and the place. */
export function keywordsFor(path) {
  const names = getTrail(path).map((step) => (Array.isArray(step.label) ? step.label[0] : step.label)).reverse();
  const title = seoPages[path]?.title.replace(/ in Qatar| Qatar$/g, "");
  const main = [...new Set([...names, title].filter(Boolean))];
  // The everyday words people use for it, in English and Arabic.
  const said = path === "/" ? [] : everyday.filter(([, rule]) => rule.test(path)).slice(0, 2).flatMap(([words]) => words.split(" ")).slice(0, 14);
  return [...new Set([...main.flatMap((n) => [n, `${n} Qatar`, `${n} Doha`]), ...said, "Ehan Tech", "ehantechs.com"])].join(", ");
}
